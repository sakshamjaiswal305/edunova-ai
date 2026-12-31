import 'dotenv/config';
import express from 'express';
import compression from 'compression';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import './db.js';
import authRoutes from './routes/auth.js';
import gameRoutes from './routes/game.js';
import analyzerRoutes from './routes/analyzer.js';
import adminRoutes from './routes/admin.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable('x-powered-by');
app.use(compression());
const PORT = Number(process.env.PORT) || 5050;

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5175,http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:') ||
        /^http:\/\/(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(origin)
      ) {
        return cb(null, true);
      }
      return cb(new Error('CORS blocked'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'eduquest-backend', database: 'sqlite-free' });
});

app.use('/api/auth', authRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/analyzer', analyzerRoutes);
app.use('/api/admin', adminRoutes);

// Optional: serve built frontend when deployed as a single free Render service
const distDir = resolve(__dirname, '../../frontend/dist');
if (existsSync(distDir)) {
  app.use('/assets', express.static(resolve(distDir, 'assets'), { maxAge: '1y', immutable: true }));
  app.use('/avatars', express.static(resolve(distDir, 'avatars'), { maxAge: '7d' }));
  app.use(express.static(distDir, { maxAge: '1h' }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(resolve(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 EDUNOVA AI free backend running on http://localhost:${PORT}`);
});
