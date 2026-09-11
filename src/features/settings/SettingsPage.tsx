import { useState, useEffect } from 'react';
import { Key, User, Copy, Check, RefreshCw, Bell, CheckCircle2, X } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';

export function SettingsPage() {
  const [apiKey, setApiKey] = useState('forge_live_sk_902184918239018239081239');
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('Maya Chen');
  const [email, setEmail] = useState('maya@velorix.com');
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  // Preference switches
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [deployWebhooks, setDeployWebhooks] = useState(true);
  const [securityScans, setSecurityScans] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('forgeos.user');
      if (stored) {
        const u = JSON.parse(stored);
        if (u.name) setName(u.name);
        if (u.email) setEmail(u.email);
      }
    } catch {
      // fallback
    }
  }, []);

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const regenerateKey = () => {
    const newKey = `forge_live_sk_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    setApiKey(newKey);
    setToastNotice('New API key generated and activated. Please update your environment variables.');
    setTimeout(() => setToastNotice(null), 4000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { name, email, role: 'Admin' };
    localStorage.setItem('forgeos.user', JSON.stringify(updated));
    setToastNotice('Profile settings saved successfully.');
    setTimeout(() => setToastNotice(null), 3000);
  };

  return (
    <>
      <PageHeader
        title="Settings & Preferences"
        description="Personal account details, Personal Access Tokens (API Keys), theme preferences, and security."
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

      <div className="space-y-6 max-w-4xl">
        {/* Profile Settings */}
        <form onSubmit={handleSaveProfile} className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <User size={16} className="text-indigo-400" /> User Profile
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          <button type="submit" className="primary-button px-4 py-2 text-xs font-medium">
            Save Profile Changes
          </button>
        </form>

        {/* API Tokens */}
        <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Key size={16} className="text-purple-400" /> Personal Access Token (API Key)
            </h3>
            <button
              onClick={regenerateKey}
              className="quiet-button px-3 py-1.5 text-xs flex items-center gap-1.5 text-zinc-300 hover:text-white"
            >
              <RefreshCw size={12} /> Regenerate Key
            </button>
          </div>
          <p className="text-xs text-zinc-400">Use this token to authenticate CLI tools and automated CI scripts with the ForgeOS API.</p>

          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={apiKey}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg font-mono text-xs text-indigo-400 focus:outline-none"
            />
            <button
              onClick={copyKey}
              className="quiet-button px-3 py-2 text-xs flex items-center gap-1.5 shrink-0"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Notifications & Security */}
        <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Bell size={16} className="text-blue-400" /> Notifications & Security Alerts
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80">
              <div>
                <strong className="text-white block">Email alerts for failed deployments</strong>
                <span className="text-zinc-400">Receive instantaneous notifications when a build pipeline fails</span>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 accent-indigo-500 rounded"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80">
              <div>
                <strong className="text-white block">Real-time webhook events</strong>
                <span className="text-zinc-400">Forward CI/CD status changes to linked Slack channels</span>
              </div>
              <input
                type="checkbox"
                checked={deployWebhooks}
                onChange={(e) => setDeployWebhooks(e.target.checked)}
                className="w-4 h-4 accent-indigo-500 rounded"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80">
              <div>
                <strong className="text-white block">Automated dependency vulnerability audits</strong>
                <span className="text-zinc-400">Trigger AI Agent security scans when new PRs are opened</span>
              </div>
              <input
                type="checkbox"
                checked={securityScans}
                onChange={(e) => setSecurityScans(e.target.checked)}
                className="w-4 h-4 accent-indigo-500 rounded"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
