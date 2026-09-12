import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Clock, AlertTriangle, Zap, CheckCircle2, Award } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { analyticsApi } from '../../services/api/client';
import type { AnalyticsSummary } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';

export function AnalyticsPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeWorkspaceId) return;
    analyticsApi.getAnalytics(activeWorkspaceId).then((res) => {
      setData(res);
      setLoading(false);
    });
  }, [activeWorkspaceId]);

  if (loading || !data) {
    return <div className="panel p-8 text-center text-zinc-400">Loading engineering analytics...</div>;
  }

  return (
    <>
      <PageHeader
        title="Analytics & DORA Metrics"
        description="Engineering velocity, deployment frequencies, mean time to recovery, and AI productivity gains."
      />

      <div className="space-y-6">
        {/* DORA Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="panel p-5 rounded-xl border border-zinc-800 bg-gradient-to-b from-indigo-950/20 to-zinc-900">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>Deployment Frequency</span>
              <BarChart3 size={16} className="text-indigo-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{data.dora.deploymentFrequency}</div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1 mt-2">
              <TrendingUp size={12} /> Elite DORA Tier
            </div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800 bg-gradient-to-b from-purple-950/20 to-zinc-900">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>Lead Time for Changes</span>
              <Clock size={16} className="text-purple-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{data.dora.leadTimeForChanges}</div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1 mt-2">
              <TrendingUp size={12} /> -18% vs last sprint
            </div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800 bg-gradient-to-b from-emerald-950/20 to-zinc-900">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>Mean Time to Recovery</span>
              <Zap size={16} className="text-emerald-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{data.dora.meanTimeToRecovery}</div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1 mt-2">
              <CheckCircle2 size={12} /> Instant Rollbacks
            </div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800 bg-gradient-to-b from-amber-950/20 to-zinc-900">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>Change Failure Rate</span>
              <AlertTriangle size={16} className="text-amber-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{data.dora.changeFailureRate}</div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1 mt-2">
              <Award size={12} /> Ultra Reliable
            </div>
          </div>
        </div>

        {/* Charts & Impact */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Commit Frequency Bar Chart */}
          <div className="lg:col-span-2 panel p-6 rounded-xl border border-zinc-800">
            <h3 className="text-sm font-bold text-white mb-6 flex items-center gap-2">
              <BarChart3 size={16} className="text-indigo-400" /> Weekly Commit & Pull Request Activity
            </h3>
            <div className="h-48 flex items-end justify-between gap-3 pt-6 border-b border-zinc-800 pb-2">
              {data.commitTrends.map((item) => (
                <div key={item.day} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full bg-zinc-800/80 rounded-t-md relative group flex flex-col justify-end overflow-hidden" style={{ height: `${item.commits * 1.5}px` }}>
                    <div className="w-full bg-indigo-500 rounded-t-md transition-all group-hover:bg-indigo-400" style={{ height: `${item.commits}px` }} />
                  </div>
                  <span className="text-xs text-zinc-400 font-mono">{item.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Productivity Savings */}
          <div className="panel p-6 rounded-xl border border-zinc-800">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Zap size={16} className="text-purple-400" /> AI Productivity Impact
            </h3>
            <p className="text-xs text-zinc-400 mb-6">Total hours saved by AI agents across sprint cycles.</p>

            <div className="space-y-4">
              {data.aiProductivityImpact.map((impact) => (
                <div key={impact.feature} className="p-3 rounded-lg bg-zinc-800/40 border border-zinc-800">
                  <div className="flex items-center justify-between text-xs font-semibold text-white mb-1">
                    <span>{impact.feature}</span>
                    <span className="text-emerald-400 font-mono">+{impact.timeSavedHours} hrs</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, impact.timeSavedHours)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
