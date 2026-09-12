import { useState, useEffect } from 'react';
import { CreditCard, Download, Check, Sparkles, X, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { billingApi } from '../../services/api/client';
import type { BillingDetails } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';

export function BillingPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [data, setData] = useState<BillingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedTier, setSelectedTier] = useState<'Pro' | 'Enterprise'>('Enterprise');
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!activeWorkspaceId) return;
    billingApi.getBilling(activeWorkspaceId).then((res) => {
      setData(res);
      setLoading(false);
    });
  }, [activeWorkspaceId]);

  const handleDownloadInvoice = (invId: string) => {
    setToastNotice(`Downloading PDF receipt for invoice ${invId}...`);
    setTimeout(() => setToastNotice(null), 3500);
  };

  const handleApplyUpgrade = () => {
    if (data) {
      setData({
        ...data,
        currentPlan: `${selectedTier} Plan`,
      });
    }
    setShowUpgradeModal(false);
    setToastNotice(`Plan updated to ${selectedTier}. Tier benefits activated.`);
    setTimeout(() => setToastNotice(null), 4000);
  };

  if (loading || !data) {
    return <div className="panel p-8 text-center text-zinc-400">Loading billing information...</div>;
  }

  return (
    <>
      <PageHeader
        title="Billing & Subscription"
        description="Workspace tier plan, usage quotas for AI tokens and CI build minutes, and invoice receipts."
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
        {/* Tier Banner */}
        <div className="panel p-6 rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-zinc-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase text-indigo-400 tracking-wider">Current Plan</span>
            <h2 className="text-2xl font-extrabold text-white mt-1">{data.currentPlan}</h2>
            <p className="text-xs text-zinc-400 mt-1">Unlimited engineering seats, custom AI model routing, and dedicated SLA support.</p>
          </div>
          <button
            onClick={() => setShowUpgradeModal(true)}
            className="primary-button px-4 py-2 text-xs font-medium"
          >
            Manage Subscription
          </button>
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
              <span>CI Build Minutes</span>
              <span className="font-mono text-white font-bold">{data.buildMinutesUsed} / {data.buildMinutesLimit}</span>
            </div>
            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(data.buildMinutesUsed / data.buildMinutesLimit) * 100}%` }} />
            </div>
          </div>
        </div>

        {/* Payment Card & Invoices */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CreditCard size={16} className="text-indigo-400" /> Payment Method
            </h3>
            <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-white">•••• •••• •••• 4242</span>
                <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[10px]">VISA</span>
              </div>
              <p className="text-[11px] text-zinc-500">Expires 12/28 · Primary payment method</p>
            </div>
            <button
              onClick={() => {
                setToastNotice('Payment method verified & up to date.');
                setTimeout(() => setToastNotice(null), 3000);
              }}
              className="quiet-button w-full text-center py-2 text-xs"
            >
              Update Payment Details
            </button>
          </div>

          <div className="md:col-span-2 panel p-6 rounded-xl border border-zinc-800 space-y-4">
            <h3 className="text-sm font-bold text-white">Invoice History</h3>
            <div className="divide-y divide-zinc-800 text-xs">
              {data.invoiceHistory.map((inv) => (
                <div key={inv.id} className="py-3 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <strong className="text-white font-mono">{inv.id}</strong>
                    <div className="text-zinc-500 text-[11px]">{new Date(inv.date).toLocaleDateString()}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono font-bold text-white">{inv.amount}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                      {inv.status}
                    </span>
                    <button
                      onClick={() => handleDownloadInvoice(inv.id)}
                      className="quiet-button p-1.5 text-zinc-400 hover:text-white"
                      title="Download Invoice PDF"
                    >
                      <Download size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Upgrade Subscription Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles size={16} className="text-indigo-400" /> Subscription Plans
              </h3>
              <button onClick={() => setShowUpgradeModal(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div
                onClick={() => setSelectedTier('Pro')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedTier === 'Pro'
                    ? 'border-indigo-500 bg-indigo-950/30'
                    : 'border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="font-bold text-white text-sm">Pro Tier</div>
                <div className="text-lg font-extrabold text-white mt-1">$199 <span className="text-xs font-normal text-zinc-400">/mo</span></div>
                <ul className="mt-3 space-y-1.5 text-[11px] text-zinc-300">
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> Up to 15 seats</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 2M AI tokens/mo</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 5k CI minutes</li>
                </ul>
              </div>

              <div
                onClick={() => setSelectedTier('Enterprise')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedTier === 'Enterprise'
                    ? 'border-indigo-500 bg-indigo-950/30'
                    : 'border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="font-bold text-white text-sm">Enterprise</div>
                <div className="text-lg font-extrabold text-white mt-1">$499 <span className="text-xs font-normal text-zinc-400">/mo</span></div>
                <ul className="mt-3 space-y-1.5 text-[11px] text-zinc-300">
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> Unlimited seats</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 5M AI tokens/mo</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> Custom LLM routing</li>
                </ul>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="quiet-button px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyUpgrade}
                className="primary-button px-4 py-2 text-xs"
              >
                Switch to {selectedTier}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
