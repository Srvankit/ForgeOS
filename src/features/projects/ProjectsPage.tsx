import { useState, useEffect, useRef } from 'react';
import { Code2, Plus, ArrowUpRight, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { projectApi } from '../../services/api/client';
import type { DashboardProject } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';

export function ProjectsPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [importedFiles, setImportedFiles] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!activeWorkspaceId) return;
    setLoading(true);
    setLoadError('');
    projectApi.listProjects(activeWorkspaceId)
      .then(setProjects)
      .catch((err) => setLoadError(err instanceof Error ? err.message : 'Unable to load projects.'))
      .finally(() => setLoading(false));
  }, [activeWorkspaceId]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const created = await projectApi.createProject(
        activeWorkspaceId,
        name,
        name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        desc || 'AI-assisted engineering service',
        importedFiles,
      );
      setProjects([created, ...projects]);
      setName('');
      setDesc('');
      setImportedFiles([]);
      setShowModal(false);
      setSuccess(`Project "${created.name}" created successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create project.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFolderImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    setImportedFiles(files.map((file) => file.webkitRelativePath || file.name));
    event.target.value = '';
  };

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <PageHeader
        title="Projects"
        description="Active software applications, microservices, and AI-accelerated repositories."
      />

      <div className="space-y-6">
        {success && <div role="status" className="text-sm text-emerald-400">{success}</div>}
        {/* Top Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="primary-button inline-flex items-center gap-2 px-4 py-2 text-sm font-medium w-full sm:w-auto justify-center"
          >
            <Plus size={16} /> New Project
          </button>
        </div>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="panel p-8 text-center text-zinc-400 col-span-3">Loading projects...</div>
          ) : loadError ? (
            <div role="alert" className="panel p-8 text-center text-red-400 col-span-3">{loadError}</div>
          ) : (
            filtered.map((project) => (
              <div
                key={project.slug}
                className="panel p-6 rounded-xl border border-zinc-800/80 hover:border-indigo-500/40 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Code2 size={20} />
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full border font-medium flex items-center gap-1 ${
                        project.health === 'healthy'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}
                    >
                      {project.health === 'healthy' ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                      {project.health}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{project.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-800/80">
                  <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                    <span>Build Progress</span>
                    <span className="font-mono text-white font-medium">{project.progressPercent}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-4">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                      style={{ width: `${project.progressPercent}%` }}
                    />
                  </div>

                  <Link
                    to={`/projects/${project.slug}`}
                    className="quiet-button w-full flex items-center justify-center gap-2 py-1.5 text-xs font-medium"
                  >
                    View Project Details <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* New Project Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-1">Create New Project</h3>
            <p className="text-xs text-zinc-400 mb-4">Initialize an AI-connected software repository.</p>
            <form onSubmit={handleCreateProject} className="space-y-4">
              {error && <div role="alert" className="text-xs text-red-400">{error}</div>}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Auth Gateway Microservice"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Description</label>
                <textarea
                  placeholder="Brief overview of project capabilities..."
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500 h-20"
                />
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  {...({ webkitdirectory: 'true' } as React.InputHTMLAttributes<HTMLInputElement>)}
                  onChange={handleFolderImport}
                  className="hidden"
                  aria-label="Import project folder"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="quiet-button px-3 py-2 text-xs"
                >
                  Import folder
                </button>
                <span className="ml-3 text-xs text-zinc-400">
                  {importedFiles.length ? `${importedFiles.length} files selected` : 'Optional'}
                </span>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!submitting) {
                      setShowModal(false);
                      setImportedFiles([]);
                      setError('');
                    }
                  }}
                  className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="primary-button px-4 py-2 text-xs font-medium">
                  {submitting ? 'Creating…' : 'Initialize Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
