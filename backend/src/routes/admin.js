import { Router } from 'express';
import { existsSync, unlinkSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, computeLevel } from '../db.js';
import { requireAuth, requireAdmin } from '../auth.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const uploadDir = process.env.UPLOAD_DIR
  ? resolve(process.cwd(), process.env.UPLOAD_DIR)
  : resolve(__dirname, '../../uploads');

const router = Router();
router.use(requireAuth, requireAdmin);

// Overview KPIs
router.get('/stats', (_req, res) => {
  const totalUsers = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  const totalStudents = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'student'").get().c;
  const totalQuestions = db.prepare('SELECT COUNT(*) AS c FROM questions').get().c;
  const totalWorlds = db.prepare('SELECT COUNT(*) AS c FROM worlds').get().c;
  const totalBosses = db.prepare('SELECT COUNT(*) AS c FROM bosses').get().c;
  const totalAvatars = db.prepare('SELECT COUNT(*) AS c FROM avatars').get().c;
  const totalPapers = db.prepare('SELECT COUNT(*) AS c FROM papers').get().c;
  const totalAttempts = db.prepare('SELECT COUNT(*) AS c FROM quiz_attempts').get().c;
  const bossVictories = db
    .prepare("SELECT COUNT(*) AS c FROM quiz_attempts WHERE mode = 'boss' AND victory = 1")
    .get().c;

  const recentAttempts = db
    .prepare(
      `SELECT qa.*, u.name AS user_name, b.name AS boss_name
       FROM quiz_attempts qa
       LEFT JOIN users u ON u.id = qa.user_id
       LEFT JOIN bosses b ON b.id = qa.boss_id
       ORDER BY qa.id DESC LIMIT 10`
    )
    .all();

  res.json({
    stats: {
      totalUsers,
      totalStudents,
      totalQuestions,
      totalWorlds,
      totalBosses,
      totalAvatars,
      totalPapers,
      totalAttempts,
      bossVictories,
    },
    recentAttempts,
  });
});

// Users CRUD
router.get('/users', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT id, name, email, role, xp, coins, streak, equipped_avatar, last_chest_at, created_at
       FROM users ORDER BY id ASC`
    )
    .all();
  res.json({
    users: rows.map((u) => ({ ...u, level: computeLevel(u.xp) })),
  });
});

router.patch('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'User not found.' });

  const name = req.body.name !== undefined ? String(req.body.name).trim() : existing.name;
  const role = req.body.role === 'admin' || req.body.role === 'student' ? req.body.role : existing.role;
  const xp = req.body.xp !== undefined ? Math.max(0, Number(req.body.xp) || 0) : existing.xp;
  const coins = req.body.coins !== undefined ? Math.max(0, Number(req.body.coins) || 0) : existing.coins;
  const streak = req.body.streak !== undefined ? Math.max(0, Number(req.body.streak) || 0) : existing.streak;

  db.prepare('UPDATE users SET name = ?, role = ?, xp = ?, coins = ?, streak = ? WHERE id = ?').run(
    name,
    role,
    xp,
    coins,
    streak,
    id
  );
  const updated = db
    .prepare('SELECT id, name, email, role, xp, coins, streak, equipped_avatar, created_at FROM users WHERE id = ?')
    .get(id);
  res.json({ user: { ...updated, level: computeLevel(updated.xp) } });
});

router.delete('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own admin account.' });
  }
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  res.json({ deleted: true });
});

// Worlds CRUD
router.get('/worlds', (_req, res) => {
  res.json({ worlds: db.prepare('SELECT * FROM worlds ORDER BY sort_order ASC, id ASC').all() });
});

router.post('/worlds', (req, res) => {
  const { name, subtitle, emoji = '🌍', theme_color = 'emerald', action_label = 'Start World', action_type = 'quiz', boss_slug = null, sort_order = 1 } = req.body || {};
  if (!name || !subtitle) return res.status(400).json({ error: 'Name and subtitle are required.' });
  const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36).slice(-3);
  const result = db
    .prepare(
      `INSERT INTO worlds (slug, name, subtitle, emoji, theme_color, action_label, action_type, boss_slug, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(slug, name.trim(), subtitle.trim(), emoji, theme_color, action_label, action_type === 'boss' ? 'boss' : 'quiz', boss_slug || null, Number(sort_order) || 1);
  res.status(201).json({ world: db.prepare('SELECT * FROM worlds WHERE id = ?').get(result.lastInsertRowid) });
});

router.put('/worlds/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name, subtitle, emoji, theme_color, action_label, action_type, boss_slug, sort_order } = req.body || {};
  const existing = db.prepare('SELECT * FROM worlds WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'World not found.' });
  db.prepare(
    `UPDATE worlds SET name=?, subtitle=?, emoji=?, theme_color=?, action_label=?, action_type=?, boss_slug=?, sort_order=? WHERE id=?`
  ).run(
    name ?? existing.name,
    subtitle ?? existing.subtitle,
    emoji ?? existing.emoji,
    theme_color ?? existing.theme_color,
    action_label ?? existing.action_label,
    action_type ?? existing.action_type,
    boss_slug !== undefined ? boss_slug || null : existing.boss_slug,
    sort_order !== undefined ? Number(sort_order) : existing.sort_order,
    id
  );
  res.json({ world: db.prepare('SELECT * FROM worlds WHERE id = ?').get(id) });
});

router.delete('/worlds/:id', (req, res) => {
  db.prepare('DELETE FROM worlds WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

// Bosses CRUD
router.get('/bosses', (_req, res) => {
  res.json({ bosses: db.prepare('SELECT * FROM bosses ORDER BY sort_order ASC, id ASC').all() });
});

router.post('/bosses', (req, res) => {
  const { name, emoji = '🤖', difficulty = 'Easy', max_hp = 100, damage_per_hit = 25, reward_coins = 100, reward_xp = 150, accent_color = 'rose', description = '', sort_order = 1 } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Boss name is required.' });
  const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const result = db
    .prepare(
      `INSERT INTO bosses (slug, name, emoji, difficulty, max_hp, damage_per_hit, reward_coins, reward_xp, accent_color, description, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(slug, name.trim(), emoji, difficulty, Number(max_hp) || 100, Number(damage_per_hit) || 25, Number(reward_coins) || 100, Number(reward_xp) || 150, accent_color, description, Number(sort_order) || 1);
  res.status(201).json({ boss: db.prepare('SELECT * FROM bosses WHERE id = ?').get(result.lastInsertRowid) });
});

router.put('/bosses/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM bosses WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Boss not found.' });
  const { name, emoji, difficulty, max_hp, damage_per_hit, reward_coins, reward_xp, accent_color, description, sort_order } = req.body || {};
  db.prepare(
    `UPDATE bosses SET name=?, emoji=?, difficulty=?, max_hp=?, damage_per_hit=?, reward_coins=?, reward_xp=?, accent_color=?, description=?, sort_order=? WHERE id=?`
  ).run(
    name ?? existing.name,
    emoji ?? existing.emoji,
    difficulty ?? existing.difficulty,
    max_hp !== undefined ? Number(max_hp) : existing.max_hp,
    damage_per_hit !== undefined ? Number(damage_per_hit) : existing.damage_per_hit,
    reward_coins !== undefined ? Number(reward_coins) : existing.reward_coins,
    reward_xp !== undefined ? Number(reward_xp) : existing.reward_xp,
    accent_color ?? existing.accent_color,
    description ?? existing.description,
    sort_order !== undefined ? Number(sort_order) : existing.sort_order,
    id
  );
  res.json({ boss: db.prepare('SELECT * FROM bosses WHERE id = ?').get(id) });
});

router.delete('/bosses/:id', (req, res) => {
  db.prepare('DELETE FROM bosses WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

// Questions CRUD (supports ?board=&standard=&subject=&limit= so 4,200+ rows stay super fast)
router.get('/questions', (req, res) => {
  const board = req.query.board ? String(req.query.board).toUpperCase().trim() : null;
  const medium = req.query.medium ? String(req.query.medium).trim() : null;
  const std = req.query.standard ? String(req.query.standard) : null;
  const subj = req.query.subject ? String(req.query.subject) : null;
  const limit = Math.min(Math.max(Number(req.query.limit) || 150, 10), 500);
  const clauses = [];
  const args = [];
  if (board && board !== 'FILTER_ALL') {
    clauses.push('q.board = ?');
    args.push(board);
  }
  if (medium && medium !== 'ALL') {
    clauses.push('q.medium = ?');
    args.push(medium);
  }
  if (std && std !== 'ALL') {
    clauses.push('q.standard = ?');
    args.push(std);
  }
  if (subj && subj !== 'ALL') {
    clauses.push('q.subject = ?');
    args.push(subj);
  }
  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  args.push(limit);
  const rows = db
    .prepare(
      `SELECT q.*, w.name AS world_name
       FROM questions q
       LEFT JOIN worlds w ON w.id = q.world_id
       ${where}
       ORDER BY q.id DESC
       LIMIT ?`
    )
    .all(...args);
  res.json({ questions: rows });
});

router.post('/questions', (req, res) => {
  const {
    world_id = null,
    board = 'ALL',
    medium = 'English',
    standard = 'General',
    subject = 'Computer & AI',
    chapter = 'Core Chapter',
    prompt,
    option_a,
    option_b,
    option_c,
    option_d,
    correct_option = 'A',
    explanation = '',
    coin_reward = 20,
    xp_reward = 30,
    time_limit_sec = 20,
  } = req.body || {};
  if (!prompt || !option_a || !option_b || !option_c || !option_d) {
    return res.status(400).json({ error: 'Prompt and all 4 options are required.' });
  }
  const safeBoard = ['CBSE', 'GSEB', 'ICSE', 'ALL'].includes(String(board).toUpperCase())
    ? String(board).toUpperCase()
    : 'ALL';
  const safeMedium = ['English', 'Gujarati', 'BOTH'].includes(String(medium)) ? String(medium) : 'English';
  const result = db
    .prepare(
      `INSERT INTO questions (world_id, board, medium, standard, subject, chapter, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      world_id || null,
      safeBoard,
      safeMedium,
      String(standard || 'General').trim(),
      String(subject || 'Computer & AI').trim(),
      String(chapter || 'Core Chapter').trim(),
      prompt.trim(),
      option_a.trim(),
      option_b.trim(),
      option_c.trim(),
      option_d.trim(),
      correct_option,
      explanation.trim(),
      Number(coin_reward) || 20,
      Number(xp_reward) || 30,
      Number(time_limit_sec) || 20
    );
  res.status(201).json({ question: db.prepare('SELECT * FROM questions WHERE id = ?').get(result.lastInsertRowid) });
});

router.put('/questions/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM questions WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Question not found.' });
  const { world_id, standard, subject, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec, is_active } = req.body || {};
  db.prepare(
    `UPDATE questions SET world_id=?, standard=?, subject=?, prompt=?, option_a=?, option_b=?, option_c=?, option_d=?, correct_option=?, explanation=?, coin_reward=?, xp_reward=?, time_limit_sec=?, is_active=? WHERE id=?`
  ).run(
    world_id !== undefined ? world_id || null : existing.world_id,
    standard !== undefined ? String(standard).trim() : existing.standard,
    subject !== undefined ? String(subject).trim() : existing.subject,
    prompt ?? existing.prompt,
    option_a ?? existing.option_a,
    option_b ?? existing.option_b,
    option_c ?? existing.option_c,
    option_d ?? existing.option_d,
    correct_option ?? existing.correct_option,
    explanation ?? existing.explanation,
    coin_reward !== undefined ? Number(coin_reward) : existing.coin_reward,
    xp_reward !== undefined ? Number(xp_reward) : existing.xp_reward,
    time_limit_sec !== undefined ? Number(time_limit_sec) : existing.time_limit_sec,
    is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active,
    id
  );
  res.json({ question: db.prepare('SELECT * FROM questions WHERE id = ?').get(id) });
});

router.delete('/questions/:id', (req, res) => {
  db.prepare('DELETE FROM questions WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

// Avatars CRUD
router.get('/avatars', (_req, res) => {
  res.json({ avatars: db.prepare('SELECT * FROM avatars ORDER BY sort_order ASC, id ASC').all() });
});

router.post('/avatars', (req, res) => {
  const { name, emoji, cost = 50, description = '', sort_order = 10 } = req.body || {};
  if (!name || !emoji) return res.status(400).json({ error: 'Name and emoji are required.' });
  try {
    const result = db
      .prepare('INSERT INTO avatars (name, emoji, cost, description, sort_order) VALUES (?, ?, ?, ?, ?)')
      .run(name.trim(), emoji.trim(), Number(cost) || 0, description.trim(), Number(sort_order) || 10);
    res.status(201).json({ avatar: db.prepare('SELECT * FROM avatars WHERE id = ?').get(result.lastInsertRowid) });
  } catch {
    res.status(409).json({ error: 'An avatar with that emoji already exists.' });
  }
});

router.put('/avatars/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM avatars WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Avatar not found.' });
  const { name, emoji, cost, description, sort_order } = req.body || {};
  db.prepare('UPDATE avatars SET name=?, emoji=?, cost=?, description=?, sort_order=? WHERE id=?').run(
    name ?? existing.name,
    emoji ?? existing.emoji,
    cost !== undefined ? Number(cost) : existing.cost,
    description ?? existing.description,
    sort_order !== undefined ? Number(sort_order) : existing.sort_order,
    id
  );
  res.json({ avatar: db.prepare('SELECT * FROM avatars WHERE id = ?').get(id) });
});

router.delete('/avatars/:id', (req, res) => {
  db.prepare('DELETE FROM avatars WHERE id = ?').run(Number(req.params.id));
  res.json({ deleted: true });
});

// Papers Admin List & Delete
router.get('/papers', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT p.id, p.title, p.authors, p.file_name, p.file_size_label, p.page_count, p.is_sample, p.created_at, u.name AS uploaded_by
       FROM papers p LEFT JOIN users u ON u.id = p.user_id ORDER BY p.id DESC`
    )
    .all();
  res.json({ papers: rows });
});

router.delete('/papers/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM papers WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Paper not found.' });
  if (row.stored_path) {
    const full = resolve(uploadDir, row.stored_path);
    if (existsSync(full)) unlinkSync(full);
  }
  db.prepare('DELETE FROM papers WHERE id = ?').run(row.id);
  res.json({ deleted: true });
});

// Textbooks CRUD for Admin Panel
router.get('/textbooks', (_req, res) => {
  res.json({ textbooks: db.prepare('SELECT * FROM textbooks ORDER BY id DESC').all() });
});

router.post('/textbooks', (req, res) => {
  const { board = 'ALL', standard = 'ALL', subject = 'ALL', chapter = 'Full Textbook', title, description = '', external_url } = req.body || {};
  if (!title || !external_url) {
    return res.status(400).json({ error: 'Title and textbook URL are required.' });
  }
  const result = db
    .prepare(
      `INSERT INTO textbooks (board, standard, subject, chapter, title, description, source_type, external_url)
       VALUES (?, ?, ?, ?, ?, ?, 'official_link', ?)`
    )
    .run(board, standard, subject, chapter, title.trim(), description.trim(), external_url.trim());
  res.status(201).json({ textbook: db.prepare('SELECT * FROM textbooks WHERE id = ?').get(result.lastInsertRowid) });
});

router.delete('/textbooks/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM textbooks WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Textbook not found.' });
  if (row.stored_path) {
    const full = resolve(uploadDir, row.stored_path);
    if (existsSync(full)) unlinkSync(full);
  }
  db.prepare('DELETE FROM textbooks WHERE id = ?').run(row.id);
  res.json({ deleted: true });
});

// Site Settings
router.get('/settings', (_req, res) => {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
});

router.put('/settings', (req, res) => {
  const entries = Object.entries(req.body || {});
  const upsert = db.prepare(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
  );
  for (const [k, v] of entries) {
    upsert.run(String(k), String(v ?? ''));
  }
  const rows = db.prepare('SELECT key, value FROM settings').all();
  res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
});

export default router;
