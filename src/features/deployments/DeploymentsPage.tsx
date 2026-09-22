import { useState, useEffect, useCallback } from 'react';
import { Rocket, GitCommit, CheckCircle2, RotateCcw, Play, X, Loader2, AlertTriangle, Terminal } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { deploymentApi } from '../../services/api/client';
import type { DeploymentRecord } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useWorkspaceEvents, type WorkspaceStreamEvent } from '../../hooks/useWorkspaceEvents';

interface LiveStepLog {
  stage: string;
  log: string;
  timestamp: string;
}

export function DeploymentsPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [deployments, setDeployments] = useState<DeploymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [targetProject, setTargetProject] = useState('forgeos-web');
  const [environment, setEnvironment] = useState<'Production' | 'Staging' | 'Preview'>('Production');
  const [branch, setBranch] = useState('main');
  const [notice, setNotice] = useState<string | null>(null);
  const [liveLogsByDeployment, setLiveLogsByDeployment] = useState<Record<string, LiveStepLog[]>>({});
  const [activeLogDeploymentId, setActiveLogDeploymentId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeWorkspaceId) return;
    setLoading(true);
    deploymentApi.getDeployments(activeWorkspaceId).then((res) => {
      setDeployments(res);
      setLoading(false);
    });
  }, [activeWorkspaceId]);

  // Real-time SSE listener
  const handleWorkspaceEvent = useCallback((event: WorkspaceStreamEvent) => {
    if (event.type.startsWith('deployment:')) {
      const { deploymentId, status, durationSeconds, stage, log } = event.data as {
        deploymentId?: string;
        status?: DeploymentRecord['status'];
        durationSeconds?: number;
        stage?: string;
        log?: string;
      };
      if (!deploymentId) return;

      if (log && stage) {
        setLiveLogsByDeployment((prev) => ({
          ...prev,
          [deploymentId]: [
            ...(prev[deploymentId] || []),
            { stage, log, timestamp: new Date().toLocaleTimeString() },
          ],
        }));
      }

      setDeployments((prev) =>
        prev.map((d) => {
          if (d.id === deploymentId) {
            return {
              ...d,
              status: status ?? d.status,
              duration: durationSeconds ? `${durationSeconds}s` : d.duration,
            };
          }
          return d;
        })
      );
    }
  }, []);

  useWorkspaceEvents(handleWorkspaceEvent);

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
        'RUNNING',
        0
      );
      setDeployments([created, ...deployments]);
      setActiveLogDeploymentId(created.id);
      setLiveLogsByDeployment((prev) => ({
        ...prev,
        [created.id]: [
          { stage: 'INIT', log: `Triggered deployment pipeline for ${targetProject} on ${environment}...`, timestamp: new Date().toLocaleTimeString() },
        ],
      }));
      setShowModal(false);
      setNotice(`Pipeline triggered for ${targetProject} on ${environment}. Live build runner active.`);
      setTimeout(() => setNotice(null), 6000);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to trigger deployment. Please try again.');
    }
  };

  const handleRollback = (projectName: string, env: string) => {
    setNotice(`Rollback for ${projectName} on ${env} requires a backend deployment action.`);
    setTimeout(() => setNotice(null), 5000);
  };

  return (
    <>
      <PageHeader
        title="Deployments & Pipelines"
        description="Live CI/CD build pipelines, async container runners, and instant zero-downtime rollbacks."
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

      {/* Live Runner Terminal Drawer when a deployment is active */}
      {activeLogDeploymentId && (
        <div className="mb-6 panel rounded-xl border border-indigo-500/30 bg-zinc-950/80 p-4 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-3">
            <div className="flex items-center gap-2 text-indigo-400 font-bold">
              <Terminal size={14} />
              <span>Live Pipeline Runner Stream (ID: {activeLogDeploymentId.slice(0, 8)})</span>
            </div>
            <button
              onClick={() => setActiveLogDeploymentId(null)}
              className="text-zinc-400 hover:text-white text-xs"
            >
              Close Stream
            </button>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {(liveLogsByDeployment[activeLogDeploymentId] || [
              { stage: 'INIT', log: 'Listening to pipeline execution runner stream...', timestamp: new Date().toLocaleTimeString() }
            ]).map((l, i) => (
              <div key={i} className="flex items-start gap-2 text-zinc-300">
                <span className="text-zinc-500">[{l.timestamp}]</span>
                <span className="text-indigo-400 font-semibold">[{l.stage}]</span>
                <span>{l.log}</span>
              </div>
            ))}
          </div>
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
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mt-1 border ${
                    dep.status === 'RUNNING' || dep.status === 'PENDING'
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                      : dep.status === 'FAILED'
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  }`}>
                    {dep.status === 'RUNNING' || dep.status === 'PENDING' ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : dep.status === 'FAILED' ? (
                      <AlertTriangle size={16} />
                    ) : (
                      <CheckCircle2 size={16} />
                    )}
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
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                        dep.status === 'RUNNING' || dep.status === 'PENDING'
                          ? 'bg-amber-500/20 text-amber-300'
                          : dep.status === 'FAILED'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}>
                        {dep.status}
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
                    onClick={() => setActiveLogDeploymentId(dep.id)}
                    className="quiet-button px-3 py-1 text-xs flex items-center gap-1 text-zinc-300 hover:text-white"
                  >
                    <Terminal size={12} /> View Logs
                  </button>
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
