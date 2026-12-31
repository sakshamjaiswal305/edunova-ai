import { X } from 'lucide-react';

interface MysteryChestModalProps {
  open: boolean;
  loading: boolean;
  reward: { coins: number; xp: number } | null;
  error: string | null;
  onClose: () => void;
}

export function MysteryChestModal({
  open,
  loading,
  reward,
  error,
  onClose,
}: MysteryChestModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="hud-panel animate-fade-up relative w-full max-w-sm p-6 text-center">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="animate-float mb-3 text-6xl">{error ? '⏳' : '🎁'}</div>

        {loading && (
          <>
            <h3 className="font-display text-2xl font-bold">Unlocking Chest...</h3>
            <p className="mt-2 text-sm text-slate-500">Rolling your daily treasure!</p>
          </>
        )}

        {!loading && reward && (
          <>
            <h3 className="font-display text-2xl font-bold text-amber-600 dark:text-amber-300">
              Daily Loot Unlocked!
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Come back tomorrow for another free treasure chest!
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-500/40 dark:bg-amber-500/15">
                <div className="text-2xl">🪙</div>
                <div className="font-display text-xl font-bold text-amber-700 dark:text-amber-300">
                  +{reward.coins}
                </div>
                <div className="text-[11px] font-bold uppercase text-amber-600 dark:text-amber-400">
                  Coins
                </div>
              </div>
              <div className="rounded-2xl border border-sky-300 bg-sky-50 p-3 dark:border-cyan-500/40 dark:bg-cyan-500/15">
                <div className="text-2xl">⚡</div>
                <div className="font-display text-xl font-bold text-sky-700 dark:text-cyan-300">
                  +{reward.xp}
                </div>
                <div className="text-[11px] font-bold uppercase text-sky-600 dark:text-cyan-400">
                  XP
                </div>
              </div>
            </div>
            <button onClick={onClose} className="launch-btn mt-5 w-full py-2.5 text-sm">
              Awesome!
            </button>
          </>
        )}

        {!loading && error && (
          <>
            <h3 className="font-display text-xl font-bold">Chest Resting</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{error}</p>
            <button
              onClick={onClose}
              className="mt-5 w-full rounded-full bg-slate-800 py-2.5 text-sm font-bold text-white hover:bg-slate-700 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              Got it
            </button>
          </>
        )}
      </div>
    </div>
  );
}
