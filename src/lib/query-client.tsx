'use client';

import { useState, type ReactNode } from 'react';
import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export const queryKeys = {
  admin: {
    products: ['admin', 'products'] as const,
    productCategories: ['admin', 'product-categories'] as const,
    galleryCategories: ['admin', 'gallery-categories'] as const,
    gallery: ['admin', 'gallery'] as const,
    teamMembers: ['admin', 'team-members'] as const,
    boardMembers: ['admin', 'board-members'] as const,
    hero: ['admin', 'hero'] as const,
    companyDetails: ['admin', 'company-details'] as const,
    employees: ['admin', 'employees'] as const,
    content: ['admin', 'content'] as const,
    dashboard: ['admin', 'dashboard'] as const,
    qrAnalytics: ['admin', 'qr-analytics'] as const,
  },
  public: {
    products: ['public', 'products'] as const,
    productCategories: ['public', 'product-categories'] as const,
    product: (slug: string) => ['public', 'product', slug] as const,
    gallery: ['public', 'gallery'] as const,
    galleryCategories: ['public', 'gallery-categories'] as const,
    hero: ['public', 'hero'] as const,
    chairmanMessage: ['public', 'chairman-message'] as const,
    about: ['public', 'about'] as const,
    contact: ['public', 'contact'] as const,
    companyDetails: ['public', 'company-details'] as const,
    boardMembers: ['public', 'board-members'] as const,
    employees: ['public', 'employees'] as const,
  },
} as const;

export async function refreshAdminData(client: QueryClient, queryKey: readonly unknown[]) {
  await Promise.all([
    client.invalidateQueries({ queryKey }),
    client.invalidateQueries({ queryKey: queryKeys.admin.dashboard }),
    client.invalidateQueries({ queryKey: ['public'] }),
  ]);
}

export function AppQueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({
    queryCache: new QueryCache({
      onError: (_error, query) => {
        if (query.queryKey[0] === 'admin') toast.error('Failed to load admin data. Please try again.');
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 2 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  }));

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
