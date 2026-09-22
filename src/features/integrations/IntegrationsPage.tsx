import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Link2, X } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { integrationApi } from '../../services/api/client';
import type { IntegrationItem } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';

export function IntegrationsPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIntegration, setSelectedIntegration] = useState<IntegrationItem | null>(null);
  const [accountInput, setAccountInput] = useState('');

  useEffect(() => {
    if (!activeWorkspaceId) return;
    integrationApi.listIntegrations(activeWorkspaceId).then((res) => {
      setIntegrations(res);
      setLoading(false);
    });
  }, [activeWorkspaceId]);

  const openConnectModal = (item: IntegrationItem) => {
    setSelectedIntegration(item);
    setAccountInput(item.account !== '-' ? item.account : '');
  };

  const handleSaveConnection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIntegration) return;

    setIntegrations(
      integrations.map((item) =>
        item.id === selectedIntegration.id
          ? {
              ...item,
              status: 'CONNECTED',
              account: accountInput,
              lastSync: new Date().toISOString(),
            }
          : item
      )
    );
    setSelectedIntegration(null);
  };

  const handleDisconnect = (id: string) => {
    setIntegrations(
      integrations.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'DISCONNECTED',
              account: '-',
            }
          : item
      )
    );
  };

  return (
    <>
      <PageHeader
        title="Integrations & Webhooks"
        description="Connect GitHub, AWS, Slack, Jira, PagerDuty, and configure real-time event webhooks."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="panel p-8 text-center text-zinc-400 col-span-2">Loading integrations...</div>
        ) : (
          integrations.map((item) => (
            <div key={item.id} className="panel p-6 rounded-xl border border-zinc-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                    {item.category}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full border font-medium flex items-center gap-1 ${
                      item.status === 'CONNECTED'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-zinc-800 text-zinc-500 border-zinc-700'
                    }`}
                  >
                    {item.status === 'CONNECTED' ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                    {item.status}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-1">{item.name}</h3>
                <p className="text-xs text-zinc-400 font-mono">Account: {item.account}</p>
                {item.lastSync && (
                  <p className="text-[10px] text-zinc-500 mt-1">Last synced: {new Date(item.lastSync).toLocaleTimeString()}</p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between">
                <span className="text-[11px] text-zinc-500 font-mono">ID: {item.id}</span>
                {item.status === 'CONNECTED' ? (
                  <button
                    onClick={() => handleDisconnect(item.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
                  >
                    Disconnect
                  </button>
                ) : (
                  <button
                    onClick={() => openConnectModal(item)}
                    className="primary-button px-3 py-1.5 rounded-lg text-xs font-medium"
                  >
                    Connect Service
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Connect Modal */}
      {selectedIntegration && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Link2 size={16} className="text-indigo-400" /> Connect {selectedIntegration.name}
              </h3>
              <button onClick={() => setSelectedIntegration(null)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveConnection} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-medium mb-1">Organization / Account Handle</label>
                <input
                  type="text"
                  value={accountInput}
                  onChange={(e) => setAccountInput(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">OAuth Token / API Secret</label>
                <input
                  type="password"
                  placeholder="Enter a provider token"
                  autoComplete="new-password"
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedIntegration(null)}
                  className="quiet-button px-4 py-2"
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button px-4 py-2">
                  Authorize & Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
