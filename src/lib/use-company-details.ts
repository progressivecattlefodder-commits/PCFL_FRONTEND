'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/query-client';

export function useCompanyDetails() {
  const { data } = useQuery({
    queryKey: queryKeys.public.companyDetails,
    queryFn: async () => {
      const response = await api.getCompanyDetails();
      if (!response.success || !response.data) throw new Error('Failed to load company details');
      return response.data;
    },
  });

  return data;
}
