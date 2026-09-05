import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight } from 'lucide-react';

export function PanelTitle({ icon: Icon, title, action }: { icon: LucideIcon; title: string; action?: string }) {
  return (
    <div className="panel-title">
      <div>
        <Icon size={16} />
        <strong>{title}</strong>
      </div>
      {action && (
        <button className="text-button">
          {action} <ArrowUpRight size={14} />
        </button>
      )}
    </div>
  );
}
