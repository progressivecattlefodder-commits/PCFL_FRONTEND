'use client';

import { useEffect, useState, ChangeEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Pencil, Trash2, Search, Eye, EyeOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { getImageUploadError } from '@/lib/upload-validation';
import { usePendingImage } from '@/lib/use-pending-image';
import { queryKeys, refreshAdminData } from '@/lib/query-client';
import { imagekitUrl } from '@/lib/imagekit-url';
import { Product } from '@/types';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Badge from '@/components/ui/Badge';
import Pagination, { defaultPagination } from '@/components/admin/Pagination';

interface ProductForm {
  name: string;
  slug: string;
  description: string;
  short_description: string;
  category_id: string;
  image_url: string;
  is_published: boolean;
  sort_order: number;
  features: string;
  name_ne: string;
  description_ne: string;
  short_description_ne: string;
  category_ne: string;
  features_ne: string;
}

const emptyForm: ProductForm = {
  name: '',
  slug: '',
  description: '',
  short_description: '',
  category_id: '',
  image_url: '',
  is_published: false,
  sort_order: 0,
  features: '',
  name_ne: '',
  description_ne: '',
  short_description_ne: '',
  category_ne: '',
  features_ne: '',
};

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const { data: productPage, isPending: loading } = useQuery({
    queryKey: [...queryKeys.admin.products, page, limit],
    queryFn: async () => {
      const res = await api.getAdminProducts({ page, limit });
      if (!res.success || !res.data) throw new Error('Failed to load products');
      return res;
    },
  });
  const products = productPage?.data ?? [];
  const pagination = productPage?.pagination ?? { ...defaultPagination, page, limit };
  const { data: categories = [] } = useQuery({
    queryKey: queryKeys.admin.productCategories,
    queryFn: async () => {
      const res = await api.getPublicCategories('product');
      if (!res.success || !res.data) throw new Error('Failed to load product categories');
      return res.data;
    },
  });
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const { file: pendingImage, previewUrl, setFile: setPendingImage } = usePendingImage();
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) setPendingImage(null);
  }, [modalOpen, setPendingImage]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('new') !== '1') return;
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
    url.searchParams.delete('new');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }, []);

  const openCreate = () => {
    setPendingImage(null);
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setPendingImage(null);
    const ne = p.translations?.ne ?? {};
    setForm({
      name: p.name,
      slug: p.slug,
      description: p.description,
      short_description: p.short_description || '',
      category_id: p.category_id ?? '',
      image_url: p.image_url || '',
      is_published: p.is_published,
      sort_order: p.sort_order,
      features: Array.isArray(p.features) ? p.features.join('\n') : '',
      name_ne: typeof ne.name === 'string' ? ne.name : '',
      description_ne: typeof ne.description === 'string' ? ne.description : '',
      short_description_ne: typeof ne.short_description === 'string' ? ne.short_description : '',
      category_ne: typeof ne.category === 'string' ? ne.category : '',
      features_ne: Array.isArray(ne.features) ? ne.features.join('\n') : '',
    });
    setEditingId(p.id);
    setModalOpen(true);
  };

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setForm((prev) => ({
      ...prev,
      name,
      // Auto-update slug only during creation or if existing slug matches old name conversion
      slug: !editingId ? slugify(name) : prev.slug,
    }));
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationError = getImageUploadError(file);
    if (validationError) {
      toast.error(validationError);
      e.target.value = '';
      return;
    }

    setPendingImage(file);
    e.target.value = '';
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.slug.trim() || !form.description.trim() || !form.category_id) {
      toast.error('Name, slug, description, and category are required');
      return;
    }

    setSaving(true);
    try {
      let imageUrl = form.image_url;
      if (pendingImage) {
        setUploadingImage(true);
        const uploaded = await api.uploadImageKit('product', pendingImage);
        imageUrl = uploaded.url;
        setForm((current) => ({ ...current, image_url: imageUrl }));
        setPendingImage(null);
        setUploadingImage(false);
      }
      const { name_ne, description_ne, short_description_ne, category_ne, features_ne, ...english } = form;
      const payload = {
        ...english,
        image_url: imageUrl,
        features: form.features
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean),
        translations: {
          ne: {
            name: name_ne,
            description: description_ne,
            short_description: short_description_ne,
            category: category_ne,
            features: features_ne.split('\n').map((f) => f.trim()).filter(Boolean),
          },
        },
      };

      if (editingId) {
        const res = await api.updateProduct(editingId, payload);
        if (res.success) {
          toast.success('Product updated');
          setModalOpen(false);
          await refreshAdminData(queryClient, queryKeys.admin.products);
        }
      } else {
        const res = await api.createProduct(payload);
        if (res.success) {
          toast.success('Product created');
          setModalOpen(false);
          await refreshAdminData(queryClient, queryKeys.admin.products);
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save product');
    } finally {
      setSaving(false);
      setUploadingImage(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.deleteProduct(deleteId);
      toast.success('Product deleted');
      setDeleteId(null);
      await refreshAdminData(queryClient, queryKeys.admin.products);
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleTogglePublish = async (p: Product) => {
    setTogglingId(p.id);
    try {
      await api.updateProduct(p.id, { is_published: !p.is_published });
      toast.success(p.is_published ? 'Unpublished' : 'Published');
      await refreshAdminData(queryClient, queryKeys.admin.products);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 text-sm mt-0.5">{pagination.total} total products</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/product-categories" className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50">Manage Categories</Link>
          <button onClick={openCreate} className="btn-primary"><Plus className="w-4 h-4" /> Add Product</button>
        </div>
      </div>

      {/* Search */}
      <div className="admin-card mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search this page by name, category, or slug…"
            className="form-input pl-10"
          />
        </div>
      </div>

      <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={(value) => { setPage(1); setLimit(value); }} />
      {/* Table */}
      <div className="admin-card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Product', 'Category', 'Status', 'Order', 'Actions'].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-gray-400">
                    No products found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 rounded-lg overflow-hidden bg-gray-100 shrink-0 relative">
                          {p.image_url ? (
                            <Image src={imagekitUrl(p.image_url, 128, 55)} alt={p.name} fill sizes="48px" className="object-cover" />
                          ) : (
                            <div className="w-full h-full bg-pcfi-green-100 flex items-center justify-center text-pcfi-green-400 text-xs">
                              IMG
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{p.name}</p>
                          <p className="text-gray-400 text-xs">{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{p.category}</td>
                    <td className="px-5 py-4">
                      <Badge variant={p.is_published ? 'green' : 'gray'}>
                        {p.is_published ? 'Published' : 'Draft'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-gray-500">{p.sort_order}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleTogglePublish(p)}
                          disabled={togglingId === p.id}
                          title={p.is_published ? 'Unpublish' : 'Publish'}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-colors disabled:opacity-50"
                        >
                          {togglingId === p.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : p.is_published ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => openEdit(p)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-pcfi-green-600 hover:bg-pcfi-green-50 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteId(p.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => { if (!saving) setModalOpen(false); }} title={editingId ? 'Edit Product' : 'Add Product'} size="xl">
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Product Name *</label>
              <input
                className="form-input"
                value={form.name}
                onChange={handleNameChange}
                placeholder="e.g. Bale Silage"
              />
            </div>
            <div>
              <label className="form-label">Slug *</label>
              <input
                className="form-input font-mono text-sm"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="bale-silage"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Category</label>
              <select
                className="form-input"
                value={form.category_id}
                onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Sort Order</label>
              <input
                type="number"
                className="form-input"
                value={form.sort_order}
                onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.valueAsNumber || 0 }))}
              />
            </div>
          </div>

          {/* Image File / URL Input */}
          <div>
            <label className="form-label">Product Image</label>
            <input
              type="file"
                  aria-label="Choose product image"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageUpload}
              disabled={saving}
              className="block w-full text-sm text-gray-700 file:mr-3 file:rounded-lg file:border-0 file:bg-pcfi-green-100 file:px-3 file:py-2 file:font-medium file:text-pcfi-green-800 hover:file:bg-pcfi-green-200 disabled:opacity-50"
            />
            {pendingImage && <p className="mt-1 text-xs text-gray-500">{pendingImage.name} is ready to upload when you save.</p>}
            {uploadingImage && <p className="mt-1 text-xs text-gray-500" role="status">Uploading image…</p>}
            <input
              className="form-input mt-2 w-full"
              aria-label="Product image URL"
              value={form.image_url}
              onChange={(e) => { setPendingImage(null); setForm((f) => ({ ...f, image_url: e.target.value })); }}
              placeholder="Or paste an image URL"
            />
            {previewUrl && (
              <div className="relative mt-2 h-32 w-40 overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                <Image src={previewUrl} alt="Selected product image preview" fill className="object-cover" />
              </div>
            )}
          </div>

          <div>
            <label className="form-label">Short Description</label>
            <input
              className="form-input"
              value={form.short_description}
              onChange={(e) => setForm((f) => ({ ...f, short_description: e.target.value }))}
              placeholder="One-line summary shown in listings"
            />
          </div>

          <div>
            <label className="form-label">Full Description *</label>
            <textarea
              className="form-input h-28 resize-none"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Detailed product description…"
            />
          </div>

          <div>
            <label className="form-label">Features (one per line)</label>
            <textarea
              className="form-input h-24 resize-none font-mono text-sm"
              value={form.features}
              onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))}
              placeholder={'Premium fermentation\nExtended shelf life\nHigh nutritional value'}
            />
          </div>

          <fieldset className="space-y-4 rounded-xl border border-pcfi-green-200 bg-pcfi-green-50/50 p-4">
            <legend className="px-2 font-semibold text-pcfi-green-800">नेपाली अनुवाद</legend>
            <div>
              <label className="form-label">उत्पादनको नाम</label>
              <input className="form-input" value={form.name_ne} onChange={(e) => setForm((f) => ({ ...f, name_ne: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">श्रेणी</label>
              <input className="form-input" value={form.category_ne} onChange={(e) => setForm((f) => ({ ...f, category_ne: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">छोटो विवरण</label>
              <input className="form-input" value={form.short_description_ne} onChange={(e) => setForm((f) => ({ ...f, short_description_ne: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">पूरा विवरण</label>
              <textarea className="form-input h-28 resize-none" value={form.description_ne} onChange={(e) => setForm((f) => ({ ...f, description_ne: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">विशेषताहरू (प्रति लाइन एउटा)</label>
              <textarea className="form-input h-24 resize-none" value={form.features_ne} onChange={(e) => setForm((f) => ({ ...f, features_ne: e.target.value }))} />
            </div>
          </fieldset>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_published"
              checked={form.is_published}
              onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))}
              className="w-4 h-4 rounded text-pcfi-green-600 border-gray-300 focus:ring-pcfi-green-500"
            />
            <label htmlFor="is_published" className="text-sm font-medium text-gray-700">
              Publish immediately
            </label>
          </div>

          <div className="modal-actions">
            <button
              onClick={() => setModalOpen(false)}
              type="button"
              disabled={saving}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving || uploadingImage}
              className="btn-primary py-2 disabled:opacity-60"
            >
              {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Product"
        message="This will permanently remove the product. This action cannot be undone."
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
