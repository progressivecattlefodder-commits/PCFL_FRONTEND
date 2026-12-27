'use client';

import {
  useEffect,
  useState,
  ChangeEvent,
} from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import ImageKitImage from '@/components/ui/ImageKitImage';
import Link from 'next/link';

import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Eye,
  EyeOff,
  ImageOff,
} from 'lucide-react';

import toast from 'react-hot-toast';

import { api } from '@/lib/api';
import { getImageUploadError } from '@/lib/upload-validation';
import { usePendingImage } from '@/lib/use-pending-image';
import { queryKeys, refreshAdminData } from '@/lib/query-client';
import type {
  ApiResponse,
  GalleryItem,
} from '@/types/index';

import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Badge from '@/components/ui/Badge';
import Pagination, { defaultPagination } from '@/components/admin/Pagination';

interface GalleryForm {
  title: string;
  description: string;
  image_url: string;
  category_id: string;
  sort_order: number;
  is_published: boolean;
  title_ne: string;
  description_ne: string;
  category_ne: string;
}

const emptyForm: GalleryForm = {
  title: '',
  description: '',
  image_url: '',
  category_id: '',
  sort_order: 0,
  is_published: true,
  title_ne: '',
  description_ne: '',
  category_ne: '',
};

export default function AdminGalleryPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const { data: galleryPage, isPending: loading } = useQuery({
    queryKey: [...queryKeys.admin.gallery, page, limit],
    queryFn: async () => {
      const response = await api.getAdminGallery({ page, limit });
      if (response?.success && Array.isArray(response.data)) return response;
      throw new Error('Failed to load gallery items');
    },
  });
  const items = galleryPage?.data ?? [];
  const pagination = galleryPage?.pagination ?? { ...defaultPagination, page, limit };
  const { data: categories = [] } = useQuery({
    queryKey: queryKeys.admin.galleryCategories,
    queryFn: async () => {
      const res = await api.getPublicCategories('gallery');
      if (!res.success || !res.data) throw new Error('Failed to load gallery categories');
      return res.data;
    },
  });
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<GalleryForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const { file: pendingImage, previewUrl, setFile: setPendingImage } = usePendingImage();
  const [imageError, setImageError] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!modalOpen) setPendingImage(null);
  }, [modalOpen, setPendingImage]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('new') !== '1') return;
    setForm({ ...emptyForm });
    setEditingId(null);
    setModalOpen(true);
    url.searchParams.delete('new');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }, []);

  // ============================================================
  // CREATE
  // ============================================================

  const openCreate = () => {
    setPendingImage(null);
    setForm({ ...emptyForm });
    setEditingId(null);
    setModalOpen(true);
  };

  // ============================================================
  // EDIT
  // ============================================================

  const openEdit = (item: GalleryItem) => {
    setPendingImage(null);
    const ne = item.translations?.ne ?? {};
    setForm({
      title: item.title || '',
      description: item.description || '',
      image_url: item.image_url || '',
      category_id: item.category_id ?? '',
      sort_order: typeof item.sort_order === 'number' ? item.sort_order : 0,
      is_published: !!item.is_published,
      title_ne: typeof ne.title === 'string' ? ne.title : '',
      description_ne: typeof ne.description === 'string' ? ne.description : '',
      category_ne: typeof ne.category === 'string' ? ne.category : '',
    });

    setEditingId(item.id);
    setModalOpen(true);
  };

  // ============================================================
  // IMAGE UPLOAD
  // ============================================================

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }
    const validationError = getImageUploadError(file);
    if (validationError) {
      toast.error(validationError);
      event.target.value = '';
      return;
    }
    setPendingImage(file);
    event.target.value = '';
  };

  // ============================================================
  // SAVE
  // ============================================================

  const handleSave = async () => {
    if (!form.title.trim() || (!pendingImage && !form.image_url.trim())) {
      toast.error('Title and image are required');
      return;
    }

    setSaving(true);

    try {
      let imageUrl = form.image_url;
      if (pendingImage) {
        setUploadingImage(true);
        const uploaded = await api.uploadImageKit('gallery', pendingImage);
        imageUrl = uploaded.url;
        setForm((current) => ({ ...current, image_url: imageUrl }));
        setPendingImage(null);
        setUploadingImage(false);
      }
      let response: ApiResponse<GalleryItem>;
      const { title_ne, description_ne, category_ne, ...englishForm } = form;
      const payload = {
        ...englishForm,
        category_id: form.category_id || null,
        image_url: imageUrl,
        translations: { ne: { title: title_ne, description: description_ne, category: category_ne } },
      };

      if (editingId) {
        response = await api.updateGalleryItem(editingId, payload);
      } else {
        response = await api.createGalleryItem(payload);
      }

      if (response?.success || response?.data) {
        toast.success(editingId ? 'Gallery item updated' : 'Gallery item added');
        setModalOpen(false);
        setForm({ ...emptyForm });
        setEditingId(null);
        await refreshAdminData(queryClient, queryKeys.admin.gallery);
      } else {
        toast.error(response?.message || 'Failed to save gallery item');
      }
    } catch (error) {
      console.error('Failed to save gallery item:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to save gallery item');
    } finally {
      setSaving(false);
      setUploadingImage(false);
    }
  };

  // ============================================================
  // DELETE
  // ============================================================

  const handleDelete = async () => {
    if (!deleteId) {
      return;
    }

    try {
      await api.deleteGalleryItem(deleteId);
      toast.success('Gallery item deleted');
      setDeleteId(null);
      await refreshAdminData(queryClient, queryKeys.admin.gallery);
    } catch (error) {
      console.error('Failed to delete gallery item:', error);
      toast.error('Failed to delete item');
    }
  };

  // ============================================================
  // PUBLISH / UNPUBLISH
  // ============================================================

  const handleTogglePublish = async (item: GalleryItem) => {
    try {
      await api.updateGalleryItem(item.id, {
        is_published: !item.is_published,
      });

      toast.success(item.is_published ? 'Unpublished' : 'Published');
      await refreshAdminData(queryClient, queryKeys.admin.gallery);
    } catch (error) {
      console.error('Failed to update status:', error);
      toast.error('Failed to update status');
    }
  };

  // ============================================================
  // FILTER
  // ============================================================

  const normalizedSearch = search.toLowerCase().trim();

  const filtered = items.filter(
    (item) =>
      (item.title || '').toLowerCase().includes(normalizedSearch) ||
      (item.category || '').toLowerCase().includes(normalizedSearch)
  );

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">
            Gallery
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {pagination.total} total images
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/admin/gallery-categories" className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50">Manage Categories</Link>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />Add Image</button>
        </div>
      </div>

      {/* SEARCH */}
      <div className="admin-card mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search this page…"
            className="form-input pl-10 w-full"
          />
        </div>
      </div>

      <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={(value) => { setPage(1); setLimit(value); }} />
      {/* CONTENT */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, index) => (
            <div
              key={index}
              className="aspect-square bg-gray-200 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-card text-center py-16 text-gray-400">
          No gallery items found.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="group relative rounded-xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition-all bg-white flex flex-col justify-between"
            >
              {/* IMAGE */}
              <div className="relative aspect-square bg-gray-100">
                {item.image_url && !imageError[item.id] ? (
                  <ImageKitImage
                    src={item.image_url}
                    widths={[160, 240, 360, 480, 640]}
                    quality={60}
                    alt={item.title || 'Gallery image'}
                    fill
                    sizes="(max-width: 639px) calc((100vw - 64px) / 2), (max-width: 1023px) calc((100vw - 80px) / 3), 280px"
                    className="object-cover"
                    onError={() =>
                      setImageError((previous) => ({
                        ...previous,
                        [item.id]: true,
                      }))
                    }
                  />
                ) : (
                  <div className="w-full h-full bg-pcfi-green-50 flex flex-col items-center justify-center text-pcfi-green-500 text-xs gap-1 font-medium">
                    <ImageOff className="w-6 h-6 text-pcfi-green-400" />
                    <span>IMG</span>
                  </div>
                )}

                {/* ACTIONS */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleTogglePublish(item)}
                    className="p-2 bg-white rounded-lg hover:bg-amber-50 text-amber-600 transition-colors"
                    title={item.is_published ? 'Unpublish' : 'Publish'}
                  >
                    {item.is_published ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    onClick={() => openEdit(item)}
                    className="p-2 bg-white rounded-lg hover:bg-emerald-50 text-emerald-600 transition-colors"
                    title="Edit item"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setDeleteId(item.id)}
                    className="p-2 bg-white rounded-lg hover:bg-red-50 text-red-600 transition-colors"
                    title="Delete item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* INFO */}
              <div className="p-3 bg-white border-t border-gray-100">
                <p className="text-sm font-medium text-gray-950 truncate">
                  {item.title || 'Untitled'}
                </p>

                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-xs text-gray-500 font-medium">
                    {item.category || 'Uncategorized'}
                  </span>

                  <Badge variant={item.is_published ? 'green' : 'gray'}>
                    {item.is_published ? 'Live' : 'Hidden'}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      <Modal
        open={modalOpen}
        onClose={() => { if (!saving) setModalOpen(false); }}
        title={editingId ? 'Edit Image' : 'Add Image'}
        size="md"
      >
        <div className="space-y-4">
          {/* TITLE */}
          <div>
            <label className="form-label block text-sm font-medium mb-1">
              Title *
            </label>
            <input
              className="form-input w-full"
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="e.g. Bale Silage Production"
            />
          </div>

          <fieldset className="space-y-3 rounded-xl border border-pcfi-green-200 bg-pcfi-green-50/50 p-4">
            <legend className="px-2 font-semibold text-pcfi-green-800">नेपाली अनुवाद</legend>
            <div>
              <label className="form-label">नेपाली शीर्षक</label>
              <input className="form-input w-full" value={form.title_ne} onChange={(e) => setForm((current) => ({ ...current, title_ne: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">नेपाली विवरण</label>
              <textarea className="form-input w-full h-20 resize-none" value={form.description_ne} onChange={(e) => setForm((current) => ({ ...current, description_ne: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">नेपाली श्रेणी</label>
              <input className="form-input w-full" value={form.category_ne} onChange={(e) => setForm((current) => ({ ...current, category_ne: e.target.value }))} />
            </div>
          </fieldset>

          {/* IMAGE */}
          <div>
            <label className="form-label block text-sm font-medium mb-1">
              Image *
            </label>
            <input
              type="file"
                  aria-label="Choose gallery image"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageUpload}
              disabled={saving}
              className="block w-full text-sm text-gray-700 file:mr-3 file:rounded-lg file:border-0 file:bg-pcfi-green-100 file:px-3 file:py-2 file:font-medium file:text-pcfi-green-800 hover:file:bg-pcfi-green-200 disabled:opacity-50"
            />
            {pendingImage && <p className="mt-1 text-xs text-gray-500">{pendingImage.name} is ready to upload when you save.</p>}
            {uploadingImage && <p className="mt-1 text-xs text-gray-500" role="status">Uploading image…</p>}
            <input
              className="form-input mt-2 w-full"
              aria-label="Gallery image URL"
              value={form.image_url}
              onChange={(event) => { setPendingImage(null); setForm((current) => ({ ...current, image_url: event.target.value })); }}
              placeholder="Or paste an image URL"
            />
          </div>

          {/* IMAGE PREVIEW */}
          {(previewUrl || form.image_url) && (
            <div className="relative h-40 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
              <ImageKitImage
                src={previewUrl || form.image_url}
                widths={[320, 480, 640, 800]}
                quality={68}
                alt="Preview"
                fill
                sizes="640px"
                className="object-cover"
              />
            </div>
          )}

          {/* DESCRIPTION */}
          <div>
            <label className="form-label block text-sm font-medium mb-1">
              Description
            </label>
            <textarea
              className="form-input w-full h-20 resize-none"
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder="Optional description…"
            />
          </div>

          {/* CATEGORY + SORT */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="form-label block text-sm font-medium mb-1">
                Category
              </label>
              <select
                className="form-input w-full"
                value={form.category_id}
                onChange={(event) => setForm((current) => ({ ...current, category_id: event.target.value }))}
              >
                <option value="">Uncategorized</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </div>

            <div>
              <label className="form-label block text-sm font-medium mb-1">
                Sort Order
              </label>
              <input
                type="number"
                className="form-input w-full"
                value={form.sort_order}
                onChange={(event) => {
                  const value = parseInt(event.target.value, 10);
                  setForm((current) => ({
                    ...current,
                    sort_order: Number.isNaN(value) ? 0 : value,
                  }));
                }}
              />
            </div>
          </div>

          {/* PUBLISH */}
          <div className="flex items-center gap-3 pt-1">
            <input
              type="checkbox"
              id="gallery_published"
              checked={form.is_published}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  is_published: event.target.checked,
                }))
              }
              className="w-4 h-4 rounded text-emerald-600 border-gray-300 focus:ring-emerald-500"
            />
            <label
              htmlFor="gallery_published"
              className="text-sm font-medium text-gray-700 cursor-pointer"
            >
              Publish immediately
            </label>
          </div>

          {/* BUTTONS */}
          <div className="modal-actions">
            <button
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              onClick={handleSave}
              disabled={saving || uploadingImage}
              className="btn-primary py-2 px-4 disabled:opacity-60"
            >
              {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Image'}
            </button>
          </div>
        </div>
      </Modal>

      {/* DELETE CONFIRMATION */}
      <ConfirmDialog
        open={!!deleteId}
        title="Delete Image"
        message="This will permanently remove the image from the gallery."
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
