import type { GalleryItem, HeroSection, Product } from '@/types';

/**
 * Small public snapshot rendered with the page so visitors see useful content
 * before the API responds (or when the free backend is waking up).
 * Successful API responses replace these values in the browser.
 */
export const publicHeroSnapshot: HeroSection = {
  id: 'snapshot-hero',
  heading: 'Welcome to Progressive Cattle Fodder Industries',
  subheading: "Nepal's First Livestock Feed Manufacturer",
  description:
    'We provide premium-quality bale silage and feed solutions for your livestock — fresh, nutritious, and sustainable.',
  primary_cta_text: 'Contact Us Now',
  primary_cta_link: '/about',
  secondary_cta_text: 'Explore More',
  secondary_cta_link: '/products',
  background_image_url: '',
  is_active: true,
  updated_at: '',
  translations: {
    ne: {
      heading: 'प्रोग्रेसिभ क्याटल फोडर इन्डस्ट्रिजमा स्वागत छ',
      subheading: 'नेपालको पहिलो पशु आहार उत्पादक',
      description: 'हामी तपाईंको पशुधनका लागि उच्च गुणस्तरको बेल साइलेज र पशु आहार समाधान प्रदान गर्छौँ।',
      primary_cta_text: 'अहिले सम्पर्क गर्नुहोस्',
      secondary_cta_text: 'थप हेर्नुहोस्',
    },
  },
};

export const publicProductsSnapshot: Product[] = [
  {
    id: 'snapshot-bale-silage',
    name: 'Bale Silage',
    slug: 'bale-silage',
    description:
      'High-quality bale silage made with modern wrapping technology to support reliable fermentation, preserve nutrients, and help livestock thrive.',
    short_description:
      'High-quality bale silage for livestock health and farm efficiency.',
    category: 'Cattle Feed',
    image_url: '/images/branding/Silage.png',
    is_published: true,
    sort_order: 1,
    features: ['Premium fermentation', 'High nutritional value', 'Suitable for livestock'],
    created_at: '',
    updated_at: '',
    created_by: '',
    translations: {
      ne: {
        name: 'बेल साइलेज',
        description: 'आधुनिक प्याकेजिङ प्रविधिबाट तयार गरिएको उच्च गुणस्तरको बेल साइलेज, जसले पोषण र पशु स्वास्थ्यमा सहयोग गर्छ।',
        short_description: 'पशुधनको स्वास्थ्य र फार्मको उत्पादनशीलताका लागि उच्च गुणस्तरको बेल साइलेज।',
        category: 'पशु आहार',
        features: ['उत्कृष्ट किण्वन प्रक्रिया', 'उच्च पोषण मूल्य', 'सबै प्रकारका पशुधनका लागि उपयुक्त'],
      },
    },
  },
  {
    id: 'snapshot-mash-feed',
    name: 'Mash Cattle Feed',
    slug: 'mash-cattle-feed',
    description:
      'A balanced mash feed designed to support the nutritional needs of cattle at different growth stages.',
    short_description:
      'Balanced mash feed designed for cattle at every growth stage.',
    category: 'Cattle Feed',
    image_url: '/images/branding/Mashfeed_cow.jpg',
    is_published: true,
    sort_order: 2,
    features: ['Balanced nutrition', 'Easy to mix', 'Supports healthy growth'],
    created_at: '',
    updated_at: '',
    created_by: '',
    translations: {
      ne: {
        name: 'मास पशु आहार',
        description: 'पशुको विभिन्न वृद्धि चरणका पोषण आवश्यकताहरू पूरा गर्न तयार गरिएको सन्तुलित मास आहार।',
        short_description: 'हरेक वृद्धि चरणका पशुका लागि सन्तुलित मास आहार।',
        category: 'पशु आहार',
        features: ['सन्तुलित पोषण', 'मिसाउन सजिलो', 'स्वस्थ वृद्धि र उत्पादनमा सहयोग'],
      },
    },
  },
];

export const publicGallerySnapshot: GalleryItem[] = [
  {
    id: 'snapshot-gallery-feed',
    title: 'Livestock Nutrition',
    description: 'Feed solutions prepared for healthy livestock.',
    image_url: '/images/branding/Mashfeed_cow.jpg',
    category: 'Products',
    sort_order: 2,
    is_published: true,
    translations: { ne: { title: 'पशुधन पोषण', description: 'स्वस्थ पशुधनका लागि तयार गरिएका पशु आहार समाधानहरू।', category: 'उत्पादनहरू' } },
  },
];
