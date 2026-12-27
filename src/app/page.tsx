'use client';

import { useEffect, useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { Phone, ArrowRight, Leaf, Award, Users, CheckCircle } from 'lucide-react';
import PublicLayout from '@/components/layout/PublicLayout';
import { api } from '@/lib/api';
import { HeroSection, Product } from '@/types';
import IMAGE from '@/lib/assets';
import { publicHeroSnapshot, publicProductsSnapshot } from '@/lib/public-snapshot';
import { useLanguage } from '@/lib/language-context';
import { queryKeys } from '@/lib/query-client';
import ImageKitImage from '@/components/ui/ImageKitImage';

// Extend Window interface to recognize the YouTube IFrame API
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

const getProductImage = (product: Product, index: number) => {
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

function HeroBackgroundVideo() {
  const playerRef = useRef<any>(null);

  useEffect(() => {
    // 1. Load the YouTube IFrame API script if it isn't already loaded
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    // 2. Initialize the player when the API is ready
    const initPlayer = () => {
      window.YT.ready(() => {
        playerRef.current = new window.YT.Player('youtube-bg-player', {
          events: {
            onReady: (event: { target: { playVideo: () => void; mute: () => void } }) => {
              event.target.mute();
              event.target.playVideo();
            },
            onStateChange: (event: { data: number; target: { seekTo: (arg0: number, arg1: boolean) => void; playVideo: () => void } }) => {
              if (event.data === window.YT.PlayerState.ENDED) {
                event.target.seekTo(5, true);
                event.target.playVideo();
              }
            },
          },
        });
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-pcfi-green-900 pointer-events-none">
      <div className="absolute inset-0 w-full h-full scale-[1.3] pointer-events-none">
        <iframe
          id="youtube-bg-player"
          className="w-full h-full object-cover"
          src="https://www.youtube.com/embed/22X1PbQf9J4?enablejsapi=1&autoplay=1&mute=1&loop=1&playlist=22X1PbQf9J4&start=5&controls=0&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0"
          title="YouTube video player"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      </div>

      {/* Dark tint layer to help with overall contrast */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none" />
    </div>
  );
}

export default function HomePage() {
  const { language, t, text } = useLanguage();
  const { data: fetchedHero } = useQuery({
    queryKey: queryKeys.public.hero,
    queryFn: async (): Promise<HeroSection> => {
      const res = await api.getHero();
      if (!res.success || !res.data) throw new Error('Failed to load hero');
      return res.data;
    },
  });
  const { data: fetchedProducts, isPending: productsPending } = useQuery({
    queryKey: queryKeys.public.products,
    queryFn: async (): Promise<Product[]> => {
      const res = await api.getPublicProducts();
      if (!res.success || !Array.isArray(res.data)) throw new Error('Failed to load products');
      return res.data;
    },
  });
  const { data: chairmanData } = useQuery({
    queryKey: queryKeys.public.chairmanMessage,
    queryFn: async () => {
      const res = await api.getContent('chairman_message');
      if (!res.success || !res.data) throw new Error('Failed to load chairman message');
      return res.data;
    },
  });
  const hero = fetchedHero ?? publicHeroSnapshot;
  const products = fetchedProducts ?? publicProductsSnapshot;
  const chairmanMsg = chairmanData?.content
    ? chairmanData.content.replace(/\s*[—–-]\s*Mr\.\s*Gopal Thapa\.?$/i, '').trim()
    : '“At PCFL, we are driven by a mission to empower farmers with sustainable, high-quality fodder solutions.”';
  const chairmanMsgNe = typeof chairmanData?.translations?.ne?.content === 'string'
    ? chairmanData.translations.ne.content : '';
  const isLoading = productsPending && publicProductsSnapshot.length === 0;
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];
  const filteredProducts =
    activeCategory === 'All'
      ? products
      : products.filter((p) => p.category === activeCategory);
  const featuredProducts = filteredProducts.slice(0, 6);

  return (
    <PublicLayout>
      {/* Full-Screen Hero Section with Video Background */}
      <section className="relative min-h-[90vh] flex items-center bg-pcfi-green-900 overflow-hidden py-16 lg:py-24">
        {/* Responsive Video Background */}
        <HeroBackgroundVideo />

        {/* Content Overlay with Text Inversion (mix-blend-difference) */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pointer-events-none">
          <div className="max-w-3xl pointer-events-auto mix-blend-difference text-white">
            <div className="inline-flex items-center gap-2 bg-white/20 border border-white/40 rounded-full px-4 py-1.5 mb-6 backdrop-blur-md">
              <Leaf className="w-3.5 h-3.5 text-white" />
              <span className="text-white text-xs font-medium">{t('Healthy Cow, Happy Farmer!')}</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {text(hero.heading, hero.translations?.ne, 'heading')}
            </h1>
            <p className="text-white text-lg md:text-xl mb-8 leading-relaxed max-w-2xl font-medium">
              {text(hero.description, hero.translations?.ne, 'description')}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href={hero.primary_cta_link} className="btn-primary">
                <Phone className="w-4 h-4" />
                {text(hero.primary_cta_text, hero.translations?.ne, 'primary_cta_text')}
              </Link>
              <Link href={hero.secondary_cta_link} className="btn-secondary">
                {text(hero.secondary_cta_text, hero.translations?.ne, 'secondary_cta_text')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Stats Bar */}
        <div className="absolute bottom-6 right-8 hidden xl:flex gap-4 z-10 pointer-events-none">
          {[
            { val: '6+', label: 'Years Experience' },
            { val: '100%', label: 'Natural Feed' },
            { val: '500+', label: 'Happy Farmers' },
          ].map((stat) => (
            <div key={stat.label} className="bg-pcfi-green-900/60 backdrop-blur-md rounded-xl px-5 py-3 text-center border border-white/20">
              <p className="text-pcfi-gold-300 text-xl font-bold font-display">{stat.val}</p>
              <p className="text-white text-[10px] mt-0.5">{t(stat.label)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16 bg-gray-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <p className="section-subheading">{t('Our Premium Feed Solutions')}</p>
              <h2 className="section-heading text-3xl md:text-4xl">{t('Featured Products')}</h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-pcfi-green-700 font-semibold hover:text-pcfi-green-900 transition-colors"
            >
              {t('View Full Catalog')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Category Filters */}
          {categories.length > 1 && (
            <div className="flex gap-2 mb-10 overflow-x-auto pb-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                    activeCategory === cat
                      ? 'bg-pcfi-green-700 text-white shadow-md'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {cat === 'All' ? t(cat) : text(cat, products.find((product) => product.category === cat)?.translations?.ne, 'category')}
                </button>
              ))}
            </div>
          )}

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse border border-gray-100">
                  <div className="h-56 bg-gray-200" />
                  <div className="p-6">
                    <div className="h-4 bg-gray-200 rounded mb-3" />
                    <div className="h-3 bg-gray-200 rounded mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="text-center py-16 text-gray-500 bg-white rounded-2xl border border-gray-100">
              {t('No products found in this category.')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProducts.map((product, idx) => (
                <div
                  key={product.id || idx}
                  className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col"
                >
                  <div className="relative h-56 w-full bg-gray-100">
                    <ImageKitImage
                      src={getProductImage(product, idx)}
                      widths={[320, 480, 640, 800, 960]}
                      quality={65}
                      alt={text(product.name, product.translations?.ne, 'name')}
                      fill
                      sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) calc((100vw - 56px) / 2), 400px"
                      className="object-cover"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="bg-pcfi-green-700/90 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                        {text(product.category, product.translations?.ne, 'category')}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-xl font-bold text-gray-900 mb-2">
                        {text(product.name, product.translations?.ne, 'name')}
                      </h3>
                      <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3">
                        {text(product.short_description || product.description, product.translations?.ne, product.short_description ? 'short_description' : 'description')}
                      </p>

                      {product.features && product.features.length > 0 && (
                        <ul className="space-y-1.5 mb-6">
                          {(language === 'ne' && Array.isArray(product.translations?.ne?.features) && product.translations.ne.features.length > 0
                            ? product.translations.ne.features as string[]
                            : product.features).slice(0, 2).map((feat, i) => (
                            <li key={i} className="flex items-center gap-2 text-xs text-gray-700">
                              <CheckCircle className="w-3.5 h-3.5 text-pcfi-green-600 shrink-0" />
                              <span className="truncate">{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <Link
                      href={`/products/${product.slug}`}
                      className="btn-primary w-full text-center justify-center mt-2 text-sm"
                    >
                      {t('View Details')}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Chairman Message */}
      <section className="py-16 bg-pcfi-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="section-subheading">{t('Leadership')}</p>
              <h2 className="section-heading">{t('Message from our Chairman')}</h2>
              <blockquote className="text-gray-700 text-lg leading-relaxed italic border-l-4 border-pcfi-gold-500 pl-6 mb-6">
                {(language === 'ne' ? chairmanMsgNe || t(chairmanMsg) : chairmanMsg) ||
                  t('"At PCFL, we are driven by a mission to empower farmers with sustainable, high-quality fodder solutions."')}
              </blockquote>
              <p className="text-pcfi-green-700 font-semibold">— Mr. Gopal Thapa, {t('Chairman')}</p>
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                <div className="w-48 h-56 bg-pcfi-green-200 rounded-2xl" />
                <div className="absolute -top-4 -left-4 w-48 h-56 rounded-2xl" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-44 h-52 rounded-2xl overflow-hidden shadow-xl">
                    <Image
                      src={IMAGE.chairman}
                      alt={t('Chairman')}
                      width={192}
                      height={240}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-grey-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-pcfi-green-700 font-bold text-md uppercase tracking-widest mb-2">{t('Who We Are')}</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white">{t('Our Mission & Vision')}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div className="bg-pcfi-green-700 border border-pcfi-green-600 rounded-2xl p-8">
              <div className="w-12 h-12 bg-pcfi-gold-500 rounded-xl flex items-center justify-center mb-4">
                <Award className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-display text-xl font-bold text-pcfi-gold-300 mb-3">{t('Our Mission')}</h3>
              <p className="text-pcfi-green-100 leading-relaxed text-sm">
                {t('To produce and deliver high-quality, scientifically formulated and sustainable silage and livestock feed that enhance animal health, productivity and farm profitability while establishing Nepal as a trusted source of premium livestock nutrition products in domestic and international markets.')}
              </p>
            </div>
            <div className="bg-pcfi-green-700 border border-pcfi-green-600 rounded-2xl p-8">
              <div className="w-12 h-12 bg-pcfi-gold-500 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-display text-xl font-bold text-pcfi-gold-300 mb-3">{t('Our Vision')}</h3>
              <p className="text-pcfi-green-100 leading-relaxed text-sm">
                {t('To become a leading and trusted livestock nutrition company from Nepal by transforming dairy and livestock farming through superior nutrition, innovation, quality, sustainability and access to international markets.')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 bg-pcfi-gold-500">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white mb-4">
            {t("Ready to improve your livestock's nutrition and increase your production?")}
          </h2>
          <p className="text-white/80 mb-6">
            {t('Contact us today and let our experts help you choose the right feed solution.')}
          </p>
          <Link href="/products" className="inline-flex items-center gap-2 bg-white text-pcfi-gold-600 font-bold px-8 py-3 rounded-lg hover:bg-pcfi-green-50 transition-colors">
            {t('View Our Products')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
