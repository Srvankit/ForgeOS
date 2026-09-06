import { createBrowserRouter, Navigate } from 'react-router-dom';

import { AppLayout } from './layouts/AppLayout';
import { AuthLayout } from './layouts/AuthLayout';

import { ROUTES,} from '../constants/routes';
import { ModulePage } from '../features/shared/ModulePage';

import { DashboardPage } from '../features/dashboard/DashboardPage';
import { AiWorkspacePage } from '../features/ai-workspace/AiWorkspacePage';
import { ApiStudioPage } from '../features/api-studio/ApiStudioPage';
import { AuthPage } from '../features/auth/AuthPage';
import { NotFoundPage } from '../components/feedback/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: ROUTES.home,
    element: <DashboardPage />,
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
        path: ROUTES.dashboard,
        element: <Navigate to={ROUTES.home} replace />,
      },

      {
        path: ROUTES.ai,
        element: <AiWorkspacePage />,
      },

      {
        path: ROUTES.apiStudio,
        element: <ApiStudioPage />,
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
        path: ROUTES.projectNew,
        element: (
          <ModulePage
            kind="projects"
            route={ROUTES.projects}
          />
        ),
      },

      {
        path: ROUTES.projectDetail,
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
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);