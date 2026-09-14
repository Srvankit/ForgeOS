import { useQuery } from '@tanstack/react-query';

import { dashboardApi, isMockApiEnabled } from '../../../services/api/client';
import { getDashboardMock } from '../../../services/mocks/handlers';
import type { DashboardResponse } from '../../../services/api/types';
import { useWorkspace } from '../../../context/WorkspaceContext';

export function useDashboard(overrideWorkspaceId?: string) {
  const { activeWorkspaceId } = useWorkspace();
  const workspaceId = overrideWorkspaceId || activeWorkspaceId;

  return useQuery<DashboardResponse>({
    queryKey: ['dashboard', workspaceId],
    enabled: Boolean(workspaceId),
    queryFn: async () => {
      if (isMockApiEnabled()) {
        return getDashboardMock();
      }

      return dashboardApi.getDashboard(workspaceId || undefined);
    },
  });
}