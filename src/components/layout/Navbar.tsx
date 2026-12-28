'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import { IMAGE } from '@/lib/assets';
import { useLanguage } from '@/lib/language-context';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/query-client';
import type { Category } from '@/types';

const navLinks = [
  { label: 'Home', href: '/' },
  {
    label: 'Products and Services',
    href: '/products',
    children: true,
  },
  { label: 'Gallery', href: '/gallery' },
  { label: 'About Us', href: '/about' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const { language, setLanguage, t } = useLanguage();
  const { data: categories = [] } = useQuery({
    queryKey: queryKeys.public.productCategories,
    queryFn: async (): Promise<Category[]> => {
      const res = await api.getPublicCategories('product');
      if (!res.success || !Array.isArray(res.data)) throw new Error('Failed to load product categories');
      return res.data;
    },
  });

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={clsx(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-pcfi-green-800 shadow-lg'
          : 'bg-pcfi-green-800/95 backdrop-blur-sm'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              className="cursor-pointer"
              src={IMAGE.logo}
              alt="Logo"
              width={50}
              height={50}
            />
            <div className="leading-tight">
              <p className="text-white font-semibold text-sm">
                Progressive Cattle Fodder
              </p>
              <p className="text-pcfi-green-200 text-xs">Industries Ltd.</p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1 ml-auto">
            {navLinks.map((link) =>
              link.children ? (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => setActiveDropdown(link.label)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <Link
                    href={link.href}
                    className="flex items-center gap-1 text-white hover:text-pcfi-gold-300 px-3 py-2 text-sm font-medium transition-colors"
                  >
                    {t(link.label)}
                    <ChevronDown className="w-3.5 h-3.5" />
                  </Link>
                  {activeDropdown === link.label && (
                    <div className="absolute top-full left-0 bg-white shadow-xl rounded-lg overflow-hidden min-w-48 py-1">
                      {categories.map((category) => (
                        <Link
                          key={category.id}
                          href={`/products?category=${encodeURIComponent(category.id)}`}
                          className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-pcfi-green-50 hover:text-pcfi-green-700 transition-colors"
                        >
                          {t(category.name)}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-white hover:text-pcfi-gold-300 px-3 py-2 text-sm font-medium transition-colors"
                >
                  {t(link.label)}
                </Link>
              )
            )}
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'ne' : 'en')}
              className="ml-2 rounded-md border border-pcfi-green-300/60 px-3 py-2 text-sm font-semibold text-white hover:bg-pcfi-green-700 transition-colors"
              aria-label={language === 'en' ? 'Switch to Nepali' : 'Switch to English'}
            >
              {language === 'en' ? 'नेपाली' : 'English'}
            </button>
          </div>

          {/* Mobile controls: menu toggle, then language switch */}
          <div className="md:hidden flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="text-white hover:text-pcfi-gold-300 p-2"
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'ne' : 'en')}
              className="min-w-10 rounded-md border border-pcfi-green-300/60 px-2.5 py-2 text-sm font-semibold text-white hover:bg-pcfi-green-700 transition-colors"
              aria-label={language === 'en' ? 'Switch to Nepali' : 'Switch to English'}
            >
              {language === 'en' ? 'ने' : 'En'}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div id="mobile-navigation" className="md:hidden bg-pcfi-green-900 border-t border-pcfi-green-700">
          <div className="px-4 py-2 space-y-1">
            {navLinks.map((link) => (
              <div key={link.label}>
                <Link
                  href={link.href}
                  className="block text-white hover:text-pcfi-gold-300 py-2 text-sm font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  {t(link.label)}
                </Link>
                {link.children && (
                  <div className="pl-4 space-y-1">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/products?category=${encodeURIComponent(category.id)}`}
                        className="block text-pcfi-green-200 hover:text-white py-1.5 text-sm"
                        onClick={() => setIsOpen(false)}
                      >
                        {t(category.name)}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
