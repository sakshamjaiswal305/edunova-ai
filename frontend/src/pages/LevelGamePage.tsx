import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUp, RotateCcw, Sparkles, Star, Trophy } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import type { QuestionItem } from '../types';
import { AvatarDisplay } from '../components/AvatarDisplay';

const LEVEL_ORDER = [
  { id: 'math-island', level: 1, name: 'Math Island', emoji: '🏝️', next: 'dino-world' },
  { id: 'dino-world', level: 2, name: 'Dino World', emoji: '🦕', next: 'science-quest' },
  { id: 'science-quest', level: 3, name: 'Science Quest', emoji: '🚀', next: 'magic-forest' },
  { id: 'magic-forest', level: 4, name: 'Magic Forest', emoji: '🏰', next: 'quiz-battle' },
  { id: 'quiz-battle', level: 5, name: 'Quiz Battle', emoji: '👾', next: null },
] as const;

function saveLevelComplete(levelId: string, stars: number, coins: number) {
  try {
    const raw = localStorage.getItem('edunova_island_progress');
    const data = raw ? JSON.parse(raw) : {};
    const prev = data[levelId] || { stars: 0, coins: 0 };
    data[levelId] = {
      completed: true,
      stars: Math.max(prev.stars, stars),
      coins: prev.coins + coins,
    };
    localStorage.setItem('edunova_island_progress', JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

/* -------------------------------------------------------------------------- */
/* LEVEL 1: MATH ISLAND (10-Round Treasure Math Challenge)                    */
/* -------------------------------------------------------------------------- */
function MathIslandGame({ onWin }: { onWin: (stars: number, coins: number) => void }) {
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [problem, setProblem] = useState(() => makeMathProblem(1));

  function makeMathProblem(r: number) {
    const ops = r <= 4 ? ['+', '-'] : ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a = Math.floor(Math.random() * (6 + r * 2)) + 2;
    let b = Math.floor(Math.random() * (5 + r)) + 1;
    if (op === '-' && b > a) [a, b] = [b, a];
    if (op === '×') {
      a = Math.floor(Math.random() * 9) + 2;
      b = Math.floor(Math.random() * 8) + 2;
    }
    const ans = op === '+' ? a + b : op === '-' ? a - b : a * b;
    const set = new Set<number>([ans]);
    while (set.size < 4) {
      const delta = Math.floor(Math.random() * 9) - 4;
      if (ans + delta >= 0) set.add(ans + delta);
    }
    const options = Array.from(set).sort(() => Math.random() - 0.5);
    return { text: `${a} ${op} ${b} = ?`, ans, options };
  }

  function pick(val: number) {
    if (feedback) return;
    const correct = val === problem.ans;
    const nextScore = correct ? score + 1 : score;
    setScore(nextScore);
    setStreak(correct ? streak + 1 : 0);
    setFeedback(correct ? '🎉 Awesome! +15 Coins!' : `💡 Answer was ${problem.ans}`);

    setTimeout(() => {
      setFeedback(null);
      if (round >= 8) {
        const stars = nextScore >= 7 ? 3 : nextScore >= 5 ? 2 : 1;
        onWin(stars, nextScore * 15);
      } else {
        const nextR = round + 1;
        setRound(nextR);
        setProblem(makeMathProblem(nextR));
      }
    }, 850);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 text-center">
      <div className="flex items-center justify-between rounded-2xl border border-emerald-300/60 bg-emerald-500/15 px-5 py-3 text-sm font-extrabold">
        <span>Round {round} / 8</span>
        <div className="mx-4 hidden h-2.5 flex-1 overflow-hidden rounded-full bg-emerald-200 sm:block dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-300"
            style={{ width: `${(round / 8) * 100}%` }}
          />
        </div>
        <span className="text-amber-600 dark:text-amber-300">🔥 Streak: {streak}</span>
        <span className="ml-3 text-emerald-600 dark:text-emerald-300">💎 {score * 15} Coins</span>
      </div>

      <div className="rounded-[2rem] border-4 border-b-8 border-emerald-300 bg-gradient-to-b from-emerald-50 via-teal-50 to-cyan-50 p-8 shadow-2xl dark:border-emerald-500/40 dark:from-slate-900 dark:to-emerald-950">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          🏝️ Solve to Unlock the Treasure!
        </div>
        <div className="my-6 font-display text-5xl font-bold text-slate-900 sm:text-6xl dark:text-white">
          {problem.text}
        </div>
        {feedback && (
          <div className="mb-5 inline-block rounded-full bg-amber-100 px-5 py-1.5 text-base font-extrabold text-amber-700 shadow dark:bg-amber-500/20 dark:text-amber-300">
            {feedback}
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {problem.options.map((opt) => (
            <button
              key={opt}
              onClick={() => pick(opt)}
              className="rounded-2xl border-2 border-b-[6px] border-emerald-400 bg-white py-5 font-display text-3xl font-bold text-slate-900 shadow-lg transition hover:-translate-y-1 hover:bg-emerald-500 hover:text-white active:translate-y-0.5 dark:border-emerald-500/50 dark:bg-slate-800 dark:text-white"
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* LEVEL 2: DINO WORLD (Full-Page Action Runner Canvas Game)                  */
/* -------------------------------------------------------------------------- */
function DinoWorldGame({ onWin }: { onWin: (stars: number, coins: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hearts, setHearts] = useState(3);
  const [distance, setDistance] = useState(0);
  const [coins, setCoins] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [runId, setRunId] = useState(0);
  const keysRef = useRef({ left: false, right: false, jump: false });
  const wonRef = useRef(false);

  const TARGET_DIST = 250;

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = true;
      if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') {
        e.preventDefault();
        keysRef.current.jump = true;
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') keysRef.current.jump = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    wonRef.current = false;
    let animId = 0;
    const W = canvas.width;
    const H = canvas.height;
    const groundY = H - 56;

    const player = { x: 90, y: groundY - 46, vy: 0, w: 36, h: 46, onGround: true };
    let dist = 0;
    let localCoins = 0;
    let localHearts = 3;
    let invuln = 0;
    let frame = 0;

    const items = [
      { x: 260, y: groundY - 95, kind: 'coin', taken: false },
      { x: 340, y: groundY - 120, kind: 'coin', taken: false },
      { x: 440, y: groundY - 105, kind: 'star', taken: false },
      { x: 580, y: groundY - 115, kind: 'qblock', taken: false },
      { x: 700, y: groundY - 90, kind: 'coin', taken: false },
    ];
    const monsters = [
      { x: 520, speed: 3.1 },
      { x: 820, speed: 3.6 },
    ];

    const step = () => {
      frame += 1;
      if (localHearts > 0 && !wonRef.current) {
        if (keysRef.current.left) player.x = Math.max(20, player.x - 4.5);
        if (keysRef.current.right) player.x = Math.min(W - 60, player.x + 4.5);
        if (keysRef.current.jump && player.onGround) {
          player.vy = -12.5;
          player.onGround = false;
        }

        player.vy += 0.56;
        player.y += player.vy;
        if (player.y >= groundY - player.h) {
          player.y = groundY - player.h;
          player.vy = 0;
          player.onGround = true;
        }

        dist += 0.4;
        if (frame % 6 === 0) setDistance(Math.min(TARGET_DIST, Math.floor(dist)));
        if (dist >= TARGET_DIST && !wonRef.current) {
          wonRef.current = true;
          onWin(localHearts === 3 ? 3 : 2, localCoins + 40);
          return;
        }
        if (invuln > 0) invuln -= 1;

        for (const it of items) {
          it.x -= 3.6;
          if (it.x < -30) {
            it.x = W + 40 + Math.random() * 140;
            it.y = groundY - (75 + Math.random() * 75);
            it.taken = false;
          }
          if (
            !it.taken &&
            Math.abs(player.x + player.w / 2 - it.x) < 28 &&
            Math.abs(player.y + player.h / 2 - it.y) < 30
          ) {
            it.taken = true;
            localCoins += it.kind === 'star' ? 10 : it.kind === 'qblock' ? 15 : 5;
            setCoins(localCoins);
          }
        }

        for (const m of monsters) {
          m.x -= m.speed;
          if (m.x < -40) {
            m.x = W + 80 + Math.random() * 180;
            m.speed = 3.0 + Math.min(2.2, dist / 140);
          }
          if (
            Math.abs(player.x + player.w / 2 - m.x) < 24 &&
            player.y + player.h > groundY - 28 &&
            invuln === 0
          ) {
            localHearts -= 1;
            invuln = 50;
            setHearts(localHearts);
            if (localHearts <= 0) {
              setGameOver(true);
            }
          }
        }
      }

      // Sky & Sun
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(1, '#bae6fd');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Glowing Sun
      ctx.fillStyle = 'rgba(253, 224, 71, 0.9)';
      ctx.beginPath();
      ctx.arc(W - 85, 55, 28, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy Drifting Clouds
      const cloudOffset = (frame * 0.4) % (W + 200);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const cx of [120, 420, 720]) {
        const xPos = ((cx - cloudOffset + W + 200) % (W + 200)) - 100;
        ctx.beginPath();
        ctx.arc(xPos, 62, 18, 0, Math.PI * 2);
        ctx.arc(xPos + 20, 56, 24, 0, Math.PI * 2);
        ctx.arc(xPos + 42, 62, 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hills
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(140, groundY, 90, Math.PI, 0);
      ctx.arc(430, groundY, 110, Math.PI, 0);
      ctx.arc(710, groundY, 85, Math.PI, 0);
      ctx.fill();

      // Ground
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(0, groundY, W, 14);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, groundY + 14, W, H - groundY - 14);

      // Items
      for (const it of items) {
        if (it.taken) continue;
        if (it.kind === 'qblock') {
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(it.x - 16, it.y - 16, 32, 32);
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 3;
          ctx.strokeRect(it.x - 16, it.y - 16, 32, 32);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 20px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('?', it.x, it.y + 7);
        } else {
          ctx.fillStyle = it.kind === 'star' ? '#fde047' : '#facc15';
          ctx.beginPath();
          ctx.arc(it.x, it.y, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#a16207';
          ctx.font = 'bold 15px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(it.kind === 'star' ? '★' : '$', it.x, it.y + 5);
        }
      }

      // Monsters
      for (const m of monsters) {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(m.x, groundY - 16, 17, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(m.x - 17, groundY - 16, 34, 16);
        ctx.fillStyle = '#fff';
        ctx.fillRect(m.x - 9, groundY - 22, 6, 6);
        ctx.fillRect(m.x + 3, groundY - 22, 6, 6);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(m.x - 7, groundY - 20, 3, 3);
        ctx.fillRect(m.x + 5, groundY - 20, 3, 3);
      }

      // Hero
      if (invuln % 6 < 4) {
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(player.x + 5, player.y + 18, 26, 20);
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(player.x + 18, player.y + 11, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(player.x + 18, player.y + 7, 12, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(player.x + 8, player.y + 38, 7, 8);
        ctx.fillRect(player.x + 21, player.y + 38, 7, 8);
      }

      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [runId, onWin]);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sky-500/15 px-5 py-3 text-sm font-extrabold">
        <span className="flex items-center gap-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i} className={i < hearts ? 'opacity-100' : 'opacity-25'}>
              ❤️
            </span>
          ))}
        </span>
        <span className="text-amber-600 dark:text-amber-300">🪙 Coins: {coins}</span>
        <span className="text-sky-700 dark:text-cyan-300">
          🏁 Goal: {distance} / {TARGET_DIST} m
        </span>
      </div>

      <div className="relative overflow-hidden rounded-3xl border-4 border-sky-300 shadow-xl dark:border-cyan-500/40">
        <canvas ref={canvasRef} width={820} height={320} className="block w-full bg-sky-200" />
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 p-6 text-center text-white">
            <div className="font-display text-3xl font-bold">Oops! Try Again 🦕</div>
            <div className="mt-1 text-sm text-amber-300">
              You ran {distance} m and collected {coins} coins!
            </div>
            <button
              onClick={() => {
                setHearts(3);
                setDistance(0);
                setCoins(0);
                setGameOver(false);
                setRunId((r) => r + 1);
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-2.5 font-display text-base font-bold text-white shadow-lg"
            >
              <RotateCcw className="h-4 w-4" /> Restart Run
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-3">
          <button
            type="button"
            onPointerDown={() => (keysRef.current.left = true)}
            onPointerUp={() => (keysRef.current.left = false)}
            onPointerLeave={() => (keysRef.current.left = false)}
            className="flex h-12 w-16 items-center justify-center rounded-2xl border-2 border-sky-300 bg-white text-slate-800 shadow active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onPointerDown={() => (keysRef.current.right = true)}
            onPointerUp={() => (keysRef.current.right = false)}
            onPointerLeave={() => (keysRef.current.right = false)}
            className="flex h-12 w-16 items-center justify-center rounded-2xl border-2 border-sky-300 bg-white text-slate-800 shadow active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <ArrowRight className="h-6 w-6" />
          </button>
        </div>
        <div className="hidden text-xs font-bold text-slate-500 sm:block dark:text-slate-400">
          Use Arrow Keys / Spacebar or tap buttons to jump over red monsters!
        </div>
        <button
          type="button"
          onPointerDown={() => (keysRef.current.jump = true)}
          onPointerUp={() => (keysRef.current.jump = false)}
          onPointerLeave={() => (keysRef.current.jump = false)}
          className="flex h-12 items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-8 font-display text-base font-bold text-white shadow-lg active:scale-95"
        >
          <ArrowUp className="h-5 w-5" /> JUMP
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* LEVEL 3: SCIENCE QUEST (Rocket Fuel Quiz Mission)                          */
/* -------------------------------------------------------------------------- */
function ScienceQuestGame({ onWin }: { onWin: (stars: number, coins: number) => void }) {
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [fuel, setFuel] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    api<{ questions: QuestionItem[] }>('/api/game/questions?subject=Science&limit=6')
      .then((d) => setQuestions(d.questions || []))
      .catch(() => setQuestions([]));
  }, []);

  const fallback = [
    { prompt: 'Which planet is known as the Red Planet?', opts: ['Mars', 'Earth', 'Venus', 'Saturn'], ans: 0 },
    { prompt: 'What gas do plants release during photosynthesis?', opts: ['Nitrogen', 'Oxygen', 'Carbon Dioxide', 'Helium'], ans: 1 },
    { prompt: 'How many planets are in our Solar System?', opts: ['7', '8', '9', '10'], ans: 1 },
    { prompt: 'What force pulls objects toward Earth?', opts: ['Magnetism', 'Gravity', 'Friction', 'Electricity'], ans: 1 },
    { prompt: 'What is the boiling point of water?', opts: ['50°C', '80°C', '100°C', '120°C'], ans: 2 },
  ];

  const live = questions[idx];
  const prompt = live ? live.prompt : fallback[idx % fallback.length].prompt;
  const opts = live
    ? [live.options.A, live.options.B, live.options.C, live.options.D]
    : fallback[idx % fallback.length].opts;
  const ans = live
    ? ['A', 'B', 'C', 'D'].indexOf(live.correctOption)
    : fallback[idx % fallback.length].ans;

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    const nextFuel = i === ans ? Math.min(100, fuel + 20) : fuel;
    if (i === ans) setFuel(nextFuel);

    setTimeout(() => {
      setPicked(null);
      if (nextFuel >= 100) {
        onWin(3, 100);
      } else {
        setIdx((p) => (p + 1) % Math.max(questions.length || fallback.length, 1));
      }
    }, 850);
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-3">
      <div className="hud-panel flex flex-col items-center justify-between bg-gradient-to-b from-slate-900 to-indigo-950 p-6 text-white">
        <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
          Rocket Fuel
        </div>
        <div className="my-4 text-6xl transition-transform duration-500" style={{ transform: `translateY(-${fuel / 4}px)` }}>
          🚀
        </div>
        <div className="w-full">
          <div className="mb-1 flex justify-between text-xs font-bold">
            <span>Launch Progress</span>
            <span className="text-amber-300">{fuel}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-amber-400 transition-all duration-500"
              style={{ width: `${fuel}%` }}
            />
          </div>
        </div>
      </div>

      <div className="hud-panel flex flex-col justify-between p-6 md:col-span-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-cyan-400">
            Answer 5 Questions to Launch Rocket!
          </div>
          <h2 className="mt-2 font-display text-xl font-bold sm:text-2xl">{prompt}</h2>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {opts.map((o, i) => {
            let cls = 'border-sky-200 bg-white hover:border-blue-500 dark:border-slate-700 dark:bg-slate-800';
            if (picked !== null) {
              if (i === ans) cls = 'border-emerald-500 bg-emerald-500 text-white';
              else if (picked === i) cls = 'border-rose-500 bg-rose-500 text-white';
            }
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                className={`rounded-2xl border-2 p-4 text-left text-sm font-bold transition ${cls}`}
              >
                {o}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* LEVEL 4: MAGIC FOREST (Memory Spell Card Match Puzzle)                     */
/* -------------------------------------------------------------------------- */
function MagicForestGame({ onWin }: { onWin: (stars: number, coins: number) => void }) {
  const EMOJIS = ['🦄', '🐉', '🪄', '🍄', '👑', '🌟'];
  const [cards, setCards] = useState(() =>
    [...EMOJIS, ...EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, id) => ({ id, emoji, flipped: false, matched: false }))
  );
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  function flip(index: number) {
    if (selected.length === 2 || cards[index].flipped || cards[index].matched) return;
    const next = cards.map((c, i) => (i === index ? { ...c, flipped: true } : c));
    setCards(next);
    const nextSel = [...selected, index];
    setSelected(nextSel);

    if (nextSel.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [a, b] = nextSel;
      if (next[a].emoji === next[b].emoji) {
        setTimeout(() => {
          const matchedCards = next.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
          setCards(matchedCards);
          setSelected([]);
          if (matchedCards.every((c) => c.matched)) {
            const stars = nextMoves <= 10 ? 3 : nextMoves <= 14 ? 2 : 1;
            onWin(stars, 80);
          }
        }, 350);
      } else {
        setTimeout(() => {
          setCards((prev) => prev.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c)));
          setSelected([]);
        }, 700);
      }
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 text-center">
      <div className="flex items-center justify-between rounded-2xl bg-fuchsia-500/15 px-5 py-3 text-sm font-extrabold">
        <span>Match all 6 Magic Pairs!</span>
        <span className="text-fuchsia-600 dark:text-fuchsia-300">Moves: {moves}</span>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {cards.map((c, i) => (
          <button
            key={c.id}
            onClick={() => flip(i)}
            className={`flex h-24 items-center justify-center rounded-3xl border-2 text-4xl shadow-md transition-all duration-300 ${
              c.matched
                ? 'scale-95 border-emerald-400 bg-emerald-500/20'
                : c.flipped
                ? 'border-fuchsia-400 bg-white dark:bg-slate-800'
                : 'border-purple-300 bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white hover:scale-[1.03]'
            }`}
          >
            {c.flipped || c.matched ? c.emoji : '✨'}
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* LEVEL 5: QUIZ BATTLE (Full-Page Mega Boss Battle)                          */
/* -------------------------------------------------------------------------- */
function QuizBattleGame({ onWin }: { onWin: (stars: number, coins: number) => void }) {
  const { user } = useAuth();
  const [bossHp, setBossHp] = useState(150);
  const [hearts, setHearts] = useState(3);
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('Answer correctly to blast the Mega Boss!');

  const questions = [
    { prompt: 'Which planet do we live on?', opts: ['Mars', 'Earth', 'Jupiter'], ans: 1 },
    { prompt: 'What is 12 × 5 ?', opts: ['50', '60', '72'], ans: 1 },
    { prompt: 'Which device is the brain of a computer?', opts: ['CPU', 'Mouse', 'Printer'], ans: 0 },
    { prompt: 'How many minutes are in 1 hour?', opts: ['30', '60', '90'], ans: 1 },
    { prompt: 'Which animal is the largest mammal on Earth?', opts: ['Elephant', 'Blue Whale', 'Giraffe'], ans: 1 },
  ];

  const q = questions[idx % questions.length];

  function attack(i: number) {
    if (i === q.ans) {
      const nextHp = Math.max(0, bossHp - 35);
      setBossHp(nextHp);
      setMsg('⚡ CRITICAL HIT! -35 Boss HP!');
      if (nextHp === 0) {
        onWin(hearts === 3 ? 3 : 2, 120);
        return;
      }
    } else {
      const nextH = hearts - 1;
      setHearts(nextH);
      setMsg('💥 Boss counter-attacked! -1 Heart!');
      if (nextH <= 0) {
        setBossHp(150);
        setHearts(3);
        setMsg('🛡️ Revived! Keep fighting!');
      }
    }
    setIdx((p) => p + 1);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="hud-panel grid items-center gap-6 bg-gradient-to-r from-slate-900 via-purple-950 to-rose-950 p-6 text-white sm:grid-cols-3">
        <div className="flex flex-col items-center">
          <div className="h-20 w-20 overflow-hidden rounded-full border-4 border-cyan-400">
            <AvatarDisplay
              value={user?.equippedAvatar || '/avatars/cool-gamer-boy.jpg'}
              alt="Hero"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="mt-2 text-sm font-bold">
            {Array.from({ length: 3 }).map((_, i) => (
              <span key={i} className={i < hearts ? 'opacity-100' : 'opacity-25'}>
                ❤️
              </span>
            ))}
          </div>
        </div>

        <div className="text-center">
          <div className="font-display text-2xl font-bold text-amber-300">⚔️ VS ⚔️</div>
          <div className="mt-2 text-xs font-bold text-cyan-200">{msg}</div>
        </div>

        <div className="flex flex-col items-center">
          <div className="animate-float text-6xl">👹</div>
          <div className="mt-2 w-full">
            <div className="flex justify-between text-xs font-bold">
              <span>Mega Boss</span>
              <span className="text-rose-300">{bossHp} / 150 HP</span>
            </div>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400 transition-all duration-300"
                style={{ width: `${(bossHp / 150) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="hud-panel p-6 text-center">
        <h2 className="font-display text-xl font-bold sm:text-2xl">{q.prompt}</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {q.opts.map((o, i) => (
            <button
              key={o}
              onClick={() => attack(i)}
              className="rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 py-4 font-display text-base font-bold text-white shadow-lg transition hover:scale-[1.02] hover:brightness-110 active:scale-95"
            >
              ⚔️ {o}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN LEVEL GAME PAGE WRAPPER                                               */
/* -------------------------------------------------------------------------- */
export function LevelGamePage() {
  const { levelId = 'math-island' } = useParams();
  const navigate = useNavigate();
  const [winData, setWinData] = useState<{ stars: number; coins: number } | null>(null);

  const meta = LEVEL_ORDER.find((l) => l.id === levelId) || LEVEL_ORDER[0];

  useEffect(() => {
    setWinData(null);
  }, [levelId]);

  function handleWin(stars: number, coins: number) {
    saveLevelComplete(meta.id, stars, coins);
    setWinData({ stars, coins });
  }

  return (
    <div className="animate-fade-up space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-3xl shadow-sm dark:bg-slate-800">
            {meta.emoji}
          </span>
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-cyan-400">
              Level {meta.level} Adventure
            </div>
            <h1 className="font-display text-2xl font-bold">{meta.name}</h1>
          </div>
        </div>

        {/* Quick Level Switcher Pills */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-sky-200 bg-white/80 p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900/80">
          {LEVEL_ORDER.map((lvl) => (
            <button
              key={lvl.id}
              onClick={() => navigate(`/games/${lvl.id}`)}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                lvl.id === meta.id
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow'
                  : 'text-slate-600 hover:bg-sky-50 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {lvl.emoji} Lv.{lvl.level}
            </button>
          ))}
        </div>

        <Link
          to="/worlds"
          className="rounded-full border border-sky-300 bg-white px-4 py-2 text-sm font-bold text-sky-700 hover:bg-sky-50 dark:border-cyan-500/40 dark:bg-slate-900 dark:text-cyan-300"
        >
          ← Adventure Map
        </Link>
      </div>

      {winData ? (
        <div className="hud-panel mx-auto max-w-md p-8 text-center">
          <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-yellow-500 text-5xl shadow-xl">
            <Trophy className="h-10 w-10 text-white" />
          </div>
          <h2 className="font-display text-3xl font-bold text-amber-600 dark:text-amber-300">
            Level Complete!
          </h2>
          <div className="my-4 flex justify-center gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Star
                key={i}
                className={`h-9 w-9 ${
                  i < winData.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'
                }`}
              />
            ))}
          </div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-amber-100 px-5 py-2 text-sm font-extrabold text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
            <Sparkles className="h-4 w-4" /> +{winData.coins} Coins • +{winData.stars} Stars!
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => setWinData(null)}
              className="rounded-full border border-sky-300 px-5 py-2.5 text-sm font-bold hover:bg-sky-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              Play Again
            </button>
            {meta.next ? (
              <button
                onClick={() => navigate(`/games/${meta.next}`)}
                className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-2.5 font-display text-sm font-bold text-white shadow-lg"
              >
                Next Level →
              </button>
            ) : (
              <button
                onClick={() => navigate('/worlds')}
                className="rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-2.5 font-display text-sm font-bold text-white shadow-lg"
              >
                Adventure Map →
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {meta.id === 'math-island' && <MathIslandGame onWin={handleWin} />}
          {meta.id === 'dino-world' && <DinoWorldGame onWin={handleWin} />}
          {meta.id === 'science-quest' && <ScienceQuestGame onWin={handleWin} />}
          {meta.id === 'magic-forest' && <MagicForestGame onWin={handleWin} />}
          {meta.id === 'quiz-battle' && <QuizBattleGame onWin={handleWin} />}
        </>
      )}
    </div>
  );
}
