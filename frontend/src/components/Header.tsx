import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { EduNovaIcon } from './EduNovaLogo';
import { AvatarDisplay } from './AvatarDisplay';

const NAV_ITEMS = [
  { to: '/', label: 'Hub', emoji: '🏠', end: true },
  { to: '/analyzer', label: 'Paper Analyzer', emoji: '📄', end: false },
  { to: '/quiz', label: 'Quiz Generator', emoji: '⚡', end: false },
  { to: '/bosses', label: 'Learning Games', emoji: '🎮', end: false },
  { to: '/shop', label: 'Avatars', emoji: '🛍️', end: false },
  { to: '/leaderboard', label: 'Ranks', emoji: '🏆', end: false },
];

export function Header() {
  const { dark, toggleTheme } = useTheme();
  const { user, openAuthModal, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const coins = user?.coins ?? 280;
  const xp = user?.xp ?? 320;

  return (
    <header className="sticky top-0 z-40 border-b border-sky-200/80 bg-white/85 backdrop-blur-xl dark:border-sky-500/25 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand Logo */}
        <button
          onClick={() => navigate('/')}
          className="flex shrink-0 items-center gap-3 text-left"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-400/50 bg-slate-950/90 p-1.5 shadow-lg dark:border-cyan-400/50">
            <EduNovaIcon className="h-full w-full" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              EDUNOVA{' '}
              <span className="bg-gradient-to-r from-purple-500 to-cyan-400 bg-clip-text text-transparent">
                AI
              </span>
            </span>
            <span className="block whitespace-nowrap text-[11px] font-semibold tracking-tight text-sky-600 sm:text-xs dark:text-cyan-400">
              Research. Learn. Challenge. Grow.
            </span>
          </span>
        </button>

        {/* Desktop Nav Pills */}
        <nav className="hidden items-center gap-0.5 rounded-full border border-sky-200 bg-sky-50/90 p-1 lg:flex dark:border-slate-700/80 dark:bg-slate-900/90">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1.5 text-[11px] font-semibold transition xl:px-2.5 xl:text-xs 2xl:gap-1.5 2xl:px-3.5 2xl:text-sm ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-white/80 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              <span>{item.emoji}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right HUD Pills */}
        <div className="flex shrink-0 items-center gap-1.5">
          <div className="hidden items-center gap-1 whitespace-nowrap rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 sm:flex dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300">
            <span>🪙</span>
            <span>{coins}</span>
          </div>
          <div className="hidden items-center gap-1 whitespace-nowrap rounded-full border border-sky-300 bg-sky-100 px-2.5 py-1 text-xs font-bold text-sky-800 sm:flex dark:border-cyan-500/40 dark:bg-cyan-500/15 dark:text-cyan-300">
            <span>⚡</span>
            <span>{xp} XP</span>
          </div>

          <button
            onClick={toggleTheme}
            title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-200 bg-white text-base shadow-sm transition hover:scale-105 dark:border-slate-700 dark:bg-slate-800"
          >
            {dark ? '☀️' : '🌙'}
          </button>

          {user ? (
            <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
              <button
                onClick={() => navigate('/shop')}
                className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-2.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                title={`${user.name} (${user.email})`}
              >
                <AvatarDisplay
                  value={user.equippedAvatar}
                  alt={user.name}
                  className="h-6 w-6 rounded-full object-cover object-top"
                  emojiClassName="text-base"
                />
                <span className="hidden max-w-[100px] truncate 2xl:inline">{user.name}</span>
              </button>
              <button
                onClick={logout}
                title="Sign out"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={openAuthModal}
              className="hidden whitespace-nowrap rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 sm:inline-flex"
            >
              Sign In
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-200 bg-white lg:hidden dark:border-slate-700 dark:bg-slate-800"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="border-t border-sky-200 bg-white/95 px-4 py-4 backdrop-blur-xl lg:hidden dark:border-slate-800 dark:bg-slate-950/95">
          <div className="mb-3 flex flex-wrap items-center gap-2 sm:hidden">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
              🪙 {coins}
            </span>
            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800 dark:bg-cyan-500/20 dark:text-cyan-300">
              ⚡ {xp} XP
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white'
                      : 'bg-sky-50 text-slate-800 dark:bg-slate-900 dark:text-slate-200'
                  }`
                }
              >
                <span>{item.emoji}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            {user ? (
              <button
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300 py-2 text-sm font-bold text-rose-600 dark:border-rose-500/40 dark:text-rose-300"
              >
                <LogOut className="h-4 w-4" /> Sign Out ({user.name})
              </button>
            ) : (
              <button
                onClick={() => {
                  openAuthModal();
                  setMobileOpen(false);
                }}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-2.5 text-sm font-bold text-white"
              >
                Sign In / Create Free Account
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
