import { useState } from 'react';
import { Key, ShieldCheck, User, Copy, Check } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';

export function SettingsPage() {
  const [apiKey] = useState('forge_live_sk_902184918239018239081239');
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('Maya Lin');
  const [email, setEmail] = useState('maya@velorix.com');

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <PageHeader
        title="Settings & Preferences"
        description="Personal account details, Personal Access Tokens (API Keys), theme preferences, and security."
      />

      <div className="space-y-6 max-w-4xl">
        {/* Profile Settings */}
        <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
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
          <button className="primary-button px-4 py-2 text-xs font-medium">Save Profile Changes</button>
        </div>

        {/* API Tokens */}
        <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Key size={16} className="text-purple-400" /> Personal Access Token (API Key)
          </h3>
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

        {/* Security & 2FA */}
        <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-400" /> Security & Two-Factor Authentication
          </h3>
          <div className="flex items-center justify-between">
            <div>
              <strong className="text-sm font-semibold text-white block">Authenticator App (2FA)</strong>
              <span className="text-xs text-zinc-400">Enabled with Google Authenticator</span>
            </div>
            <span className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
              Active
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
