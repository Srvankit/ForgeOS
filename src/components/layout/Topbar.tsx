import { useState, useEffect } from 'react';
import { AlertCircle, Bell, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Rocket, Search, Settings, Sparkles, User } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { authApi, notifyAuthChanged } from '../../services/api/client';

type TopbarProps = {
  collapsed: boolean;
  pageTitle: string;
  noticeOpen: boolean;
  onOpenMobile: () => void;
  onToggleCollapsed: () => void;
  onOpenCommand: () => void;
  onOpenAi: () => void;
  onToggleNotices: () => void;
};

export function Topbar({
  collapsed,
  pageTitle,
  noticeOpen,
  onOpenMobile,
  onToggleCollapsed,
  onOpenCommand,
  onOpenAi,
  onToggleNotices,
}: TopbarProps) {
  const navigate = useNavigate();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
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

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-button mobile-menu" onClick={onOpenMobile} aria-label="Open navigation">
          <Menu size={19} />
        </button>
        <button
          className="collapse-button"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <div className="breadcrumb">
          <span>Velorix</span>
          <ChevronRight size={14} />
          <span>Product Engineering</span>
          <ChevronRight size={14} />
          <strong>{pageTitle}</strong>
        </div>
      </div>
      <div className="topbar-actions">
        <button className="search-trigger" onClick={onOpenCommand}>
          <Search size={16} />
          <span>Search anything</span>
          <kbd>⌘ K</kbd>
        </button>
        <button className="icon-button ai-button" onClick={onOpenAi} aria-label="Open AI workspace">
          <Sparkles size={17} />
        </button>
        <div className="notification-wrap relative">
          <button className="icon-button" onClick={onToggleNotices} aria-label="Notifications">
            <Bell size={17} />
            {hasUnread && <span className="notification-dot" />}
          </button>
          {noticeOpen && (
            <div className="popover notification-popover">
              <div className="popover-header flex items-center justify-between pb-2 mb-2 border-b border-zinc-800">
                <strong>Notifications</strong>
                <button
                  className="text-button text-xs text-indigo-400 hover:text-indigo-300"
                  onClick={() => setHasUnread(false)}
                >
                  {hasUnread ? 'Mark all read' : 'All caught up'}
                </button>
              </div>
              <Link
                to={ROUTES.deployments}
                onClick={onToggleNotices}
                className="notification hover:bg-zinc-800/50 rounded-lg p-2 transition-colors cursor-pointer block"
              >
                <div className="flex items-center gap-2.5">
                  <span className="notification-icon blue flex-shrink-0">
                    <Rocket size={14} />
                  </span>
                  <span>
                    <strong>Deployment completed</strong>
                    <small className="block text-zinc-400">forgeos-web · Production · 8m ago</small>
                  </span>
                </div>
              </Link>
              <Link
                to={ROUTES.tasks}
                onClick={onToggleNotices}
                className="notification hover:bg-zinc-800/50 rounded-lg p-2 transition-colors cursor-pointer block"
              >
                <div className="flex items-center gap-2.5">
                  <span className="notification-icon amber flex-shrink-0">
                    <AlertCircle size={14} />
                  </span>
                  <span>
                    <strong>Build attention needed</strong>
                    <small className="block text-zinc-400">data-pipeline · 42m ago</small>
                  </span>
                </div>
              </Link>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            className="top-avatar"
            onClick={() => setAccountMenuOpen(!accountMenuOpen)}
            aria-label="Open account menu"
            aria-expanded={accountMenuOpen}
          >
            {getInitials(user.name)}
          </button>

          {accountMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setAccountMenuOpen(false)}
                aria-hidden="true"
              />
              <div className="popover absolute right-0 mt-2 w-56 bg-zinc-900 border border-zinc-800 rounded-xl p-2 shadow-2xl z-50">
                <div className="px-3 py-2 border-b border-zinc-800 mb-1">
                  <p className="text-xs font-bold text-white">{user.name}</p>
                  <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
                </div>
                <Link
                  to={ROUTES.settings}
                  onClick={() => setAccountMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <Settings size={14} /> Settings & API Keys
                </Link>
                <Link
                  to={ROUTES.billing}
                  onClick={() => setAccountMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <User size={14} /> Billing & Plan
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
    </header>
  );
}
