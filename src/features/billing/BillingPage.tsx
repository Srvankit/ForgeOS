import { useState, useEffect, useCallback } from 'react';
import {
  CreditCard,
  Download,
  Check,
  Sparkles,
  X,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Loader2,
  RefreshCw,
  Zap,
  Cpu,
  Users,
  Clock,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { billingApi } from '../../services/api/client';
import type { BillingDetails, Invoice, RazorpayConfigResponse } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useWorkspaceEvents, type WorkspaceStreamEvent } from '../../hooks/useWorkspaceEvents';

// Dynamic Razorpay checkout script loader
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface PlanCardConfig {
  tier: string;
  name: string;
  badge?: string;
  isPopular?: boolean;
  description: string;
  priceInrMonthly: number;
  priceInrAnnual: number;
  priceUsdMonthly: number;
  priceUsdAnnual: number;
  seats: number;
  tokens: string;
  ciMinutes: number;
  features: string[];
}

const PLANS: PlanCardConfig[] = [
  {
    tier: 'Starter Tier',
    name: 'Starter',
    description: 'Essential developer tools for small side-projects and individual hackers.',
    priceInrMonthly: 0,
    priceInrAnnual: 0,
    priceUsdMonthly: 0,
    priceUsdAnnual: 0,
    seats: 5,
    tokens: '1 Million',
    ciMinutes: 2000,
    features: [
      '5 team members',
      '1M AI tokens / month',
      '2,000 CI build minutes',
      'Community support',
      'Standard model routing',
    ],
  },
  {
    tier: 'Pro Tier',
    name: 'Pro',
    badge: 'Popular',
    isPopular: true,
    description: 'High-speed cloud development with increased AI quotas and automated CI/CD.',
    priceInrMonthly: 3999,
    priceInrAnnual: 35988, // ~2999/mo (Save 25%)
    priceUsdMonthly: 49,
    priceUsdAnnual: 348, // ~29/mo (Save 40%)
    seats: 15,
    tokens: '5 Million',
    ciMinutes: 5000,
    features: [
      '15 team members',
      '5M AI tokens / month',
      '5,000 CI build minutes',
      'Priority build pipelines',
      'Fast Claude 3.5 & GPT-4o access',
      'Email & Slack support',
    ],
  },
  {
    tier: 'Team Tier',
    name: 'Team',
    badge: 'Growth',
    description: 'Collaborative workspaces for fast-growing engineering teams with governance.',
    priceInrMonthly: 11999,
    priceInrAnnual: 107988, // ~8999/mo
    priceUsdMonthly: 149,
    priceUsdAnnual: 1068, // ~89/mo
    seats: 30,
    tokens: '15 Million',
    ciMinutes: 15000,
    features: [
      '30 team members',
      '15M AI tokens / month',
      '15,000 CI build minutes',
      'Audit logging & SSO integration',
      'Advanced rate limits & security',
      'Dedicated Slack channel',
    ],
  },
  {
    tier: 'Enterprise Tier',
    name: 'Enterprise',
    badge: 'Custom',
    description: 'Mission-critical scale, high SLA guarantees, custom AI fine-tunes & on-prem options.',
    priceInrMonthly: 39999,
    priceInrAnnual: 359988,
    priceUsdMonthly: 499,
    priceUsdAnnual: 3588,
    seats: 100,
    tokens: '50 Million',
    ciMinutes: 50000,
    features: [
      '100+ team members',
      '50M AI tokens / month',
      '50,000 CI build minutes',
      'Custom LLM deployment',
      '99.99% uptime SLA guarantee',
      'Dedicated technical account manager',
    ],
  },
];

export function BillingPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [data, setData] = useState<BillingDetails | null>(null);
  const [config, setConfig] = useState<RazorpayConfigResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [checkoutTier, setCheckoutTier] = useState<string | null>(null);
  const [processingCheckout, setProcessingCheckout] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [toastNotice, setToastNotice] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastNotice({ type, message });
    setTimeout(() => setToastNotice(null), 5000);
  };

  const loadBillingData = useCallback(async () => {
    if (!activeWorkspaceId) return;
    try {
      const [billingRes, configRes] = await Promise.all([
        billingApi.getBilling(activeWorkspaceId),
        billingApi.getConfig().catch(() => ({ keyId: '', defaultCurrency: 'INR', isLive: false })),
      ]);
      setData(billingRes);
      setConfig(configRes);
      if (billingRes.billingCycle === 'annual') {
        setBillingCycle('annual');
      }
      if (billingRes.currency === 'USD') {
        setCurrency('USD');
      }
    } catch (err) {
      console.error('Failed to load billing details:', err);
    } finally {
      setLoading(false);
    }
  }, [activeWorkspaceId]);

  useEffect(() => {
    setLoading(true);
    loadBillingData();
  }, [loadBillingData]);

  // Real-time SSE listener
  const handleWorkspaceEvent = useCallback((event: WorkspaceStreamEvent) => {
    if (event.type === 'billing:plan_updated') {
      const payload = event.data as Partial<BillingDetails> & { tier?: string };
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          currentPlan: payload.tier ?? prev.currentPlan,
          tier: payload.tier ?? prev.tier,
          billingCycle: payload.billingCycle ?? prev.billingCycle,
          currency: payload.currency ?? prev.currency,
          seatsTotal: payload.seatsTotal ?? prev.seatsTotal,
          aiTokensLimit: payload.aiTokensLimit ?? prev.aiTokensLimit,
          buildMinutesLimit: payload.buildMinutesLimit ?? prev.buildMinutesLimit,
          status: 'ACTIVE',
        };
      });
      showToast(`Workspace upgraded to ${payload.tier || 'new plan'}! Quotas updated in real time.`, 'success');
    }
  }, []);

  useWorkspaceEvents(handleWorkspaceEvent);

  const [sandboxOrder, setSandboxOrder] = useState<{
    order: {
      orderId: string;
      amount: number;
      currency: string;
      keyId: string;
      tier: string;
      planName: string;
      workspaceId: string;
    };
    plan: PlanCardConfig;
  } | null>(null);

  const handleRazorpayCheckout = async (plan: PlanCardConfig) => {
    if (!activeWorkspaceId) return;
    if (plan.tier === 'Starter Tier') {
      showToast('You are on the Starter tier. Select a paid plan to upgrade.', 'info');
      return;
    }

    setProcessingCheckout(true);
    setCheckoutTier(plan.tier);

    try {
      // 1. Create server-side order
      const order = await billingApi.createOrder({
        workspaceId: activeWorkspaceId,
        tier: plan.tier,
        billingCycle,
        currency,
      });

      const isLiveRazorpayKey =
        config?.isLive &&
        order.keyId &&
        !order.keyId.includes('placeholder') &&
        !order.keyId.includes('forgeos_key') &&
        !order.orderId.startsWith('order_test_') &&
        !order.orderId.startsWith('order_mock_');

      if (!isLiveRazorpayKey) {
        // Render in-app interactive Razorpay Sandbox Checkout Modal
        setProcessingCheckout(false);
        setCheckoutTier(null);
        setSandboxOrder({ order, plan });
        return;
      }

      // 2. Load Razorpay CDN script for live transactions
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        showToast('Razorpay Checkout SDK failed to load. Please check your connection.', 'error');
        setProcessingCheckout(false);
        setCheckoutTier(null);
        return;
      }

      // 3. Setup official Razorpay Checkout options
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || currency,
        name: 'Velorix ForgeOS',
        description: `${plan.name} Plan (${billingCycle === 'annual' ? 'Annual' : 'Monthly'})`,
        order_id: order.orderId,
        image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/rust/rust-plain.svg',
        prefill: {
          name: 'ForgeOS Developer',
          email: 'developer@velorix.com',
        },
        theme: {
          color: '#6366f1',
        },
        modal: {
          ondismiss: () => {
            setProcessingCheckout(false);
            setCheckoutTier(null);
            showToast('Checkout window closed. No payment was captured.', 'info');
          },
        },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            showToast('Verifying payment signature with Razorpay server...', 'info');
            const verifiedData = await billingApi.verifyPayment({
              workspaceId: activeWorkspaceId,
              tier: plan.tier,
              billingCycle,
              currency,
              razorpayOrderId: response.razorpay_order_id || order.orderId,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            setData(verifiedData);
            showToast(`🎉 Payment successful! Subscribed to ${plan.tier}. Quotas activated immediately.`, 'success');
          } catch (err: any) {
            console.error('Payment verification failed:', err);
            showToast(err?.message || 'Payment signature verification failed.', 'error');
          } finally {
            setProcessingCheckout(false);
            setCheckoutTier(null);
          }
        },
      };

      // 4. Open Razorpay Checkout modal
      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', (response: any) => {
        console.error('Razorpay payment failed:', response.error);
        showToast(`Payment failed: ${response.error.description || 'Transaction declined'}`, 'error');
        setProcessingCheckout(false);
        setCheckoutTier(null);
      });

      rzp.open();
    } catch (err: any) {
      console.error('Failed to initiate Razorpay checkout:', err);
      showToast(err?.message || 'Failed to initiate Razorpay order. Check server connection.', 'error');
      setProcessingCheckout(false);
      setCheckoutTier(null);
    }
  };

  const handleSandboxPaymentSubmit = async () => {
    if (!sandboxOrder || !activeWorkspaceId) return;
    setProcessingCheckout(true);
    try {
      showToast('Processing simulated Razorpay payment & verifying entitlements...', 'info');
      const fakePaymentId = `pay_rzp_test_${Date.now().toString().slice(-8)}`;
      const fakeSignature = `sig_rzp_mock_${Date.now()}`;

      const verifiedData = await billingApi.verifyPayment({
        workspaceId: activeWorkspaceId,
        tier: sandboxOrder.plan.tier,
        billingCycle,
        currency,
        razorpayOrderId: sandboxOrder.order.orderId,
        razorpayPaymentId: fakePaymentId,
        razorpaySignature: fakeSignature,
      });

      setData(verifiedData);
      setSandboxOrder(null);
      showToast(`🎉 Test payment completed! Workspace upgraded to ${sandboxOrder.plan.tier}. All quotas refreshed.`, 'success');
    } catch (err: any) {
      console.error('Sandbox payment error:', err);
      showToast(err?.message || 'Failed to complete test payment.', 'error');
    } finally {
      setProcessingCheckout(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!activeWorkspaceId) return;
    setCanceling(true);
    try {
      const updated = await billingApi.cancelSubscription(activeWorkspaceId);
      setData(updated);
      setShowCancelModal(false);
      showToast('Automatic renewal has been disabled. Your access remains active until the end of the billing period.', 'info');
    } catch (err: any) {
      console.error('Failed to cancel renewal:', err);
      showToast(err?.message || 'Failed to cancel subscription renewal.', 'error');
    } finally {
      setCanceling(false);
    }
  };

  const handleDownloadInvoice = (inv: Invoice) => {
    if (inv.pdfUrl) {
      window.open(inv.pdfUrl, '_blank');
      return;
    }

    // Generate downloadable tax invoice text
    const invoiceContent = `=======================================================
               VELORIX TECHNOLOGIES - FORGEOS
                   OFFICIAL TAX INVOICE
=======================================================
Invoice Number : ${inv.invoiceNumber || inv.id}
Transaction ID : ${inv.id}
Date Issued    : ${new Date(inv.date).toLocaleDateString()}
Status         : ${inv.status}
Plan Subscribed: ${inv.tier || data?.currentPlan || 'ForgeOS Subscription'}
Billing Cycle  : ${inv.billingCycle || data?.billingCycle || 'monthly'}
Amount Paid    : ${inv.amount} ${inv.currency || currency}
Payment Gateway: Razorpay PG (Secured & Verified)

-------------------------------------------------------
Bill To:
Workspace ID   : ${activeWorkspaceId}
Organization   : Velorix Technologies Workspace
-------------------------------------------------------

Thank you for building high-performance cloud apps with ForgeOS!
Support: billing@velorix.com | https://forgeos.velorix.com
=======================================================`;

    const blob = new Blob([invoiceContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${inv.invoiceNumber || inv.id}-receipt.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Receipt ${inv.invoiceNumber || inv.id} downloaded successfully.`, 'success');
  };

  if (loading || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-sm text-zinc-400">Loading ForgeOS billing and subscription details...</p>
      </div>
    );
  }

  const currentTierNormalized = (data.tier || data.currentPlan || '').toLowerCase();

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        title="Billing & Subscriptions"
        description="Production Razorpay-powered billing system, automated entitlement quotas for AI tokens, team seats, and CI build minutes."
      />

      {/* Toast notifications */}
      {toastNotice && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-center justify-between transition-all duration-300 shadow-lg ${
            toastNotice.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : toastNotice.type === 'error'
              ? 'bg-red-500/10 border-red-500/30 text-red-300'
              : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
          }`}
        >
          <div className="flex items-center gap-3">
            {toastNotice.type === 'success' && <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />}
            {toastNotice.type === 'error' && <AlertTriangle size={18} className="text-red-400 shrink-0" />}
            {toastNotice.type === 'info' && <Sparkles size={18} className="text-indigo-400 shrink-0" />}
            <span className="font-medium leading-relaxed">{toastNotice.message}</span>
          </div>
          <button
            onClick={() => setToastNotice(null)}
            className="text-zinc-400 hover:text-white p-1 ml-4 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Current Plan Overview Hero */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/60 via-zinc-900 to-zinc-950 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <Sparkles size={12} className="text-indigo-400" />
                Active Subscription
              </span>
              {data.cancelAtPeriodEnd ? (
                <span className="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Cancels at period end
                </span>
              ) : (
                <span className="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Check size={12} /> Auto-renewing
                </span>
              )}
              <span className="px-2.5 py-1 text-[11px] font-medium rounded-full bg-zinc-800 text-zinc-400">
                Razorpay Protected
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <h2 className="text-3xl font-black tracking-tight text-white">{data.currentPlan}</h2>
              {data.billingCycle && (
                <span className="text-sm font-medium text-zinc-400 capitalize">
                  ({data.billingCycle} billing)
                </span>
              )}
            </div>

            <p className="text-xs md:text-sm text-zinc-300 leading-relaxed">
              {currentTierNormalized.includes('enterprise')
                ? 'Dedicated enterprise capacity, custom AI token routing, 100+ team seats, and 24/7 SLA.'
                : currentTierNormalized.includes('team')
                ? 'Expanded team collaboration with 30 seats, 15M AI tokens, and audit governance.'
                : currentTierNormalized.includes('pro')
                ? 'High-performance cloud workspace with 15 seats, 5M AI tokens, and automated pipelines.'
                : 'Free developer sandbox with essential features and 1M AI tokens.'}
            </p>

            {data.renewalDate && (
              <div className="flex items-center gap-2 text-xs text-zinc-400 pt-1">
                <Clock size={14} className="text-indigo-400" />
                <span>
                  {data.cancelAtPeriodEnd ? 'Access ends on:' : 'Next renewal date:'}{' '}
                  <strong className="text-zinc-200">{new Date(data.renewalDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</strong>
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => {
                const el = document.getElementById('pricing-plans-section');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="primary-button px-5 py-2.5 text-xs font-semibold flex items-center gap-2 shadow-lg hover:shadow-indigo-500/25 transition-all"
            >
              <Zap size={14} /> Upgrade / Change Tier
            </button>
            {!currentTierNormalized.includes('starter') && !data.cancelAtPeriodEnd && (
              <button
                onClick={() => setShowCancelModal(true)}
                className="quiet-button px-4 py-2.5 text-xs text-zinc-400 hover:text-red-400 border border-zinc-800 hover:border-red-500/30 transition-colors"
              >
                Cancel Renewal
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Real-Time Entitlement Usage Gauges */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Cpu size={16} className="text-indigo-400" /> Real-Time Entitlements & Quotas
          </h3>
          <span className="text-xs text-zinc-400">Enforced by ForgeOS Database Entitlement Engine</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Team Seats */}
          <div className="panel p-5 rounded-xl border border-zinc-800 bg-zinc-900/70 hover:border-zinc-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Users size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Team Seats</div>
                  <div className="text-[11px] text-zinc-400">Active collaborators</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm font-extrabold text-white">
                  {data.seatsUsed} <span className="text-zinc-500 font-normal">/ {data.seatsTotal}</span>
                </div>
                <div className="text-[10px] text-indigo-400 font-medium">
                  {Math.round((data.seatsUsed / Math.max(1, data.seatsTotal)) * 100)}% utilized
                </div>
              </div>
            </div>
            <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800/80">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, (data.seatsUsed / Math.max(1, data.seatsTotal)) * 100)}%` }}
              />
            </div>
          </div>

          {/* AI Tokens */}
          <div className="panel p-5 rounded-xl border border-zinc-800 bg-zinc-900/70 hover:border-zinc-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                  <Sparkles size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">AI Token Quota</div>
                  <div className="text-[11px] text-zinc-400">Monthly LLM tokens</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm font-extrabold text-white">
                  {(data.aiTokensUsed / 1_000_000).toFixed(2)}M <span className="text-zinc-500 font-normal">/ {(data.aiTokensLimit / 1_000_000).toFixed(0)}M</span>
                </div>
                <div className="text-[10px] text-purple-400 font-medium">
                  {Math.round((data.aiTokensUsed / Math.max(1, data.aiTokensLimit)) * 100)}% utilized
                </div>
              </div>
            </div>
            <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800/80">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, (data.aiTokensUsed / Math.max(1, data.aiTokensLimit)) * 100)}%` }}
              />
            </div>
          </div>

          {/* CI Build Minutes */}
          <div className="panel p-5 rounded-xl border border-zinc-800 bg-zinc-900/70 hover:border-zinc-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Zap size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">CI Build Minutes</div>
                  <div className="text-[11px] text-zinc-400">Automated runner time</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm font-extrabold text-white">
                  {data.buildMinutesUsed.toLocaleString()} <span className="text-zinc-500 font-normal">/ {data.buildMinutesLimit.toLocaleString()}</span>
                </div>
                <div className="text-[10px] text-emerald-400 font-medium">
                  {Math.round((data.buildMinutesUsed / Math.max(1, data.buildMinutesLimit)) * 100)}% utilized
                </div>
              </div>
            </div>
            <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800/80">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, (data.buildMinutesUsed / Math.max(1, data.buildMinutesLimit)) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Plan Selection Cards Section */}
      <div id="pricing-plans-section" className="space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-400" /> ForgeOS Subscription Plans
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Select a tier to initiate real-time Razorpay checkout. Payments processed with HMAC signature verification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Currency toggle */}
            <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl p-1 text-xs">
              <button
                onClick={() => setCurrency('INR')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  currency === 'INR'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                ₹ INR
              </button>
              <button
                onClick={() => setCurrency('USD')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  currency === 'USD'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                $ USD
              </button>
            </div>

            {/* Monthly / Annual toggle */}
            <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl p-1 text-xs">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  billingCycle === 'monthly'
                    ? 'bg-zinc-800 text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                  billingCycle === 'annual'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>Annual</span>
                <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold">
                  Save 25%
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLANS.map((plan) => {
            const isCurrent = currentTierNormalized.includes(plan.name.toLowerCase());
            const isTarget = checkoutTier === plan.tier;
            const price =
              currency === 'INR'
                ? billingCycle === 'annual'
                  ? Math.round(plan.priceInrAnnual / 12)
                  : plan.priceInrMonthly
                : billingCycle === 'annual'
                ? Math.round(plan.priceUsdAnnual / 12)
                : plan.priceUsdMonthly;

            const currencySymbol = currency === 'INR' ? '₹' : '$';

            return (
              <div
                key={plan.tier}
                className={`relative panel p-6 rounded-2xl border flex flex-col justify-between transition-all duration-300 ${
                  isCurrent
                    ? 'border-indigo-500/80 bg-gradient-to-b from-indigo-950/40 via-zinc-900 to-zinc-900 shadow-xl ring-1 ring-indigo-500/30'
                    : plan.isPopular
                    ? 'border-indigo-500/40 bg-zinc-900/90 shadow-lg hover:border-indigo-500/70 hover:shadow-indigo-500/10'
                    : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                }`}
              >
                {/* Header Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-base font-extrabold text-white">{plan.name}</span>
                  {plan.badge && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide uppercase ${
                        plan.isPopular
                          ? 'bg-indigo-500 text-white'
                          : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  )}
                </div>

                {/* Price Display */}
                <div className="mb-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">
                      {price === 0 ? 'Free' : `${currencySymbol}${price.toLocaleString()}`}
                    </span>
                    {price > 0 && (
                      <span className="text-xs text-zinc-400 font-medium">/ month</span>
                    )}
                  </div>
                  {billingCycle === 'annual' && price > 0 && (
                    <p className="text-[11px] text-emerald-400 mt-1 font-medium">
                      Billed {currencySymbol}
                      {(currency === 'INR' ? plan.priceInrAnnual : plan.priceUsdAnnual).toLocaleString()}{' '}
                      annually
                    </p>
                  )}
                  <p className="text-xs text-zinc-400 mt-2 min-h-[36px]">{plan.description}</p>
                </div>

                {/* Quotas Summary */}
                <div className="py-3 my-2 border-y border-zinc-800/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Team Seats</span>
                    <strong className="text-zinc-200 font-mono">{plan.seats} seats</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">AI Tokens</span>
                    <strong className="text-purple-300 font-mono">{plan.tokens}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">CI Build Mins</span>
                    <strong className="text-emerald-300 font-mono">{plan.ciMinutes.toLocaleString()} mins</strong>
                  </div>
                </div>

                {/* Features List */}
                <ul className="space-y-2 text-xs text-zinc-300 mb-6 flex-1">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Action Button */}
                <div>
                  {isCurrent ? (
                    <button
                      disabled
                      className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center justify-center gap-2 cursor-default"
                    >
                      <Check size={14} /> Current Workspace Plan
                    </button>
                  ) : plan.priceInrMonthly === 0 ? (
                    <button
                      disabled
                      className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-zinc-800 text-zinc-400 cursor-not-allowed"
                    >
                      Default Tier
                    </button>
                  ) : (
                    <button
                      onClick={() => handleRazorpayCheckout(plan)}
                      disabled={processingCheckout}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md ${
                        plan.isPopular
                          ? 'primary-button bg-indigo-600 hover:bg-indigo-500 text-white'
                          : 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700'
                      }`}
                    >
                      {processingCheckout && isTarget ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Opening Razorpay...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={14} />
                          <span>Subscribe via Razorpay</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Security & Invoice History Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
        {/* Payment Gateway & Security */}
        <div className="panel p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 space-y-5">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <CreditCard size={16} className="text-indigo-400" /> Payment & Security
            </h4>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {config?.isLive ? 'RAZORPAY LIVE' : 'RAZORPAY TEST'}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">Supported Methods</span>
              <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[10px] font-mono">UPI / Cards / Netbanking</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Accepts Google Pay, PhonePe, Paytm, RuPay, Visa, Mastercard, and Indian Netbanking via Razorpay.
            </p>
          </div>

          <div className="space-y-2 text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-indigo-400 shrink-0" />
              <span>256-Bit TLS End-to-End Encryption</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-indigo-400 shrink-0" />
              <span>RBI / PCI-DSS Level 1 Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-indigo-400 shrink-0" />
              <span>Server-side HMAC-SHA256 Signature Verification</span>
            </div>
          </div>
        </div>

        {/* Invoice & Transaction History */}
        <div className="lg:col-span-2 panel p-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Download size={16} className="text-indigo-400" /> Invoice & Payment History
              </h4>
              <p className="text-xs text-zinc-400 mt-0.5">
                Official GST / Tax invoices and transaction records stored in your workspace.
              </p>
            </div>
            <span className="text-xs font-mono text-zinc-400">
              {data.invoiceHistory?.length || 0} invoices
            </span>
          </div>

          {data.invoiceHistory && data.invoiceHistory.length > 0 ? (
            <div className="divide-y divide-zinc-800 overflow-x-auto text-xs">
              {data.invoiceHistory.map((inv) => (
                <div key={inv.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="font-mono font-bold text-white flex items-center gap-2">
                      <span>{inv.invoiceNumber || inv.id}</span>
                      {inv.tier && (
                        <span className="px-2 py-0.2 rounded bg-zinc-800 text-[10px] text-zinc-300 font-normal">
                          {inv.tier}
                        </span>
                      )}
                    </div>
                    <div className="text-zinc-500 text-[11px]">
                      {new Date(inv.date).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                      {inv.billingCycle && ` • ${inv.billingCycle}`}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-mono font-bold text-white text-sm">{inv.amount}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        inv.status === 'PAID'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}
                    >
                      {inv.status}
                    </span>
                    <button
                      onClick={() => handleDownloadInvoice(inv)}
                      className="quiet-button p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
                      title="Download Official Tax Receipt"
                    >
                      <Download size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-zinc-500 text-xs border border-dashed border-zinc-800 rounded-xl space-y-1">
              <p>No billing transactions found for this workspace.</p>
              <p className="text-zinc-600">Subscribe to any paid plan to generate your first invoice.</p>
            </div>
          )}
        </div>
      </div>

      {/* Sandbox Test Razorpay Checkout Modal */}
      {sandboxOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-indigo-500/50 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <Sparkles size={16} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    Razorpay Checkout
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      SANDBOX MODE
                    </span>
                  </h3>
                  <p className="text-[11px] text-zinc-400">Simulate Razorpay payment & instant quota activation</p>
                </div>
              </div>
              <button
                onClick={() => setSandboxOrder(null)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Order Summary */}
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Plan Upgrade:</span>
                <span className="font-bold text-white">{sandboxOrder.plan.name} Tier ({billingCycle})</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Total Due:</span>
                <span className="font-mono text-base font-extrabold text-indigo-400">
                  {currency === 'INR' ? '₹' : '$'}
                  {(currency === 'INR'
                    ? billingCycle === 'annual'
                      ? sandboxOrder.plan.priceInrAnnual
                      : sandboxOrder.plan.priceInrMonthly
                    : billingCycle === 'annual'
                    ? sandboxOrder.plan.priceUsdAnnual
                    : sandboxOrder.plan.priceUsdMonthly
                  ).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs border-t border-zinc-900 pt-2 font-mono text-[11px] text-zinc-500">
                <span>Order Reference:</span>
                <span>{sandboxOrder.order.orderId}</span>
              </div>
            </div>

            {/* Test Payment Methods */}
            <div className="space-y-2 text-xs">
              <div className="text-zinc-300 font-semibold flex items-center gap-1.5">
                <CreditCard size={14} className="text-indigo-400" /> Simulated Payment Methods
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 flex items-center gap-2">
                  <CheckCircle2 size={13} className="text-emerald-400" /> UPI (GPay/PhonePe)
                </div>
                <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 flex items-center gap-2">
                  <CheckCircle2 size={13} className="text-emerald-400" /> Credit / Debit Card
                </div>
              </div>
            </div>

            {/* Notice for Live Razorpay */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 leading-relaxed">
              💡 <strong>Production note:</strong> To open the official live Razorpay Checkout modal for real customer UPI and cards, set <code className="px-1 py-0.5 bg-black/40 rounded text-amber-200 font-mono">FORGEOS_RAZORPAY_KEY_ID</code> and <code className="px-1 py-0.5 bg-black/40 rounded text-amber-200 font-mono">FORGEOS_RAZORPAY_KEY_SECRET</code> in your Render Environment Variables.
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSandboxOrder(null)}
                className="quiet-button px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSandboxPaymentSubmit}
                disabled={processingCheckout}
                className="primary-button px-5 py-2 text-xs font-bold flex items-center gap-2 shadow-lg"
              >
                {processingCheckout ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={14} />
                    <span>Complete Test Payment</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Subscription Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <AlertTriangle size={18} className="text-amber-400" /> Cancel Subscription Renewal
              </h3>
              <button onClick={() => setShowCancelModal(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2 text-xs text-zinc-300">
              <p>
                Are you sure you want to cancel the renewal for <strong className="text-white">{data.currentPlan}</strong>?
              </p>
              <ul className="list-disc pl-5 space-y-1 text-zinc-400 text-[11px]">
                <li>Your subscription will remain active until the end of the current billing cycle.</li>
                <li>Your elevated quotas ({data.seatsTotal} seats, {(data.aiTokensLimit / 1_000_000).toFixed(0)}M tokens) remain usable until expiration.</li>
                <li>You will not be billed on the next renewal date.</li>
              </ul>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                onClick={() => setShowCancelModal(false)}
                className="quiet-button px-4 py-2 text-xs"
              >
                Keep Subscription
              </button>
              <button
                onClick={handleCancelSubscription}
                disabled={canceling}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-red-600 hover:bg-red-500 text-white flex items-center gap-2"
              >
                {canceling ? <Loader2 size={14} className="animate-spin" /> : <AlertTriangle size={14} />}
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
