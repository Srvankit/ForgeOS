import {
  Activity,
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
import { Metric } from './components/Metric';

import { useDashboard } from './hooks/useDashboard';

import type { DashboardResponse } from '../../services/api/types';

export function DashboardPage() {
  const { data, isLoading, isError } = useDashboard();

  if (isLoading) {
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
                Loading workspace
              </span>

              <h2>Build with momentum.</h2>

              <p>Loading your engineering workspace...</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (isError || !data) {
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
                <ShieldCheck size={14} />
                Dashboard unavailable
              </span>

              <h2>We couldn't load your workspace.</h2>

              <p>Please try again in a moment.</p>
            </div>
          </div>
        </div>
      </>
    );
  }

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
    value={String(data.metrics.deploymentFrequency.value)}
    suffix="/ wk"
    change={`${data.metrics.deploymentFrequency.changePercent}%`}
    positive={data.metrics.deploymentFrequency.trend === 'positive'}
    icon={Rocket}
  />

  <Metric
    label="Cycle time"
    value={String(data.metrics.cycleTime.value)}
    suffix=" days"
    change={`${data.metrics.cycleTime.changePercent}%`}
    positive={data.metrics.cycleTime.trend === 'positive'}
    icon={Clock3}
  />

  <Metric
    label="Open tasks"
    value={String(data.metrics.openTasks.value)}
    suffix=""
    change={`${data.metrics.openTasks.changePercent}%`}
    positive={data.metrics.openTasks.trend === 'positive'}
    icon={ListChecks}
  />

  <Metric
    label="AI utilization"
    value={String(data.metrics.aiUtilization.value)}
    suffix="%"
    change={`${data.metrics.aiUtilization.changePercent}%`}
    positive={data.metrics.aiUtilization.trend === 'positive'}
    icon={Sparkles}
  />
</div>

      <div className="two-col">
        <ActivityPanel activity={data.recentActivity} />
       <ProjectPanel projects={data.projects} />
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

function formatRelativeTime(timestamp: string) {
  const elapsedMs = Date.now() - new Date(timestamp).getTime();
  const elapsedMinutes = Math.max(0, Math.floor(elapsedMs / 60_000));

  if (elapsedMinutes < 60) {
    return `${Math.max(1, elapsedMinutes)} min ago`;
  }

  const elapsedHours = Math.floor(elapsedMinutes / 60);

  if (elapsedHours < 24) {
    return `${elapsedHours} hr ago`;
  }

  return `${Math.floor(elapsedHours / 24)} d ago`;
}

function ActivityPanel({
  activity,
}: {
  activity: DashboardResponse['recentActivity'];
}) {
  return (
    <section className="panel activity-panel">
      <PanelTitle icon={Activity} title="Recent activity" action="View all" />

      <div className="activity-list">
        {activity.map((item) => (
          <div className="activity-row" key={item.title}>
            <span
                className={`activity-mark ${
                  item.status === 'warning' ? 'amber' : 'green'
                }`}
              >
              <Check size={13} />
            </span>

            <div className="activity-content">
              <strong>{item.title}</strong>

              <span>
                <span className="mono">{item.repository}</span>
                <span className="dot-separator">·</span>
                <GitBranch size={12} />
                {item.branch}
              </span>
            </div>

            <time>{formatRelativeTime(item.occurredAt)}</time>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProjectPanel({
  projects,
}: {
  projects: DashboardResponse['projects'];
}) {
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
              <span className={`health-dot ${project.health === 'attention'
  ? 'amber'
  : project.health === 'critical'
    ? 'red'
    : 'green'}`} />
              {project.health === 'healthy'
  ? 'Healthy'
  : project.health === 'attention'
    ? 'Attention'
    : 'Critical'}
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