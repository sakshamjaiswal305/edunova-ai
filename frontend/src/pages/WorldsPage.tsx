import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Crown, Gift, ShoppingBag, Sparkles, Star, Trophy } from 'lucide-react';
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
  stars: number;
}

const ISLANDS: IslandNode[] = [
  { id: 'math-island', name: 'Math Island', emoji: '📖', stars: 3 },
  { id: 'science-quest', name: 'Science Quest', emoji: '🧪', stars: 3 },
  { id: 'quiz-battle', name: 'Quiz Battle', emoji: '🏰', stars: 3 },
  { id: 'dino-world', name: 'Dino World', emoji: '🦖', stars: 3 },
  { id: 'magic-forest', name: 'Magic Forest', emoji: '🌳', stars: 3 },
];

const OPTION_COLORS = [
  'bg-emerald-500 hover:bg-emerald-400 border-emerald-700 text-white',
  'bg-amber-400 hover:bg-amber-300 border-amber-600 text-slate-900',
  'bg-sky-500 hover:bg-sky-400 border-sky-700 text-white',
  'bg-purple-500 hover:bg-purple-400 border-purple-700 text-white',
];

export function WorldsPage() {
  const navigate = useNavigate();
  const { user, openAuthModal, setUserDirect } = useAuth();
  const [worlds, setWorlds] = useState<WorldItem[]>([]);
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

  const [quickQ, setQuickQ] = useState<QuestionItem | null>(null);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);

  useEffect(() => {
    api<{ worlds: WorldItem[] }>('/api/game/worlds')
      .then((d) => setWorlds(d.worlds))
      .catch(() => {});
    api<{ questions: QuestionItem[] }>('/api/game/questions?standard=Std%202&limit=1')
      .then((d) => setQuickQ(d.questions?.[0] ?? null))
      .catch(() => {});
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

  const prompt = quickQ ? quickQ.prompt : 'What is 2 + 2 ?';
  const options = quickQ
    ? [quickQ.options.A, quickQ.options.B, quickQ.options.C, quickQ.options.D]
    : ['3', '4', '5', '6'];
  const correctIdx = quickQ ? ['A', 'B', 'C', 'D'].indexOf(quickQ.correctOption) : 1;

  function pickQuiz(i: number) {
    if (quizPicked !== null) return;
    setQuizPicked(i);
    if (i === correctIdx) {
      setBonusCoins((c) => c + 10);
      setBonusStars((s) => s + 1);
    }
  }

  const totalCoins = (user?.coins ?? 1505) + bonusCoins;
  const totalStars = 50 + bonusStars + (user?.defeatedBossesCount ?? 0) * 3;
  const xp = user?.xp ?? 2450;
  const level = user?.level ?? 12;
  const progressPct = Math.min(100, Math.max(25, Math.round((xp % 250) / 2.5)));
  const ringCircumference = 2 * Math.PI * 36;
  const ringOffset = ringCircumference * (1 - progressPct / 100);

  return (
    <div className="animate-fade-up space-y-4 pb-6">
      {/* Main Ocean Adventure Map Stage */}
      <section className="relative overflow-hidden rounded-[2rem] border-4 border-sky-300 bg-gradient-to-b from-sky-400 via-cyan-500 to-blue-600 p-4 text-white shadow-2xl sm:p-6 dark:border-cyan-400/40 dark:from-sky-900 dark:via-blue-950 dark:to-indigo-950">
        {/* Soft clouds & ocean shimmer */}
        <div className="pointer-events-none absolute -left-12 top-0 h-32 w-56 rounded-full bg-white/20 blur-2xl" />
        <div className="pointer-events-none absolute right-0 top-6 h-28 w-56 rounded-full bg-white/20 blur-2xl" />

        {/* Top Row: Mascot + Wooden Banner + Treasure Chest Callout */}
        <div className="relative mb-6 flex flex-col items-center justify-between gap-4 lg:flex-row">
          {/* Left Mascot + Speech Bubble */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center">
              <div className="h-16 w-16 overflow-hidden rounded-full border-4 border-white bg-sky-100 shadow-lg sm:h-20 sm:w-20">
                <AvatarDisplay
                  value={user?.equippedAvatar || '/avatars/cool-gamer-boy.jpg'}
                  alt="Hero"
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="-ml-4 mt-8 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-sky-500 text-xl shadow-md">
                🤖
              </span>
            </div>
            <div className="rounded-2xl border-2 border-sky-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-800 shadow-lg">
              Let&apos;s Learn ⭐ with Fun!
            </div>
          </div>

          {/* Center Wooden Banner */}
          <div className="flex flex-col items-center text-center">
            <div className="rounded-2xl border-4 border-amber-800 bg-gradient-to-b from-amber-600 via-amber-700 to-amber-800 px-6 py-2 shadow-xl">
              <h1 className="font-display text-2xl font-bold tracking-wide text-amber-100 drop-shadow sm:text-3xl">
                Adventure Island Map
              </h1>
            </div>
            <div className="-mt-2 rounded-full border-2 border-purple-300 bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-700 px-5 py-1 text-xs font-extrabold text-yellow-200 shadow-md">
              ⭐ Play games, solve quizzes &amp; unlock rewards! ⭐
            </div>
          </div>

          {/* Right Treasure Chest Callout */}
          <button
            onClick={handleOpenChest}
            className="flex items-center gap-3 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-400 to-yellow-300 px-4 py-2 text-left text-slate-900 shadow-xl transition hover:scale-105"
          >
            <span className="text-3xl">🎁</span>
            <div>
              <div className="font-display text-sm font-bold leading-tight">Complete Levels</div>
              <div className="text-[11px] font-bold text-amber-950">Get Amazing Rewards!</div>
            </div>
          </button>
        </div>

        {/* Glowing Golden Path + 5 Lush Islands */}
        <div className="relative py-2">
          <svg
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute left-0 top-1/2 hidden h-24 w-full -translate-y-1/2 lg:block"
          >
            <path
              d="M 90 50 Q 210 85, 300 50 T 500 50 T 700 50 T 910 50"
              fill="none"
              stroke="rgba(253, 224, 71, 0.85)"
              strokeWidth="14"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {ISLANDS.map((island, idx) => {
              const prog = islandProgress[island.id];
              const earned = prog?.stars ?? island.stars;
              return (
                <div
                  key={island.id}
                  onClick={() => navigate(`/games/${island.id}`)}
                  className="group relative flex cursor-pointer flex-col items-center rounded-[2rem] border-2 border-white/60 bg-gradient-to-b from-lime-400/90 via-emerald-500/95 to-teal-700/95 p-4 text-center shadow-xl transition-all duration-200 hover:-translate-y-2 hover:border-yellow-300"
                >
                  {/* Top Lv Pill */}
                  <span className="rounded-full border-2 border-white/80 bg-emerald-600 px-3 py-0.5 font-display text-xs font-bold text-white shadow">
                    Lv.{idx + 1}
                  </span>

                  {prog?.completed && (
                    <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-amber-300 text-slate-900 shadow">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  )}

                  {/* Island Artwork Circle */}
                  <div className="animate-float my-2.5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/70 bg-white/25 text-4xl shadow-inner backdrop-blur-xs transition group-hover:scale-110">
                    {island.emoji}
                  </div>

                  {/* Wooden Title Plaque */}
                  <div className="w-full rounded-xl border-2 border-amber-900/70 bg-gradient-to-b from-amber-600 to-amber-800 px-2 py-1 font-display text-sm font-bold text-amber-50 shadow-md">
                    {island.name}
                  </div>

                  {/* 3 Stars */}
                  <div className="my-2 flex items-center gap-0.5">
                    {Array.from({ length: 3 }).map((_, s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 drop-shadow ${
                          s < earned ? 'fill-yellow-300 text-yellow-300' : 'text-white/40'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Glossy Green Play Now Button */}
                  <button
                    type="button"
                    className="w-full rounded-full border-b-4 border-emerald-800 bg-gradient-to-b from-lime-400 to-emerald-600 py-1.5 font-display text-xs font-bold text-white shadow-md transition group-hover:brightness-110"
                  >
                    Play Now ›
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Curriculum Realms quick bar */}
        {worlds.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-slate-950/25 p-2.5">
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
                className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-900 shadow transition hover:scale-105"
              >
                <span>{w.emoji}</span>
                <span>{w.name}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Bottom 4 Vibrant Game Cards */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* 1. Your Progress (Purple Card with Ring) */}
        <div className="flex flex-col justify-between rounded-3xl border-2 border-indigo-400/70 bg-gradient-to-b from-indigo-700 via-purple-700 to-indigo-900 p-4 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <Crown className="h-5 w-5 fill-amber-300 text-amber-300" />
              <span>Your Progress</span>
            </div>
            <Sparkles className="h-4 w-4 text-amber-300" />
          </div>

          <div className="my-3 flex items-center justify-around gap-3">
            {/* Circular Progress Ring */}
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 88 88">
                <circle
                  cx="44"
                  cy="44"
                  r="36"
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="10"
                />
                <circle
                  cx="44"
                  cy="44"
                  r="36"
                  fill="none"
                  stroke="#4ade80"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className="absolute font-display text-xl font-bold">{progressPct}%</span>
            </div>

            <div className="space-y-2 text-xs font-extrabold">
              <div className="rounded-xl bg-white/15 px-3 py-1.5 backdrop-blur-xs">
                ⭐ Level {level}
              </div>
              <div className="rounded-xl bg-white/15 px-3 py-1.5 backdrop-blur-xs">
                ⚡ {xp} XP
              </div>
            </div>
          </div>

          <Link
            to="/leaderboard"
            className="w-full rounded-full border-b-4 border-amber-600 bg-gradient-to-r from-amber-300 to-yellow-400 py-2 text-center font-display text-sm font-bold text-slate-900 shadow transition hover:brightness-105"
          >
            View Progress →
          </Link>
        </div>

        {/* 2. AI Quiz Challenge */}
        <div className="flex flex-col justify-between rounded-3xl border-2 border-sky-300 bg-gradient-to-b from-white to-sky-50 p-4 shadow-xl dark:border-cyan-500/40 dark:from-slate-900 dark:to-indigo-950">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-indigo-700 dark:text-cyan-300">
              ⚡ AI Quiz Challenge
            </h3>
            <span className="rounded-full bg-rose-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
              New
            </span>
          </div>

          <div className="my-2.5 flex items-center gap-3">
            <div className="hidden h-20 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-pink-300 bg-pink-100 sm:block">
              <AvatarDisplay
                value="/avatars/gaming-girl.jpg"
                alt="Quiz Helper"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1">
              <div className="mb-2 rounded-xl border border-sky-200 bg-white p-2 text-center text-xs font-extrabold text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                {prompt}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => pickQuiz(idx)}
                    className={`truncate rounded-full border-b-2 px-2 py-1 text-xs font-extrabold shadow transition ${
                      OPTION_COLORS[idx]
                    } ${quizPicked === idx && idx === correctIdx ? 'ring-2 ring-emerald-300' : ''}`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Link
            to="/quiz"
            className="w-full rounded-full border-b-4 border-amber-600 bg-gradient-to-r from-amber-300 to-yellow-400 py-2 text-center font-display text-sm font-bold text-slate-900 shadow transition hover:brightness-105"
          >
            Start Quiz ›
          </Link>
        </div>

        {/* 3. Mini-Game Zone */}
        <div className="flex flex-col justify-between rounded-3xl border-2 border-sky-300 bg-gradient-to-b from-white to-sky-50 p-4 shadow-xl dark:border-cyan-500/40 dark:from-slate-900 dark:to-slate-950">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-sky-700 dark:text-cyan-300">
              🎮 Mini-Game Zone
            </h3>
            <Link
              to="/games/dino-world"
              className="rounded-full bg-purple-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white hover:bg-purple-500"
            >
              Play Full ›
            </Link>
          </div>
          <MiniRunnerGame
            onCollectReward={(c, s) => {
              setBonusCoins((p) => p + c);
              setBonusStars((p) => p + s);
            }}
          />
        </div>

        {/* 4. Rewards & Achievements (Deep Purple Card) */}
        <div className="flex flex-col justify-between rounded-3xl border-2 border-purple-400/70 bg-gradient-to-b from-purple-700 via-indigo-800 to-purple-900 p-4 text-white shadow-xl">
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <Trophy className="h-5 w-5 text-amber-300" />
            <span>Rewards &amp; Achievements</span>
          </div>

          <div className="my-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-white/15 p-2 backdrop-blur-xs">
              <div className="text-2xl">⭐</div>
              <div className="mt-0.5 font-display text-xs font-bold">x{totalStars}</div>
            </div>
            <div className="rounded-2xl bg-white/15 p-2 backdrop-blur-xs">
              <div className="text-2xl">🪙</div>
              <div className="mt-0.5 font-display text-xs font-bold">{totalCoins}</div>
            </div>
            <div className="rounded-2xl bg-white/15 p-2 backdrop-blur-xs">
              <div className="text-2xl">👑</div>
              <div className="mt-0.5 font-display text-xs font-bold">
                x{Math.max(1, user?.defeatedBossesCount ?? 1)}
              </div>
            </div>
          </div>

          <div className="mb-3 flex items-center justify-between rounded-2xl bg-white/15 px-3 py-2 text-xs backdrop-blur-xs">
            <div className="flex items-center gap-2">
              <span className="text-lg">🏅</span>
              <div>
                <div className="text-[10px] font-bold text-amber-200">Recent Achievement</div>
                <div className="font-bold">Quiz Master!</div>
              </div>
            </div>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400 text-slate-900">
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleOpenChest}
              className="inline-flex items-center justify-center gap-1 rounded-full border-b-4 border-pink-700 bg-gradient-to-r from-pink-500 to-rose-500 py-2 font-display text-xs font-bold text-white shadow"
            >
              <Gift className="h-3.5 w-3.5" /> Chest
            </button>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-1 rounded-full border-b-4 border-amber-600 bg-gradient-to-r from-amber-300 to-yellow-400 py-2 font-display text-xs font-bold text-slate-900 shadow"
            >
              <ShoppingBag className="h-3.5 w-3.5" /> View All →
            </Link>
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
