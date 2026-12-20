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
  ArcadeGameOverOverlay,
  ArcadeRankingCard,
  ArcadeToolbar,
  useArcadeLeaderboard,
} from "./ArcadeSharedUI";

const CANVAS_W = 400;
const CANVAS_H = 500;
const PADDLE_Y = 448;
const PADDLE_H = 14;
const BASE_PADDLE_W = 92;
const BALL_R = 8;

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  color: string;
  pts: number;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  stuck: boolean;
}

type PowerKind = "wide" | "multi" | "fire";

interface PowerDrop {
  x: number;
  y: number;
  kind: PowerKind;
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

const ROW_COLORS = ["#ff5c39", "#ffb800", "#c4ff00", "#00c2ff", "#a78bfa", "#34d399"];

function buildBricks(level: number): Brick[] {
  const cols = 7;
  const rows = Math.min(7, 5 + Math.floor((level - 1) / 2));
  const padX = 16;
  const gap = 6;
  const bw = (CANVAS_W - padX * 2 - gap * (cols - 1)) / cols;
  const bh = 22;
  const startY = 66;
  const bricks: Brick[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Fun patterns for higher levels
      if (level % 3 === 2 && (r + c) % 2 === 1 && r > 1) continue;
      if (level % 3 === 0 && (c === 3 && r > 0 && r < rows - 1)) continue;

      const tough = level >= 2 && (r === 0 || (level >= 3 && r === 1 && c % 2 === 0));
      bricks.push({
        x: padX + c * (bw + gap),
        y: startY + r * (bh + gap),
        w: bw,
        h: bh,
        hp: tough ? 2 : 1,
        maxHp: tough ? 2 : 1,
        color: ROW_COLORS[r % ROW_COLORS.length],
        pts: tough ? 40 : 20,
      });
    }
  }
  return bricks;
}

export default function BrickBreakerGame({
  soundOn,
  onToggleSound,
  playerName,
  onPlayerNameChange,
  onBestScoreChange,
}: ArcadeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<"idle" | "playing" | "gameover">("idle");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);

  const lb = useArcadeLeaderboard("bricks", playerName, onPlayerNameChange, onBestScoreChange);
  const soundRef = useRef(soundOn);
  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  const handleGameEndRef = useRef(lb.handleGameEnd);
  useEffect(() => {
    handleGameEndRef.current = lb.handleGameEnd;
  }, [lb.handleGameEnd]);

  const keysRef = useRef({ left: false, right: false });

  const stateRef = useRef({
    running: false,
    score: 0,
    lives: 3,
    level: 1,
    paddleX: CANVAS_W / 2,
    paddleW: BASE_PADDLE_W,
    wideUntil: 0,
    fireUntil: 0,
    bricks: buildBricks(1),
    balls: [{ x: CANVAS_W / 2, y: PADDLE_Y - BALL_R - 2, vx: 3.4, vy: -4.8, stuck: true }] as Ball[],
    drops: [] as PowerDrop[],
    particles: [] as Particle[],
    popups: [] as Popup[],
    shake: 0,
  });

  const launchStuckBalls = useCallback(() => {
    const s = stateRef.current;
    if (!s.running) return;
    let launched = false;
    for (const b of s.balls) {
      if (b.stuck) {
        b.stuck = false;
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.55;
        const spd = Math.min(7.2, 5.4 + (s.level - 1) * 0.35);
        b.vx = Math.cos(angle) * spd;
        b.vy = Math.sin(angle) * spd;
        launched = true;
      }
    }
    if (launched) {
      playArcadeTone(soundRef.current, 540, 0.09, "triangle", 0.075, 820);
      vibrateDevice(14);
    }
  }, []);

  const startGame = useCallback(() => {
    const s = stateRef.current;
    s.running = true;
    s.score = 0;
    s.lives = 3;
    s.level = 1;
    s.paddleX = CANVAS_W / 2;
    s.paddleW = BASE_PADDLE_W;
    s.wideUntil = 0;
    s.fireUntil = 0;
    s.bricks = buildBricks(1);
    s.balls = [{ x: CANVAS_W / 2, y: PADDLE_Y - BALL_R - 2, vx: 3.3, vy: -4.8, stuck: false }];
    s.drops = [];
    s.particles = [];
    s.popups = [];
    s.shake = 0;

    setScore(0);
    setLives(3);
    setLevel(1);
    lb.resetRoundUI();
    setGameState("playing");
    playArcadeTone(soundRef.current, 520, 0.12, "triangle", 0.08, 800);
    vibrateDevice(22);
  }, [lb]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysRef.current.left = true;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysRef.current.right = true;
      if (e.key === " " && stateRef.current.running) {
        e.preventDefault();
        launchStuckBalls();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysRef.current.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysRef.current.right = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [launchStuckBalls]);

  const movePaddleToClientX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const s = stateRef.current;
    const half = s.paddleW / 2;
    s.paddleX = Math.max(half + 6, Math.min(CANVAS_W - half - 6, relX));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const spawnBurst = (px: number, py: number, color: string, count = 12) => {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 1.6 + Math.random() * 3.8;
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
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt60 = Math.min(2.2, ((now - lastTime) / 1000) * 60);
      lastTime = now;
      const s = stateRef.current;

      if (s.running) {
        // Active powerups
        s.paddleW = now < s.wideUntil ? 136 : BASE_PADDLE_W;
        const isFire = now < s.fireUntil;

        // Keyboard paddle move
        const keySpd = 7.4 * dt60;
        if (keysRef.current.left) s.paddleX -= keySpd;
        if (keysRef.current.right) s.paddleX += keySpd;
        const half = s.paddleW / 2;
        s.paddleX = Math.max(half + 6, Math.min(CANVAS_W - half - 6, s.paddleX));

        // Update balls
        const aliveBalls: Ball[] = [];
        for (const b of s.balls) {
          if (b.stuck) {
            b.x = s.paddleX;
            b.y = PADDLE_Y - BALL_R - 2;
            aliveBalls.push(b);
            continue;
          }

          b.x += b.vx * dt60;
          b.y += b.vy * dt60;

          // Wall bounces
          if (b.x - BALL_R < 6) {
            b.x = 6 + BALL_R;
            b.vx = Math.abs(b.vx);
            playArcadeTone(soundRef.current, 320, 0.04, "sine", 0.045);
          } else if (b.x + BALL_R > CANVAS_W - 6) {
            b.x = CANVAS_W - 6 - BALL_R;
            b.vx = -Math.abs(b.vx);
            playArcadeTone(soundRef.current, 320, 0.04, "sine", 0.045);
          }

          if (b.y - BALL_R < 46) {
            b.y = 46 + BALL_R;
            b.vy = Math.abs(b.vy);
            playArcadeTone(soundRef.current, 360, 0.04, "sine", 0.045);
          }

          // Paddle collision
          if (
            b.vy > 0 &&
            b.y + BALL_R >= PADDLE_Y &&
            b.y - BALL_R <= PADDLE_Y + PADDLE_H &&
            b.x >= s.paddleX - half - 4 &&
            b.x <= s.paddleX + half + 4
          ) {
            const hitRatio = Math.max(-1, Math.min(1, (b.x - s.paddleX) / half));
            const speed = Math.min(8.2, Math.hypot(b.vx, b.vy) * 1.015);
            const bounceAngle = -Math.PI / 2 + hitRatio * 1.08;
            b.vx = Math.cos(bounceAngle) * speed;
            b.vy = Math.sin(bounceAngle) * speed;
            if (Math.abs(b.vy) < 2.2) b.vy = -2.4;
            b.y = PADDLE_Y - BALL_R - 1;
            spawnBurst(b.x, PADDLE_Y, "#c4ff00", 6);
            playArcadeTone(soundRef.current, 460 + hitRatio * 70, 0.07, "triangle", 0.07);
            vibrateDevice(10);
          }

          // Brick collisions
          for (let i = s.bricks.length - 1; i >= 0; i--) {
            const br = s.bricks[i];
            if (
              b.x + BALL_R > br.x &&
              b.x - BALL_R < br.x + br.w &&
              b.y + BALL_R > br.y &&
              b.y - BALL_R < br.y + br.h
            ) {
              if (!isFire) {
                const overlapLeft = b.x + BALL_R - br.x;
                const overlapRight = br.x + br.w - (b.x - BALL_R);
                const overlapTop = b.y + BALL_R - br.y;
                const overlapBottom = br.y + br.h - (b.y - BALL_R);
                const minOverlapX = Math.min(overlapLeft, overlapRight);
                const minOverlapY = Math.min(overlapTop, overlapBottom);
                if (minOverlapX < minOverlapY) {
                  b.vx = -b.vx;
                } else {
                  b.vy = -b.vy;
                }
              }

              br.hp -= isFire ? 2 : 1;
              if (br.hp <= 0) {
                s.bricks.splice(i, 1);
                s.score += br.pts;
                setScore(s.score);
                spawnBurst(br.x + br.w / 2, br.y + br.h / 2, br.color, 12);
                playArcadeTone(soundRef.current, 620 + Math.random() * 220, 0.06, "triangle", 0.065);

                // Drop powerup chance
                if (Math.random() < 0.22 && s.drops.length < 3) {
                  const roll = Math.random();
                  const kind: PowerKind = roll < 0.38 ? "wide" : roll < 0.72 ? "multi" : "fire";
                  s.drops.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, kind });
                }
              } else {
                spawnBurst(b.x, b.y, "#ffffff", 6);
                playArcadeTone(soundRef.current, 290, 0.05, "square", 0.05);
              }
              break;
            }
          }

          if (b.y - BALL_R <= CANVAS_H + 14) {
            aliveBalls.push(b);
          }
        }
        s.balls = aliveBalls;

        // Lost all balls
        if (s.balls.length === 0) {
          s.lives--;
          setLives(s.lives);
          s.shake = 12;
          playArcadeNotes(soundRef.current, [
            { freq: 260, delay: 0, dur: 0.12, type: "sawtooth", vol: 0.08 },
            { freq: 145, delay: 0.11, dur: 0.22, type: "sawtooth", vol: 0.08 },
          ]);
          vibrateDevice(80);

          if (s.lives <= 0) {
            s.running = false;
            setGameState("gameover");
            handleGameEndRef.current(s.score);
          } else {
            s.balls = [{ x: s.paddleX, y: PADDLE_Y - BALL_R - 2, vx: 3.4, vy: -5, stuck: true }];
          }
        }

        // Update falling power-ups
        const nextDrops: PowerDrop[] = [];
        for (const d of s.drops) {
          d.y += 2.7 * dt60;
          const caught =
            d.y + 12 >= PADDLE_Y &&
            d.y - 12 <= PADDLE_Y + PADDLE_H &&
            Math.abs(d.x - s.paddleX) <= half + 14;

          if (caught) {
            s.score += 30;
            setScore(s.score);
            if (d.kind === "wide") {
              s.wideUntil = now + 10000;
              s.popups.push({ x: s.paddleX, y: PADDLE_Y - 18, text: "↔️ BARRA ANCHA", color: "#c4ff00", life: 1.2 });
            } else if (d.kind === "fire") {
              s.fireUntil = now + 6500;
              s.popups.push({ x: s.paddleX, y: PADDLE_Y - 18, text: "🔥 BOLA FUEGO", color: "#ff5c39", life: 1.2 });
            } else {
              // Spawn 2 extra balls from the first existing ball
              const refBall = s.balls[0] || { x: s.paddleX, y: PADDLE_Y - 16, vx: 3.5, vy: -4.8, stuck: false };
              if (s.balls.length < 5) {
                s.balls.push(
                  { x: refBall.x, y: refBall.y, vx: -Math.abs(refBall.vx) - 0.7, vy: -Math.abs(refBall.vy), stuck: false },
                  { x: refBall.x, y: refBall.y, vx: Math.abs(refBall.vx) + 0.7, vy: -Math.abs(refBall.vy), stuck: false }
                );
              }
              s.popups.push({ x: s.paddleX, y: PADDLE_Y - 18, text: "⚡ MULTI-BOLA!", color: "#00c2ff", life: 1.2 });
            }
            spawnBurst(d.x, PADDLE_Y, "#00c2ff", 14);
            playArcadeNotes(soundRef.current, [
              { freq: 660, delay: 0, dur: 0.07, type: "sine", vol: 0.08 },
              { freq: 990, delay: 0.07, dur: 0.12, type: "triangle", vol: 0.08 },
            ]);
            vibrateDevice(22);
          } else if (d.y < CANVAS_H + 20) {
            nextDrops.push(d);
          }
        }
        s.drops = nextDrops;

        // Level Clear!
        if (s.bricks.length === 0) {
          s.level++;
          s.score += 200;
          setLevel(s.level);
          setScore(s.score);
          s.bricks = buildBricks(s.level);
          s.drops = [];
          s.balls = [{ x: s.paddleX, y: PADDLE_Y - BALL_R - 2, vx: 3.8, vy: -5.4, stuck: true }];
          s.popups.push({
            x: CANVAS_W / 2,
            y: CANVAS_H / 2,
            text: `NIVEL ${s.level}! +200`,
            color: "#c4ff00",
            life: 1.5,
          });
          playArcadeNotes(soundRef.current, [
            { freq: 523, delay: 0, dur: 0.09, type: "triangle" },
            { freq: 659, delay: 0.09, dur: 0.09, type: "triangle" },
            { freq: 784, delay: 0.18, dur: 0.09, type: "triangle" },
            { freq: 1046, delay: 0.27, dur: 0.2, type: "triangle" },
          ]);
          vibrateDevice([25, 35, 25]);
        }
      }

      // ===== RENDER =====
      ctx.save();
      if (s.shake > 0.5) {
        ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
        s.shake *= 0.85;
      }

      // Deep dark arcade background
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Side neon rails
      ctx.fillStyle = "#00c2ff";
      ctx.fillRect(0, 44, 5, CANVAS_H - 44);
      ctx.fillRect(CANVAS_W - 5, 44, 5, CANVAS_H - 44);
      ctx.fillRect(0, 44, CANVAS_W, 3);

      // Draw Bricks
      for (const br of s.bricks) {
        ctx.fillStyle = br.color;
        ctx.beginPath();
        ctx.roundRect(br.x, br.y, br.w, br.h, 6);
        ctx.fill();

        // Gloss top strip
        ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
        ctx.fillRect(br.x + 4, br.y + 3, br.w - 8, 4);

        // Armor outline for 2-HP bricks
        if (br.hp > 1) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else {
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      // Draw falling power-ups
      ctx.font = "18px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const d of s.drops) {
        ctx.fillStyle = d.kind === "wide" ? "#c4ff00" : d.kind === "multi" ? "#00c2ff" : "#ff5c39";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(d.x - 16, d.y - 12, 32, 24, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillText(d.kind === "wide" ? "↔️" : d.kind === "multi" ? "⚡" : "🔥", d.x, d.y + 1);
      }

      // Draw Paddle
      const half = s.paddleW / 2;
      const wideActive = now < s.wideUntil;
      ctx.fillStyle = wideActive ? "#c4ff00" : "#00c2ff";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(s.paddleX - half, PADDLE_Y, s.paddleW, PADDLE_H, 8);
      ctx.fill();
      ctx.stroke();

      // Center EV light on paddle
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(s.paddleX - 12, PADDLE_Y + 4, 24, 6);

      // Draw Balls
      const fireActive = now < s.fireUntil;
      for (const b of s.balls) {
        if (fireActive) {
          ctx.fillStyle = "rgba(255, 92, 57, 0.35)";
          ctx.beginPath();
          ctx.arc(b.x, b.y, BALL_R + 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = fireActive ? "#ff5c39" : "#ffffff";
        ctx.strokeStyle = fireActive ? "#fde047" : "#c4ff00";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Hint if ball is stuck waiting to launch
      if (s.running && s.balls.some((b) => b.stuck)) {
        ctx.fillStyle = "#c4ff00";
        ctx.font = "800 13px monospace";
        ctx.textAlign = "center";
        ctx.fillText("👆 TOCÁ PARA LANZAR LA BOLA", CANVAS_W / 2, PADDLE_Y - 26);
      }

      // Particles
      const aliveP: Particle[] = [];
      for (const p of s.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.04;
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
      ctx.font = "800 13px sans-serif";
      ctx.textAlign = "center";
      for (const pop of s.popups) {
        pop.y -= 0.85;
        pop.life -= 0.022;
        if (pop.life > 0) {
          ctx.globalAlpha = Math.min(1, pop.life);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, pop.x, pop.y);
          alivePop.push(pop);
        }
      }
      ctx.globalAlpha = 1;
      s.popups = alivePop;

      // Bottom strip
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = "700 10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`NIVEL ${s.level} · ARRASTRÁ EL DEDO PARA MOVER LA BARRA`, CANVAS_W / 2, CANVAS_H - 12);

      ctx.restore();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div>
      <div className={`game-shell ${fullscreen ? "fullscreen" : ""}`}>
        <ArcadeToolbar
          gameId="bricks"
          soundOn={soundOn}
          onToggleSound={onToggleSound}
          fullscreen={fullscreen}
          onToggleFullscreen={() => setFullscreen((v) => !v)}
        />

        <div
          className="game-stage-wrap"
          style={{ background: "#0f172a", cursor: gameState === "playing" ? "ew-resize" : "default" }}
          onPointerDown={(e) => {
            if (gameState === "playing") {
              movePaddleToClientX(e.clientX);
              launchStuckBalls();
            }
          }}
          onPointerMove={(e) => {
            if (gameState === "playing") {
              movePaddleToClientX(e.clientX);
            }
          }}
        >
          <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="game-canvas" />

          <div className="game-hud-top">
            <div className="hud-pill">🧱 {score}</div>
            <div className="hud-pill" style={{ background: "#fecdd3" }}>
              {"❤️".repeat(Math.max(0, lives)) || "💀"}
            </div>
            <div className="hud-pill" style={{ background: "var(--volt)" }}>
              🏆 {lb.bestScore}
            </div>
          </div>

          {gameState === "idle" && (
            <div className="game-overlay">
              <div style={{ fontSize: "2.6rem" }}>🧱⚡🔥</div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 800 }}>
                ROMPE BLOQUES EV
              </h3>
              <p style={{ color: "var(--ink-soft)", fontSize: "0.9rem", maxWidth: 280 }}>
                <strong>Súper cómodo a una mano:</strong> arrastrá el dedo para mover la barra,
                rompé todos los bloques y atrapá poderes <strong>⚡ Multi-Bola</strong> y{" "}
                <strong>🔥 Fuego</strong>.
              </p>
              <button type="button" className="btn-primary" onClick={startGame}>
                <Zap size={18} /> ROMPER BLOQUES
              </button>
            </div>
          )}

          {gameState === "gameover" && (
            <ArcadeGameOverOverlay
              gameId="bricks"
              score={score}
              headlineEmoji="🧱"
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

        {!fullscreen && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 8,
              marginTop: 12,
              fontSize: "0.8rem",
              fontWeight: 700,
            }}
          >
            <span className="hud-pill">↔️ Barra Ancha</span>
            <span className="hud-pill">⚡ Multi-Bola</span>
            <span className="hud-pill">🔥 Bola Fuego</span>
            <span className="hud-pill">🏁 Nivel {level}</span>
          </div>
        )}
      </div>

      {!fullscreen && (
        <ArcadeRankingCard
          gameId="bricks"
          ranking={lb.ranking}
          playerName={playerName}
          onChangePlayer={lb.handleChangePlayer}
          isOnline={lb.isOnline}
        />
      )}
    </div>
  );
}
