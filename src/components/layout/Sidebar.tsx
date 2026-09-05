import { Check, ChevronDown, MoreHorizontal, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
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
  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>
      <div className="brand-row">
        <Link to={ROUTES.home} className="brand" aria-label="ForgeOS dashboard" onClick={onCloseMobile}>
          <img src="/FORGE_OS_FINAL_LOGO.png" alt="ForgeOS" className="brand-logo" />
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
      <div className="workspace-wrap">
        <button className="workspace-switcher" onClick={onToggleWorkspace} aria-expanded={workspaceOpen}>
          <span className="workspace-mark">V</span>
          <span className="workspace-details">
            <strong>Velorix</strong>
            <small>Product Engineering</small>
          </span>
          <ChevronDown size={15} className="muted-icon" />
        </button>
        {workspaceOpen && (
          <div className="popover workspace-popover">
            <div className="popover-label">Your workspaces</div>
            <button className="workspace-option">
              <span className="workspace-mark purple">A</span>
              <span>
                <strong>Atlas Labs</strong>
                <small>Engineering</small>
              </span>
              <Check size={15} className="check" />
            </button>
            <button className="workspace-option">
              <span className="workspace-mark orange">N</span>
              <span>
                <strong>Northstar</strong>
                <small>Product</small>
              </span>
            </button>
            <div className="popover-divider" />
            <button className="popover-action">
              <Plus size={15} /> Create workspace
            </button>
          </div>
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
      <div className="sidebar-footer">
        <div className="usage-card">
          <div className="usage-heading">
            <span>AI credits</span>
            <span>68%</span>
          </div>
          <div className="progress">
            <span style={{ width: '68%' }} />
          </div>
          <small>6,820 of 10,000 credits used</small>
        </div>
        <button className="user-button">
          <span className="avatar">MC</span>
          <span className="user-copy">
            <strong>Maya Chen</strong>
            <small>Admin</small>
          </span>
          <MoreHorizontal size={16} className="muted-icon" />
        </button>
      </div>
    </aside>
  );
}
