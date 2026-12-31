import { Router } from 'express';
import multer from 'multer';
import { mkdirSync, existsSync, unlinkSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, computeLevel } from '../db.js';
import { optionalAuth, requireAuth, serializeUser } from '../auth.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const uploadDir = process.env.UPLOAD_DIR
  ? resolve(process.cwd(), process.env.UPLOAD_DIR)
  : resolve(__dirname, '../../uploads');
mkdirSync(uploadDir, { recursive: true });

const textbookUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      cb(null, `tb-${Date.now()}-${safe}`);
    },
  }),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || /\.pdf$/i.test(file.originalname)) cb(null, true);
    else cb(new Error('Only .pdf textbook files are allowed.'));
  },
});

const router = Router();

function getSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

// Public hub bootstrap (works even before login, enriches if authenticated)
router.get('/hub', optionalAuth, (req, res) => {
  const settings = getSettingsMap();
  const worlds = db.prepare('SELECT * FROM worlds ORDER BY sort_order ASC, id ASC').all();
  const bosses = db.prepare('SELECT * FROM bosses ORDER BY sort_order ASC, id ASC').all();
  const questionCount = db.prepare('SELECT COUNT(*) AS count FROM questions WHERE is_active = 1').get().count;
  const paperCount = db.prepare('SELECT COUNT(*) AS count FROM papers').get().count;

  const user = req.user ? serializeUser(req.user) : null;
  const defeatedBossIds = req.user
    ? db
        .prepare('SELECT DISTINCT boss_id FROM defeated_bosses WHERE user_id = ?')
        .all(req.user.id)
        .map((r) => r.boss_id)
    : [];

  res.json({
    settings,
    stats: {
      totalWorlds: worlds.length,
      totalBosses: bosses.length,
      totalQuestions: questionCount,
      totalPapers: paperCount,
    },
    worlds,
    bosses: bosses.map((b) => ({ ...b, defeated: defeatedBossIds.includes(b.id) })),
    user,
  });
});

router.get('/worlds', (_req, res) => {
  const worlds = db.prepare('SELECT * FROM worlds ORDER BY sort_order ASC, id ASC').all();
  res.json({ worlds });
});

router.get('/bosses', optionalAuth, (req, res) => {
  const bosses = db.prepare('SELECT * FROM bosses ORDER BY sort_order ASC, id ASC').all();
  const defeatedIds = req.user
    ? db
        .prepare('SELECT DISTINCT boss_id FROM defeated_bosses WHERE user_id = ?')
        .all(req.user.id)
        .map((r) => r.boss_id)
    : [];
  res.json({
    bosses: bosses.map((b) => ({ ...b, defeated: defeatedIds.includes(b.id) })),
  });
});

// Live filter metadata for Board + Medium + Standard-wise + Subject-wise Quiz Selector
router.get('/quiz/filters', (req, res) => {
  const board = req.query.board ? String(req.query.board).toUpperCase().trim() : 'ALL';
  const medium = req.query.medium ? String(req.query.medium).trim() : 'English';
  const validBoards = new Set(['CBSE', 'GSEB', 'ICSE']);
  const validMedium = medium === 'Gujarati' ? 'Gujarati' : 'English';

  let rows = [];
  if (validBoards.has(board)) {
    rows = db
      .prepare(
        `SELECT standard, subject, COUNT(*) AS count,
                SUM(CASE WHEN board = ? THEN 1 ELSE 0 END) AS board_specific,
                SUM(CASE WHEN medium = ? THEN 1 ELSE 0 END) AS medium_specific
         FROM questions
         WHERE is_active = 1 AND (board = ? OR board = 'ALL')
         GROUP BY standard, subject`
      )
      .all(board, validMedium, board);
  } else {
    rows = db
      .prepare(
        `SELECT standard, subject, COUNT(*) AS count, 0 AS board_specific,
                SUM(CASE WHEN medium = ? THEN 1 ELSE 0 END) AS medium_specific
         FROM questions
         WHERE is_active = 1
         GROUP BY standard, subject`
      )
      .all(validMedium);
  }

  const stdOrder = (s) => {
    const m = /^Std\s+(\d+)$/i.exec(s);
    if (m) return Number(m[1]);
    return 999;
  };

  const standards = [...new Set(rows.map((r) => r.standard))].sort(
    (a, b) => stdOrder(a) - stdOrder(b) || a.localeCompare(b)
  );
  const subjects = [...new Set(rows.map((r) => r.subject))].sort((a, b) => a.localeCompare(b));
  const totalQuestions = rows.reduce((sum, r) => sum + r.count, 0);

  const boardCountsRows = db
    .prepare('SELECT board, COUNT(*) AS count FROM questions WHERE is_active = 1 GROUP BY board')
    .all();
  const boardSpecificCounts = Object.fromEntries(boardCountsRows.map((r) => [r.board, r.count]));

  const mediumCountsRows = db
    .prepare('SELECT medium, COUNT(*) AS count FROM questions WHERE is_active = 1 GROUP BY medium')
    .all();
  const mediumCounts = Object.fromEntries(mediumCountsRows.map((r) => [r.medium, r.count]));

  res.json({
    activeBoard: validBoards.has(board) ? board : 'ALL',
    activeMedium: validMedium,
    boards: ['CBSE', 'GSEB', 'ICSE'],
    boardSpecificCounts,
    mediumCounts,
    totalQuestions,
    standards,
    subjects,
    counts: rows,
  });
});

// Chapter-wise breakdown for a selected (board, medium, standard, subject)
router.get('/quiz/chapters', (req, res) => {
  const board = req.query.board ? String(req.query.board).toUpperCase().trim() : 'ALL';
  const medium = req.query.medium === 'Gujarati' ? 'Gujarati' : 'English';
  const standard = req.query.standard ? String(req.query.standard).trim() : 'ALL';
  const subject = req.query.subject ? String(req.query.subject).trim() : 'ALL';
  const validBoards = new Set(['CBSE', 'GSEB', 'ICSE']);

  const clauses = ['is_active = 1'];
  const args = [];

  if (validBoards.has(board)) {
    clauses.push("(board = ? OR board = 'ALL')");
    args.push(board);
  }
  if (standard && standard !== 'ALL') {
    clauses.push('standard = ?');
    args.push(standard);
  }
  if (subject && subject !== 'ALL') {
    clauses.push('subject = ?');
    args.push(subject);
  }

  let rows = [];
  if (validBoards.has(board)) {
    rows = db
      .prepare(
        `SELECT chapter,
                COUNT(*) AS count,
                SUM(CASE WHEN board = ? THEN 1 ELSE 0 END) AS board_specific,
                SUM(CASE WHEN medium = ? THEN 1 ELSE 0 END) AS medium_specific
         FROM questions
         WHERE ${clauses.join(' AND ')}
         GROUP BY chapter
         ORDER BY board_specific DESC, count DESC, chapter ASC`
      )
      .all(board, medium, ...args);
  } else {
    rows = db
      .prepare(
        `SELECT chapter, COUNT(*) AS count, 0 AS board_specific,
                SUM(CASE WHEN medium = ? THEN 1 ELSE 0 END) AS medium_specific
         FROM questions
         WHERE ${clauses.join(' AND ')}
         GROUP BY chapter
         ORDER BY count DESC, chapter ASC`
      )
      .all(medium, ...args);
  }

  const chNum = (str) => {
    const m = /(\d+)/.exec(String(str || ''));
    return m ? Number(m[1]) : 999;
  };
  rows.sort((a, b) => chNum(a.chapter) - chNum(b.chapter) || a.chapter.localeCompare(b.chapter));

  const total = rows.reduce((sum, r) => sum + r.count, 0);
  res.json({ board, medium, standard, subject, total, chapters: rows });
});

// Fetch quiz questions (supports board, medium, standard, subject, chapter, world filters)
// Selected medium AND board-specific questions are prioritized FIRST!
router.get('/quiz/questions', (req, res) => {
  const worldSlug = req.query.world ? String(req.query.world) : null;
  const bossSlug = req.query.boss ? String(req.query.boss).trim() : null;
  const tierParam = req.query.tier ? String(req.query.tier).trim() : null;
  const excludeIds = String(req.query.exclude || '')
    .split(',')
    .map((x) => Number(x.trim()))
    .filter((x) => Number.isFinite(x) && x > 0);
  const board = req.query.board ? String(req.query.board).toUpperCase().trim() : null;
  const medium = req.query.medium === 'Gujarati' ? 'Gujarati' : req.query.medium === 'English' ? 'English' : null;
  const standard = req.query.standard ? String(req.query.standard).trim() : null;
  const subject = req.query.subject ? String(req.query.subject).trim() : null;
  const chapter = req.query.chapter ? String(req.query.chapter).trim() : null;
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
  const validBoards = new Set(['CBSE', 'GSEB', 'ICSE']);

  let resolvedTier = tierParam;
  if (!resolvedTier && bossSlug) {
    const bossRow = db.prepare('SELECT difficulty FROM bosses WHERE slug = ?').get(bossSlug);
    if (bossRow) resolvedTier = bossRow.difficulty;
  }

  let rows = [];
  if (resolvedTier && ['Easy', 'Medium', 'Hard'].includes(resolvedTier) && !standard && !subject && !chapter) {
    // Dedicated tiered boss questions (non-repeating via exclude list!)
    const exPlaceholders = excludeIds.map(() => '?').join(',');
    const exClause = excludeIds.length > 0 ? `AND id NOT IN (${exPlaceholders})` : '';
    rows = db
      .prepare(
        `SELECT * FROM questions WHERE is_active = 1 AND boss_tier = ? ${exClause} ORDER BY RANDOM() LIMIT ?`
      )
      .all(resolvedTier, ...excludeIds, limit);

    // If all unseen exhausted, gracefully recycle so boss battle is always playable
    if (rows.length < limit) {
      const gotIds = new Set(rows.map((r) => r.id));
      const refill = db
        .prepare('SELECT * FROM questions WHERE is_active = 1 AND boss_tier = ? ORDER BY RANDOM()')
        .all(resolvedTier)
        .filter((r) => !gotIds.has(r.id));
      for (const r of refill) {
        rows.push(r);
        if (rows.length >= limit) break;
      }
    }
  } else if ((board && validBoards.has(board)) || medium || standard || subject || chapter) {
    const clauses = ['is_active = 1'];
    const args = [];
    if (board && validBoards.has(board)) {
      clauses.push("(board = ? OR board = 'ALL')");
      args.push(board);
    }
    if (standard && standard !== 'ALL') {
      clauses.push('standard = ?');
      args.push(standard);
    }
    if (subject && subject !== 'ALL') {
      clauses.push('subject = ?');
      args.push(subject);
    }
    if (chapter && chapter !== 'ALL') {
      clauses.push('chapter = ?');
      args.push(chapter);
    }

    const orderParts = [];
    if (medium) {
      orderParts.push('CASE WHEN medium = ? THEN 0 WHEN medium = \'BOTH\' THEN 1 ELSE 2 END');
      args.push(medium);
    }
    if (board && validBoards.has(board)) {
      orderParts.push('CASE WHEN board = ? THEN 0 ELSE 1 END');
      args.push(board);
    }
    orderParts.push('RANDOM()');
    args.push(limit);

    rows = db
      .prepare(
        `SELECT * FROM questions WHERE ${clauses.join(' AND ')}
         ORDER BY ${orderParts.join(', ')} LIMIT ?`
      )
      .all(...args);
  } else {
    if (worldSlug) {
      const world = db.prepare('SELECT id FROM worlds WHERE slug = ?').get(worldSlug);
      if (world) {
        rows = db
          .prepare(
            'SELECT * FROM questions WHERE is_active = 1 AND world_id = ? ORDER BY RANDOM() LIMIT ?'
          )
          .all(world.id, limit);
      }
    }
    if (rows.length < limit) {
      const existingIds = new Set(rows.map((r) => r.id));
      const extras = db
        .prepare('SELECT * FROM questions WHERE is_active = 1 ORDER BY RANDOM()')
        .all()
        .filter((r) => !existingIds.has(r.id));
      for (const q of extras) {
        rows.push(q);
        if (rows.length >= limit) break;
      }
    }
  }

  res.json({
    questions: rows.map((q) => ({
      id: q.id,
      worldId: q.world_id,
      board: q.board || 'ALL',
      medium: q.medium || 'English',
      standard: q.standard || 'General',
      subject: q.subject || 'Computer & AI',
      chapter: q.chapter || 'Core Chapter',
      prompt: q.prompt,
      options: {
        A: q.option_a,
        B: q.option_b,
        C: q.option_c,
        D: q.option_d,
      },
      correctOption: q.correct_option,
      explanation: q.explanation,
      coinReward: q.coin_reward,
      xpReward: q.xp_reward,
      timeLimitSec: q.time_limit_sec,
    })),
  });
});

// Complete quiz or boss battle and persist real rewards!
router.post('/quiz/complete', optionalAuth, (req, res) => {
  const {
    mode = 'quiz',
    bossSlug = null,
    worldSlug = null,
    score = 0,
    totalQuestions = 5,
    maxCombo = 1,
    answers = [],
  } = req.body || {};

  const safeMode = mode === 'boss' ? 'boss' : 'quiz';
  const safeTotal = Math.max(1, Number(totalQuestions) || 1);
  const safeCombo = Math.max(1, Number(maxCombo) || 1);

  // Re-verify answers against DB for fairness when IDs are supplied
  let verifiedCorrect = 0;
  let coinsEarned = 0;
  let xpEarned = 0;

  if (Array.isArray(answers) && answers.length > 0) {
    const getQ = db.prepare('SELECT * FROM questions WHERE id = ?');
    for (const ans of answers) {
      const q = getQ.get(Number(ans.questionId));
      if (q && String(ans.selectedOption || '').toUpperCase() === q.correct_option) {
        verifiedCorrect += 1;
        coinsEarned += q.coin_reward;
        xpEarned += q.xp_reward;
      }
    }
  } else {
    verifiedCorrect = Math.min(safeTotal, Math.max(0, Number(score) || 0));
    coinsEarned = verifiedCorrect * 20;
    xpEarned = verifiedCorrect * 30;
  }

  let boss = null;
  let victory = verifiedCorrect >= Math.ceil(safeTotal * 0.6);
  if (safeMode === 'boss' && bossSlug) {
    boss = db.prepare('SELECT * FROM bosses WHERE slug = ?').get(String(bossSlug));
    if (boss) {
      const totalDamage = verifiedCorrect * boss.damage_per_hit;
      victory = totalDamage >= boss.max_hp;
      if (victory) {
        coinsEarned += boss.reward_coins;
        xpEarned += boss.reward_xp;
      }
    }
  }

  const world = worldSlug
    ? db.prepare('SELECT id FROM worlds WHERE slug = ?').get(String(worldSlug))
    : null;

  db.prepare(
    `INSERT INTO quiz_attempts (user_id, mode, boss_id, world_id, score, total_questions, max_combo, coins_earned, xp_earned, victory)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    req.user?.id ?? null,
    safeMode,
    boss?.id ?? null,
    world?.id ?? null,
    verifiedCorrect,
    safeTotal,
    safeCombo,
    coinsEarned,
    xpEarned,
    victory ? 1 : 0
  );

  let updatedUser = null;
  let leveledUp = false;
  if (req.user) {
    const prevLevel = computeLevel(req.user.xp);
    db.prepare('UPDATE users SET coins = coins + ?, xp = xp + ? WHERE id = ?').run(
      coinsEarned,
      xpEarned,
      req.user.id
    );
    if (safeMode === 'boss' && boss && victory) {
      db.prepare('INSERT INTO defeated_bosses (user_id, boss_id) VALUES (?, ?)').run(
        req.user.id,
        boss.id
      );
      if (boss.badge_name) {
        db.prepare('INSERT OR IGNORE INTO user_badges (user_id, badge_name) VALUES (?, ?)').run(
          req.user.id,
          boss.badge_name
        );
      }
    }
    const fresh = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    leveledUp = computeLevel(fresh.xp) > prevLevel;
    updatedUser = serializeUser(fresh);
  }

  res.json({
    result: {
      mode: safeMode,
      score: verifiedCorrect,
      totalQuestions: safeTotal,
      maxCombo: safeCombo,
      coinsEarned,
      xpEarned,
      victory,
      leveledUp,
      bossName: boss?.name ?? null,
      badgeEarned: victory && boss ? boss.badge_name || 'Boss Slayer' : null,
      bonusCoins: victory && boss ? boss.reward_coins : 0,
      bonusXp: victory && boss ? boss.reward_xp : 0,
    },
    user: updatedUser,
  });
});

// Daily Mystery Treasure Chest (fixes the broken openMysteryChest bug from the prototype!)
router.post('/chest/open', requireAuth, (req, res) => {
  const settings = getSettingsMap();
  const minCoins = Math.max(10, Number(settings.chest_min_coins) || 40);
  const maxCoins = Math.max(minCoins, Number(settings.chest_max_coins) || 120);
  const xpBonus = Math.max(0, Number(settings.chest_xp_bonus) || 25);

  const today = new Date().toISOString().slice(0, 10);
  const lastDay = req.user.last_chest_at ? req.user.last_chest_at.slice(0, 10) : null;
  if (lastDay === today) {
    return res.status(429).json({
      error: 'You already opened today’s Mystery Chest! Come back tomorrow for more loot.',
      alreadyOpened: true,
    });
  }

  const rewardCoins = Math.floor(Math.random() * (maxCoins - minCoins + 1)) + minCoins;
  db.prepare(
    `UPDATE users SET coins = coins + ?, xp = xp + ?, last_chest_at = datetime('now') WHERE id = ?`
  ).run(rewardCoins, xpBonus, req.user.id);

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({
    reward: { coins: rewardCoins, xp: xpBonus },
    user: serializeUser(updated),
  });
});

// Avatar Shop
router.get('/shop/avatars', optionalAuth, (req, res) => {
  const avatars = db.prepare('SELECT * FROM avatars ORDER BY sort_order ASC, id ASC').all();
  const unlockedIds = new Set(
    req.user
      ? db
          .prepare('SELECT avatar_id FROM user_avatars WHERE user_id = ?')
          .all(req.user.id)
          .map((r) => r.avatar_id)
      : []
  );

  res.json({
    avatars: avatars.map((a) => ({
      ...a,
      unlocked: a.cost === 0 || unlockedIds.has(a.id),
      equipped: req.user
        ? req.user.equipped_avatar === a.image_url || req.user.equipped_avatar === a.emoji
        : a.cost === 0,
    })),
  });
});

router.post('/shop/avatars/:id/action', requireAuth, (req, res) => {
  const avatarId = Number(req.params.id);
  const avatar = db.prepare('SELECT * FROM avatars WHERE id = ?').get(avatarId);
  if (!avatar) return res.status(404).json({ error: 'Avatar not found.' });

  const alreadyUnlocked =
    avatar.cost === 0 ||
    !!db
      .prepare('SELECT 1 FROM user_avatars WHERE user_id = ? AND avatar_id = ?')
      .get(req.user.id, avatar.id);

  if (!alreadyUnlocked) {
    if (req.user.coins < avatar.cost) {
      return res.status(400).json({
        error: `Need ${avatar.cost - req.user.coins} more coins to unlock ${avatar.name}.`,
      });
    }
    db.prepare('UPDATE users SET coins = coins - ? WHERE id = ?').run(avatar.cost, req.user.id);
    db.prepare('INSERT OR IGNORE INTO user_avatars (user_id, avatar_id) VALUES (?, ?)').run(
      req.user.id,
      avatar.id
    );
  }

  const avatarVal = avatar.image_url || avatar.emoji;
  db.prepare('UPDATE users SET equipped_avatar = ? WHERE id = ?').run(avatarVal, req.user.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);

  res.json({
    action: alreadyUnlocked ? 'equipped' : 'purchased_and_equipped',
    avatar,
    user: serializeUser(updated),
  });
});

// Live Hero Leaderboard
router.get('/leaderboard', optionalAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT id, name, equipped_avatar, xp, coins, streak, role
       FROM users
       WHERE role = 'student'
       ORDER BY xp DESC, coins DESC, id ASC
       LIMIT 25`
    )
    .all();

  res.json({
    leaderboard: rows.map((r, idx) => ({
      rank: idx + 1,
      id: r.id,
      name: r.name,
      avatar: r.equipped_avatar,
      xp: r.xp,
      level: computeLevel(r.xp),
      coins: r.coins,
      streak: r.streak,
      isCurrentUser: req.user ? req.user.id === r.id : false,
    })),
  });
});

// ==================== FREE TEXTBOOKS LIBRARY ====================
router.get('/textbooks', (req, res) => {
  const board = req.query.board ? String(req.query.board).toUpperCase().trim() : 'ALL';
  const standard = req.query.standard ? String(req.query.standard).trim() : 'ALL';
  const subject = req.query.subject ? String(req.query.subject).trim() : 'ALL';
  const validBoards = new Set(['CBSE', 'GSEB', 'ICSE']);

  const clauses = [];
  const args = [];
  if (validBoards.has(board)) {
    clauses.push("(board = ? OR board = 'ALL')");
    args.push(board);
  }
  if (standard && standard !== 'ALL') {
    clauses.push("(standard = ? OR standard = 'ALL')");
    args.push(standard);
  }
  if (subject && subject !== 'ALL') {
    clauses.push("(subject = ? OR subject = 'ALL')");
    args.push(subject);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT * FROM textbooks ${where}
       ORDER BY source_type DESC,
                CASE WHEN board = ? THEN 0 ELSE 1 END,
                CASE WHEN subject = ? THEN 0 ELSE 1 END,
                id ASC`
    )
    .all(...args, board, subject);

  res.json({ textbooks: rows });
});

router.post('/textbooks/upload', optionalAuth, (req, res) => {
  textbookUpload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message || 'Upload failed.' });
    if (!req.file) return res.status(400).json({ error: 'Please select a PDF textbook.' });

    const board = ['CBSE', 'GSEB', 'ICSE', 'ALL'].includes(String(req.body?.board || '').toUpperCase())
      ? String(req.body.board).toUpperCase()
      : 'ALL';
    const standard = String(req.body?.standard || 'ALL').trim();
    const subject = String(req.body?.subject || 'ALL').trim();
    const chapter = String(req.body?.chapter || 'Full Textbook').trim();
    const title = String(req.body?.title || req.file.originalname.replace(/\.pdf$/i, '')).trim();
    const description = String(req.body?.description || `Uploaded ${board} ${standard} ${subject} textbook PDF`).trim();
    const sizeLabel =
      req.file.size < 1024 * 1024
        ? `${(req.file.size / 1024).toFixed(1)} KB`
        : `${(req.file.size / (1024 * 1024)).toFixed(1)} MB`;

    const result = db
      .prepare(
        `INSERT INTO textbooks (board, standard, subject, chapter, title, description, source_type, stored_path, file_name, file_size_label)
         VALUES (?, ?, ?, ?, ?, ?, 'uploaded_pdf', ?, ?, ?)`
      )
      .run(board, standard, subject, chapter, title, description, req.file.filename, req.file.originalname, sizeLabel);

    res.status(201).json({
      textbook: db.prepare('SELECT * FROM textbooks WHERE id = ?').get(result.lastInsertRowid),
    });
  });
});

router.get('/textbooks/:id/view', (req, res) => {
  const row = db.prepare('SELECT * FROM textbooks WHERE id = ?').get(Number(req.params.id));
  if (!row || !row.stored_path) return res.status(404).json({ error: 'PDF not found.' });
  const fullPath = resolve(uploadDir, row.stored_path);
  if (!existsSync(fullPath)) return res.status(404).json({ error: 'File missing on disk.' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${row.file_name || 'textbook.pdf'}"`);
  res.sendFile(fullPath);
});

router.delete('/textbooks/:id', requireAuth, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' });
  const row = db.prepare('SELECT * FROM textbooks WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Textbook not found.' });
  if (row.stored_path) {
    const full = resolve(uploadDir, row.stored_path);
    if (existsSync(full)) unlinkSync(full);
  }
  db.prepare('DELETE FROM textbooks WHERE id = ?').run(row.id);
  res.json({ deleted: true });
});

export default router;
