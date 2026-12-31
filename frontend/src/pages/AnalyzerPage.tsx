import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, Swords, Trash2, UploadCloud } from 'lucide-react';
import { api, downloadUrl } from '../api';
import { useAuth } from '../context/AuthContext';
import type { ResearchPaper } from '../types';

export function AnalyzerPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [papers, setPapers] = useState<ResearchPaper[]>([]);
  const [selected, setSelected] = useState<ResearchPaper | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function loadPapers(selectId?: number) {
    try {
      const data = await api<{ papers: ResearchPaper[] }>('/api/analyzer/papers');
      setPapers(data.papers);
      if (selectId) {
        const found = data.papers.find((p) => p.id === selectId);
        if (found) {
          setSelected(found);
          return;
        }
      }
      setSelected((prev) => {
        if (prev) {
          const match = data.papers.find((p) => p.id === prev.id);
          if (match) return match;
        }
        return data.papers[0] || null;
      });
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    void loadPapers();
  }, []);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const data = await api<{ paper: ResearchPaper }>('/api/analyzer/papers/upload', {
        method: 'POST',
        body: form,
      });
      await loadPapers(data.paper.id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  async function handleDelete(paper: ResearchPaper) {
    if (!confirm(`Delete "${paper.title}"?`)) return;
    try {
      await api(`/api/analyzer/papers/${paper.id}`, { method: 'DELETE' });
      await loadPapers();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function selectSample(keyword: string) {
    const found = papers.find((p) => p.title.toLowerCase().includes(keyword.toLowerCase()));
    if (found) setSelected(found);
  }

  return (
    <div className="animate-fade-up space-y-5 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            📄 AI Research Paper Analyzer
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Upload any academic PDF to extract summaries, objectives, methodology, keywords & takeaways (100% free local parser).
          </p>
        </div>
        <Link
          to="/"
          className="rounded-full border border-sky-300 bg-white px-4 py-2 text-sm font-bold text-sky-700 hover:bg-sky-50 dark:border-cyan-500/40 dark:bg-slate-900 dark:text-cyan-300"
        >
          ← Hub
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Sidebar: Saved History */}
        <aside className="hud-panel p-4 lg:col-span-4 xl:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-bold">📚 Saved History</h2>
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-700 dark:bg-cyan-500/20 dark:text-cyan-300">
              {papers.length}
            </span>
          </div>

          <div className="space-y-2">
            {papers.map((p) => {
              const active = selected?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelected(p)}
                  className={`w-full rounded-2xl border p-3 text-left transition ${
                    active
                      ? 'border-blue-500 bg-blue-50 dark:border-cyan-400 dark:bg-cyan-500/15'
                      : 'border-sky-200/80 bg-white/70 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-900/60'
                  }`}
                >
                  <div className="line-clamp-2 text-sm font-bold">{p.title}</div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      {p.pageCount} pages • {p.fileSizeLabel}
                    </span>
                    {p.isSample && (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                        Sample
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Main Column */}
        <div className="space-y-5 lg:col-span-8 xl:col-span-9">
          {/* Upload Box */}
          <div className="hud-panel p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">Upload PDF Research Paper</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => selectSample('attention')}
                  className="rounded-full border border-sky-300 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700 hover:bg-sky-100 dark:border-cyan-500/40 dark:bg-cyan-500/10 dark:text-cyan-300"
                >
                  Sample: Transformer
                </button>
                <button
                  onClick={() => selectSample('rag')}
                  className="rounded-full border border-purple-300 bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 hover:bg-purple-100 dark:border-purple-500/40 dark:bg-purple-500/10 dark:text-purple-300"
                >
                  Sample: RAG
                </button>
              </div>
            </div>

            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sky-400 bg-sky-50/60 px-4 py-7 text-center transition hover:bg-sky-100/60 disabled:opacity-60 dark:border-cyan-500/50 dark:bg-slate-900/60 dark:hover:bg-slate-800/70"
            >
              <UploadCloud className="mb-2 h-8 w-8 text-sky-500 dark:text-cyan-400" />
              <span className="font-display text-base font-bold">
                {uploading ? 'Analyzing PDF locally...' : '📤 Click to Upload Academic PDF'}
              </span>
              <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Only .pdf files • Free local text extraction (no API key needed) • Max 25MB
              </span>
            </button>

            {error && (
              <div className="mt-3 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300">
                {error}
              </div>
            )}
          </div>

          {/* Analysis Result Card */}
          {selected && (
            <article className="hud-panel space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sky-200/80 pb-4 dark:border-slate-700/80">
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                      ANALYZED
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {selected.pageCount} pages • {selected.fileSizeLabel}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-bold">{selected.title}</h2>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                    {selected.authors}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => navigate(`/play?mode=boss&paperId=${selected.id}`)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 px-3.5 py-1.5 text-xs font-bold text-white shadow hover:brightness-110"
                  >
                    <Swords className="h-3.5 w-3.5" /> Battle This Paper
                  </button>
                  {selected.hasDownload && (
                    <a
                      href={downloadUrl(`/api/analyzer/papers/${selected.id}/download`)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100 dark:border-cyan-500/40 dark:bg-cyan-500/15 dark:text-cyan-300"
                    >
                      <Download className="h-3.5 w-3.5" /> PDF
                    </a>
                  )}
                  {(!selected.isSample || user?.role === 'admin') && (
                    <button
                      onClick={() => handleDelete(selected)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  )}
                </div>
              </div>

              {/* Keywords */}
              <div>
                <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  🏷️ Important Keywords
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selected.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full bg-sky-100 px-3 py-1 font-mono text-xs font-bold text-sky-800 dark:bg-cyan-500/20 dark:text-cyan-300"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Summaries */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                  <h3 className="mb-1.5 font-display text-sm font-bold text-amber-800 dark:text-amber-300">
                    ⚡ Short Summary
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {selected.shortSummary}
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 dark:border-cyan-500/30 dark:bg-cyan-500/10">
                  <h3 className="mb-1.5 font-display text-sm font-bold text-sky-800 dark:text-cyan-300">
                    📖 Detailed Summary
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {selected.detailedSummary}
                  </p>
                </div>
              </div>

              {/* Structured Bullet Sections */}
              <div className="grid gap-4 md:grid-cols-2">
                <SectionList title="🎯 Research Objectives" items={selected.objectives} />
                <SectionList title="🔬 Methodology" items={selected.methodology} />
                <SectionList title="📊 Results & Conclusions" items={selected.results} />
                <SectionList title="💡 Key Takeaways" items={selected.takeaways} />
              </div>

              {/* Glossary */}
              {selected.terms.length > 0 && (
                <div className="rounded-2xl border border-purple-200 bg-purple-50/70 p-4 dark:border-purple-500/30 dark:bg-purple-500/10">
                  <h3 className="mb-3 font-display text-sm font-bold text-purple-800 dark:text-purple-300">
                    📘 Difficult Technical Terms (Simple Explanations)
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {selected.terms.map((t) => (
                      <div
                        key={t.term}
                        className="rounded-xl bg-white/80 p-3 dark:bg-slate-900/70"
                      >
                        <div className="text-sm font-bold text-purple-700 dark:text-purple-300">
                          {t.term}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {t.definition}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

function SectionList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-2xl border border-sky-200/80 bg-white/70 p-4 dark:border-slate-700/80 dark:bg-slate-900/60">
      <h3 className="mb-2 font-display text-sm font-bold">{title}</h3>
      <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-1 text-xs text-sky-500 dark:text-cyan-400">●</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
