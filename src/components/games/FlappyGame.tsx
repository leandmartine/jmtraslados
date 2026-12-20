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
import { drawFlyingNammi } from "./nammiCanvasArt";

const CANVAS_W = 400;
const CANVAS_H = 500;
const GROUND_Y = 440;
const BIRD_X = 112;
const BIRD_R = 14;
const PIPE_W = 60;

interface Pipe {
  x: number;
  gapY: number;
  gapH: number;
  passed: boolean;
  hasBolt: boolean;
  boltTaken: boolean;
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

export default function FlappyGame({
  soundOn,
  onToggleSound,
  playerName,
  onPlayerNameChange,
  onBestScoreChange,
}: ArcadeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<"idle" | "playing" | "gameover">("idle");
  const [score, setScore] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const lb = useArcadeLeaderboard("flappy", playerName, onPlayerNameChange, onBestScoreChange);
  const soundRef = useRef(soundOn);
  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  const handleGameEndRef = useRef(lb.handleGameEnd);
  useEffect(() => {
    handleGameEndRef.current = lb.handleGameEnd;
  }, [lb.handleGameEnd]);

  const stateRef = useRef({
    running: false,
    birdY: 220,
    birdVy: 0,
    wingPhase: 0,
    score: 0,
    groundOffset: 0,
    cloudOffset: 0,
    pipes: [] as Pipe[],
    particles: [] as Particle[],
    popups: [] as Popup[],
    flashAlpha: 0,
    shake: 0,
  });

  const spawnBurst = (x: number, y: number, color: string, count = 10) => {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 1.5 + Math.random() * 3.5;
      stateRef.current.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        color,
        size: 2.5 + Math.random() * 3,
      });
    }
  };

  const flap = useCallback(() => {
    const s = stateRef.current;
    if (!s.running) return;
    s.birdVy = -7.3;
    s.wingPhase = 1;
    // Little electric wing puff
    for (let i = 0; i < 4; i++) {
      s.particles.push({
        x: BIRD_X - 14,
        y: s.birdY + 4,
        vx: -1.8 - Math.random() * 1.5,
        vy: (Math.random() - 0.5) * 2.2,
        life: 0.75,
        color: i % 2 === 0 ? "#c4ff00" : "#ffffff",
        size: 2.8 + Math.random() * 2,
      });
    }
    playArcadeTone(soundRef.current, 420, 0.08, "triangle", 0.075, 680);
    vibrateDevice(10);
  }, []);

  const startGame = useCallback(() => {
    const s = stateRef.current;
    s.running = true;
    s.birdY = 215;
    s.birdVy = -6.8;
    s.wingPhase = 1;
    s.score = 0;
    s.pipes = [];
    s.particles = [];
    s.popups = [];
    s.flashAlpha = 0.22;
    s.shake = 0;

    setScore(0);
    lb.resetRoundUI();
    setGameState("playing");
    playArcadeTone(soundRef.current, 500, 0.12, "triangle", 0.08, 760);
    vibrateDevice(20);
  }, [lb]);

  // Keyboard controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        if (stateRef.current.running) {
          e.preventDefault();
          flap();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flap]);

  // Main Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const triggerCrash = () => {
      const s = stateRef.current;
      s.running = false;
      s.shake = 14;
      s.flashAlpha = 0.45;
      spawnBurst(BIRD_X, s.birdY, "#ff5c39", 24);
      playArcadeNotes(soundRef.current, [
        { freq: 240, delay: 0, dur: 0.14, type: "sawtooth", vol: 0.09 },
        { freq: 130, delay: 0.12, dur: 0.24, type: "sawtooth", vol: 0.09 },
      ]);
      vibrateDevice(95);
      setGameState("gameover");
      handleGameEndRef.current(s.score);
    };

    let raf = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt60 = Math.min(2.2, ((now - lastTime) / 1000) * 60);
      lastTime = now;
      const s = stateRef.current;

      const speed = Math.min(3.8, 2.55 + s.score * 0.025);

      if (s.running) {
        s.groundOffset = (s.groundOffset + speed * dt60) % 48;
        s.cloudOffset = (s.cloudOffset + 0.45 * dt60) % (CANVAS_W + 120);
        s.birdVy = Math.min(10.5, s.birdVy + 0.4 * dt60);
        s.birdY += s.birdVy * dt60;
        s.wingPhase = Math.max(0, s.wingPhase - 0.08 * dt60);

        // Spawn pipes at consistent spacing
        const lastPipe = s.pipes[s.pipes.length - 1];
        const spacing = Math.max(188, 224 - s.score * 0.6);
        if (!lastPipe || lastPipe.x < CANVAS_W - spacing) {
          const gapH = Math.max(122, 150 - s.score * 0.65);
          const minCenter = 88 + gapH / 2;
          const maxCenter = GROUND_Y - 76 - gapH / 2;
          const gapY = minCenter + Math.random() * (maxCenter - minCenter);
          s.pipes.push({
            x: CANVAS_W + 30,
            gapY,
            gapH,
            passed: false,
            hasBolt: Math.random() < 0.35,
            boltTaken: false,
          });
        }

        // Update pipes & collisions
        const nextPipes: Pipe[] = [];
        for (const p of s.pipes) {
          p.x -= speed * dt60;

          const topBottom = p.gapY - p.gapH / 2;
          const botTop = p.gapY + p.gapH / 2;

          // Score when passing pipe center
          if (!p.passed && p.x + PIPE_W / 2 < BIRD_X) {
            p.passed = true;
            s.score += 1;
            setScore(s.score);
            s.popups.push({ x: BIRD_X + 12, y: s.birdY - 22, text: "+1", color: "#0f172a", life: 0.9 });
            playArcadeTone(soundRef.current, 780, 0.09, "sine", 0.065, 1040);
          }

          // Bonus electric bolt inside gap
          if (p.hasBolt && !p.boltTaken) {
            const bx = p.x + PIPE_W / 2;
            const by = p.gapY;
            if (Math.hypot(bx - BIRD_X, by - s.birdY) < 26) {
              p.boltTaken = true;
              s.score += 2;
              setScore(s.score);
              spawnBurst(bx, by, "#c4ff00", 14);
              s.popups.push({ x: bx, y: by - 14, text: "⚡ +2", color: "#0284c7", life: 1.1 });
              playArcadeNotes(soundRef.current, [
                { freq: 880, delay: 0, dur: 0.08, type: "triangle", vol: 0.075 },
                { freq: 1175, delay: 0.07, dur: 0.11, type: "triangle", vol: 0.075 },
              ]);
              vibrateDevice(18);
            }
          }

          // Pipe hitbox check (slightly forgiving)
          const hitX = BIRD_X + BIRD_R - 2 > p.x && BIRD_X - BIRD_R + 2 < p.x + PIPE_W;
          if (hitX && (s.birdY - BIRD_R + 2 < topBottom || s.birdY + BIRD_R - 2 > botTop)) {
            triggerCrash();
          }

          if (p.x + PIPE_W > -20) {
            nextPipes.push(p);
          }
        }
        s.pipes = nextPipes;

        // Ceiling / Ground check
        if (s.birdY - BIRD_R < 4) {
          s.birdY = BIRD_R + 4;
          s.birdVy = 0;
        }
        if (s.birdY + BIRD_R >= GROUND_Y) {
          s.birdY = GROUND_Y - BIRD_R;
          triggerCrash();
        }
      } else if (gameState === "idle") {
        s.cloudOffset = (s.cloudOffset + 0.35 * dt60) % (CANVAS_W + 120);
        s.groundOffset = (s.groundOffset + 1.4 * dt60) % 48;
        s.birdY = 215 + Math.sin(now * 0.005) * 11;
      }

      // ===== RENDER =====
      ctx.save();
      if (s.shake > 0.5) {
        ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
        s.shake *= 0.84;
      }

      // Sunny Rambla Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      skyGrad.addColorStop(0, "#38bdf8");
      skyGrad.addColorStop(0.65, "#bae6fd");
      skyGrad.addColorStop(1, "#fef9c3");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, GROUND_Y);

      // Sun
      ctx.fillStyle = "rgba(255, 214, 10, 0.35)";
      ctx.beginPath();
      ctx.arc(335, 86, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(335, 86, 26, 0, Math.PI * 2);
      ctx.fill();

      // Parallax clouds
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 140 - s.cloudOffset + CANVAS_W + 120) % (CANVAS_W + 120)) - 60;
        const cy = 78 + (i % 2) * 44;
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.arc(cx + 18, cy - 6, 22, 0, Math.PI * 2);
        ctx.arc(cx + 38, cy, 17, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant Río de la Plata water band
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(0, GROUND_Y - 34, CANVAS_W, 34);
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      for (let x = -48; x < CANVAS_W + 48; x += 48) {
        const wx = x - (s.groundOffset % 48);
        ctx.fillRect(wx, GROUND_Y - 24, 22, 3);
        ctx.fillRect(wx + 16, GROUND_Y - 12, 18, 3);
      }

      // Draw Pipes (EV Neon Pillars)
      for (const p of s.pipes) {
        const topH = p.gapY - p.gapH / 2;
        const botY = p.gapY + p.gapH / 2;
        const botH = GROUND_Y - botY;

        const drawPipe = (x: number, y: number, w: number, h: number, capAtBottom: boolean) => {
          if (h <= 0) return;
          ctx.fillStyle = "#84cc16";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 3;
          ctx.fillRect(x, y, w, h);
          ctx.strokeRect(x, y, w, h);

          // Gloss stripe
          ctx.fillStyle = "#c4ff00";
          ctx.fillRect(x + 7, y + 2, 10, Math.max(0, h - 4));

          // Cap
          const capH = 22;
          const capY = capAtBottom ? y + h - capH : y;
          ctx.fillStyle = "#c4ff00";
          ctx.beginPath();
          ctx.roundRect(x - 5, capY, w + 10, capH, 6);
          ctx.fill();
          ctx.stroke();
        };

        drawPipe(p.x, -4, PIPE_W, topH + 4, true);
        drawPipe(p.x, botY, PIPE_W, botH + 4, false);

        // Bonus bolt in gap
        if (p.hasBolt && !p.boltTaken) {
          const bx = p.x + PIPE_W / 2;
          const by = p.gapY + Math.sin(now * 0.009) * 5;
          ctx.fillStyle = "rgba(196, 255, 0, 0.45)";
          ctx.beginPath();
          ctx.arc(bx, by, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "22px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("⚡", bx, by);
        }
      }

      // Scrolling Rambla Ground
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, GROUND_Y, CANVAS_W, 4);

      // Diagonal asphalt/hazard stripes
      ctx.fillStyle = "#f59e0b";
      for (let x = -48; x < CANVAS_W + 48; x += 48) {
        const gx = x - s.groundOffset;
        ctx.beginPath();
        ctx.moveTo(gx, GROUND_Y + 4);
        ctx.lineTo(gx + 22, GROUND_Y + 4);
        ctx.lineTo(gx + 10, GROUND_Y + 20);
        ctx.lineTo(gx - 12, GROUND_Y + 20);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#334155";
      ctx.fillRect(0, GROUND_Y + 20, CANVAS_W, CANVAS_H - GROUND_Y - 20);

      // Draw Flying Dongfeng Nammi 330 EU
      const tilt = s.running ? Math.max(-0.42, Math.min(0.95, s.birdVy * 0.085)) : Math.sin(now * 0.005) * 0.08;
      const wheelAngle = (now * 0.014) % (Math.PI * 2);
      const idleWing = !s.running && gameState === "idle" ? (Math.sin(now * 0.012) > 0 ? 0.6 : 0.1) : s.wingPhase;
      drawFlyingNammi(ctx, BIRD_X, s.birdY, tilt, idleWing, wheelAngle);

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
      ctx.font = "800 15px sans-serif";
      ctx.textAlign = "center";
      for (const pop of s.popups) {
        pop.y -= 0.9;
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

      // Screen flash
      if (s.flashAlpha > 0.01) {
        ctx.fillStyle = `rgba(255, 255, 255, ${s.flashAlpha})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        s.flashAlpha *= 0.85;
      }

      ctx.restore();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [gameState]);

  return (
    <div>
      <div className={`game-shell ${fullscreen ? "fullscreen" : ""}`}>
        <ArcadeToolbar
          gameId="flappy"
          soundOn={soundOn}
          onToggleSound={onToggleSound}
          fullscreen={fullscreen}
          onToggleFullscreen={() => setFullscreen((v) => !v)}
        />

        <div
          className="game-stage-wrap"
          style={{ background: "#38bdf8", cursor: gameState === "playing" ? "pointer" : "default" }}
          onPointerDown={(e) => {
            if (gameState === "playing") {
              e.preventDefault();
              flap();
            }
          }}
        >
          <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="game-canvas" />

          <div className="game-hud-top">
            <div className="hud-pill">🐦 {score}</div>
            <div className="hud-pill" style={{ background: "var(--volt)" }}>
              🏆 {lb.bestScore}
            </div>
          </div>

          {gameState === "playing" && (
            <div
              style={{
                position: "absolute",
                bottom: 10,
                left: "50%",
                transform: "translateX(-50%)",
                pointerEvents: "none",
                zIndex: 5,
              }}
            >
              <span className="split-hint-pill">👆 TOCÁ EN CUALQUIER LADO PARA VOLAR</span>
            </div>
          )}

          {gameState === "idle" && (
            <div className="game-overlay">
              <div className="nammi-badge-float" aria-hidden="true">
                <svg width="96" height="54" viewBox="0 0 96 54" fill="none">
                  <path
                    d="M36 22 Q20 4 8 15 Q20 26 36 27 Z"
                    fill="#c4ff00"
                    stroke="#0f172a"
                    strokeWidth="2.6"
                  />
                  <path
                    d="M16 36 C16 24, 28 11, 46 11 L64 11 C75 11, 83 20, 84 30 L86 36 C86 40, 83 41, 79 41 L20 41 C17 41, 16 39, 16 36 Z"
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth="3"
                  />
                  <path
                    d="M31 25 C34 17, 43 15, 58 15 L67 15 C72 15, 76 19, 78 25 Z"
                    fill="#0f172a"
                  />
                  <line x1="34" y1="35" x2="66" y2="35" stroke="#d89b82" strokeWidth="3.2" strokeLinecap="round" />
                  <line x1="79" y1="29" x2="86" y2="29" stroke="#00c2ff" strokeWidth="3.6" strokeLinecap="round" />
                  <circle cx="31" cy="41" r="7.5" fill="#0f172a" stroke="#ffffff" strokeWidth="2.2" />
                  <circle cx="70" cy="41" r="7.5" fill="#0f172a" stroke="#ffffff" strokeWidth="2.2" />
                </svg>
              </div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 800 }}>
                FLAPPY NAMMI ⚡
              </h3>
              <p style={{ color: "var(--ink-soft)", fontSize: "0.9rem", maxWidth: 280 }}>
                <strong>1 solo toque:</strong> hacé volar al <strong>Dongfeng Nammi</strong> entre
                las columnas eléctricas de la Rambla. ¡Agarrá ⚡ para +2 bonus!
              </p>
              <button type="button" className="btn-primary" onClick={startGame}>
                <Zap size={18} /> DESPEGAR YA
              </button>
            </div>
          )}

          {gameState === "gameover" && (
            <ArcadeGameOverOverlay
              gameId="flappy"
              score={score}
              headlineEmoji="🐦"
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
            <span className="hud-pill">👆 1 Toque = Volar</span>
            <span className="hud-pill">🟢 Tubo +1 pt</span>
            <span className="hud-pill">⚡ Rayo +2 pts</span>
          </div>
        )}
      </div>

      {!fullscreen && (
        <ArcadeRankingCard
          gameId="flappy"
          ranking={lb.ranking}
          playerName={playerName}
          onChangePlayer={lb.handleChangePlayer}
          isOnline={lb.isOnline}
        />
      )}
    </div>
  );
}
