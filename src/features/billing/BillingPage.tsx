import { useState, useEffect } from 'react';
import { CreditCard, Download } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { getBillingMock } from '../../services/mocks/handlers';
import type { BillingDetails } from '../../services/api/types';

export function BillingPage() {
  const [data, setData] = useState<BillingDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBillingMock().then((res) => {
      setData(res);
      setLoading(false);
    });
  }, []);

  if (loading || !data) {
    return <div className="panel p-8 text-center text-zinc-400">Loading billing information...</div>;
  }

  return (
    <>
      <PageHeader
        title="Billing & Subscription"
        description="Workspace tier plan, usage quotas for AI tokens and CI build minutes, and invoice receipts."
      />

      <div className="space-y-6">
        {/* Tier Banner */}
        <div className="panel p-6 rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-zinc-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase text-indigo-400 tracking-wider">Current Plan</span>
            <h2 className="text-2xl font-extrabold text-white mt-1">{data.currentPlan}</h2>
            <p className="text-xs text-zinc-400 mt-1">Unlimited engineering seats, custom AI model routing, and dedicated SLA support.</p>
          </div>
          <button className="primary-button px-4 py-2 text-xs font-medium">Upgrade Plan</button>
        </div>

        {/* Quota Gauges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>Team Seats</span>
              <span className="font-mono text-white font-bold">{data.seatsUsed} / {data.seatsTotal}</span>
            </div>
            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(data.seatsUsed / data.seatsTotal) * 100}%` }} />
            </div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>AI Token Usage</span>
              <span className="font-mono text-white font-bold">{(data.aiTokensUsed / 1000000).toFixed(2)}M / {(data.aiTokensLimit / 1000000).toFixed(0)}M</span>
            </div>
            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-purple-500 rounded-full" style={{ width: `${(data.aiTokensUsed / data.aiTokensLimit) * 100}%` }} />
            </div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>CI/CD Build Minutes</span>
              <span className="font-mono text-white font-bold">{data.buildMinutesUsed} / {data.buildMinutesLimit}</span>
            </div>
            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(data.buildMinutesUsed / data.buildMinutesLimit) * 100}%` }} />
            </div>
          </div>
        </div>

        {/* Invoice History Table */}
        <div className="panel p-6 rounded-xl border border-zinc-800">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <CreditCard size={16} className="text-indigo-400" /> Invoice History
          </h3>

          <div className="divide-y divide-zinc-800 text-xs">
            {data.invoiceHistory.map((inv) => (
              <div key={inv.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-white font-bold">{inv.id}</span>
                  <span className="text-zinc-400">{new Date(inv.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-white font-bold">{inv.amount}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-medium border border-emerald-500/20">
                    {inv.status}
                  </span>
                  <button className="quiet-button p-1 text-zinc-400 hover:text-white">
                    <Download size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
