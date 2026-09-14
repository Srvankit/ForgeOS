import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { AUTH_CHANGED_EVENT, workspaceApi } from '../services/api/client';
import type { WorkspaceItem } from '../services/api/types';

interface WorkspaceContextValue {
  workspaces: WorkspaceItem[];
  activeWorkspace: WorkspaceItem | null;
  activeWorkspaceId: string;
  setActiveWorkspaceId: (id: string) => void;
  createWorkspace: (name: string) => Promise<WorkspaceItem>;
  refreshWorkspaces: () => Promise<void>;
  isLoading: boolean;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

const ACTIVE_WS_KEY = 'forgeos.activeWorkspaceId';

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspaces, setWorkspaces] = useState<WorkspaceItem[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceIdState] = useState<string>(() => {
    return localStorage.getItem(ACTIVE_WS_KEY) || '';
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchWorkspaces = useCallback(async () => {
    if (!localStorage.getItem('forgeos.accessToken')) {
      setWorkspaces([]);
      setActiveWorkspaceIdState('');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await workspaceApi.listWorkspaces();
      setWorkspaces(data);

      if (data.length > 0) {
        const savedId = localStorage.getItem(ACTIVE_WS_KEY);
        const match = data.find((w) => w.id === savedId);
        const selectedId = match ? match.id : data[0].id;
        setActiveWorkspaceIdState(selectedId);
        localStorage.setItem(ACTIVE_WS_KEY, selectedId);
      }
    } catch (err) {
      console.error('Failed to load workspaces:', err);
      setWorkspaces([]);
      setActiveWorkspaceIdState('');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkspaces();
    const onAuthChanged = () => {
      if (localStorage.getItem('forgeos.accessToken')) {
        void fetchWorkspaces();
      } else {
        setWorkspaces([]);
        setActiveWorkspaceIdState('');
      }
    };
    window.addEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
  }, [fetchWorkspaces]);

  const setActiveWorkspaceId = useCallback((id: string) => {
    setActiveWorkspaceIdState(id);
    localStorage.setItem(ACTIVE_WS_KEY, id);
  }, []);

  const createWorkspace = useCallback(
    async (name: string): Promise<WorkspaceItem> => {
      const newWs = await workspaceApi.createWorkspace(name);
      setWorkspaces((prev) => [...prev, newWs]);
      setActiveWorkspaceId(newWs.id);
      return newWs;
    },
    [setActiveWorkspaceId]
  );

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0] || null;

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        activeWorkspaceId: activeWorkspace?.id || activeWorkspaceId,
        setActiveWorkspaceId,
        createWorkspace,
        refreshWorkspaces: fetchWorkspaces,
        isLoading,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}
