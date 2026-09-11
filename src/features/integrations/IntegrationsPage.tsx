import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { getIntegrationsMock } from '../../services/mocks/handlers';
import type { IntegrationItem } from '../../services/api/types';

export function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getIntegrationsMock().then((res) => {
      setIntegrations(res);
      setLoading(false);
    });
  }, []);

  const toggleConnection = (id: string) => {
    setIntegrations(
      integrations.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'CONNECTED' ? 'DISCONNECTED' : 'CONNECTED',
              account: item.status === 'CONNECTED' ? '-' : 'connected-acc',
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
              </div>

              <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between">
                <span className="text-[11px] text-zinc-500 font-mono">ID: {item.id}</span>
                <button
                  onClick={() => toggleConnection(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    item.status === 'CONNECTED'
                      ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                      : 'primary-button'
                  }`}
                >
                  {item.status === 'CONNECTED' ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
