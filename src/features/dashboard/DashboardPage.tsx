import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  ArrowUpRight as ExternalLink,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  Clock3,
  Code2,
  FileText,
  FolderGit2,
  GitBranch,
  ListChecks,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  Zap,
  TerminalSquare,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { PageHeader } from '../../components/layout/PageHeader';

import { PanelTitle } from '../../components/ui/PanelTitle';

const activity = [
  {
    title: 'Payment service refactor merged',
    repo: 'forge-payments',
    branch: 'main',
    time: '12 min ago',
    color: 'blue',
  },
  {
    title: 'API latency alert resolved',
    repo: 'edge-gateway',
    branch: 'production',
    time: '38 min ago',
    color: 'green',
  },
  {
    title: 'Design system docs updated',
    repo: 'forge-web',
    branch: 'feat/design-tokens',
    time: '2 hr ago',
    color: 'amber',
  },
  {
    title: 'Database index migration opened',
    repo: 'forge-data',
    branch: 'migration/indexes',
    time: '4 hr ago',
    color: 'slate',
  },
];

const projects = [
  {
    name: 'Forge Web',
    slug: 'forge-web',
    description: 'Customer-facing workspace and docs',
    repos: 4,
    health: 'Healthy',
    tone: 'green',
    progress: 82,
  },
  {
    name: 'Edge Gateway',
    slug: 'edge-gateway',
    description: 'High-throughput API gateway services',
    repos: 3,
    health: 'Healthy',
    tone: 'green',
    progress: 64,
  },
  {
    name: 'Forge Data',
    slug: 'forge-data',
    description: 'Data platform and event processing',
    repos: 7,
    health: 'Attention',
    tone: 'amber',
    progress: 46,
  },
];

export function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Your engineering command center for the Velorix product team."
      />

      <div className="dashboard-grid">
      <div className="welcome-banner panel">
        <div>
          <span className="banner-kicker">
            <Sparkles size={14} />
            Good morning, Maya
          </span>

          <h2>Build with momentum.</h2>

          <p>
            Your engineering workspace is healthy. Here’s what needs your
            attention today.
          </p>

          <div className="banner-actions">
            <Link to="/ai" className="primary-button">
              <Sparkles size={15} />
              Ask Forge AI
            </Link>

            <Link to="/projects" className="quiet-button">
              View projects
              <ExternalLink size={15} />
            </Link>
          </div>
        </div>

        <div className="banner-orbit">
          <div className="orbit-ring orbit-one" />
          <div className="orbit-ring orbit-two" />
          <div className="orbit-core">
            <Zap size={21} />
          </div>
        </div>
      </div>

      <div className="metric-grid">
        <Metric
          label="Deployment frequency"
          value="24.8"
          suffix="/ wk"
          change="18.2%"
          positive
          icon={Rocket}
        />

        <Metric
          label="Cycle time"
          value="3.2"
          suffix=" days"
          change="8.4%"
          positive
          icon={Clock3}
        />

        <Metric
          label="Open tasks"
          value="38"
          suffix=""
          change="4.1%"
          positive={false}
          icon={ListChecks}
        />

        <Metric
          label="AI utilization"
          value="68"
          suffix="%"
          change="12.6%"
          positive
          icon={Sparkles}
        />
      </div>

      <div className="two-col">
        <ActivityPanel />
        <ProjectPanel />
      </div>

            <div className="three-col">
        <HealthPanel />
        <AiSummary />
        <QuickActions />
      </div>
    </div>
  </>
);
}

function Metric({
  label,
  value,
  suffix,
  change,
  positive,
  icon: Icon,
}: {
  label: string;
  value: string;
  suffix: string;
  change: string;
  positive: boolean;
  icon: typeof Rocket;
}) {
  return (
    <div className="metric-card panel">
      <div className="metric-top">
        <span className="metric-icon">
          <Icon size={16} />
        </span>

        <span className={`trend ${positive ? 'positive' : 'negative'}`}>
          {positive ? (
            <ArrowUpRight size={13} />
          ) : (
            <ArrowDownRight size={13} />
          )}
          {change}
        </span>
      </div>

      <div className="metric-value">
        {value}
        <small>{suffix}</small>
      </div>

      <div className="metric-label">{label}</div>

      <div className="sparkline">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        </div>
    </div>
  );
}

function ActivityPanel() {
  return (
    <section className="panel activity-panel">
      <PanelTitle icon={Activity} title="Recent activity" action="View all" />

      <div className="activity-list">
        {activity.map((item) => (
          <div className="activity-row" key={item.title}>
            <span className={`activity-mark ${item.color}`}>
              <Check size={13} />
            </span>

            <div className="activity-content">
              <strong>{item.title}</strong>

              <span>
                <span className="mono">{item.repo}</span>
                <span className="dot-separator">·</span>
                <GitBranch size={12} />
                {item.branch}
              </span>
            </div>

            <time>{item.time}</time>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProjectPanel() {
  return (
    <section className="panel project-panel">
      <PanelTitle
        icon={BriefcaseBusiness}
        title="Projects"
        action="View all"
      />

      <div className="project-list">
        {projects.map((project) => (
          <Link
            to={`/projects/${project.slug}`}
            className="project-row"
            key={project.slug}
          >
            <span className="project-glyph">
              <Code2 size={16} />
            </span>

            <span className="project-info">
              <strong>{project.name}</strong>
              <small>{project.description}</small>
            </span>

            <span className="project-health">
              <span className={`health-dot ${project.tone}`} />
              {project.health}
            </span>

            <ChevronRight size={15} className="muted-icon" />
          </Link>
        ))}
      </div>
    </section>
  );
}

function HealthPanel() {
  return (
    <section className="panel small-panel">
      <PanelTitle
        icon={ShieldCheck}
        title="System health"
        action="Details"
      />

      <div className="health-score">
        <div className="health-number">
          98<span>%</span>
        </div>

        <span className="health-label">
          All systems operational
        </span>
      </div>

      <div className="health-bars">
        <span style={{ width: '98%' }} />
        <span style={{ width: '94%' }} />
        <span style={{ width: '99%' }} />
      </div>

      <div className="health-meta">
        <span>
          <i className="health-dot green" />
          API Gateway
        </span>

        <span>
          <i className="health-dot green" />
          Web app
        </span>

        <span>
          <i className="health-dot green" />
          Workers
        </span>
      </div>
    </section>
  );
}

function AiSummary() {
  return (
    <section className="panel small-panel ai-summary">
      <PanelTitle
        icon={Sparkles}
        title="AI workspace"
        action="Open"
      />

      <div className="ai-usage">
        <div className="usage-ring">
          <span>
            68
            <small>%</small>
          </span>
        </div>

        <div>
          <strong>On track this month</strong>
          <small>6,820 credits used</small>

          <span className="ai-caption">
            <ArrowUpRight size={13} />
            12.6% vs last month
          </span>
        </div>
      </div>

      <div className="model-row">
        <span>
          <span className="model-dot" />
          Forge AI
        </span>

        <span className="mono">8.2k tokens</span>
      </div>
    </section>
  );
}

function QuickActions() {
  const actions = [
    {
      icon: Plus,
      label: 'Create project',
      path: '/projects/new',
    },
    {
      icon: FolderGit2,
      label: 'Connect repository',
      path: '/repositories',
    },
    {
      icon: FileText,
      label: 'New document',
      path: '/documentation',
    },
    {
      icon: TerminalSquare,
      label: 'New API request',
      path: '/api-studio',
    },
  ];

  return (
    <section className="panel small-panel">
      <PanelTitle icon={Zap} title="Quick actions" />

      <div className="quick-actions">
        {actions.map((action) => (
          <Link to={action.path} key={action.label}>
            <span>
              <action.icon size={15} />
            </span>

            {action.label}

            <ArrowUpRight
              size={13}
              className="quick-arrow"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}