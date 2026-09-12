import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Box,
  Boxes,
  BriefcaseBusiness,
  Check,
  CircleHelp,
  FolderGit2,
  ListChecks,
  Network,
  Plus,
  Rocket,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { PanelTitle } from '../ui/PanelTitle';
import { ROUTES } from '../../constants/routes';

export type ModuleKind =
  | 'workspaces'
  | 'projects'
  | 'repositories'
  | 'documentation'
  | 'analytics'
  | 'tasks'
  | 'deployments'
  | 'monitoring'
  | 'integrations'
  | 'billing'
  | 'administration'
  | 'settings';

const content: Record<ModuleKind, { icon: LucideIcon; kicker: string; title: string; text: string; actions: { label: string; path: string }[] }> = {
  workspaces: {
    icon: Boxes,
    kicker: 'Workspace management',
    title: 'Workspaces',
    text: 'Organize teams, projects, and engineering context in one shared home.',
    actions: [
      { label: 'Create workspace', path: ROUTES.workspaces },
      { label: 'Invite member', path: ROUTES.administration },
    ],
  },
  projects: {
    icon: BriefcaseBusiness,
    kicker: 'Engineering portfolio',
    title: 'Projects',
    text: 'Keep delivery, repositories, docs, and AI context connected by project.',
    actions: [
      { label: 'New project', path: ROUTES.projects },
      { label: 'Connect repository', path: ROUTES.repositories },
    ],
  },
  repositories: {
    icon: FolderGit2,
    kicker: 'Source control context',
    title: 'Repositories',
    text: 'Connect your codebase and give every workflow the context it needs.',
    actions: [
      { label: 'Connect repository', path: ROUTES.repositories },
    ],
  },
  documentation: {
    icon: BookOpen,
    kicker: 'Knowledge workspace',
    title: 'Documentation',
    text: 'Turn engineering decisions into a living, searchable knowledge base.',
    actions: [
      { label: 'New document', path: ROUTES.documentation },
      { label: 'Explore API studio', path: ROUTES.apiStudio },
    ],
  },
  analytics: {
    icon: Activity,
    kicker: 'Engineering intelligence',
    title: 'Analytics',
    text: 'Understand the flow of work across your engineering organization.',
    actions: [
      { label: 'Explore metrics', path: ROUTES.monitoring },
    ],
  },
  tasks: {
    icon: ListChecks,
    kicker: 'Delivery management',
    title: 'Tasks',
    text: 'Prioritize the work that moves your product forward.',
    actions: [
      { label: 'Create task', path: ROUTES.tasks },
      { label: 'View deployments', path: ROUTES.deployments },
    ],
  },
  deployments: {
    icon: Rocket,
    kicker: 'Release operations',
    title: 'Deployments',
    text: 'Track releases across environments with confidence and clarity.',
    actions: [
      { label: 'View environments', path: ROUTES.deployments },
    ],
  },
  monitoring: {
    icon: ShieldCheck,
    kicker: 'Reliability center',
    title: 'Monitoring',
    text: 'See service health, incidents, and signals before customers do.',
    actions: [
      { label: 'Configure service', path: ROUTES.monitoring },
    ],
  },
  integrations: {
    icon: Network,
    kicker: 'Connected tools',
    title: 'Integrations',
    text: 'Bring your existing engineering stack into a focused workspace.',
    actions: [
      { label: 'Browse catalog', path: ROUTES.integrations },
    ],
  },
  billing: {
    icon: Box,
    kicker: 'Workspace plan',
    title: 'Billing',
    text: 'Review plan usage and workspace entitlements.',
    actions: [
      { label: 'View plans', path: ROUTES.billing },
    ],
  },
  administration: {
    icon: Users,
    kicker: 'Workspace controls',
    title: 'Administration',
    text: 'Manage members, roles, and audit visibility.',
    actions: [
      { label: 'Invite member', path: ROUTES.administration },
    ],
  },
  settings: {
    icon: Settings2,
    kicker: 'Personal preferences',
    title: 'Settings',
    text: 'Tune your ForgeOS experience and workspace defaults.',
    actions: [
      { label: 'Edit profile', path: ROUTES.settings },
    ],
  },
};

export function ModulePlaceholder({ kind }: { kind: ModuleKind }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterActive, setFilterActive] = useState(false);
  const data = content[kind];
  const Icon = data.icon;

  return (
    <div className="module-layout">
      <div className="module-hero panel">
        <div className="module-icon">
          <Icon size={22} />
        </div>
        <div>
          <div className="eyebrow">{data.kicker}</div>
          <h2>{data.title}</h2>
          <p>{data.text}</p>
          <div className="banner-actions">
            {data.actions.map((action, index) => (
              <button
                type="button"
                className={index === 0 ? 'primary-button' : 'secondary-button'}
                key={action.label}
                onClick={() => navigate(action.path)}
              >
                {index === 0 && <Plus size={15} />}
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="module-columns">
        <section className="panel table-panel">
          <div className="panel-title">
            <div>
              <Icon size={16} />
              <strong>Workspace overview</strong>
            </div>
            <button
              type="button"
              className={`icon-button ${filterActive ? 'text-indigo-400' : ''}`}
              onClick={() => setFilterActive(!filterActive)}
              aria-label="Toggle options"
            >
              <SlidersHorizontal size={16} />
            </button>
          </div>
          <div className="table-toolbar">
            <div className="inline-search">
              <Search size={15} />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${data.title.toLowerCase()}...`}
              />
            </div>
            <button
              type="button"
              className={`secondary-button ${filterActive ? 'border-indigo-500/50 text-indigo-400' : ''}`}
              onClick={() => setFilterActive(!filterActive)}
            >
              <SlidersHorizontal size={14} /> {filterActive ? 'Filters (Active)' : 'Filters'}
            </button>
          </div>
          <div className="table-empty">
            <div className="empty-icon">
              <Icon size={21} />
            </div>
            <h3>Your {data.title.toLowerCase()} will appear here</h3>
            <p>Connect your tools and bring your team’s work into ForgeOS. This preview is ready for your live backend.</p>
            <Link to={ROUTES.documentation} className="quiet-button inline-flex items-center gap-1.5 mt-2">
              Learn how it works <ArrowUpRight size={15} />
            </Link>
          </div>
        </section>
        <aside className="panel side-panel">
          <PanelTitle icon={CircleHelp} title="Getting started" action="Guide" actionTo={ROUTES.documentation} />
          <div className="checklist">
            <div className="check-row done">
              <span>
                <Check size={13} />
              </span>
              <div>
                <strong>Set up your workspace</strong>
                <small>Completed just now</small>
              </div>
            </div>
            <Link to={ROUTES.integrations} className="check-row hover:bg-zinc-800/40 rounded-lg p-2 -mx-2 transition-colors block">
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-300 flex-shrink-0">2</span>
                <div>
                  <strong className="text-zinc-200 block text-xs">Connect your first tool</strong>
                  <small className="text-zinc-400 block text-[11px]">Repositories, Linear, Slack</small>
                </div>
              </div>
            </Link>
            <Link to={ROUTES.administration} className="check-row hover:bg-zinc-800/40 rounded-lg p-2 -mx-2 transition-colors block">
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-300 flex-shrink-0">3</span>
                <div>
                  <strong className="text-zinc-200 block text-xs">Invite your team</strong>
                  <small className="text-zinc-400 block text-[11px]">Collaborate with context</small>
                </div>
              </div>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
