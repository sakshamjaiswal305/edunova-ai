export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: 'student' | 'admin';
  xp: number;
  level: number;
  coins: number;
  streak: number;
  equippedAvatar: string;
  defeatedBossesCount: number;
  unlockedAvatarIds: number[];
  lastChestAt: string | null;
  createdAt?: string;
}

export interface WorldItem {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  emoji: string;
  theme_color: string;
  action_label: string;
  action_type: 'quiz' | 'boss';
  boss_slug: string | null;
  sort_order: number;
}

export interface BossItem {
  id: number;
  slug: string;
  name: string;
  emoji: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  max_hp: number;
  damage_per_hit: number;
  reward_coins: number;
  reward_xp: number;
  badge_name?: string;
  accent_color: string;
  description: string;
  sort_order: number;
  defeated?: boolean;
}

export interface QuestionItem {
  id: number;
  worldId: number | null;
  board?: string;
  medium?: string;
  standard: string;
  subject: string;
  chapter?: string;
  prompt: string;
  options: { A: string; B: string; C: string; D: string };
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  coinReward: number;
  xpReward: number;
  timeLimitSec: number;
}

export interface QuizFiltersPayload {
  activeBoard?: string;
  activeMedium?: string;
  boards?: string[];
  boardSpecificCounts?: Record<string, number>;
  mediumCounts?: Record<string, number>;
  totalQuestions: number;
  standards: string[];
  subjects: string[];
  counts: { standard: string; subject: string; count: number; board_specific?: number; medium_specific?: number }[];
}

export interface AvatarItem {
  id: number;
  name: string;
  emoji: string;
  image_url?: string | null;
  category?: string;
  badge_label?: string;
  cost: number;
  description: string;
  sort_order: number;
  unlocked?: boolean;
  equipped?: boolean;
}

export interface LeaderboardRow {
  rank: number;
  id: number;
  name: string;
  avatar: string;
  xp: number;
  level: number;
  coins: number;
  streak: number;
  isCurrentUser: boolean;
}

export interface ResearchPaper {
  id: number;
  title: string;
  authors: string;
  fileName: string | null;
  fileSizeLabel: string;
  pageCount: number;
  keywords: string[];
  shortSummary: string;
  detailedSummary: string;
  objectives: string[];
  methodology: string[];
  results: string[];
  takeaways: string[];
  terms: { term: string; definition: string }[];
  isSample: boolean;
  hasDownload: boolean;
  createdAt: string;
}

export interface HubPayload {
  settings: Record<string, string>;
  stats: {
    totalWorlds: number;
    totalBosses: number;
    totalQuestions: number;
    totalPapers: number;
  };
  worlds: WorldItem[];
  bosses: BossItem[];
  user: UserProfile | null;
}

export interface ChapterCount {
  chapter: string;
  count: number;
  board_specific?: number;
}

export interface TextbookItem {
  id: number;
  board: string;
  standard: string;
  subject: string;
  chapter: string;
  title: string;
  description: string;
  source_type: 'official_link' | 'uploaded_pdf';
  external_url: string | null;
  stored_path: string | null;
  file_name: string | null;
  file_size_label: string | null;
}

export interface QuizCompleteResult {
  mode: 'quiz' | 'boss';
  score: number;
  totalQuestions: number;
  maxCombo: number;
  coinsEarned: number;
  xpEarned: number;
  victory: boolean;
  leveledUp: boolean;
  bossName: string | null;
  badgeEarned?: string | null;
  bonusCoins: number;
  bonusXp: number;
}
