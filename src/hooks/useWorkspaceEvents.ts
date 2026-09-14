import { useEffect, useRef, useCallback } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { getApiBaseUrl } from '../services/api/client';

export interface WorkspaceStreamEvent {
  id: string;
  type: string;
  workspaceId: string;
  title: string;
  data: Record<string, unknown>;
  timestamp: string;
}

type EventHandler = (event: WorkspaceStreamEvent) => void;

export function useWorkspaceEvents(onEvent?: EventHandler) {
  const { activeWorkspaceId } = useWorkspace();
  const eventSourceRef = useRef<EventSource | null>(null);
  const handlerRef = useRef(onEvent);
  handlerRef.current = onEvent;

  const connect = useCallback(() => {
    if (!activeWorkspaceId) return;

    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('forgeos.accessToken') : null;
    if (!token || token.startsWith('forge_token_') || import.meta.env.VITE_USE_MOCK_API === 'true') {
      return;
    }

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const apiBase = getApiBaseUrl();
    // EventSource doesn't allow custom headers in browser by default without cookie or token param,
    // so we can connect or fetch stream.
    // However, for SSE endpoints that require token or cookie, we can use EventSource with query param or fetch reader.
    const url = `${apiBase}/workspaces/${activeWorkspaceId}/events`;

    try {
      const es = new EventSource(url, { withCredentials: true });
      eventSourceRef.current = es;

      const eventTypes = [
        'task:started',
        'task:progress',
        'task:completed',
        'task:failed',
        'deployment:started',
        'deployment:step',
        'deployment:completed',
        'deployment:failed',
      ];

      eventTypes.forEach((type) => {
        es.addEventListener(type, (e: MessageEvent) => {
          try {
            const parsed: WorkspaceStreamEvent = JSON.parse(e.data);
            if (handlerRef.current) {
              handlerRef.current(parsed);
            }
          } catch (err) {
            console.warn(`Error parsing SSE event (${type}):`, err);
          }
        });
      });

      es.onerror = () => {
        es.close();
      };
    } catch (err) {
      console.warn('SSE EventSource initialization error:', err);
    }
  }, [activeWorkspaceId]);

  useEffect(() => {
    connect();
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [connect]);
}
