import { useState, useEffect } from 'react';
import { Key, User, Copy, Check, RefreshCw, Bell, CheckCircle2, X, Shield, Users, Lock } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';

export function SettingsPage() {
  const [apiKey, setApiKey] = useState('forge_live_sk_902184918239018239081239');
  const [scimToken, setScimToken] = useState('scim_bearer_tok_84920492817293847291');
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedScim, setCopiedScim] = useState(false);
  const [name, setName] = useState(() => {
    try {
      const stored = localStorage.getItem('forgeos.user');
      if (stored) return JSON.parse(stored).name || 'Developer';
    } catch {
      // Ignore invalid localStorage payloads and use the default profile.
    }
    return 'Developer';
  });
  const [email, setEmail] = useState(() => {
    try {
      const stored = localStorage.getItem('forgeos.user');
      if (stored) return JSON.parse(stored).email || '';
    } catch {
      // Ignore invalid localStorage payloads and use the default profile.
    }
    return '';
  });
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  // Enterprise SSO state
  const [samlEnabled, setSamlEnabled] = useState(true);
  const [idpEntityId, setIdpEntityId] = useState('https://idp.okta.com/app/forgeos/exk892j1892/sso/saml');
  const [idpSsoUrl, setIdpSsoUrl] = useState('https://idp.okta.com/app/forgeos/exk892j1892/sso/saml/login');
  const [scimEnabled, setScimEnabled] = useState(true);
  const [auditRetentionDays, setAuditRetentionDays] = useState('365');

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
      // Ignore invalid localStorage payloads while hydrating profile settings.
    }
  }, []);

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const copyScimToken = () => {
    navigator.clipboard.writeText(scimToken);
    setCopiedScim(true);
    setTimeout(() => setCopiedScim(false), 2000);
  };

  const regenerateKey = () => {
    const newKey = `forge_live_sk_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    setApiKey(newKey);
    setToastNotice('New API key generated and activated. Please update your environment variables.');
    setTimeout(() => setToastNotice(null), 4000);
  };

  const regenerateScimToken = () => {
    const newTok = `scim_bearer_tok_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    setScimToken(newTok);
    setToastNotice('New SCIM Provisioning Bearer token generated. Please re-authenticate your IdP directory sync.');
    setTimeout(() => setToastNotice(null), 4000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { name, email, role: 'Admin' };
    localStorage.setItem('forgeos.user', JSON.stringify(updated));
    setToastNotice('Profile settings saved successfully.');
    setTimeout(() => setToastNotice(null), 3000);
  };

  const handleSaveEnterpriseSso = (e: React.FormEvent) => {
    e.preventDefault();
    setToastNotice('Enterprise SAML 2.0 & SCIM directory sync settings saved.');
    setTimeout(() => setToastNotice(null), 3500);
  };

  return (
    <>
      <PageHeader
        title="Settings & Preferences"
        description="Personal account details, Personal Access Tokens (API Keys), Enterprise SAML/SCIM SSO, and security."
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

        {/* Enterprise SAML 2.0 & SCIM */}
        <form onSubmit={handleSaveEnterpriseSso} className="panel p-6 rounded-xl border border-zinc-800 space-y-5">
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Shield size={16} className="text-cyan-400" /> Enterprise Single Sign-On (SAML 2.0 & OIDC)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Enforce centralized identity management with Okta, Azure Active Directory, or Google Workspace.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400">SAML SSO</span>
              <input
                type="checkbox"
                checked={samlEnabled}
                onChange={(e) => setSamlEnabled(e.target.checked)}
                className="w-4 h-4 accent-cyan-500 rounded"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-zinc-300 font-medium mb-1">IdP Entity ID / Metadata URL</label>
              <input
                type="text"
                value={idpEntityId}
                onChange={(e) => setIdpEntityId(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-zinc-300 font-medium mb-1">Single Sign-On (SSO) Endpoint URL</label>
              <input
                type="text"
                value={idpSsoUrl}
                onChange={(e) => setIdpSsoUrl(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Users size={14} className="text-indigo-400" /> SCIM 2.0 Automated User Provisioning
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-400">SCIM Directory Sync</span>
                <input
                  type="checkbox"
                  checked={scimEnabled}
                  onChange={(e) => setScimEnabled(e.target.checked)}
                  className="w-4 h-4 accent-indigo-500 rounded"
                />
              </div>
            </div>
            <p className="text-xs text-zinc-400">
              Directory sync endpoint: <code className="text-indigo-300 font-mono">https://api.forgeos.cloud/scim/v2</code>
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={scimToken}
                className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg font-mono text-xs text-indigo-300 focus:outline-none"
              />
              <button
                type="button"
                onClick={copyScimToken}
                className="quiet-button px-3 py-1.5 text-xs flex items-center gap-1.5 shrink-0"
              >
                {copiedScim ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                {copiedScim ? 'Copied' : 'Copy Token'}
              </button>
              <button
                type="button"
                onClick={regenerateScimToken}
                className="quiet-button px-3 py-1.5 text-xs flex items-center gap-1.5 text-zinc-400 hover:text-white shrink-0"
                title="Regenerate SCIM Token"
              >
                <RefreshCw size={13} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Lock size={14} className="text-emerald-400" /> Audit Logs Retention:
              <select
                value={auditRetentionDays}
                onChange={(e) => setAuditRetentionDays(e.target.value)}
                className="px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-white text-xs"
              >
                <option value="90">90 Days (Standard)</option>
                <option value="365">365 Days (SOC2 / HIPAA Compliance)</option>
                <option value="2555">7 Years (Financial Audit)</option>
              </select>
            </div>
            <button type="submit" className="primary-button px-4 py-2 text-xs font-medium">
              Update Enterprise SSO
            </button>
          </div>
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
              {copiedKey ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              {copiedKey ? 'Copied' : 'Copy'}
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
