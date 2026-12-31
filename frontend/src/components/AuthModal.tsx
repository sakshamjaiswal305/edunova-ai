import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EduNovaIcon } from './EduNovaLogo';

export function AuthModal() {
  const { authModalOpen, closeAuthModal, login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!authModalOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      setName('');
      setPassword('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function fillDemo(type: 'student' | 'admin') {
    setMode('login');
    setError('');
    if (type === 'student') {
      setEmail('hero@eduquest.local');
      setPassword('Hero@123');
    } else {
      setEmail('admin@eduquest.local');
      setPassword('Admin@123');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="hud-panel animate-fade-up relative w-full max-w-md p-6">
        <button
          onClick={closeAuthModal}
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 text-center">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/40 bg-slate-950 p-1.5 shadow-lg">
            <EduNovaIcon className="h-full w-full" />
          </div>
          <h2 className="font-display text-2xl font-bold">
            {mode === 'login' ? 'Welcome Back to EDUNOVA AI!' : 'Join EDUNOVA AI Free'}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Save XP, coins, defeated bosses & uploaded PDFs (100% free)
          </p>
        </div>

        <div className="mb-4 grid grid-cols-2 rounded-xl bg-sky-100/70 p-1 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-1.5 text-sm font-bold transition ${
              mode === 'login' ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-cyan-300' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-lg py-1.5 text-sm font-bold transition ${
              mode === 'register' ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-cyan-300' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Hero Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav"
                className="w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hero@eduquest.local"
              className="w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="launch-btn mt-2 w-full py-2.5 text-base disabled:opacity-60"
          >
            {busy ? 'Please wait...' : mode === 'login' ? '🚀 Enter EDUNOVA AI' : '✨ Create Free Account'}
          </button>
        </form>

        <div className="mt-4 border-t border-sky-200/70 pt-3 dark:border-slate-800">
          <p className="mb-2 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Quick Local Demo Fill
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('student')}
              className="rounded-xl border border-emerald-300 bg-emerald-50 px-2 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              🧑‍🚀 Student Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              className="rounded-xl border border-purple-300 bg-purple-50 px-2 py-1.5 text-xs font-bold text-purple-700 hover:bg-purple-100 dark:border-purple-500/40 dark:bg-purple-500/15 dark:text-purple-300"
            >
              🛡️ Admin Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
