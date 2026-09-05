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

const content: Record<ModuleKind, { icon: LucideIcon; kicker: string; title: string; text: string; actions: string[] }> = {
  workspaces: {
    icon: Boxes,
    kicker: 'Workspace management',
    title: 'Workspaces',
    text: 'Organize teams, projects, and engineering context in one shared home.',
    actions: ['Create workspace', 'Invite member'],
  },
  projects: {
    icon: BriefcaseBusiness,
    kicker: 'Engineering portfolio',
    title: 'Projects',
    text: 'Keep delivery, repositories, docs, and AI context connected by project.',
    actions: ['New project', 'Import project'],
  },
  repositories: {
    icon: FolderGit2,
    kicker: 'Source control context',
    title: 'Repositories',
    text: 'Connect your codebase and give every workflow the context it needs.',
    actions: ['Connect repository'],
  },
  documentation: {
    icon: BookOpen,
    kicker: 'Knowledge workspace',
    title: 'Documentation',
    text: 'Turn engineering decisions into a living, searchable knowledge base.',
    actions: ['New document', 'Create space'],
  },
  analytics: {
    icon: Activity,
    kicker: 'Engineering intelligence',
    title: 'Analytics',
    text: 'Understand the flow of work across your engineering organization.',
    actions: ['Explore metrics'],
  },
  tasks: {
    icon: ListChecks,
    kicker: 'Delivery management',
    title: 'Tasks',
    text: 'Prioritize the work that moves your product forward.',
    actions: ['Create task', 'Open board'],
  },
  deployments: {
    icon: Rocket,
    kicker: 'Release operations',
    title: 'Deployments',
    text: 'Track releases across environments with confidence and clarity.',
    actions: ['View environments'],
  },
  monitoring: {
    icon: ShieldCheck,
    kicker: 'Reliability center',
    title: 'Monitoring',
    text: 'See service health, incidents, and signals before customers do.',
    actions: ['Configure service'],
  },
  integrations: {
    icon: Network,
    kicker: 'Connected tools',
    title: 'Integrations',
    text: 'Bring your existing engineering stack into a focused workspace.',
    actions: ['Browse catalog'],
  },
  billing: {
    icon: Box,
    kicker: 'Workspace plan',
    title: 'Billing',
    text: 'Review plan usage and workspace entitlements.',
    actions: ['View plans'],
  },
  administration: {
    icon: Users,
    kicker: 'Workspace controls',
    title: 'Administration',
    text: 'Manage members, roles, and audit visibility.',
    actions: ['Invite member'],
  },
  settings: {
    icon: Settings2,
    kicker: 'Personal preferences',
    title: 'Settings',
    text: 'Tune your ForgeOS experience and workspace defaults.',
    actions: ['Edit profile'],
  },
};

export function ModulePlaceholder({ kind }: { kind: ModuleKind }) {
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
              <button className={index === 0 ? 'primary-button' : 'secondary-button'} key={action}>
                {index === 0 && <Plus size={15} />}
                {action}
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
            <button className="icon-button">
              <SlidersHorizontal size={16} />
            </button>
          </div>
          <div className="table-toolbar">
            <div className="inline-search">
              <Search size={15} />
              <input placeholder={`Search ${data.title.toLowerCase()}...`} />
            </div>
            <button className="secondary-button">
              <SlidersHorizontal size={14} /> Filters
            </button>
          </div>
          <div className="table-empty">
            <div className="empty-icon">
              <Icon size={21} />
            </div>
            <h3>Your {data.title.toLowerCase()} will appear here</h3>
            <p>Connect your tools and bring your team’s work into ForgeOS. This preview is ready for your live backend.</p>
            <button className="quiet-button">
              Learn how it works <ArrowUpRight size={15} />
            </button>
          </div>
        </section>
        <aside className="panel side-panel">
          <PanelTitle icon={CircleHelp} title="Getting started" />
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
            <div className="check-row">
              <span>2</span>
              <div>
                <strong>Connect your first tool</strong>
                <small>Repositories, Linear, Slack</small>
              </div>
            </div>
            <div className="check-row">
              <span>3</span>
              <div>
                <strong>Invite your team</strong>
                <small>Collaborate with context</small>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
