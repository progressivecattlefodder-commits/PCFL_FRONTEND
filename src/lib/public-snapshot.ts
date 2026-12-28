import type { GalleryItem, HeroSection } from '@/types';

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
  primary_cta_link: '#contact-details',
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
