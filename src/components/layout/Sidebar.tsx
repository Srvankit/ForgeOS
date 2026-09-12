import { useState, useEffect } from 'react';
import { Check, ChevronDown, MoreHorizontal, Plus, X, LogOut, Settings, BookOpen, Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { isNavItemActive, navGroups } from '../../constants/navigation';
import { ROUTES } from '../../constants/routes';
import { NavItem } from './NavItem';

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
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [activeWorkspace, setActiveWorkspace] = useState({ name: 'Velorix', mark: 'V', role: 'Product Engineering' });
  const [user, setUser] = useState({ name: 'Maya Chen', role: 'Admin', email: 'maya@velorix.com' });

  useEffect(() => {
    try {
      const stored = localStorage.getItem('forgeos.user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      // fallback to default
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('forgeos.accessToken');
    localStorage.removeItem('forgeos.user');
    localStorage.setItem('forgeos.loggedOut', 'true');
    navigate(ROUTES.signIn);
  };

  const selectWorkspace = (name: string, mark: string, role: string) => {
    setActiveWorkspace({ name, mark, role });
    onToggleWorkspace();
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
          <span className="workspace-mark">{activeWorkspace.mark}</span>
          <span className="workspace-details">
            <strong>{activeWorkspace.name}</strong>
            <small>{activeWorkspace.role}</small>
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
              <button
                className={`workspace-option ${activeWorkspace.name === 'Velorix' ? 'selected' : ''}`}
                onClick={() => selectWorkspace('Velorix', 'V', 'Product Engineering')}
              >
                <span className="workspace-mark">V</span>
                <span>
                  <strong>Velorix</strong>
                  <small>Product Engineering</small>
                </span>
                {activeWorkspace.name === 'Velorix' && <Check size={15} className="check text-indigo-400" />}
              </button>
              <button
                className={`workspace-option ${activeWorkspace.name === 'Atlas Labs' ? 'selected' : ''}`}
                onClick={() => selectWorkspace('Atlas Labs', 'A', 'Engineering')}
              >
                <span className="workspace-mark purple">A</span>
                <span>
                  <strong>Atlas Labs</strong>
                  <small>Engineering</small>
                </span>
                {activeWorkspace.name === 'Atlas Labs' && <Check size={15} className="check text-indigo-400" />}
              </button>
              <button
                className={`workspace-option ${activeWorkspace.name === 'Northstar' ? 'selected' : ''}`}
                onClick={() => selectWorkspace('Northstar', 'N', 'Product')}
              >
                <span className="workspace-mark orange">N</span>
                <span>
                  <strong>Northstar</strong>
                  <small>Product</small>
                </span>
                {activeWorkspace.name === 'Northstar' && <Check size={15} className="check text-indigo-400" />}
              </button>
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
