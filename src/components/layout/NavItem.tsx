import { Link } from 'react-router-dom';
import type { NavItemConfig } from '../../constants/navigation';

type NavItemProps = NavItemConfig & {
  collapsed: boolean;
  active: boolean;
  onClick: () => void;
};

export function NavItem({ label, icon: Icon, path, collapsed, active, onClick }: NavItemProps) {
  return (
    <Link to={path} onClick={onClick} className={`nav-item ${active ? 'active' : ''}`} title={collapsed ? label : undefined}>
      <Icon size={18} />
      <span>{label}</span>
      {label === 'AI Workspace' && !collapsed && <span className="nav-badge">New</span>}
    </Link>
  );
}
