import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import type { AvatarItem, BossItem, TextbookItem, WorldItem } from '../types';
import { AvatarDisplay } from '../components/AvatarDisplay';

type Tab = 'overview' | 'users' | 'worlds' | 'bosses' | 'questions' | 'avatars' | 'papers' | 'textbooks' | 'settings';

interface AdminStats {
  totalUsers: number;
  totalStudents: number;
  totalQuestions: number;
  totalWorlds: number;
  totalBosses: number;
  totalAvatars: number;
  totalPapers: number;
  totalAttempts: number;
  bossVictories: number;
}

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: 'student' | 'admin';
  xp: number;
  level: number;
  coins: number;
  streak: number;
  equipped_avatar: string;
}

interface AdminQuestion {
  id: number;
  world_id: number | null;
  world_name: string | null;
  board: string;
  medium?: string;
  standard: string;
  subject: string;
  chapter?: string;
  prompt: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  coin_reward: number;
  xp_reward: number;
  time_limit_sec: number;
}

const BOARD_SELECT_OPTIONS = ['ALL', 'CBSE', 'GSEB', 'ICSE'];

const STANDARD_OPTIONS = ['Std 1', 'Std 2', 'Std 3', 'Std 4', 'Std 5', 'Std 6', 'Std 7', 'Std 8', 'Std 9', 'Std 10', 'Std 11', 'Std 12', 'General'];
const SUBJECT_OPTIONS = ['Maths', 'Science', 'English', 'Social Studies', 'Computer & AI', 'Hindi', 'Gujarati', 'General Knowledge'];

interface AdminPaper {
  id: number;
  title: string;
  authors: string;
  file_name: string | null;
  file_size_label: string;
  page_count: number;
  is_sample: number;
  uploaded_by: string | null;
}

export function AdminPage() {
  const { user, openAuthModal, logout } = useAuth();
  const [tab, setTab] = useState<Tab>('overview');
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<Record<string, unknown>[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [worlds, setWorlds] = useState<WorldItem[]>([]);
  const [bosses, setBosses] = useState<BossItem[]>([]);
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [avatars, setAvatars] = useState<AvatarItem[]>([]);
  const [papers, setPapers] = useState<AdminPaper[]>([]);
  const [textbooks, setTextbooks] = useState<TextbookItem[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});

  // Forms
  const [newQ, setNewQ] = useState({
    board: 'CBSE',
    medium: 'English',
    standard: 'Std 8',
    subject: 'Maths',
    chapter: 'Core Chapter',
    prompt: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: 'A',
    explanation: '',
    coin_reward: 20,
    xp_reward: 30,
  });
  const [qFilterBoard, setQFilterBoard] = useState('FILTER_ALL');
  const [qFilterMedium, setQFilterMedium] = useState('ALL');
  const [qFilterStd, setQFilterStd] = useState('ALL');
  const [qFilterSubj, setQFilterSubj] = useState('ALL');
  const [newWorld, setNewWorld] = useState({
    name: '',
    subtitle: '',
    emoji: '🚀',
    theme_color: 'sky',
    action_label: 'Start World',
    action_type: 'quiz',
    boss_slug: '',
  });
  const [newBoss, setNewBoss] = useState({
    name: '',
    emoji: '👾',
    difficulty: 'Medium',
    max_hp: 125,
    damage_per_hit: 25,
    reward_coins: 150,
    reward_xp: 200,
    accent_color: 'purple',
    description: '',
  });
  const [newAvatar, setNewAvatar] = useState({
    name: '',
    emoji: '🦄',
    cost: 150,
    description: '',
  });
  const [newBook, setNewBook] = useState({
    board: 'GSEB',
    standard: 'ALL',
    subject: 'Maths',
    chapter: 'Full Textbook',
    title: '',
    description: '',
    external_url: '',
  });

  function flash(text: string, isError = false) {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 3500);
  }

  async function loadAll() {
    if (!user || user.role !== 'admin') return;
    try {
      const [s, u, w, b, q, a, p, tb, st] = await Promise.all([
        api<{ stats: AdminStats; recentAttempts: Record<string, unknown>[] }>('/api/admin/stats'),
        api<{ users: AdminUser[] }>('/api/admin/users'),
        api<{ worlds: WorldItem[] }>('/api/admin/worlds'),
        api<{ bosses: BossItem[] }>('/api/admin/bosses'),
        api<{ questions: AdminQuestion[] }>('/api/admin/questions'),
        api<{ avatars: AvatarItem[] }>('/api/admin/avatars'),
        api<{ papers: AdminPaper[] }>('/api/admin/papers'),
        api<{ textbooks: TextbookItem[] }>('/api/admin/textbooks'),
        api<{ settings: Record<string, string> }>('/api/admin/settings'),
      ]);
      setStats(s.stats);
      setRecentAttempts(s.recentAttempts);
      setUsers(u.users);
      setWorlds(w.worlds);
      setBosses(b.bosses);
      setQuestions(q.questions);
      setAvatars(a.avatars);
      setPapers(p.papers);
      setTextbooks(tb.textbooks);
      setSettings(st.settings);
    } catch (err) {
      flash((err as Error).message, true);
    }
  }

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    const qs = new URLSearchParams({ limit: '150' });
    if (qFilterBoard !== 'FILTER_ALL') qs.set('board', qFilterBoard);
    if (qFilterMedium !== 'ALL') qs.set('medium', qFilterMedium);
    if (qFilterStd !== 'ALL') qs.set('standard', qFilterStd);
    if (qFilterSubj !== 'ALL') qs.set('subject', qFilterSubj);
    api<{ questions: AdminQuestion[] }>(`/api/admin/questions?${qs.toString()}`)
      .then((d) => setQuestions(d.questions))
      .catch(() => {});
  }, [qFilterBoard, qFilterMedium, qFilterStd, qFilterSubj, user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="hud-panel mx-auto my-12 max-w-md p-8 text-center">
        <ShieldCheck className="mx-auto mb-3 h-12 w-12 text-purple-500" />
        <h1 className="font-display text-2xl font-bold">Admin Panel Locked</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Sign in with an Admin account to manage EDUNOVA AI users, quizzes, worlds, bosses, avatars, papers, textbooks, and site settings.
        </p>
        {user && (
          <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
            Currently signed in as <strong>{user.name}</strong> ({user.role}). Sign out first to switch to Admin.
          </p>
        )}
        <p className="mt-3 rounded-xl bg-sky-50 px-3 py-2 font-mono text-xs text-slate-700 dark:bg-slate-900 dark:text-cyan-300">
          Demo Admin: admin@eduquest.local / Admin@123
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {user ? (
            <button
              onClick={() => {
                logout();
                openAuthModal();
              }}
              className="launch-btn px-6 py-2.5 text-sm"
            >
              Switch to Admin Login
            </button>
          ) : (
            <button onClick={openAuthModal} className="launch-btn px-6 py-2.5 text-sm">
              Sign In as Admin
            </button>
          )}
          <Link
            to="/"
            className="rounded-full border border-sky-300 px-5 py-2.5 text-sm font-bold text-sky-700 dark:border-slate-700 dark:text-slate-200"
          >
            ← Hub
          </Link>
        </div>
      </div>
    );
  }

  async function addQuestion(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/api/admin/questions', { method: 'POST', body: JSON.stringify(newQ) });
      setNewQ({
        board: newQ.board,
        medium: newQ.medium,
        standard: newQ.standard,
        subject: newQ.subject,
        chapter: newQ.chapter,
        prompt: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: 'A',
        explanation: '',
        coin_reward: 20,
        xp_reward: 30,
      });
      flash('Question added!');
      await loadAll();
    } catch (err) {
      flash((err as Error).message, true);
    }
  }

  async function addWorld(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/api/admin/worlds', { method: 'POST', body: JSON.stringify(newWorld) });
      setNewWorld({
        name: '',
        subtitle: '',
        emoji: '🚀',
        theme_color: 'sky',
        action_label: 'Start World',
        action_type: 'quiz',
        boss_slug: '',
      });
      flash('World created!');
      await loadAll();
    } catch (err) {
      flash((err as Error).message, true);
    }
  }

  async function addBoss(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/api/admin/bosses', { method: 'POST', body: JSON.stringify(newBoss) });
      setNewBoss({
        name: '',
        emoji: '👾',
        difficulty: 'Medium',
        max_hp: 125,
        damage_per_hit: 25,
        reward_coins: 150,
        reward_xp: 200,
        accent_color: 'purple',
        description: '',
      });
      flash('Boss added!');
      await loadAll();
    } catch (err) {
      flash((err as Error).message, true);
    }
  }

  async function addAvatar(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/api/admin/avatars', { method: 'POST', body: JSON.stringify(newAvatar) });
      setNewAvatar({ name: '', emoji: '🦄', cost: 150, description: '' });
      flash('Avatar added!');
      await loadAll();
    } catch (err) {
      flash((err as Error).message, true);
    }
  }

  async function adjustUser(u: AdminUser, patch: Partial<AdminUser>) {
    try {
      await api(`/api/admin/users/${u.id}`, { method: 'PATCH', body: JSON.stringify(patch) });
      flash(`Updated ${u.name}`);
      await loadAll();
    } catch (err) {
      flash((err as Error).message, true);
    }
  }

  async function removeItem(path: string, label: string) {
    if (!confirm(`Delete ${label}?`)) return;
    try {
      await api(path, { method: 'DELETE' });
      flash(`Deleted ${label}`);
      await loadAll();
    } catch (err) {
      flash((err as Error).message, true);
    }
  }

  async function saveSettings(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(settings) });
      flash('Site settings saved!');
      await loadAll();
    } catch (err) {
      flash((err as Error).message, true);
    }
  }

  const tabs: { id: Tab; label: string; emoji: string }[] = [
    { id: 'overview', label: 'Overview', emoji: '📊' },
    { id: 'users', label: 'Users', emoji: '👥' },
    { id: 'questions', label: 'Questions', emoji: '⚡' },
    { id: 'worlds', label: 'Quiz Zones', emoji: '🗺️' },
    { id: 'bosses', label: 'Learning Games', emoji: '🎮' },
    { id: 'avatars', label: 'Avatars', emoji: '🛍️' },
    { id: 'papers', label: 'Papers', emoji: '📄' },
    { id: 'textbooks', label: 'Textbooks', emoji: '📖' },
    { id: 'settings', label: 'Settings', emoji: '⚙️' },
  ];

  return (
    <div className="animate-fade-up space-y-5 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-purple-600 dark:text-purple-400">
            EDUNOVA AI Control Center • 100% Free SQLite
          </div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">🛡️ Admin Panel</h1>
        </div>
        <Link
          to="/"
          className="rounded-full border border-sky-300 bg-white px-4 py-2 text-sm font-bold text-sky-700 hover:bg-sky-50 dark:border-cyan-500/40 dark:bg-slate-900 dark:text-cyan-300"
        >
          ← Back to Site
        </Link>
      </div>

      {toast && (
        <div
          className={`rounded-2xl border px-4 py-2.5 text-sm font-bold ${
            toast.isError
              ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300'
              : 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Mobile-friendly scrollable tab strip */}
      <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
              tab === t.id
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow'
                : 'border border-sky-200 bg-white text-slate-700 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && stats && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <Kpi emoji="👥" label="Total Users" value={stats.totalUsers} />
            <Kpi emoji="⚡" label="Quiz Questions" value={stats.totalQuestions} />
            <Kpi emoji="🗺️" label="Quiz Zones" value={stats.totalWorlds} />
            <Kpi emoji="🎮" label="Game Wins" value={stats.bossVictories} />
            <Kpi emoji="📄" label="Papers Analyzed" value={stats.totalPapers} />
          </div>

          <div className="hud-panel overflow-hidden p-5">
            <h2 className="mb-3 font-display text-lg font-bold">Recent Quiz & Boss Attempts</h2>
            {recentAttempts.length === 0 ? (
              <p className="text-sm text-slate-500">No battles recorded yet. Play a quiz to see live logs!</p>
            ) : (
              <>
                {/* Mobile Card Layout */}
                <div className="space-y-2.5 sm:hidden">
                  {recentAttempts.map((a) => (
                    <div
                      key={String(a.id)}
                      className="rounded-2xl border border-sky-200/80 bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900/70"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold">{String(a.user_name || 'Guest')}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            a.victory
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                          }`}
                        >
                          {a.victory ? 'WIN' : 'RETRY'}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-semibold uppercase">
                          {a.mode === 'boss' ? `Boss: ${a.boss_name || ''}` : 'Quiz'}
                        </span>
                        <span className="font-mono font-bold">
                          {String(a.score)}/{String(a.total_questions)}
                        </span>
                        <span className="font-bold text-amber-600 dark:text-amber-300">
                          +{String(a.coins_earned)}🪙 +{String(a.xp_earned)}XP
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table Layout */}
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-sky-200 text-xs uppercase text-slate-500 dark:border-slate-700">
                        <th className="py-2">Player</th>
                        <th className="py-2">Mode</th>
                        <th className="py-2">Score</th>
                        <th className="py-2">Reward</th>
                        <th className="py-2">Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAttempts.map((a) => (
                        <tr key={String(a.id)} className="border-b border-sky-100/70 dark:border-slate-800">
                          <td className="py-2 font-semibold">{String(a.user_name || 'Guest')}</td>
                          <td className="py-2 uppercase text-xs font-bold">
                            {a.mode === 'boss' ? `Boss: ${a.boss_name || ''}` : 'Quiz'}
                          </td>
                          <td className="py-2 font-mono">
                            {String(a.score)}/{String(a.total_questions)}
                          </td>
                          <td className="py-2 text-xs font-bold">
                            +{String(a.coins_earned)}🪙 +{String(a.xp_earned)}XP
                          </td>
                          <td className="py-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                a.victory
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                  : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                              }`}
                            >
                              {a.victory ? 'WIN' : 'RETRY'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* USERS (Mobile Cards + Desktop Table) */}
      {tab === 'users' && (
        <div className="hud-panel p-4 sm:p-5">
          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {users.map((u) => (
              <div
                key={u.id}
                className="rounded-2xl border border-sky-200/80 bg-white/85 p-3.5 dark:border-slate-700 dark:bg-slate-900/75"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <AvatarDisplay
                      value={u.equipped_avatar}
                      alt={u.name}
                      className="h-9 w-9 shrink-0 rounded-full object-cover object-center"
                      emojiClassName="text-xl"
                    />
                    <div className="min-w-0">
                      <div className="truncate font-bold">{u.name}</div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {u.email}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      u.role === 'admin'
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300'
                        : 'bg-sky-100 text-sky-700 dark:bg-cyan-500/20 dark:text-cyan-300'
                    }`}
                  >
                    {u.role}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-sky-100 pt-2.5 dark:border-slate-800">
                  <div className="font-mono text-xs font-bold">
                    ⚡ {u.xp} (Lv.{u.level}) • 🪙 {u.coins}
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => adjustUser(u, { coins: u.coins + 100 })}
                      className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                    >
                      +100🪙
                    </button>
                    <button
                      onClick={() => adjustUser(u, { xp: u.xp + 100 })}
                      className="rounded-lg bg-sky-100 px-2.5 py-1.5 text-xs font-bold text-sky-800 dark:bg-cyan-500/20 dark:text-cyan-300"
                    >
                      +100XP
                    </button>
                    {u.id !== user.id && (
                      <button
                        onClick={() => removeItem(`/api/admin/users/${u.id}`, u.name)}
                        className="rounded-lg bg-rose-100 p-1.5 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-sky-200 text-xs uppercase text-slate-500 dark:border-slate-700">
                <th className="py-2">Hero</th>
                <th className="py-2">Email</th>
                <th className="py-2">Role</th>
                <th className="py-2">XP / Lvl</th>
                <th className="py-2">Coins</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-sky-100/70 dark:border-slate-800">
                  <td className="py-2.5 font-bold">
                    <div className="flex items-center gap-2">
                      <AvatarDisplay
                        value={u.equipped_avatar}
                        alt={u.name}
                        className="h-7 w-7 rounded-full object-cover object-top"
                        emojiClassName="text-lg"
                      />
                      <span>{u.name}</span>
                    </div>
                  </td>
                  <td className="py-2.5 text-slate-500 dark:text-slate-400">{u.email}</td>
                  <td className="py-2.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        u.role === 'admin'
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300'
                          : 'bg-sky-100 text-sky-700 dark:bg-cyan-500/20 dark:text-cyan-300'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2.5 font-mono">
                    {u.xp} (Lv.{u.level})
                  </td>
                  <td className="py-2.5 font-mono">{u.coins}</td>
                  <td className="py-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => adjustUser(u, { coins: u.coins + 100 })}
                        className="rounded-lg bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-300"
                      >
                        +100🪙
                      </button>
                      <button
                        onClick={() => adjustUser(u, { xp: u.xp + 100 })}
                        className="rounded-lg bg-sky-100 px-2 py-1 text-xs font-bold text-sky-800 hover:bg-sky-200 dark:bg-cyan-500/20 dark:text-cyan-300"
                      >
                        +100XP
                      </button>
                      {u.id !== user.id && (
                        <button
                          onClick={() => removeItem(`/api/admin/users/${u.id}`, u.name)}
                          className="rounded-lg bg-rose-100 px-2 py-1 text-xs font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {/* QUESTIONS */}
      {tab === 'questions' && (
        <div className="space-y-5">
          <form onSubmit={addQuestion} className="hud-panel space-y-3 p-5">
            <h2 className="font-display text-lg font-bold">➕ Add Board / Standard / Subject Quiz Question</h2>
            <div className="grid gap-2 sm:grid-cols-5">
              <select value={newQ.board} onChange={(e) => setNewQ({ ...newQ, board: e.target.value })} className="admin-input">
                {BOARD_SELECT_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b === 'ALL' ? 'All Boards (Core)' : `${b} Board`}</option>
                ))}
              </select>
              <select value={newQ.medium} onChange={(e) => setNewQ({ ...newQ, medium: e.target.value })} className="admin-input">
                <option value="English">English Medium</option>
                <option value="Gujarati">Gujarati Medium</option>
                <option value="BOTH">Both Mediums</option>
              </select>
              <select value={newQ.standard} onChange={(e) => setNewQ({ ...newQ, standard: e.target.value })} className="admin-input">
                {STANDARD_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select value={newQ.subject} onChange={(e) => setNewQ({ ...newQ, subject: e.target.value })} className="admin-input">
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                placeholder="Chapter name"
                value={newQ.chapter}
                onChange={(e) => setNewQ({ ...newQ, chapter: e.target.value })}
                className="admin-input"
              />
            </div>
            <input
              required
              placeholder="Question prompt"
              value={newQ.prompt}
              onChange={(e) => setNewQ({ ...newQ, prompt: e.target.value })}
              className="admin-input"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <input required placeholder="Option A" value={newQ.option_a} onChange={(e) => setNewQ({ ...newQ, option_a: e.target.value })} className="admin-input" />
              <input required placeholder="Option B" value={newQ.option_b} onChange={(e) => setNewQ({ ...newQ, option_b: e.target.value })} className="admin-input" />
              <input required placeholder="Option C" value={newQ.option_c} onChange={(e) => setNewQ({ ...newQ, option_c: e.target.value })} className="admin-input" />
              <input required placeholder="Option D" value={newQ.option_d} onChange={(e) => setNewQ({ ...newQ, option_d: e.target.value })} className="admin-input" />
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <select value={newQ.correct_option} onChange={(e) => setNewQ({ ...newQ, correct_option: e.target.value })} className="admin-input">
                <option value="A">Correct: A</option>
                <option value="B">Correct: B</option>
                <option value="C">Correct: C</option>
                <option value="D">Correct: D</option>
              </select>
              <input type="number" placeholder="Coins" value={newQ.coin_reward} onChange={(e) => setNewQ({ ...newQ, coin_reward: Number(e.target.value) })} className="admin-input" />
              <input type="number" placeholder="XP" value={newQ.xp_reward} onChange={(e) => setNewQ({ ...newQ, xp_reward: Number(e.target.value) })} className="admin-input" />
            </div>
            <input placeholder="Explanation shown after answering" value={newQ.explanation} onChange={(e) => setNewQ({ ...newQ, explanation: e.target.value })} className="admin-input" />
            <button type="submit" className="launch-btn px-6 py-2 text-sm">
              <Plus className="h-4 w-4" /> Save Question
            </button>
          </form>

          <div className="hud-panel space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">
                Question Bank (showing {questions.length} of {stats?.totalQuestions ?? questions.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <select value={qFilterBoard} onChange={(e) => setQFilterBoard(e.target.value)} className="admin-input w-auto py-1.5 text-xs">
                  <option value="FILTER_ALL">All Boards</option>
                  {BOARD_SELECT_OPTIONS.map((b) => (
                    <option key={b} value={b}>{b === 'ALL' ? 'Shared Core' : b}</option>
                  ))}
                </select>
                <select value={qFilterMedium} onChange={(e) => setQFilterMedium(e.target.value)} className="admin-input w-auto py-1.5 text-xs">
                  <option value="ALL">All Mediums</option>
                  <option value="English">English Med</option>
                  <option value="Gujarati">Gujarati Med</option>
                  <option value="BOTH">Both</option>
                </select>
                <select value={qFilterStd} onChange={(e) => setQFilterStd(e.target.value)} className="admin-input w-auto py-1.5 text-xs">
                  <option value="ALL">All Standards</option>
                  {STANDARD_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <select value={qFilterSubj} onChange={(e) => setQFilterSubj(e.target.value)} className="admin-input w-auto py-1.5 text-xs">
                  <option value="ALL">All Subjects</option>
                  {SUBJECT_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            {questions
              .map((q) => (
                <div key={q.id} className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-sky-200/80 bg-white/70 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-cyan-500/20 dark:text-cyan-300">
                        {q.board || 'ALL'}
                      </span>
                      <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
                        {q.medium || 'English'}
                      </span>
                      <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
                        {q.standard || 'General'}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                        {q.subject || 'Computer & AI'}
                      </span>
                    </div>
                    <div className="font-bold">{q.prompt}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Correct: <strong className="text-emerald-600 dark:text-emerald-400">{q.correct_option}</strong> • +{q.coin_reward}🪙 +{q.xp_reward}XP
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(`/api/admin/questions/${q.id}`, `question #${q.id}`)}
                    className="rounded-lg bg-rose-100 p-2 text-rose-700 hover:bg-rose-200 dark:bg-rose-500/20 dark:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* QUIZ ZONES (formerly Worlds) */}
      {tab === 'worlds' && (
        <div className="space-y-5">
          <form onSubmit={addWorld} className="hud-panel space-y-3 p-5">
            <h2 className="font-display text-lg font-bold">➕ Add Quiz Zone / Learning Track</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              <input required placeholder="World Name" value={newWorld.name} onChange={(e) => setNewWorld({ ...newWorld, name: e.target.value })} className="admin-input sm:col-span-2" />
              <input required placeholder="Emoji" value={newWorld.emoji} onChange={(e) => setNewWorld({ ...newWorld, emoji: e.target.value })} className="admin-input" />
            </div>
            <input required placeholder="Short description" value={newWorld.subtitle} onChange={(e) => setNewWorld({ ...newWorld, subtitle: e.target.value })} className="admin-input" />
            <div className="grid gap-2 sm:grid-cols-3">
              <input placeholder="Button label" value={newWorld.action_label} onChange={(e) => setNewWorld({ ...newWorld, action_label: e.target.value })} className="admin-input" />
              <select value={newWorld.action_type} onChange={(e) => setNewWorld({ ...newWorld, action_type: e.target.value })} className="admin-input">
                <option value="quiz">Launch Quiz</option>
                <option value="boss">Launch Boss Battle</option>
              </select>
              <select value={newWorld.theme_color} onChange={(e) => setNewWorld({ ...newWorld, theme_color: e.target.value })} className="admin-input">
                <option value="emerald">Emerald</option>
                <option value="sky">Sky</option>
                <option value="purple">Purple</option>
                <option value="rose">Rose</option>
                <option value="amber">Amber</option>
              </select>
            </div>
            <button type="submit" className="launch-btn px-6 py-2 text-sm">
              <Plus className="h-4 w-4" /> Create World
            </button>
          </form>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {worlds.map((w) => (
              <div key={w.id} className="hud-panel flex items-start justify-between gap-2 p-4">
                <div>
                  <div className="text-3xl">{w.emoji}</div>
                  <div className="mt-1 font-display font-bold">{w.name}</div>
                  <div className="text-xs text-slate-500">{w.subtitle}</div>
                </div>
                <button
                  onClick={() => removeItem(`/api/admin/worlds/${w.id}`, w.name)}
                  className="rounded-lg bg-rose-100 p-2 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LEARNING GAMES (QuizBot / Knowledge Dragon / Time Guardian) */}
      {tab === 'bosses' && (
        <div className="space-y-5">
          <form onSubmit={addBoss} className="hud-panel space-y-3 p-5">
            <h2 className="font-display text-lg font-bold">➕ Add Learning Game Challenge</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              <input required placeholder="Boss Name" value={newBoss.name} onChange={(e) => setNewBoss({ ...newBoss, name: e.target.value })} className="admin-input" />
              <input required placeholder="Emoji" value={newBoss.emoji} onChange={(e) => setNewBoss({ ...newBoss, emoji: e.target.value })} className="admin-input" />
              <select value={newBoss.difficulty} onChange={(e) => setNewBoss({ ...newBoss, difficulty: e.target.value })} className="admin-input">
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <input type="number" placeholder="Max HP" value={newBoss.max_hp} onChange={(e) => setNewBoss({ ...newBoss, max_hp: Number(e.target.value) })} className="admin-input" />
              <input type="number" placeholder="Reward Coins" value={newBoss.reward_coins} onChange={(e) => setNewBoss({ ...newBoss, reward_coins: Number(e.target.value) })} className="admin-input" />
              <input type="number" placeholder="Reward XP" value={newBoss.reward_xp} onChange={(e) => setNewBoss({ ...newBoss, reward_xp: Number(e.target.value) })} className="admin-input" />
            </div>
            <input placeholder="Boss description" value={newBoss.description} onChange={(e) => setNewBoss({ ...newBoss, description: e.target.value })} className="admin-input" />
            <button type="submit" className="launch-btn px-6 py-2 text-sm">
              <Plus className="h-4 w-4" /> Create Boss
            </button>
          </form>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bosses.map((b) => (
              <div key={b.id} className="hud-panel flex items-start justify-between gap-2 p-4">
                <div>
                  <div className="text-3xl">{b.emoji}</div>
                  <div className="mt-1 font-display font-bold">{b.name}</div>
                  <div className="text-xs text-slate-500">
                    {b.difficulty} • {b.max_hp} HP • +{b.reward_coins}🪙
                  </div>
                </div>
                <button
                  onClick={() => removeItem(`/api/admin/bosses/${b.id}`, b.name)}
                  className="rounded-lg bg-rose-100 p-2 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AVATARS */}
      {tab === 'avatars' && (
        <div className="space-y-5">
          <form onSubmit={addAvatar} className="hud-panel space-y-3 p-5">
            <h2 className="font-display text-lg font-bold">➕ Add Shop Avatar</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              <input required placeholder="Name" value={newAvatar.name} onChange={(e) => setNewAvatar({ ...newAvatar, name: e.target.value })} className="admin-input" />
              <input required placeholder="Emoji" value={newAvatar.emoji} onChange={(e) => setNewAvatar({ ...newAvatar, emoji: e.target.value })} className="admin-input" />
              <input type="number" placeholder="Cost (Coins)" value={newAvatar.cost} onChange={(e) => setNewAvatar({ ...newAvatar, cost: Number(e.target.value) })} className="admin-input" />
            </div>
            <input placeholder="Description" value={newAvatar.description} onChange={(e) => setNewAvatar({ ...newAvatar, description: e.target.value })} className="admin-input" />
            <button type="submit" className="launch-btn px-6 py-2 text-sm">
              <Plus className="h-4 w-4" /> Add Avatar
            </button>
          </form>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {avatars.map((a) => (
              <div key={a.id} className="hud-panel flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <AvatarDisplay
                    value={a.image_url || a.emoji}
                    alt={a.name}
                    className="h-11 w-11 rounded-xl object-cover object-top"
                    emojiClassName="text-3xl"
                  />
                  <div>
                    <div className="font-bold">{a.name}</div>
                    <div className="text-xs text-amber-600 dark:text-amber-300">🪙 {a.cost}</div>
                  </div>
                </div>
                <button
                  onClick={() => removeItem(`/api/admin/avatars/${a.id}`, a.name)}
                  className="rounded-lg bg-rose-100 p-2 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PAPERS */}
      {tab === 'papers' && (
        <div className="hud-panel space-y-3 p-5">
          <h2 className="font-display text-lg font-bold">Analyzed Research Papers ({papers.length})</h2>
          {papers.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200/80 bg-white/70 p-4 dark:border-slate-700 dark:bg-slate-900/60">
              <div>
                <div className="font-bold">{p.title}</div>
                <div className="text-xs text-slate-500">
                  {p.authors} • {p.page_count}p • {p.file_size_label} {p.is_sample ? '• Sample' : ''}
                </div>
              </div>
              <button
                onClick={() => removeItem(`/api/admin/papers/${p.id}`, p.title)}
                className="rounded-lg bg-rose-100 p-2 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TEXTBOOKS */}
      {tab === 'textbooks' && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await api('/api/admin/textbooks', { method: 'POST', body: JSON.stringify(newBook) });
                setNewBook({ ...newBook, title: '', description: '', external_url: '' });
                flash('Textbook added!');
                await loadAll();
              } catch (err) {
                flash((err as Error).message, true);
              }
            }}
            className="hud-panel space-y-3 p-5"
          >
            <h2 className="font-display text-lg font-bold">➕ Add Official Textbook Link</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              <select value={newBook.board} onChange={(e) => setNewBook({ ...newBook, board: e.target.value })} className="admin-input">
                {BOARD_SELECT_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
              <select value={newBook.standard} onChange={(e) => setNewBook({ ...newBook, standard: e.target.value })} className="admin-input">
                <option value="ALL">All Standards</option>
                {STANDARD_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select value={newBook.subject} onChange={(e) => setNewBook({ ...newBook, subject: e.target.value })} className="admin-input">
                <option value="ALL">All Subjects</option>
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <input required placeholder="Textbook Title" value={newBook.title} onChange={(e) => setNewBook({ ...newBook, title: e.target.value })} className="admin-input" />
            <input required type="url" placeholder="https://ncert.nic.in/..." value={newBook.external_url} onChange={(e) => setNewBook({ ...newBook, external_url: e.target.value })} className="admin-input" />
            <input placeholder="Short description" value={newBook.description} onChange={(e) => setNewBook({ ...newBook, description: e.target.value })} className="admin-input" />
            <button type="submit" className="launch-btn px-6 py-2 text-sm">
              <Plus className="h-4 w-4" /> Add Textbook Link
            </button>
          </form>

          <div className="hud-panel space-y-2.5 p-5">
            <h2 className="font-display text-lg font-bold">Textbooks Library ({textbooks.length})</h2>
            {textbooks.map((tb) => (
              <div key={tb.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200/80 bg-white/70 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                <div>
                  <div className="font-bold">{tb.title}</div>
                  <div className="text-xs text-slate-500">
                    {tb.board} • {tb.standard} • {tb.subject} • {tb.source_type === 'uploaded_pdf' ? 'Uploaded PDF' : 'Official Portal'}
                  </div>
                </div>
                <button
                  onClick={() => removeItem(`/api/admin/textbooks/${tb.id}`, tb.title)}
                  className="rounded-lg bg-rose-100 p-2 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && (
        <form onSubmit={saveSettings} className="hud-panel space-y-4 p-5">
          <h2 className="font-display text-lg font-bold">⚙️ Site & Mission Settings</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(settings).map(([key, val]) => (
              <div key={key}>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  {key.replace(/_/g, ' ')}
                </label>
                <input
                  value={val}
                  onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                  className="admin-input"
                />
              </div>
            ))}
          </div>
          <button type="submit" className="launch-btn px-6 py-2.5 text-sm">
            <Save className="h-4 w-4" /> Save Settings
          </button>
        </form>
      )}
    </div>
  );
}

function Kpi({ emoji, label, value }: { emoji: string; label: string; value: number }) {
  return (
    <div className="hud-panel p-4">
      <div className="text-2xl">{emoji}</div>
      <div className="mt-1 font-display text-2xl font-bold">{value}</div>
      <div className="text-xs font-bold text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}
