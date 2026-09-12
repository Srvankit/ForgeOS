import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Metric({
  label,
  value,
  suffix,
  change,
  positive,
  icon: Icon,
  to,
}: {
  label: string;
  value: string;
  suffix: string;
  change: string;
  positive: boolean;
  icon: LucideIcon;
  to?: string;
}) {
  const content = (
    <>
      <div className="metric-top">
        <span className="metric-icon">
          <Icon size={16} />
        </span>
        <span className={`trend ${positive ? 'positive' : 'negative'}`}>
          {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {change}
        </span>
      </div>
      <div className="metric-value">
        {value}
        <small>{suffix}</small>
      </div>
      <div className="metric-label">{label}</div>
      <div className="sparkline">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    </>
  );

  if (to) {
    return (
      <Link to={to} className="metric-card panel block group hover:border-indigo-500/40 transition-all">
        {content}
      </Link>
    );
  }

  return <div className="metric-card panel">{content}</div>;
}
