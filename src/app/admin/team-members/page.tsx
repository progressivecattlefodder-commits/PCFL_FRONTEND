'use client';

import { useCallback, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Eye, EyeOff, Edit, Trash2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import axios from 'axios';
import { api } from '@/lib/api';
import { getImageUploadError } from '@/lib/upload-validation';
import { usePendingImage } from '@/lib/use-pending-image';
import { queryKeys, refreshAdminData } from '@/lib/query-client';
import Pagination, { defaultPagination } from '@/components/admin/Pagination';
import MemberOrderEditor from '@/components/admin/MemberOrderEditor';
import { imagekitUrl } from '@/lib/imagekit-url';

interface TeamMember {
  id: string | number;
  full_name: string;
  honorifics?: string | null;
  title: string;
  bio?: string;
  image_url?: string;
  display_order: number;
  is_published?: boolean;
  translations?: { ne?: Record<string, unknown> };
}

// Helper to resolve absolute image paths dynamically
const resolveImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) return url;
  if (url.startsWith('/images/')) return url;
  return `/${url.replace(/^\//, '')}`;
};

function MemberAvatar({ url, name }: { url?: string; name: string }) {
  const [hasError, setHasError] = useState(false);
  const resolvedUrl = resolveImageUrl(url);

  useEffect(() => {
    setHasError(false);
  }, [url]);

  if (!resolvedUrl || hasError) {
    return (
      <div className="w-10 h-10 rounded-full bg-pcfi-green-100 text-pcfi-green-800 font-bold flex items-center justify-center text-sm border border-pcfi-green-200 shrink-0">
        {name ? name.charAt(0).toUpperCase() : 'T'}
      </div>
    );
  }

  return (
    <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
      <img
        src={imagekitUrl(resolvedUrl, 128, 55)}
        alt={name}
        className="w-full h-full object-cover"
        onError={() => setHasError(true)}
      />
    </div>
  );
}

export default function AdminTeamMembersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const { data: memberPage, isPending: isLoading } = useQuery({
    queryKey: [...queryKeys.admin.teamMembers, page, limit],
    queryFn: async () => {
      const res = await api.getAdminTeamMembers({ page, limit });
      if (!res.success || !res.data) throw new Error('Failed to load team members');
      return res;
    },
  });
  const members = memberPage?.data ?? [];
  const pagination = memberPage?.pagination ?? { ...defaultPagination, page, limit };
  const [search, setSearch] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { file: pendingImage, previewUrl, setFile: setPendingImage } = usePendingImage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [deleteId, setDeleteId] = useState<string | number | null>(null);
  const [isReordering, setIsReordering] = useState(false);
  const loadOrder = useCallback(() => api.getTeamMemberOrder(), []);
  const saveOrder = useCallback((ids: string[]) => api.reorderTeamMembers(ids), []);
  const finishOrder = async () => {
    await refreshAdminData(queryClient, queryKeys.admin.teamMembers);
    setIsReordering(false);
  };

  // Form State
  const [formData, setFormData] = useState({
    full_name: '',
    honorifics: '',
    title: '',
    bio: '',
    image_url: '',
    display_order: 1,
    is_published: true,
    title_ne: '',
    bio_ne: '',
    full_name_ne: '',
  });

  useEffect(() => {
    if (!isModalOpen) setPendingImage(null);
  }, [isModalOpen, setPendingImage]);

  const handleOpenModal = async (member?: TeamMember) => {
    setPendingImage(null);
    if (member) {
      setEditingMember(member);
      setFormData({
        full_name: member.full_name || '',
        honorifics: member.honorifics || '',
        title: member.title || '',
        bio: member.bio || '',
        image_url: member.image_url || '',
        display_order: member.display_order,
        is_published: member.is_published ?? true,
        title_ne: typeof member.translations?.ne?.title === 'string' ? member.translations.ne.title : '',
        bio_ne: typeof member.translations?.ne?.bio === 'string' ? member.translations.ne.bio : '',
        full_name_ne: typeof member.translations?.ne?.full_name === 'string' ? member.translations.ne.full_name : '',
      });
    } else {
      const lastPage = await api.getAdminTeamMembers({ page: Math.max(1, pagination.total_pages), limit }).catch(() => null);
      const nextOrder = Math.max(pagination.total, ...(lastPage?.data ?? []).map((item) => item.display_order ?? 0)) + 1;
      setEditingMember(null);
      setFormData({
        full_name: '',
        honorifics: '',
        title: '',
        bio: '',
        image_url: '',
        display_order: nextOrder,
        is_published: true,
        title_ne: '',
        bio_ne: '',
        full_name_ne: '',
      });
    }
    setSaveError('');
    setIsModalOpen(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationError = getImageUploadError(file);
    if (validationError) {
      alert(validationError);
      e.target.value = '';
      return;
    }

    setPendingImage(file);
    e.target.value = '';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setSaveError('');
    if (members.some((member) => member.display_order === formData.display_order && member.id !== editingMember?.id)) {
      setSaveError('Display order is already assigned to another team member.');
      return;
    }
    const { title_ne, bio_ne, full_name_ne, ...englishFields } = formData;
    setIsSaving(true);
    try {
      let imageUrl = englishFields.image_url;
      if (pendingImage) {
        setIsUploading(true);
        const uploaded = await api.uploadImageKit('team-member', pendingImage);
        imageUrl = uploaded.url;
        setFormData((current) => ({ ...current, image_url: imageUrl }));
        setPendingImage(null);
        setIsUploading(false);
      }
      const payload = { ...englishFields, honorifics: englishFields.honorifics.trim() || null, image_url: imageUrl, translations: { ne: { full_name: full_name_ne, title: title_ne, bio: bio_ne } } };
      if (editingMember) {
        await api.updateTeamMember(editingMember.id, payload);
      } else {
        await api.createTeamMember(payload);
      }
      setIsModalOpen(false);
      await refreshAdminData(queryClient, queryKeys.admin.teamMembers);
    } catch (err) {
      console.error('Failed to save team member:', err);
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      setSaveError(status === 409
        ? 'Display order is already assigned to another team member.'
        : err instanceof Error ? err.message : 'Error saving team member. Please try again.');
    } finally {
      setIsSaving(false);
      setIsUploading(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await api.deleteTeamMember(deleteId);
      setDeleteId(null);
      await refreshAdminData(queryClient, queryKeys.admin.teamMembers);
    } catch (err) {
      console.error('Failed to delete team member:', err);
    }
  };

  const handleTogglePublish = async (member: TeamMember) => {
    try {
      await api.updateTeamMember(member.id, {
        is_published: !member.is_published,
      });
      await refreshAdminData(queryClient, queryKeys.admin.teamMembers);
    } catch (err) {
      console.error('Failed to toggle publish state:', err);
    }
  };

  const filteredMembers = members.filter(
    (m) =>
      m.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      m.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900">Team Members</h1>
          <p className="text-sm text-gray-500 mt-1">{pagination.total} total members</p>
        </div>
        {!isReordering && <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setIsReordering(true)} className="rounded-xl border border-pcfi-green-700 px-4 py-2.5 font-medium text-pcfi-green-700 hover:bg-pcfi-green-50">Change Order</button>
          <button
            onClick={() => handleOpenModal()}
            className="inline-flex items-center gap-2 bg-pcfi-green-700 hover:bg-pcfi-green-800 text-white font-medium px-4 py-2.5 rounded-xl transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Team Member
          </button>
        </div>}
      </div>

      {isReordering ? <MemberOrderEditor load={loadOrder} save={saveOrder} onCancel={() => setIsReordering(false)} onSaved={finishOrder} /> : <>
      {/* Search Input */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search this page by name or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-pcfi-green-600"
          />
        </div>
      </div>

      <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={(value) => { setPage(1); setLimit(value); }} />
      {/* Members Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400">Loading members...</div>
        ) : filteredMembers.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No members found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50 text-xs uppercase font-semibold text-gray-500 tracking-wider">
                  <th className="px-6 py-4">Member</th>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Order</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <MemberAvatar url={member.image_url} name={member.full_name} />
                        <div>
                          <p className="font-semibold text-gray-900">
                            {[member.honorifics, member.full_name].filter(Boolean).join(' ')}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-600">{member.title}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                          member.is_published ?? true
                            ? 'bg-green-100 text-green-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {member.is_published ?? true ? 'Published' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">{member.display_order}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleTogglePublish(member)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
                          title="Toggle Visibility"
                        >
                          {member.is_published ?? true ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleOpenModal(member)}
                          className="p-1.5 text-gray-400 hover:text-pcfi-green-700 transition-colors"
                          title="Edit Member"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteId(member.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                          title="Delete Member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      </>}

      {/* Modal Form */}
      <Modal open={isModalOpen} onClose={() => { if (!isSaving) setIsModalOpen(false); }} title={editingMember ? 'Edit Team Member' : 'Add Team Member'} size="lg">
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="e.g. Gopal Thapa"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-pcfi-green-600"
                />
              </div>
              <input type="text" value={formData.full_name_ne} onChange={(e) => setFormData({ ...formData, full_name_ne: e.target.value })} placeholder="नेपाली नाम" className="w-full px-3 py-2 bg-pcfi-green-50 border border-pcfi-green-200 rounded-xl text-sm" />

              <div>
                <label htmlFor="team-honorifics" className="block text-xs font-semibold text-gray-700 mb-1">Honorifics</label>
                <input id="team-honorifics" type="text" maxLength={12} value={formData.honorifics} onChange={(e) => setFormData({ ...formData, honorifics: e.target.value })} placeholder="e.g. Dr." className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-pcfi-green-600" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Title / Designation</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Chairman / Director"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-pcfi-green-600"
                />
                <input type="text" value={formData.title_ne} onChange={(e) => setFormData({ ...formData, title_ne: e.target.value })} placeholder="नेपाली पद" className="mt-2 w-full px-3 py-2 bg-pcfi-green-50 border border-pcfi-green-200 rounded-xl text-sm" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Team Member Photo</label>
                <input
                  type="file"
                  aria-label="Choose team member photo"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileUpload}
                  disabled={isSaving}
                  className="block w-full text-sm text-gray-700 file:mr-3 file:rounded-lg file:border-0 file:bg-pcfi-green-100 file:px-3 file:py-2 file:font-medium file:text-pcfi-green-800 hover:file:bg-pcfi-green-200 disabled:opacity-50"
                />
                {pendingImage && <p className="mt-1 text-xs text-gray-500">{pendingImage.name} is ready to upload when you save.</p>}
                {isUploading && <p className="mt-1 text-xs text-gray-500" role="status">Uploading photo…</p>}
                <input
                  type="text"
                  aria-label="Team member photo URL"
                  value={formData.image_url}
                  onChange={(e) => { setPendingImage(null); setFormData({ ...formData, image_url: e.target.value }); }}
                  placeholder="Or paste an image URL"
                  className="mt-2 w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-pcfi-green-600"
                />
              </div>

              {/* Avatar Live Preview */}
              {(previewUrl || formData.image_url) && (
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <MemberAvatar url={previewUrl || formData.image_url} name={formData.full_name || 'Preview'} />
                  <span className="text-xs text-gray-500 truncate">Image Preview</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Biography</label>
                <textarea
                  rows={4}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Enter team member bio..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-pcfi-green-600"
                />
                <textarea rows={4} value={formData.bio_ne} onChange={(e) => setFormData({ ...formData, bio_ne: e.target.value })} placeholder="नेपाली जीवनी" className="mt-2 w-full px-3 py-2 bg-pcfi-green-50 border border-pcfi-green-200 rounded-xl text-sm" />
              </div>

              <div>
                <label htmlFor="team-display-order" className="block text-xs font-semibold text-gray-700 mb-1">Display Order</label>
                <input
                  id="team-display-order"
                  type="number"
                  min={1}
                  max={2147483647}
                  step={1}
                  required
                  value={formData.display_order}
                  onChange={(e) => setFormData({ ...formData, display_order: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-pcfi-green-600"
                />
                <p className="mt-1 text-xs text-gray-500">Lower numbers appear first. Each team member needs a different number.</p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 text-sm text-gray-700 font-medium">
                  <input
                    type="checkbox"
                    checked={formData.is_published}
                    onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                    className="rounded border-gray-300 text-pcfi-green-700 focus:ring-pcfi-green-600"
                  />
                  Publish on Website
                </label>
              </div>

              {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSaving}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 text-sm font-medium bg-pcfi-green-700 hover:bg-pcfi-green-800 disabled:opacity-50 text-white rounded-xl transition-colors shadow-sm"
                >
                  {isUploading ? 'Uploading…' : isSaving ? 'Saving…' : 'Save Member'}
                </button>
              </div>
            </form>
      </Modal>
      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Team Member"
        message="This will permanently remove the team member and their profile."
        confirmLabel="Delete Member"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
