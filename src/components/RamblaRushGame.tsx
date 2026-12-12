"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, RotateCcw, Trophy, Zap } from "lucide-react";
import { buildWhatsAppUrl } from "@/data/siteConfig";

type ItemKind = "bolt" | "mate" | "star" | "cone" | "car";

interface RoadEntity {
  id: number;
  lane: number; // 0, 1, 2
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

  const stateRef = useRef({
    running: false,
    lane: 1,
    carX: CANVAS_W / 2,
    score: 0,
    speed: 4.8,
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
      const saved = Number(localStorage.getItem("jm_rambla_best") || "0");
      if (saved > 0) setBestScore(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  const playTone = useCallback((freq: number, duration: number, type: OscillatorType = "sine") => {
    if (!stateRef.current.soundOn) return;
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
      // ignore audio restrictions
    }
  }, []);

  const moveLane = useCallback((delta: number) => {
    if (!stateRef.current.running) return;
    const next = Math.max(0, Math.min(LANE_COUNT - 1, stateRef.current.lane + delta));
    if (next !== stateRef.current.lane) {
      stateRef.current.lane = next;
      playTone(320 + next * 80, 0.06, "triangle");
    }
  }, [playTone]);

  const startGame = useCallback(() => {
    const s = stateRef.current;
    s.running = true;
    s.lane = 1;
    s.carX = CANVAS_W / 2;
    s.score = 0;
    s.speed = 5.0;
    s.combo = 1;
    s.shieldUntil = 0;
    s.flashAlpha = 0.4;
    s.shake = 0;
    s.entities = [];
    s.particles = [];
    s.lastSpawn = performance.now();
    setScore(0);
    setCombo(1);
    setGameState("playing");
    playTone(520, 0.14, "sawtooth");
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

  // Touch swipe inside canvas
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const roadLeft = 56;
    const roadWidth = CANVAS_W - 112;
    const laneWidth = roadWidth / LANE_COUNT;
    const getLaneCenter = (lane: number) => roadLeft + laneWidth * lane + laneWidth / 2;
    const carY = CANVAS_H - 92;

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
          size: 2.5 + Math.random() * 3.5,
        });
      }
    };

    let raf = 0;

    const loop = (now: number) => {
      const s = stateRef.current;

      ctx.save();
      if (s.shake > 0.5) {
        ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
        s.shake *= 0.86;
      }

      // Background night Rambla + Rio de la Plata glow
      const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      bgGrad.addColorStop(0, "#050914");
      bgGrad.addColorStop(1, "#0d1626");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Side water shimmer (left) & city lights (right)
      ctx.fillStyle = "rgba(0, 240, 255, 0.08)";
      ctx.fillRect(0, 0, roadLeft - 6, CANVAS_H);
      ctx.fillStyle = "rgba(255, 184, 0, 0.06)";
      ctx.fillRect(roadLeft + roadWidth + 6, 0, CANVAS_W - (roadLeft + roadWidth + 6), CANVAS_H);

      // Road asphalt
      ctx.fillStyle = "#111827";
      ctx.fillRect(roadLeft, 0, roadWidth, CANVAS_H);

      // Glowing road edges
      ctx.fillStyle = "#00f0ff";
      ctx.fillRect(roadLeft - 3, 0, 3, CANVAS_H);
      ctx.fillStyle = "#b8ff00";
      ctx.fillRect(roadLeft + roadWidth, 0, 3, CANVAS_H);

      // Moving lane dashes
      if (s.running) {
        s.roadOffset = (s.roadOffset + s.speed * 1.65) % 48;
      }
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 3;
      ctx.setLineDash([22, 26]);
      ctx.lineDashOffset = -s.roadOffset;
      for (let i = 1; i < LANE_COUNT; i++) {
        const lx = roadLeft + laneWidth * i;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, CANVAS_H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Update game physics
      if (s.running) {
        s.speed = Math.min(11.5, s.speed + 0.0022);
        s.score += 0.22 * s.combo;

        const spawnInterval = Math.max(360, 880 - s.speed * 42);
        if (now - s.lastSpawn > spawnInterval) {
          s.lastSpawn = now;
          const roll = Math.random();
          let kind: ItemKind = "cone";
          if (roll < 0.24) kind = "bolt";
          else if (roll < 0.36) kind = "mate";
          else if (roll < 0.44) kind = "star";
          else if (roll < 0.72) kind = "cone";
          else kind = "car";

          s.entities.push({
            id: s.nextId++,
            lane: Math.floor(Math.random() * LANE_COUNT),
            y: -40,
            kind,
          });
        }

        // Smooth car steering
        const targetX = getLaneCenter(s.lane);
        s.carX += (targetX - s.carX) * 0.28;

        // Move & check collisions
        const remaining: RoadEntity[] = [];
        for (const ent of s.entities) {
          ent.y += s.speed * (ent.kind === "car" ? 1.15 : 1);
          const ex = getLaneCenter(ent.lane);
          const hit = Math.abs(ent.y - carY) < 40 && Math.abs(ex - s.carX) < 34;

          if (hit) {
            if (ent.kind === "bolt") {
              s.score += 35 * s.combo;
              s.combo = Math.min(5, s.combo + 1);
              s.flashAlpha = 0.28;
              spawnBurst(ex, ent.y, "#00f0ff", 16);
              playTone(680, 0.1, "sine");
            } else if (ent.kind === "mate") {
              s.score += 60 * s.combo;
              spawnBurst(ex, ent.y, "#b8ff00", 16);
              playTone(760, 0.12, "triangle");
            } else if (ent.kind === "star") {
              s.score += 100;
              s.shieldUntil = now + 5000;
              s.flashAlpha = 0.35;
              spawnBurst(ex, ent.y, "#ffb800", 20);
              playTone(920, 0.16, "sine");
            } else {
              // Obstacle
              if (now < s.shieldUntil) {
                s.shieldUntil = 0;
                s.shake = 10;
                spawnBurst(ex, ent.y, "#ffb800", 22);
                playTone(260, 0.14, "sawtooth");
              } else {
                s.running = false;
                s.shake = 16;
                spawnBurst(s.carX, carY, "#ff3b5c", 28);
                playTone(140, 0.28, "sawtooth");
                const finalScore = Math.floor(s.score);
                setScore(finalScore);
                setGameState("gameover");
                setBestScore((prev) => {
                  const nextBest = Math.max(prev, finalScore);
                  try {
                    localStorage.setItem("jm_rambla_best", String(nextBest));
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

        if (Math.floor(s.score) !== score) {
          setScore(Math.floor(s.score));
        }
        if (s.combo !== combo) {
          setCombo(s.combo);
        }
      }

      // Draw entities
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const ent of s.entities) {
        const ex = getLaneCenter(ent.lane);
        if (ent.kind === "bolt" || ent.kind === "mate" || ent.kind === "star") {
          ctx.beginPath();
          ctx.fillStyle =
            ent.kind === "bolt"
              ? "rgba(0, 240, 255, 0.22)"
              : ent.kind === "mate"
                ? "rgba(184, 255, 0, 0.22)"
                : "rgba(255, 184, 0, 0.28)";
          ctx.arc(ex, ent.y, 22, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.font = "28px sans-serif";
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

      // Draw EV Player Car
      const cx = s.carX;
      const hasShield = now < s.shieldUntil;

      // Headlight beams
      const beamGrad = ctx.createLinearGradient(cx, carY - 30, cx, carY - 125);
      beamGrad.addColorStop(0, "rgba(0, 240, 255, 0.42)");
      beamGrad.addColorStop(1, "rgba(0, 240, 255, 0)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 18, carY - 28);
      ctx.lineTo(cx - 38, carY - 125);
      ctx.lineTo(cx + 38, carY - 125);
      ctx.lineTo(cx + 18, carY - 28);
      ctx.closePath();
      ctx.fill();

      // Car body
      ctx.fillStyle = "#0e1726";
      ctx.strokeStyle = hasShield ? "#ffb800" : "#00f0ff";
      ctx.lineWidth = hasShield ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(cx - 22, carY - 36, 44, 72, 12);
      ctx.fill();
      ctx.stroke();

      // Windshield
      ctx.fillStyle = "rgba(0, 240, 255, 0.35)";
      ctx.beginPath();
      ctx.roundRect(cx - 16, carY - 18, 32, 20, 6);
      ctx.fill();

      // Tail lights
      ctx.fillStyle = "#b8ff00";
      ctx.fillRect(cx - 16, carY + 30, 10, 4);
      ctx.fillRect(cx + 6, carY + 30, 10, 4);

      // Shield ring
      if (hasShield) {
        ctx.strokeStyle = "rgba(255, 184, 0, 0.75)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, carY, 46, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw particles
      const aliveParticles: Particle[] = [];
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
          aliveParticles.push(p);
        }
      }
      ctx.globalAlpha = 1;
      s.particles = aliveParticles;

      // Turbo flash overlay
      if (s.flashAlpha > 0.01) {
        ctx.fillStyle = `rgba(0, 240, 255, ${s.flashAlpha})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        s.flashAlpha *= 0.88;
      }

      ctx.restore();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [combo, playTone, score]);

  const rank =
    score >= 1500
      ? "🏆 Leyenda de la Rambla"
      : score >= 700
        ? "⚡ Copiloto Turbo VIP"
        : score >= 250
          ? "🧉 Pasajero 5 Estrellas"
          : "🚗 Recién Subido";

  return (
    <div className="game-shell">
      <div className="game-layout">
        <div>
          <div
            className="game-canvas-wrap"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const diff = e.changedTouches[0].clientX - touchStartX.current;
              if (Math.abs(diff) > 24) {
                moveLane(diff > 0 ? 1 : -1);
              }
              touchStartX.current = null;
            }}
          >
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="game-canvas"
            />

            <div className="game-hud-top">
              <div className="hud-pill" style={{ color: "#b8ff00" }}>
                ⚡ {score} PTS
              </div>
              <div className="hud-pill" style={{ color: "#00f0ff" }}>
                x{combo} COMBO
              </div>
              <div className="hud-pill" style={{ color: "#ffb800" }}>
                🏆 {bestScore}
              </div>
            </div>

            {gameState === "idle" && (
              <div className="game-overlay">
                <div style={{ fontSize: "2.6rem" }}>⚡🏎️</div>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "1.7rem",
                    textTransform: "uppercase",
                  }}
                >
                  Rambla Rush EV
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", maxWidth: 280 }}>
                  Esquivá el tránsito, juntá rayos ⚡ y mates 🧉 mientras viajás. ¡Rompé el récord
                  del auto!
                </p>
                <button
                  type="button"
                  id="start-rambla-game"
                  className="btn-primary"
                  onClick={startGame}
                >
                  <Zap size={18} /> ARRANCAR AHORA
                </button>
              </div>
            )}

            {gameState === "gameover" && (
              <div className="game-overlay">
                <div style={{ fontSize: "2.2rem" }}>🏁</div>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    color: "var(--volt)",
                    fontSize: "2rem",
                    fontWeight: 700,
                  }}
                >
                  {score} PTS
                </div>
                <div style={{ fontWeight: 700, color: "var(--cyan)" }}>{rank}</div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                  <button type="button" className="btn-primary" onClick={startGame}>
                    <RotateCcw size={17} /> Jugar otra vez
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      `Hola! Hice ${score} puntos (${rank}) jugando a Rambla Rush EV en jmtraslados.app ⚡🎮 Quiero agendar un próximo viaje!`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                    style={{ padding: "14px 18px", fontSize: "0.88rem" }}
                  >
                    💬 Compartir puntaje
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="game-controls-mobile">
            <button
              type="button"
              className="lane-btn"
              onClick={() => moveLane(-1)}
              aria-label="Mover a la izquierda"
            >
              ⬅️ IZQ
            </button>
            <button
              type="button"
              className="lane-btn"
              onClick={() => moveLane(1)}
              aria-label="Mover a la derecha"
            >
              DER ➡️
            </button>
          </div>
        </div>

        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <span className="section-kicker">🎮 MINIJUEGO A BORDO · 60 FPS</span>
            <button
              type="button"
              onClick={() => setSoundOn((v) => !v)}
              className="driver-chip"
              aria-label="Activar o silenciar sonido"
            >
              {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              {soundOn ? "Sonido ON" : "Mute"}
            </button>
          </div>

          <h3 className="section-title" style={{ marginTop: 8 }}>
            MATÁ EL TIEMPO EN EL VIAJE
          </h3>
          <p className="section-desc">
            Pensado para que el trayecto se pase volando. Usá los botones ⬅️ ➡️, deslizá con el dedo
            en la pantalla o las flechas del teclado.
          </p>

          <div className="game-legend">
            <div className="legend-item">
              <span style={{ fontSize: "1.4rem" }}>⚡</span>
              <div>
                <strong>Carga Rápida</strong>
                <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                  +35 pts y sube combo
                </div>
              </div>
            </div>
            <div className="legend-item">
              <span style={{ fontSize: "1.4rem" }}>🧉</span>
              <div>
                <strong>Mate Bonus</strong>
                <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                  +60 pts criollos
                </div>
              </div>
            </div>
            <div className="legend-item">
              <span style={{ fontSize: "1.4rem" }}>⭐</span>
              <div>
                <strong>Escudo 5.0</strong>
                <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                  +100 pts + escudo 5s
                </div>
              </div>
            </div>
            <div className="legend-item">
              <span style={{ fontSize: "1.4rem" }}>🚧</span>
              <div>
                <strong>Ojo con el tránsito</strong>
                <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                  Esquivá conos y autos
                </div>
              </div>
            </div>
          </div>

          <div className="surface-card" style={{ padding: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Trophy size={20} color="#ffb800" />
              <strong>¿Superaste los 1.000 puntos?</strong>
            </div>
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", marginTop: 6 }}>
              Mandame captura por WhatsApp y te guardo el contacto directo para tu próximo viaje
              privado al Aeropuerto o donde necesites.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
