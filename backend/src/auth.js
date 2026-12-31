import jwt from 'jsonwebtoken';
import { db, computeLevel } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'eduquest-local-free-secret-change-in-production';

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, JWT_SECRET, {
    expiresIn: '7d',
  });
}

export function serializeUser(row) {
  if (!row) return null;
  const defeatedCount = db
    .prepare('SELECT COUNT(DISTINCT boss_id) AS count FROM defeated_bosses WHERE user_id = ?')
    .get(row.id).count;
  const unlockedAvatars = db
    .prepare(
      `SELECT a.id, a.emoji, a.name FROM user_avatars ua
       JOIN avatars a ON a.id = ua.avatar_id
       WHERE ua.user_id = ?
       ORDER BY a.sort_order ASC`
    )
    .all(row.id);

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    xp: row.xp,
    level: computeLevel(row.xp),
    coins: row.coins,
    streak: row.streak,
    equippedAvatar: row.equipped_avatar,
    defeatedBossesCount: defeatedCount,
    unlockedAvatarIds: unlockedAvatars.map((a) => a.id),
    lastChestAt: row.last_chest_at,
    createdAt: row.created_at,
  };
}

export function extractToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
}

export function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (!user) return res.status(401).json({ error: 'Account no longer exists.' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
}

export function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (user) req.user = user;
  } catch {
    // ignore invalid token for optional routes
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}
