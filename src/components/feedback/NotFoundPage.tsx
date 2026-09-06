import { Link } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="module-layout">
      <section className="module-hero panel">
        <div className="module-icon">
          <SearchX size={22} />
        </div>

        <div>
          <div className="eyebrow">404</div>
          <h2>Page not found</h2>
          <p>
            This route is not part of the ForgeOS workspace.
          </p>

          <div className="banner-actions">
            <Link to="/" className="primary-button">
              <ArrowLeft size={15} />
              Back to dashboard
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}