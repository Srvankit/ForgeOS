import { ChevronDown, Clock3, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

type PageHeaderProps = {
  title: string;
  description: string;
};

export function PageHeader({ title, description }: PageHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          <span className="status-dot live" /> Workspace overview
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="heading-actions">
        <button className="secondary-button">
          <Clock3 size={15} /> Last 30 days <ChevronDown size={14} />
        </button>
        <button className="primary-button" onClick={() => navigate(ROUTES.projectNew)}>
          <Plus size={16} /> New project
        </button>
      </div>
    </div>
  );
}
