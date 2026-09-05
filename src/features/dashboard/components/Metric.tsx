import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';

export function Metric({
  label,
  value,
  suffix,
  change,
  positive,
  icon: Icon,
}: {
  label: string;
  value: string;
  suffix: string;
  change: string;
  positive: boolean;
  icon: LucideIcon;
}) {
  return (
    <div className="metric-card panel">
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
    </div>
  );
}
