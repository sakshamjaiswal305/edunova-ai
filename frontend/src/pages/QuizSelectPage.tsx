import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, ExternalLink, UploadCloud, X } from 'lucide-react';
import { api, downloadUrl } from '../api';
import type { ChapterCount, QuizFiltersPayload, TextbookItem } from '../types';

const BOARD_OPTIONS = [
  {
    id: 'CBSE',
    title: 'CBSE Board',
    emoji: '🏛️',
    subtitle: 'NCERT Syllabus • National Pattern',
    gradient: 'from-blue-500/20 to-cyan-500/10 border-blue-400 dark:border-cyan-500/50',
    badge: 'NCERT',
  },
  {
    id: 'GSEB',
    title: 'GSEB Board',
    emoji: '🦚',
    subtitle: 'Gujarat State Board • Gujarati + English',
    gradient: 'from-emerald-500/20 to-teal-500/10 border-emerald-400 dark:border-emerald-500/50',
    badge: 'Gujarat',
  },
  {
    id: 'ICSE',
    title: 'ICSE Board',
    emoji: '🎓',
    subtitle: 'CISCE Syllabus • Analytical & Literature',
    gradient: 'from-purple-500/20 to-fuchsia-500/10 border-purple-400 dark:border-purple-500/50',
    badge: 'CISCE',
  },
];

const SUBJECT_META: Record<string, { emoji: string; guj: string; gradient: string; desc: string }> = {
  Maths: {
    emoji: '🔢',
    guj: 'ગણિત',
    gradient: 'from-blue-500/20 to-indigo-500/10 border-blue-300 dark:border-blue-500/40',
    desc: 'Numbers, algebra, geometry & formulas',
  },
  Science: {
    emoji: '🔬',
    guj: 'વિજ્ઞાન',
    gradient: 'from-emerald-500/20 to-teal-500/10 border-emerald-300 dark:border-emerald-500/40',
    desc: 'Physics, chemistry, biology & space',
  },
  English: {
    emoji: '📚',
    guj: 'અંગ્રેજી',
    gradient: 'from-amber-500/20 to-orange-500/10 border-amber-300 dark:border-amber-500/40',
    desc: 'Grammar, vocabulary, voice & idioms',
  },
  'Social Studies': {
    emoji: '🌍',
    guj: 'સામાજિક વિજ્ઞાન',
    gradient: 'from-rose-500/20 to-pink-500/10 border-rose-300 dark:border-rose-500/40',
    desc: 'History, geography, civics & economics',
  },
  Gujarati: {
    emoji: '🦚',
    guj: 'ગુજરાતી',
    gradient: 'from-fuchsia-500/20 to-violet-500/10 border-fuchsia-300 dark:border-fuchsia-500/40',
    desc: 'ગુજરાતી વ્યાકરણ, સાહિત્ય અને શબ્દભંડોળ',
  },
  Hindi: {
    emoji: '🪔',
    guj: 'હિન્દી',
    gradient: 'from-orange-500/20 to-yellow-500/10 border-orange-300 dark:border-orange-500/40',
    desc: 'हिंदी व्याकरण, साहित्य और मुहावरे',
  },
  'Computer & AI': {
    emoji: '🤖',
    guj: 'કમ્પ્યુટર અને AI',
    gradient: 'from-purple-500/20 to-cyan-500/10 border-purple-300 dark:border-purple-500/40',
    desc: 'Coding, AI, RAG, Transformers & logic',
  },
};

export function QuizSelectPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<QuizFiltersPayload | null>(null);
  const [selectedBoard, setSelectedBoard] = useState<string>(
    () => localStorage.getItem('eduquest_board') || 'GSEB'
  );
  const [selectedMedium, setSelectedMedium] = useState<'English' | 'Gujarati'>(() =>
    localStorage.getItem('eduquest_medium') === 'Gujarati' ? 'Gujarati' : 'English'
  );
  const [selectedStd, setSelectedStd] = useState<string>('Std 10');
  const [selectedSubject, setSelectedSubject] = useState<string>('Maths');
  const [chapters, setChapters] = useState<ChapterCount[]>([]);
  const [textbooks, setTextbooks] = useState<TextbookItem[]>([]);
  const [limit, setLimit] = useState<number>(10);
  const [readingBook, setReadingBook] = useState<TextbookItem | null>(null);

  const chapterSectionRef = useRef<HTMLDivElement | null>(null);

  // Free Textbook PDF → MCQ Generator state
  const [genOpen, setGenOpen] = useState(false);
  const [genChapter, setGenChapter] = useState('');
  const [genCount, setGenCount] = useState(10);
  const [genBusy, setGenBusy] = useState(false);
  const [genMsg, setGenMsg] = useState<{ text: string; isError?: boolean } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Textbook PDF upload state (saved to Textbooks Library)
  const tbFileRef = useRef<HTMLInputElement | null>(null);
  const [tbBusy, setTbBusy] = useState(false);

  function loadFilters(board = selectedBoard, medium = selectedMedium) {
    const qs = new URLSearchParams({ board, medium });
    api<QuizFiltersPayload>(`/api/game/quiz/filters?${qs.toString()}`)
      .then((d) => setFilters(d))
      .catch(() => {});
  }

  function loadChaptersAndBooks(
    board = selectedBoard,
    std = selectedStd,
    subj = selectedSubject,
    medium = selectedMedium
  ) {
    const qs = new URLSearchParams({ board, medium, standard: std, subject: subj });
    api<{ chapters: ChapterCount[] }>(`/api/game/quiz/chapters?${qs.toString()}`)
      .then((d) => setChapters(d.chapters))
      .catch(() => setChapters([]));
    api<{ textbooks: TextbookItem[] }>(`/api/game/textbooks?${qs.toString()}`)
      .then((d) => setTextbooks(d.textbooks))
      .catch(() => setTextbooks([]));
  }

  useEffect(() => {
    localStorage.setItem('eduquest_board', selectedBoard);
    localStorage.setItem('eduquest_medium', selectedMedium);
    loadFilters(selectedBoard, selectedMedium);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBoard, selectedMedium]);

  useEffect(() => {
    loadChaptersAndBooks(selectedBoard, selectedStd, selectedSubject, selectedMedium);
  }, [selectedBoard, selectedStd, selectedSubject, selectedMedium]);

  const countFor = useMemo(() => {
    return (std: string, subj: string) => {
      if (!filters) return 0;
      return filters.counts
        .filter((c) => (std === 'ALL' || c.standard === std) && (subj === 'ALL' || c.subject === subj))
        .reduce((sum, c) => sum + c.count, 0);
    };
  }, [filters]);

  const matchingCount = countFor(selectedStd, selectedSubject);

  function launchQuiz(
    std = selectedStd,
    subj = selectedSubject,
    board = selectedBoard,
    chapter = 'ALL',
    overrideCount?: number
  ) {
    const cnt = overrideCount ?? countFor(std, subj);
    if (cnt === 0) return;
    const params = new URLSearchParams({ mode: 'quiz', board, medium: selectedMedium });
    if (std !== 'ALL') params.set('standard', std);
    if (subj !== 'ALL') params.set('subject', subj);
    if (chapter && chapter !== 'ALL') params.set('chapter', chapter);
    params.set('limit', String(Math.max(1, Math.min(limit, cnt))));
    navigate(`/play?${params.toString()}`);
  }

  function handleSelectSubject(subj: string) {
    setSelectedSubject(subj);
    setTimeout(() => {
      chapterSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }

  async function handlePdfMcqUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setGenBusy(true);
    setGenMsg(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('board', selectedBoard);
      form.append('medium', selectedMedium);
      form.append('standard', selectedStd === 'ALL' ? 'Std 10' : selectedStd);
      form.append('subject', selectedSubject === 'ALL' ? 'Science' : selectedSubject);
      form.append('chapter', genChapter.trim() || file.name.replace(/\.pdf$/i, ''));
      form.append('count', String(genCount));

      const res = await api<{
        added: number;
        board: string;
        standard: string;
        subject: string;
        chapter: string;
      }>('/api/analyzer/papers/generate-mcqs', { method: 'POST', body: form });
      setGenMsg({
        text: `Added ${res.added} new ${res.board} MCQs to ${res.standard} • ${res.subject} (Ch: ${res.chapter})!`,
      });
      setGenChapter('');
      loadFilters(selectedBoard);
      loadChaptersAndBooks(selectedBoard, selectedStd, selectedSubject);
    } catch (err) {
      setGenMsg({ text: (err as Error).message, isError: true });
    } finally {
      setGenBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function handleTextbookUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setTbBusy(true);
    setGenMsg(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('board', selectedBoard);
      form.append('standard', selectedStd);
      form.append('subject', selectedSubject);
      form.append('title', file.name.replace(/\.pdf$/i, ''));
      await api('/api/game/textbooks/upload', { method: 'POST', body: form });
      loadChaptersAndBooks(selectedBoard, selectedStd, selectedSubject);
    } catch (err) {
      setGenMsg({ text: (err as Error).message, isError: true });
    } finally {
      setTbBusy(false);
      if (tbFileRef.current) tbFileRef.current.value = '';
    }
  }

  return (
    <div className="animate-fade-up mx-auto max-w-6xl space-y-5 pb-28">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            ⚡ Chapter-Wise Quiz & Textbooks
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Select <strong>Board → Standard → Subject</strong> to view all <strong>Chapters</strong> & <strong>Official Free Textbooks</strong>!
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setGenOpen((o) => !o)}
            className="rounded-full border border-emerald-400 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
          >
            📄 Textbook PDF → MCQs (Free)
          </button>
          <Link
            to="/"
            className="rounded-full border border-sky-300 bg-white px-4 py-2 text-sm font-bold text-sky-700 hover:bg-sky-50 dark:border-cyan-500/40 dark:bg-slate-900 dark:text-cyan-300"
          >
            ← Hub
          </Link>
        </div>
      </div>

      {/* Step 1: 3-Board & Medium Selector */}
      <section className="hud-panel space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">1. Select Board & Medium</h2>
          {/* Crisp English / Gujarati Medium Toggle */}
          <div className="inline-flex items-center gap-1 rounded-2xl border-2 border-sky-200/90 bg-sky-50/90 p-1 shadow-inner dark:border-cyan-500/30 dark:bg-slate-900/90">
            <button
              onClick={() => setSelectedMedium('English')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                selectedMedium === 'English'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md'
                  : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-black tracking-wider ${
                  selectedMedium === 'English'
                    ? 'bg-white/20 text-white'
                    : 'bg-sky-200/70 text-sky-800 dark:bg-slate-700 dark:text-cyan-300'
                }`}
              >
                EN
              </span>
              <span>English Medium</span>
            </button>
            <button
              onClick={() => setSelectedMedium('Gujarati')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:text-sm ${
                selectedMedium === 'Gujarati'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md'
                  : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-black ${
                  selectedMedium === 'Gujarati'
                    ? 'bg-white/20 text-white'
                    : 'bg-emerald-200/70 text-emerald-800 dark:bg-slate-700 dark:text-emerald-300'
                }`}
              >
                ગુ
              </span>
              <span>ગુજરાતી માધ્યમ</span>
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>
            Active:{' '}
            <strong>{selectedBoard} Board</strong> •{' '}
            <strong>
              {selectedMedium === 'Gujarati' ? 'ગુજરાતી માધ્યમ (Gujarati Medium)' : 'English Medium'}
            </strong>
          </span>
          <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-bold text-blue-700 dark:bg-cyan-500/20 dark:text-cyan-300">
            {filters?.totalQuestions ?? 0} {selectedBoard} MCQs ({filters?.mediumCounts?.[selectedMedium] ?? 0} {selectedMedium}-native)
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {BOARD_OPTIONS.map((b) => {
            const active = selectedBoard === b.id;
            const specificCount = filters?.boardSpecificCounts?.[b.id] ?? 0;
            return (
              <button
                key={b.id}
                onClick={() => setSelectedBoard(b.id)}
                className={`rounded-2xl border-2 bg-gradient-to-br p-4 text-left transition hover:scale-[1.01] ${
                  b.gradient
                } ${active ? 'ring-4 ring-blue-500/60 shadow-lg dark:ring-cyan-400/60' : 'opacity-85 hover:opacity-100'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{b.emoji}</span>
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-800 dark:bg-slate-950/70 dark:text-white">
                    {active ? '✓ SELECTED' : b.badge}
                  </span>
                </div>
                <div className="mt-1.5 font-display text-lg font-bold">{b.title}</div>
                <p className="text-xs text-slate-700 dark:text-slate-300">{b.subtitle}</p>
                <div className="mt-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  +{specificCount} {b.id}-special Qs + NCERT Core
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Expandable Free Textbook PDF → MCQ Generator */}
      {genOpen && (
        <section className="hud-panel space-y-3 border-emerald-400/70 p-5">
          <h2 className="font-display text-lg font-bold">
            📄 Upload {selectedBoard} Chapter PDF → Auto Generate MCQs (₹0 Free)
          </h2>
          <div className="grid gap-2 sm:grid-cols-3">
            <input
              value={genChapter}
              onChange={(e) => setGenChapter(e.target.value)}
              placeholder="Chapter name (e.g. Force & Motion)"
              className="admin-input sm:col-span-2"
            />
            <select value={genCount} onChange={(e) => setGenCount(Number(e.target.value))} className="admin-input">
              <option value={5}>5 MCQs</option>
              <option value={10}>10 MCQs</option>
              <option value={15}>15 MCQs</option>
              <option value={20}>20 MCQs</option>
            </select>
          </div>
          <input ref={fileRef} type="file" accept=".pdf,application/pdf" onChange={handlePdfMcqUpload} className="hidden" />
          <button
            disabled={genBusy}
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50/70 py-3.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100/70 disabled:opacity-60 dark:border-emerald-500/50 dark:bg-emerald-500/10 dark:text-emerald-300"
          >
            <UploadCloud className="h-5 w-5" />
            {genBusy ? 'Generating MCQs locally...' : `Upload ${selectedBoard} Chapter PDF (.pdf)`}
          </button>
          {genMsg && (
            <div className={`rounded-xl border px-3 py-2 text-xs font-bold ${genMsg.isError ? 'border-rose-300 bg-rose-50 text-rose-700' : 'border-emerald-300 bg-emerald-50 text-emerald-700'}`}>
              {genMsg.text}
            </div>
          )}
        </section>
      )}

      {/* Step 2: Choose Standard */}
      <section className="hud-panel space-y-3 p-5">
        <h2 className="font-display text-lg font-bold">2. Select Standard ({selectedBoard})</h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedStd('ALL')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
              selectedStd === 'ALL'
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md'
                : 'border border-sky-200 bg-white text-slate-700 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            All ({countFor('ALL', 'ALL')})
          </button>
          {(filters?.standards || []).map((std) => {
            const cnt = countFor(std, 'ALL');
            const active = selectedStd === std;
            return (
              <button
                key={std}
                onClick={() => setSelectedStd(std)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md'
                    : 'border border-sky-200 bg-white text-slate-700 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {std} <span className="opacity-75">({cnt})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 3: Select Subject (shows Chapters & Textbooks right below!) */}
      <section className="hud-panel space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold">3. Select Subject</h2>
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <span className="text-slate-500 dark:text-slate-400">Quiz Length:</span>
            {[10, 20, 50, 100].map((n) => (
              <button
                key={n}
                onClick={() => setLimit(n)}
                className={`rounded-full px-2.5 py-1 transition ${
                  limit === n ? 'bg-amber-400 text-slate-950 shadow-sm' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(filters?.subjects || []).map((subj) => {
            const meta = SUBJECT_META[subj] || {
              emoji: '📖',
              guj: subj,
              gradient: 'from-cyan-500/20 to-blue-500/10 border-cyan-300 dark:border-cyan-500/40',
              desc: 'Quiz subject',
            };
            const cnt = countFor(selectedStd, subj);
            const active = selectedSubject === subj;
            return (
              <div
                key={subj}
                onClick={() => handleSelectSubject(subj)}
                className={`cursor-pointer rounded-2xl border-2 bg-gradient-to-br p-3.5 text-left transition hover:scale-[1.01] ${
                  meta.gradient
                } ${active ? 'ring-4 ring-blue-500/60 shadow-lg dark:ring-cyan-400/60' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{meta.emoji}</span>
                  <span className="rounded-full bg-white/90 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-800 dark:bg-slate-950/70 dark:text-white">
                    {cnt} Qs
                  </span>
                </div>
                <div className="mt-1.5 font-display text-base font-bold">
                  {selectedMedium === 'Gujarati' ? meta.guj : subj}
                </div>
                {selectedMedium === 'Gujarati' && meta.guj !== subj && (
                  <div className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                    ({subj})
                  </div>
                )}
                <div className="mt-2 flex items-center justify-between text-[11px] font-bold">
                  <span className="text-slate-600 dark:text-slate-300">
                    {active ? '✓ Chapters Below' : 'View Chapters →'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSubject(subj);
                      launchQuiz(selectedStd, subj, selectedBoard, 'ALL', cnt);
                    }}
                    className="rounded-full bg-white/90 px-2.5 py-0.5 text-blue-700 shadow-sm hover:bg-blue-600 hover:text-white dark:bg-slate-900 dark:text-cyan-300"
                  >
                    Play All
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Step 4: Chapter-wise Quiz & Official Free Textbooks */}
      <div ref={chapterSectionRef} className="grid gap-5 lg:grid-cols-12">
        {/* Chapter-wise MCQs */}
        <section className="hud-panel space-y-4 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                {selectedBoard} • {selectedStd} • {selectedSubject}
              </div>
              <h2 className="font-display text-xl font-bold">
                4. Chapter-Wise Questions ({chapters.length} Chapters)
              </h2>
            </div>
            <button
              onClick={() => launchQuiz(selectedStd, selectedSubject, selectedBoard, 'ALL', matchingCount)}
              className="rounded-full bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-1.5 text-xs font-bold text-white shadow hover:brightness-110"
            >
              ▶️ Play All Chapters ({matchingCount} Qs)
            </button>
          </div>

          {chapters.length === 0 ? (
            <p className="text-sm text-slate-500">No chapters found for this selection yet.</p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {chapters.map((ch) => (
                <button
                  key={ch.chapter}
                  onClick={() => launchQuiz(selectedStd, selectedSubject, selectedBoard, ch.chapter, ch.count)}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-white/85 p-3.5 text-left transition hover:scale-[1.01] hover:border-blue-500 dark:border-slate-700 dark:bg-slate-900/75 dark:hover:border-cyan-400"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-bold">{ch.chapter}</span>
                      {Number(ch.board_specific) > 0 && (
                        <span className="shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-[9px] font-extrabold text-blue-700 dark:bg-cyan-500/20 dark:text-cyan-300">
                          {selectedBoard}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] font-semibold text-sky-600 dark:text-cyan-400">
                      ▶️ Click to play MCQs
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 font-mono text-xs font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    {ch.count} Qs
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Official Free Textbooks & Uploaded PDFs */}
        <section className="hud-panel space-y-4 p-5 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                100% Free Official Portals + Your PDFs
              </div>
              <h2 className="font-display text-xl font-bold">
                <BookOpen className="mr-1.5 inline h-5 w-5" />
                Textbooks ({textbooks.length})
              </h2>
            </div>

            <input ref={tbFileRef} type="file" accept=".pdf,application/pdf" onChange={handleTextbookUpload} className="hidden" />
            <button
              disabled={tbBusy}
              onClick={() => tbFileRef.current?.click()}
              className="rounded-full border border-emerald-400 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              {tbBusy ? 'Uploading...' : '+ Upload PDF'}
            </button>
          </div>

          <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
            {textbooks.map((tb) => (
              <div
                key={tb.id}
                className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 dark:border-emerald-500/25 dark:bg-slate-900/70"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-extrabold text-blue-700 dark:bg-cyan-500/20 dark:text-cyan-300">
                    {tb.board}
                  </span>
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    {tb.subject}
                  </span>
                  {tb.source_type === 'uploaded_pdf' && (
                    <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-extrabold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
                      PDF • {tb.file_size_label}
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 text-sm font-bold">{tb.title}</h3>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{tb.description}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {tb.source_type === 'uploaded_pdf' ? (
                    <button
                      onClick={() => setReadingBook(tb)}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      📖 Read Textbook PDF
                    </button>
                  ) : (
                    <a
                      href={tb.external_url || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-3 py-1 text-xs font-bold text-white hover:bg-sky-700"
                    >
                      <ExternalLink className="h-3 w-3" /> Open Official Free Book
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Always-Visible Sticky Bottom Launch Bar */}
      <div className="sticky bottom-3 z-30">
        <div className="hud-panel flex flex-wrap items-center justify-between gap-3 border-blue-500/80 px-5 py-3 shadow-2xl dark:border-cyan-400/80">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-cyan-400">
              {selectedBoard} BOARD • {chapters.length} Chapters Available
            </div>
            <div className="font-display text-base font-bold sm:text-lg">
              {selectedStd} • {selectedSubject}{' '}
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                ({matchingCount} Qs)
              </span>
            </div>
          </div>

          <button
            disabled={matchingCount === 0}
            onClick={() => launchQuiz(selectedStd, selectedSubject, selectedBoard, 'ALL', matchingCount)}
            className="launch-btn px-8 py-2.5 text-sm sm:text-base disabled:opacity-50"
          >
            🎮 START QUIZ ({Math.min(limit, matchingCount)} Qs)
          </button>
        </div>
      </div>

      {/* Built-in Free In-App PDF Textbook Reader Modal */}
      {readingBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm">
          <div className="hud-panel flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold">📖 {readingBook.title}</h3>
                <p className="text-xs text-slate-500">
                  {readingBook.board} • {readingBook.standard} • {readingBook.subject}
                </p>
              </div>
              <button
                onClick={() => setReadingBook(null)}
                className="rounded-full bg-rose-100 p-2 text-rose-700 hover:bg-rose-200 dark:bg-rose-500/20 dark:text-rose-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <iframe
              title={readingBook.title}
              src={downloadUrl(`/api/game/textbooks/${readingBook.id}/view`)}
              className="h-full w-full rounded-2xl border border-sky-200 bg-white dark:border-slate-700"
            />
          </div>
        </div>
      )}
    </div>
  );
}
