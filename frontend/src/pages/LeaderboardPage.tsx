import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import type { LeaderboardRow } from '../types';
import { AvatarDisplay } from '../components/AvatarDisplay';

export function LeaderboardPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState<LeaderboardRow[]>([]);

  useEffect(() => {
    api<{ leaderboard: LeaderboardRow[] }>('/api/game/leaderboard')
      .then((d) => setRows(d.leaderboard))
      .catch(() => {});
  }, [user?.id, user?.xp]);

  function medal(rank: number) {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `${rank}.`;
  }

  return (
    <div className="animate-fade-up mx-auto max-w-3xl space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">🏆 Hero Leaderboard</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Live rankings powered by your real SQLite XP progress!
          </p>
        </div>
        <Link
          to="/"
          className="rounded-full border border-sky-300 bg-white px-4 py-2 text-sm font-bold text-sky-700 hover:bg-sky-50 dark:border-cyan-500/40 dark:bg-slate-900 dark:text-cyan-300"
        >
          ← Hub
        </Link>
      </div>

      <div className="hud-panel space-y-3 p-4 sm:p-6">
        {rows.map((r) => (
          <div
            key={r.id}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 transition ${
              r.isCurrentUser
                ? 'border-blue-500 bg-blue-50/90 shadow-sm dark:border-cyan-400 dark:bg-cyan-500/15'
                : 'border-sky-200/80 bg-white/80 dark:border-slate-700/80 dark:bg-slate-900/70'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="w-8 text-center font-display text-xl font-bold">
                {medal(r.rank)}
              </span>
              <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-sky-300 bg-sky-100 dark:border-cyan-500/40 dark:bg-slate-800">
                <AvatarDisplay
                  value={r.avatar}
                  alt={r.name}
                  className="h-full w-full object-cover object-top"
                  emojiClassName="text-2xl"
                />
              </span>
              <div>
                <div className="flex items-center gap-2 font-display text-lg font-bold">
                  <span>{r.name}</span>
                  {r.isCurrentUser && (
                    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-cyan-500 dark:text-slate-950">
                      YOU
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Level {r.level} • Streak {r.streak}d 🔥 • 🪙 {r.coins}
                </div>
              </div>
            </div>
            <div className="rounded-full bg-sky-100 px-4 py-1.5 font-mono text-sm font-bold text-sky-800 dark:bg-cyan-500/20 dark:text-cyan-300">
              {r.xp} XP
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
