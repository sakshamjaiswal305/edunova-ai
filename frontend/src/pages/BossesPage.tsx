import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Swords, Trophy, Zap, Heart, Coins } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import type { BossItem } from '../types';

const BOSS_THEME: Record<
  string,
  {
    cardBorder: string;
    cardBg: string;
    topBar: string;
    halo: string;
    ring: string;
    btn: string;
    hpBar: string;
  }
> = {
  rose: {
    cardBorder: 'border-rose-400/50 hover:border-rose-400',
    cardBg:
      'from-white via-rose-50/40 to-orange-50/50 dark:from-slate-900/95 dark:via-[#1a1020]/95 dark:to-[#1d1216]/95',
    topBar: 'from-rose-500 via-orange-400 to-amber-400',
    halo: 'bg-rose-500/25',
    ring: 'border-rose-400/60 bg-gradient-to-br from-rose-500/20 to-orange-500/15',
    btn: 'from-rose-500 via-red-500 to-orange-500 shadow-[0_6px_0_#9f1239,0_14px_28px_rgba(244,63,94,0.35)]',
    hpBar: 'from-rose-500 to-orange-400',
  },
  purple: {
    cardBorder: 'border-purple-400/50 hover:border-fuchsia-400',
    cardBg:
      'from-white via-purple-50/40 to-fuchsia-50/50 dark:from-slate-900/95 dark:via-[#161028]/95 dark:to-[#18122b]/95',
    topBar: 'from-purple-500 via-fuchsia-500 to-indigo-400',
    halo: 'bg-purple-500/30',
    ring: 'border-purple-400/60 bg-gradient-to-br from-purple-500/25 to-fuchsia-500/15',
    btn: 'from-purple-600 via-violet-600 to-indigo-600 shadow-[0_6px_0_#4c1d95,0_14px_28px_rgba(139,92,246,0.35)]',
    hpBar: 'from-purple-500 to-fuchsia-400',
  },
  cyan: {
    cardBorder: 'border-cyan-400/55 hover:border-cyan-300',
    cardBg:
      'from-white via-sky-50/40 to-cyan-50/50 dark:from-slate-900/95 dark:via-[#0b192c]/95 dark:to-[#0a1e30]/95',
    topBar: 'from-cyan-400 via-sky-500 to-blue-500',
    halo: 'bg-cyan-400/25',
    ring: 'border-cyan-400/60 bg-gradient-to-br from-cyan-500/25 to-blue-500/15',
    btn: 'from-cyan-500 via-sky-500 to-blue-600 shadow-[0_6px_0_#1e3a8a,0_14px_28px_rgba(6,182,212,0.38)]',
    hpBar: 'from-cyan-400 to-blue-500',
  },
};

const DIFF_META: Record<string, { label: string; stars: string; cls: string }> = {
  Easy: {
    label: 'EASY',
    stars: '⭐',
    cls: 'bg-emerald-500/15 text-emerald-700 border-emerald-400/50 dark:text-emerald-300',
  },
  Medium: {
    label: 'MEDIUM',
    stars: '⭐⭐',
    cls: 'bg-amber-500/15 text-amber-700 border-amber-400/50 dark:text-amber-300',
  },
  Hard: {
    label: 'HARD',
    stars: '⭐⭐⭐',
    cls: 'bg-rose-500/15 text-rose-700 border-rose-400/50 dark:text-rose-300',
  },
};

export function BossesPage() {
  const { user } = useAuth();
  const [bosses, setBosses] = useState<BossItem[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    api<{ bosses: BossItem[] }>('/api/game/bosses')
      .then((d) => setBosses(d.bosses))
      .catch(() => {});
  }, [user?.id]);

  const defeatedCount = bosses.filter((b) => b.defeated).length;
  const totalCoins = bosses.reduce((s, b) => s + (b.reward_coins || 0), 0);
  const totalXp = bosses.reduce((s, b) => s + (b.reward_xp || 0), 0);

  return (
    <div className="animate-fade-up flex flex-col justify-center gap-3 pb-2 lg:min-h-[calc(100vh-184px)]">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold leading-none sm:text-[26px]">
            👾 AI Boss Battle
          </h1>
          <span className="inline-flex items-center gap-1 rounded-full border border-purple-400/40 bg-purple-500/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-purple-700 dark:text-purple-300">
            <Swords className="h-3 w-3" /> Learning Games
          </span>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-sky-300 bg-white px-3.5 py-1.5 text-xs font-bold text-sky-700 shadow-sm transition hover:bg-sky-50 dark:border-cyan-500/40 dark:bg-slate-900 dark:text-cyan-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Hub
        </Link>
      </div>

      {/* Single-Row Arena Progress Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="flex items-center justify-between rounded-2xl border border-emerald-400/35 bg-white/80 px-4 py-2 shadow-sm backdrop-blur dark:bg-slate-900/75">
          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Trophy className="h-3.5 w-3.5" /> Defeated
          </span>
          <span className="font-display text-lg font-bold leading-none">
            {defeatedCount} / {bosses.length || 3}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-amber-400/35 bg-white/80 px-4 py-2 shadow-sm backdrop-blur dark:bg-slate-900/75">
          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            <Coins className="h-3.5 w-3.5" /> Total Coins
          </span>
          <span className="font-display text-lg font-bold leading-none">+{totalCoins}</span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-cyan-400/35 bg-white/80 px-4 py-2 shadow-sm backdrop-blur dark:bg-slate-900/75">
          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-cyan-400">
            <Zap className="h-3.5 w-3.5" /> Bonus XP
          </span>
          <span className="font-display text-lg font-bold leading-none">+{totalXp}</span>
        </div>
      </div>

      {/* 3 Boss Cards — Sized to fit completely on 1 screen with ZERO scroll */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {bosses.map((b, idx) => {
          const theme = BOSS_THEME[b.accent_color] || BOSS_THEME.rose;
          const diff = DIFF_META[b.difficulty] || DIFF_META.Easy;
          const hpPercent = Math.min(100, Math.round((b.max_hp / 150) * 100));

          return (
            <div
              key={b.id}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 bg-gradient-to-b p-5 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${theme.cardBorder} ${theme.cardBg}`}
            >
              {/* Glowing Top Accent Bar */}
              <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${theme.topBar}`} />

              <div>
                {/* Top Badges Row */}
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider ${diff.cls}`}
                  >
                    {diff.label} <span>{diff.stars}</span>
                  </span>

                  {b.defeated ? (
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      ✓ DEFEATED
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] font-bold text-slate-400">
                      BOSS 0{idx + 1}
                    </span>
                  )}
                </div>

                {/* Boss Spotlight Halo */}
                <div className="relative mx-auto mb-2.5 flex h-[88px] w-[88px] items-center justify-center">
                  <div
                    className={`absolute inset-0 rounded-full blur-lg transition duration-300 group-hover:scale-125 ${theme.halo}`}
                  />
                  <div
                    className={`animate-float relative flex h-[76px] w-[76px] items-center justify-center rounded-full border-2 text-5xl shadow-inner backdrop-blur-sm ${theme.ring}`}
                  >
                    {b.emoji}
                  </div>
                </div>

                {/* Name & Description */}
                <div className="text-center">
                  <h2 className="font-display text-[26px] font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
                    {b.name}
                  </h2>
                  <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-slate-300/70 bg-white/80 px-3 py-0.5 text-xs font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                    <span>Level:</span>
                    <span
                      className={
                        b.difficulty === 'Easy'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : b.difficulty === 'Medium'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                      }
                    >
                      {b.difficulty}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 min-h-[2.25rem] text-[13px] leading-snug text-slate-600 dark:text-slate-300">
                    {b.description}
                  </p>
                </div>

                {/* Threat / HP Bar */}
                <div className="mt-2.5">
                  <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Heart className="h-3 w-3 text-rose-500" /> BOSS HEALTH
                    </span>
                    <span className="font-mono text-slate-800 dark:text-white">
                      {b.max_hp} HP
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${theme.hpBar}`}
                      style={{ width: `${hpPercent}%` }}
                    />
                  </div>
                </div>

                {/* Structured Reward Stat Grid */}
                <div className="mt-2.5 grid grid-cols-2 gap-2.5 text-center">
                  <div className="rounded-xl border border-amber-400/30 bg-amber-50/70 py-2 dark:bg-amber-500/10">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                      🪙 Coins
                    </div>
                    <div className="font-display text-lg font-bold leading-tight text-amber-700 dark:text-amber-300">
                      +{b.reward_coins}
                    </div>
                  </div>
                  <div className="rounded-xl border border-cyan-400/30 bg-sky-50/70 py-2 dark:bg-cyan-500/10">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-cyan-300">
                      ⚡ Bonus XP
                    </div>
                    <div className="font-display text-lg font-bold leading-tight text-sky-700 dark:text-cyan-300">
                      +{b.reward_xp}
                    </div>
                  </div>
                </div>
                {b.badge_name && (
                  <div className="mt-2 rounded-full border border-purple-400/35 bg-purple-500/10 px-2.5 py-0.5 text-center text-[11px] font-bold text-purple-700 dark:text-purple-300">
                    🏅 Reward Badge: {b.badge_name}
                  </div>
                )}
              </div>

              {/* 3D Bouncy Tinted Launch Button */}
              <button
                onClick={() => navigate(`/play?mode=boss&boss=${encodeURIComponent(b.slug)}`)}
                className={`mt-3.5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r py-3 font-display text-sm font-bold tracking-wide text-white transition-all duration-150 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-1 ${theme.btn}`}
              >
                <Swords className="h-4 w-4" />
                <span>{b.defeated ? 'Rematch Boss' : 'Fight Boss'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
