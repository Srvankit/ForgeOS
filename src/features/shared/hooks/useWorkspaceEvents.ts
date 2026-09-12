import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export function useWorkspaceEvents(workspaceId?: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Only connect if we have a valid workspaceId or can resolve one
    const token = localStorage.getItem('forgeos.accessToken');
    const targetWs = workspaceId || 'default';

    // If running in local mock-only mode without a real token, don't attempt SSE
    if (!token || token.startsWith('forge_token_') || import.meta.env.VITE_USE_MOCK_API === 'true') {
      return;
    }

    const url = `/api/v1/workspaces/${targetWs}/events?token=${encodeURIComponent(token)}`;
    let eventSource: EventSource | null = null;
    let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

    function connect() {
      try {
        eventSource = new EventSource(url);

        eventSource.addEventListener('connected', () => {
          console.debug('[ForgeOS Realtime] Connected to workspace event stream:', targetWs);
        });

        eventSource.addEventListener('VCS_PUSH', () => {
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          queryClient.invalidateQueries({ queryKey: ['analytics'] });
          queryClient.invalidateQueries({ queryKey: ['repositories'] });
        });

        eventSource.addEventListener('PULL_REQUEST', () => {
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          queryClient.invalidateQueries({ queryKey: ['analytics'] });
        });

        eventSource.addEventListener('DEPLOYMENT_COMPLETED', () => {
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          queryClient.invalidateQueries({ queryKey: ['deployments'] });
          queryClient.invalidateQueries({ queryKey: ['analytics'] });
        });

        eventSource.addEventListener('TASK_PROGRESS', () => {
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          queryClient.invalidateQueries({ queryKey: ['tasks'] });
        });

        eventSource.addEventListener('WORKSPACE_ACTIVITY', () => {
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          queryClient.invalidateQueries({ queryKey: ['administration'] });
        });

        eventSource.onerror = () => {
          if (eventSource) {
            eventSource.close();
            eventSource = null;
          }
          // Exponential backoff reconnect
          reconnectTimeout = setTimeout(connect, 5000);
        };
      } catch (err) {
        console.debug('[ForgeOS Realtime] EventSource initialization failed:', err);
      }
    }

    connect();

    return () => {
      if (eventSource) {
        eventSource.close();
        eventSource = null;
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
    };
  }, [workspaceId, queryClient]);
}
