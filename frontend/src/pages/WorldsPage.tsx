import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, Gift, Heart, ShoppingBag, Sparkles, Star, Swords, Trophy } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import type { QuestionItem, UserProfile, WorldItem } from '../types';
import { AvatarDisplay } from '../components/AvatarDisplay';
import { MiniRunnerGame } from '../components/MiniRunnerGame';
import { MysteryChestModal } from '../components/MysteryChestModal';

interface IslandNode {
  id: string;
  name: string;
  emoji: string;
  subtitle: string;
  stars: number;
  gradient: string;
  mode: 'quiz' | 'boss';
}

const ISLANDS: IslandNode[] = [
  {
    id: 'math-island',
    name: 'Math Island',
    emoji: '🏝️',
    subtitle: 'Numbers, Puzzles & Fun',
    stars: 3,
    gradient: 'from-emerald-400 via-teal-400 to-cyan-500',
    mode: 'quiz',
  },
  {
    id: 'dino-world',
    name: 'Dino World',
    emoji: '🦕',
    subtitle: 'Nature & Discovery',
    stars: 3,
    gradient: 'from-lime-400 via-green-400 to-emerald-500',
    mode: 'quiz',
  },
  {
    id: 'science-quest',
    name: 'Science Quest',
    emoji: '🚀',
    subtitle: 'Space, AI & Experiments',
    stars: 3,
    gradient: 'from-sky-400 via-blue-500 to-indigo-500',
    mode: 'quiz',
  },
  {
    id: 'magic-forest',
    name: 'Magic Forest',
    emoji: '🏰',
    subtitle: 'Logic & Creative Quests',
    stars: 3,
    gradient: 'from-pink-400 via-fuchsia-500 to-purple-500',
    mode: 'quiz',
  },
  {
    id: 'quiz-battle',
    name: 'Quiz Battle',
    emoji: '👾',
    subtitle: 'Defeat Mega Bosses!',
    stars: 3,
    gradient: 'from-amber-400 via-orange-500 to-rose-500',
    mode: 'boss',
  },
];

type AgeTier = 'easy' | 'medium' | 'hard';

const AGE_TIERS: { id: AgeTier; label: string; sub: string; std: string }[] = [
  { id: 'easy', label: 'Age 6–8', sub: 'Easy', std: 'Std 2' },
  { id: 'medium', label: 'Age 9–11', sub: 'Medium', std: 'Std 6' },
  { id: 'hard', label: 'Age 12+', sub: 'Hard', std: 'Std 10' },
];

const FALLBACK_QUIZZES: Record<AgeTier, { prompt: string; options: string[]; answer: number }> = {
  easy: { prompt: 'What is 2 + 2 ?', options: ['3', '4', '5', '6'], answer: 1 },
  medium: { prompt: 'Which planet do we live on?', options: ['Mars', 'Earth', 'Jupiter', 'Venus'], answer: 1 },
  hard: { prompt: 'What does CPU stand for?', options: ['Central Power Unit', 'Central Processing Unit', 'Computer Personal Unit', 'Core Program Utility'], answer: 1 },
};

const BOSS_QUESTIONS = [
  { prompt: 'Which planet do we live on?', options: ['Mars', 'Earth', 'Jupiter'], answer: 1 },
  { prompt: 'How many sides does a triangle have?', options: ['3', '4', '5'], answer: 0 },
  { prompt: 'Which gas do plants breathe in?', options: ['Oxygen', 'Carbon Dioxide', 'Helium'], answer: 1 },
];

export function WorldsPage() {
  const navigate = useNavigate();
  const { user, openAuthModal, setUserDirect } = useAuth();
  const [worlds, setWorlds] = useState<WorldItem[]>([]);
  const [selectedIsland, setSelectedIsland] = useState<IslandNode>(ISLANDS[0]);
  const [islandProgress] = useState<Record<string, { completed?: boolean; stars?: number; coins?: number }>>(() => {
    try {
      const raw = localStorage.getItem('edunova_island_progress');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [bonusCoins, setBonusCoins] = useState(0);
  const [bonusStars, setBonusStars] = useState(0);

  const [chestOpen, setChestOpen] = useState(false);
  const [chestLoading, setChestLoading] = useState(false);
  const [chestReward, setChestReward] = useState<{ coins: number; xp: number } | null>(null);
  const [chestError, setChestError] = useState<string | null>(null);

  const [ageTier, setAgeTier] = useState<AgeTier>('easy');
  const [quizPool, setQuizPool] = useState<QuestionItem[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);

  const [bossHp, setBossHp] = useState(100);
  const [bossQIdx, setBossQIdx] = useState(0);
  const [bossMsg, setBossMsg] = useState('Answer right to zap the boss!');

  useEffect(() => {
    api<{ worlds: WorldItem[] }>('/api/game/worlds')
      .then((d) => setWorlds(d.worlds))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const tier = AGE_TIERS.find((t) => t.id === ageTier);
    setQuizPicked(null);
    setQuizIndex(0);
    api<{ questions: QuestionItem[] }>(
      `/api/game/questions?standard=${encodeURIComponent(tier?.std || 'Std 2')}&limit=6`
    )
      .then((d) => setQuizPool(d.questions || []))
      .catch(() => setQuizPool([]));
  }, [ageTier]);

  const handleRunnerReward = useCallback((c: number, s: number) => {
    setBonusCoins((prev) => prev + c);
    setBonusStars((prev) => prev + s);
  }, []);

  async function handleOpenChest() {
    if (!user) {
      openAuthModal();
      return;
    }
    setChestOpen(true);
    setChestLoading(true);
    setChestReward(null);
    setChestError(null);
    try {
      const res = await api<{ reward: { coins: number; xp: number }; user: UserProfile }>(
        '/api/game/chest/open',
        { method: 'POST' }
      );
      setChestReward(res.reward);
      setUserDirect(res.user);
    } catch (err) {
      setChestError((err as Error).message);
    } finally {
      setChestLoading(false);
    }
  }

  function launchIsland(island: IslandNode) {
    navigate(`/games/${island.id}`);
  }

  const liveQ = quizPool[quizIndex];
  const activePrompt = liveQ ? liveQ.prompt : FALLBACK_QUIZZES[ageTier].prompt;
  const activeOptions = liveQ
    ? [liveQ.options.A, liveQ.options.B, liveQ.options.C, liveQ.options.D]
    : FALLBACK_QUIZZES[ageTier].options;
  const correctIdx = liveQ
    ? ['A', 'B', 'C', 'D'].indexOf(liveQ.correctOption)
    : FALLBACK_QUIZZES[ageTier].answer;

  function pickQuizOption(idx: number) {
    if (quizPicked !== null) return;
    setQuizPicked(idx);
    if (idx === correctIdx) {
      setBonusCoins((c) => c + 10);
      setBonusStars((s) => s + 1);
    }
  }

  function nextQuizQuestion() {
    setQuizPicked(null);
    if (quizPool.length > 0) {
      setQuizIndex((i) => (i + 1) % quizPool.length);
    }
  }

  const bossQ = BOSS_QUESTIONS[bossQIdx];
  function attackBoss(idx: number) {
    if (bossHp <= 0) {
      setBossHp(100);
      setBossMsg('New Boss appeared! Answer to attack!');
      return;
    }
    if (idx === bossQ.answer) {
      const nextHp = Math.max(0, bossHp - 35);
      setBossHp(nextHp);
      setBonusCoins((c) => c + 15);
      if (nextHp === 0) {
        setBonusStars((s) => s + 2);
        setBossMsg('🎉 Boss Defeated! +15 Coins & +2 Stars!');
      } else {
        setBossMsg('⚡ Direct Hit! -35 Boss HP! (+15 Coins)');
      }
      setBossQIdx((i) => (i + 1) % BOSS_QUESTIONS.length);
    } else {
      setBossMsg('🛡️ Blocked! Try the next answer!');
    }
  }

  const totalCoins = (user?.coins ?? 280) + bonusCoins;
  const totalStars = 12 + bonusStars + (user?.defeatedBossesCount ?? 0) * 3;
  const xp = user?.xp ?? 320;
  const level = user?.level ?? 2;
  const progressPct = Math.min(100, Math.max(20, (xp % 250) / 2.5));

  return (
    <div className="animate-fade-up space-y-4 pb-6">
      {/* Top Game HUD Bar */}
      <section className="hud-panel flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-sky-500/15 via-indigo-500/10 to-purple-500/15 p-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-amber-400 bg-sky-100 shadow-md">
            <AvatarDisplay
              value={user?.equippedAvatar || '/avatars/cool-gamer-boy.jpg'}
              alt="Player"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                {user?.name || 'Hero Explorer'}
              </span>
              <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-extrabold text-slate-900">
                Lv.{level}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {Math.round(progressPct)}%
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/20 dark:text-amber-200">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" /> {totalStars} Stars
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-yellow-300 bg-yellow-100 px-3 py-1 text-yellow-800 dark:border-yellow-500/40 dark:bg-yellow-500/20 dark:text-yellow-200">
            🪙 {totalCoins}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-100 px-3 py-1 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-200">
            <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" /> 5/5
          </span>
          <button
            onClick={handleOpenChest}
            className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 px-3 py-1 text-white shadow transition hover:scale-105"
          >
            <Gift className="h-3.5 w-3.5" /> Daily Rewards
          </button>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-3 py-1 text-white shadow transition hover:scale-105"
          >
            <ShoppingBag className="h-3.5 w-3.5" /> Avatar Shop
          </Link>
          <Link
            to="/leaderboard"
            className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1 text-white shadow transition hover:scale-105"
          >
            <Trophy className="h-3.5 w-3.5" /> Ranks
          </Link>
        </div>
      </section>

      {/* Colourful Adventure Island Map */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-sky-300/80 bg-gradient-to-b from-sky-400 via-cyan-400 to-blue-500 p-5 text-white shadow-xl dark:border-cyan-500/40 dark:from-sky-900 dark:via-blue-900 dark:to-indigo-950">
        <div className="pointer-events-none absolute -left-10 top-4 h-20 w-40 rounded-full bg-white/20 blur-xl" />
        <div className="pointer-events-none absolute right-6 top-6 h-16 w-36 rounded-full bg-white/20 blur-xl" />

        <div className="relative mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-bold drop-shadow sm:text-3xl">
              🗺️ Adventure Island Map
            </h1>
            <p className="text-xs font-semibold text-sky-50/95 sm:text-sm">
              Pick an island to explore colourful learning levels, earn stars &amp; unlock rewards!
            </p>
          </div>
          <button
            onClick={() => launchIsland(selectedIsland)}
            className="rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 px-5 py-2 font-display text-sm font-bold text-slate-900 shadow-lg transition hover:scale-105"
          >
            🚀 Play {selectedIsland.name} →
          </button>
        </div>

        <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ISLANDS.map((island, idx) => {
            const active = selectedIsland.id === island.id;
            const prog = islandProgress[island.id];
            const earnedStars = prog?.stars ?? 0;
            return (
              <button
                key={island.id}
                onClick={() => {
                  setSelectedIsland(island);
                  navigate(`/games/${island.id}`);
                }}
                className={`group relative flex flex-col items-center rounded-3xl border-2 bg-gradient-to-b p-4 text-center shadow-lg transition-all hover:-translate-y-1 ${
                  island.gradient
                } ${
                  active
                    ? 'scale-[1.03] border-yellow-300 ring-4 ring-yellow-300/60'
                    : 'border-white/50 opacity-95 hover:opacity-100'
                }`}
              >
                <span className="absolute left-3 top-2.5 rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-extrabold">
                  Lv.{idx + 1}
                </span>
                {prog?.completed && (
                  <span className="absolute right-3 top-2.5 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-white shadow">
                    ✓ Done
                  </span>
                )}
                <div className="animate-float my-2 flex h-16 w-16 items-center justify-center rounded-full bg-white/25 text-4xl shadow-inner">
                  {island.emoji}
                </div>
                <div className="flex items-center gap-0.5 text-yellow-300 drop-shadow">
                  {Array.from({ length: island.stars }).map((_, s) => (
                    <Star
                      key={s}
                      className={`h-3.5 w-3.5 ${
                        s < (prog?.completed ? earnedStars : island.stars)
                          ? 'fill-yellow-300 text-yellow-300'
                          : 'text-white/40'
                      }`}
                    />
                  ))}
                </div>
                <h2 className="mt-1 font-display text-base font-bold drop-shadow-sm">
                  {island.name}
                </h2>
                <p className="mt-0.5 text-[11px] font-semibold text-white/90">{island.subtitle}</p>
              </button>
            );
          })}
        </div>

        {worlds.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-slate-950/25 p-2.5">
            <span className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-yellow-200">
              Curriculum Realms:
            </span>
            {worlds.map((w) => (
              <button
                key={w.id}
                onClick={() =>
                  w.action_type === 'boss' && w.boss_slug
                    ? navigate(`/play?mode=boss&boss=${encodeURIComponent(w.boss_slug)}&world=${encodeURIComponent(w.slug)}`)
                    : navigate(`/play?mode=quiz&world=${encodeURIComponent(w.slug)}`)
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-900 shadow transition hover:scale-105 hover:bg-white"
              >
                <span>{w.emoji}</span>
                <span>{w.name}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Bottom 4-Panel Kids Interactive Playground */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* 1. AI Quiz Challenges (Age & Difficulty) */}
        <div className="hud-panel flex flex-col justify-between bg-gradient-to-b from-indigo-500/10 to-purple-500/10 p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-indigo-700 dark:text-cyan-300">
                ⭐ AI Quiz Challenge
              </h3>
              <Link to="/quiz" className="text-[11px] font-bold text-sky-600 hover:underline dark:text-cyan-400">
                Full Quiz →
              </Link>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-white/80 p-1 dark:bg-slate-900/80">
              {AGE_TIERS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setAgeTier(t.id)}
                  className={`rounded-lg py-1 text-center text-[10px] font-extrabold transition ${
                    ageTier === t.id
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                  }`}
                >
                  <div>{t.label}</div>
                  <div className="opacity-80">{t.sub}</div>
                </button>
              ))}
            </div>

            <div className="mt-3 rounded-2xl border border-sky-200 bg-white/90 p-3 text-xs font-bold text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              {activePrompt}
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {activeOptions.map((opt, idx) => {
                const isPicked = quizPicked === idx;
                const isRight = idx === correctIdx;
                let btnCls =
                  'border-sky-200 bg-white hover:border-blue-400 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';
                if (quizPicked !== null) {
                  if (isRight) btnCls = 'border-emerald-500 bg-emerald-500 text-white shadow';
                  else if (isPicked) btnCls = 'border-rose-500 bg-rose-500 text-white';
                }
                return (
                  <button
                    key={idx}
                    onClick={() => pickQuizOption(idx)}
                    className={`truncate rounded-xl border px-2.5 py-2 text-xs font-bold transition ${btnCls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs font-bold">
            <span className="text-amber-600 dark:text-amber-300">
              {quizPicked === correctIdx ? '✅ Correct! +10 Coins' : '🪙 +10 Coins / Answer'}
            </span>
            <button
              onClick={nextQuizQuestion}
              className="rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-indigo-500"
            >
              Next →
            </button>
          </div>
        </div>

        {/* 2. Action Mini-Game (Run, Jump, Collect, Dodge) */}
        <div className="hud-panel flex flex-col justify-between bg-gradient-to-b from-sky-500/10 to-emerald-500/10 p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-emerald-700 dark:text-emerald-300">
              🏃 Action Mini-Game
            </h3>
            <Link
              to="/games/dino-world"
              className="text-[11px] font-bold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Full Screen →
            </Link>
          </div>
          <MiniRunnerGame onCollectReward={handleRunnerReward} />
        </div>

        {/* 3. Boss Battle */}
        <div className="hud-panel flex flex-col justify-between bg-gradient-to-b from-rose-500/15 to-purple-500/10 p-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-rose-600 dark:text-rose-400">
                👾 Boss Battle
              </h3>
              <Link to="/bosses" className="text-[11px] font-bold text-rose-600 hover:underline dark:text-rose-400">
                Boss Arena →
              </Link>
            </div>

            <div className="mt-2">
              <div className="flex justify-between text-[11px] font-extrabold">
                <span>Mega Monster</span>
                <span className="text-rose-500">{bossHp} / 100 HP</span>
              </div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400 transition-all duration-300"
                  style={{ width: `${bossHp}%` }}
                />
              </div>
            </div>

            <div className="my-2.5 flex items-center justify-around rounded-2xl bg-slate-900/90 p-3 text-center text-white">
              <div className="text-3xl">🛡️</div>
              <div className="text-xs font-extrabold text-amber-300">VS</div>
              <div className={`text-4xl transition ${bossHp === 0 ? 'scale-75 opacity-40' : 'animate-float'}`}>
                👹
              </div>
            </div>

            <div className="text-center text-[11px] font-bold text-slate-600 dark:text-slate-300">
              {bossMsg}
            </div>
            <div className="mt-2 rounded-xl border border-rose-200 bg-white/90 p-2 text-center text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              {bossQ.prompt}
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            {bossQ.options.map((opt, idx) => (
              <button
                key={opt}
                onClick={() => attackBoss(idx)}
                className="rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-2 py-2 text-[11px] font-bold text-white shadow transition hover:brightness-110 active:scale-95"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Rewards, Badges & Avatar Unlocks */}
        <div className="hud-panel flex flex-col justify-between bg-gradient-to-b from-amber-500/15 to-orange-500/10 p-4 text-center">
          <div>
            <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-yellow-500 text-3xl shadow-lg">
              🏆
            </div>
            <h3 className="font-display text-lg font-bold text-amber-700 dark:text-amber-300">
              Rewards &amp; Unlocks
            </h3>
            <div className="my-2 flex justify-center gap-1 text-amber-400">
              <Star className="h-5 w-5 fill-amber-400" />
              <Star className="h-5 w-5 fill-amber-400" />
              <Star className="h-5 w-5 fill-amber-400" />
            </div>

            <div className="space-y-1.5 text-left text-xs font-bold">
              <div className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-2 dark:bg-slate-900/75">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Session Bonus
                </span>
                <span className="text-amber-600 dark:text-amber-300">
                  +{bonusCoins} 🪙 • +{bonusStars} ★
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-2 dark:bg-slate-900/75">
                <span className="flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-purple-500" /> Badges Earned
                </span>
                <span className="text-purple-600 dark:text-purple-300">
                  {(user?.defeatedBossesCount ?? 0) + (bonusStars > 0 ? 1 : 0)} Unlocked
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              onClick={handleOpenChest}
              className="inline-flex items-center justify-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 text-xs font-bold text-white shadow transition hover:brightness-110"
            >
              <Gift className="h-3.5 w-3.5" /> Chest
            </button>
            <button
              onClick={() => navigate('/shop')}
              className="inline-flex items-center justify-center gap-1 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-3 py-2 text-xs font-bold text-white shadow transition hover:brightness-110"
            >
              <Swords className="h-3.5 w-3.5" /> Avatars
            </button>
          </div>
        </div>
      </section>

      <MysteryChestModal
        open={chestOpen}
        loading={chestLoading}
        reward={chestReward}
        error={chestError}
        onClose={() => setChestOpen(false)}
      />
    </div>
  );
}
