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
    'We provide premium-quality bale silage and feed solutions for your livestock — fresh, nutritious, and sustainable. With over four years of expertise, we deliver scientifically prepared silage designed for maximum freshness, digestibility, and farm efficiency.',
  primary_cta_text: 'Contact Us Now',
  primary_cta_link: '/about',
  secondary_cta_text: 'Explore More',
  secondary_cta_link: '/products',
  background_image_url: '',
  is_active: true,
  updated_at: '',
  translations: {
    ne: {
      heading: 'प्रोग्रेसिभ क्याटल फोडर इण्डस्ट्रिजमा स्वागत छ',
      subheading: 'नेपालको पहिलो पशु आहार उत्पादक',
      description: 'हामी तपाईंका पशुधनका लागि प्रिमियम-गुणस्तरको बेल साइलेज र दाना समाधानहरू प्रदान गर्छौं — ताजा, पौष्टिक, र दिगो। चार वर्षभन्दा बढीको विशेषज्ञतासहित, हामी अधिकतम ताजापन, पचनीयता, र फार्म दक्षताका लागि वैज्ञानिक रूपमा तयार गरिएको साइलेज उपलब्ध गराउँछौं।',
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
        description: 'पी.सी.एफ.एल. (PCFL) उच्च गुणस्तरीय बेल साइलेज उत्पादन गर्ने एक भरपर्दो उत्पादक हो, जुन पशु पोषण सुधार गर्न र दिगो कृषि अभ्यासहरूलाई प्रवर्द्धन गर्न समर्पित छ। चार वर्षभन्दा बढीको अनुभवका साथ, हामी अधिकतम ताजापन, पाचनशीलता र फार्मको कार्यक्षमताका लागि वैज्ञानिक विधिबाट तयार पारिएको साइलेज प्रदान गर्दछौं। हाम्रो बेल साइलेज आधुनिक र्‍यापिङ प्रविधि प्रयोग गरी उत्पादन गरिन्छ, जसले उत्कृष्ट फर्मेन्टेसन (किण्वन) सुनिश्चित गर्दै पौष्टिक तत्वहरू सुरक्षित राख्छ र भण्डारण अवधि (सेल्फ लाइफ) बढाउँछ। प्रत्येक बेलको गुणस्तर सावधानीपूर्वक जाँच गरिने भएकाले यो दुधालु गाई, भैंसी, बाख्रा तथा अन्य पशुधनका लागि अत्यन्त उपयुक्त छ।',
        short_description: 'फार्मको अधिकतम कार्यक्षमता र पशु स्वास्थ्यका लागि उच्च गुणस्तरीय बेल साइलेज।',
        category: 'मकैको साइलेज',
        features: ['उत्कृष्ट फर्मेन्टेसन प्रक्रिया', '१८ महिनासम्मको लामो भण्डारण अवधि', 'उच्च पोषणयुक्त सबै प्रकारका पशुधनका लागि उपयुक्त', 'आधुनिक र्‍यापिङ प्रविधि'],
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
    image_url: '/images/branding/MashFeed.jpeg',
    is_published: true,
    sort_order: 2,
    features: ['Balanced nutrition', 'Easy to mix', 'Supports healthy growth'],
    created_at: '',
    updated_at: '',
    created_by: '',
    translations: {
      ne: {
        name: 'मास क्याटल फिड',
        description: 'मास क्याटल फिड हरेक वृद्धि चरणमा रहेका गाईवस्तुको पोषण आवश्यकता पूरा गर्न तयार पारिएको पूर्ण तथा सन्तुलित दाना हो। मास (धुलो/दानेदार) स्वरूपले छिटो पाचन हुन र अन्य दाना सामग्रीहरूसँग सजिलै मिसिन मद्दत गर्छ, जसले गर्दा यो सानो तथा ठूला दुवै प्रकारका फार्मका लागि उपयुक्त हुन्छ। पशु पोषण विज्ञहरूले तयार पारेको यो संयोजनमा स्वस्थ वृद्धि, राम्रो दूध उत्पादन तथा प्रजनन क्षमता सुधारका लागि आवश्यक भिटामिन, खनिज र प्रोटिन स्रोतहरू समावेश छन्।',
        short_description: 'गाईवस्तुका सबै वृद्धि चरणका लागि पूर्ण र सन्तुलित मास दानाको संयोजन।',
        category: 'पशु दाना',
        features: ['पूर्ण पोषणको सन्तुलन', 'छिटो पाचन हुने', 'दूध उत्पादनमा वृद्धि गर्ने', 'सबै वृद्धि चरणका लागि उपयुक्त', 'विज्ञद्वारा तयार पारिएको'],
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
