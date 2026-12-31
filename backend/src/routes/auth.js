import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { signToken, serializeUser, requireAuth } from '../auth.js';

const router = Router();

router.post('/register', (req, res) => {
  const { name, email, password } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (cleanPass.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const hash = bcrypt.hashSync(cleanPass, 10);
  const result = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, xp, coins, streak, equipped_avatar)
       VALUES (?, ?, ?, 'student', 0, 100, 1, '🧑‍🚀')`
    )
    .run(cleanName, cleanEmail, hash);

  const astro = db.prepare('SELECT id FROM avatars WHERE cost = 0 ORDER BY sort_order ASC LIMIT 1').get();
  if (astro) {
    db.prepare('INSERT OR IGNORE INTO user_avatars (user_id, avatar_id) VALUES (?, ?)').run(
      result.lastInsertRowid,
      astro.id
    );
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({
    token: signToken(user),
    user: serializeUser(user),
  });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
  if (!user || !bcrypt.compareSync(cleanPass, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  // Update daily streak on login
  const today = new Date().toISOString().slice(0, 10);
  if (user.last_login_date !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const nextStreak = user.last_login_date === yesterday ? user.streak + 1 : Math.max(user.streak, 1);
    db.prepare('UPDATE users SET last_login_date = ?, streak = ? WHERE id = ?').run(
      today,
      nextStreak,
      user.id
    );
  }

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  res.json({
    token: signToken(updated),
    user: serializeUser(updated),
  });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

router.patch('/profile', requireAuth, (req, res) => {
  const cleanName = String(req.body?.name || '').trim();
  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }
  db.prepare('UPDATE users SET name = ? WHERE id = ?').run(cleanName, req.user.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: serializeUser(updated) });
});

export default router;
