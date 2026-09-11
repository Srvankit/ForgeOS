import { useParams, Link } from 'react-router-dom';
import { Code2, GitBranch, Rocket, ShieldCheck, Terminal, ArrowLeft, ExternalLink, Cpu } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';

export function ProjectDetailPage() {
  const { projectSlug } = useParams<{ projectSlug: string }>();

  return (
    <>
      <div className="mb-4">
        <Link to="/projects" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft size={14} /> Back to Projects
        </Link>
      </div>

      <PageHeader
        title={projectSlug ? projectSlug.toUpperCase().replace('-', ' ') : 'Project Details'}
        description="Comprehensive architecture analysis, active branches, deployment targets, and AI telemetry."
      />

      <div className="space-y-6">
        {/* Main Status Header */}
        <div className="panel p-6 bg-zinc-900/90 border border-zinc-800 rounded-xl grid grid-cols-1 md:grid-cols-4 gap-4">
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

        {/* Detailed Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Active Repositories */}
            <div className="panel p-6 rounded-xl border border-zinc-800">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <GitBranch size={16} className="text-indigo-400" /> Linked Repositories
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/40 border border-zinc-800 text-xs">
                  <div>
                    <strong className="text-white font-mono block">velorix/forgeos-backend</strong>
                    <span className="text-zinc-400">Default branch: main · 142 commits ahead</span>
                  </div>
                  <a href="#" className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                    GitHub <ExternalLink size={12} />
                  </a>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/40 border border-zinc-800 text-xs">
                  <div>
                    <strong className="text-white font-mono block">velorix/forgeos-web</strong>
                    <span className="text-zinc-400">Default branch: main · Clean working tree</span>
                  </div>
                  <a href="#" className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                    GitHub <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>

            {/* Architecture Terminal View */}
            <div className="panel p-6 rounded-xl border border-zinc-800 font-mono text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-3 text-zinc-400">
                <span className="flex items-center gap-2">
                  <Terminal size={14} className="text-emerald-400" /> project-manifest.json
                </span>
                <span>UTF-8</span>
              </div>
              <pre className="text-zinc-300 overflow-x-auto p-3 rounded-lg bg-zinc-950/80 leading-relaxed">
{`{
  "project": "${projectSlug}",
  "architecture": "Modular Monolith",
  "frameworks": ["Spring Boot 3.3", "React 18.3", "Tailwind CSS"],
  "database": "PostgreSQL 16 + Redis 7",
  "aiEngine": {
    "provider": "ForgeOS Multi-Agent",
    "contextWindows": 128000,
    "vectorIndex": "enabled"
  }
}`}
              </pre>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="panel p-6 rounded-xl border border-zinc-800">
              <h3 className="text-sm font-bold text-white mb-3">Quick Links</h3>
              <div className="space-y-2 text-xs">
                <Link to="/ai" className="block p-2.5 rounded-lg bg-zinc-800/50 text-indigo-400 hover:bg-zinc-800 transition-colors">
                  ⚡ Open AI Workspace for this project
                </Link>
                <Link to="/api-studio" className="block p-2.5 rounded-lg bg-zinc-800/50 text-indigo-400 hover:bg-zinc-800 transition-colors">
                  📡 Test REST Endpoints in API Studio
                </Link>
                <Link to="/deployments" className="block p-2.5 rounded-lg bg-zinc-800/50 text-indigo-400 hover:bg-zinc-800 transition-colors">
                  🚀 View CI/CD Deployment Logs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
