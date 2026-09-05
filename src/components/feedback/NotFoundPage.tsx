import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

export function NotFoundPage() {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          <span className="status-dot" /> Not found
        </div>
        <h1>Page not found</h1>
        <p>This route is not part of the ForgeOS workspace.</p>
      </div>
      <div className="heading-actions">
        <Link to={ROUTES.home} className="primary-button">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
