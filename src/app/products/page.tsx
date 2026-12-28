'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import ProductImage from '@/components/ui/ProductImage';
import Link from 'next/link';
import { CheckCircle, ArrowRight } from 'lucide-react';
import PublicLayout from '@/components/layout/PublicLayout';
import { api } from '@/lib/api';
import type { Category, Product } from '@/types';
import { useLanguage } from '@/lib/language-context';
import { queryKeys } from '@/lib/query-client';

function ProductsPageContent() {
  const { language, t, text } = useLanguage();
  const searchParams = useSearchParams();
  const { data: fetchedProducts, isPending } = useQuery({
    queryKey: queryKeys.public.products,
    queryFn: async (): Promise<Product[]> => {
      const res = await api.getPublicProducts();
      if (!res.success || !Array.isArray(res.data)) throw new Error('Failed to load products');
      return res.data;
    },
  });
  const products = fetchedProducts ?? [];
  const isLoading = isPending;
  const { data: fetchedCategories } = useQuery({
    queryKey: queryKeys.public.productCategories,
    queryFn: async (): Promise<Category[]> => {
      const res = await api.getPublicCategories('product');
      if (!res.success || !Array.isArray(res.data)) throw new Error('Failed to load product categories');
      return res.data;
    },
  });
  const activeCategory = searchParams.get('category') ?? 'All';

  const categories = fetchedCategories ?? Array.from(new Set(products.map((p) => p.category).filter(Boolean)))
    .map((name) => ({ id: name, name }));
  const selectedCategory = categories.find((category) => category.id === activeCategory);
  const currentCategory = selectedCategory ? activeCategory : 'All';
  const filtered =
    currentCategory === 'All'
      ? products
      : products.filter((p) => p.category_id === currentCategory || (!p.category_id && p.category === selectedCategory?.name));

  return (
    <PublicLayout>
      {/* Page Header */}
      <div className="bg-pcfi-green-800 py-16 text-center">
        <p className="text-pcfi-gold-400 font-semibold text-sm uppercase tracking-widest mb-2">
          {t('What We Offer')}
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-white">
          {t('Products & Services')}
        </h1>
        <p className="text-pcfi-green-200 mt-3 max-w-xl mx-auto text-sm">
          {t("Scientifically formulated feed solutions designed to maximize your livestock's health and productivity.")}
        </p>
      </div>

      {/* Category Filter */}
      <div className="bg-white sticky top-16 z-30 border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 py-3 overflow-x-auto">
            <Link
              href="/products"
              aria-current={currentCategory === 'All' ? 'page' : undefined}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${currentCategory === 'All' ? 'bg-pcfi-green-700 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              {t('All')}
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.id)}`}
                aria-current={currentCategory === cat.id ? 'page' : undefined}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  currentCategory === cat.id
                    ? 'bg-pcfi-green-700 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {t(cat.name)}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                  <div className="h-56 bg-gray-200" />
                  <div className="p-6">
                    <div className="h-4 bg-gray-200 rounded mb-3" />
                    <div className="h-3 bg-gray-200 rounded mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-500">No products found.</div>
          ) : (
            <div className="space-y-12">
              {filtered.map((product, idx) => (
                <div
                  key={product.id}
                  className={`grid grid-cols-1 lg:grid-cols-2 gap-10 items-center ${
                    idx % 2 === 1 ? 'lg:flex-row-reverse' : ''
                  }`}
                >
                  <div className={idx % 2 === 1 ? 'lg:order-2' : ''}>
                    <div className="relative h-72 rounded-2xl overflow-hidden shadow-xl">
                      <ProductImage
                        src={product.image_url}
                        widths={[360, 560, 760, 960, 1200]}
                        quality={68}
                        alt={text(product.name, product.translations?.ne, 'name')}
                        priority={idx === 0}
                        sizes="(max-width: 1023px) calc(100vw - 32px), 600px"
                        className="object-cover"
                      />
                      <div className="absolute top-4 left-4">
                        <span className="bg-pcfi-green-700 text-white text-xs font-semibold px-3 py-1 rounded-full">
                          {text(product.category, product.translations?.ne, 'category')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className={idx % 2 === 1 ? 'lg:order-1' : ''}>
                    <p className="section-subheading">{text(product.category, product.translations?.ne, 'category')}</p>
                    <h2 className="section-heading">{text(product.name, product.translations?.ne, 'name')}</h2>
                    <p className="text-gray-600 leading-relaxed mb-6">
                      {text(product.short_description || product.description.slice(0, 200) + '...', product.translations?.ne, product.short_description ? 'short_description' : 'description')}
                    </p>
                    {product.features && product.features.length > 0 && (
                      <ul className="space-y-2 mb-6">
                        {(language === 'ne' && Array.isArray(product.translations?.ne?.features) && product.translations.ne.features.length > 0
                          ? product.translations.ne.features as string[]
                          : product.features).slice(0, 4).map((feat, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                            <CheckCircle className="w-4 h-4 text-pcfi-green-600 shrink-0" />
                            {feat}
                          </li>
                        ))}
                      </ul>
                    )}
                    <Link href={`/products/${product.slug}`} className="btn-primary">
                      {t('Learn More')}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}

export default function ProductsPage() {
  return <Suspense fallback={null}><ProductsPageContent /></Suspense>;
}
