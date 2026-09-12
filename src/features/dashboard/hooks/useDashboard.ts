import { useQuery } from '@tanstack/react-query';

import { dashboardApi } from '../../../services/api/client';
import { getDashboardMock } from '../../../services/mocks/handlers';
import type { DashboardResponse } from '../../../services/api/types';
import { useWorkspace } from '../../../context/WorkspaceContext';

export function useDashboard(overrideWorkspaceId?: string) {
  const { activeWorkspaceId } = useWorkspace();
  const workspaceId = overrideWorkspaceId || activeWorkspaceId;

  return useQuery<DashboardResponse>({
    queryKey: ['dashboard', workspaceId],
    queryFn: async () => {
      if (import.meta.env.VITE_USE_MOCK_API === 'true') {
        return getDashboardMock();
      }

      return dashboardApi.getDashboard(workspaceId || undefined);
    },
  });
}