import { createBrowserRouter, Navigate } from 'react-router-dom';

import { AppLayout } from './layouts/AppLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { ProtectedRoute } from './guards/ProtectedRoute';

import { ModuleFeaturePage } from '../components/feedback/ModuleFeaturePage';
import type { ModuleKind } from '../components/feedback/ModulePlaceholder';

import { ROUTES, PAGE_META } from '../constants/routes';

import { DashboardPage } from '../features/dashboard/DashboardPage';

import { AiWorkspacePage } from '../features/ai-workspace/AiWorkspacePage';

function ModulePage({
  kind,
  route,
}: {
  kind: ModuleKind;
  route: keyof typeof PAGE_META;
}) {
  return (
    <ProtectedRoute>
      <ModuleFeaturePage
        kind={kind}
        title={PAGE_META[route].title}
      />
    </ProtectedRoute>
  );
}

function AuthPage() {
  return (
    <div className="auth-page">
      <div className="auth-brand">
        <img src="/FORGE_OS_FINAL_LOGO.png" alt="ForgeOS" />
        <p>Forge better software.</p>
      </div>

      <div className="auth-card panel">
        <div className="eyebrow">Welcome back</div>
        <h1>Sign in to ForgeOS</h1>
        <p>Continue to your engineering workspace.</p>

        <button className="oauth-button">
          Continue with Google
        </button>

        <button className="oauth-button">
          Continue with GitHub
        </button>

        <div className="or-divider">
          <span>or continue with email</span>
        </div>

        <label>
          Email address
          <input
            type="email"
            placeholder="you@company.com"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            placeholder="Enter your password"
          />
        </label>

        <button className="primary-button full-button">
          Sign in
        </button>

        <div className="auth-footer">
          <span>Don't have an account?</span>
          <button className="text-button">
            Create one
          </button>
        </div>
      </div>

      <small className="auth-disclaimer">
        ForgeOS preview · Authentication connects to your organization's
        identity provider in production.
      </small>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: ROUTES.home,
    element: <Navigate to={ROUTES.dashboard} replace />,
  },

  {
    element: <AuthLayout />,
    children: [
      {
        path: ROUTES.signIn,
        element: <AuthPage />,
      },
    ],
  },

  {
    element: <AppLayout />,
    children: [
      {
        path: ROUTES.dashboard,
        element: <DashboardPage />,
      },

            {
        path: ROUTES.ai,
        element: <AiWorkspacePage />,
      },

      {
        path: ROUTES.workspaces,
        element: (
          <ModulePage
            kind="workspaces"
            route={ROUTES.workspaces}
          />
        ),
      },

      {
        path: ROUTES.projects,
        element: (
          <ModulePage
            kind="projects"
            route={ROUTES.projects}
          />
        ),
      },

      {
        path: ROUTES.repositories,
        element: (
          <ModulePage
            kind="repositories"
            route={ROUTES.repositories}
          />
        ),
      },

      {
        path: ROUTES.documentation,
        element: (
          <ModulePage
            kind="documentation"
            route={ROUTES.documentation}
          />
        ),
      },

      {
        path: ROUTES.analytics,
        element: (
          <ModulePage
            kind="analytics"
            route={ROUTES.analytics}
          />
        ),
      },

      {
        path: ROUTES.tasks,
        element: (
          <ModulePage
            kind="tasks"
            route={ROUTES.tasks}
          />
        ),
      },

      {
        path: ROUTES.deployments,
        element: (
          <ModulePage
            kind="deployments"
            route={ROUTES.deployments}
          />
        ),
      },

      {
        path: ROUTES.monitoring,
        element: (
          <ModulePage
            kind="monitoring"
            route={ROUTES.monitoring}
          />
        ),
      },

      {
        path: ROUTES.integrations,
        element: (
          <ModulePage
            kind="integrations"
            route={ROUTES.integrations}
          />
        ),
      },

      {
        path: ROUTES.billing,
        element: (
          <ModulePage
            kind="billing"
            route={ROUTES.billing}
          />
        ),
      },

      {
        path: ROUTES.administration,
        element: (
          <ModulePage
            kind="administration"
            route={ROUTES.administration}
          />
        ),
      },

      {
        path: ROUTES.settings,
        element: (
          <ModulePage
            kind="settings"
            route={ROUTES.settings}
          />
        ),
      },
    ],
  },

  {
    path: '*',
    element: <Navigate to={ROUTES.dashboard} replace />,
  },
]);