import { createBrowserRouter } from 'react-router-dom';

import { AppLayout } from './layouts/AppLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { ProtectedRoute } from './guards/ProtectedRoute';

import { ROUTES } from '../constants/routes';

import { DashboardPage } from '../features/dashboard/DashboardPage';
import { LandingPage } from '../features/landing/LandingPage';
import { AiWorkspacePage } from '../features/ai-workspace/AiWorkspacePage';
import { ApiStudioPage } from '../features/api-studio/ApiStudioPage';
import { AuthPage } from '../features/auth/AuthPage';
import { AuthCallbackPage } from '../features/auth/AuthCallbackPage';
import { WorkspacesPage } from '../features/workspaces/WorkspacesPage';
import { ProjectsPage } from '../features/projects/ProjectsPage';
import { ProjectDetailPage } from '../features/projects/ProjectDetailPage';
import { RepositoriesPage } from '../features/repositories/RepositoriesPage';
import { DocumentationPage } from '../features/documentation/DocumentationPage';
import { AnalyticsPage } from '../features/analytics/AnalyticsPage';
import { TasksPage } from '../features/tasks/TasksPage';
import { DeploymentsPage } from '../features/deployments/DeploymentsPage';
import { MonitoringPage } from '../features/monitoring/MonitoringPage';
import { IntegrationsPage } from '../features/integrations/IntegrationsPage';
import { BillingPage } from '../features/billing/BillingPage';
import { AdministrationPage } from '../features/administration/AdministrationPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { NotFoundPage } from '../components/feedback/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: ROUTES.home,
    element: <LandingPage />,
  },

  {
    element: <AuthLayout />,
    children: [
      {
        path: ROUTES.signIn,
        element: <AuthPage />,
      },
      {
        path: ROUTES.authCallback,
        element: <AuthCallbackPage />,
      },
    ],
  },

  {
    element: <AppLayout />,
    children: [
      {
        path: ROUTES.dashboard,
        element: (
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.ai,
        element: (
          <ProtectedRoute>
            <AiWorkspacePage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.apiStudio,
        element: (
          <ProtectedRoute>
            <ApiStudioPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.workspaces,
        element: (
          <ProtectedRoute>
            <WorkspacesPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.projects,
        element: (
          <ProtectedRoute>
            <ProjectsPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.projectNew,
        element: (
          <ProtectedRoute>
            <ProjectsPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.projectDetail,
        element: (
          <ProtectedRoute>
            <ProjectDetailPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.repositories,
        element: (
          <ProtectedRoute>
            <RepositoriesPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.documentation,
        element: (
          <ProtectedRoute>
            <DocumentationPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.analytics,
        element: (
          <ProtectedRoute>
            <AnalyticsPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.tasks,
        element: (
          <ProtectedRoute>
            <TasksPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.deployments,
        element: (
          <ProtectedRoute>
            <DeploymentsPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.monitoring,
        element: (
          <ProtectedRoute>
            <MonitoringPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.integrations,
        element: (
          <ProtectedRoute>
            <IntegrationsPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.billing,
        element: (
          <ProtectedRoute>
            <BillingPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.administration,
        element: (
          <ProtectedRoute>
            <AdministrationPage />
          </ProtectedRoute>
        ),
      },

      {
        path: ROUTES.settings,
        element: (
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        ),
      },

      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);