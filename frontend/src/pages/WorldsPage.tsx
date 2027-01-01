import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Crown, Play, Star, Trophy } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import type { QuestionItem, UserProfile } from '../types';
import { AvatarDisplay } from '../components/AvatarDisplay';
import { MiniRunnerGame } from '../components/MiniRunnerGame';
import { MysteryChestModal } from '../components/MysteryChestModal';

interface IslandNode {
  id: string;
  level: number;
  name: string;
  emoji: string;
  stars: number;
  offsetClass: string;
}

const ISLANDS: IslandNode[] = [
  { id: 'math-island', level: 1, name: 'Math Island', emoji: '🧮', stars: 3, offsetClass: 'lg:translate-y-4' },
  { id: 'science-quest', level: 2, name: 'Science Quest', emoji: '🔭', stars: 3, offsetClass: 'lg:-translate-y-4' },
  { id: 'quiz-battle', level: 3, name: 'Quiz Battle', emoji: '🏰', stars: 3, offsetClass: 'lg:translate-y-1' },
  { id: 'dino-world', level: 4, name: 'Dino World', emoji: '🦖', stars: 3, offsetClass: 'lg:translate-y-5' },
  { id: 'magic-forest', level: 5, name: 'Magic Forest', emoji: '🔮', stars: 3, offsetClass: 'lg:translate-y-2' },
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
    api<{ questions: QuestionItem[] }>('/api/game/questions?standard=Std%203&limit=1')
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

  const prompt = quickQ ? quickQ.prompt : 'What is 5 × 3 ?';
  const options = quickQ
    ? [quickQ.options.A, quickQ.options.B, quickQ.options.C, quickQ.options.D]
    : ['12', '15', '18', '20'];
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
    <div className="animate-fade-up space-y-4 pb-5">
      {/* Main Floating Sky & Ocean Island World (Light: Sunny Sky | Dark: Cosmic Starlit Night) */}
      <section className="relative overflow-hidden rounded-[2rem] border-4 border-sky-300 bg-gradient-to-b from-sky-400 via-sky-500 to-blue-600 p-4 text-white shadow-2xl sm:p-6 dark:border-indigo-400/40 dark:from-[#070b24] dark:via-[#161142] dark:to-[#0c214a]">
        {/* Decorative clouds / nebula glow */}
        <div className="pointer-events-none absolute left-1/4 top-2 h-24 w-64 rounded-full bg-white/25 blur-2xl dark:bg-fuchsia-500/20" />
        <div className="pointer-events-none absolute right-10 top-6 h-20 w-52 rounded-full bg-white/20 blur-2xl dark:bg-cyan-400/20" />

        {/* Top Row: Mascot + Wooden Sign & Top-Right Treasure Chest Sign */}
        <div className="relative mb-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center">
              <div className="h-16 w-16 overflow-hidden rounded-full border-4 border-white bg-sky-100 shadow-xl sm:h-20 sm:w-20">
                <AvatarDisplay
                  value={user?.equippedAvatar || '/avatars/cool-gamer-boy.jpg'}
                  alt="Hero"
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="-ml-4 mt-9 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-sky-500 text-xl shadow-lg">
                🤖
              </span>
            </div>

            {/* Wooden Speech Sign */}
            <div className="rounded-2xl border-2 border-amber-950/70 bg-gradient-to-b from-amber-600 via-amber-700 to-amber-800 px-4 py-2 text-xs font-extrabold text-amber-50 shadow-xl">
              <div>Let&apos;s Start</div>
              <div className="text-yellow-200">Our Learning Adventure! ⭐</div>
            </div>
          </div>

          {/* Right Wooden Treasure Chest Sign */}
          <button
            onClick={handleOpenChest}
            className="flex items-center gap-3 rounded-2xl border-2 border-amber-950/70 bg-gradient-to-b from-amber-600 via-amber-700 to-amber-800 px-4 py-2 text-left text-white shadow-xl transition hover:scale-105"
          >
            <span className="text-3xl drop-shadow">🎁</span>
            <div>
              <div className="font-display text-sm font-bold text-yellow-200">Complete Levels</div>
              <div className="text-[11px] font-bold text-amber-100">Get Amazing Rewards!</div>
            </div>
          </button>
        </div>

        {/* 5 Staggered Floating Islands + Glowing Energy Path */}
        <div className="relative py-4">
          <svg
            viewBox="0 0 1000 130"
            preserveAspectRatio="none"
            className="pointer-events-none absolute left-0 top-1/2 hidden h-32 w-full -translate-y-1/2 lg:block"
          >
            <path
              d="M 85 80 Q 190 20, 300 40 T 500 65 T 700 85 T 915 70"
              fill="none"
              stroke="rgba(253, 224, 71, 0.9)"
              strokeWidth="12"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {ISLANDS.map((island) => {
              const prog = islandProgress[island.id];
              const earned = prog?.stars ?? island.stars;
              return (
                <div
                  key={island.id}
                  onClick={() => navigate(`/games/${island.id}`)}
                  className={`group relative flex cursor-pointer flex-col items-center transition-all duration-200 hover:-translate-y-2 ${island.offsetClass}`}
                >
                  {/* Floating Grass & Rock Island */}
                  <div className="relative flex w-full flex-col items-center rounded-[2rem] border-2 border-emerald-200/80 border-b-[10px] border-b-amber-900 bg-gradient-to-b from-lime-400 via-emerald-500 to-green-700 p-4 text-center shadow-2xl dark:border-cyan-300/60 dark:border-b-[#2c190c] dark:from-emerald-500/90 dark:via-teal-700/95 dark:to-slate-900 dark:shadow-cyan-500/25">
                    {prog?.completed && (
                      <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-yellow-300 text-slate-900 shadow">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}

                    {/* Island Landmark Icon */}
                    <div className="animate-float mb-2 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/70 bg-white/25 text-4xl shadow-inner backdrop-blur-xs transition group-hover:scale-110">
                      {island.emoji}
                    </div>

                    {/* Wooden Level & Title Plaque */}
                    <div className="w-full rounded-xl border-2 border-amber-950/80 bg-gradient-to-b from-amber-600 via-amber-700 to-amber-800 px-2 py-1.5 shadow-lg">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-yellow-200">
                        Lv.{island.level}
                      </div>
                      <div className="font-display text-sm font-bold text-white drop-shadow-sm">
                        {island.name}
                      </div>
                      <div className="mt-0.5 flex justify-center gap-0.5">
                        {Array.from({ length: 3 }).map((_, s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s < earned ? 'fill-yellow-300 text-yellow-300' : 'text-amber-950/50'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Glossy Yellow-Gold Play Button */}
                    <button
                      type="button"
                      className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-full border-b-4 border-amber-600 bg-gradient-to-b from-yellow-300 via-amber-300 to-amber-400 py-1.5 font-display text-xs font-bold text-slate-900 shadow-lg transition group-hover:brightness-105"
                    >
                      <span>Play</span>
                      <Play className="h-3 w-3 fill-slate-900" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom 4 Exact Style Cards */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* 1. Your Progress (Warm Wooden Frame / Dark Wood Nocturnal Frame) */}
        <div className="flex flex-col justify-between rounded-3xl border-4 border-amber-950/80 bg-gradient-to-b from-[#8b5229] via-[#6e3e1c] to-[#4f2b12] p-4 text-white shadow-xl dark:border-amber-500/45 dark:from-[#3d2110] dark:via-[#2c170b] dark:to-[#1e0f07] dark:shadow-amber-500/10">
          <div className="flex items-center gap-2 font-display text-base font-bold text-amber-100">
            <Crown className="h-5 w-5 fill-amber-300 text-amber-300" />
            <span>Your Progress</span>
          </div>

          <div className="my-3 flex items-center justify-around gap-3">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 88 88">
                <circle
                  cx="44"
                  cy="44"
                  r="36"
                  fill="rgba(0,0,0,0.25)"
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
              <div className="rounded-xl border border-amber-400/30 bg-black/25 px-3 py-1.5">
                ⭐ Level {level}
              </div>
              <div className="rounded-xl border border-purple-400/30 bg-black/25 px-3 py-1.5">
                ⚡ {xp} XP
              </div>
            </div>
          </div>

          <Link
            to="/leaderboard"
            className="w-full rounded-full border-b-4 border-amber-600 bg-gradient-to-b from-yellow-300 to-amber-400 py-2 text-center font-display text-sm font-bold text-slate-900 shadow-lg transition hover:brightness-105"
          >
            View Progress →
          </Link>
        </div>

        {/* 2. AI Quiz Challenge (Vibrant Purple Frame) */}
        <div className="flex flex-col justify-between rounded-3xl border-4 border-purple-400/80 bg-gradient-to-b from-indigo-600 via-purple-700 to-indigo-900 p-4 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-yellow-200">
              ⚡ AI Quiz Challenge
            </h3>
            <span className="rounded-full bg-rose-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow">
              New
            </span>
          </div>

          <div className="my-2.5 flex items-center gap-3">
            <div className="hidden h-20 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-pink-300 bg-pink-100 shadow sm:block">
              <AvatarDisplay
                value="/avatars/gaming-girl.jpg"
                alt="Quiz Helper"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1">
              <div className="mb-2 rounded-2xl bg-white p-2 text-center text-xs font-extrabold text-slate-900 shadow">
                {prompt}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => pickQuiz(idx)}
                    className={`truncate rounded-full border-b-2 px-2 py-1 text-xs font-extrabold shadow transition ${
                      OPTION_COLORS[idx]
                    } ${quizPicked === idx && idx === correctIdx ? 'ring-2 ring-white' : ''}`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Link
            to="/quiz"
            className="inline-flex w-full items-center justify-center gap-1 rounded-full border-b-4 border-amber-600 bg-gradient-to-b from-yellow-300 to-amber-400 py-2 font-display text-sm font-bold text-slate-900 shadow-lg transition hover:brightness-105"
          >
            <span>Start Quiz</span>
            <Play className="h-3.5 w-3.5 fill-slate-900" />
          </Link>
        </div>

        {/* 3. Mini-Game Zone (Teal/Emerald Nature Frame) */}
        <div className="flex flex-col justify-between rounded-3xl border-4 border-teal-400/80 bg-gradient-to-b from-teal-500 via-emerald-600 to-teal-800 p-4 text-white shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-base font-bold">🎮 Mini-Game Zone</h3>
            <Link
              to="/games/dino-world"
              className="rounded-full bg-purple-600 px-3 py-0.5 text-[10px] font-extrabold text-white shadow hover:bg-purple-500"
            >
              Play Game ▶
            </Link>
          </div>
          <MiniRunnerGame
            onCollectReward={(c, s) => {
              setBonusCoins((p) => p + c);
              setBonusStars((p) => p + s);
            }}
          />
        </div>

        {/* 4. Rewards & Achievements (Warm Wooden Frame / Dark Wood Nocturnal Frame) */}
        <div className="flex flex-col justify-between rounded-3xl border-4 border-amber-950/80 bg-gradient-to-b from-[#8b5229] via-[#6e3e1c] to-[#4f2b12] p-4 text-white shadow-xl dark:border-amber-500/45 dark:from-[#3d2110] dark:via-[#2c170b] dark:to-[#1e0f07] dark:shadow-amber-500/10">
          <div className="flex items-center gap-2 font-display text-base font-bold text-amber-100">
            <Trophy className="h-5 w-5 text-amber-300" />
            <span>Rewards &amp; Achievements</span>
          </div>

          <div className="my-2.5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl border border-amber-400/30 bg-black/25 p-2">
              <div className="text-2xl">⭐</div>
              <div className="mt-0.5 font-display text-xs font-bold">x{totalStars}</div>
            </div>
            <div className="rounded-2xl border border-amber-400/30 bg-black/25 p-2">
              <div className="text-2xl">🪙</div>
              <div className="mt-0.5 font-display text-xs font-bold">{totalCoins}</div>
            </div>
            <div className="rounded-2xl border border-amber-400/30 bg-black/25 p-2">
              <div className="text-2xl">👑</div>
              <div className="mt-0.5 font-display text-xs font-bold">
                x{Math.max(1, user?.defeatedBossesCount ?? 1)}
              </div>
            </div>
          </div>

          <div className="mb-3 flex items-center justify-between rounded-2xl border border-amber-400/30 bg-black/25 px-3 py-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-lg">🏅</span>
              <div>
                <div className="font-bold text-yellow-200">Quiz Master!</div>
                <div className="text-[10px] text-amber-100">Solve 10 quizzes</div>
              </div>
            </div>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400 text-slate-900">
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            </span>
          </div>

          <Link
            to="/shop"
            className="w-full rounded-full border-b-4 border-amber-600 bg-gradient-to-b from-yellow-300 to-amber-400 py-2 text-center font-display text-sm font-bold text-slate-900 shadow-lg transition hover:brightness-105"
          >
            View All →
          </Link>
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
