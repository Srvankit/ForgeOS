import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PanelTitle({
  icon: Icon,
  title,
  action,
  actionTo,
  onAction,
}: {
  icon: LucideIcon;
  title: string;
  action?: string;
  actionTo?: string;
  onAction?: () => void;
}) {
  return (
    <div className="panel-title">
      <div>
        <Icon size={16} />
        <strong>{title}</strong>
      </div>
      {action && actionTo && (
        <Link to={actionTo} className="text-button inline-flex items-center gap-1">
          {action} <ArrowUpRight size={14} />
        </Link>
      )}
      {action && !actionTo && (
        <button type="button" onClick={onAction} className="text-button inline-flex items-center gap-1">
          {action} <ArrowUpRight size={14} />
        </button>
      )}
    </div>
  );
}
