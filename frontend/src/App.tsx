import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { HubPage } from './pages/HubPage';

const AnalyzerPage = lazy(() => import('./pages/AnalyzerPage').then((m) => ({ default: m.AnalyzerPage })));
const WorldsPage = lazy(() => import('./pages/WorldsPage').then((m) => ({ default: m.WorldsPage })));
const BossesPage = lazy(() => import('./pages/BossesPage').then((m) => ({ default: m.BossesPage })));
const PlayArenaPage = lazy(() => import('./pages/PlayArenaPage').then((m) => ({ default: m.PlayArenaPage })));
const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const QuizSelectPage = lazy(() => import('./pages/QuizSelectPage').then((m) => ({ default: m.QuizSelectPage })));
const LevelGamePage = lazy(() => import('./pages/LevelGamePage').then((m) => ({ default: m.LevelGamePage })));

export default function App() {
  return (
    <div className="bg-grid flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-3 sm:px-6 sm:pt-4">
        <Suspense
          fallback={
            <div className="flex flex-1 items-center justify-center py-16 text-sm font-bold text-sky-600 dark:text-cyan-300">
              Loading...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HubPage />} />
            <Route path="/analyzer" element={<AnalyzerPage />} />
            <Route path="/worlds" element={<WorldsPage />} />
            <Route path="/quiz" element={<QuizSelectPage />} />
            <Route path="/bosses" element={<BossesPage />} />
            <Route path="/play" element={<PlayArenaPage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/games/:levelId" element={<LevelGamePage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <AuthModal />
    </div>
  );
}
