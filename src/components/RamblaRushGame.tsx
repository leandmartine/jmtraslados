"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, RotateCcw, Volume2, VolumeX, Zap } from "lucide-react";
import { buildWhatsAppUrl } from "@/data/siteConfig";

type ItemKind = "bolt" | "mate" | "star" | "cone" | "car";

interface RoadEntity {
  id: number;
  lane: number;
  y: number;
  kind: ItemKind;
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

const LANE_COUNT = 3;
const CANVAS_W = 400;
const CANVAS_H = 500;

export default function RamblaRushGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<"idle" | "playing" | "gameover">("idle");
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [soundOn, setSoundOn] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [flashSide, setFlashSide] = useState<"left" | "right" | null>(null);

  const stateRef = useRef({
    running: false,
    lane: 1,
    carX: CANVAS_W / 2,
    score: 0,
    speed: 4.6,
    combo: 1,
    shieldUntil: 0,
    flashAlpha: 0,
    shake: 0,
    roadOffset: 0,
    entities: [] as RoadEntity[],
    particles: [] as Particle[],
    lastSpawn: 0,
    nextId: 1,
    soundOn: true,
  });

  useEffect(() => {
    stateRef.current.soundOn = soundOn;
  }, [soundOn]);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("jm_nammi_best") || "0");
      if (saved > 0) setBestScore(saved);
    } catch {
      // ignore
    }
  }, []);

  const vibrate = (ms: number) => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(ms);
      } catch {
        // ignore
      }
    }
  };

  const playTone = useCallback((freq: number, duration: number, type: OscillatorType = "sine") => {
    if (!stateRef.current.soundOn) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // ignore
    }
  }, []);

  const moveLane = useCallback(
    (delta: number) => {
      if (!stateRef.current.running) return;
      setFlashSide(delta < 0 ? "left" : "right");
      setTimeout(() => setFlashSide(null), 130);

      const next = Math.max(0, Math.min(LANE_COUNT - 1, stateRef.current.lane + delta));
      if (next !== stateRef.current.lane) {
        stateRef.current.lane = next;
        playTone(360 + next * 90, 0.06, "triangle");
        vibrate(12);
      }
    },
    [playTone]
  );

  const startGame = useCallback(() => {
    const s = stateRef.current;
    s.running = true;
    s.lane = 1;
    s.carX = CANVAS_W / 2;
    s.score = 0;
    s.speed = 4.6;
    s.combo = 1;
    s.shieldUntil = 0;
    s.flashAlpha = 0.3;
    s.shake = 0;
    s.entities = [];
    s.particles = [];
    s.lastSpawn = performance.now();
    setScore(0);
    setCombo(1);
    setGameState("playing");
    playTone(540, 0.14, "triangle");
    vibrate(25);
  }, [playTone]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!stateRef.current.running) return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        moveLane(-1);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        moveLane(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moveLane]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const roadLeft = 58;
    const roadWidth = CANVAS_W - 116;
    const laneWidth = roadWidth / LANE_COUNT;
    const getLaneCenter = (lane: number) => roadLeft + laneWidth * lane + laneWidth / 2;
    const carY = CANVAS_H - 94;

    const spawnBurst = (x: number, y: number, color: string, count = 14) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 2 + Math.random() * 4.5;
        stateRef.current.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          life: 1,
          color,
          size: 3 + Math.random() * 3.5,
        });
      }
    };

    let raf = 0;

    const loop = (now: number) => {
      const s = stateRef.current;

      ctx.save();
      if (s.shake > 0.5) {
        ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
        s.shake *= 0.85;
      }

      // Daylight sunny Rambla: Rio de la Plata on left, sunny promenade on right
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(0, 0, roadLeft, CANVAS_H);

      ctx.fillStyle = "#fde68a";
      ctx.fillRect(roadLeft + roadWidth, 0, CANVAS_W - (roadLeft + roadWidth), CANVAS_H);

      // Road asphalt (clean slate)
      ctx.fillStyle = "#334155";
      ctx.fillRect(roadLeft, 0, roadWidth, CANVAS_H);

      // Crisp road borders
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(roadLeft, 0, 4, CANVAS_H);
      ctx.fillRect(roadLeft + roadWidth - 4, 0, 4, CANVAS_H);

      // Moving lane dashes + passing palm trees on right
      if (s.running) {
        s.roadOffset = (s.roadOffset + s.speed * 1.65) % 64;
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.lineWidth = 4;
      ctx.setLineDash([24, 40]);
      ctx.lineDashOffset = -s.roadOffset;
      for (let i = 1; i < LANE_COUNT; i++) {
        const lx = roadLeft + laneWidth * i;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, CANVAS_H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Palm trees & water waves scrolling
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let y = -32; y < CANVAS_H + 64; y += 128) {
        const py = y + ((s.roadOffset * 2) % 128);
        ctx.fillText("🌴", roadLeft + roadWidth + 28, py);
        ctx.fillText("🌊", 26, (py + 50) % (CANVAS_H + 40));
      }

      // Game logic
      if (s.running) {
        s.speed = Math.min(10.8, s.speed + 0.002);
        s.score += 0.22 * s.combo;

        const spawnInterval = Math.max(380, 900 - s.speed * 42);
        if (now - s.lastSpawn > spawnInterval) {
          s.lastSpawn = now;
          const roll = Math.random();
          let kind: ItemKind = "cone";
          if (roll < 0.25) kind = "bolt";
          else if (roll < 0.38) kind = "mate";
          else if (roll < 0.46) kind = "star";
          else if (roll < 0.74) kind = "cone";
          else kind = "car";

          s.entities.push({
            id: s.nextId++,
            lane: Math.floor(Math.random() * LANE_COUNT),
            y: -40,
            kind,
          });
        }

        const targetX = getLaneCenter(s.lane);
        s.carX += (targetX - s.carX) * 0.3;

        const remaining: RoadEntity[] = [];
        for (const ent of s.entities) {
          ent.y += s.speed * (ent.kind === "car" ? 1.12 : 1);
          const ex = getLaneCenter(ent.lane);
          const hit = Math.abs(ent.y - carY) < 42 && Math.abs(ex - s.carX) < 36;

          if (hit) {
            if (ent.kind === "bolt") {
              s.score += 35 * s.combo;
              s.combo = Math.min(5, s.combo + 1);
              s.flashAlpha = 0.25;
              spawnBurst(ex, ent.y, "#00c2ff", 16);
              playTone(700, 0.1, "sine");
              vibrate(15);
            } else if (ent.kind === "mate") {
              s.score += 60 * s.combo;
              spawnBurst(ex, ent.y, "#84cc16", 16);
              playTone(800, 0.12, "triangle");
              vibrate(20);
            } else if (ent.kind === "star") {
              s.score += 100;
              s.shieldUntil = now + 5000;
              s.flashAlpha = 0.32;
              spawnBurst(ex, ent.y, "#ffb800", 20);
              playTone(960, 0.16, "sine");
              vibrate(30);
            } else {
              if (now < s.shieldUntil) {
                s.shieldUntil = 0;
                s.shake = 10;
                spawnBurst(ex, ent.y, "#ffb800", 20);
                playTone(280, 0.14, "sawtooth");
              } else {
                s.running = false;
                s.shake = 16;
                spawnBurst(s.carX, carY, "#ff5c39", 26);
                playTone(150, 0.28, "sawtooth");
                vibrate(90);
                const finalScore = Math.floor(s.score);
                setScore(finalScore);
                setGameState("gameover");
                setBestScore((prev) => {
                  const nextBest = Math.max(prev, finalScore);
                  try {
                    localStorage.setItem("jm_nammi_best", String(nextBest));
                  } catch {
                    // ignore
                  }
                  return nextBest;
                });
              }
            }
          } else if (ent.y < CANVAS_H + 50) {
            remaining.push(ent);
          }
        }
        s.entities = remaining;

        if (Math.floor(s.score) !== score) setScore(Math.floor(s.score));
        if (s.combo !== combo) setCombo(s.combo);
      }

      // Entities (big & crisp for mobile visibility)
      for (const ent of s.entities) {
        const ex = getLaneCenter(ent.lane);
        if (ent.kind === "bolt" || ent.kind === "mate" || ent.kind === "star") {
          ctx.beginPath();
          ctx.fillStyle =
            ent.kind === "bolt"
              ? "rgba(0, 194, 255, 0.32)"
              : ent.kind === "mate"
                ? "rgba(196, 255, 0, 0.35)"
                : "rgba(255, 184, 0, 0.4)";
          ctx.arc(ex, ent.y, 24, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.font = "32px sans-serif";
        const icon =
          ent.kind === "bolt"
            ? "⚡"
            : ent.kind === "mate"
              ? "🧉"
              : ent.kind === "star"
                ? "⭐"
                : ent.kind === "cone"
                  ? "🚧"
                  : "🚙";
        ctx.fillText(icon, ex, ent.y);
      }

      // Draw Dongfeng Nammi 330 EU (White pearl body + Black floating roof!)
      const cx = s.carX;
      const hasShield = now < s.shieldUntil;

      // Shadow under car
      ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
      ctx.beginPath();
      ctx.roundRect(cx - 24, carY - 32, 48, 72, 14);
      ctx.fill();

      // Pearl white body
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = hasShield ? "#ffb800" : "#0f172a";
      ctx.lineWidth = hasShield ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.roundRect(cx - 23, carY - 36, 46, 70, 14);
      ctx.fill();
      ctx.stroke();

      // Distinctive black floating roof of the Nammi
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(cx - 17, carY - 14, 34, 34, 8);
      ctx.fill();

      // LED lightbar front
      ctx.fillStyle = "#00c2ff";
      ctx.fillRect(cx - 17, carY - 34, 34, 4);

      // Tail lights
      ctx.fillStyle = "#ff5c39";
      ctx.fillRect(cx - 16, carY + 28, 10, 4);
      ctx.fillRect(cx + 6, carY + 28, 10, 4);

      if (hasShield) {
        ctx.strokeStyle = "#ffb800";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, carY, 46, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Particles
      const alive: Particle[] = [];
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
          alive.push(p);
        }
      }
      ctx.globalAlpha = 1;
      s.particles = alive;

      if (s.flashAlpha > 0.01) {
        ctx.fillStyle = `rgba(196, 255, 0, ${s.flashAlpha})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        s.flashAlpha *= 0.86;
      }

      ctx.restore();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [combo, playTone, score]);

  const rank =
    score >= 1500
      ? "🏆 Leyenda del Nammi"
      : score >= 700
        ? "⚡ Copiloto Turbo VIP"
        : score >= 250
          ? "🧉 Pasajero 5 Estrellas"
          : "🚗 Recién Subido";

  return (
    <div className={`game-shell ${fullscreen ? "fullscreen" : ""}`}>
      <div className="game-toolbar">
        <div>
          <span className="section-kicker" style={{ marginBottom: 0 }}>
            🎮 RAMBLA RUSH · PANTALLA DIVIDIDA
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={() => setSoundOn((v) => !v)}
            className="hud-pill"
            aria-label="Sonido"
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          <button
            type="button"
            onClick={() => setFullscreen((v) => !v)}
            className="hud-pill"
            style={{ background: "var(--volt)", display: "inline-flex", alignItems: "center", gap: 5 }}
          >
            {fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            <span>{fullscreen ? "Salir" : "Pantalla Completa"}</span>
          </button>
        </div>
      </div>

      <div className="game-stage-wrap">
        <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="game-canvas" />

        {/* HUD */}
        <div className="game-hud-top">
          <div className="hud-pill">⚡ {score}</div>
          <div className="hud-pill" style={{ background: "var(--cyan)" }}>
            x{combo}
          </div>
          <div className="hud-pill" style={{ background: "var(--volt)" }}>
            🏆 {bestScore}
          </div>
        </div>

        {/* SPLIT-SCREEN TOUCH CONTROLS */}
        {gameState === "playing" && (
          <div className="split-touch-layer">
            <button
              type="button"
              className={`split-zone split-zone-left ${flashSide === "left" ? "flash" : ""}`}
              onPointerDown={(e) => {
                e.preventDefault();
                moveLane(-1);
              }}
              aria-label="Tocar izquierda para doblar a la izquierda"
            >
              <span className="split-hint-pill">⬅️ TOCÁ IZQ</span>
            </button>
            <button
              type="button"
              className={`split-zone split-zone-right ${flashSide === "right" ? "flash" : ""}`}
              onPointerDown={(e) => {
                e.preventDefault();
                moveLane(1);
              }}
              aria-label="Tocar derecha para doblar a la derecha"
            >
              <span className="split-hint-pill">TOCÁ DER ➡️</span>
            </button>
          </div>
        )}

        {gameState === "idle" && (
          <div className="game-overlay">
            <div style={{ fontSize: "2.6rem" }}>🚗⚡🌴</div>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 800 }}>
              MANEJÁ EL NAMMI EN LA RAMBLA
            </h3>
            <p style={{ color: "var(--ink-soft)", fontSize: "0.9rem", maxWidth: 280 }}>
              <strong>Súper fácil en el celu:</strong> tocá la <strong>mitad izquierda</strong> o{" "}
              <strong>mitad derecha</strong> de la pantalla para esquivar y juntar ⚡ y 🧉.
            </p>
            <button
              type="button"
              id="start-rambla-game"
              className="btn-primary"
              onClick={startGame}
            >
              <Zap size={18} /> ARRANCAR YA
            </button>
          </div>
        )}

        {gameState === "gameover" && (
          <div className="game-overlay">
            <div style={{ fontSize: "2.2rem" }}>🏁</div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "2.2rem",
                fontWeight: 800,
              }}
            >
              {score} PTS
            </div>
            <div
              style={{
                fontWeight: 800,
                background: "var(--volt)",
                border: "2px solid var(--ink)",
                borderRadius: 999,
                padding: "4px 12px",
                fontSize: "0.86rem",
              }}
            >
              {rank}
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              <button type="button" className="btn-primary" onClick={startGame}>
                <RotateCcw size={17} /> Jugar otra vez
              </button>
              <a
                href={buildWhatsAppUrl(
                  `Hola! Hice ${score} puntos (${rank}) manejando el Nammi en jmtraslados.app ⚡🎮`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                💬 Mandar récord
              </a>
            </div>
          </div>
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
          <span className="hud-pill">⚡ +35 pts</span>
          <span className="hud-pill">🧉 +60 pts</span>
          <span className="hud-pill">⭐ Escudo 5s</span>
          <span className="hud-pill">🚧 Esquivá</span>
        </div>
      )}
    </div>
  );
}
