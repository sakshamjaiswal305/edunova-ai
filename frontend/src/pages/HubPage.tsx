import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import type { HubPayload, UserProfile } from '../types';
import { MysteryChestModal } from '../components/MysteryChestModal';
import { AvatarDisplay } from '../components/AvatarDisplay';

export function HubPage() {
  const navigate = useNavigate();
  const { user, openAuthModal, setUserDirect } = useAuth();
  const [hub, setHub] = useState<HubPayload | null>(null);
  const [chestOpen, setChestOpen] = useState(false);
  const [chestLoading, setChestLoading] = useState(false);
  const [chestReward, setChestReward] = useState<{ coins: number; xp: number } | null>(null);
  const [chestError, setChestError] = useState<string | null>(null);

  useEffect(() => {
    api<HubPayload>('/api/game/hub')
      .then((data) => {
        setHub(data);
        if (data.user) setUserDirect(data.user);
      })
      .catch(() => {});
  }, [user?.id, setUserDirect]);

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

  const settings = hub?.settings || {};
  const missionBadge = settings.mission_badge || 'INTELLIGENT LEARNING ECOSYSTEM';
  const sectorLabel = settings.sector_label || 'SECTOR 01';
  const sectorTitle = settings.sector_title || 'COMPUTER SCIENCE 1';
  const bossObjLabel = settings.boss_objective_label || 'BOSS OBJECTIVE';
  const bossObjTitle = settings.boss_objective_title || 'ESCAPE THE CITY';

  const avatar = user?.equippedAvatar || '/avatars/cool-gamer-boy.jpg';
  const level = user?.level ?? 2;
  const xp = user?.xp ?? 320;
  const streak = user?.streak ?? 5;
  const coins = user?.coins ?? 280;
  const defeated = user?.defeatedBossesCount ?? 0;
  const totalBosses = hub?.stats.totalBosses ?? 3;

  const featureCards = [
    {
      emoji: '🌍',
      title: '1. Adventure World',
      desc: 'Unlock colorful worlds and finish fun missions!',
      action: () => navigate('/worlds'),
      accent: 'from-emerald-400/20 to-teal-400/10 border-emerald-300/70 dark:border-emerald-500/40',
    },
    {
      emoji: '⚡',
      title: '2. Battle Quiz',
      desc: 'CBSE • GSEB • ICSE • Std 1–12 quizzes!',
      action: () => navigate('/quiz'),
      accent: 'from-amber-400/20 to-orange-400/10 border-amber-300/70 dark:border-amber-500/40',
    },
    {
      emoji: '🦸',
      title: '3. Avatar Shop',
      desc: 'Unlock cool hero emojis using earned coins.',
      action: () => navigate('/shop'),
      accent: 'from-pink-400/20 to-purple-400/10 border-pink-300/70 dark:border-pink-500/40',
    },
    {
      emoji: '👾',
      title: '4. AI Boss Battle',
      desc: 'Answer right to damage giant robot bosses!',
      action: () => navigate('/bosses'),
      accent: 'from-rose-400/20 to-red-400/10 border-rose-300/70 dark:border-rose-500/40',
    },
    {
      emoji: '🎁',
      title: '5. Mystery Rewards',
      desc: 'Open your daily treasure chest for free coins!',
      action: handleOpenChest,
      accent: 'from-yellow-400/20 to-amber-400/10 border-yellow-300/70 dark:border-yellow-500/40',
    },
    {
      emoji: '🏆',
      title: '6. Leaderboard',
      desc: 'See your rank among top student heroes.',
      action: () => navigate('/leaderboard'),
      accent: 'from-sky-400/20 to-indigo-400/10 border-sky-300/70 dark:border-sky-500/40',
    },
  ];

  return (
    <div className="animate-fade-up flex flex-1 flex-col justify-evenly gap-3 pb-3">
      {/* Hero Mission Banner */}
      <section className="hud-panel relative overflow-hidden p-4 sm:p-6">
        {/* Top Ribbon */}
        <div className="mb-3.5 flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/60 bg-gradient-to-r from-[#0d1f3c] via-[#17284f] to-[#0a2d44] px-4 py-1 font-display text-xs font-bold tracking-wider text-cyan-200 shadow-lg shadow-cyan-500/20 sm:text-sm">
            <span>✨</span>
            <span>{missionBadge}</span>
          </div>
        </div>

        <div className="grid items-center gap-4 lg:grid-cols-3">
          {/* Left Column: Sector 01 Card */}
          <div className="rounded-3xl border-2 border-sky-200 bg-white/85 p-3.5 shadow-sm sm:p-4 dark:border-cyan-500/35 dark:bg-slate-900/75">
            <div className="mb-2.5 flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-extrabold tracking-[0.14em] text-sky-600 dark:text-cyan-400">
                  {sectorLabel}
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                  {sectorTitle}
                </h2>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                LIVE
              </span>
            </div>

            <div className="space-y-1.5">
              <button
                onClick={() => navigate('/analyzer')}
                className="flex w-full items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50/70 px-3 py-2 text-left transition hover:scale-[1.01] hover:border-sky-400 dark:border-cyan-500/25 dark:bg-slate-800/70 dark:hover:border-cyan-400"
              >
                <span className="text-xl">📄</span>
                <span>
                  <span className="block text-sm font-bold leading-tight">AI Paper Analyzer</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Upload PDF • Summary & Terms
                  </span>
                </span>
              </button>

              <button
                onClick={() => navigate('/worlds')}
                className="flex w-full items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50/70 px-3 py-2 text-left transition hover:scale-[1.01] hover:border-sky-400 dark:border-cyan-500/25 dark:bg-slate-800/70 dark:hover:border-cyan-400"
              >
                <span className="text-xl">🗺️</span>
                <span>
                  <span className="block text-sm font-bold leading-tight">Adventure World Map</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {hub?.stats.totalWorlds ?? 3} Worlds • Unlock Stages
                  </span>
                </span>
              </button>

              <button
                onClick={() => navigate('/quiz')}
                className="flex w-full items-center gap-3 rounded-2xl border border-purple-200 bg-purple-50/70 px-3 py-2 text-left transition hover:scale-[1.01] hover:border-purple-400 dark:border-purple-500/30 dark:bg-slate-800/70 dark:hover:border-purple-400"
              >
                <span className="text-xl">⚡</span>
                <span>
                  <span className="block text-sm font-bold leading-tight">Quick Battle Quiz</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    CBSE • GSEB • ICSE • Std 1–12
                  </span>
                </span>
              </button>
            </div>
          </div>

          {/* Center Column: Hero Showcase */}
          <div className="flex flex-col items-center justify-center py-1 text-center">
            <div className="relative mb-4">
              <div className="animate-float flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-sky-300 bg-gradient-to-br from-sky-100 via-blue-100 to-purple-100 shadow-xl sm:h-36 sm:w-36 dark:border-cyan-400/70 dark:from-slate-800 dark:via-blue-950 dark:to-purple-950">
                <AvatarDisplay
                  value={avatar}
                  alt="Your Hero Avatar"
                  className="h-full w-full object-cover"
                  emojiClassName="text-6xl"
                  fetchPriority="high"
                />
              </div>
              <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 px-3.5 py-0.5 font-display text-xs font-bold text-slate-900 shadow-md">
                Level {level} Hero
              </span>
            </div>

            <button
              onClick={() => navigate('/quiz')}
              className="launch-btn mt-1 px-8 py-2.5 text-base sm:text-lg"
            >
              <span>🎮</span>
              <span>PLAY NOW</span>
            </button>

            {!user && (
              <button
                onClick={openAuthModal}
                className="mt-2 text-xs font-semibold text-sky-700 underline underline-offset-4 hover:text-blue-700 dark:text-cyan-300"
              >
                Sign in free to save progress & open daily chest
              </button>
            )}
          </div>

          {/* Right Column: Boss Objective Card */}
          <div className="rounded-3xl border-2 border-sky-200 bg-white/85 p-3.5 shadow-sm sm:p-4 dark:border-cyan-500/35 dark:bg-slate-900/75">
            <div className="text-[11px] font-extrabold tracking-[0.14em] text-rose-500 dark:text-rose-400">
              {bossObjLabel}
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
              {bossObjTitle}
            </h2>
            <div className="mt-0.5 text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400">
              DEFEAT ROBOTS: {defeated} / {totalBosses}
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400 transition-all duration-500"
                style={{ width: `${Math.min(100, (defeated / Math.max(1, totalBosses)) * 100)}%` }}
              />
            </div>

            <div className="my-2.5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl border border-sky-200 bg-sky-50 p-2 dark:border-cyan-500/30 dark:bg-slate-800/80">
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">XP</div>
                <div className="font-display text-base font-bold text-sky-600 sm:text-lg dark:text-cyan-300">
                  {xp}
                </div>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-2 dark:border-amber-500/30 dark:bg-slate-800/80">
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">STREAK</div>
                <div className="font-display text-base font-bold text-amber-600 sm:text-lg dark:text-amber-300">
                  {streak}d 🔥
                </div>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-2 dark:border-emerald-500/30 dark:bg-slate-800/80">
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">COINS</div>
                <div className="font-display text-base font-bold text-emerald-600 sm:text-lg dark:text-emerald-300">
                  {coins}
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate('/bosses')}
              className="w-full rounded-full bg-gradient-to-r from-rose-500 to-pink-600 px-4 py-2 text-sm font-display font-bold text-white shadow-md transition hover:scale-[1.02] hover:brightness-110"
            >
              👾 Challenge Boss Battle
            </button>
          </div>
        </div>
      </section>

      {/* Bottom 6 Feature Grid Cards */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {featureCards.map((card) => (
          <button
            key={card.title}
            onClick={card.action}
            className={`hud-panel flex items-center gap-3.5 bg-gradient-to-br p-4 text-left ${card.accent}`}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/90 text-2xl shadow-sm dark:bg-slate-800/90">
              {card.emoji}
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold leading-snug text-slate-900 dark:text-white">
                {card.title}
              </h3>
              <p className="mt-0.5 text-xs leading-snug text-slate-600 dark:text-slate-300">{card.desc}</p>
            </div>
          </button>
        ))}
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
