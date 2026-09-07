import { useQuery } from '@tanstack/react-query';

import { dashboardApi } from '../../../services/api/client';
import { getDashboardMock } from '../../../services/mocks/handlers';
import type { DashboardResponse } from '../../../services/api/types';

const DASHBOARD_QUERY_KEY = ['dashboard'];

export function useDashboard() {
  return useQuery<DashboardResponse>({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: async () => {
      // Temporary foundation behavior:
      // use the mock until the Spring Boot API is available.
      //
      // Keep dashboardApi wired here so the eventual backend swap
      // happens at the service boundary rather than inside the page.
      if (import.meta.env.DEV) {
        return getDashboardMock();
      }

      return dashboardApi.getDashboard();
    },
  });
}