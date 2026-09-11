import { useState, useEffect } from 'react';
import { ShieldAlert, Cpu, HardDrive, Zap, Server } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { getMonitoringMock } from '../../services/mocks/handlers';
import type { SystemTelemetry } from '../../services/api/types';

export function MonitoringPage() {
  const [data, setData] = useState<SystemTelemetry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMonitoringMock().then((res) => {
      setData(res);
      setLoading(false);
    });
  }, []);

  if (loading || !data) {
    return <div className="panel p-8 text-center text-zinc-400">Loading live telemetry...</div>;
  }

  return (
    <>
      <PageHeader
        title="System Telemetry & Monitoring"
        description="Real-time CPU & Memory utilization, P99 request latency, and automated error tracking."
      />

      <div className="space-y-6">
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>CPU Utilization</span>
              <Cpu size={16} className="text-indigo-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{data.cpuUsagePercent}%</div>
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${data.cpuUsagePercent}%` }} />
            </div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>Memory Utilization</span>
              <HardDrive size={16} className="text-purple-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{data.memoryUsagePercent}%</div>
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-purple-500 rounded-full" style={{ width: `${data.memoryUsagePercent}%` }} />
            </div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>P99 Request Latency</span>
              <Zap size={16} className="text-emerald-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{data.p99LatencyMs} ms</div>
            <div className="text-[11px] text-emerald-400 mt-2 font-medium">Optimal Performance</div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>Throughput</span>
              <Server size={16} className="text-blue-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{data.requestsPerSecond} req/s</div>
            <div className="text-[11px] text-zinc-400 mt-2 font-mono">1.4k active sockets</div>
          </div>
        </div>

        {/* Error Traces */}
        <div className="panel p-6 rounded-xl border border-zinc-800">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <ShieldAlert size={16} className="text-amber-400" /> Live Exception & Error Tracking
          </h3>

          <div className="space-y-3">
            {data.recentErrors.map((err) => (
              <div key={err.id} className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-between font-mono text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold border border-amber-500/20 text-[10px]">
                      {err.severity}
                    </span>
                    <span className="text-indigo-400 font-semibold">{err.service}</span>
                  </div>
                  <p className="text-zinc-300">{err.message}</p>
                </div>
                <span className="text-zinc-500">{err.count} occurrences</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
