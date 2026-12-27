'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import ImageKitImage from '@/components/ui/ImageKitImage';
import Link from 'next/link';
import { CheckCircle, ArrowLeft, Phone, ArrowRight } from 'lucide-react';
import PublicLayout from '@/components/layout/PublicLayout';
import { api } from '@/lib/api';
import { Product } from '@/types';
import IMAGE from '@/lib/assets';
import { publicProductsSnapshot } from '@/lib/public-snapshot';
import { useLanguage } from '@/lib/language-context';
import { queryKeys } from '@/lib/query-client';
import { useCompanyDetails } from '@/lib/use-company-details';

const getProductImage = (product: Product, index: number = 0) => {
  if (product.image_url) return product.image_url;

  const identifier = `${product.slug || ''} ${product.name || ''}`.toLowerCase();

  if (identifier.includes('silage') || identifier.includes('bale')) {
    return IMAGE.product[1];
  }
  if (identifier.includes('mash') || identifier.includes('cow') || identifier.includes('feed')) {
    return IMAGE.product[2];
  }

  const imageKey = (index % 2) + 1;
  return IMAGE.product[imageKey as 1 | 2] || IMAGE.product[1];
};

export default function ProductDetailPage() {
  const { language, t, text } = useLanguage();
  const companyDetails = useCompanyDetails();
  const params = useParams();
  const slug = params?.slug as string;
  const initialProduct = publicProductsSnapshot.find((item) => item.slug === slug) ?? null;
  const { data: fetchedProduct, isPending } = useQuery({
    queryKey: queryKeys.public.product(slug),
    enabled: Boolean(slug),
    queryFn: async (): Promise<Product | null> => {
      const res = await api.getPublicProduct(slug);
      return res.success ? res.data : null;
    },
  });
  const { data: fetchedProducts } = useQuery({
    queryKey: queryKeys.public.products,
    queryFn: async (): Promise<Product[]> => {
      const res = await api.getPublicProducts();
      if (!res.success || !Array.isArray(res.data)) throw new Error('Failed to load products');
      return res.data;
    },
  });
  const product = fetchedProduct === null ? null : fetchedProduct ?? initialProduct;
  const related = (fetchedProducts ?? publicProductsSnapshot)
    .filter((item) => item.slug !== slug).slice(0, 3);
  const isLoading = isPending && !initialProduct;
  const notFound = !isPending && !product;
  const contactPhone = companyDetails ? companyDetails.contact_numbers.find(Boolean) : '01 5930425';

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="animate-pulse space-y-6">
            <div className="h-6 bg-gray-200 rounded w-1/4" />
            <div className="h-80 bg-gray-200 rounded-2xl" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
            <div className="h-4 bg-gray-200 rounded w-3/4" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (notFound || !product) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto px-4 py-32 text-center">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-3">{t('Product Not Found')}</h1>
          <p className="text-gray-500 mb-8">
            {t("The product you're looking for doesn't exist or is no longer available.")}
          </p>
          <Link href="/products" className="btn-primary inline-flex">
          <ArrowLeft className="w-4 h-4" /> {t('Back to Products')}
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      {/* Header */}
      <div className="bg-pcfi-green-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-pcfi-green-200 hover:text-white text-sm mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Products
          </Link>
          <span className="bg-pcfi-gold-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
            {text(product.category, product.translations?.ne, 'category')}
          </span>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white mt-3">
            {text(product.name, product.translations?.ne, 'name')}
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="relative h-80 lg:h-[28rem] rounded-2xl overflow-hidden shadow-xl">
            <ImageKitImage
              src={getProductImage(product)}
              widths={[360, 560, 760, 960, 1200, 1440]}
              quality={72}
              alt={text(product.name, product.translations?.ne, 'name')}
              fill
              priority
              sizes="(max-width: 1023px) calc(100vw - 32px), 600px"
              className="object-cover"
            />
          </div>

          <div>
            {product.short_description && (
              <p className="text-lg text-gray-600 font-medium mb-6 leading-relaxed">
                {text(product.short_description, product.translations?.ne, 'short_description')}
              </p>
            )}
            <p className="text-gray-600 leading-relaxed whitespace-pre-line mb-8">
              {text(product.description, product.translations?.ne, 'description')}
            </p>

            {product.features && product.features.length > 0 && (
              <div className="mb-8">
                <h3 className="font-display font-bold text-gray-900 mb-4">{t('Key Features')}</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(language === 'ne' && Array.isArray(product.translations?.ne?.features) && product.translations.ne.features.length > 0
                    ? product.translations.ne.features as string[]
                    : product.features).map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-pcfi-green-600 mt-0.5 shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              {contactPhone ? (
                <a href={`tel:${contactPhone.replace(/[^\d+]/g, '')}`} className="btn-primary">
                  <Phone className="w-4 h-4" /> {t('Contact Us Now')}
                </a>
              ) : (
                <Link href="/about" className="btn-primary">{t('Contact Us Now')}</Link>
              )}
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 text-pcfi-green-700 font-semibold hover:text-pcfi-green-800 transition-colors"
              >
                {t('View Gallery')} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="font-display text-2xl font-bold text-gray-900 mb-8">{t('Related Products')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p, idx) => (
                <Link key={p.id} href={`/products/${p.slug}`} className="card group">
                  <div className="relative h-44 overflow-hidden">
                    <ImageKitImage
                      src={getProductImage(p, idx)}
                      widths={[320, 480, 640, 800, 960]}
                      quality={65}
                      alt={text(p.name, p.translations?.ne, 'name')}
                      fill
                      sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1023px) calc((100vw - 56px) / 2), 400px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-pcfi-gold-600 font-semibold uppercase tracking-wide mb-1">
                      {text(p.category, p.translations?.ne, 'category')}
                    </p>
                    <h3 className="font-display font-bold text-gray-900 group-hover:text-pcfi-green-700 transition-colors">
                      {text(p.name, p.translations?.ne, 'name')}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
