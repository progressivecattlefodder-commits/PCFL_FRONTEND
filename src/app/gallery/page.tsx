'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ImageKitImage from '@/components/ui/ImageKitImage';
import { X, ImageOff } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';

import PublicLayout from '@/components/layout/PublicLayout';
import { api } from '@/lib/api';
import type { Category, GalleryItem } from '@/types';
import { publicGallerySnapshot } from '@/lib/public-snapshot';
import { useLanguage } from '@/lib/language-context';
import { queryKeys } from '@/lib/query-client';

export default function GalleryPage() {
  const { t, text } = useLanguage();
  const { data: fetchedItems, isPending } = useQuery({
    queryKey: queryKeys.public.gallery,
    queryFn: async (): Promise<GalleryItem[]> => {
      const res = await api.getPublicGallery();
      if (res?.success && Array.isArray(res.data)) return res.data;
      if (Array.isArray(res)) return res as GalleryItem[];
      throw new Error('Failed to load gallery');
    },
  });
  const items = fetchedItems ?? publicGallerySnapshot;
  const isLoading = isPending && publicGallerySnapshot.length === 0;
  const { data: fetchedCategories } = useQuery({
    queryKey: queryKeys.public.galleryCategories,
    queryFn: async (): Promise<Category[]> => {
      const res = await api.getPublicCategories('gallery');
      if (!res.success || !Array.isArray(res.data)) throw new Error('Failed to load gallery categories');
      return res.data;
    },
  });
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const categories = fetchedCategories ?? Array.from(new Set(items.map((i) => i.category).filter((name): name is string => Boolean(name))))
    .map((name) => ({ id: name, name }));
  const selectedCategory = categories.find((category) => category.id === activeCategory);
  const currentCategory = selectedCategory ? activeCategory : 'All';

  const filtered =
    currentCategory === 'All'
      ? items
      : items.filter((i) => i.category_id === currentCategory || (!i.category_id && i.category === selectedCategory?.name));

  return (
    <PublicLayout>
      {/* Header Banner */}
      <div className="bg-pcfi-green-800 py-16 text-center">
        <p className="text-pcfi-gold-400 font-semibold text-sm uppercase tracking-widest mb-2">
          {t('Visual Stories')}
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-white">
          {t('Our Gallery')}
        </h1>
        <p className="text-pcfi-green-200 mt-3 max-w-xl mx-auto text-sm px-4">
          {t('A glimpse into our production facility, farm visits, and the happy farmers we serve.')}
        </p>
      </div>

      {/* Category Filter */}
      {categories.length > 0 && (
        <div className="bg-white sticky top-16 z-30 border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-2 py-3 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveCategory('All')}
                aria-pressed={currentCategory === 'All'}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${currentCategory === 'All' ? 'bg-pcfi-green-700 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                {t('All')}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  aria-pressed={currentCategory === cat.id}
                  className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                    currentCategory === cat.id
                      ? 'bg-pcfi-green-700 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {t(cat.name)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Gallery Grid */}
      <div className="py-16 bg-gray-50 min-h-[50vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="aspect-square bg-gray-200 rounded-xl animate-pulse"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400 bg-white rounded-2xl border border-gray-100">
              {t('No gallery items available in this category.')}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((item) => {
                const hasValidImage = item.image_url && !failedImages[item.id];

                return (
                  <button
                    key={item.id}
                    onClick={() => setSelected(item)}
                    className="group relative aspect-square rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-gray-100 text-left"
                  >
                    {hasValidImage ? (
                      <ImageKitImage
                        src={item.image_url}
                        widths={[240, 360, 480, 640, 800]}
                        quality={60}
                        alt={text(item.title || 'Gallery Item', item.translations?.ne, 'title')}
                        fill
                        sizes="(max-width: 767px) calc((100vw - 48px) / 2), (max-width: 1023px) calc((100vw - 64px) / 3), 300px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={() => handleImageError(item.id)}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 text-xs gap-1 bg-gray-100">
                        <ImageOff className="w-8 h-8 text-gray-300" />
                        <span>{t('No image available')}</span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                      <p className="text-white text-sm font-semibold truncate">
                        {text(item.title, item.translations?.ne, 'title')}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Overlay */}
      <Dialog.Root open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm" />
          <Dialog.Content aria-describedby={undefined} onClick={(event) => { if (event.target === event.currentTarget) setSelected(null); }} className="fixed inset-0 z-50 flex flex-col items-center overflow-y-auto p-4 pt-16 focus:outline-none sm:p-8 sm:pt-16">
            <Dialog.Close className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white" aria-label={t('Close modal')}>
              <X className="h-6 w-6" />
            </Dialog.Close>

          {selected && <div className="my-auto w-full max-w-4xl">
            <div className="relative h-[min(55dvh,600px)] min-h-48 overflow-hidden rounded-2xl border border-white/15 bg-black/40 shadow-2xl sm:h-[min(65dvh,700px)]">
              {selected.image_url && !failedImages[selected.id] ? (
                <ImageKitImage
                  src={selected.image_url}
                  widths={[480, 720, 960, 1280, 1600, 1800]}
                  quality={72}
                  alt={text(selected.title || 'Gallery Preview', selected.translations?.ne, 'title')}
                  fill
                  sizes="(max-width: 640px) calc(100vw - 32px), 896px"
                  className="object-contain"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 text-sm gap-2">
                  <ImageOff className="w-12 h-12 text-gray-500" />
                  <span>{t('Image preview unavailable')}</span>
                </div>
              )}
            </div>

            <div className="mt-4 text-center">
              <Dialog.Title className="font-display text-lg font-semibold text-white sm:text-xl">
                {text(selected.title, selected.translations?.ne, 'title')}
              </Dialog.Title>

              {selected.description && (
                <p className="text-gray-300 mt-1 text-sm max-w-2xl mx-auto">
                  {text(selected.description, selected.translations?.ne, 'description')}
                </p>
              )}

              {selected.category && (
                <span className="inline-block mt-3 bg-pcfi-green-700 text-white text-xs px-3 py-1 rounded-full font-medium">
                  {text(selected.category, selected.translations?.ne, 'category')}
                </span>
              )}
            </div>
          </div>}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </PublicLayout>
  );
}
