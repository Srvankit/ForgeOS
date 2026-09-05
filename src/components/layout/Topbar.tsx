import { AlertCircle, Bell, Menu, PanelLeftClose, PanelLeftOpen, Rocket, Search, Sparkles } from 'lucide-react';
import { ChevronRight } from 'lucide-react';
import { ROUTES } from '../../constants/routes';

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
        <div className="notification-wrap">
          <button className="icon-button" onClick={onToggleNotices} aria-label="Notifications">
            <Bell size={17} />
            <span className="notification-dot" />
          </button>
          {noticeOpen && (
            <div className="popover notification-popover">
              <div className="popover-header">
                <strong>Notifications</strong>
                <button className="text-button">Mark all read</button>
              </div>
              <div className="notification">
                <span className="notification-icon blue">
                  <Rocket size={14} />
                </span>
                <span>
                  <strong>Deployment completed</strong>
                  <small>forge-web · production · 8m ago</small>
                </span>
              </div>
              <div className="notification">
                <span className="notification-icon amber">
                  <AlertCircle size={14} />
                </span>
                <span>
                  <strong>Build attention needed</strong>
                  <small>forge-data · 42m ago</small>
                </span>
              </div>
            </div>
          )}
        </div>
        <button className="top-avatar" aria-label="Open account menu">
          MC
        </button>
      </div>
    </header>
  );
}
