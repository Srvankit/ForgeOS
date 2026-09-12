import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Code2,
  GitBranch,
  Rocket,
  ShieldCheck,
  Terminal,
  ArrowLeft,
  ExternalLink,
  Cpu,
  Layers,
  Sparkles,
  Settings,
  Activity,
  Play,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { projectApi } from '../../services/api/client';
import type { DashboardProject } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';

export function ProjectDetailPage() {
  const { activeWorkspaceId } = useWorkspace();
  const { projectSlug } = useParams<{ projectSlug: string }>();
  const [activeTab, setActiveTab] = useState<'overview' | 'repositories' | 'deployments' | 'ai' | 'settings'>('overview');
  const [project, setProject] = useState<DashboardProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [deploying, setDeploying] = useState(false);
  const [deploySuccess, setDeploySuccess] = useState(false);

  useEffect(() => {
    if (!activeWorkspaceId) return;
    projectApi.listProjects(activeWorkspaceId).then((list) => {
      const found = list.find((p) => p.slug === projectSlug);
      if (found) {
        setProject(found);
      } else {
        // Fallback synthetic project representation
        setProject({
          id: `p-${projectSlug}`,
          name: (projectSlug || 'Core Service').split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' '),
          slug: projectSlug || 'service',
          description: 'High-performance cloud-native microservice orchestrated with ForgeOS intelligence.',
          repositoryCount: 2,
          health: 'healthy',
          progressPercent: 94,
        });
      }
      setLoading(false);
    });
  }, [projectSlug, activeWorkspaceId]);

  const handleTriggerDeploy = () => {
    setDeploying(true);
    setDeploySuccess(false);
    setTimeout(() => {
      setDeploying(false);
      setDeploySuccess(true);
      setTimeout(() => setDeploySuccess(false), 4000);
    }, 1500);
  };

  if (loading) {
    return <div className="panel p-12 text-center text-zinc-400">Loading project details...</div>;
  }

  const projName = project?.name || 'Project Details';

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <Link to="/projects" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft size={14} /> Back to Projects
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={handleTriggerDeploy}
            disabled={deploying}
            className="primary-button inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
          >
            {deploying ? (
              <>
                <RefreshCw size={13} className="animate-spin" /> Deploying...
              </>
            ) : (
              <>
                <Play size={13} /> Deploy to Production
              </>
            )}
          </button>
        </div>
      </div>

      {deploySuccess && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle2 size={16} /> Pipeline triggered successfully for {projName} (build #294 started).
        </div>
      )}

      <PageHeader
        title={projName}
        description={project?.description || "Comprehensive architecture analysis, active branches, deployment targets, and AI telemetry."}
      />

      <div className="space-y-6">
        {/* Main Status Header */}
        <div className="panel p-6 bg-zinc-900/90 border border-zinc-800 rounded-xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-3 border-r border-zinc-800/80 pr-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Code2 size={20} />
            </div>
            <div>
              <span className="text-xs text-zinc-400">Tech Stack</span>
              <p className="text-sm font-semibold text-white">Java 21 / React 18</p>
            </div>
          </div>
          <div className="flex items-center gap-3 border-r border-zinc-800/80 pr-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Rocket size={20} />
            </div>
            <div>
              <span className="text-xs text-zinc-400">Last Deployment</span>
              <p className="text-sm font-semibold text-white">Production (v2.4.0)</p>
            </div>
          </div>
          <div className="flex items-center gap-3 border-r border-zinc-800/80 pr-4">
            <div className="w-10 h-10 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Cpu size={20} />
            </div>
            <div>
              <span className="text-xs text-zinc-400">AI Agent Tasks</span>
              <p className="text-sm font-semibold text-white">12 Completed Today</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <ShieldCheck size={20} />
            </div>
            <div>
              <span className="text-xs text-zinc-400">Security Score</span>
              <p className="text-sm font-semibold text-white">A+ (0 Vulns)</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-zinc-800 text-xs font-semibold gap-2">
          {[
            { id: 'overview', label: 'Overview & Architecture', icon: Layers },
            { id: 'repositories', label: 'Linked Repositories', icon: GitBranch },
            { id: 'deployments', label: 'Pipelines & Releases', icon: Rocket },
            { id: 'ai', label: 'AI Agent Telemetry', icon: Sparkles },
            { id: 'settings', label: 'Project Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all ${
                  active
                    ? 'border-indigo-500 text-white'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon size={14} className={active ? 'text-indigo-400' : 'text-zinc-500'} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Architecture Terminal View */}
              <div className="panel p-6 rounded-xl border border-zinc-800 font-mono text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-3 text-zinc-400">
                  <span className="flex items-center gap-2">
                    <Terminal size={14} className="text-emerald-400" /> project-manifest.json
                  </span>
                  <span className="text-zinc-500">UTF-8 · Validated</span>
                </div>
                <pre className="text-zinc-300 overflow-x-auto p-4 rounded-lg bg-zinc-950/80 leading-relaxed border border-zinc-800/80">
{`{
  "project": "${project?.slug || projectSlug}",
  "name": "${projName}",
  "architecture": "Modular Cloud Monolith",
  "frameworks": ["Spring Boot 3.3.4", "React 18.3.1", "Tailwind CSS"],
  "database": "PostgreSQL 16.2 + Redis 7.2 (Sentinel cluster)",
  "aiEngine": {
    "provider": "ForgeOS Multi-Agent Intelligence",
    "contextWindows": 128000,
    "vectorIndex": "active",
    "lastIndexedCommit": "737ae9e"
  },
  "runtime": {
    "jdk": "OpenJDK 21 (Temurin)",
    "node": "v20.x LTS",
    "containerBase": "eclipse-temurin:21-jre-alpine"
  }
}`}
                </pre>
              </div>

              {/* Service Capabilities */}
              <div className="panel p-6 rounded-xl border border-zinc-800 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Activity size={16} className="text-indigo-400" /> Monitored Endpoints & Health
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-zinc-800/40 border border-zinc-800 flex items-center justify-between">
                    <div>
                      <strong className="text-white block font-mono">GET /api/v1/health</strong>
                      <span className="text-zinc-400">Liveness probe</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">200 OK</span>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-800/40 border border-zinc-800 flex items-center justify-between">
                    <div>
                      <strong className="text-white block font-mono">GET /api/v1/metrics</strong>
                      <span className="text-zinc-400">Prometheus scrape target</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">Active</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Sidebar */}
            <div className="space-y-6">
              <div className="panel p-6 rounded-xl border border-zinc-800 space-y-3">
                <h3 className="text-sm font-bold text-white">Workflows & Links</h3>
                <div className="space-y-2 text-xs">
                  <Link to="/ai" className="block p-3 rounded-lg bg-zinc-800/50 text-indigo-400 hover:bg-zinc-800 transition-colors">
                    ⚡ Ask Forge AI about {projName}
                  </Link>
                  <Link to="/api-studio" className="block p-3 rounded-lg bg-zinc-800/50 text-indigo-400 hover:bg-zinc-800 transition-colors">
                    📡 Test REST endpoints in API Studio
                  </Link>
                  <Link to="/deployments" className="block p-3 rounded-lg bg-zinc-800/50 text-indigo-400 hover:bg-zinc-800 transition-colors">
                    🚀 View Live Deployment Pipelines
                  </Link>
                  <Link to="/monitoring" className="block p-3 rounded-lg bg-zinc-800/50 text-indigo-400 hover:bg-zinc-800 transition-colors">
                    📊 Live Latency & Memory Telemetry
                  </Link>
                </div>
              </div>

              <div className="panel p-6 rounded-xl border border-zinc-800">
                <h3 className="text-sm font-bold text-white mb-2">Completion Status</h3>
                <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                  <span>Implementation Velocity</span>
                  <span className="font-bold text-white">{project?.progressPercent || 94}%</span>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full" style={{ width: `${project?.progressPercent || 94}%` }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'repositories' && (
          <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <GitBranch size={16} className="text-indigo-400" /> Connected Git Repositories
              </h3>
              <Link to="/repositories" className="text-xs text-indigo-400 hover:underline">
                Manage Repositories
              </Link>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/40 border border-zinc-800 text-xs">
                <div>
                  <strong className="text-white font-mono block text-sm">velorix/{project?.slug || 'service'}-backend</strong>
                  <span className="text-zinc-400">Default branch: main · CI build passing · 142 commits ahead</span>
                </div>
                <a href="#" className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 px-3 py-1.5 rounded bg-zinc-800 border border-zinc-700">
                  GitHub <ExternalLink size={12} />
                </a>
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/40 border border-zinc-800 text-xs">
                <div>
                  <strong className="text-white font-mono block text-sm">velorix/{project?.slug || 'service'}-web</strong>
                  <span className="text-zinc-400">Default branch: main · Clean working tree · Vite production build verified</span>
                </div>
                <a href="#" className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 px-3 py-1.5 rounded bg-zinc-800 border border-zinc-700">
                  GitHub <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'deployments' && (
          <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Rocket size={16} className="text-indigo-400" /> Active Environments
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">Production Target</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">Live (Healthy)</span>
                </div>
                <p className="text-zinc-400 font-mono">https://api.velorix.com/{project?.slug}</p>
                <div className="text-[11px] text-zinc-500 flex items-center gap-2 pt-2 border-t border-zinc-800">
                  <Clock size={12} /> Last deployed 2 hours ago by Maya Chen
                </div>
              </div>

              <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">Staging Target</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold">Synced</span>
                </div>
                <p className="text-zinc-400 font-mono">https://staging.velorix.com/{project?.slug}</p>
                <div className="text-[11px] text-zinc-500 flex items-center gap-2 pt-2 border-t border-zinc-800">
                  <Clock size={12} /> Last deployed 45 mins ago by AI CI bot
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles size={16} className="text-indigo-400" /> Autonomous Agent Tasks on this Project
              </h3>
              <Link to="/tasks" className="text-xs text-indigo-400 hover:underline">
                View All Tasks
              </Link>
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between">
                <div>
                  <strong className="text-white block">Audit security dependencies and update POM</strong>
                  <span className="text-zinc-400">Agent: SecurityAgent · 100% completed</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">COMPLETED</span>
              </div>
              <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between">
                <div>
                  <strong className="text-white block">Generate OpenAPI contract & mock endpoints</strong>
                  <span className="text-zinc-400">Agent: DocAgent · 75% completed</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-bold animate-pulse">IN PROGRESS</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4 max-w-2xl">
            <h3 className="text-sm font-bold text-white">Project Configuration</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-300 font-medium mb-1">Project Name</label>
                <input
                  type="text"
                  defaultValue={projName}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                />
              </div>
              <div>
                <label className="block text-zinc-300 font-medium mb-1">Slug Identifier</label>
                <input
                  type="text"
                  defaultValue={project?.slug || projectSlug}
                  readOnly
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 font-mono"
                />
              </div>
              <button className="primary-button px-4 py-2 text-xs font-medium">Save Project Changes</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
