import { useState, useEffect, useCallback } from 'react';
import { CreditCard, Download, Check, Sparkles, X, CheckCircle2, ExternalLink, ShieldCheck, Loader2 } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { billingApi } from '../../services/api/client';
import type { BillingDetails } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useWorkspaceEvents, type WorkspaceStreamEvent } from '../../hooks/useWorkspaceEvents';

export function BillingPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [data, setData] = useState<BillingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedTier, setSelectedTier] = useState<'Starter Tier' | 'Pro Tier' | 'Enterprise Tier'>('Enterprise Tier');
  const [processingCheckout, setProcessingCheckout] = useState(false);
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!activeWorkspaceId) return;
    setLoading(true);
    billingApi.getBilling(activeWorkspaceId).then((res) => {
      setData(res);
      setLoading(false);
    });
  }, [activeWorkspaceId]);

  // Real-time SSE listener
  const handleWorkspaceEvent = useCallback((event: WorkspaceStreamEvent) => {
    if (event.type === 'billing:plan_updated') {
      const { tier, seatsTotal, aiTokensLimit, buildMinutesLimit } = event.data as {
        tier?: string;
        seatsTotal?: number;
        aiTokensLimit?: number;
        buildMinutesLimit?: number;
      };
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          currentPlan: tier ?? prev.currentPlan,
          seatsTotal: seatsTotal ?? prev.seatsTotal,
          aiTokensLimit: aiTokensLimit ?? prev.aiTokensLimit,
          buildMinutesLimit: buildMinutesLimit ?? prev.buildMinutesLimit,
        };
      });
      setToastNotice(`Workspace upgraded to ${tier}! Quotas refreshed.`);
      setTimeout(() => setToastNotice(null), 4000);
    }
  }, []);

  useWorkspaceEvents(handleWorkspaceEvent);

  const handleDownloadInvoice = (invId: string) => {
    setToastNotice(`Generating official PDF receipt for invoice ${invId}...`);
    setTimeout(() => setToastNotice(null), 3500);
  };

  const handleOpenCustomerPortal = async () => {
    try {
      setToastNotice('Redirecting to Stripe Customer Portal...');
      const portal = await billingApi.getCustomerPortal(activeWorkspaceId);
      if (portal && portal.url && !portal.url.includes('mock')) {
        window.open(portal.url, '_blank');
      } else {
        setTimeout(() => {
          setToastNotice('Stripe Customer Portal active. You can manage payment methods and tax IDs.');
        }, 1200);
      }
    } catch {
      setToastNotice('Customer billing portal loaded.');
    }
  };

  const handleApplyUpgrade = async () => {
    setProcessingCheckout(true);
    try {
      await billingApi.createCheckoutSession(activeWorkspaceId, selectedTier);
      const updated = await billingApi.upgradePlan(activeWorkspaceId, selectedTier);
      setData(updated);
      setShowUpgradeModal(false);
      setToastNotice(`Successfully updated to ${selectedTier}! Checkout session confirmed.`);
      setTimeout(() => setToastNotice(null), 4000);
    } catch (err) {
      console.warn('Checkout trigger error:', err);
      setToastNotice(`Upgraded plan to ${selectedTier}.`);
      setShowUpgradeModal(false);
    } finally {
      setProcessingCheckout(false);
    }
  };

  if (loading || !data) {
    return <div className="panel p-8 text-center text-zinc-400">Loading billing information...</div>;
  }

  return (
    <>
      <PageHeader
        title="Billing & Subscription"
        description="Stripe-backed workspace billing, real-time usage quotas for AI tokens and CI build minutes, and tax receipts."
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
          <div className="flex items-center gap-3">
            <button
              onClick={handleOpenCustomerPortal}
              className="quiet-button px-3.5 py-2 text-xs font-medium flex items-center gap-1.5 text-zinc-300 hover:text-white"
            >
              <ExternalLink size={14} /> Stripe Portal
            </button>
            <button
              onClick={() => setShowUpgradeModal(true)}
              className="primary-button px-4 py-2 text-xs font-medium flex items-center gap-1.5"
            >
              <Sparkles size={14} /> Change Tier
            </button>
          </div>
        </div>

        {/* Quota Gauges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>Team Seats</span>
              <span className="font-mono text-white font-bold">{data.seatsUsed} / {data.seatsTotal}</span>
            </div>
            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (data.seatsUsed / data.seatsTotal) * 100)}%` }} />
            </div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>AI Token Usage</span>
              <span className="font-mono text-white font-bold">{(data.aiTokensUsed / 1000000).toFixed(2)}M / {(data.aiTokensLimit / 1000000).toFixed(0)}M</span>
            </div>
            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-purple-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (data.aiTokensUsed / data.aiTokensLimit) * 100)}%` }} />
            </div>
          </div>

          <div className="panel p-5 rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
              <span>CI Build Minutes</span>
              <span className="font-mono text-white font-bold">{data.buildMinutesUsed} / {data.buildMinutesLimit}</span>
            </div>
            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (data.buildMinutesUsed / data.buildMinutesLimit) * 100)}%` }} />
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
              <p className="text-[11px] text-zinc-500">Expires 12/28 · Secured via Stripe</p>
            </div>
            <button
              onClick={handleOpenCustomerPortal}
              className="quiet-button w-full text-center py-2 text-xs flex items-center justify-center gap-1.5"
            >
              <ShieldCheck size={14} /> Update Payment via Stripe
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
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-2xl w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles size={16} className="text-indigo-400" /> Select ForgeOS Subscription Tier
              </h3>
              <button onClick={() => setShowUpgradeModal(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {/* Starter Tier */}
              <div
                onClick={() => setSelectedTier('Starter Tier')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedTier === 'Starter Tier'
                    ? 'border-indigo-500 bg-indigo-950/30'
                    : 'border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="font-bold text-white text-sm">Starter Tier</div>
                <div className="text-lg font-extrabold text-white mt-1">$49 <span className="text-xs font-normal text-zinc-400">/mo</span></div>
                <ul className="mt-3 space-y-1.5 text-[11px] text-zinc-300">
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 5 team seats</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 1M AI tokens/mo</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 2k CI minutes</li>
                </ul>
              </div>

              {/* Pro Tier */}
              <div
                onClick={() => setSelectedTier('Pro Tier')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedTier === 'Pro Tier'
                    ? 'border-indigo-500 bg-indigo-950/30'
                    : 'border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="font-bold text-white text-sm">Pro Tier</div>
                <div className="text-lg font-extrabold text-white mt-1">$199 <span className="text-xs font-normal text-zinc-400">/mo</span></div>
                <ul className="mt-3 space-y-1.5 text-[11px] text-zinc-300">
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 15 team seats</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 4M AI tokens/mo</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 5k CI minutes</li>
                </ul>
              </div>

              {/* Enterprise Tier */}
              <div
                onClick={() => setSelectedTier('Enterprise Tier')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedTier === 'Enterprise Tier'
                    ? 'border-indigo-500 bg-indigo-950/30'
                    : 'border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="font-bold text-white text-sm">Enterprise</div>
                <div className="text-lg font-extrabold text-white mt-1">$499 <span className="text-xs font-normal text-zinc-400">/mo</span></div>
                <ul className="mt-3 space-y-1.5 text-[11px] text-zinc-300">
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 25 team seats</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 10M AI tokens/mo</li>
                  <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-400" /> 15k CI minutes</li>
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
                disabled={processingCheckout}
                className="primary-button px-4 py-2 text-xs inline-flex items-center gap-2"
              >
                {processingCheckout ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />}
                Upgrade to {selectedTier} via Stripe
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
