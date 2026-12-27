import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { Inter, Merriweather } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/lib/auth-context';
import { LanguageProvider } from '@/lib/language-context';
import { AppQueryProvider } from '@/lib/query-client';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const merriweather = Merriweather({
  subsets: ['latin'],
  weight: ['300', '400', '700', '900'],
  variable: '--font-merriweather',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PCFL || Progressive Cattle Fodder Industries Ltd.',
  description:
    'Nepal\'s trusted livestock and agricultural solutions provider.',
  keywords: 'bale silage, cattle feed, livestock, agriculture',
  icons: {
    icon: '/images/branding/logo.png',
  },
  manifest: '/manifest.json',
};

function languageFromAcceptLanguage(value: string | null): 'en' | 'ne' {
  const preferredLanguage = value
    ?.split(',')
    .map((item) => item.split(';')[0].trim().toLowerCase())
    .find((item) => item === 'ne' || item.startsWith('ne-') || item === 'en' || item.startsWith('en-'));

  return preferredLanguage?.startsWith('ne') ? 'ne' : 'en';
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [cookieStore, requestHeaders] = await Promise.all([cookies(), headers()]);
  const savedLanguage = cookieStore.get('pcfi-language')?.value;
  const initialLanguage = savedLanguage === 'ne' || savedLanguage === 'en'
    ? savedLanguage
    : languageFromAcceptLanguage(requestHeaders.get('accept-language'));

  return (
    <html lang={initialLanguage} className={`${inter.variable} ${merriweather.variable}`}>
      <body className="font-body bg-white text-gray-900 antialiased">
        <AppQueryProvider>
        <LanguageProvider initialLanguage={initialLanguage}>
          <AuthProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: { background: '#363636', color: '#fff' },
                success: { style: { background: '#2d6b25' } },
                error: { style: { background: '#dc2626' } },
              }}
            />
          </AuthProvider>
        </LanguageProvider>
        </AppQueryProvider>
      </body>
    </html>
  );
}
