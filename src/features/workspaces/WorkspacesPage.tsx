import { useState, useEffect } from 'react';
import { Briefcase, Plus, Users, Shield, Key, CheckCircle2, ArrowRight } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { workspaceApi } from '../../services/api/client';
import type { WorkspaceItem } from '../../services/api/types';

export function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<WorkspaceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newWsName, setNewWsName] = useState('');

  useEffect(() => {
    workspaceApi.listWorkspaces().then((data) => {
      setWorkspaces(data);
      setLoading(false);
    });
  }, []);

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWsName.trim()) return;
    const newWs: WorkspaceItem = {
      id: `ws-${Date.now()}`,
      name: newWsName,
      slug: newWsName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      ownerId: 'user-1',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    setWorkspaces([...workspaces, newWs]);
    setNewWsName('');
    setShowModal(false);
  };

  return (
    <>
      <PageHeader
        title="Workspaces"
        description="Manage your organizational units, environments, and workspace access controls."
      />

      <div className="space-y-6">
        {/* Banner */}
        <div className="panel p-6 bg-gradient-to-r from-indigo-900/30 via-purple-900/20 to-zinc-900 border border-indigo-500/20 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs tracking-wider uppercase mb-1">
              <Briefcase size={14} /> Organization Hub
            </div>
            <h2 className="text-xl font-bold text-white">Engineering Workspaces</h2>
            <p className="text-sm text-zinc-400 mt-1 max-w-xl">
              Isolate project resources, API secrets, team permissions, and build environments across your enterprise teams.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="primary-button inline-flex items-center gap-2 px-4 py-2 text-sm font-medium"
          >
            <Plus size={16} /> Create Workspace
          </button>
        </div>

        {/* Workspaces List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading ? (
            <div className="panel p-8 text-center text-zinc-400 col-span-2">Loading workspaces...</div>
          ) : (
            workspaces.map((ws) => (
              <div key={ws.id} className="panel p-6 hover:border-indigo-500/40 transition-all rounded-xl relative group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold">
                      {ws.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-base">{ws.name}</h3>
                      <span className="text-xs text-zinc-400 font-mono">slug: {ws.slug}</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 text-xs rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1 font-medium">
                    <CheckCircle2 size={12} /> {ws.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-6 pt-4 border-t border-zinc-800 text-xs text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <Users size={14} className="text-zinc-500" />
                    <span>8 Members</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Shield size={14} className="text-zinc-500" />
                    <span>RBAC Active</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Key size={14} className="text-zinc-500" />
                    <span>12 Secrets</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end text-xs text-indigo-400 font-medium group-hover:translate-x-0.5 transition-transform cursor-pointer">
                  Manage Workspace Settings <ArrowRight size={14} className="ml-1" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Create Workspace</h3>
            <p className="text-xs text-zinc-400 mb-4">Set up a new isolated workspace for your team.</p>
            <form onSubmit={handleCreateWorkspace} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Workspace Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mobile Engineering"
                  value={newWsName}
                  onChange={(e) => setNewWsName(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button px-4 py-2 text-xs font-medium"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
