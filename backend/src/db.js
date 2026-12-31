import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import { CURRICULUM_QUESTIONS } from './seedQuestions.js';
import { EXTRA_CURRICULUM_QUESTIONS } from './seedExtraQuestions.js';
import { TEXTBOOK_CHAPTER_QUESTIONS } from './seedTextbookPack.js';
import { buildMissingMassQuestions } from './seedMassBank.js';
import { BOARD_SPECIFIC_QUESTIONS } from './seedBoardPack.js';
import { resolveTextbookChapter } from './textbookChapters.js';
import { resolveFullTextbookChapter, buildChapterFillers } from './fullChapters.js';
import { GUJARATI_MEDIUM_QUESTIONS } from './seedGujaratiMedium.js';
import { BOSS_TIER_QUESTIONS } from './seedBossQuestions.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const defaultDbPath = resolve(__dirname, '../data/eduquest.db');
const dbPath = process.env.DB_PATH ? resolve(process.cwd(), process.env.DB_PATH) : defaultDbPath;

mkdirSync(dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA synchronous = NORMAL;');
db.exec('PRAGMA temp_store = MEMORY;');
db.exec('PRAGMA cache_size = -16000;');
db.exec('PRAGMA mmap_size = 134217728;');
db.exec('PRAGMA foreign_keys = ON;');

export function computeLevel(xp) {
  // Matches the Google Sites prototype: 320 XP -> Level 2 Hero, 500 XP -> Level 3 Hero
  if (xp < 150) return 1;
  return Math.floor((xp - 150) / 250) + 2;
}

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
      xp INTEGER NOT NULL DEFAULT 0,
      coins INTEGER NOT NULL DEFAULT 100,
      streak INTEGER NOT NULL DEFAULT 1,
      equipped_avatar TEXT NOT NULL DEFAULT '🧑‍🚀',
      last_chest_at TEXT,
      last_login_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS avatars (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      emoji TEXT NOT NULL UNIQUE,
      cost INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_avatars (
      user_id INTEGER NOT NULL,
      avatar_id INTEGER NOT NULL,
      unlocked_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, avatar_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (avatar_id) REFERENCES avatars(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS worlds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      emoji TEXT NOT NULL DEFAULT '🌍',
      theme_color TEXT NOT NULL DEFAULT 'emerald',
      action_label TEXT NOT NULL DEFAULT 'Start World',
      action_type TEXT NOT NULL DEFAULT 'quiz' CHECK (action_type IN ('quiz', 'boss')),
      boss_slug TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bosses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      emoji TEXT NOT NULL DEFAULT '🤖',
      difficulty TEXT NOT NULL DEFAULT 'Easy' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
      max_hp INTEGER NOT NULL DEFAULT 100,
      damage_per_hit INTEGER NOT NULL DEFAULT 25,
      reward_coins INTEGER NOT NULL DEFAULT 100,
      reward_xp INTEGER NOT NULL DEFAULT 150,
      accent_color TEXT NOT NULL DEFAULT 'rose',
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS defeated_bosses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      boss_id INTEGER NOT NULL,
      defeated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (boss_id) REFERENCES bosses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      world_id INTEGER,
      standard TEXT NOT NULL DEFAULT 'General',
      subject TEXT NOT NULL DEFAULT 'Computer & AI',
      prompt TEXT NOT NULL,
      option_a TEXT NOT NULL,
      option_b TEXT NOT NULL,
      option_c TEXT NOT NULL,
      option_d TEXT NOT NULL,
      correct_option TEXT NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
      explanation TEXT NOT NULL,
      coin_reward INTEGER NOT NULL DEFAULT 20,
      xp_reward INTEGER NOT NULL DEFAULT 30,
      time_limit_sec INTEGER NOT NULL DEFAULT 20,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (world_id) REFERENCES worlds(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      mode TEXT NOT NULL DEFAULT 'quiz' CHECK (mode IN ('quiz', 'boss')),
      boss_id INTEGER,
      world_id INTEGER,
      score INTEGER NOT NULL DEFAULT 0,
      total_questions INTEGER NOT NULL DEFAULT 0,
      max_combo INTEGER NOT NULL DEFAULT 1,
      coins_earned INTEGER NOT NULL DEFAULT 0,
      xp_earned INTEGER NOT NULL DEFAULT 0,
      victory INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (boss_id) REFERENCES bosses(id) ON DELETE SET NULL,
      FOREIGN KEY (world_id) REFERENCES worlds(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS papers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      title TEXT NOT NULL,
      authors TEXT NOT NULL DEFAULT 'Uploaded Document',
      file_name TEXT,
      stored_path TEXT,
      file_size_label TEXT NOT NULL DEFAULT '1.0 MB',
      page_count INTEGER NOT NULL DEFAULT 1,
      keywords_json TEXT NOT NULL DEFAULT '[]',
      short_summary TEXT NOT NULL,
      detailed_summary TEXT NOT NULL,
      objectives_json TEXT NOT NULL DEFAULT '[]',
      methodology_json TEXT NOT NULL DEFAULT '[]',
      results_json TEXT NOT NULL DEFAULT '[]',
      takeaways_json TEXT NOT NULL DEFAULT '[]',
      terms_json TEXT NOT NULL DEFAULT '[]',
      is_sample INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS textbooks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      board TEXT NOT NULL DEFAULT 'ALL',
      standard TEXT NOT NULL DEFAULT 'ALL',
      subject TEXT NOT NULL DEFAULT 'ALL',
      chapter TEXT NOT NULL DEFAULT 'Full Textbook',
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      source_type TEXT NOT NULL DEFAULT 'official_link' CHECK (source_type IN ('official_link', 'uploaded_pdf')),
      external_url TEXT,
      stored_path TEXT,
      file_name TEXT,
      file_size_label TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe migration for existing SQLite databases created before standard/subject columns
  const qCols = db.prepare('PRAGMA table_info(questions)').all().map((c) => c.name);
  if (!qCols.includes('standard')) {
    db.exec("ALTER TABLE questions ADD COLUMN standard TEXT NOT NULL DEFAULT 'General';");
  }
  if (!qCols.includes('subject')) {
    db.exec("ALTER TABLE questions ADD COLUMN subject TEXT NOT NULL DEFAULT 'Computer & AI';");
  }
  if (!qCols.includes('chapter')) {
    db.exec("ALTER TABLE questions ADD COLUMN chapter TEXT NOT NULL DEFAULT 'Core Chapter';");
  }
  if (!qCols.includes('board')) {
    db.exec("ALTER TABLE questions ADD COLUMN board TEXT NOT NULL DEFAULT 'ALL';");
  }
  if (!qCols.includes('medium')) {
    db.exec("ALTER TABLE questions ADD COLUMN medium TEXT NOT NULL DEFAULT 'English';");
  }
  if (!qCols.includes('boss_tier')) {
    db.exec('ALTER TABLE questions ADD COLUMN boss_tier TEXT;');
  }

  const bCols = db.prepare('PRAGMA table_info(bosses)').all().map((c) => c.name);
  if (!bCols.includes('badge_name')) {
    db.exec("ALTER TABLE bosses ADD COLUMN badge_name TEXT NOT NULL DEFAULT 'Arena Champion';");
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS user_badges (
      user_id INTEGER NOT NULL,
      badge_name TEXT NOT NULL,
      unlocked_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, badge_name),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const aCols = db.prepare('PRAGMA table_info(avatars)').all().map((c) => c.name);
  if (!aCols.includes('image_url')) {
    db.exec('ALTER TABLE avatars ADD COLUMN image_url TEXT;');
  }
  if (!aCols.includes('category')) {
    db.exec("ALTER TABLE avatars ADD COLUMN category TEXT NOT NULL DEFAULT 'Boys';");
  }
  if (!aCols.includes('badge_label')) {
    db.exec("ALTER TABLE avatars ADD COLUMN badge_label TEXT NOT NULL DEFAULT '';");
  }

  const uCols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
  if (!uCols.includes('preferred_board')) {
    db.exec("ALTER TABLE users ADD COLUMN preferred_board TEXT NOT NULL DEFAULT 'CBSE';");
  }

  // Performance indexes for hot quiz, leaderboard, and avatar queries
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_questions_filter ON questions(board, medium, standard, subject);
    CREATE INDEX IF NOT EXISTS idx_users_xp ON users(xp DESC);
    CREATE INDEX IF NOT EXISTS idx_user_avatars_user ON user_avatars(user_id);
  `);
}

export function seedDatabase() {
  // Settings
  const defaultSettings = [
    ['mission_badge', 'INTELLIGENT LEARNING ECOSYSTEM'],
    ['sector_label', 'SECTOR 01'],
    ['sector_title', 'COMPUTER SCIENCE 1'],
    ['boss_objective_label', 'BOSS OBJECTIVE'],
    ['boss_objective_title', 'ESCAPE THE CITY'],
    ['chest_min_coins', '40'],
    ['chest_max_coins', '120'],
    ['chest_xp_bonus', '25'],
  ];
  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)'
  );
  for (const [k, v] of defaultSettings) {
    insertSetting.run(k, v);
  }

  // Avatars (matches EduQuest shop)
  const avatarCount = db.prepare('SELECT COUNT(*) AS count FROM avatars').get().count;
  if (avatarCount === 0) {
    const insertAvatar = db.prepare(
      'INSERT INTO avatars (name, emoji, cost, description, sort_order) VALUES (?, ?, ?, ?, ?)'
    );
    const seedAvatars = [
      ['Astro', '🧑‍🚀', 0, 'Starter cosmic explorer ready for Mission 01.', 1],
      ['Hero', '🦸', 50, 'Fearless defender of the AI City skyline.', 2],
      ['Wizard', '🧙', 80, 'Master of algorithms, loops & arcane spells.', 3],
      ['Bot', '🤖', 100, 'Tactical cyber companion with lightning reflexes.', 4],
      ['Fox', '🦊', 120, 'Clever strategist who spots every hidden pattern.', 5],
      ['Dragon', '🐉', 200, 'Legendary guardian of Cyber Space.', 6],
    ];
    for (const a of seedAvatars) insertAvatar.run(...a);
  }

  // Bosses
  const bossCount = db.prepare('SELECT COUNT(*) AS count FROM bosses').get().count;
  if (bossCount === 0) {
    const insertBoss = db.prepare(
      `INSERT INTO bosses (slug, name, emoji, difficulty, max_hp, damage_per_hit, reward_coins, reward_xp, accent_color, description, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    insertBoss.run(
      'overfit-titan',
      'Overfit Titan',
      '🤖',
      'Easy',
      100,
      25,
      100,
      150,
      'rose',
      'Memorizes training data instead of generalizing. Hit it with sharp fundamentals!',
      1
    );
    insertBoss.run(
      'hydragraph',
      'HydraGraph',
      '🐉',
      'Medium',
      125,
      25,
      150,
      220,
      'purple',
      'Multi-headed knowledge graph beast guarding RAG & retrieval secrets.',
      2
    );
    insertBoss.run(
      'chronos-v',
      'Chronos-V',
      '👾',
      'Hard',
      150,
      25,
      200,
      300,
      'cyan',
      'Final temporal boss bending latency and attention across Cyber Space.',
      3
    );
  }

  // Worlds
  const worldCount = db.prepare('SELECT COUNT(*) AS count FROM worlds').get().count;
  if (worldCount === 0) {
    const insertWorld = db.prepare(
      `INSERT INTO worlds (slug, name, subtitle, emoji, theme_color, action_label, action_type, boss_slug, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    insertWorld.run(
      'code-forest',
      'World 1: Code Forest',
      'Learn logic, loops & basics.',
      '🌳',
      'emerald',
      'Start World',
      'quiz',
      null,
      1
    );
    insertWorld.run(
      'ai-city',
      'World 2: AI City',
      'Neural nets & smart chatbots.',
      '🤖',
      'sky',
      'Fight Boss',
      'boss',
      'overfit-titan',
      2
    );
    insertWorld.run(
      'cyber-space',
      'World 3: Cyber Space',
      'RAG, research & security.',
      '🌌',
      'purple',
      'Enter Arena',
      'boss',
      'hydragraph',
      3
    );
  }

  // Questions (exact 5 from prototype + 3 bonus questions for rich replayability)
  const questionCount = db.prepare('SELECT COUNT(*) AS count FROM questions').get().count;
  if (questionCount === 0) {
    const forestId = db.prepare('SELECT id FROM worlds WHERE slug = ?').get('code-forest')?.id ?? null;
    const aiCityId = db.prepare('SELECT id FROM worlds WHERE slug = ?').get('ai-city')?.id ?? null;
    const cyberId = db.prepare('SELECT id FROM worlds WHERE slug = ?').get('cyber-space')?.id ?? null;

    const insertQ = db.prepare(
      `INSERT INTO questions (world_id, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const seedQuestions = [
      [
        forestId,
        'What does AI stand for?',
        'Artificial Intelligence',
        'Automated Internet',
        'Active Input',
        'Advanced Index',
        'A',
        'AI stands for Artificial Intelligence!',
        20,
        30,
        20,
      ],
      [
        forestId,
        'Which shape is used for a decision in a flowchart?',
        'Circle',
        'Diamond',
        'Square',
        'Triangle',
        'B',
        'A diamond shape represents a Yes/No decision.',
        20,
        30,
        20,
      ],
      [
        forestId,
        'What is the brain of a computer?',
        'Monitor',
        'Keyboard',
        'CPU',
        'Mouse',
        'C',
        'CPU (Central Processing Unit) is the computer’s brain!',
        20,
        30,
        20,
      ],
      [
        aiCityId,
        'Which language is most popular for AI & Machine Learning?',
        'HTML',
        'Python',
        'CSS',
        'SQL',
        'B',
        'Python is the #1 language for AI and Data Science.',
        20,
        30,
        20,
      ],
      [
        cyberId,
        'What does RAG help an AI chatbot do?',
        'Draw pictures',
        'Use real document facts',
        'Play music',
        'Charge batteries',
        'B',
        'RAG grounds answers in real documents with citations!',
        20,
        30,
        20,
      ],
      [
        aiCityId,
        'What causes a model to perform well on training data but poorly on new data?',
        'Overfitting',
        'Compression',
        'Tokenization',
        'Caching',
        'A',
        'Overfitting happens when a model memorizes training data instead of learning general patterns.',
        25,
        35,
        25,
      ],
      [
        cyberId,
        'In a Transformer, which mechanism lets every word attend to every other word?',
        'Max Pooling',
        'Self-Attention',
        'Bubble Sort',
        'Hash Indexing',
        'B',
        'Self-Attention calculates relevance between all word pairs in parallel.',
        25,
        35,
        25,
      ],
      [
        forestId,
        'Which data structure follows Last-In, First-Out (LIFO)?',
        'Queue',
        'Array',
        'Stack',
        'Graph',
        'C',
        'A Stack pushes and pops elements from the top (LIFO).',
        20,
        30,
        20,
      ],
    ];
    for (const q of seedQuestions) insertQ.run(...q);
  }

  // Seed Standard-wise (Std 5–10) & Subject-wise (Maths, Science, English, Social Studies) questions idempotently
  const hasCurriculum = db
    .prepare("SELECT COUNT(*) AS count FROM questions WHERE subject IN ('Maths', 'Science', 'English', 'Social Studies')")
    .get().count;
  if (hasCurriculum === 0) {
    const insertCurr = db.prepare(
      `INSERT INTO questions (standard, subject, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 20, 30, 20)`
    );
    for (const q of CURRICULUM_QUESTIONS) {
      insertCurr.run(...q);
    }
  }

  // Seed Std 1–4, Std 11–12, Gujarati & Hindi questions idempotently
  const hasExtended = db
    .prepare("SELECT COUNT(*) AS count FROM questions WHERE standard IN ('Std 1', 'Std 12') OR subject IN ('Gujarati', 'Hindi')")
    .get().count;
  if (hasExtended === 0) {
    const insertExt = db.prepare(
      `INSERT INTO questions (standard, subject, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 20, 30, 20)`
    );
    for (const q of EXTRA_CURRICULUM_QUESTIONS) {
      insertExt.run(...q);
    }
  }

  // Seed comprehensive chapter-tagged textbook pack (eliminates 0 Qs for Computer & AI + enriches Std 1–12!)
  const hasTextbookPack = db
    .prepare("SELECT COUNT(*) AS count FROM questions WHERE chapter != 'Core Chapter'")
    .get().count;
  if (hasTextbookPack === 0) {
    const insertTb = db.prepare(
      `INSERT INTO questions (standard, subject, chapter, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 20, 30, 20)`
    );
    for (const q of TEXTBOOK_CHAPTER_QUESTIONS) {
      insertTb.run(...q);
    }
  }

  // Seed mass verified question bank so EVERY (Std 1–12 × 7 subjects) has at least 50 Qs (4,200+ total!)
  const massSeeded = db.prepare("SELECT value FROM settings WHERE key = 'mass_bank_v1'").get();
  if (!massSeeded) {
    const countStmt = db.prepare('SELECT COUNT(*) AS count FROM questions WHERE standard = ? AND subject = ?');
    const getCount = (std, subj) => countStmt.get(std, subj).count;
    const massRows = buildMissingMassQuestions(getCount, 50);

    const insertMass = db.prepare(
      `INSERT INTO questions (standard, subject, chapter, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 20, 30, 20)`
    );
    db.exec('BEGIN TRANSACTION;');
    try {
      for (const row of massRows) insertMass.run(...row);
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('mass_bank_v1', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Tag Gujarati & Gujarat-specific questions as GSEB + seed CBSE / GSEB / ICSE board packs idempotently
  const boardPackDone = db.prepare("SELECT value FROM settings WHERE key = 'board_pack_v1'").get();
  if (!boardPackDone) {
    db.exec('BEGIN TRANSACTION;');
    try {
      db.exec("UPDATE questions SET board = 'GSEB' WHERE subject = 'Gujarati' AND board = 'ALL';");
      const insertBoardQ = db.prepare(
        `INSERT INTO questions (board, standard, subject, chapter, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 20, 30, 20)`
      );
      for (const row of BOARD_SPECIFIC_QUESTIONS) insertBoardQ.run(...row);
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('board_pack_v1', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Re-organize ALL questions into numbered textbook chapters (Ch 1, Ch 2, Ch 3, Ch 4 / પાઠ / पाठ)
  // Eliminates generic "Core Chapter" labels across all 4,272 rows!
  const chMapDone = db.prepare("SELECT value FROM settings WHERE key = 'chapter_map_v2'").get();
  if (!chMapDone) {
    const allQs = db.prepare('SELECT id, standard, subject, prompt, explanation FROM questions').all();
    const updateCh = db.prepare('UPDATE questions SET chapter = ? WHERE id = ?');
    db.exec('BEGIN TRANSACTION;');
    try {
      for (const q of allQs) {
        const ch = resolveTextbookChapter(q.standard, q.subject, q.prompt, q.explanation);
        updateCh.run(ch, q.id);
      }
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('chapter_map_v2', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Upgrade to FULL textbook chapter catalog (Ch 1–14 for Std 10 Maths, Ch 1–13 Science, Ch 1–10/12 for all subjects!)
  const chMapV3 = db.prepare("SELECT value FROM settings WHERE key = 'chapter_map_v3'").get();
  if (!chMapV3) {
    const allQs = db.prepare('SELECT id, standard, subject, prompt, explanation FROM questions').all();
    const updateCh = db.prepare('UPDATE questions SET chapter = ? WHERE id = ?');
    const countCh = db.prepare('SELECT COUNT(*) AS count FROM questions WHERE standard = ? AND subject = ? AND chapter = ?');
    const insertFiller = db.prepare(
      `INSERT INTO questions (board, standard, subject, chapter, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 20, 30, 20)`
    );

    db.exec('BEGIN TRANSACTION;');
    try {
      for (const q of allQs) {
        const ch = resolveFullTextbookChapter(q.standard, q.subject, q.prompt, q.explanation);
        updateCh.run(ch, q.id);
      }
      const fillers = buildChapterFillers((std, subj, ch) => countCh.get(std, subj, ch).count);
      for (const row of fillers) insertFiller.run(...row);
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('chapter_map_v3', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Tag Gujarati/Hindi mediums + seed dedicated Gujarati-Medium MCQ pack (idempotent)
  const medDone = db.prepare("SELECT value FROM settings WHERE key = 'medium_pack_v1'").get();
  if (!medDone) {
    const gujRegex = /[\u0A80-\u0AFF]/;
    const allQs = db.prepare('SELECT id, subject, prompt FROM questions').all();
    const setMed = db.prepare('UPDATE questions SET medium = ? WHERE id = ?');
    const insertGujMed = db.prepare(
      `INSERT INTO questions (board, medium, standard, subject, chapter, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec)
       VALUES (?, 'Gujarati', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 20, 30, 20)`
    );
    db.exec('BEGIN TRANSACTION;');
    try {
      for (const q of allQs) {
        if (q.subject === 'Gujarati' || gujRegex.test(q.prompt)) {
          setMed.run('Gujarati', q.id);
        } else if (q.subject === 'Hindi') {
          setMed.run('BOTH', q.id);
        } else {
          setMed.run('English', q.id);
        }
      }
      for (const row of GUJARATI_MEDIUM_QUESTIONS) insertGujMed.run(...row);
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('medium_pack_v1', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Boss Revamp v1: Rename bosses to QuizBot / Knowledge Dragon / Time Guardian (all 100 HP)
  // + seed dedicated Easy/Medium/Hard boss-tier questions & badges (idempotent!)
  const bossRevamp = db.prepare("SELECT value FROM settings WHERE key = 'boss_revamp_v1'").get();
  if (!bossRevamp) {
    db.exec('BEGIN TRANSACTION;');
    try {
      db.prepare(
        `UPDATE bosses SET
          name = 'QuizBot',
          emoji = '🤖',
          difficulty = 'Easy',
          max_hp = 100,
          damage_per_hit = 25,
          reward_coins = 100,
          reward_xp = 150,
          badge_name = 'QuizBot Slayer',
          description = 'Basic MCQs, definitions & simple CS/DBMS concepts. Defeat in 4 sharp hits!'
         WHERE slug = 'overfit-titan'`
      ).run();

      db.prepare(
        `UPDATE bosses SET
          name = 'Knowledge Dragon',
          emoji = '🐉',
          difficulty = 'Medium',
          max_hp = 100,
          damage_per_hit = 20,
          reward_coins = 150,
          reward_xp = 220,
          badge_name = 'Dragon Tamer',
          description = 'Concept-based questions, SQL commands, output prediction & application!'
         WHERE slug = 'hydragraph'`
      ).run();

      db.prepare(
        `UPDATE bosses SET
          name = 'Time Guardian',
          emoji = '👾',
          difficulty = 'Hard',
          max_hp = 100,
          damage_per_hit = 20,
          reward_coins = 200,
          reward_xp = 300,
          badge_name = 'Time Master',
          description = 'Logical reasoning, DBMS normalization, tricky MCQs & scenario challenges!'
         WHERE slug = 'chronos-v'`
      ).run();

      const insertBossQ = db.prepare(
        `INSERT INTO questions (board, medium, boss_tier, standard, subject, chapter, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec)
         VALUES ('ALL', 'English', ?, 'General', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const q of BOSS_TIER_QUESTIONS) {
        const tier = q[0];
        const coin = tier === 'Hard' ? 35 : tier === 'Medium' ? 25 : 20;
        const xp = tier === 'Hard' ? 50 : tier === 'Medium' ? 40 : 30;
        const sec = tier === 'Hard' ? 25 : 20;
        insertBossQ.run(...q, coin, xp, sec);
      }

      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('boss_revamp_v1', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Upgrade Avatar Shop to 6 cute 3D Pixar-style character avatars (Tech Boy, Dream Girl, Wizard Boy, Space Girl, Super Boy, Princess)
  const avatarRevamp = db.prepare("SELECT value FROM settings WHERE key = 'avatar_shop_v2'").get();
  if (!avatarRevamp) {
    db.exec('BEGIN TRANSACTION;');
    try {
      const chars = [
        { emoji: '🧑‍🚀', name: 'Tech Boy', cost: 0, description: 'Future Innovator', image_url: '/avatars/tech-boy.jpg', category: 'Boys', badge_label: 'Popular', sort_order: 1 },
        { emoji: '🦸', name: 'Dream Girl', cost: 0, description: 'Happy Learner', image_url: '/avatars/dream-girl.jpg', category: 'Girls', badge_label: 'Popular', sort_order: 2 },
        { emoji: '🧙', name: 'Wizard Boy', cost: 150, description: 'Master of Magic', image_url: '/avatars/wizard-boy.jpg', category: 'Boys', badge_label: 'New', sort_order: 3 },
        { emoji: '🤖', name: 'Space Girl', cost: 150, description: 'Explore Beyond', image_url: '/avatars/space-girl.jpg', category: 'Girls', badge_label: 'Special', sort_order: 4 },
        { emoji: '🦊', name: 'Super Boy', cost: 120, description: 'Brave Defender', image_url: '/avatars/super-boy.jpg', category: 'Boys', badge_label: 'Special', sort_order: 5 },
        { emoji: '🐉', name: 'Princess', cost: 200, description: 'Royal Champion', image_url: '/avatars/princess.jpg', category: 'Girls', badge_label: 'Premium', sort_order: 6 },
      ];
      const upd = db.prepare(
        `UPDATE avatars SET name=?, cost=?, description=?, image_url=?, category=?, badge_label=?, sort_order=? WHERE emoji=?`
      );
      for (const c of chars) {
        upd.run(c.name, c.cost, c.description, c.image_url, c.category, c.badge_label, c.sort_order, c.emoji);
      }
      // Upgrade default equipped_avatar strings on seeded users to image URLs seamlessly
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/tech-boy.jpg' WHERE equipped_avatar = '🧑‍🚀'").run();
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/dream-girl.jpg' WHERE equipped_avatar = '🦸'").run();
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/wizard-boy.jpg' WHERE equipped_avatar = '🧙'").run();
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/space-girl.jpg' WHERE equipped_avatar = '🤖'").run();
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/super-boy.jpg' WHERE equipped_avatar = '🦊'").run();
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/princess.jpg' WHERE equipped_avatar = '🐉'").run();

      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('avatar_shop_v2', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Upgrade Avatar Shop to 15 character avatars (v3)
  const avatarRevampV3 = db.prepare("SELECT value FROM settings WHERE key = 'avatar_shop_v3'").get();
  if (!avatarRevampV3) {
    db.exec('BEGIN TRANSACTION;');
    try {
      db.exec('DELETE FROM avatars;');
      const v3Chars = [
        { emoji: '🎮', name: 'Cool Gamer Boy', cost: 150, description: 'Play Like a Pro', image_url: '/avatars/cool-gamer-boy.jpg', category: 'Boys,Gaming', badge_label: 'Popular', sort_order: 1 },
        { emoji: '🎧', name: 'Gaming Girl', cost: 150, description: 'Dream · Play · Win', image_url: '/avatars/gaming-girl.jpg', category: 'Girls,Gaming', badge_label: 'Popular', sort_order: 2 },
        { emoji: '🥷', name: 'Ninja Warrior', cost: 180, description: 'Be Fearless', image_url: '/avatars/ninja-warrior.jpg', category: 'Boys,Superheroes', badge_label: 'New', sort_order: 3 },
        { emoji: '👨‍🚀', name: 'Astronaut Boy', cost: 200, description: 'Reach for the Stars', image_url: '/avatars/astronaut-boy.jpg', category: 'Boys,Fantasy', badge_label: 'Special', sort_order: 4 },
        { emoji: '👑', name: 'Princess Girl', cost: 250, description: 'Live Like a Princess', image_url: '/avatars/princess-girl.jpg', category: 'Girls,Fantasy', badge_label: 'Premium', sort_order: 5 },
        { emoji: '🐼', name: 'Panda Friend', cost: 120, description: 'Stay Happy', image_url: '/avatars/panda-friend.jpg', category: 'Animals', badge_label: 'New', sort_order: 6 },
        { emoji: '🦖', name: 'Dino Champ', cost: 150, description: 'Roar & Play', image_url: '/avatars/dino-champ.jpg', category: 'Boys,Animals', badge_label: 'Special', sort_order: 7 },
        { emoji: '🧜‍♀️', name: 'Mermaid Princess', cost: 200, description: 'Explore the Ocean', image_url: '/avatars/mermaid-princess.jpg', category: 'Girls,Fantasy', badge_label: 'Popular', sort_order: 8 },
        { emoji: '🦸', name: 'Super Hero', cost: 300, description: 'Save the World', image_url: '/avatars/super-hero.jpg', category: 'Boys,Superheroes', badge_label: 'Legendary', sort_order: 9 },
        { emoji: '🧚', name: 'Fairy Magic', cost: 200, description: 'Believe in Magic', image_url: '/avatars/fairy-magic.jpg', category: 'Girls,Fantasy', badge_label: 'New', sort_order: 10 },
        { emoji: '🐉', name: 'Dragon King', cost: 300, description: 'Unleash Power', image_url: '/avatars/dragon-king.jpg', category: 'Animals,Fantasy', badge_label: 'Premium', sort_order: 11 },
        { emoji: '😎', name: 'Stylish Boy', cost: 180, description: 'Stay Cool', image_url: '/avatars/stylish-boy.jpg', category: 'Boys', badge_label: 'New', sort_order: 12 },
        { emoji: '🧙', name: 'Wizard Boy', cost: 200, description: 'Cast Magic', image_url: '/avatars/wizard-boy-v2.jpg', category: 'Boys,Fantasy', badge_label: 'Special', sort_order: 13 },
        { emoji: '🦄', name: 'Rainbow Unicorn', cost: 250, description: 'Dream Big', image_url: '/avatars/rainbow-unicorn.jpg', category: 'Animals,Fantasy', badge_label: 'Premium', sort_order: 14 },
      ];
      const insV3 = db.prepare(
        `INSERT INTO avatars (name, emoji, cost, description, image_url, category, badge_label, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const c of v3Chars) {
        insV3.run(c.name, c.emoji, c.cost, c.description, c.image_url, c.category, c.badge_label, c.sort_order);
      }

      // Migrate existing users' equipped_avatar paths to the new v3 images
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/cool-gamer-boy.jpg' WHERE equipped_avatar = '/avatars/tech-boy.jpg'").run();
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/gaming-girl.jpg' WHERE equipped_avatar = '/avatars/dream-girl.jpg'").run();
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/wizard-boy-v2.jpg' WHERE equipped_avatar = '/avatars/wizard-boy.jpg'").run();
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/astronaut-boy.jpg' WHERE equipped_avatar = '/avatars/space-girl.jpg'").run();
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/super-hero.jpg' WHERE equipped_avatar = '/avatars/super-boy.jpg'").run();
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/princess-girl.jpg' WHERE equipped_avatar = '/avatars/princess.jpg'").run();

      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('avatar_shop_v3', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Remove Cat Girl avatar (v4)
  const avatarRevampV4 = db.prepare("SELECT value FROM settings WHERE key = 'avatar_shop_v4'").get();
  if (!avatarRevampV4) {
    db.exec('BEGIN TRANSACTION;');
    try {
      db.prepare("DELETE FROM avatars WHERE image_url = '/avatars/cat-girl.jpg' OR name = 'Cat Girl'").run();
      db.prepare("UPDATE users SET equipped_avatar = '/avatars/gaming-girl.jpg' WHERE equipped_avatar = '/avatars/cat-girl.jpg'").run();
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('avatar_shop_v4', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Keep only the 10 native HD avatars (v5)
  const avatarRevampV5 = db.prepare("SELECT value FROM settings WHERE key = 'avatar_shop_v5'").get();
  if (!avatarRevampV5) {
    db.exec('BEGIN TRANSACTION;');
    try {
      const nonHdUrls = [
        '/avatars/dino-champ.jpg',
        '/avatars/mermaid-princess.jpg',
        '/avatars/dragon-king.jpg',
        '/avatars/rainbow-unicorn.jpg',
      ];
      const delStmt = db.prepare('DELETE FROM avatars WHERE image_url = ?');
      const updUserStmt = db.prepare("UPDATE users SET equipped_avatar = '/avatars/cool-gamer-boy.jpg' WHERE equipped_avatar = ?");
      for (const u of nonHdUrls) {
        delStmt.run(u);
        updUserStmt.run(u);
      }
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('avatar_shop_v5', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Add Unicorn Girl HD avatar (v6)
  const avatarRevampV6 = db.prepare("SELECT value FROM settings WHERE key = 'avatar_shop_v6'").get();
  if (!avatarRevampV6) {
    db.exec('BEGIN TRANSACTION;');
    try {
      db.prepare(
        `INSERT OR IGNORE INTO avatars (name, emoji, cost, description, image_url, category, badge_label, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run('Unicorn Girl', '🦄', 250, 'Dream · Magic · Sparkle', '/avatars/unicorn-girl.jpg', 'Girls,Fantasy', 'Premium', 11);
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('avatar_shop_v6', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Add Dragon King HD avatar (v7)
  const avatarRevampV7 = db.prepare("SELECT value FROM settings WHERE key = 'avatar_shop_v7'").get();
  if (!avatarRevampV7) {
    db.exec('BEGIN TRANSACTION;');
    try {
      db.prepare(
        `INSERT OR IGNORE INTO avatars (name, emoji, cost, description, image_url, category, badge_label, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run('Dragon King', '🐉', 300, 'Unleash Power', '/avatars/dragon-king.jpg', 'Animals,Fantasy', 'Premium', 12);
      db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('avatar_shop_v7', 'true')").run();
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }

  // Seed official FREE textbook portals (CBSE/NCERT, GSEB/GSSTB, DIKSHA, CISCE) — ₹0 cost!
  const tbCount = db.prepare('SELECT COUNT(*) AS count FROM textbooks').get().count;
  if (tbCount === 0) {
    const insertTb = db.prepare(
      `INSERT INTO textbooks (board, standard, subject, chapter, title, description, source_type, external_url)
       VALUES (?, ?, ?, ?, ?, ?, 'official_link', ?)`
    );
    const officialPortals = [
      // CBSE / NCERT
      ['CBSE', 'ALL', 'ALL', 'All Chapters', 'NCERT Official Free Textbooks (Class 1–12)', 'Official Govt. of India portal to view & download free NCERT PDF textbooks for Maths, Science, English, Social Studies & Hindi.', 'https://ncert.nic.in/textbook.php'],
      ['CBSE', 'ALL', 'ALL', 'All Chapters', 'ePathshala — NCERT Flipbooks & PDFs', 'Official free interactive e-textbooks, audio books & videos by NCERT & Ministry of Education.', 'https://epathshala.nic.in/'],
      ['CBSE', 'ALL', 'Maths', 'Full Textbook', 'NCERT Mathematics Textbooks (Class 1–12)', 'Select your Class & Mathematics book directly on NCERT official textbook portal.', 'https://ncert.nic.in/textbook.php?hemh1=0-16'],
      ['CBSE', 'ALL', 'Science', 'Full Textbook', 'NCERT Science & Physics/Chemistry/Bio (Class 1–12)', 'Free official chapter-wise Science PDFs (EVS, Science, Physics, Chemistry, Biology).', 'https://ncert.nic.in/textbook.php?jesc1=0-16'],
      ['CBSE', 'ALL', 'English', 'Full Textbook', 'NCERT English Textbooks (Marigold / Beehive / First Flight)', 'Official free English literature & grammar PDF chapters.', 'https://ncert.nic.in/textbook.php?jeff1=0-11'],
      ['CBSE', 'ALL', 'Social Studies', 'Full Textbook', 'NCERT Social Studies (History / Geography / Civics / Econ)', 'Download free NCERT History, Geography, Political Science & Economics PDFs.', 'https://ncert.nic.in/textbook.php?jess1=0-7'],
      ['CBSE', 'ALL', 'Hindi', 'Full Textbook', 'NCERT Hindi Textbooks (Rimjhim / Vasant / Kshitij)', 'Official free Hindi chapter-wise PDF books.', 'https://ncert.nic.in/textbook.php?jhks1=0-17'],

      // GSEB / Gujarat State Board
      ['GSEB', 'ALL', 'ALL', 'All Chapters', 'GSSTB Official Free Gujarat Board Textbooks (Std 1–12)', 'Official Gujarat State School Textbook Board portal for free Gujarati & English medium PDF books.', 'https://gsstb.gujarat.gov.in/'],
      ['GSEB', 'ALL', 'ALL', 'All Chapters', 'DIKSHA Gujarat — Free QR-Coded Textbooks', 'Official Govt. portal hosting free GSEB Std 1–12 textbooks, chapter videos & practice worksheets.', 'https://diksha.gov.in/gj/'],
      ['GSEB', 'ALL', 'Gujarati', 'Full Textbook', 'GSEB Gujarati Textbooks (કલરવ / કલ્લોલ / ગુજરાતી)', 'Official Gujarat Board Gujarati medium & language textbooks via DIKSHA Gujarat.', 'https://diksha.gov.in/gj/'],
      ['GSEB', 'ALL', 'Maths', 'Full Textbook', 'GSEB ગણિત (Maths) Official Textbooks', 'Free Std 1–12 GSEB Mathematics PDFs via GSSTB official portal.', 'https://gsstb.gujarat.gov.in/'],
      ['GSEB', 'ALL', 'Science', 'Full Textbook', 'GSEB વિજ્ઞાન (Science) Official Textbooks', 'Free Std 1–12 GSEB Science & EVS textbooks via GSSTB official portal.', 'https://gsstb.gujarat.gov.in/'],
      ['GSEB', 'ALL', 'Social Studies', 'Full Textbook', 'GSEB સામાજિક વિજ્ઞાન (Social Studies) Textbooks', 'Free Std 1–12 GSEB Social Studies PDFs via GSSTB official portal.', 'https://gsstb.gujarat.gov.in/'],

      // ICSE / CISCE
      ['ICSE', 'ALL', 'ALL', 'All Chapters', 'CISCE Official ICSE & ISC Syllabus Portal', 'Official Council for the Indian School Certificate Examinations syllabus, regulations & specimen papers.', 'https://cisce.org/'],
      ['ICSE', 'ALL', 'ALL', 'All Chapters', 'DIKSHA — Free National Digital Textbooks', 'Free supplementary chapter-wise textbooks & interactive lessons aligned across Indian school boards.', 'https://diksha.gov.in/'],

      // Shared Free Coding & AI
      ['ALL', 'ALL', 'Computer & AI', 'Full Textbook', 'NCERT Computer Science & IP (Class 11–12)', 'Official free Python, SQL, Networking & Computer Science PDF books.', 'https://ncert.nic.in/textbook.php?kecs1=0-11'],
    ];
    for (const row of officialPortals) insertTb.run(...row);
  }

  // Sample Research Papers (both from the Google Sites prototype)
  const paperCount = db.prepare('SELECT COUNT(*) AS count FROM papers').get().count;
  if (paperCount === 0) {
    const insertPaper = db.prepare(
      `INSERT INTO papers (
        title, authors, file_name, file_size_label, page_count,
        keywords_json, short_summary, detailed_summary,
        objectives_json, methodology_json, results_json, takeaways_json, terms_json, is_sample
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    );

    insertPaper.run(
      'Attention Is All You Need',
      'Vaswani et al. (2017) • Google Brain',
      'attention-is-all-you-need.pdf',
      '2.1 MB',
      15,
      JSON.stringify(['Transformer', 'Self-Attention', 'NLP', 'Encoder-Decoder', 'BLEU']),
      'Replaces RNNs and CNNs entirely with Multi-Head Self-Attention for faster parallel training and state-of-the-art translation.',
      'This paper introduces the Transformer architecture, using scaled dot-product attention and positional encodings so every word in a sentence directly attends to every other word in parallel.',
      JSON.stringify([
        'Eliminate sequential bottlenecks of RNNs/LSTMs',
        'Enable massively parallel GPU training',
        'Improve long-range word dependency modeling',
      ]),
      JSON.stringify([
        '6-layer Encoder and 6-layer Decoder stack',
        'Scaled Dot-Product Attention: softmax(QKᵀ / √d_k)V',
        'Sinusoidal Positional Encoding added to embeddings',
      ]),
      JSON.stringify([
        '28.4 BLEU on WMT 2014 English-to-German',
        '41.8 BLEU on English-to-French in 3.5 days on 8 GPUs',
      ]),
      JSON.stringify([
        'Self-attention is faster and more accurate than recurrence',
        'Transformers became the foundation for GPT, BERT, and modern LLMs',
      ]),
      JSON.stringify([
        {
          term: 'Self-Attention',
          definition: 'Every word looks at every other word in a sentence to understand context.',
        },
        {
          term: 'Positional Encoding',
          definition: 'Adds a number tag to each word so the AI knows word order.',
        },
      ])
    );

    insertPaper.run(
      'RAG for Knowledge-Intensive NLP',
      'Lewis et al. (2020) • Facebook AI Research',
      'rag-knowledge-intensive-nlp.pdf',
      '2.4 MB',
      19,
      JSON.stringify(['RAG', 'Retrieval', 'DPR', 'FAISS', 'Hallucination']),
      'Combines a pre-trained sequence-to-sequence generator with a dense vector index of Wikipedia passages for factual, updatable answers.',
      'Retrieval-Augmented Generation (RAG) bridges parametric memory inside neural weights with non-parametric memory stored in an external document index. For every query, the system retrieves relevant chunks first and conditions text generation on those real facts.',
      JSON.stringify([
        'Reduce factual hallucinations in large language models',
        'Enable knowledge updates without full model retraining',
        'Provide verifiable provenance and citations for answers',
      ]),
      JSON.stringify([
        'Dense Passage Retriever (DPR) encodes query and documents into vectors',
        'Maximum Inner Product Search (FAISS) finds top-k matching passages',
        'BART seq2seq model generates final response conditioned on retrieved docs',
      ]),
      JSON.stringify([
        'Sets new state-of-the-art on Natural Questions, WebQuestions, and CuratedTrec',
        'Outperforms pure parametric models on specificity and factuality in human evals',
      ]),
      JSON.stringify([
        'External retrieval keeps AI answers grounded and current',
        'RAG powers modern enterprise document chatbots and study assistants',
      ]),
      JSON.stringify([
        {
          term: 'Parametric Memory',
          definition: 'Facts baked directly into the neural network weights during training.',
        },
        {
          term: 'Dense Retrieval',
          definition: 'Finding relevant text by meaning (vector similarity) rather than exact keywords.',
        },
      ])
    );
  }

  // Seed Users & Leaderboard Heroes
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount === 0) {
    const adminHash = bcrypt.hashSync('Admin@123', 10);
    const heroHash = bcrypt.hashSync('Hero@123', 10);
    const insertUser = db.prepare(
      `INSERT INTO users (name, email, password_hash, role, xp, coins, streak, equipped_avatar)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const adminRes = insertUser.run('EDUNOVA Admin', 'admin@eduquest.local', adminHash, 'admin', 980, 1200, 14, '🐉');
    const heroRes = insertUser.run('You (Hero)', 'hero@eduquest.local', heroHash, 'student', 320, 280, 5, '🧑‍🚀');
    const priyaRes = insertUser.run('Priya', 'priya@eduquest.local', heroHash, 'student', 640, 450, 9, '🧙');
    const rohanRes = insertUser.run('Rohan', 'rohan@eduquest.local', heroHash, 'student', 510, 390, 7, '🐉');
    const diyaRes = insertUser.run('Diya', 'diya@eduquest.local', heroHash, 'student', 240, 190, 4, '🦊');

    // Unlock starter Astro for everyone + equipped avatars for seeded users
    const astroId = db.prepare('SELECT id FROM avatars WHERE emoji = ?').get('🧑‍🚀')?.id;
    const wizardId = db.prepare('SELECT id FROM avatars WHERE emoji = ?').get('🧙')?.id;
    const dragonId = db.prepare('SELECT id FROM avatars WHERE emoji = ?').get('🐉')?.id;
    const foxId = db.prepare('SELECT id FROM avatars WHERE emoji = ?').get('🦊')?.id;
    const unlock = db.prepare('INSERT OR IGNORE INTO user_avatars (user_id, avatar_id) VALUES (?, ?)');

    for (const r of [adminRes, heroRes, priyaRes, rohanRes, diyaRes]) {
      if (astroId) unlock.run(r.lastInsertRowid, astroId);
    }
    if (dragonId) {
      unlock.run(adminRes.lastInsertRowid, dragonId);
      unlock.run(rohanRes.lastInsertRowid, dragonId);
    }
    if (wizardId) unlock.run(priyaRes.lastInsertRowid, wizardId);
    if (foxId) unlock.run(diyaRes.lastInsertRowid, foxId);
  }
}

initSchema();
seedDatabase();
