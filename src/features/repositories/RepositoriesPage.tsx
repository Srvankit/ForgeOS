import { useState, useEffect } from 'react';
import { FolderGit2, GitBranch, Star, GitFork, ExternalLink, Plus, Search, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { getRepositoriesMock } from '../../services/mocks/handlers';
import type { RepositoryItem } from '../../services/api/types';

export function RepositoriesPage() {
  const [repositories, setRepositories] = useState<RepositoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getRepositoriesMock().then((data) => {
      setRepositories(data);
      setLoading(false);
    });
  }, []);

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
          <button className="primary-button inline-flex items-center gap-2 px-4 py-2 text-sm font-medium w-full sm:w-auto justify-center">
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
                    </div>
                    <p className="text-xs text-zinc-400 font-mono mt-0.5">{repo.providerIdentifier}</p>
                    {repo.lastCommitMessage && (
                      <p className="text-xs text-zinc-400 mt-2 flex items-center gap-1.5">
                        <GitBranch size={13} className="text-indigo-400" />
                        <span className="font-mono text-zinc-300">{repo.defaultBranch}</span> · {repo.lastCommitMessage}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-6 self-end md:self-center">
                  <div className="flex items-center gap-4 text-xs text-zinc-400">
                    <span className="flex items-center gap-1">
                      <Star size={14} className="text-amber-400" /> {repo.stars ?? 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <GitFork size={14} className="text-zinc-500" /> {repo.forks ?? 0}
                    </span>
                    <span className="flex items-center gap-1 text-emerald-400">
                      <ShieldCheck size={14} /> Scan Passed
                    </span>
                  </div>

                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="quiet-button p-2 text-xs flex items-center gap-1"
                  >
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
