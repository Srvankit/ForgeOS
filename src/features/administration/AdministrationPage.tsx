import { useState, useEffect } from 'react';
import { Users, UserPlus, ScrollText } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { getAdminMock } from '../../services/mocks/handlers';
import type { AdminSummary } from '../../services/api/types';

export function AdministrationPage() {
  const [data, setData] = useState<AdminSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminMock().then((res) => {
      setData(res);
      setLoading(false);
    });
  }, []);

  if (loading || !data) {
    return <div className="panel p-8 text-center text-zinc-400">Loading admin panel...</div>;
  }

  return (
    <>
      <PageHeader
        title="Administration & Governance"
        description="Role-based access control (RBAC), team user management, and enterprise audit logs."
      />

      <div className="space-y-6">
        {/* Members Table */}
        <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Users size={16} className="text-indigo-400" /> Team Members & RBAC Roles
            </h3>
            <button className="primary-button inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium">
              <UserPlus size={14} /> Invite Member
            </button>
          </div>

          <div className="divide-y divide-zinc-800 text-xs">
            {data.members.map((member) => (
              <div key={member.userId} className="py-3 flex items-center justify-between">
                <div>
                  <strong className="text-white font-medium block">{member.name}</strong>
                  <span className="text-zinc-400 font-mono">{member.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-400 font-mono font-bold border border-indigo-500/20">
                    {member.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Logs */}
        <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ScrollText size={16} className="text-purple-400" /> Enterprise Audit Logs
          </h3>

          <div className="space-y-2 font-mono text-xs">
            {data.auditLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-indigo-400 font-bold">{log.actorEmail}</span>
                    <span className="text-zinc-500">performed</span>
                    <span className="text-emerald-400">{log.action}</span>
                  </div>
                  <span className="text-zinc-400 text-[11px] block">{log.resource}</span>
                </div>
                <span className="text-zinc-500 text-[10px]">{new Date(log.timestamp).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
