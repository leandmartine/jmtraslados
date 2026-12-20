"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Zap } from "lucide-react";
import {
  ArcadeGameProps,
  playArcadeNotes,
  playArcadeTone,
  vibrateDevice,
} from "./arcadeUtils";
import {
  ArcadeDPad,
  ArcadeGameOverOverlay,
  ArcadeRankingCard,
  ArcadeToolbar,
  Dir4,
  useArcadeLeaderboard,
} from "./ArcadeSharedUI";

const CANVAS_W = 400;
const CANVAS_H = 500;
const COLS = 18;
const ROWS = 20;
const TILE = 20;
const OFFSET_X = (CANVAS_W - COLS * TILE) / 2; // 20
const OFFSET_Y = 60;

interface Cell {
  x: number;
  y: number;
}

interface BonusFood {
  x: number;
  y: number;
  expiresAt: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface Popup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const OPPOSITE: Record<Dir4, Dir4> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

const DIR_VEC: Record<Dir4, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

function randomFreeCell(occupied: Cell[], avoid?: Cell | null): Cell {
  for (let tries = 0; tries < 200; tries++) {
    const x = Math.floor(Math.random() * COLS);
    const y = Math.floor(Math.random() * ROWS);
    const clashSnake = occupied.some((c) => c.x === x && c.y === y);
    const clashAvoid = avoid && avoid.x === x && avoid.y === y;
    if (!clashSnake && !clashAvoid) return { x, y };
  }
  return { x: 0, y: 0 };
}

export default function SnakeGame({
  soundOn,
  onToggleSound,
  playerName,
  onPlayerNameChange,
  onBestScoreChange,
}: ArcadeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<"idle" | "playing" | "gameover">("idle");
  const [score, setScore] = useState(0);
  const [length, setLength] = useState(4);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeDir, setActiveDir] = useState<Dir4>("right");

  const lb = useArcadeLeaderboard("snake", playerName, onPlayerNameChange, onBestScoreChange);
  const soundRef = useRef(soundOn);
  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  const handleGameEndRef = useRef(lb.handleGameEnd);
  useEffect(() => {
    handleGameEndRef.current = lb.handleGameEnd;
  }, [lb.handleGameEnd]);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const stateRef = useRef({
    running: false,
    snake: [
      { x: 9, y: 10 },
      { x: 8, y: 10 },
      { x: 7, y: 10 },
      { x: 6, y: 10 },
    ] as Cell[],
    dir: "right" as Dir4,
    dirQueue: [] as Dir4[],
    food: { x: 13, y: 10 } as Cell,
    bonus: null as BonusFood | null,
    eatenCount: 0,
    score: 0,
    lastStepAt: 0,
    shake: 0,
    particles: [] as Particle[],
    popups: [] as Popup[],
  });

  const enqueueDir = useCallback((next: Dir4) => {
    const s = stateRef.current;
    if (!s.running) return;
    const lastPlanned = s.dirQueue.length > 0 ? s.dirQueue[s.dirQueue.length - 1] : s.dir;
    if (next === lastPlanned || next === OPPOSITE[lastPlanned]) return;
    if (s.dirQueue.length < 2) {
      s.dirQueue.push(next);
      setActiveDir(next);
    }
  }, []);

  const startGame = useCallback(() => {
    const initialSnake: Cell[] = [
      { x: 9, y: 10 },
      { x: 8, y: 10 },
      { x: 7, y: 10 },
      { x: 6, y: 10 },
    ];
    const s = stateRef.current;
    s.running = true;
    s.snake = initialSnake;
    s.dir = "right";
    s.dirQueue = [];
    s.food = randomFreeCell(initialSnake);
    s.bonus = null;
    s.eatenCount = 0;
    s.score = 0;
    s.lastStepAt = performance.now();
    s.shake = 0;
    s.particles = [];
    s.popups = [];

    setScore(0);
    setLength(4);
    setActiveDir("right");
    lb.resetRoundUI();
    setGameState("playing");
    playArcadeTone(soundRef.current, 520, 0.12, "triangle", 0.08, 760);
    vibrateDevice(20);
  }, [lb]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!stateRef.current.running) return;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        enqueueDir("up");
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        enqueueDir("down");
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        enqueueDir("left");
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        enqueueDir("right");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enqueueDir]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const spawnBurst = (px: number, py: number, color: string, count = 12) => {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 1.6 + Math.random() * 3.4;
        stateRef.current.particles.push({
          x: px,
          y: py,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 1,
          color,
          size: 2.5 + Math.random() * 2.5,
        });
      }
    };

    let raf = 0;

    const loop = (now: number) => {
      const s = stateRef.current;

      // Step simulation
      if (s.running) {
        const stepMs = Math.max(76, 138 - s.eatenCount * 2.4);
        if (s.bonus && now > s.bonus.expiresAt) {
          s.bonus = null;
        }

        if (now - s.lastStepAt >= stepMs) {
          s.lastStepAt = now;
          if (s.dirQueue.length > 0) {
            s.dir = s.dirQueue.shift()!;
          }

          const head = s.snake[0];
          const dv = DIR_VEC[s.dir];
          const nx = head.x + dv.dx;
          const ny = head.y + dv.dy;

          const hitWall = nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS;
          // Tail moves away unless eating, so check against body excluding tail
          const willEatFood = nx === s.food.x && ny === s.food.y;
          const bodyToCheck = willEatFood ? s.snake : s.snake.slice(0, -1);
          const hitSelf = bodyToCheck.some((seg) => seg.x === nx && seg.y === ny);

          if (hitWall || hitSelf) {
            s.running = false;
            s.shake = 14;
            const hx = OFFSET_X + head.x * TILE + TILE / 2;
            const hy = OFFSET_Y + head.y * TILE + TILE / 2;
            spawnBurst(hx, hy, "#ff5c39", 24);
            playArcadeNotes(soundRef.current, [
              { freq: 260, delay: 0, dur: 0.12, type: "sawtooth", vol: 0.08 },
              { freq: 140, delay: 0.11, dur: 0.24, type: "sawtooth", vol: 0.08 },
            ]);
            vibrateDevice(90);
            setGameState("gameover");
            handleGameEndRef.current(s.score);
          } else {
            s.snake.unshift({ x: nx, y: ny });

            if (willEatFood) {
              s.eatenCount++;
              s.score += 10;
              setScore(s.score);
              setLength(s.snake.length);
              const fx = OFFSET_X + nx * TILE + TILE / 2;
              const fy = OFFSET_Y + ny * TILE + TILE / 2;
              spawnBurst(fx, fy, "#c4ff00", 14);
              s.popups.push({ x: fx, y: fy - 10, text: "+10", color: "#0f172a", life: 0.9 });
              playArcadeTone(soundRef.current, 640, 0.09, "triangle", 0.075, 920);
              vibrateDevice(14);
              s.food = randomFreeCell(s.snake, s.bonus);

              // Every 4 mates, spawn a temporary bonus bolt
              if (s.eatenCount % 4 === 0 && !s.bonus) {
                const bc = randomFreeCell(s.snake, s.food);
                s.bonus = { x: bc.x, y: bc.y, expiresAt: now + 6500 };
              }
            } else {
              s.snake.pop();
            }

            if (s.bonus && nx === s.bonus.x && ny === s.bonus.y) {
              s.score += 40;
              setScore(s.score);
              const bx = OFFSET_X + nx * TILE + TILE / 2;
              const by = OFFSET_Y + ny * TILE + TILE / 2;
              spawnBurst(bx, by, "#00c2ff", 20);
              s.popups.push({ x: bx, y: by - 12, text: "⚡ +40!", color: "#0284c7", life: 1.15 });
              playArcadeNotes(soundRef.current, [
                { freq: 740, delay: 0, dur: 0.08, type: "sine", vol: 0.08 },
                { freq: 1110, delay: 0.07, dur: 0.14, type: "triangle", vol: 0.08 },
              ]);
              vibrateDevice(28);
              s.bonus = null;
            }
          }
        }
      }

      // ===== RENDER =====
      ctx.save();
      if (s.shake > 0.5) {
        ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
        s.shake *= 0.84;
      }

      // Fresh lime/emerald arena backdrop
      ctx.fillStyle = "#dcfce7";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Arena border box
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(OFFSET_X - 4, OFFSET_Y - 4, COLS * TILE + 8, ROWS * TILE + 8, 12);
      ctx.fill();

      // Checkered grass board
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#f0fdf4" : "#dcfce7";
          ctx.fillRect(OFFSET_X + c * TILE, OFFSET_Y + r * TILE, TILE, TILE);
        }
      }

      // Draw regular food (Mate)
      const foodX = OFFSET_X + s.food.x * TILE + TILE / 2;
      const foodY = OFFSET_Y + s.food.y * TILE + TILE / 2;
      const pulse = 1 + Math.sin(now * 0.009) * 0.12;
      ctx.fillStyle = "rgba(132, 204, 22, 0.3)";
      ctx.beginPath();
      ctx.arc(foodX, foodY, 9 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "17px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🧉", foodX, foodY + 1);

      // Draw bonus food (Electric Bolt with countdown ring)
      if (s.bonus) {
        const bx = OFFSET_X + s.bonus.x * TILE + TILE / 2;
        const by = OFFSET_Y + s.bonus.y * TILE + TILE / 2;
        const pct = Math.max(0, (s.bonus.expiresAt - now) / 6500);
        ctx.fillStyle = "rgba(0, 194, 255, 0.25)";
        ctx.beginPath();
        ctx.arc(bx, by, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bx, by, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();
        ctx.font = "16px sans-serif";
        ctx.fillText("⚡", bx, by + 1);
      }

      // Draw Snake (tail to head)
      for (let i = s.snake.length - 1; i >= 0; i--) {
        const seg = s.snake[i];
        const sx = OFFSET_X + seg.x * TILE;
        const sy = OFFSET_Y + seg.y * TILE;
        const isHead = i === 0;
        const t = i / Math.max(1, s.snake.length - 1);

        if (isHead) {
          ctx.fillStyle = "#c4ff00";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(sx + 1, sy + 1, TILE - 2, TILE - 2, 7);
          ctx.fill();
          ctx.stroke();

          // Cute directional eyes
          const dv = DIR_VEC[s.dir];
          const cx = sx + TILE / 2 + dv.dx * 3;
          const cy = sy + TILE / 2 + dv.dy * 3;
          const perpX = -dv.dy * 4;
          const perpY = dv.dx * 4;

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(cx + perpX, cy + perpY, 3, 0, Math.PI * 2);
          ctx.arc(cx - perpX, cy - perpY, 3, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#0f172a";
          ctx.beginPath();
          ctx.arc(cx + perpX + dv.dx * 1, cy + perpY + dv.dy * 1, 1.5, 0, Math.PI * 2);
          ctx.arc(cx - perpX + dv.dx * 1, cy - perpY + dv.dy * 1, 1.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Interpolate from lime to cyan along body
          ctx.fillStyle = t < 0.5 ? "#84cc16" : "#00c2ff";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1.6;
          const pad = 2 + t * 1.4;
          ctx.beginPath();
          ctx.roundRect(sx + pad, sy + pad, TILE - pad * 2, TILE - pad * 2, 6);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Particles
      const aliveP: Particle[] = [];
      for (const p of s.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.045;
        if (p.life > 0) {
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          aliveP.push(p);
        }
      }
      ctx.globalAlpha = 1;
      s.particles = aliveP;

      // Popups
      const alivePop: Popup[] = [];
      ctx.font = "800 14px sans-serif";
      ctx.textAlign = "center";
      for (const pop of s.popups) {
        pop.y -= 0.7;
        pop.life -= 0.025;
        if (pop.life > 0) {
          ctx.globalAlpha = Math.min(1, pop.life);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, pop.x, pop.y);
          alivePop.push(pop);
        }
      }
      ctx.globalAlpha = 1;
      s.popups = alivePop;

      // Bottom hint text
      ctx.fillStyle = "#475569";
      ctx.font = "700 10px monospace";
      ctx.textAlign = "center";
      ctx.fillText("DESLIZÁ EN LA PANTALLA O USÁ EL PAD · NO TOQUES BORDES", CANVAS_W / 2, CANVAS_H - 14);

      ctx.restore();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!stateRef.current.running) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!stateRef.current.running || !swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    if (Math.hypot(dx, dy) > 18) {
      if (Math.abs(dx) > Math.abs(dy)) {
        enqueueDir(dx > 0 ? "right" : "left");
      } else {
        enqueueDir(dy > 0 ? "down" : "up");
      }
      swipeStartRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  const onPointerUp = () => {
    swipeStartRef.current = null;
  };

  return (
    <div>
      <div className={`game-shell ${fullscreen ? "fullscreen" : ""}`}>
        <ArcadeToolbar
          gameId="snake"
          soundOn={soundOn}
          onToggleSound={onToggleSound}
          fullscreen={fullscreen}
          onToggleFullscreen={() => setFullscreen((v) => !v)}
        />

        <div
          className="game-stage-wrap"
          style={{ background: "#dcfce7" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="game-canvas" />

          <div className="game-hud-top">
            <div className="hud-pill">🐍 {score}</div>
            <div className="hud-pill" style={{ background: "var(--cyan)" }}>
              Largo {length}
            </div>
            <div className="hud-pill" style={{ background: "var(--volt)" }}>
              🏆 {lb.bestScore}
            </div>
          </div>

          {gameState === "idle" && (
            <div className="game-overlay">
              <div style={{ fontSize: "2.6rem" }}>🐍🧉⚡</div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 800 }}>
                VIBORITA MATE
              </h3>
              <p style={{ color: "var(--ink-soft)", fontSize: "0.9rem", maxWidth: 280 }}>
                El clásico retro: juntá <strong>mates 🧉</strong> para crecer y agarrá los{" "}
                <strong>rayos ⚡</strong> bonus antes que desaparezcan. ¡Sin chocar bordes ni tu cola!
              </p>
              <button type="button" className="btn-primary" onClick={startGame}>
                <Zap size={18} /> ARRANCAR VIBORITA
              </button>
            </div>
          )}

          {gameState === "gameover" && (
            <ArcadeGameOverOverlay
              gameId="snake"
              score={score}
              headlineEmoji="🐍"
              playerName={playerName}
              pendingScore={lb.pendingScore}
              lastSavedPos={lb.lastSavedPos}
              nameInput={lb.nameInput}
              onNameInputChange={lb.setNameInput}
              onSubmitName={lb.handleNameSubmit}
              onSkipName={() => lb.setPendingScore(null)}
              onRestart={startGame}
            />
          )}
        </div>

        <ArcadeDPad onDir={enqueueDir} activeDir={activeDir} />

        {!fullscreen && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 8,
              marginTop: 10,
              fontSize: "0.8rem",
              fontWeight: 700,
            }}
          >
            <span className="hud-pill">🧉 +10 pts</span>
            <span className="hud-pill">⚡ Bonus +40 pts</span>
            <span className="hud-pill">👆 Deslizá o Pad</span>
          </div>
        )}
      </div>

      {!fullscreen && (
        <ArcadeRankingCard
          gameId="snake"
          ranking={lb.ranking}
          playerName={playerName}
          onChangePlayer={lb.handleChangePlayer}
          isOnline={lb.isOnline}
        />
      )}
    </div>
  );
}
