import { useQuery } from '@tanstack/react-query';

import { dashboardApi } from '../../../services/api/client';
import { getDashboardMock } from '../../../services/mocks/handlers';
import type { DashboardResponse } from '../../../services/api/types';

const DASHBOARD_QUERY_KEY = ['dashboard'];

export function useDashboard() {
  return useQuery<DashboardResponse>({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: async () => {
      if (import.meta.env.VITE_USE_MOCK_API === 'true') {
        return getDashboardMock();
      }

      return dashboardApi.getDashboard();
    },
  });
}