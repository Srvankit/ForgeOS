export const ROUTES = {
  home: '/',
  dashboard: '/dashboard',
  signIn: '/sign-in',
  authCallback: '/auth/callback',
  workspaces: '/workspaces',
  projects: '/projects',
  projectNew: '/projects/new',
  projectDetail: '/projects/:projectSlug',
  repositories: '/repositories',
  documentation: '/documentation',
  ai: '/ai',
  apiStudio: '/api-studio',
  analytics: '/analytics',
  tasks: '/tasks',
  deployments: '/deployments',
  monitoring: '/monitoring',
  integrations: '/integrations',
  billing: '/billing',
  administration: '/administration',
  settings: '/settings',
} as const;

export const MODULE_PAGE_DESCRIPTION =
  'A focused foundation for the next layer of your engineering workflow.';

export const PAGE_META: Record<string, { title: string; description: string }> = {
  [ROUTES.home]: {
    title: 'ForgeOS | The Autonomous Cloud Engineering Platform',
    description: 'Build, deploy, and scale microservices with AI orchestrators and cloud Supabase backend.',
  },
  [ROUTES.dashboard]: {
    title: 'Dashboard',
    description: 'Your engineering command center for the Velorix product team.',
  },
  [ROUTES.ai]: {
    title: 'AI Workspace',
    description: 'Work with your codebase, context, and team knowledge in one place.',
  },
  [ROUTES.apiStudio]: {
    title: 'API Studio',
    description: 'Design, explore, and document the APIs that power your product.',
  },
  [ROUTES.workspaces]: { title: 'Workspaces', description: MODULE_PAGE_DESCRIPTION },
  [ROUTES.projects]: { title: 'Projects', description: MODULE_PAGE_DESCRIPTION },
  [ROUTES.repositories]: { title: 'Repositories', description: MODULE_PAGE_DESCRIPTION },
  [ROUTES.documentation]: { title: 'Documentation', description: MODULE_PAGE_DESCRIPTION },
  [ROUTES.analytics]: { title: 'Analytics', description: MODULE_PAGE_DESCRIPTION },
  [ROUTES.tasks]: { title: 'Tasks', description: MODULE_PAGE_DESCRIPTION },
  [ROUTES.deployments]: { title: 'Deployments', description: MODULE_PAGE_DESCRIPTION },
  [ROUTES.monitoring]: { title: 'Monitoring', description: MODULE_PAGE_DESCRIPTION },
  [ROUTES.integrations]: { title: 'Integrations', description: MODULE_PAGE_DESCRIPTION },
  [ROUTES.billing]: { title: 'Billing', description: MODULE_PAGE_DESCRIPTION },
  [ROUTES.administration]: { title: 'Administration', description: MODULE_PAGE_DESCRIPTION },
  [ROUTES.settings]: { title: 'Settings', description: MODULE_PAGE_DESCRIPTION },
};

export function getPageMeta(pathname: string): { title: string; description: string } {
  if (PAGE_META[pathname]) {
    return PAGE_META[pathname];
  }
  if (pathname.startsWith(`${ROUTES.projects}/`)) {
    return PAGE_META[ROUTES.projects];
  }
  return {
    title: 'Page not found',
    description: 'This route is not part of the ForgeOS workspace.',
  };
}

export function projectPath(slug: string) {
  return `${ROUTES.projects}/${slug}`;
}
