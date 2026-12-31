import { Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { HubPage } from './pages/HubPage';
import { AnalyzerPage } from './pages/AnalyzerPage';
import { WorldsPage } from './pages/WorldsPage';
import { BossesPage } from './pages/BossesPage';
import { PlayArenaPage } from './pages/PlayArenaPage';
import { ShopPage } from './pages/ShopPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { AdminPage } from './pages/AdminPage';
import { QuizSelectPage } from './pages/QuizSelectPage';

export default function App() {
  return (
    <div className="bg-grid flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-3 sm:px-6 sm:pt-4">
        <Routes>
          <Route path="/" element={<HubPage />} />
          <Route path="/analyzer" element={<AnalyzerPage />} />
          <Route path="/worlds" element={<WorldsPage />} />
          <Route path="/quiz" element={<QuizSelectPage />} />
          <Route path="/bosses" element={<BossesPage />} />
          <Route path="/play" element={<PlayArenaPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
      <Footer />
      <AuthModal />
    </div>
  );
}
