import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Outlet } from 'react-router-dom';

import { Sidebar } from '../../components/layout/Sidebar';
import { Topbar } from '../../components/layout/Topbar';
import { CommandPalette } from '../../features/shell/CommandPalette';
import { getPageMeta, ROUTES } from '../../constants/routes';
import { useWorkspaceEvents } from '../../features/shared/hooks/useWorkspaceEvents';
import { useWorkspace } from '../../context/WorkspaceContext';

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { activeWorkspaceId } = useWorkspace();

  useWorkspaceEvents(activeWorkspaceId);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);

  const pageMeta = getPageMeta(location.pathname);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen(true);
      }

      if (event.key === 'Escape') {
        setCommandOpen(false);
        setNoticeOpen(false);
        setWorkspaceOpen(false);
      }
    };

    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        workspaceOpen={workspaceOpen}
        pathname={location.pathname}
        onCloseMobile={() => setMobileOpen(false)}
        onToggleWorkspace={() => setWorkspaceOpen((open) => !open)}
      />

      {mobileOpen && (
        <button
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation overlay"
        />
      )}

      <main className="main-area">
        <Topbar
          collapsed={collapsed}
          pageTitle={pageMeta.title}
          noticeOpen={noticeOpen}
          onOpenMobile={() => setMobileOpen(true)}
          onToggleCollapsed={() => setCollapsed((value) => !value)}
          onOpenCommand={() => setCommandOpen(true)}
          onOpenAi={() => navigate(ROUTES.ai)}
          onToggleNotices={() => setNoticeOpen((open) => !open)}
        />

        <div className="content-wrap">
          <Outlet />
        </div>
      </main>

      {commandOpen && (
        <CommandPalette
          close={() => setCommandOpen(false)}
          navigate={(path) => {
            setCommandOpen(false);
            navigate(path);
          }}
        />
      )}
    </div>
  );
}