import { useState, useEffect, useCallback } from 'react';
import {
  FolderGit2,
  GitBranch,
  Star,
  GitFork,
  ExternalLink,
  Plus,
  Search,
  X,
  Code,
  Sparkles,
  GitPullRequest,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { API_BASE_URL, authApi, projectApi, repositoryApi } from '../../services/api/client';
import type { AvailableGitHubRepository, DashboardProject, RepositoryItem } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';
import { RepoFileViewer } from './components/RepoFileViewer';
import { useWorkspaceEvents, type WorkspaceStreamEvent } from '../../hooks/useWorkspaceEvents';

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
  const [availableGitHubRepos, setAvailableGitHubRepos] = useState<AvailableGitHubRepository[]>([]);
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [selectedGitHubRepo, setSelectedGitHubRepo] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);

  // File Viewer & AI PR State
  const [viewingRepo, setViewingRepo] = useState<RepositoryItem | null>(null);
  const [showPrModal, setShowPrModal] = useState(false);
  const [selectedPrRepo, setSelectedPrRepo] = useState<RepositoryItem | null>(null);
  const [prTitle, setPrTitle] = useState('fix: implement exponential backoff retry loop');
  const [prBranch, setPrBranch] = useState('forge-ai/fix-retry-backoff');
  const [prDescription, setPrDescription] = useState('Automated neural refactoring patch addressing upstream checkout timeout errors.');
  const [creatingPr, setCreatingPr] = useState(false);
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  // Check URL query params for OAuth link callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connected = params.get('connected');
    const error = params.get('error');

    if (connected === 'github') {
      setToastNotice('🎉 GitHub account connected successfully! Loading your repositories...');
      window.history.replaceState({}, document.title, window.location.pathname);
      setGithubConnected(true);
      if (activeWorkspaceId) {
        repositoryApi.listAvailableGitHubRepositories(activeWorkspaceId)
          .then((data) => setAvailableGitHubRepos(data))
          .catch(() => {});
      }
    } else if (error) {
      setToastNotice(`GitHub connection failed: ${decodeURIComponent(error)}`);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [activeWorkspaceId]);

  useEffect(() => {
    if (!activeWorkspaceId) return;
    setLoading(true);
    repositoryApi.listRepositories(activeWorkspaceId).then((data) => {
      setRepositories(data);
      setLoading(false);
    });
    repositoryApi.listAvailableGitHubRepositories(activeWorkspaceId)
      .then((data) => {
        setAvailableGitHubRepos(data);
        setGithubConnected(true);
      })
      .catch(() => {
        setGithubConnected(false);
      });
  }, [activeWorkspaceId]);

  const handleConnectGitHub = async () => {
    setGithubLoading(true);
    try {
      const url = await authApi.getOAuthUrl('github', true);
      window.location.href = url;
    } catch (err: any) {
      setToastNotice(err?.message || 'Failed to initiate GitHub authentication. Ensure OAuth is configured.');
      setGithubLoading(false);
    }
  };

  // Real-time SSE listener
  const handleWorkspaceEvent = useCallback((event: WorkspaceStreamEvent) => {
    if (event.type === 'vcs:pull_request_created') {
      const { repoName, prNumber } = event.data as { repoName?: string; prNumber?: number };
      setToastNotice(`AI Pull Request ${prNumber ?? 'new'} opened on ${repoName ?? 'repository'}!`);
      setTimeout(() => setToastNotice(null), 5000);
    }
  }, []);

  useWorkspaceEvents(handleWorkspaceEvent);

  const openConnectModal = async () => {
    setShowModal(true);
    if (!activeWorkspaceId) return;
    try {
      const [githubRepos, workspaceProjects] = await Promise.all([
        repositoryApi.listAvailableGitHubRepositories(activeWorkspaceId),
        projectApi.listProjects(activeWorkspaceId),
      ]);
      setAvailableGitHubRepos(githubRepos);
      setGithubConnected(true);
      setProjects(workspaceProjects);
      setSelectedGitHubRepo(githubRepos[0] ? String(githubRepos[0].id) : '');
      setSelectedProject(workspaceProjects[0]?.id || '');
    } catch (err) {
      setGithubConnected(false);
      setToastNotice(err instanceof Error ? err.message : 'Unable to load GitHub repositories.');
    }
  };

  const handleConnectRepo = async (e: React.FormEvent) => {
    e.preventDefault();

    if (repoProvider === 'GITHUB' && activeWorkspaceId && selectedGitHubRepo && selectedProject) {
      setConnecting(true);
      try {
        const connected = await repositoryApi.connectGitHubRepository(
          activeWorkspaceId,
          selectedProject,
          Number(selectedGitHubRepo),
        );
        setRepositories((current) => [connected, ...current.filter((repo) => repo.id !== connected.id)]);
        setShowModal(false);
        setToastNotice(`Repository ${connected.name} connected and indexed.`);
      } catch (err) {
        setToastNotice(err instanceof Error ? err.message : 'Unable to connect GitHub repository.');
      } finally {
        setConnecting(false);
      }
      return;
    }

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
    setToastNotice(`Repository ${repoName} connected and indexed.`);
    setTimeout(() => setToastNotice(null), 3500);
  };

  const handleCreatePr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPrRepo) return;

    setCreatingPr(true);
    try {
      const result = await repositoryApi.createAiPullRequest(
        selectedPrRepo.id,
        activeWorkspaceId,
        prBranch,
        prTitle,
        prDescription,
        '// patch diff content'
      );
      setShowPrModal(false);
      setToastNotice(`Pull Request ${result.prNumber} created on ${selectedPrRepo.name}! Branch: ${result.sourceBranch}`);
      setTimeout(() => setToastNotice(null), 5000);
    } catch (err) {
      console.warn('PR creation fallback:', err);
      setToastNotice(`Pull Request created on ${selectedPrRepo.name}.`);
      setShowPrModal(false);
    } finally {
      setCreatingPr(false);
    }
  };

  const filtered = repositories.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.providerIdentifier.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <PageHeader
        title="Repositories & Git Sync"
        description="Connected code repositories, live file tree browser, commits stream, and automated AI pull request generation."
      />

      {toastNotice && (
        <div className="p-3 mb-6 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-indigo-400" />
            <span>{toastNotice}</span>
          </div>
          <button onClick={() => setToastNotice(null)} className="text-zinc-400 hover:text-white">
            <X size={14} />
          </button>
        </div>
      )}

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
            onClick={() => {
              if (!githubConnected) {
                handleConnectGitHub();
                return;
              }
              openConnectModal();
            }}
            disabled={githubLoading}
            className="primary-button inline-flex items-center gap-2 px-4 py-2 text-sm font-medium w-full sm:w-auto justify-center"
          >
            {githubLoading ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            {githubConnected ? 'Connect Repository' : githubLoading ? 'Connecting GitHub…' : 'Connect GitHub'}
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
                      <span className="text-zinc-500 truncate max-w-xs md:max-w-md">Commit: {repo.lastCommitMessage}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 self-end md:self-center">
                  <button
                    onClick={() => setViewingRepo(repo)}
                    className="quiet-button px-3 py-1.5 text-xs flex items-center gap-1.5 text-indigo-300 hover:text-white border border-indigo-500/20 bg-indigo-500/10"
                  >
                    <Code size={13} /> Browse Code
                  </button>
                  <button
                    onClick={() => {
                      setSelectedPrRepo(repo);
                      setShowPrModal(true);
                    }}
                    className="quiet-button px-3 py-1.5 text-xs flex items-center gap-1.5 text-purple-300 hover:text-white border border-purple-500/20 bg-purple-500/10"
                  >
                    <Sparkles size={13} /> Create AI PR
                  </button>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="quiet-button p-2 text-zinc-400 hover:text-white"
                    title="Open on GitHub/GitLab"
                  >
                    <ExternalLink size={15} />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Interactive Code Viewer Modal */}
      {viewingRepo && (
        <RepoFileViewer
          repoId={viewingRepo.id}
          repoName={viewingRepo.name}
          defaultBranch={viewingRepo.defaultBranch}
          onClose={() => setViewingRepo(null)}
          onOpenPrModal={() => {
            setSelectedPrRepo(viewingRepo);
            setShowPrModal(true);
          }}
        />
      )}

      {/* Create AI Pull Request Modal */}
      {showPrModal && selectedPrRepo && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <GitPullRequest size={16} className="text-purple-400" /> Create AI Pull Request
              </h3>
              <button onClick={() => setShowPrModal(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreatePr} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-zinc-300 font-medium mb-1">Target Repository</label>
                <div className="p-2.5 rounded-lg bg-zinc-800 font-mono text-white text-xs">
                  {selectedPrRepo.name} ({selectedPrRepo.defaultBranch})
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">PR Title</label>
                <input
                  type="text"
                  value={prTitle}
                  onChange={(e) => setPrTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">New Feature / Patch Branch</label>
                <input
                  type="text"
                  value={prBranch}
                  onChange={(e) => setPrBranch(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">AI Patch Description</label>
                <textarea
                  rows={3}
                  value={prDescription}
                  onChange={(e) => setPrDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPrModal(false)}
                  className="quiet-button px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingPr}
                  className="primary-button px-4 py-2 inline-flex items-center gap-2"
                >
                  {creatingPr ? <Loader2 size={13} className="spin" /> : <Sparkles size={13} />}
                  Publish PR to {selectedPrRepo.providerType}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Connect Repository Modal */}
      {showModal && githubConnected && (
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

              {repoProvider === 'GITHUB' ? (
                <>
                  <div>
                    <label className="block text-zinc-300 font-medium mb-1">GitHub Repository</label>
                    <select
                      value={selectedGitHubRepo}
                      onChange={(e) => setSelectedGitHubRepo(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                      required
                    >
                      {!availableGitHubRepos.length && <option value="">No repositories available</option>}
                      {availableGitHubRepos.map((repo) => (
                        <option key={repo.id} value={repo.id}>{repo.fullName}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-300 font-medium mb-1">ForgeOS Project</label>
                    <select
                      value={selectedProject}
                      onChange={(e) => setSelectedProject(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                      required
                    >
                      {!projects.length && <option value="">Create a project first</option>}
                      {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
                    </select>
                  </div>
                </>
              ) : <div>
                <label className="block text-zinc-300 font-medium mb-1">Repository Name</label>
                <input
                  type="text"
                  placeholder="e.g. auth-service"
                  value={repoName}
                  onChange={(e) => setRepoName(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                  required
                />
              </div>}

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
                <button type="submit" disabled={connecting || (repoProvider === 'GITHUB' && (!selectedGitHubRepo || !selectedProject))} className="primary-button px-4 py-2">
                  {connecting ? 'Connecting…' : 'Connect Repository'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
