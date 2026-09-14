import { useState, useEffect } from 'react';
import { Check, ChevronDown, MoreHorizontal, Plus, X, LogOut, Settings, BookOpen, Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { isNavItemActive, navGroups } from '../../constants/navigation';
import { ROUTES } from '../../constants/routes';
import { NavItem } from './NavItem';
import { useWorkspace } from '../../context/WorkspaceContext';
import { authApi, notifyAuthChanged } from '../../services/api/client';

type SidebarProps = {
  collapsed: boolean;
  mobileOpen: boolean;
  workspaceOpen: boolean;
  pathname: string;
  onCloseMobile: () => void;
  onToggleWorkspace: () => void;
};

export function Sidebar({
  collapsed,
  mobileOpen,
  workspaceOpen,
  pathname,
  onCloseMobile,
  onToggleWorkspace,
}: SidebarProps) {
  const navigate = useNavigate();
  const { workspaces, activeWorkspace, setActiveWorkspaceId } = useWorkspace();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; role: string; email: string }>(() => {
    try {
      const stored = localStorage.getItem('forgeos.user');
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    return { name: 'Developer', role: 'Owner', email: '' };
  });

  useEffect(() => {
    const syncUser = () => {
      try {
        const stored = localStorage.getItem('forgeos.user');
        if (stored) {
          setUser(JSON.parse(stored));
        }
      } catch {
        // fallback
      }
    };
    syncUser();
    window.addEventListener('storage', syncUser);
    return () => window.removeEventListener('storage', syncUser);
  }, []);

  const handleLogout = () => {
    const refreshToken = localStorage.getItem('forgeos.refreshToken');
    if (refreshToken) {
      void authApi.logout(refreshToken).catch((err) => console.error('Logout request failed:', err));
    }
    localStorage.removeItem('forgeos.accessToken');
    localStorage.removeItem('forgeos.refreshToken');
    localStorage.removeItem('forgeos.user');
    localStorage.setItem('forgeos.loggedOut', 'true');
    notifyAuthChanged();
    navigate(ROUTES.signIn);
  };

  const wsName = activeWorkspace?.name || 'Workspace';
  const wsMark = wsName[0].toUpperCase();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>
      <div className="brand-row">
        <Link to={ROUTES.dashboard} className="brand" aria-label="ForgeOS dashboard" onClick={onCloseMobile}>
          <img src="/forgeos-icon.png" alt="ForgeOS" className="brand-logo rounded-xl" />
          <span className="brand-copy">
            <strong>Forge</strong>
            <span>OS</span>
            <small>Forge better software.</small>
          </span>
        </Link>
        <button className="icon-button sidebar-close-mobile" onClick={onCloseMobile} aria-label="Close navigation">
          <X size={18} />
        </button>
      </div>

      <div className="workspace-wrap relative">
        <button className="workspace-switcher" onClick={onToggleWorkspace} aria-expanded={workspaceOpen}>
          <span className="workspace-mark">{wsMark}</span>
          <span className="workspace-details">
            <strong>{wsName}</strong>
            <small>Production Workspace</small>
          </span>
          <ChevronDown size={15} className="muted-icon" />
        </button>

        {workspaceOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={onToggleWorkspace}
              aria-hidden="true"
            />
            <div className="popover workspace-popover relative z-50">
              <div className="popover-label">Your workspaces</div>
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  className={`workspace-option ${activeWorkspace?.id === ws.id ? 'selected' : ''}`}
                  onClick={() => {
                    setActiveWorkspaceId(ws.id);
                    onToggleWorkspace();
                  }}
                >
                  <span className="workspace-mark">{ws.name[0].toUpperCase()}</span>
                  <span>
                    <strong>{ws.name}</strong>
                    <small>{ws.slug}</small>
                  </span>
                  {activeWorkspace?.id === ws.id && <Check size={15} className="check text-indigo-400" />}
                </button>
              ))}
              <div className="popover-divider" />
              <button
                className="popover-action"
                onClick={() => {
                  onToggleWorkspace();
                  navigate(ROUTES.workspaces);
                }}
              >
                <Plus size={15} /> Manage workspaces
              </button>
            </div>
          </>
        )}
      </div>

      <div className="sidebar-scroll">
        {navGroups.map((group) => (
          <div className="nav-group" key={group.label}>
            <div className="nav-group-label">{group.label}</div>
            {group.items.map((item) => (
              <NavItem
                key={item.path}
                {...item}
                collapsed={collapsed}
                active={isNavItemActive(pathname, item.path)}
                onClick={onCloseMobile}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="sidebar-footer relative">
        <Link
          to={ROUTES.billing}
          onClick={onCloseMobile}
          className="usage-card block hover:border-indigo-500/40 transition-colors cursor-pointer group"
          title="View AI credit usage and plan"
        >
          <div className="usage-heading">
            <span className="group-hover:text-indigo-400 transition-colors">AI credits</span>
            <span>68%</span>
          </div>
          <div className="progress">
            <span style={{ width: '68%' }} />
          </div>
          <small>6,820 of 10,000 credits used</small>
        </Link>

        <div className="relative">
          <button
            className="user-button w-full"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            aria-label="User account options"
            aria-expanded={userMenuOpen}
          >
            <span className="avatar">{getInitials(user.name)}</span>
            <span className="user-copy">
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </span>
            <MoreHorizontal size={16} className="muted-icon" />
          </button>

          {userMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setUserMenuOpen(false)}
                aria-hidden="true"
              />
              <div className="popover user-popover absolute bottom-full left-0 mb-2 w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2 shadow-2xl z-50">
                <div className="px-3 py-2 border-b border-zinc-800 mb-1">
                  <p className="text-xs font-bold text-white">{user.name}</p>
                  <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
                </div>
                <Link
                  to={ROUTES.settings}
                  onClick={() => {
                    setUserMenuOpen(false);
                    onCloseMobile();
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <Settings size={14} /> Profile & Settings
                </Link>
                <Link
                  to={ROUTES.administration}
                  onClick={() => {
                    setUserMenuOpen(false);
                    onCloseMobile();
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <Shield size={14} /> Organization Admin
                </Link>
                <Link
                  to={ROUTES.documentation}
                  onClick={() => {
                    setUserMenuOpen(false);
                    onCloseMobile();
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <BookOpen size={14} /> Documentation
                </Link>
                <div className="border-t border-zinc-800 my-1" />
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded-lg w-full text-left transition-colors"
                >
                  <LogOut size={14} /> Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
