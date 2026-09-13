import { useState, useEffect } from 'react';
import { Sparkles, Search, Clock, Tag, Plus, X, Copy, Check, FileText } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { documentationApi } from '../../services/api/client';
import type { DocArticle } from '../../services/api/types';
import { useWorkspace } from '../../context/WorkspaceContext';

export function DocumentationPage() {
  const { activeWorkspaceId } = useWorkspace();
  const [docs, setDocs] = useState<DocArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState<DocArticle | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // New doc form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Architecture');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (!activeWorkspaceId) return;
    documentationApi.getDocs(activeWorkspaceId).then((data) => {
      setDocs(data);
      if (data.length > 0) setSelectedDoc(data[0]);
      setLoading(false);
    });
  }, [activeWorkspaceId]);

  const handleCreateDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newDoc: DocArticle = {
      id: `doc-${Date.now()}`,
      title,
      category,
      snippet: content.slice(0, 100) + '...',
      content: content || `# ${title}\n\nDocumentation created via ForgeOS workspace.`,
      updatedAt: new Date().toISOString(),
      author: (JSON.parse(localStorage.getItem('forgeos.user') || '{}').name || 'You') + ' (You)',
    };

    setDocs([newDoc, ...docs]);
    setSelectedDoc(newDoc);
    setTitle('');
    setContent('');
    setShowModal(false);
  };

  const copyContent = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const categories = ['ALL', 'Architecture', 'Integrations', 'AI Engine'];

  const filtered = docs.filter((d) => {
    const matchCat = categoryFilter === 'ALL' || d.category === categoryFilter;
    const matchSearch =
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.snippet.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <>
      <PageHeader
        title="Documentation & Specs"
        description="AI auto-generated software specs, architecture guides, and team knowledge base."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left List */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Search documentation..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="primary-button p-2 text-xs flex items-center justify-center shrink-0"
              title="New Document"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                  categoryFilter === cat
                    ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {loading ? (
              <div className="panel p-4 text-center text-xs text-zinc-400">Loading docs...</div>
            ) : filtered.length === 0 ? (
              <div className="panel p-4 text-center text-xs text-zinc-400">No documents found.</div>
            ) : (
              filtered.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDoc(doc)}
                  className={`panel p-4 rounded-xl cursor-pointer transition-all border ${
                    selectedDoc?.id === doc.id
                      ? 'border-indigo-500 bg-indigo-950/20'
                      : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-semibold text-indigo-400 flex items-center gap-1">
                      <Tag size={11} /> {doc.category}
                    </span>
                    <span className="text-[10px] text-zinc-500">{doc.author}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{doc.title}</h4>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{doc.snippet}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Article Viewer */}
        <div className="lg:col-span-2">
          {selectedDoc ? (
            <div className="panel p-8 rounded-xl border border-zinc-800 space-y-6">
              <div className="border-b border-zinc-800 pb-4 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-indigo-400 font-semibold mb-2">
                    <Sparkles size={14} /> AI Synthesized Knowledge
                  </div>
                  <h2 className="text-2xl font-bold text-white">{selectedDoc.title}</h2>
                  <div className="flex items-center gap-4 text-xs text-zinc-400 mt-2">
                    <span>Author: {selectedDoc.author}</span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> Updated recently
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => copyContent(selectedDoc.content)}
                  className="quiet-button px-3 py-1.5 text-xs text-zinc-300 flex items-center gap-1.5"
                >
                  {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  {copied ? 'Copied' : 'Copy Markdown'}
                </button>
              </div>

              <div className="prose prose-invert max-w-none text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap font-mono p-4 rounded-xl bg-zinc-950/60 border border-zinc-900">
                {selectedDoc.content}
              </div>
            </div>
          ) : (
            <div className="panel p-12 text-center text-zinc-500">Select a document to read</div>
          )}
        </div>
      </div>

      {/* New Document Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText size={16} className="text-indigo-400" /> Create Technical Document
              </h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateDoc} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-medium mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Microservice Communication Standards"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white"
                >
                  <option value="Architecture">Architecture</option>
                  <option value="Integrations">Integrations</option>
                  <option value="AI Engine">AI Engine</option>
                  <option value="Security">Security</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1">Markdown Content</label>
                <textarea
                  rows={6}
                  placeholder="# Spec details..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white font-mono"
                  required
                />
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
                  Publish Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
