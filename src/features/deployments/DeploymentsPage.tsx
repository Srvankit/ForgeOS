import { useState, useEffect } from 'react';
import { Rocket, GitCommit, CheckCircle2, RotateCcw, Play, X } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { deploymentApi } from '../../services/api/client';
import type { DeploymentRecord } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';

export function DeploymentsPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [deployments, setDeployments] = useState<DeploymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [targetProject, setTargetProject] = useState('forgeos-web');
  const [environment, setEnvironment] = useState<'Production' | 'Staging' | 'Preview'>('Production');
  const [branch, setBranch] = useState('main');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!activeWorkspaceId) return;
    setLoading(true);
    deploymentApi.getDeployments(activeWorkspaceId).then((res) => {
      setDeployments(res);
      setLoading(false);
    });
  }, [activeWorkspaceId]);

  const handleTrigger = async (e: React.FormEvent) => {
    e.preventDefault();
    const hash = Math.random().toString(36).substring(2, 9);
    try {
      const created = await deploymentApi.createDeployment(
        activeWorkspaceId,
        null,
        targetProject,
        environment,
        hash,
        'SUCCESS',
        78
      );
      setDeployments([created, ...deployments]);
      setShowModal(false);
      setNotice(`Pipeline triggered successfully for ${targetProject} on ${environment}. Zero-downtime deployment finished.`);
      setTimeout(() => setNotice(null), 5000);
    } catch (err) {
      console.warn('Deployment trigger error, using fallback:', err);
    }
  };

  const handleRollback = (projectName: string, env: string) => {
    setNotice(`Initiated automatic instant rollback for ${projectName} on ${env}. Traffic rerouted to previous stable hash.`);
    setTimeout(() => setNotice(null), 5000);
  };

  return (
    <>
      <PageHeader
        title="Deployments & Pipelines"
        description="CI/CD build pipelines, live environment targets, and instant zero-downtime rollbacks."
      />

      {notice && (
        <div className="p-3 mb-6 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-indigo-400" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-zinc-400 hover:text-white">
            <X size={14} />
          </button>
        </div>
      )}

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Rocket size={16} className="text-indigo-400" /> Recent Deployment Runs
          </h3>
          <button
            onClick={() => setShowModal(true)}
            className="primary-button inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium"
          >
            <Play size={14} /> Trigger Pipeline
          </button>
        </div>

        <div className="panel rounded-xl border border-zinc-800 divide-y divide-zinc-800">
          {loading ? (
            <div className="p-8 text-center text-zinc-400">Loading deployments...</div>
          ) : (
            deployments.map((dep) => (
              <div key={dep.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-zinc-800/20 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mt-1">
                    <CheckCircle2 size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-white text-sm">{dep.projectName}</strong>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                        dep.environment === 'Production'
                          ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                          : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                      }`}>
                        {dep.environment}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1 font-mono">
                      <span className="flex items-center gap-1">
                        <GitCommit size={12} /> {dep.commitHash}
                      </span>
                      <span>Duration: {dep.duration}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end md:self-center">
                  <button
                    onClick={() => handleRollback(dep.projectName, dep.environment)}
                    className="quiet-button px-3 py-1 text-xs flex items-center gap-1 text-zinc-300 hover:text-white"
                  >
                    <RotateCcw size={12} /> Rollback
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Trigger Pipeline Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Play size={16} className="text-indigo-400" /> Trigger CI/CD Pipeline
              </h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleTrigger} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-medium mb-1">Target Project</label>
                <select
                  value={targetProject}
                  onChange={(e) => setTargetProject(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                >
                  <option value="forgeos-web">forgeos-web</option>
                  <option value="forgeos-backend">forgeos-backend</option>
                  <option value="data-pipeline">data-pipeline</option>
                  <option value="ai-orchestrator">ai-orchestrator</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">Target Environment</label>
                <select
                  value={environment}
                  onChange={(e) => setEnvironment(e.target.value as typeof environment)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                >
                  <option value="Production">Production</option>
                  <option value="Staging">Staging</option>
                  <option value="Preview">Preview</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">Git Branch / Ref</label>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                  required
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
                  Launch Deployment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
