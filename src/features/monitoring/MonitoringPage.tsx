import { useState, useEffect } from 'react';
import { ShieldAlert, Cpu, HardDrive, Zap, Server, Check, Radio } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { monitoringApi } from '../../services/api/client';
import type { SystemTelemetry } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';

export function MonitoringPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [data, setData] = useState<SystemTelemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [liveStream, setLiveStream] = useState(true);
  const [acknowledgedErrors, setAcknowledgedErrors] = useState<string[]>([]);
  const [lastRefreshed, setLastRefreshed] = useState<string>('Just now');

  useEffect(() => {
    if (!activeWorkspaceId) return;
    monitoringApi.getMonitoring(activeWorkspaceId).then((res) => {
      setData(res);
      setLoading(false);
    });
  }, [activeWorkspaceId]);

  // Live telemetry pulse simulation
  useEffect(() => {
    if (!liveStream) return;

    const interval = setInterval(() => {
      setData((prev) => {
        if (!prev) return prev;
        const deltaCpu = (Math.random() * 2 - 1) * 1.5;
        const deltaMem = (Math.random() * 2 - 1) * 0.8;
        const deltaLat = Math.floor((Math.random() * 2 - 1) * 3);
        const deltaReq = Math.floor((Math.random() * 2 - 1) * 20);

        return {
          ...prev,
          cpuUsagePercent: Math.min(99, Math.max(5, +(prev.cpuUsagePercent + deltaCpu).toFixed(1))),
          memoryUsagePercent: Math.min(99, Math.max(10, +(prev.memoryUsagePercent + deltaMem).toFixed(1))),
          p99LatencyMs: Math.max(12, prev.p99LatencyMs + deltaLat),
          requestsPerSecond: Math.max(500, prev.requestsPerSecond + deltaReq),
        };
      });
      setLastRefreshed(new Date().toLocaleTimeString());
    }, 2500);

    return () => clearInterval(interval);
  }, [liveStream]);

  const acknowledgeError = (errId: string) => {
    setAcknowledgedErrors([...acknowledgedErrors, errId]);
  };

  if (loading || !data) {
    return <div className="panel p-8 text-center text-zinc-400">Loading live telemetry...</div>;
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <PageHeader
          title="System Telemetry & Monitoring"
          description="Real-time CPU & Memory utilization, P99 request latency, and automated error tracking."
        />
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLiveStream(!liveStream)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              liveStream
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${liveStream ? 'bg-emerald-400 animate-ping' : 'bg-zinc-500'}`} />
            {liveStream ? 'Live Telemetry Active' : 'Live Stream Paused'}
          </button>
          <span className="text-[11px] text-zinc-500 font-mono">Updated: {lastRefreshed}</span>
        </div>

        <span className="text-xs text-indigo-400 font-mono flex items-center gap-1.5 bg-indigo-950/40 px-2.5 py-1 rounded-full border border-indigo-500/20">
          <Radio size={13} className="text-indigo-400 animate-pulse" /> Cluster: US-East-1a (12 Nodes)
        </span>
      </div>

      <div className="space-y-6">
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>CPU Utilization</span>
              <Cpu size={16} className="text-indigo-400" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{data.cpuUsagePercent}%</div>
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-indigo-500 rounded-full transition-all duration-700" style={{ width: `${data.cpuUsagePercent}%` }} />
            </div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>Memory Utilization</span>
              <HardDrive size={16} className="text-purple-400" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{data.memoryUsagePercent}%</div>
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-purple-500 rounded-full transition-all duration-700" style={{ width: `${data.memoryUsagePercent}%` }} />
            </div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>P99 Request Latency</span>
              <Zap size={16} className="text-emerald-400" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{data.p99LatencyMs} ms</div>
            <div className="text-[11px] text-emerald-400 mt-2 font-medium">Optimal Performance (SLA 99.99%)</div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>Throughput</span>
              <Server size={16} className="text-blue-400" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{data.requestsPerSecond} req/s</div>
            <div className="text-[11px] text-zinc-400 mt-2 font-mono">1.4k active TCP sockets</div>
          </div>
        </div>

        {/* Error Traces */}
        <div className="panel p-6 rounded-xl border border-zinc-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert size={16} className="text-amber-400" /> Live Exception & Incident Stream
            </h3>
            <span className="text-xs text-zinc-500">
              {data.recentErrors.length - acknowledgedErrors.length} unresolved
            </span>
          </div>

          <div className="space-y-3">
            {data.recentErrors.map((err) => {
              const isAcked = acknowledgedErrors.includes(err.id);
              return (
                <div
                  key={err.id}
                  className={`p-4 rounded-lg bg-zinc-950 border transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 font-mono text-xs ${
                    isAcked ? 'border-zinc-800/40 opacity-50' : 'border-zinc-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] border ${
                        err.severity === 'WARNING'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                      }`}>
                        {err.severity}
                      </span>
                      <span className="text-indigo-400 font-semibold">{err.service}</span>
                    </div>
                    <p className="text-zinc-300 font-sans text-xs">{err.message}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-zinc-500">{err.count} occurrences</span>
                    <button
                      onClick={() => acknowledgeError(err.id)}
                      disabled={isAcked}
                      className={`px-3 py-1.5 rounded-lg text-xs font-sans font-medium flex items-center gap-1 transition-colors ${
                        isAcked
                          ? 'bg-zinc-800/50 text-zinc-500 cursor-default'
                          : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                      }`}
                    >
                      {isAcked ? <Check size={12} className="text-emerald-400" /> : null}
                      {isAcked ? 'Acknowledged' : 'Acknowledge'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
