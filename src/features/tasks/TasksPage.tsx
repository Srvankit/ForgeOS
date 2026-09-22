import { useState, useEffect, useCallback } from 'react';
import { Bot, Terminal, Plus, X, Search, Sparkles, Copy, Check } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { taskApi } from '../../services/api/client';
import type { AgentTask } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useWorkspaceEvents, type WorkspaceStreamEvent } from '../../hooks/useWorkspaceEvents';

export function TasksPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [tasks, setTasks] = useState<AgentTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<AgentTask | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);
  const [taskError, setTaskError] = useState('');

  // New task form
  const [taskTitle, setTaskTitle] = useState('');
  const [agentRole, setAgentRole] = useState<'RefactorAgent' | 'DocAgent' | 'SecurityAgent' | 'TestAgent'>('RefactorAgent');
  const [targetContext, setTargetContext] = useState('Whole Repository');

  useEffect(() => {
    if (!activeWorkspaceId) return;
    setLoading(true);
    taskApi.listTasks(activeWorkspaceId).then((res) => {
      setTasks(res);
      setLoading(false);
    });
  }, [activeWorkspaceId]);

  // Real-time SSE listener
  const handleWorkspaceEvent = useCallback((event: WorkspaceStreamEvent) => {
    if (event.type.startsWith('task:')) {
      const { taskId, progress, status, logs } = event.data as {
        taskId?: string;
        progress?: number;
        status?: AgentTask['status'];
        logs?: string;
      };
      if (!taskId) return;

      setTasks((prev) =>
        prev.map((t) => {
          if (t.id === taskId) {
            const updated = {
              ...t,
              progress: progress ?? t.progress,
              status: status ?? t.status,
              logs: logs ?? t.logs,
            };
            return updated;
          }
          return t;
        })
      );

      setSelectedTask((prev) => {
        if (prev && prev.id === taskId) {
          return {
            ...prev,
            progress: progress ?? prev.progress,
            status: status ?? prev.status,
            logs: logs ?? prev.logs,
          };
        }
        return prev;
      });
    }
  }, []);

  useWorkspaceEvents(handleWorkspaceEvent);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    setTaskError('');

    let createdId = '';
    try {
      const logs = `[INFO] Initialized ${agentRole} on target: ${targetContext}\n[INFO] Loading AST and symbol index...\n[INFO] Neural copilot thread spawned.`;
      const newTask = await taskApi.createTask(
        activeWorkspaceId,
        taskTitle,
        agentRole,
        'IN_PROGRESS',
        10,
        logs
      );

      createdId = newTask.id;
      setTasks((prev) => [newTask, ...prev]);
      setTaskTitle('');
      setShowModal(false);
    } catch (err) {
      setTaskError(err instanceof Error ? err.message : 'Unable to create task. Please try again.');
    }

    if (!createdId) return;
  };

  const copyLog = (logText: string) => {
    navigator.clipboard.writeText(logText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filtered = tasks.filter((t) => {
    const matchStatus = filterStatus === 'ALL' || t.status === filterStatus;
    const matchSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.agent.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <>
      <PageHeader
        title="Agent Tasks"
        description="Autonomous AI agent executions, background code refactoring jobs, and task logs."
      />

      <div className="space-y-6">
        {taskError && <div role="alert" className="text-sm text-red-400">{taskError}</div>}
        {/* Top Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Search tasks or agents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
              />
            </div>
            <div className="flex border border-zinc-800 rounded-lg overflow-hidden bg-zinc-900 text-xs">
              {['ALL', 'IN_PROGRESS', 'COMPLETED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-1.5 font-medium transition-colors ${
                    filterStatus === st
                      ? 'bg-indigo-600/20 text-indigo-400 font-bold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {st === 'ALL' ? 'All' : st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="primary-button inline-flex items-center gap-2 px-3 py-2 text-xs font-medium w-full sm:w-auto justify-center"
          >
            <Plus size={15} /> New Agent Task
          </button>
        </div>

        {/* Task Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {loading ? (
            <div className="panel p-8 text-center text-zinc-400 col-span-3">Loading tasks...</div>
          ) : filtered.length === 0 ? (
            <div className="panel p-8 text-center text-zinc-400 col-span-3">No matching agent tasks found.</div>
          ) : (
            filtered.map((task) => (
              <div
                key={task.id}
                onClick={() => setSelectedTask(task)}
                className="panel p-6 rounded-xl border border-zinc-800 hover:border-indigo-500/40 cursor-pointer transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-zinc-800 text-indigo-400 flex items-center gap-1">
                      <Bot size={12} /> {task.agent}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        task.status === 'COMPLETED'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : task.status === 'IN_PROGRESS'
                          ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 animate-pulse'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white mb-2">{task.title}</h3>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-4">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-400 pt-3 border-t border-zinc-800/80">
                  <span className="font-mono">{task.id}</span>
                  <span className="flex items-center gap-1 text-indigo-400 hover:underline">
                    <Terminal size={12} /> View Execution Log
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal for Logs */}
        {selectedTask && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-2xl w-full shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white">{selectedTask.title}</h3>
                  <span className="text-xs text-zinc-400 font-mono">Agent: {selectedTask.agent} | ID: {selectedTask.id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyLog(selectedTask.logs || '')}
                    className="quiet-button px-2.5 py-1 text-xs text-zinc-300 flex items-center gap-1"
                  >
                    {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    onClick={() => setSelectedTask(null)}
                    className="text-xs text-zinc-400 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="bg-zinc-950 p-4 rounded-lg font-mono text-xs text-emerald-400 h-64 overflow-y-auto whitespace-pre-wrap border border-zinc-800 leading-relaxed">
                {selectedTask.logs || 'No execution logs available.'}
              </div>
            </div>
          </div>
        )}

        {/* New Task Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles size={16} className="text-indigo-400" /> Dispatch New Agent Task
                </h3>
                <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
                <div>
                  <label className="block text-zinc-300 font-medium mb-1">Task Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Refactor auth controller to JWT"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 font-medium mb-1">Specialized Agent</label>
                  <select
                    value={agentRole}
                    onChange={(e) => setAgentRole(e.target.value as typeof agentRole)}
                    className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                  >
                    <option value="RefactorAgent">RefactorAgent (Code cleanup & modernization)</option>
                    <option value="DocAgent">DocAgent (OpenAPI specs & documentation)</option>
                    <option value="SecurityAgent">SecurityAgent (Vulnerability scans & fixes)</option>
                    <option value="TestAgent">TestAgent (Unit & integration test generator)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-300 font-medium mb-1">Target Context</label>
                  <select
                    value={targetContext}
                    onChange={(e) => setTargetContext(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                  >
                    <option value="Whole Repository">Whole Repository (AST Index)</option>
                    <option value="forgeos-backend">forgeos-backend (Java 21)</option>
                    <option value="forgeos-web">forgeos-web (React 18)</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="quiet-button px-4 py-2"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="primary-button px-4 py-2">
                    Dispatch Agent
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
