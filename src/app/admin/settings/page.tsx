'use client';

import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, Layout, User as UserIcon, Upload, Loader2, Building2, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { getImageUploadError } from '@/lib/upload-validation';
import { usePendingImage } from '@/lib/use-pending-image';
import { useAuth } from '@/lib/auth-context';
import { queryKeys, refreshAdminData } from '@/lib/query-client';
import { imagekitUrl } from '@/lib/imagekit-url';
import { CompanyDetails, HeroSection } from '@/types';

const socialPlatforms = ['facebook', 'instagram', 'whatsapp', 'youtube', 'linkedin', 'tiktok', 'twitter'] as const;
const adminSecondaryButton = 'btn-secondary border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-900';
type CompanyDetailsForm = Omit<CompanyDetails, 'id' | 'updated_at'>;

function CompanyDetailsTab() {
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useQuery({
    queryKey: queryKeys.admin.companyDetails,
    queryFn: async () => {
      const response = await api.getAdminCompanyDetails();
      if (!response.success || !response.data) throw new Error('Failed to load company details');
      return response.data;
    },
  });
  const [details, setDetails] = useState<CompanyDetailsForm>({
    office_location: '', primary_email: '', secondary_emails: [''], contact_numbers: [], social_links: {},
  });
  const [newPlatform, setNewPlatform] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setDetails({
      office_location: data.office_location,
      primary_email: data.primary_email,
      secondary_emails: data.secondary_emails?.length ? data.secondary_emails : [''],
      contact_numbers: data.contact_numbers ?? [],
      social_links: data.social_links ?? {},
    });
  }, [data]);

  const updateList = (field: 'secondary_emails' | 'contact_numbers', index: number, value: string) => {
    setDetails((current) => ({ ...current, [field]: current[field].map((item, i) => i === index ? value : item) }));
  };

  const removeListItem = (field: 'secondary_emails' | 'contact_numbers', index: number) => {
    setDetails((current) => ({ ...current, [field]: current[field].filter((_, i) => i !== index) }));
  };

  const addPlatform = () => {
    const platform = newPlatform.trim().toLowerCase();
    if (!/^[a-z][a-z0-9_-]{0,49}$/.test(platform)) {
      toast.error('Use letters, numbers, underscores or hyphens for the platform name');
      return;
    }
    if (platform in details.social_links || socialPlatforms.some((name) => name === platform)) {
      toast.error('That platform already exists');
      return;
    }
    setDetails((current) => ({ ...current, social_links: { ...current.social_links, [platform]: '' } }));
    setNewPlatform('');
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload: CompanyDetailsForm = {
        office_location: details.office_location.trim(),
        primary_email: details.primary_email.trim(),
        secondary_emails: details.secondary_emails.map((value) => value.trim()).filter(Boolean),
        contact_numbers: details.contact_numbers.map((value) => value.trim()).filter(Boolean),
        social_links: Object.fromEntries(Object.entries(details.social_links).map(([key, value]) => [key, value.trim()]).filter(([, value]) => value)),
      };
      const response = await api.updateCompanyDetails(payload);
      if (!response.success) throw new Error(response.message || 'Failed to update company details');
      toast.success('Company details updated');
      await refreshAdminData(queryClient, queryKeys.admin.companyDetails);
    } catch (error: any) {
      const serverError = error?.response?.data?.error ?? error?.response?.data?.message;
      toast.error(typeof serverError === 'string' ? serverError : error?.message || 'Failed to update company details');
    } finally {
      setSaving(false);
    }
  };

  if (isPending) return <div className="admin-card text-sm text-gray-500">Loading company details…</div>;
  if (isError) return <div className="admin-card text-sm text-red-600">Could not load company details. Please try again.</div>;

  return (
    <form className="admin-card space-y-6" onSubmit={save}>
      <div>
        <h2 className="font-display text-lg font-bold text-gray-900">Company Details</h2>
        <p className="text-sm text-gray-500">Edit the office contact details and social profiles.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="form-label" htmlFor="office-location">Office Location</label>
          <textarea id="office-location" className="form-input" rows={2} maxLength={1000} value={details.office_location} onChange={(event) => setDetails((current) => ({ ...current, office_location: event.target.value }))} />
        </div>
        <div>
          <label className="form-label" htmlFor="primary-email">Primary Email</label>
          <input id="primary-email" className="form-input" type="email" required maxLength={255} value={details.primary_email} onChange={(event) => setDetails((current) => ({ ...current, primary_email: event.target.value }))} />
        </div>
      </div>
      {(['secondary_emails', 'contact_numbers'] as const).map((field) => (
        <div key={field}>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium text-gray-900">{field === 'secondary_emails' ? 'Secondary Emails' : 'Contact Numbers'}</h3>
            <button type="button" className={`${adminSecondaryButton} py-1.5 px-3 text-sm disabled:opacity-60`} disabled={details[field].length >= (field === 'secondary_emails' ? 20 : 30)} onClick={() => setDetails((current) => ({ ...current, [field]: [...current[field], ''] }))}>
              <Plus className="w-4 h-4" /> {field === 'secondary_emails' ? 'Add Email' : 'Add Number'}
            </button>
          </div>
          <div className="space-y-2">
            {details[field].map((value, index) => (
              <div className="flex gap-2" key={`${field}-${index}`}>
                <input className="form-input" aria-label={`${field === 'secondary_emails' ? 'Secondary email' : 'Contact number'} ${index + 1}`} placeholder={field === 'secondary_emails' ? 'name@example.com' : '+977 ...'} type={field === 'secondary_emails' ? 'email' : 'tel'} maxLength={field === 'secondary_emails' ? 255 : 50} value={value} onChange={(event) => updateList(field, index, event.target.value)} />
                <button type="button" className={`${adminSecondaryButton} px-3`} aria-label={`Remove ${field === 'secondary_emails' ? 'secondary email' : 'contact number'} ${index + 1}`} onClick={() => removeListItem(field, index)}><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">Social Links</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {socialPlatforms.map((platform) => (
            <div key={platform}>
              <label className="form-label capitalize" htmlFor={`social-${platform}`}>{platform === 'twitter' ? 'X / Twitter' : platform}</label>
              <input id={`social-${platform}`} className="form-input" type="url" placeholder="https://" maxLength={2048} value={details.social_links[platform] ?? ''} onChange={(event) => setDetails((current) => ({ ...current, social_links: { ...current.social_links, [platform]: event.target.value } }))} />
            </div>
          ))}
          {Object.entries(details.social_links).filter(([platform]) => !socialPlatforms.includes(platform as typeof socialPlatforms[number])).map(([platform, url]) => (
            <div key={platform}>
              <label className="form-label capitalize" htmlFor={`social-${platform}`}>{platform}</label>
              <div className="flex gap-2">
                <input id={`social-${platform}`} className="form-input" type="url" placeholder="https://" maxLength={2048} value={url} onChange={(event) => setDetails((current) => ({ ...current, social_links: { ...current.social_links, [platform]: event.target.value } }))} />
                <button type="button" className={`${adminSecondaryButton} px-3`} aria-label={`Remove ${platform} link`} onClick={() => setDetails((current) => { const social_links = { ...current.social_links }; delete social_links[platform]; return { ...current, social_links }; })}><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-4">
          <input className="form-input max-w-xs" aria-label="New social platform" placeholder="Other platform" maxLength={50} value={newPlatform} onChange={(event) => setNewPlatform(event.target.value)} />
          <button type="button" className={`${adminSecondaryButton} py-2 px-3`} onClick={addPlatform}><Plus className="w-4 h-4" /> Add Link</button>
        </div>
      </div>
      <div className="flex justify-end pt-4 border-t border-gray-100">
        <button type="submit" disabled={saving} className="btn-primary py-2 disabled:opacity-60"><Save className="w-4 h-4" />{saving ? 'Saving…' : 'Save Company Details'}</button>
      </div>
    </form>
  );
}

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: savedHero, isPending: loading } = useQuery({
    queryKey: queryKeys.admin.hero,
    queryFn: async (): Promise<HeroSection> => {
      const res = await api.getHero();
      if (!res?.success || !res?.data) throw new Error('Failed to load hero section');
      return res.data;
    },
  });
  const [hero, setHero] = useState<Partial<HeroSection>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { file: pendingImage, previewUrl, setFile: setPendingImage } = usePendingImage();
  const [tab, setTab] = useState<'hero' | 'company' | 'account'>('hero');
  const setNepaliHeroText = (field: string, value: string) => setHero((current) => ({
    ...current,
    translations: {
      ...current.translations,
      ne: { ...(current.translations?.ne ?? {}), [field]: value },
    },
  }));

  useEffect(() => {
    if (savedHero) setHero(savedHero);
  }, [savedHero]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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

const handleSaveHero = async () => {
  setSaving(true);
  try {
    let imageUrl = hero.background_image_url ?? '';
    if (pendingImage) {
      setUploading(true);
      const uploaded = await api.uploadImageKit('hero', pendingImage);
      imageUrl = uploaded.url;
      setHero((current) => ({ ...current, background_image_url: imageUrl }));
      setPendingImage(null);
      setUploading(false);
    }
    const res = await api.updateHero({
      heading: hero.heading ?? '',
      subheading: hero.subheading ?? '',
      description: hero.description ?? '',
      primary_cta_text: hero.primary_cta_text ?? '',
      primary_cta_link: hero.primary_cta_link ?? '',
      secondary_cta_text: hero.secondary_cta_text ?? '',
      secondary_cta_link: hero.secondary_cta_link ?? '',
      translations: hero.translations ?? { ne: {} },
      background_image_url: imageUrl,
      is_active: hero.is_active ?? true,
    });

    if (res?.success) {
      toast.success('Hero section updated');
      await refreshAdminData(queryClient, queryKeys.admin.hero);
    } else {
      const msg = typeof res?.message === 'string' ? res.message : 'Failed to update hero section';
      toast.error(msg);
    }
  } catch (error: any) {
    console.error('Update Hero Error:', error);
    
    const errPayload = error?.response?.data?.message;
    const errorMessage = Array.isArray(errPayload)
      ? errPayload.join(', ')
      : typeof errPayload === 'string'
      ? errPayload
      : 'Failed to update hero section';

    toast.error(errorMessage);
  } finally {
    setSaving(false);
    setUploading(false);
  }
};

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-0.5">Manage your homepage hero, company details and account.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {[
          { key: 'hero', label: 'Hero Section', icon: Layout },
          { key: 'company', label: 'Company Details', icon: Building2 },
          { key: 'account', label: 'My Account', icon: UserIcon },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key as 'hero' | 'company' | 'account')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === key
                ? 'border-pcfi-green-600 text-pcfi-green-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'hero' && (
        <div className="admin-card">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-10 bg-gray-100 rounded" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="form-label">Heading</label>
                <input
                  className="form-input"
                  value={hero.heading || ''}
                  onChange={(e) => setHero((h) => ({ ...h, heading: e.target.value }))}
                />
                <input className="form-input mt-2" aria-label="नेपाली शीर्षक" placeholder="नेपाली शीर्षक" value={String(hero.translations?.ne?.heading ?? '')} onChange={(e) => setNepaliHeroText('heading', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Subheading</label>
                <input
                  className="form-input"
                  value={hero.subheading || ''}
                  onChange={(e) => setHero((h) => ({ ...h, subheading: e.target.value }))}
                />
                <input className="form-input mt-2" aria-label="नेपाली उपशीर्षक" placeholder="नेपाली उपशीर्षक" value={String(hero.translations?.ne?.subheading ?? '')} onChange={(e) => setNepaliHeroText('subheading', e.target.value)} />
              </div>
              <div>
                <label className="form-label">Description</label>
                <textarea
                  className="form-input h-24 resize-none"
                  value={hero.description || ''}
                  onChange={(e) => setHero((h) => ({ ...h, description: e.target.value }))}
                />
                <textarea className="form-input h-24 resize-none mt-2" aria-label="नेपाली विवरण" placeholder="नेपाली विवरण" value={String(hero.translations?.ne?.description ?? '')} onChange={(e) => setNepaliHeroText('description', e.target.value)} />
              </div>

              {/* Background Image with File Upload */}
              <div>
                <label className="form-label">Background Image</label>
                <div className="flex gap-2 items-center">
                  <input
                    className="form-input flex-1"
                    value={hero.background_image_url || ''}
                    onChange={(e) => { setPendingImage(null); setHero((h) => ({ ...h, background_image_url: e.target.value })); }}
                    placeholder="https://... or upload image"
                  />
                  <label className="btn-secondary py-2 px-4 cursor-pointer flex items-center gap-2 shrink-0">
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
                    ) : (
                      <Upload className="w-4 h-4 text-gray-500" />
                    )}
                    <span className="text-sm font-medium">
                      {uploading ? 'Uploading…' : 'Choose image'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={handleImageUpload}
                      disabled={saving}
                    />
                  </label>
                </div>
                {pendingImage && <p className="mt-1 text-xs text-gray-500">{pendingImage.name} is ready to upload when you save.</p>}
                {uploading && <p className="mt-1 text-xs text-gray-500" role="status">Uploading image…</p>}
                {(previewUrl || hero.background_image_url) && (
                  <div className="mt-2 relative w-32 h-20 rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                    <img
                      src={previewUrl || imagekitUrl(hero.background_image_url, 960, 65)}
                      alt="Hero background preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="form-label">Primary Button Text</label>
                  <input
                    className="form-input"
                    value={hero.primary_cta_text || ''}
                    onChange={(e) => setHero((h) => ({ ...h, primary_cta_text: e.target.value }))}
                  />
                  <input className="form-input mt-2" aria-label="नेपाली प्राथमिक बटन" placeholder="नेपाली बटनको पाठ" value={String(hero.translations?.ne?.primary_cta_text ?? '')} onChange={(e) => setNepaliHeroText('primary_cta_text', e.target.value)} />
                </div>
                <div>
                  <label className="form-label">Primary Button Link</label>
                  <input
                    className="form-input"
                    value={hero.primary_cta_link || ''}
                    onChange={(e) => setHero((h) => ({ ...h, primary_cta_link: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="form-label">Secondary Button Text</label>
                  <input
                    className="form-input"
                    value={hero.secondary_cta_text || ''}
                    onChange={(e) => setHero((h) => ({ ...h, secondary_cta_text: e.target.value }))}
                  />
                  <input className="form-input mt-2" aria-label="नेपाली दोस्रो बटन" placeholder="नेपाली बटनको पाठ" value={String(hero.translations?.ne?.secondary_cta_text ?? '')} onChange={(e) => setNepaliHeroText('secondary_cta_text', e.target.value)} />
                </div>
                <div>
                  <label className="form-label">Secondary Button Link</label>
                  <input
                    className="form-input"
                    value={hero.secondary_cta_link || ''}
                    onChange={(e) => setHero((h) => ({ ...h, secondary_cta_link: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button onClick={handleSaveHero} disabled={saving || uploading} className="btn-primary py-2 disabled:opacity-60">
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving…' : 'Save Hero Section'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'company' && <CompanyDetailsTab />}

      {tab === 'account' && (
        <div className="admin-card">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-pcfi-gold-500 rounded-full flex items-center justify-center text-white text-xl font-bold shrink-0">
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : '?'}
            </div>
            <div>
              <p className="font-display text-lg font-bold text-gray-900">{user?.full_name || 'N/A'}</p>
              <p className="text-gray-500 text-sm">{user?.email || 'N/A'}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-gray-400 text-xs mb-1">Role</p>
              <p className="font-medium text-gray-900 capitalize">{user?.role || '—'}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-gray-400 text-xs mb-1">Account Status</p>
              <p className="font-medium text-green-700">{user?.is_active ? 'Active' : 'Inactive'}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-gray-400 text-xs mb-1">Member Since</p>
              <p className="font-medium text-gray-900">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-gray-400 text-xs mb-1">Last Login</p>
              <p className="font-medium text-gray-900">
                {user?.last_login ? new Date(user.last_login).toLocaleString() : 'Never'}
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-6">
            An administrator can reset your password from the Users page.
          </p>
        </div>
      )}
    </div>
  );
}
