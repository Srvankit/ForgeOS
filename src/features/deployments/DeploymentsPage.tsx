import { useState, useEffect } from 'react';
import { Rocket, GitCommit, CheckCircle2, RotateCcw, Play } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { getDeploymentsMock } from '../../services/mocks/handlers';
import type { DeploymentRecord } from '../../services/api/types';

export function DeploymentsPage() {
  const [deployments, setDeployments] = useState<DeploymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDeploymentsMock().then((res) => {
      setDeployments(res);
      setLoading(false);
    });
  }, []);

  return (
    <>
      <PageHeader
        title="Deployments & Pipelines"
        description="CI/CD build pipelines, live environment targets, and instant zero-downtime rollbacks."
      />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Rocket size={16} className="text-indigo-400" /> Recent Deployment Runs
          </h3>
          <button className="primary-button inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium">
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
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 font-semibold border border-indigo-500/20">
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
                  <button className="quiet-button px-3 py-1 text-xs flex items-center gap-1 text-zinc-300 hover:text-white">
                    <RotateCcw size={12} /> Rollback
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
