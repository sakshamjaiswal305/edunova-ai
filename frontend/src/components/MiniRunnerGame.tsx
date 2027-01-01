import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';

interface MiniRunnerGameProps {
  onCollectReward?: (coins: number, stars: number) => void;
}

export function MiniRunnerGame({ onCollectReward }: MiniRunnerGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hearts, setHearts] = useState(3);
  const [distance, setDistance] = useState(0);
  const [coins, setCoins] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [running, setRunning] = useState(true);

  const keysRef = useRef({ left: false, right: false, jump: false });
  const resetSignalRef = useRef(0);

  function restart() {
    resetSignalRef.current += 1;
    setHearts(3);
    setDistance(0);
    setCoins(0);
    setGameOver(false);
    setRunning(true);
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = true;
      if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') {
        keysRef.current.jump = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') keysRef.current.jump = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const W = canvas.width;
    const H = canvas.height;
    const groundY = H - 30;

    const player = { x: 46, y: groundY - 28, vy: 0, w: 24, h: 28, onGround: true };
    let worldDist = 0;
    let localCoins = 0;
    let localHearts = 3;
    let invuln = 0;
    let frame = 0;

    const collectibles: { x: number; y: number; kind: 'coin' | 'star' | 'qblock'; taken: boolean }[] = [
      { x: 150, y: groundY - 58, kind: 'coin', taken: false },
      { x: 185, y: groundY - 68, kind: 'coin', taken: false },
      { x: 220, y: groundY - 58, kind: 'star', taken: false },
      { x: 270, y: groundY - 64, kind: 'qblock', taken: false },
    ];
    const monsters: { x: number; speed: number }[] = [
      { x: 295, speed: 1.75 },
    ];

    const step = () => {
      frame += 1;

      if (localHearts > 0 && running) {
        // Horizontal movement
        if (keysRef.current.left) player.x = Math.max(12, player.x - 2.8);
        if (keysRef.current.right) player.x = Math.min(W - 40, player.x + 2.8);

        // Jump
        if (keysRef.current.jump && player.onGround) {
          player.vy = -8.4;
          player.onGround = false;
        }

        // Gravity
        player.vy += 0.42;
        player.y += player.vy;
        if (player.y >= groundY - player.h) {
          player.y = groundY - player.h;
          player.vy = 0;
          player.onGround = true;
        }

        worldDist += 0.25;
        if (frame % 10 === 0) setDistance(Math.floor(worldDist));
        if (invuln > 0) invuln -= 1;

        // Scroll collectibles
        for (const c of collectibles) {
          c.x -= 2.1;
          if (c.x < -20) {
            c.x = W + 30 + Math.random() * 80;
            c.y = groundY - (45 + Math.random() * 40);
            c.taken = false;
          }
          if (
            !c.taken &&
            Math.abs(player.x + player.w / 2 - c.x) < 18 &&
            Math.abs(player.y + player.h / 2 - c.y) < 20
          ) {
            c.taken = true;
            const gained = c.kind === 'star' ? 5 : c.kind === 'qblock' ? 10 : 2;
            localCoins += gained;
            setCoins(localCoins);
            onCollectReward?.(gained, c.kind === 'star' ? 1 : 0);
          }
        }

        // Scroll monsters
        for (const m of monsters) {
          m.x -= m.speed;
          if (m.x < -25) {
            m.x = W + 60 + Math.random() * 100;
            m.speed = 1.6 + Math.min(1.4, worldDist / 250);
          }
          const hitX = Math.abs(player.x + player.w / 2 - m.x) < 16;
          const hitY = player.y + player.h > groundY - 18;
          if (hitX && hitY && invuln === 0) {
            localHearts -= 1;
            invuln = 45;
            setHearts(localHearts);
            if (localHearts <= 0) {
              setGameOver(true);
              setRunning(false);
            }
          }
        }
      }

      // Draw Sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(1, '#bae6fd');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Clouds
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(60, 32, 12, 0, Math.PI * 2);
      ctx.arc(74, 30, 15, 0, Math.PI * 2);
      ctx.arc(88, 33, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(230, 26, 10, 0, Math.PI * 2);
      ctx.arc(244, 24, 14, 0, Math.PI * 2);
      ctx.arc(258, 27, 10, 0, Math.PI * 2);
      ctx.fill();

      // Distant hills
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.arc(70, groundY, 45, Math.PI, 0);
      ctx.arc(220, groundY, 55, Math.PI, 0);
      ctx.fill();

      // Ground
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(0, groundY, W, 8);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(0, groundY + 8, W, H - groundY - 8);

      // Collectibles
      for (const c of collectibles) {
        if (c.taken) continue;
        if (c.kind === 'qblock') {
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(c.x - 10, c.y - 10, 20, 20);
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 2;
          ctx.strokeRect(c.x - 10, c.y - 10, 20, 20);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('?', c.x, c.y + 5);
        } else if (c.kind === 'star') {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(c.x, c.y, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ca8a04';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('★', c.x, c.y + 4);
        } else {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(c.x, c.y, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#eab308';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // Monsters
      for (const m of monsters) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(m.x, groundY - 10, 11, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(m.x - 11, groundY - 10, 22, 10);
        // Eyes
        ctx.fillStyle = '#fff';
        ctx.fillRect(m.x - 6, groundY - 14, 4, 4);
        ctx.fillRect(m.x + 2, groundY - 14, 4, 4);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(m.x - 5, groundY - 13, 2, 2);
        ctx.fillRect(m.x + 3, groundY - 13, 2, 2);
      }

      // Hero (blinks when invulnerable)
      if (invuln % 6 < 4) {
        // Cape/body
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(player.x + 3, player.y + 10, 18, 14);
        // Head
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(player.x + 12, player.y + 7, 8, 0, Math.PI * 2);
        ctx.fill();
        // Hair
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(player.x + 12, player.y + 4, 8, Math.PI, 0);
        ctx.fill();
        // Legs
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(player.x + 5, player.y + 23, 5, 5);
        ctx.fillRect(player.x + 14, player.y + 23, 5, 5);
      }

      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [running, onCollectReward]);

  return (
    <div className="flex h-full flex-col justify-between gap-2">
      <div className="flex items-center justify-between text-xs font-extrabold">
        <span className="flex items-center gap-0.5 text-rose-500">
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i} className={i < hearts ? 'opacity-100' : 'opacity-25'}>
              ❤️
            </span>
          ))}
        </span>
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
          🪙 +{coins}
        </span>
        <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-sky-700 dark:bg-cyan-500/20 dark:text-cyan-300">
          🏆 {distance} m
        </span>
      </div>

      <div className="relative overflow-hidden rounded-2xl border-2 border-sky-300/80 shadow-inner dark:border-cyan-500/40">
        <canvas ref={canvasRef} width={320} height={150} className="block w-full bg-sky-200" />
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/70 p-3 text-center text-white backdrop-blur-xs">
            <div className="font-display text-base font-bold">Great Run! 🏆 {distance} m</div>
            <div className="mt-0.5 text-xs text-amber-300">Collected +{coins} bonus coins!</div>
            <button
              onClick={restart}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-1.5 text-xs font-bold text-white shadow"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Play Again
            </button>
          </div>
        )}
      </div>

      {/* On-screen Arcade Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onPointerDown={() => (keysRef.current.left = true)}
            onPointerUp={() => (keysRef.current.left = false)}
            onPointerLeave={() => (keysRef.current.left = false)}
            aria-label="Move Left"
            className="flex h-9 w-11 items-center justify-center rounded-xl border border-sky-300 bg-white text-slate-700 shadow-sm active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onPointerDown={() => (keysRef.current.right = true)}
            onPointerUp={() => (keysRef.current.right = false)}
            onPointerLeave={() => (keysRef.current.right = false)}
            aria-label="Move Right"
            className="flex h-9 w-11 items-center justify-center rounded-xl border border-sky-300 bg-white text-slate-700 shadow-sm active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onPointerDown={() => (keysRef.current.jump = true)}
          onPointerUp={() => (keysRef.current.jump = false)}
          onPointerLeave={() => (keysRef.current.jump = false)}
          aria-label="Jump"
          className="flex h-9 flex-1 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-3 font-display text-xs font-bold text-white shadow active:scale-95"
        >
          <ArrowUp className="h-4 w-4" /> JUMP
        </button>
      </div>
    </div>
  );
}
