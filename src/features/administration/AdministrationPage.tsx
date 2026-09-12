import { useState, useEffect } from 'react';
import { Users, UserPlus, ScrollText, X, Trash2, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { adminApi } from '../../services/api/client';
import type { AdminSummary } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';

export function AdministrationPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [data, setData] = useState<AdminSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'ADMIN' | 'MEMBER'>('MEMBER');
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!activeWorkspaceId) return;
    adminApi.getAdmin(activeWorkspaceId).then((res) => {
      setData(res);
      setLoading(false);
    });
  }, [activeWorkspaceId]);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    if (data) {
      const newMember = {
        userId: `u-${Date.now()}`,
        name: inviteName || inviteEmail.split('@')[0],
        email: inviteEmail,
        role: inviteRole,
        joinedAt: new Date().toISOString(),
      };

      const newLog = {
        id: `log-${Date.now()}`,
        actorEmail: 'maya@velorix.com',
        action: 'workspace.member.invite',
        resource: `User: ${inviteEmail}`,
        timestamp: new Date().toISOString(),
        ipAddress: '192.168.1.100',
      };

      setData({
        ...data,
        members: [...data.members, newMember],
        auditLogs: [newLog, ...data.auditLogs],
      });
    }

    setToastNotice(`Invited ${inviteEmail} as ${inviteRole}. Invitation email dispatched.`);
    setInviteName('');
    setInviteEmail('');
    setShowInviteModal(false);
    setTimeout(() => setToastNotice(null), 4000);
  };

  const handleRemoveMember = (userId: string, email: string) => {
    if (data) {
      setData({
        ...data,
        members: data.members.filter((m) => m.userId !== userId),
      });
      setToastNotice(`Member ${email} removed from workspace.`);
      setTimeout(() => setToastNotice(null), 3000);
    }
  };

  if (loading || !data) {
    return <div className="panel p-8 text-center text-zinc-400">Loading admin panel...</div>;
  }

  return (
    <>
      <PageHeader
        title="Administration & Governance"
        description="Role-based access control (RBAC), team user management, and enterprise audit logs."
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
        {/* Members Table */}
        <div className="panel p-6 rounded-xl border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Users size={16} className="text-indigo-400" /> Team Members & RBAC Roles ({data.members.length})
            </h3>
            <button
              onClick={() => setShowInviteModal(true)}
              className="primary-button inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium"
            >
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
                  {member.role !== 'OWNER' && (
                    <button
                      onClick={() => handleRemoveMember(member.userId, member.email)}
                      className="quiet-button p-1.5 text-zinc-500 hover:text-red-400"
                      title="Remove member"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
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

          <div className="divide-y divide-zinc-800 font-mono text-xs">
            {data.auditLogs.map((log) => (
              <div key={log.id} className="py-3 flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-indigo-400 font-bold">{log.action}</span>
                    <span className="text-zinc-500">by {log.actorEmail}</span>
                  </div>
                  <p className="text-zinc-300">{log.resource}</p>
                </div>
                <div className="text-right text-[11px] text-zinc-500">
                  <div>{new Date(log.timestamp).toLocaleString()}</div>
                  <div>IP: {log.ipAddress}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Invite Member Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus size={16} className="text-indigo-400" /> Invite Team Member
              </h3>
              <button onClick={() => setShowInviteModal(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleInvite} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Robin Banks"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="engineer@velorix.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">RBAC Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as typeof inviteRole)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                >
                  <option value="MEMBER">MEMBER (Can create projects, view telemetry)</option>
                  <option value="ADMIN">ADMIN (Can deploy pipelines & manage configs)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="quiet-button px-4 py-2"
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button px-4 py-2">
                  Send Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
