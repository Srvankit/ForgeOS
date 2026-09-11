import { useState, useEffect } from 'react';
import { Sparkles, Search, Clock, Tag } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { getDocsMock } from '../../services/mocks/handlers';
import type { DocArticle } from '../../services/api/types';

export function DocumentationPage() {
  const [docs, setDocs] = useState<DocArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState<DocArticle | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getDocsMock().then((data) => {
      setDocs(data);
      if (data.length > 0) setSelectedDoc(data[0]);
      setLoading(false);
    });
  }, []);

  const filtered = docs.filter((d) =>
    d.title.toLowerCase().includes(search.toLowerCase()) ||
    d.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <PageHeader
        title="Documentation"
        description="AI auto-generated software specs, architecture guides, and team knowledge base."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left List */}
        <div className="space-y-4">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search documentation..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-2">
            {loading ? (
              <div className="panel p-4 text-center text-xs text-zinc-400">Loading docs...</div>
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
                    <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1">
                      <Tag size={12} /> {doc.category}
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
              <div className="border-b border-zinc-800 pb-4">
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

              <div className="prose prose-invert max-w-none text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                {selectedDoc.content}
              </div>
            </div>
          ) : (
            <div className="panel p-12 text-center text-zinc-500">Select a document to read</div>
          )}
        </div>
      </div>
    </>
  );
}
