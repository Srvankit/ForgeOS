import { useState, useEffect } from 'react';
import {
  Folder,
  FolderOpen,
  FileCode,
  GitBranch,
  GitCommit,
  Copy,
  Check,
  X,
  Sparkles,
  Loader2,
  FileText
} from 'lucide-react';
import { repositoryApi } from '../../../services/api/client';
import type { GitFileNode, GitCommitItem, GitFileBlob } from '../../../services/api/types';

interface RepoFileViewerProps {
  repoId: string;
  repoName: string;
  defaultBranch?: string;
  onClose: () => void;
  onOpenPrModal: () => void;
}

export function RepoFileViewer({
  repoId,
  repoName,
  defaultBranch = 'main',
  onClose,
  onOpenPrModal,
}: RepoFileViewerProps) {
  const [activeTab, setActiveTab] = useState<'files' | 'commits'>('files');
  const [branch, setBranch] = useState(defaultBranch);
  const [tree, setTree] = useState<GitFileNode[]>([]);
  const [commits, setCommits] = useState<GitCommitItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>('src/index.ts');
  const [blob, setBlob] = useState<GitFileBlob | null>(null);
  const [loadingTree, setLoadingTree] = useState(true);
  const [loadingBlob, setLoadingBlob] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoadingTree(true);
    Promise.all([
      repositoryApi.getRepositoryTree(repoId, branch),
      repositoryApi.getRepositoryCommits(repoId, branch),
    ]).then(([t, c]) => {
      setTree(t);
      setCommits(c);
      setLoadingTree(false);
    });
  }, [repoId, branch]);

  useEffect(() => {
    if (!selectedFile) return;
    setLoadingBlob(true);
    repositoryApi.getRepositoryBlob(repoId, selectedFile, branch).then((b) => {
      setBlob(b);
      setLoadingBlob(false);
    });
  }, [repoId, selectedFile, branch]);

  const copyBlobContent = () => {
    if (!blob) return;
    navigator.clipboard.writeText(blob.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-5xl h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <FileCode size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">{repoName}</h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-mono flex items-center gap-1 border border-zinc-700">
                  <GitBranch size={11} /> {branch}
                </span>
              </div>
              <p className="text-xs text-zinc-400">Bi-directional Git Synchronizer · Live Code & Commits</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenPrModal}
              className="primary-button inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
            >
              <Sparkles size={13} /> Create AI PR
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 border-b border-zinc-800 flex items-center gap-4 bg-zinc-900/30 text-xs">
          <button
            onClick={() => setActiveTab('files')}
            className={`py-3 font-semibold flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'files'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Folder size={14} /> Repository Files
          </button>
          <button
            onClick={() => setActiveTab('commits')}
            className={`py-3 font-semibold flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'commits'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <GitCommit size={14} /> Commit History ({commits.length})
          </button>
        </div>

        {/* Main Content Pane */}
        <div className="flex-1 flex overflow-hidden">
          {activeTab === 'files' ? (
            <>
              {/* Left File Tree Sidebar */}
              <div className="w-64 border-r border-zinc-800 bg-zinc-950/60 p-3 overflow-y-auto space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 px-2">Files</span>
                {loadingTree ? (
                  <div className="p-4 text-xs text-zinc-500 flex items-center gap-2">
                    <Loader2 size={13} className="spin" /> Loading tree...
                  </div>
                ) : (
                  tree.map((node) => (
                    <button
                      key={node.path}
                      onClick={() => node.type === 'file' && setSelectedFile(node.path)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-2 transition-colors ${
                        selectedFile === node.path
                          ? 'bg-indigo-500/15 text-indigo-300 font-semibold'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                      }`}
                    >
                      {node.type === 'dir' ? (
                        <Folder size={14} className="text-amber-400 shrink-0" />
                      ) : (
                        <FileText size={14} className="text-indigo-400 shrink-0" />
                      )}
                      <span className="truncate">{node.name}</span>
                    </button>
                  ))
                )}
              </div>

              {/* Right Code Viewer Pane */}
              <div className="flex-1 flex flex-col bg-zinc-950 overflow-hidden">
                <div className="px-4 py-2 border-b border-zinc-800/80 bg-zinc-900/40 flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2 text-zinc-300">
                    <span className="text-indigo-400 font-bold">{selectedFile}</span>
                    {blob && <span className="text-zinc-500">({blob.language})</span>}
                  </div>
                  <button
                    onClick={copyBlobContent}
                    className="quiet-button px-2 py-1 text-[11px] flex items-center gap-1 text-zinc-400 hover:text-white"
                  >
                    {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="flex-1 p-4 overflow-auto font-mono text-xs text-zinc-300 bg-zinc-950/80">
                  {loadingBlob ? (
                    <div className="h-full flex items-center justify-center text-zinc-500 gap-2">
                      <Loader2 size={16} className="spin" /> Reading file stream...
                    </div>
                  ) : blob ? (
                    <pre className="leading-relaxed whitespace-pre-wrap">{blob.content}</pre>
                  ) : (
                    <div className="text-zinc-500">Select a file from the left sidebar to view contents.</div>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Commits View */
            <div className="flex-1 p-6 overflow-y-auto space-y-3 bg-zinc-950">
              {commits.map((c) => (
                <div
                  key={c.commitHash}
                  className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/40 flex items-center justify-between gap-4 hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mt-0.5">
                      <GitCommit size={15} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{c.message}</p>
                      <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono mt-1">
                        <span>{c.author}</span>
                        <span>·</span>
                        <span>{new Date(c.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs px-2.5 py-1 rounded bg-zinc-800 text-indigo-300 border border-zinc-700">
                    {c.commitHash}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
