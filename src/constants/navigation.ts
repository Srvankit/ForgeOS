import {
  Activity,
  BookOpen,
  Box,
  Boxes,
  BriefcaseBusiness,
  FolderGit2,
  LayoutDashboard,
  ListChecks,
  Network,
  Plus,
  Rocket,
  Settings2,
  ShieldCheck,
  Sparkles,
  TerminalSquare,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { ROUTES } from './routes';

export type NavItemConfig = {
  label: string;
  icon: LucideIcon;
  path: string;
};

export type NavGroup = {
  label: string;
  items: NavItemConfig[];
};

export const navGroups: NavGroup[] = [
  { label: 'Overview', items: [{ label: 'Dashboard', icon: LayoutDashboard, path: ROUTES.dashboard }] },
  {
    label: 'Build',
    items: [
      { label: 'Workspaces', icon: Boxes, path: ROUTES.workspaces },
      { label: 'Projects', icon: BriefcaseBusiness, path: ROUTES.projects },
      { label: 'Repositories', icon: FolderGit2, path: ROUTES.repositories },
      { label: 'AI Workspace', icon: Sparkles, path: ROUTES.ai },
      { label: 'Documentation', icon: BookOpen, path: ROUTES.documentation },
      { label: 'API Studio', icon: TerminalSquare, path: ROUTES.apiStudio },
    ],
  },
  {
    label: 'Operate',
    items: [
      { label: 'Analytics', icon: Activity, path: ROUTES.analytics },
      { label: 'Tasks', icon: ListChecks, path: ROUTES.tasks },
      { label: 'Deployments', icon: Rocket, path: ROUTES.deployments },
      { label: 'Monitoring', icon: ShieldCheck, path: ROUTES.monitoring },
    ],
  },
  {
    label: 'Manage',
    items: [
      { label: 'Integrations', icon: Network, path: ROUTES.integrations },
      { label: 'Billing', icon: Box, path: ROUTES.billing },
      { label: 'Administration', icon: Users, path: ROUTES.administration },
      { label: 'Settings', icon: Settings2, path: ROUTES.settings },
    ],
  },
];

export const commandItems: NavItemConfig[] = [
  ...navGroups.flatMap((group) => group.items),
  { label: 'Create new project', icon: Plus, path: ROUTES.projectNew },
];

export function isNavItemActive(pathname: string, path: string) {
  return pathname === path || (path !== ROUTES.home && path !== ROUTES.dashboard && pathname.startsWith(path));
}
