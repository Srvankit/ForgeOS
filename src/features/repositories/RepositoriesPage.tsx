import { useState, useEffect } from 'react';
import { FolderGit2, GitBranch, Star, GitFork, ExternalLink, Plus, Search, ShieldCheck, X } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { repositoryApi } from '../../services/api/client';
import type { RepositoryItem } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';

export function RepositoriesPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [repositories, setRepositories] = useState<RepositoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [repoName, setRepoName] = useState('');
  const [repoProvider, setRepoProvider] = useState<'GITHUB' | 'GITLAB'>('GITHUB');
  const [repoUrl, setRepoUrl] = useState('');
  const [defaultBranch, setDefaultBranch] = useState('main');

  useEffect(() => {
    if (!activeWorkspaceId) return;
    setLoading(true);
    repositoryApi.listRepositories(activeWorkspaceId).then((data) => {
      setRepositories(data);
      setLoading(false);
    });
  }, [activeWorkspaceId]);

  const handleConnectRepo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoName.trim()) return;

    const newRepo: RepositoryItem = {
      id: `repo-${Date.now()}`,
      workspaceId: activeWorkspaceId,
      projectId: 'p-1',
      name: repoName,
      url: repoUrl || `https://github.com/velorix/${repoName}`,
      defaultBranch: defaultBranch || 'main',
      providerType: repoProvider,
      providerIdentifier: `velorix/${repoName}`,
      stars: 1,
      forks: 0,
      lastCommitMessage: 'initial commit: linked with ForgeOS workspace',
    };

    setRepositories([newRepo, ...repositories]);
    setRepoName('');
    setRepoUrl('');
    setDefaultBranch('main');
    setShowModal(false);
  };

  const filtered = repositories.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.providerIdentifier.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <PageHeader
        title="Repositories"
        description="Connected code repositories, branches, automated code scanning, and revision tracking."
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search repositories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="primary-button inline-flex items-center gap-2 px-4 py-2 text-sm font-medium w-full sm:w-auto justify-center"
          >
            <Plus size={16} /> Connect Repository
          </button>
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="panel p-8 text-center text-zinc-400">Loading repositories...</div>
          ) : (
            filtered.map((repo) => (
              <div
                key={repo.id}
                className="panel p-6 rounded-xl border border-zinc-800 hover:border-indigo-500/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
                    <FolderGit2 size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white">{repo.name}</h3>
                      <span className="text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 font-mono">
                        {repo.providerType}
                      </span>
                      <span className="text-xs text-zinc-500 font-mono flex items-center gap-1">
                        <GitBranch size={12} /> {repo.defaultBranch}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 font-mono">{repo.providerIdentifier}</p>
                    <div className="flex items-center gap-3 text-xs text-zinc-400 mt-2">
                      <span className="flex items-center gap-1 text-amber-400">
                        <Star size={12} /> {repo.stars}
                      </span>
                      <span className="flex items-center gap-1">
                        <GitFork size={12} /> {repo.forks}
                      </span>
                      <span className="text-zinc-500">Commit: {repo.lastCommitMessage}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end md:self-center">
                  <span className="text-xs text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                    <ShieldCheck size={13} /> Scanned
                  </span>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="quiet-button p-2 text-zinc-400 hover:text-white"
                  >
                    <ExternalLink size={16} />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Connect Repository Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FolderGit2 size={18} className="text-indigo-400" /> Connect Code Repository
              </h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConnectRepo} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-medium mb-1">Provider</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRepoProvider('GITHUB')}
                    className={`flex-1 py-2 rounded-lg border font-semibold ${
                      repoProvider === 'GITHUB'
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    GitHub
                  </button>
                  <button
                    type="button"
                    onClick={() => setRepoProvider('GITLAB')}
                    className={`flex-1 py-2 rounded-lg border font-semibold ${
                      repoProvider === 'GITLAB'
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    GitLab
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">Repository Name</label>
                <input
                  type="text"
                  placeholder="e.g. auth-service"
                  value={repoName}
                  onChange={(e) => setRepoName(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">Repository URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://github.com/org/repo"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">Default Branch</label>
                <input
                  type="text"
                  placeholder="main"
                  value={defaultBranch}
                  onChange={(e) => setDefaultBranch(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="quiet-button px-4 py-2"
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button px-4 py-2">
                  Connect Repository
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
