# 🧠 EDUNOVA AI – Intelligent Learning Ecosystem (100% FREE Full-Stack App)

Rebuilt from your Google Sites prototype into a complete, responsive **Frontend + Backend + Admin Panel** with **₹0 cost** (no credit card, no OpenAI/paid AI keys, no AWS S3, no paid database).

## What’s Included
- **Responsive Frontend (`frontend/`):** React 19 + Vite + Tailwind CSS + Dark/Light mode (`Fredoka`, `Inter`, `JetBrains Mono`, cosmic `.bg-grid`, `.hud-panel`, 3D `.launch-btn`, floating emojis)
- **Free Backend (`backend/`):** Node.js + Express + **built-in `node:sqlite`** (`data/eduquest.db`) + JWT Auth + local `/uploads` PDF storage
- **Free Local AI Research Paper Analyzer:** Uses `pdf-parse` + local keyword/section extraction (no OpenAI/Gemini billing!)
- **Admin Panel (`/admin`):** Manage Users (grant coins/XP, delete), Quiz Questions, Adventure Worlds, AI Bosses, Avatar Shop, Analyzed Papers, and Mission Settings
- **Prototype Bugs Fixed:**
  - Fixed `saveState is not defined` on Saved History switching, `Sample: RAG`, Mystery Chest daily loot modal, and post-Q5 completion screen

## Demo Accounts (Seeded Automatically)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@eduquest.local` | `Admin@123` |
| **Student** | `hero@eduquest.local` | `Hero@123` |

## Run Locally (100% Free — ₹0)

### 1. Backend (Port `5050`)
```bash
cd eduquest/backend
npm install
npm run dev
```

### 2. Frontend (Port `5175`)
```bash
cd eduquest/frontend
npm install
npm run dev
```
Open **http://localhost:5175** in your browser!

## Free Hosting Guide (₹0/month)
- **Single-service free deploy (easiest):** Run `npm run build` in `frontend/`, then deploy `eduquest/` to **Render (Free Web Service)** or **Railway / Koyeb** — `backend/src/server.js` automatically serves `frontend/dist`!
- **Split free deploy:** Deploy `frontend/` to **Vercel / Netlify / Cloudflare Pages** (free `.vercel.app` subdomain, set `VITE_API_URL` to your backend URL) and `backend/` to **Render Free Tier**.
- **Note on free cloud storage:** Free containers like Render reset local disk on restart; for persistent free cloud DB later, swap SQLite for **Turso Free Tier** or **Supabase / Neon Postgres Free Tier**.
