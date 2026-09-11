import { useState, useEffect } from 'react';
import { Bot, Terminal } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { getTasksMock } from '../../services/mocks/handlers';
import type { AgentTask } from '../../services/api/types';

export function TasksPage() {
  const [tasks, setTasks] = useState<AgentTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<AgentTask | null>(null);

  useEffect(() => {
    getTasksMock().then((res) => {
      setTasks(res);
      setLoading(false);
    });
  }, []);

  return (
    <>
      <PageHeader
        title="Agent Tasks"
        description="Autonomous AI agent executions, background code refactoring jobs, and task logs."
      />

      <div className="space-y-6">
        {/* Task Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {loading ? (
            <div className="panel p-8 text-center text-zinc-400 col-span-3">Loading tasks...</div>
          ) : (
            tasks.map((task) => (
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
                <button
                  onClick={() => setSelectedTask(null)}
                  className="text-xs text-zinc-400 hover:text-white"
                >
                  Close
                </button>
              </div>

              <div className="bg-zinc-950 p-4 rounded-lg font-mono text-xs text-emerald-400 h-64 overflow-y-auto whitespace-pre-wrap border border-zinc-800">
                {selectedTask.logs || 'No execution logs available.'}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
