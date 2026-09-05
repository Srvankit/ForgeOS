import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { BrowserRouter, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, AlertCircle, ArrowDownRight, ArrowUpRight, Bell, BookOpen, Box, Boxes, BriefcaseBusiness,
  Check, ChevronDown, ChevronRight, CircleHelp, Clock3, Code2, Command, Compass, Copy, Database,
  FileCode2, FileText, FolderGit2, GitBranch, Globe2, Hash, Inbox, LayoutDashboard, LifeBuoy,
  ListChecks, Menu, MessageSquare, MoreHorizontal, Network, PanelLeftClose, PanelLeftOpen, Plus,
  Rocket, Search, Settings2, ShieldCheck, SlidersHorizontal, Sparkles, TerminalSquare, Users, X,
  Zap
} from 'lucide-react';

const navGroups = [
  { label: 'Overview', items: [{ label: 'Dashboard', icon: LayoutDashboard, path: '/' }] },
  {
    label: 'Build', items: [
      { label: 'Workspaces', icon: Boxes, path: '/workspaces' },
      { label: 'Projects', icon: BriefcaseBusiness, path: '/projects' },
      { label: 'Repositories', icon: FolderGit2, path: '/repositories' },
      { label: 'AI Workspace', icon: Sparkles, path: '/ai' },
      { label: 'Documentation', icon: BookOpen, path: '/documentation' },
      { label: 'API Studio', icon: TerminalSquare, path: '/api-studio' },
    ]
  },
  {
    label: 'Operate', items: [
      { label: 'Analytics', icon: Activity, path: '/analytics' },
      { label: 'Tasks', icon: ListChecks, path: '/tasks' },
      { label: 'Deployments', icon: Rocket, path: '/deployments' },
      { label: 'Monitoring', icon: ShieldCheck, path: '/monitoring' },
    ]
  },
  {
    label: 'Manage', items: [
      { label: 'Integrations', icon: Network, path: '/integrations' },
      { label: 'Billing', icon: Box, path: '/billing' },
      { label: 'Administration', icon: Users, path: '/administration' },
      { label: 'Settings', icon: Settings2, path: '/settings' },
    ]
  },
];

const activity = [
  { title: 'Payment service refactor merged', repo: 'forge-payments', branch: 'main', time: '12 min ago', color: 'blue' },
  { title: 'API latency alert resolved', repo: 'edge-gateway', branch: 'production', time: '38 min ago', color: 'green' },
  { title: 'Design system docs updated', repo: 'forge-web', branch: 'feat/design-tokens', time: '2 hr ago', color: 'amber' },
  { title: 'Database index migration opened', repo: 'forge-data', branch: 'migration/indexes', time: '4 hr ago', color: 'slate' },
];

const projects = [
  { name: 'Forge Web', slug: 'forge-web', description: 'Customer-facing workspace and docs', repos: 4, health: 'Healthy', tone: 'green', progress: 82 },
  { name: 'Edge Gateway', slug: 'edge-gateway', description: 'High-throughput API gateway services', repos: 3, health: 'Healthy', tone: 'green', progress: 64 },
  { name: 'Forge Data', slug: 'forge-data', description: 'Data platform and event processing', repos: 7, health: 'Attention', tone: 'amber', progress: 46 },
];

function App() {
  return <BrowserRouter><ForgeOS /></BrowserRouter>;
}

function ForgeOS() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setCommandOpen(true); }
      if (event.key === 'Escape') { setCommandOpen(false); setNoticeOpen(false); setWorkspaceOpen(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const page = getPage(location.pathname);
  const pageTitle = page.title;
  const pageDescription = page.description;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>
        <div className="brand-row">
          <Link to="/" className="brand" aria-label="ForgeOS dashboard" onClick={() => setMobileOpen(false)}>
            <img src="/FORGE_OS_FINAL_LOGO.png" alt="ForgeOS" className="brand-logo" />
            <span className="brand-copy"><strong>Forge</strong><span>OS</span><small>Forge better software.</small></span>
          </Link>
          <button className="icon-button sidebar-close-mobile" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <div className="workspace-wrap">
          <button className="workspace-switcher" onClick={() => setWorkspaceOpen((open) => !open)} aria-expanded={workspaceOpen}>
            <span className="workspace-mark">V</span>
            <span className="workspace-details"><strong>Velorix</strong><small>Product Engineering</small></span>
            <ChevronDown size={15} className="muted-icon" />
          </button>
          {workspaceOpen && <div className="popover workspace-popover"><div className="popover-label">Your workspaces</div><button className="workspace-option"><span className="workspace-mark purple">A</span><span><strong>Atlas Labs</strong><small>Engineering</small></span><Check size={15} className="check" /></button><button className="workspace-option"><span className="workspace-mark orange">N</span><span><strong>Northstar</strong><small>Product</small></span></button><div className="popover-divider" /><button className="popover-action"><Plus size={15} /> Create workspace</button></div>}
        </div>
        <div className="sidebar-scroll">
          {navGroups.map((group) => <div className="nav-group" key={group.label}><div className="nav-group-label">{group.label}</div>{group.items.map((item) => <NavItem key={item.path} {...item} collapsed={collapsed} active={location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))} onClick={() => setMobileOpen(false)} />)}</div>)}
        </div>
        <div className="sidebar-footer">
          <div className="usage-card"><div className="usage-heading"><span>AI credits</span><span>68%</span></div><div className="progress"><span style={{ width: '68%' }} /></div><small>6,820 of 10,000 credits used</small></div>
          <button className="user-button"><span className="avatar">MC</span><span className="user-copy"><strong>Maya Chen</strong><small>Admin</small></span><MoreHorizontal size={16} className="muted-icon" /></button>
        </div>
      </aside>
      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={19} /></button><button className="collapse-button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</button><div className="breadcrumb"><span>Velorix</span><ChevronRight size={14} /><span>Product Engineering</span><ChevronRight size={14} /><strong>{pageTitle}</strong></div></div>
          <div className="topbar-actions"><button className="search-trigger" onClick={() => setCommandOpen(true)}><Search size={16} /><span>Search anything</span><kbd>⌘ K</kbd></button><button className="icon-button ai-button" onClick={() => navigate('/ai')} aria-label="Open AI workspace"><Sparkles size={17} /></button><div className="notification-wrap"><button className="icon-button" onClick={() => setNoticeOpen((open) => !open)} aria-label="Notifications"><Bell size={17} /><span className="notification-dot" /></button>{noticeOpen && <div className="popover notification-popover"><div className="popover-header"><strong>Notifications</strong><button className="text-button">Mark all read</button></div><div className="notification"><span className="notification-icon blue"><Rocket size={14} /></span><span><strong>Deployment completed</strong><small>forge-web · production · 8m ago</small></span></div><div className="notification"><span className="notification-icon amber"><AlertCircle size={14} /></span><span><strong>Build attention needed</strong><small>forge-data · 42m ago</small></span></div></div>}</div><button className="top-avatar" aria-label="Open account menu">MC</button></div>
        </header>
        <div className="content-wrap"><div className="page-heading"><div><div className="eyebrow"><span className="status-dot live" /> Workspace overview</div><h1>{pageTitle}</h1><p>{pageDescription}</p></div><div className="heading-actions"><button className="secondary-button"><Clock3 size={15} /> Last 30 days <ChevronDown size={14} /></button><button className="primary-button" onClick={() => navigate('/projects/new')}><Plus size={16} /> New project</button></div></div>{page.render()}</div>
      </main>
      {commandOpen && <CommandPalette close={() => setCommandOpen(false)} navigate={(path) => { setCommandOpen(false); navigate(path); }} />}
    </div>
  );
}

type NavItemProps = { label: string; icon: typeof LayoutDashboard; path: string; collapsed: boolean; active: boolean; onClick: () => void };
function NavItem({ label, icon: Icon, path, collapsed, active, onClick }: NavItemProps) { return <Link to={path} onClick={onClick} className={`nav-item ${active ? 'active' : ''}`} title={collapsed ? label : undefined}><Icon size={18} /><span>{label}</span>{label === 'AI Workspace' && !collapsed && <span className="nav-badge">New</span>}</Link>; }

function CommandPalette({ close, navigate }: { close: () => void; navigate: (path: string) => void }) {
  const commands = [...navGroups.flatMap((group) => group.items), { label: 'Create new project', icon: Plus, path: '/projects/new' }];
  const [query, setQuery] = useState('');
  const matches = commands.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()));
  return <div className="modal-layer" onMouseDown={(event) => event.target === event.currentTarget && close()}><div className="command-palette" role="dialog" aria-modal="true" aria-label="Command palette"><div className="command-input"><Search size={19} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ForgeOS..." /><kbd>ESC</kbd></div><div className="command-section-label">Navigate to</div><div className="command-results">{matches.map((item, index) => <button key={item.path} className={`command-item ${index === 0 ? 'selected' : ''}`} onClick={() => navigate(item.path)}><item.icon size={17} /><span>{item.label}</span><ChevronRight size={15} className="command-arrow" /></button>)}{matches.length === 0 && <div className="empty-search"><Search size={22} /><span>No commands found</span></div>}</div><div className="command-footer"><span><kbd>↑</kbd><kbd>↓</kbd> to navigate</span><span><kbd>↵</kbd> to open</span><span><kbd>esc</kbd> to close</span></div></div></div>;
}

function Dashboard() {
  return <div className="dashboard-grid"><div className="welcome-banner panel"><div><span className="banner-kicker"><Sparkles size={14} /> Good morning, Maya</span><h2>Build with momentum.</h2><p>Your engineering workspace is healthy. Here’s what needs your attention today.</p><div className="banner-actions"><Link to="/ai" className="primary-button"><Sparkles size={15} /> Ask Forge AI</Link><Link to="/projects" className="quiet-button">View projects <ArrowUpRight size={15} /></Link></div></div><div className="banner-orbit"><div className="orbit-ring orbit-one" /><div className="orbit-ring orbit-two" /><div className="orbit-core"><Zap size={21} /></div></div></div><div className="metric-grid"><Metric label="Deployment frequency" value="24.8" suffix="/ wk" change="18.2%" positive icon={Rocket} /><Metric label="Cycle time" value="3.2" suffix=" days" change="8.4%" positive icon={Clock3} /><Metric label="Open tasks" value="38" suffix="" change="4.1%" positive={false} icon={ListChecks} /><Metric label="AI utilization" value="68" suffix="%" change="12.6%" positive icon={Sparkles} /></div><div className="two-col"><ActivityPanel /><ProjectPanel /></div><div className="three-col"><HealthPanel /><AiSummary /><QuickActions /></div></div>;
}
function Metric({ label, value, suffix, change, positive, icon: Icon }: { label: string; value: string; suffix: string; change: string; positive: boolean; icon: typeof Rocket }) { return <div className="metric-card panel"><div className="metric-top"><span className="metric-icon"><Icon size={16} /></span><span className={`trend ${positive ? 'positive' : 'negative'}`}>{positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{change}</span></div><div className="metric-value">{value}<small>{suffix}</small></div><div className="metric-label">{label}</div><div className="sparkline"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></div>; }
function PanelTitle({ icon: Icon, title, action }: { icon: typeof Activity; title: string; action?: string }) { return <div className="panel-title"><div><Icon size={16} /><strong>{title}</strong></div>{action && <button className="text-button">{action} <ArrowUpRight size={14} /></button>}</div>; }
function ActivityPanel() { return <section className="panel activity-panel"><PanelTitle icon={Activity} title="Recent activity" action="View all" /><div className="activity-list">{activity.map((item) => <div className="activity-row" key={item.title}><span className={`activity-mark ${item.color}`}><Check size={13} /></span><div className="activity-content"><strong>{item.title}</strong><span><span className="mono">{item.repo}</span><span className="dot-separator">·</span><GitBranch size={12} /> {item.branch}</span></div><time>{item.time}</time></div>)}</div></section>; }
function ProjectPanel() { return <section className="panel project-panel"><PanelTitle icon={BriefcaseBusiness} title="Projects" action="View all" /><div className="project-list">{projects.map((project) => <Link to={`/projects/${project.slug}`} className="project-row" key={project.slug}><span className="project-glyph"><Code2 size={16} /></span><span className="project-info"><strong>{project.name}</strong><small>{project.description}</small></span><span className="project-health"><span className={`health-dot ${project.tone}`} />{project.health}</span><ChevronRight size={15} className="muted-icon" /></Link>)}</div></section>; }
function HealthPanel() { return <section className="panel small-panel"><PanelTitle icon={ShieldCheck} title="System health" action="Details" /><div className="health-score"><div className="health-number">98<span>%</span></div><span className="health-label">All systems operational</span></div><div className="health-bars"><span style={{ width: '98%' }} /><span style={{ width: '94%' }} /><span style={{ width: '99%' }} /></div><div className="health-meta"><span><i className="health-dot green" /> API Gateway</span><span><i className="health-dot green" /> Web app</span><span><i className="health-dot green" /> Workers</span></div></section>; }
function AiSummary() { return <section className="panel small-panel ai-summary"><PanelTitle icon={Sparkles} title="AI workspace" action="Open" /><div className="ai-usage"><div className="usage-ring"><span>68<small>%</small></span></div><div><strong>On track this month</strong><small>6,820 credits used</small><span className="ai-caption"><ArrowUpRight size={13} /> 12.6% vs last month</span></div></div><div className="model-row"><span><span className="model-dot" /> Forge AI</span><span className="mono">8.2k tokens</span></div></section>; }
function QuickActions() { const actions = [{ icon: Plus, label: 'Create project', path: '/projects/new' }, { icon: FolderGit2, label: 'Connect repository', path: '/repositories' }, { icon: FileText, label: 'New document', path: '/documentation' }, { icon: TerminalSquare, label: 'New API request', path: '/api-studio' }]; return <section className="panel small-panel"><PanelTitle icon={Zap} title="Quick actions" /> <div className="quick-actions">{actions.map((action) => <Link to={action.path} key={action.label}><span><action.icon size={15} /></span>{action.label}<ArrowUpRight size={13} className="quick-arrow" /></Link>)}</div></section>; }

function ModulePage({ kind }: { kind: string }) {
  const content: Record<string, { icon: typeof Activity; kicker: string; title: string; text: string; actions: string[] }> = {
    workspaces: { icon: Boxes, kicker: 'Workspace management', title: 'Workspaces', text: 'Organize teams, projects, and engineering context in one shared home.', actions: ['Create workspace', 'Invite member'] },
    projects: { icon: BriefcaseBusiness, kicker: 'Engineering portfolio', title: 'Projects', text: 'Keep delivery, repositories, docs, and AI context connected by project.', actions: ['New project', 'Import project'] },
    repositories: { icon: FolderGit2, kicker: 'Source control context', title: 'Repositories', text: 'Connect your codebase and give every workflow the context it needs.', actions: ['Connect repository'] },
    documentation: { icon: BookOpen, kicker: 'Knowledge workspace', title: 'Documentation', text: 'Turn engineering decisions into a living, searchable knowledge base.', actions: ['New document', 'Create space'] },
    analytics: { icon: Activity, kicker: 'Engineering intelligence', title: 'Analytics', text: 'Understand the flow of work across your engineering organization.', actions: ['Explore metrics'] },
    tasks: { icon: ListChecks, kicker: 'Delivery management', title: 'Tasks', text: 'Prioritize the work that moves your product forward.', actions: ['Create task', 'Open board'] },
    deployments: { icon: Rocket, kicker: 'Release operations', title: 'Deployments', text: 'Track releases across environments with confidence and clarity.', actions: ['View environments'] },
    monitoring: { icon: ShieldCheck, kicker: 'Reliability center', title: 'Monitoring', text: 'See service health, incidents, and signals before customers do.', actions: ['Configure service'] },
    integrations: { icon: Network, kicker: 'Connected tools', title: 'Integrations', text: 'Bring your existing engineering stack into a focused workspace.', actions: ['Browse catalog'] },
    billing: { icon: Box, kicker: 'Workspace plan', title: 'Billing', text: 'Review plan usage and workspace entitlements.', actions: ['View plans'] },
    administration: { icon: Users, kicker: 'Workspace controls', title: 'Administration', text: 'Manage members, roles, and audit visibility.', actions: ['Invite member'] },
    settings: { icon: Settings2, kicker: 'Personal preferences', title: 'Settings', text: 'Tune your ForgeOS experience and workspace defaults.', actions: ['Edit profile'] },
  };
  const data = content[kind] ?? content.projects;
  const Icon = data.icon;
  return <div className="module-layout"><div className="module-hero panel"><div className="module-icon"><Icon size={22} /></div><div><div className="eyebrow">{data.kicker}</div><h2>{data.title}</h2><p>{data.text}</p><div className="banner-actions">{data.actions.map((action, index) => <button className={index === 0 ? 'primary-button' : 'secondary-button'} key={action}>{index === 0 && <Plus size={15} />}{action}</button>)}</div></div></div><div className="module-columns"><section className="panel table-panel"><div className="panel-title"><div><Icon size={16} /><strong>Workspace overview</strong></div><button className="icon-button"><SlidersHorizontal size={16} /></button></div><div className="table-toolbar"><div className="inline-search"><Search size={15} /><input placeholder={`Search ${data.title.toLowerCase()}...`} /></div><button className="secondary-button"><SlidersHorizontal size={14} /> Filters</button></div><div className="table-empty"><div className="empty-icon"><Icon size={21} /></div><h3>Your {data.title.toLowerCase()} will appear here</h3><p>Connect your tools and bring your team’s work into ForgeOS. This preview is ready for your live backend.</p><button className="quiet-button">Learn how it works <ArrowUpRight size={15} /></button></div></section><aside className="panel side-panel"><PanelTitle icon={CircleHelp} title="Getting started" /><div className="checklist"><div className="check-row done"><span><Check size={13} /></span><div><strong>Set up your workspace</strong><small>Completed just now</small></div></div><div className="check-row"><span>2</span><div><strong>Connect your first tool</strong><small>Repositories, Linear, Slack</small></div></div><div className="check-row"><span>3</span><div><strong>Invite your team</strong><small>Collaborate with context</small></div></div></div></aside></div></div>;
}

function AiWorkspace() { const [sent, setSent] = useState(false); return <div className="ai-page"><div className="ai-sidebar panel"><div className="ai-sidebar-head"><div><div className="eyebrow"><Sparkles size={13} /> Intelligence layer</div><h2>AI Workspace</h2></div><button className="icon-button"><SlidersHorizontal size={15} /></button></div><button className="primary-button full-button" onClick={() => setSent(false)}><Plus size={15} /> New conversation</button><div className="conversation-label">Today</div>{['Improve checkout error handling', 'Review API gateway changes', 'Plan Q3 platform migration'].map((name, i) => <button className={`conversation ${i === 0 ? 'selected' : ''}`} key={name}><MessageSquare size={15} /><span>{name}<small>{i === 0 ? 'Just now' : `${i + 1}d ago`}</small></span></button>)}</div><div className="conversation-main panel"><div className="conversation-top"><div><span className="context-badge"><span className="status-dot live" /> Forge AI · Development preview</span><h2>Improve checkout error handling</h2></div><div className="conversation-actions"><button className="secondary-button"><Copy size={14} /> Share</button><button className="icon-button"><MoreHorizontal size={17} /></button></div></div><div className="context-row"><span><BriefcaseBusiness size={13} /> Forge Web</span><span><FolderGit2 size={13} /> forge-payments</span><span><GitBranch size={13} /> main</span><button className="context-add"><Plus size={13} /> Add context</button></div><div className="message-scroll"><div className="message user-message"><span className="avatar small-avatar">MC</span><div><span className="message-label">You</span><p>Can you trace the recent checkout errors and suggest a safer retry flow?</p></div></div><div className="message ai-message"><span className="ai-avatar"><Sparkles size={15} /></span><div><span className="message-label">Forge AI <span className="model-pill">Reasoning</span></span><p>I found a pattern across the checkout service logs and recent commits. The retry loop is currently treating payment-provider timeouts the same as validation failures.</p><div className="insight-card"><div className="insight-head"><AlertCircle size={15} /><strong>Suggested approach</strong><span className="insight-tag">3 findings</span></div><div className="insight-item"><span>01</span><div><strong>Separate failure classes</strong><small>Retry transient provider timeouts, but surface validation errors immediately.</small></div></div><div className="insight-item"><span>02</span><div><strong>Use bounded exponential backoff</strong><small>Cap attempts at 3 and preserve the idempotency key per checkout.</small></div></div><div className="insight-item"><span>03</span><div><strong>Improve customer feedback</strong><small>Show a recovery state without losing cart and payment context.</small></div></div></div>{sent && <div className="ai-followup"><Check size={14} /> Follow-up queued in this preview</div>}</div></div></div><div className="composer"><div className="composer-input"><textarea placeholder="Ask Forge AI about your codebase..." rows={2} /><div className="composer-bottom"><div><button className="composer-tool"><Plus size={15} /></button><span className="composer-context">3 contexts</span></div><button className="send-button" onClick={() => setSent(true)} aria-label="Send message"><ArrowUpRight size={17} /></button></div></div><div className="composer-note"><span><ShieldCheck size={12} /> AI output should be reviewed before use</span><span className="mono">8.2k / 32k tokens</span></div></div></div></div>; }

function ApiStudio() { const [method, setMethod] = useState('GET'); return <div className="api-page"><div className="api-collections panel"><div className="panel-title"><div><Database size={16} /><strong>Collections</strong></div><button className="icon-button"><Plus size={16} /></button></div><div className="api-search inline-search"><Search size={14} /><input placeholder="Find request" /></div><div className="collection-section"><div className="collection-heading"><ChevronDown size={14} /><FolderGit2 size={15} /> Forge APIs <MoreHorizontal size={14} /></div>{['List projects', 'Get project health', 'Create deployment'].map((request) => <button className={`request-item ${request === 'List projects' ? 'selected' : ''}`} key={request}><span className={`method-dot ${request.includes('Create') ? 'post' : 'get'}`} />{request}</button>)}</div><button className="new-collection"><Plus size={14} /> New collection</button></div><div className="api-editor panel"><div className="api-top"><div><span className="eyebrow"><TerminalSquare size={13} /> Request editor</span><h2>List projects</h2></div><span className="dev-badge"><span className="status-dot" /> Mock response</span></div><div className="request-bar"><select value={method} onChange={(event) => setMethod(event.target.value)} aria-label="HTTP method"><option>GET</option><option>POST</option><option>PATCH</option></select><input value="https://api.forgeos.dev/api/v1/projects" readOnly aria-label="Request URL" /><button className="primary-button">Send <ArrowUpRight size={15} /></button></div><div className="editor-tabs"><button className="active">Params <span>2</span></button><button>Headers <span>4</span></button><button>Authorization</button><button>Body</button><button>Scripts</button></div><div className="params-table"><div className="param-row param-head"><span>Enabled</span><span>Key</span><span>Value</span><span>Description</span></div><div className="param-row"><span><input type="checkbox" defaultChecked /></span><span className="mono">workspace</span><span className="mono">velorix-prod</span><span>Workspace slug</span></div><div className="param-row"><span><input type="checkbox" defaultChecked /></span><span className="mono">status</span><span className="mono">active</span><span>Filter by status</span></div></div><div className="response-header"><strong>Response</strong><span className="response-status"><span className="status-dot live" /> 200 OK <span>142 ms</span></span></div><pre className="code-block"><span className="code-muted">{'{'}</span>{'\n'}  <span className="code-key">"data"</span>: [ {'\n'}    {'{'}{'\n'}      <span className="code-key">"name"</span>: <span className="code-string">"Forge Web"</span>,{'\n'}      <span className="code-key">"status"</span>: <span className="code-string">"healthy"</span>,{'\n'}      <span className="code-key">"repositories"</span>: <span className="code-number">4</span>{'\n'}    {'}'}{'\n'}  ]{'\n'}<span className="code-muted">{'}'}</span></pre></div></div>; }

function AuthPage() { return <div className="auth-page"><div className="auth-brand"><img src="/FORGE_OS_FINAL_LOGO.png" alt="ForgeOS" /><p>Forge better software.</p></div><div className="auth-card panel"><div className="eyebrow">Welcome back</div><h1>Sign in to ForgeOS</h1><p>Continue to your engineering workspace.</p><button className="oauth-button"><Globe2 size={16} /> Continue with Google</button><button className="oauth-button"><GitBranch size={16} /> Continue with GitHub</button><div className="or-divider"><span>or continue with email</span></div><label>Email address<input type="email" placeholder="you@company.com" /></label><label>Password<div className="password-wrap"><input type="password" placeholder="Enter your password" /><button className="icon-button"><LifeBuoy size={15} /></button></div></label><button className="primary-button full-button">Sign in <ArrowUpRight size={15} /></button><div className="auth-footer"><span>Don't have an account?</span><button className="text-button">Create one</button></div></div><small className="auth-disclaimer">ForgeOS preview · Authentication connects to your organization’s identity provider in production.</small></div>; }

function getPage(path: string): { title: string; description: string; render: () => ReactNode } { if (path === '/sign-in') return { title: 'Sign in', description: '', render: () => <AuthPage /> }; if (path === '/' || path === '/dashboard') return { title: 'Dashboard', description: 'Your engineering command center for the Velorix product team.', render: () => <Dashboard /> }; if (path === '/ai') return { title: 'AI Workspace', description: 'Work with your codebase, context, and team knowledge in one place.', render: () => <AiWorkspace /> }; if (path === '/api-studio') return { title: 'API Studio', description: 'Design, explore, and document the APIs that power your product.', render: () => <ApiStudio /> }; const key = path.split('/')[1]; const titles: Record<string, string> = { workspaces: 'Workspaces', projects: 'Projects', repositories: 'Repositories', documentation: 'Documentation', analytics: 'Analytics', tasks: 'Tasks', deployments: 'Deployments', monitoring: 'Monitoring', integrations: 'Integrations', billing: 'Billing', administration: 'Administration', settings: 'Settings' }; return { title: titles[key] ?? 'Dashboard', description: 'A focused foundation for the next layer of your engineering workflow.', render: () => <ModulePage kind={key} /> }; }

export default App;
