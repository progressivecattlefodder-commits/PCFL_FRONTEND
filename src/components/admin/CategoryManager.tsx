'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { queryKeys, refreshAdminData } from '@/lib/query-client';
import type { Category } from '@/types';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Pagination, { defaultPagination } from '@/components/admin/Pagination';

type Kind = 'product' | 'gallery';
type CategoryForm = { name: string; slug: string; description: string; sort_order: number };
const emptyForm: CategoryForm = { name: '', slug: '', description: '', sort_order: 0 };

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function errorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) return error.response?.data?.message ?? fallback;
  return error instanceof Error ? error.message : fallback;
}

export default function CategoryManager({ kind }: { kind: Kind }) {
  const client = useQueryClient();
  const queryKey = kind === 'product' ? queryKeys.admin.productCategories : queryKeys.admin.galleryCategories;
  const label = kind === 'product' ? 'Product' : 'Gallery';
  const parent = kind === 'product' ? '/admin/products' : '/admin/gallery';
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const { data: categoryPage, isPending } = useQuery({
    queryKey: [...queryKey, page, limit],
    queryFn: async () => {
      const result = await api.getAdminCategories(kind, { page, limit });
      if (!result.success || !result.data) throw new Error('Failed to load categories');
      return result;
    },
  });
  const categories = categoryPage?.data ?? [];
  const pagination = categoryPage?.pagination ?? { ...defaultPagination, page, limit };
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const create = () => {
    setForm(emptyForm);
    setEditingId(null);
    setModalOpen(true);
  };
  const edit = (category: Category) => {
    setForm({ name: category.name, slug: category.slug, description: category.description ?? '', sort_order: category.sort_order });
    setEditingId(category.id);
    setModalOpen(true);
  };
  const save = async () => {
    const name = form.name.trim();
    const slug = form.slug.trim();
    if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      toast.error('Enter a name and a lowercase slug using letters, numbers, and hyphens');
      return;
    }
    setSaving(true);
    try {
      const payload = { name, slug, description: form.description.trim(), sort_order: form.sort_order };
      if (editingId) await api.updateCategory(kind, editingId, payload);
      else await api.createCategory(kind, payload);
      toast.success(`${label} category ${editingId ? 'updated' : 'created'}`);
      setModalOpen(false);
      await refreshAdminData(client, queryKey);
      await client.invalidateQueries({ queryKey: kind === 'product' ? queryKeys.admin.products : queryKeys.admin.gallery });
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to save category'));
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.deleteCategory(kind, deleteId);
      toast.success('Category deleted');
      setDeleteId(null);
      await refreshAdminData(client, queryKey);
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to delete category'));
    } finally {
      setDeleting(false);
    }
  };

  return <div className="mx-auto max-w-5xl p-6">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <Link href={parent} className="text-sm font-medium text-pcfi-green-700 hover:underline">← Back to {label === 'Product' ? 'Products' : 'Gallery'}</Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-gray-900">{label} Categories</h1>
        <p className="mt-1 text-sm text-gray-500">{pagination.total} categories</p>
      </div>
      <button onClick={create} className="btn-primary"><Plus className="h-4 w-4" /> Add Category</button>
    </div>
    <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={(value) => { setPage(1); setLimit(value); }} />
    <div className="admin-card overflow-x-auto p-0">
      <table className="w-full text-sm">
        <thead className="border-b bg-gray-50 text-left text-xs uppercase text-gray-500"><tr>
          <th className="px-5 py-3">Name</th><th className="px-5 py-3">Slug</th><th className="px-5 py-3">Order</th><th className="px-5 py-3">Actions</th>
        </tr></thead>
        <tbody className="divide-y divide-gray-100">
          {isPending ? <tr><td colSpan={4} className="px-5 py-8 text-center text-gray-500">Loading categories…</td></tr>
            : categories.length === 0 ? <tr><td colSpan={4} className="px-5 py-8 text-center text-gray-500">No categories yet. Add one to organize {label.toLowerCase()} items.</td></tr>
            : categories.map((category) => <tr key={category.id}>
              <td className="px-5 py-3"><span className="font-medium text-gray-900">{category.name}</span>{category.description && <p className="text-xs text-gray-500">{category.description}</p>}</td>
              <td className="px-5 py-3 text-gray-600">{category.slug}</td>
              <td className="px-5 py-3 text-gray-600">{category.sort_order}</td>
              <td className="px-5 py-3"><div className="flex gap-2">
                <button onClick={() => edit(category)} aria-label={`Edit ${category.name}`} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => setDeleteId(category.id)} aria-label={`Delete ${category.name}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div></td>
            </tr>)}
        </tbody>
      </table>
    </div>
    <Modal open={modalOpen} onClose={() => { if (!saving) setModalOpen(false); }} title={`${editingId ? 'Edit' : 'Add'} ${label} Category`} size="md">
      <div className="space-y-4">
        <div><label className="form-label" htmlFor="category-name">Name *</label><input id="category-name" className="form-input" maxLength={100} value={form.name} onChange={(e) => setForm((current) => ({ ...current, name: e.target.value, slug: editingId ? current.slug : slugify(e.target.value) }))} /></div>
        <div><label className="form-label" htmlFor="category-slug">Slug *</label><input id="category-slug" className="form-input" maxLength={100} value={form.slug} onChange={(e) => setForm((current) => ({ ...current, slug: e.target.value }))} /></div>
        <div><label className="form-label" htmlFor="category-description">Description</label><textarea id="category-description" className="form-input" value={form.description} onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))} /></div>
        <div><label className="form-label" htmlFor="category-order">Sort Order</label><input id="category-order" type="number" className="form-input" value={form.sort_order} onChange={(e) => setForm((current) => ({ ...current, sort_order: Number(e.target.value) || 0 }))} /></div>
        <div className="modal-actions"><button onClick={() => setModalOpen(false)} disabled={saving} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">Cancel</button><button onClick={save} disabled={saving} className="btn-primary disabled:opacity-60">{saving ? 'Saving…' : 'Save Category'}</button></div>
      </div>
    </Modal>
    <ConfirmDialog open={Boolean(deleteId)} title="Delete Category" message="Categories assigned to products or gallery items cannot be deleted. Remove those assignments first." confirmLabel={deleting ? 'Deleting…' : 'Delete'} danger onConfirm={remove} onCancel={() => setDeleteId(null)} />
  </div>;
}
