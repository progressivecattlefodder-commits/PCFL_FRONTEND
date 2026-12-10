'use client';

import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

export type SiteLanguage = 'en' | 'ne';

const nepali: Record<string, string> = {
  Home: 'गृहपृष्ठ',
  'Products and Services': 'उत्पादन तथा सेवाहरू',
  Products: 'उत्पादनहरू',
  Gallery: 'ग्यालरी',
  'About Us': 'हाम्रोबारे',
  'What We Offer': 'हाम्रा प्रस्तावहरू',
  'Products & Services': 'उत्पादन तथा सेवाहरू',
  'Scientifically formulated feed solutions designed to maximize your livestock\'s health and productivity.': 'पशुधनको स्वास्थ्य र उत्पादनशीलता बढाउन वैज्ञानिक रूपमा तयार गरिएका आहार समाधानहरू।',
  All: 'सबै',
  'Learn More': 'थप जान्नुहोस्',
  'No products found.': 'कुनै उत्पादन भेटिएन।',
  'Product Not Found': 'उत्पादन भेटिएन',
  "The product you're looking for doesn't exist or is no longer available.": 'तपाईंले खोज्नुभएको उत्पादन उपलब्ध छैन।',
  'Back to Products': 'उत्पादनहरूमा फर्कनुहोस्',
  'About PCFL': 'PCFL को बारेमा',
  'Our Mission': 'हाम्रो लक्ष्य',
  'Our Vision': 'हाम्रो दृष्टिकोण',
  'Board of Directors': 'सञ्चालक समिति',
  'Contact Us': 'सम्पर्क गर्नुहोस्',
  'Contact Details': 'सम्पर्क विवरण',
  'Corporate Office': 'कर्पोरेट कार्यालय',
  'Registered Office': 'दर्ता कार्यालय',
  'Our Locations': 'हाम्रा स्थानहरू',
  'Quick Links': 'छिटो लिङ्कहरू',
  'Connect With Us': 'हामीसँग जोडिनुहोस्',
  Open: 'खोल्नुहोस्',
  'All rights reserved.': 'सर्वाधिकार सुरक्षित।',
  'Quality Fodder & Agricultural Solutions': 'गुणस्तरीय पशु आहार तथा कृषि समाधानहरू',
  'Welcome to Progressive Cattle Fodder Industries': 'प्रोग्रेसिभ क्याटल फोडर इन्डस्ट्रिजमा स्वागत छ',
  'Nepal\'s First Livestock Feed Manufacturer': 'नेपालको पहिलो पशु आहार उत्पादक',
  'Contact Us Now': 'अहिले सम्पर्क गर्नुहोस्',
  'Explore More': 'थप हेर्नुहोस्',
  'Our Products': 'हाम्रा उत्पादनहरू',
  'View All Products': 'सबै उत्पादन हेर्नुहोस्',
  'Why Choose Us': 'हामीलाई किन रोज्ने',
  'What Our Chairman Says': 'हाम्रा अध्यक्षको भनाइ',
  'Our Gallery': 'हाम्रो ग्यालरी',
  'View Gallery': 'ग्यालरी हेर्नुहोस्',
  'Get In Touch': 'सम्पर्कमा रहनुहोस्',
  'Send Message': 'सन्देश पठाउनुहोस्',
  Name: 'नाम',
  Email: 'इमेल',
  Phone: 'फोन',
  Message: 'सन्देश',
  Submit: 'पेश गर्नुहोस्',
  'Back to Home': 'गृहपृष्ठमा फर्कनुहोस्',
  'Loading…': 'लोड हुँदैछ…',
  Director: 'निर्देशक',
  'Executive Chairman': 'कार्यकारी अध्यक्ष',
  'Production Manager': 'उत्पादन प्रबन्धक',
  'Company Secretary': 'कम्पनी सचिव',
  'Office Manager': 'कार्यालय प्रबन्धक',
  'Plant Assistant': 'कारखाना सहायक',
  'International Business Executive': 'अन्तर्राष्ट्रिय व्यवसाय कार्यकारी',
  'IT Head': 'सूचना प्रविधि प्रमुख',
  Accountant: 'लेखापाल',
  'Veterinary Technician': 'पशु स्वास्थ्य प्राविधिक',
  'Key Features': 'मुख्य विशेषताहरू',
  'Related Products': 'सम्बन्धित उत्पादनहरू',
  'Years Experience': 'वर्षको अनुभव',
  'Natural Feed': 'प्राकृतिक पशु आहार',
  'Happy Farmers': 'सन्तुष्ट किसानहरू',
  'Our Premium Feed Solutions': 'हाम्रा उत्कृष्ट पशु आहार समाधानहरू',
  'Featured Products': 'विशेष उत्पादनहरू',
  'View Full Catalog': 'पूरा सूची हेर्नुहोस्',
  'No products found in this category.': 'यस श्रेणीमा कुनै उत्पादन भेटिएन।',
  'View Details': 'विवरण हेर्नुहोस्',
  Leadership: 'नेतृत्व',
  'Message from our Chairman': 'हाम्रा अध्यक्षको सन्देश',
  Chairman: 'अध्यक्ष',
  'Who We Are': 'हामी को हौँ',
  'Our Mission & Vision': 'हाम्रो लक्ष्य र दृष्टिकोण',
  'Ready to improve your livestock\'s nutrition and increase your production?': 'आफ्नो पशुधनको पोषण र उत्पादन बढाउन तयार हुनुहुन्छ?',
  'Contact us today and let our experts help you choose the right feed solution.': 'आजै सम्पर्क गर्नुहोस् र सही पशु आहार छनोट गर्न हाम्रा विशेषज्ञबाट सहयोग लिनुहोस्।',
  'View Our Products': 'हाम्रा उत्पादनहरू हेर्नुहोस्',
  'Visual Stories': 'दृश्य कथाहरू',
  'A glimpse into our production facility, farm visits, and the happy farmers we serve.': 'हाम्रो उत्पादन केन्द्र, फार्म भ्रमण र हामीले सेवा गर्ने किसानहरूको झलक।',
  'No gallery items available in this category.': 'यस श्रेणीमा ग्यालरी सामग्री उपलब्ध छैन।',
  'Gallery Item': 'ग्यालरी सामग्री',
  'No image available': 'तस्बिर उपलब्ध छैन',
  'Close modal': 'बन्द गर्नुहोस्',
  'Gallery Preview': 'ग्यालरी पूर्वावलोकन',
  'Image preview unavailable': 'तस्बिर पूर्वावलोकन उपलब्ध छैन',
  'Get to Know Us': 'हामीलाई चिन्नुहोस्',
  'Our Purpose': 'हाम्रो उद्देश्य',
  'Mission & Vision': 'लक्ष्य र दृष्टिकोण',
  'Governance & Strategy': 'शासन तथा रणनीति',
  'Dedicated Team': 'समर्पित टोली',
  'Meet Our Team': 'हाम्रो टोलीलाई भेट्नुहोस्',
  'Get in Touch': 'सम्पर्कमा रहनुहोस्',
  "We'd love to hear from you.": 'हामी तपाईंको कुरा सुन्न चाहन्छौँ।',
  'Read Less': 'कम पढ्नुहोस्',
  'Read Full Bio': 'पूरा परिचय पढ्नुहोस्',
  'Healthy Cow, Happy Farmer!': 'स्वस्थ गाई, खुसी किसान!',
  'Product Name': 'उत्पादनको नाम',
  'Send us a message': 'हामीलाई सन्देश पठाउनुहोस्',
  'Company Overview': 'कम्पनी परिचय',
  'Phone Number': 'फोन नम्बर',
  'Corporate Office Location': 'कर्पोरेट कार्यालयको स्थान',
  'Registered Office Factory Location': 'दर्ता कार्यालय तथा कारखानाको स्थान',
  'Maize Silage': 'मकैको साइलेज',
  'Mash Cattle Feed': 'मास पशु आहार',
  'PCFL Ltd. is a trusted manufacturer of high-quality bale silage, dedicated to improving livestock nutrition and supporting sustainable agricultural practices.': 'PCFL उच्च गुणस्तरको बेल साइलेज उत्पादन गर्ने विश्वसनीय कम्पनी हो। हामी पशु पोषण सुधार र दिगो कृषि अभ्यासलाई सहयोग गर्छौँ।',
  'To produce and deliver high-quality, scientifically formulated and sustainable silage and livestock feed that enhance animal health, productivity and farm profitability while establishing Nepal as a trusted source of premium livestock nutrition products in domestic and international markets.': 'पशुको स्वास्थ्य, उत्पादनशीलता र फार्मको आम्दानी बढाउने उच्च गुणस्तरका, वैज्ञानिक रूपमा तयार गरिएका दिगो साइलेज तथा पशु आहार उत्पादन र वितरण गर्नु हाम्रो लक्ष्य हो। नेपाललाई देशभित्र र अन्तर्राष्ट्रिय बजारमा उत्कृष्ट पशु पोषण उत्पादनको विश्वसनीय स्रोतका रूपमा स्थापित गर्ने हाम्रो उद्देश्य छ।',
  'To become a leading and trusted livestock nutrition company from Nepal by transforming dairy and livestock farming through superior nutrition, innovation, quality, sustainability and access to international markets.': 'उत्कृष्ट पोषण, नवीनता, गुणस्तर, दिगोपन र अन्तर्राष्ट्रिय बजारमा पहुँचमार्फत दुग्ध तथा पशुपालन क्षेत्रलाई रूपान्तरण गर्दै नेपालबाट अग्रणी र विश्वसनीय पशु पोषण कम्पनी बन्नु हाम्रो दृष्टिकोण हो।',
  'Healthy Cow, Happy Farmer': 'स्वस्थ गाई, खुसी किसान',
  'High-quality bale silage for livestock health and farm efficiency.': 'पशुधनको स्वास्थ्य र फार्मको उत्पादनशीलताका लागि उच्च गुणस्तरको बेल साइलेज।',
  'Bale Silage': 'बेल साइलेज',
  'Cattle Feed': 'पशु आहार',
  'Livestock Nutrition': 'पशुधन पोषण',
  'Chapali, Budhanilkantha-03, Kathmandu': 'चापाली, बुढानीलकण्ठ-०३, काठमाडौं',
  'Sarlahi, Madhesh, Nepal': 'सर्लाही, मधेश, नेपाल',
  "At PCFL, we are driven by a mission to empower farmers with sustainable, high-quality fodder solutions.": 'दिगो र उच्च गुणस्तरका पशु आहार समाधानमार्फत किसानलाई सशक्त बनाउनु हाम्रो उद्देश्य हो।',
};

interface LanguageContextValue {
  language: SiteLanguage;
  setLanguage: (language: SiteLanguage) => void;
  t: (english: string) => string;
  text: (english: string | undefined, translations?: Record<string, unknown>, field?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  children,
  initialLanguage,
}: {
  children: ReactNode;
  initialLanguage: SiteLanguage;
}) {
  const [language, setLanguageState] = useState<SiteLanguage>(initialLanguage);

  useEffect(() => {
    const saved = window.localStorage.getItem('pcfi-language');
    if (saved === 'ne' || saved === 'en') {
      setLanguageState(saved);
      document.documentElement.lang = saved;
      return;
    }
    document.documentElement.lang = initialLanguage;
  }, [initialLanguage]);

  const setLanguage = (next: SiteLanguage) => {
    setLanguageState(next);
    window.localStorage.setItem('pcfi-language', next);
    document.cookie = `pcfi-language=${next}; Path=/; Max-Age=31536000; SameSite=Lax${window.location.protocol === 'https:' ? '; Secure' : ''}`;
    document.documentElement.lang = next === 'ne' ? 'ne' : 'en';
  };

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage,
    t: (english) => language === 'ne' ? nepali[english] ?? english : english,
    text: (english, translations, field = '') => {
      if (language !== 'ne') return english ?? '';
      const value = field ? translations?.[field] : undefined;
      return typeof value === 'string' && value.trim() ? value : nepali[english ?? ''] ?? english ?? '';
    },
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}

export function nepaliFields(translations: unknown): Record<string, unknown> {
  if (!translations || typeof translations !== 'object') return {};
  const nepaliValue = (translations as Record<string, unknown>).ne;
  return nepaliValue && typeof nepaliValue === 'object'
    ? nepaliValue as Record<string, unknown>
    : {};
}
