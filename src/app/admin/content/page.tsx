'use client';

import { useEffect, useState, useCallback } from 'react';
import { FileText, Save, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { ContentBlock } from '@/types';
import Badge from '@/components/ui/Badge';

export default function AdminContentPage() {
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editTitleNe, setEditTitleNe] = useState('');
  const [editContentNe, setEditContentNe] = useState('');
  const [editPublished, setEditPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  // Contact info specific fields
  const [contactFields, setContactFields] = useState({
    phone_cor: '',
    phone_pro: '',
    email: '',
    address_cor: '',
    address_pro: '',
    facebook: '',
    instagram: '',
    youtube: '',
    linkedin: '',
    tiktok: '',
    twitter: '',
    tagline: '',
  });
  const [contactFieldsNe, setContactFieldsNe] = useState({ address: '', address_cor: '', address_pro: '', tagline: '' });

  const fetchBlocks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAdminContent();
      if (res?.success && res?.data) {
        setBlocks(res.data);
      }
    } catch {
      toast.error('Failed to load content blocks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlocks();
  }, [fetchBlocks]);

  const openEditor = (block: ContentBlock) => {
    setActiveKey(block.key);
    setEditTitle(block.title || '');
    setEditContent(block.content || '');
    const ne = block.translations?.ne ?? {};
    setEditTitleNe(typeof ne.title === 'string' ? ne.title : '');
    setEditContentNe(typeof ne.content === 'string' ? ne.content : '');
    setEditPublished(!!block.is_published);

    if (block.key === 'contact_info') {
      const meta = (block.metadata as Record<string, unknown>) || {};
      const social = (meta.social as Record<string, string>) || {};
      const metaNe = (ne.metadata as Record<string, string>) || {};
      setContactFieldsNe({
        address: metaNe.address || metaNe.address_cor || '',
        address_cor: metaNe.address_cor || '',
        address_pro: metaNe.address_pro || '',
        tagline: metaNe.tagline || '',
      });

      setContactFields({
        phone_cor: (meta.phone_cor as string) || (meta.phone as string) || '',
        phone_pro: (meta.phone_pro as string) || '',
        email: (meta.email as string) || '',
        address_cor: (meta.address_cor as string) || (meta.address as string) || '',
        address_pro: (meta.address_pro as string) || '',
        facebook: social.facebook || '',
        instagram: social.instagram || '',
        youtube: social.youtube || '',
        linkedin: social.linkedin || '',
        tiktok: social.tiktok || '',
        twitter: social.twitter || '',
        tagline: (meta.tagline as string) || '',
      });
    }
  };

  const handleSave = async () => {
    if (!activeKey) return;
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        title: editTitle,
        content: editContent,
        is_published: editPublished,
        translations: {
          ne: {
            title: editTitleNe,
            content: editContentNe,
            ...(activeKey === 'contact_info'
              ? { metadata: contactFieldsNe }
              : {}),
          },
        },
      };

      if (activeKey === 'contact_info') {
        payload.metadata = {
          // Keep the legacy general fields in sync for the About page.
          phone: contactFields.phone_cor,
          phone_cor: contactFields.phone_cor,
          phone_pro: contactFields.phone_pro,
          email: contactFields.email,
          address: contactFields.address_cor,
          address_cor: contactFields.address_cor,
          address_pro: contactFields.address_pro,
          tagline: contactFields.tagline,
          social: {
            facebook: contactFields.facebook,
            instagram: contactFields.instagram,
            youtube: contactFields.youtube,
            linkedin: contactFields.linkedin,
            tiktok: contactFields.tiktok,
            twitter: contactFields.twitter,
          },
        };
      }

      const res = await api.updateContent(activeKey, payload);
      if (res?.success) {
        toast.success('Content updated');
        setActiveKey(null);
        fetchBlocks();
      }
    } catch {
      toast.error('Failed to update content');
    } finally {
      setSaving(false);
    }
  };

  const friendlyLabel = (key: string) =>
    key
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-gray-900">Content Management</h1>
        <p className="text-gray-500 text-sm mt-0.5">Edit static page content shown across the website.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* List */}
        <div className="lg:col-span-1 space-y-3">
          {loading ? (
            [...Array(5)].map((_, i) => <div key={i} className="admin-card h-20 animate-pulse bg-gray-100 rounded-lg" />)
          ) : blocks.length === 0 ? (
            <div className="admin-card text-center py-8 text-gray-400 text-sm">No content blocks found.</div>
          ) : (
            blocks.map((block) => (
              <button
                key={block.key}
                onClick={() => openEditor(block)}
                className={`w-full text-left admin-card hover:border-pcfi-green-300 transition-all ${
                  activeKey === block.key ? 'border-pcfi-green-500 ring-1 ring-pcfi-green-200' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-pcfi-green-50 rounded-lg flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4 text-pcfi-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{block.title}</p>
                      <p className="text-gray-400 text-xs mt-0.5">{friendlyLabel(block.key)}</p>
                    </div>
                  </div>
                  <Badge variant={block.is_published ? 'green' : 'gray'}>
                    {block.is_published ? 'Live' : 'Hidden'}
                  </Badge>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Editor */}
        <div className="lg:col-span-2">
          {!activeKey ? (
            <div className="admin-card h-full min-h-[300px] flex flex-col items-center justify-center py-20 text-gray-400">
              <FileText className="w-10 h-10 mb-3" />
              <p className="text-sm">Select a content block to edit</p>
            </div>
          ) : (
            <div className="admin-card">
              <h2 className="font-display text-base font-bold text-gray-900 mb-5">
                Editing: {friendlyLabel(activeKey)}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="form-label">Title</label>
                  <input className="form-input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                </div>

                <div>
                  <label className="form-label">Content</label>
                  <textarea
                    className="form-input h-32 resize-none"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                  />
                </div>

                <fieldset className="space-y-4 rounded-xl border border-pcfi-green-200 bg-pcfi-green-50/50 p-4">
                  <legend className="px-2 font-semibold text-pcfi-green-800">नेपाली अनुवाद</legend>
                  <div>
                    <label className="form-label">नेपाली शीर्षक</label>
                    <input className="form-input" value={editTitleNe} onChange={(e) => setEditTitleNe(e.target.value)} />
                  </div>
                  <div>
                    <label className="form-label">नेपाली सामग्री</label>
                    <textarea className="form-input h-32 resize-y" value={editContentNe} onChange={(e) => setEditContentNe(e.target.value)} />
                  </div>
                </fieldset>

                {activeKey === 'contact_info' && (
                  <div className="space-y-4 pt-4 border-t border-gray-100">
                    <p className="text-sm font-semibold text-gray-700">Office Contact Details</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="form-label">Corporate Office Phone</label>
                        <input className="form-input" value={contactFields.phone_cor} onChange={(e) => setContactFields((f) => ({ ...f, phone_cor: e.target.value }))} />
                      </div>
                      <div>
                        <label className="form-label">Registered Office Phone</label>
                        <input className="form-input" value={contactFields.phone_pro} onChange={(e) => setContactFields((f) => ({ ...f, phone_pro: e.target.value }))} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="form-label">Corporate Office Address</label>
                        <input className="form-input" value={contactFields.address_cor} onChange={(e) => setContactFields((f) => ({ ...f, address_cor: e.target.value }))} />
                      </div>
                      <div>
                        <label className="form-label">Registered Office Address</label>
                        <input className="form-input" value={contactFields.address_pro} onChange={(e) => setContactFields((f) => ({ ...f, address_pro: e.target.value }))} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="form-label flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> General Email</label>
                        <input className="form-input" value={contactFields.email} onChange={(e) => setContactFields((f) => ({ ...f, email: e.target.value }))} />
                      </div>
                      <div>
                        <label className="form-label">Tagline</label>
                        <input className="form-input" value={contactFields.tagline} onChange={(e) => setContactFields((f) => ({ ...f, tagline: e.target.value }))} />
                      </div>
                    </div>
                    <fieldset className="space-y-3 rounded-xl border border-pcfi-green-200 bg-pcfi-green-50/50 p-4">
                      <legend className="px-2 font-semibold text-pcfi-green-800">नेपाली सम्पर्क विवरण</legend>
                      <div>
                        <label className="form-label">कर्पोरेट कार्यालयको ठेगाना</label>
                        <input className="form-input" value={contactFieldsNe.address_cor} onChange={(e) => setContactFieldsNe((f) => ({ ...f, address_cor: e.target.value }))} />
                      </div>
                      <div>
                        <label className="form-label">दर्ता कार्यालयको ठेगाना</label>
                        <input className="form-input" value={contactFieldsNe.address_pro} onChange={(e) => setContactFieldsNe((f) => ({ ...f, address_pro: e.target.value }))} />
                      </div>
                      <div>
                        <label className="form-label">नारा</label>
                        <input className="form-input" value={contactFieldsNe.tagline} onChange={(e) => setContactFieldsNe((f) => ({ ...f, tagline: e.target.value }))} />
                      </div>
                    </fieldset>
                    <p className="text-sm font-semibold text-gray-700 pt-2">Social Links</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(['facebook', 'instagram', 'youtube', 'linkedin', 'tiktok', 'twitter'] as const).map((key) => (
                        <div key={key}>
                          <label className="form-label capitalize">{key}</label>
                          <input
                            className="form-input"
                            value={contactFields[key]}
                            onChange={(e) => setContactFields((f) => ({ ...f, [key]: e.target.value }))}
                            placeholder={`https://${key}.com/...`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="content_published"
                    checked={editPublished}
                    onChange={(e) => setEditPublished(e.target.checked)}
                    className="w-4 h-4 rounded text-pcfi-green-600 border-gray-300 focus:ring-pcfi-green-500"
                  />
                  <label htmlFor="content_published" className="text-sm font-medium text-gray-700">
                    Published (visible on site)
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => setActiveKey(null)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button onClick={handleSave} disabled={saving} className="btn-primary py-2 disabled:opacity-60">
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
