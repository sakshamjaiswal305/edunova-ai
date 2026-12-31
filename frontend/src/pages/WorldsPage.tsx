import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import type { WorldItem } from '../types';

const BTN_COLOR: Record<string, string> = {
  emerald: 'from-emerald-500 to-teal-600',
  sky: 'from-sky-500 to-blue-600',
  purple: 'from-purple-500 to-fuchsia-600',
  rose: 'from-rose-500 to-pink-600',
  amber: 'from-amber-500 to-orange-600',
};

export function WorldsPage() {
  const [worlds, setWorlds] = useState<WorldItem[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    api<{ worlds: WorldItem[] }>('/api/game/worlds')
      .then((d) => setWorlds(d.worlds))
      .catch(() => {});
  }, []);

  function launchWorld(w: WorldItem) {
    if (w.action_type === 'boss' && w.boss_slug) {
      navigate(`/play?mode=boss&boss=${encodeURIComponent(w.boss_slug)}&world=${encodeURIComponent(w.slug)}`);
    } else {
      navigate(`/play?mode=quiz&world=${encodeURIComponent(w.slug)}`);
    }
  }

  return (
    <div className="animate-fade-up space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">🗺️ Adventure Worlds</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Explore realms, master computer science concepts, and unlock boss arenas!
          </p>
        </div>
        <Link
          to="/"
          className="rounded-full border border-sky-300 bg-white px-4 py-2 text-sm font-bold text-sky-700 hover:bg-sky-50 dark:border-cyan-500/40 dark:bg-slate-900 dark:text-cyan-300"
        >
          ← Hub
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {worlds.map((w) => (
          <div key={w.id} className="hud-panel flex flex-col justify-between p-6 text-center">
            <div>
              <div className="animate-float mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-3xl bg-sky-100/80 text-6xl shadow-inner dark:bg-slate-800">
                {w.emoji}
              </div>
              <h2 className="font-display text-xl font-bold">{w.name}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{w.subtitle}</p>
            </div>
            <button
              onClick={() => launchWorld(w)}
              className={`mt-6 w-full rounded-full bg-gradient-to-r py-3 font-display text-sm font-bold text-white shadow-md transition hover:scale-[1.02] hover:brightness-110 ${
                BTN_COLOR[w.theme_color] || BTN_COLOR.sky
              }`}
            >
              {w.action_label} →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
