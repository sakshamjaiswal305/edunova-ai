import { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Sparkles, Star } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import type { AvatarItem, UserProfile } from '../types';
import { AvatarDisplay } from '../components/AvatarDisplay';

type FilterTab = 'All' | 'Boys' | 'Girls' | 'Animals' | 'Fantasy' | 'Superheroes' | 'Gaming';

const BADGE_STYLES: Record<string, { icon: string; classes: string }> = {
  Popular: {
    icon: '⭐',
    classes: 'border-sky-300/80 bg-gradient-to-r from-blue-600 to-sky-500 text-white',
  },
  New: {
    icon: '🌿',
    classes: 'border-emerald-300/80 bg-gradient-to-r from-emerald-600 to-teal-500 text-white',
  },
  Special: {
    icon: '✨',
    classes: 'border-amber-300/80 bg-gradient-to-r from-amber-500 to-orange-500 text-white',
  },
  Premium: {
    icon: '👑',
    classes: 'border-purple-300/80 bg-gradient-to-r from-purple-700 to-fuchsia-600 text-white',
  },
  Legendary: {
    icon: '🔥',
    classes: 'border-yellow-300/80 bg-gradient-to-r from-orange-600 to-rose-600 text-white',
  },
};

export function ShopPage() {
  const { user, openAuthModal, setUserDirect } = useAuth();
  const [avatars, setAvatars] = useState<AvatarItem[]>([]);
  const [tab, setTab] = useState<FilterTab>('All');
  const [msg, setMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  async function loadShop() {
    const data = await api<{ avatars: AvatarItem[] }>('/api/game/shop/avatars');
    setAvatars(data.avatars);
  }

  useEffect(() => {
    void loadShop();
  }, [user?.id, user?.equippedAvatar, user?.coins]);

  async function handleAction(avatar: AvatarItem) {
    if (!user) {
      openAuthModal();
      return;
    }
    setMsg(null);
    try {
      const res = await api<{ action: string; user: UserProfile }>(
        `/api/game/shop/avatars/${avatar.id}/action`,
        { method: 'POST' }
      );
      setUserDirect(res.user);
      setMsg({
        text:
          res.action === 'purchased_and_equipped'
            ? `Unlocked & equipped ${avatar.name}!`
            : `Equipped ${avatar.name}!`,
      });
    } catch (err) {
      setMsg({ text: (err as Error).message, isError: true });
    }
  }

  const filtered = avatars.filter((a) => {
    if (tab === 'All') return true;
    return (a.category || '')
      .split(',')
      .map((s) => s.trim())
      .includes(tab);
  });

  const tabs: { id: FilterTab; label: string }[] = [
    { id: 'All', label: '⭐ All' },
    { id: 'Boys', label: '👦 Boys' },
    { id: 'Girls', label: '👧 Girls' },
    { id: 'Animals', label: '🐾 Animals' },
    { id: 'Fantasy', label: '🪄 Fantasy' },
    { id: 'Superheroes', label: '🛡️ Superheroes' },
    { id: 'Gaming', label: '🎮 Gaming' },
  ];

  const equippedAvatar = user?.equippedAvatar || '/avatars/cool-gamer-boy.jpg';

  return (
    <div className="animate-fade-up space-y-3.5 pb-6">
      {/* Compact Header & Category Tabs in one clean band */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h1 className="font-display text-2xl font-bold">🛍️ Avatar Shop</h1>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Free starter avatars for both Boys & Girls — unlock more with coins!
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-full border px-3 py-1 text-xs font-extrabold transition ${
                  tab === t.id
                    ? 'border-cyan-400 bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow'
                    : 'border-sky-200 bg-white/80 text-slate-700 hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 shadow-sm dark:border-amber-500/40 dark:bg-amber-500/20 dark:text-amber-300">
            🪙 {user?.coins ?? 280} Coins
          </div>
        </div>
      </div>

      {msg && (
        <div
          className={`rounded-xl border px-3 py-2 text-xs font-bold ${
            msg.isError
              ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300'
              : 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Compact Main Grid (All 6 fit cleanly on 1 screen!) + Right Preview Sidebar */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 lg:col-span-9">
          {filtered.map((a) => {
            const hasNativeImage = Boolean(a.image_url);
            const badgeStyle = a.badge_label ? BADGE_STYLES[a.badge_label] : undefined;
            return (
              <div
                key={a.id}
                className={`group overflow-hidden rounded-2xl border-2 bg-gradient-to-b from-white to-sky-50 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl dark:from-[#0f1735] dark:to-[#0b1026] ${
                  a.equipped
                    ? 'border-cyan-400 ring-2 ring-cyan-400/40'
                    : 'border-sky-200/80 hover:border-cyan-400 dark:border-indigo-500/40 dark:hover:border-cyan-400'
                }`}
              >
                <div className="relative aspect-[3/2] w-full overflow-hidden bg-slate-900">
                  {hasNativeImage ? (
                    <img
                      src={a.image_url!}
                      alt={a.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-6xl">
                      {a.emoji}
                    </div>
                  )}
                  {a.badge_label && (
                    <span
                      className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-display text-[11px] font-bold tracking-wide shadow-md ${
                        badgeStyle?.classes ?? 'border-slate-300 bg-slate-800 text-white'
                      }`}
                    >
                      <span>{badgeStyle?.icon ?? '✨'}</span>
                      <span>{a.badge_label}</span>
                    </span>
                  )}
                  {a.equipped && (
                    <span className="absolute right-2 top-2 rounded-full bg-emerald-500 px-2.5 py-0.5 font-display text-[10px] font-bold tracking-wide text-white shadow-md">
                      ✓ ACTIVE
                    </span>
                  )}
                </div>

                <div className="p-3 text-center">
                  <h2 className="font-display text-base font-bold leading-tight text-slate-900 dark:text-white">
                    {a.name}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{a.description}</p>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-xs font-bold ${
                        a.cost === 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-300'
                      }`}
                    >
                      {a.cost === 0 ? '🎁 Free' : `🪙 ${a.cost}`}
                    </span>

                    {a.equipped ? (
                      <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                        Equipped
                      </span>
                    ) : a.unlocked ? (
                      <button
                        onClick={() => handleAction(a)}
                        className="rounded-full bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-1 text-[11px] font-bold text-white shadow transition hover:brightness-110"
                      >
                        Equip
                      </button>
                    ) : (
                      <button
                        onClick={() => handleAction(a)}
                        className="rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-1 text-[11px] font-bold text-white shadow transition hover:brightness-110"
                      >
                        Unlock
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compact Right Sidebar: Your Avatar Preview */}
        <aside className="hud-panel flex flex-col items-center p-4 text-center lg:col-span-3">
          <h2 className="font-display text-base font-bold">Your Avatar</h2>

          <div className="relative my-3">
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400 opacity-75 blur-sm" />
            <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-cyan-300 bg-slate-900 shadow-xl">
              <AvatarDisplay
                value={equippedAvatar}
                alt="Your Avatar"
                className="h-full w-full object-cover"
                emojiClassName="flex h-full items-center justify-center text-5xl"
              />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 px-3 py-1 text-[11px] font-bold text-white shadow">
            <RefreshCw className="h-3 w-3" /> Live Profile Preview
          </div>

          <div className="mt-4 w-full space-y-1.5 border-t border-sky-200/70 pt-3 text-left dark:border-slate-700/70">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Avatar Benefits
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Cool 3D Look
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5 text-cyan-500" /> Shown on Leaderboard
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Star className="h-3.5 w-3.5 text-amber-500" /> Boss Battle Fighter
            </div>
          </div>

          <div className="mt-4 w-full rounded-xl border border-amber-400/40 bg-amber-50/70 p-2.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            ⭐ Collect, unlock &amp; equip all 12 HD hero avatars!
          </div>
        </aside>
      </div>
    </div>
  );
}
