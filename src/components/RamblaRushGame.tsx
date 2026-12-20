"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, RotateCcw, Trophy, User, Volume2, VolumeX, Zap } from "lucide-react";
import { buildWhatsAppUrl } from "@/data/siteConfig";
import type { ArcadeGameProps } from "./games/arcadeUtils";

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

interface RankingEntry {
  id: string;
  name: string;
  score: number;
  rank: string;
  isCurrentSession?: boolean;
}

const LANE_COUNT = 3;
const CANVAS_W = 400;
const CANVAS_H = 500;
const RANKING_STORAGE_KEY = "jm_nammi_ranking_v1";
const SESSION_NAME_KEY = "jm_nammi_player_session";

const DEFAULT_RANKING: RankingEntry[] = [
  { id: "seed-1", name: "José M. (Chofer)", score: 1250, rank: "⚡ Copiloto Turbo VIP" },
  { id: "seed-2", name: "Martina G.", score: 840, rank: "⚡ Copiloto Turbo VIP" },
  { id: "seed-3", name: "Fede R.", score: 520, rank: "🧉 Pasajero 5 Estrellas" },
];

function getRankTitle(pts: number) {
  if (pts >= 1500) return "🏆 Leyenda del Nammi";
  if (pts >= 700) return "⚡ Copiloto Turbo VIP";
  if (pts >= 250) return "🧉 Pasajero 5 Estrellas";
  return "🚗 Recién Subido";
}

export default function RamblaRushGame(props: Partial<ArcadeGameProps> = {}) {
  const {
    soundOn: controlledSound,
    onToggleSound,
    playerName: controlledName,
    onPlayerNameChange,
    onBestScoreChange,
  } = props;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<"idle" | "playing" | "gameover">("idle");
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [localSoundOn, setLocalSoundOn] = useState(true);
  const soundOn = controlledSound ?? localSoundOn;
  const [fullscreen, setFullscreen] = useState(false);
  const [flashSide, setFlashSide] = useState<"left" | "right" | null>(null);

  // Ranking & session player name
  const [ranking, setRanking] = useState<RankingEntry[]>(DEFAULT_RANKING);
  const [isOnlineRanking, setIsOnlineRanking] = useState(false);
  const [localPlayerName, setLocalPlayerName] = useState<string>("");
  const playerName = controlledName ?? localPlayerName;
  const [nameInput, setNameInput] = useState<string>("");
  const [pendingScore, setPendingScore] = useState<number | null>(null);
  const [lastSavedPos, setLastSavedPos] = useState<number | null>(null);

  const playerNameRef = useRef<string>(playerName);
  useEffect(() => {
    playerNameRef.current = playerName;
  }, [playerName]);

  const onBestScoreChangeRef = useRef(onBestScoreChange);
  useEffect(() => {
    onBestScoreChangeRef.current = onBestScoreChange;
  }, [onBestScoreChange]);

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

  // Load saved ranking & session name
  useEffect(() => {
    try {
      const savedBest = Number(localStorage.getItem("jm_nammi_best") || "0");
      if (savedBest > 0) setBestScore(savedBest);

      const rawRanking = localStorage.getItem(RANKING_STORAGE_KEY);
      if (rawRanking) {
        const parsed = JSON.parse(rawRanking) as RankingEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRanking(parsed);
        }
      }

      const sessionName = sessionStorage.getItem(SESSION_NAME_KEY);
      if (sessionName && controlledName === undefined) {
        setLocalPlayerName(sessionName);
        playerNameRef.current = sessionName;
      }
    } catch {
      // ignore storage errors
    }

    let cancelled = false;
    fetch("/api/rankings?game=rambla", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { online?: boolean; entries?: RankingEntry[] } | null) => {
        if (cancelled || !data || !Array.isArray(data.entries)) return;
        setIsOnlineRanking(Boolean(data.online));
        if (data.online && data.entries.length > 0) {
          setRanking(data.entries);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [controlledName]);

  const saveScoreToRanking = useCallback((name: string, finalScore: number) => {
    const cleanName = name.trim().slice(0, 22);
    if (!cleanName) return;

    setRanking((prev) => {
      const normalized = cleanName.toLowerCase();
      const existingIdx = prev.findIndex((e) => e.name.toLowerCase() === normalized);
      let updated: RankingEntry[];

      if (existingIdx >= 0) {
        const existing = prev[existingIdx];
        const bestForPlayer = Math.max(existing.score, finalScore);
        updated = prev.map((item, idx) =>
          idx === existingIdx
            ? {
                ...item,
                name: cleanName,
                score: bestForPlayer,
                rank: getRankTitle(bestForPlayer),
                isCurrentSession: true,
              }
            : { ...item, isCurrentSession: false }
        );
      } else {
        updated = [
          ...prev.map((item) => ({ ...item, isCurrentSession: false })),
          {
            id: `p-${Date.now()}`,
            name: cleanName,
            score: finalScore,
            rank: getRankTitle(finalScore),
            isCurrentSession: true,
          },
        ];
      }

      updated.sort((a, b) => b.score - a.score);
      const topList = updated.slice(0, 8);

      const pos = topList.findIndex((e) => e.name.toLowerCase() === normalized);
      setLastSavedPos(pos >= 0 ? pos + 1 : null);

      try {
        localStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(topList));
      } catch {
        // ignore
      }
      return topList;
    });

    fetch("/api/rankings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId: "rambla", name: cleanName, score: finalScore }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { online?: boolean; entries?: RankingEntry[]; pos?: number | null } | null) => {
        if (!data || !data.online || !Array.isArray(data.entries)) return;
        setIsOnlineRanking(true);
        setRanking(data.entries);
        if (typeof data.pos === "number") setLastSavedPos(data.pos);
      })
      .catch(() => {});
  }, []);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim();
    if (!clean || pendingScore === null) return;
    setLocalPlayerName(clean);
    onPlayerNameChange?.(clean);
    playerNameRef.current = clean;
    try {
      sessionStorage.setItem(SESSION_NAME_KEY, clean);
    } catch {
      // ignore
    }
    saveScoreToRanking(clean, pendingScore);
    setPendingScore(null);
  };

  const handleChangePlayer = () => {
    setLocalPlayerName("");
    onPlayerNameChange?.("");
    playerNameRef.current = "";
    setNameInput("");
    try {
      sessionStorage.removeItem(SESSION_NAME_KEY);
    } catch {
      // ignore
    }
  };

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
    setPendingScore(null);
    setLastSavedPos(null);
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

      // Daylight sunny Rambla
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(0, 0, roadLeft, CANVAS_H);

      ctx.fillStyle = "#fde68a";
      ctx.fillRect(roadLeft + roadWidth, 0, CANVAS_W - (roadLeft + roadWidth), CANVAS_H);

      ctx.fillStyle = "#334155";
      ctx.fillRect(roadLeft, 0, roadWidth, CANVAS_H);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(roadLeft, 0, 4, CANVAS_H);
      ctx.fillRect(roadLeft + roadWidth - 4, 0, 4, CANVAS_H);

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

      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let y = -32; y < CANVAS_H + 64; y += 128) {
        const py = y + ((s.roadOffset * 2) % 128);
        ctx.fillText("🌴", roadLeft + roadWidth + 28, py);
        ctx.fillText("🌊", 26, (py + 50) % (CANVAS_H + 40));
      }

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
                  onBestScoreChangeRef.current?.("rambla", nextBest);
                  return nextBest;
                });

                // Primera vez que muere en la sesión → pedir nombre; si ya tiene, guardar auto
                if (playerNameRef.current) {
                  saveScoreToRanking(playerNameRef.current, finalScore);
                } else {
                  setPendingScore(finalScore);
                }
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

      // Dongfeng Nammi 330 EU top-down
      const cx = s.carX;
      const hasShield = now < s.shieldUntil;

      ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
      ctx.beginPath();
      ctx.roundRect(cx - 24, carY - 32, 48, 72, 14);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = hasShield ? "#ffb800" : "#0f172a";
      ctx.lineWidth = hasShield ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.roundRect(cx - 23, carY - 36, 46, 70, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(cx - 17, carY - 14, 34, 34, 8);
      ctx.fill();

      ctx.fillStyle = "#00c2ff";
      ctx.fillRect(cx - 17, carY - 34, 34, 4);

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
  }, [combo, playTone, saveScoreToRanking, score]);

  const rank = getRankTitle(score);
  const needsName = gameState === "gameover" && pendingScore !== null && !playerName;

  return (
    <div>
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
              onClick={() => (onToggleSound ? onToggleSound() : setLocalSoundOn((v) => !v))}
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

          <div className="game-hud-top">
            <div className="hud-pill">⚡ {score}</div>
            <div className="hud-pill" style={{ background: "var(--cyan)" }}>
              x{combo}
            </div>
            <div className="hud-pill" style={{ background: "var(--volt)" }}>
              🏆 {bestScore}
            </div>
          </div>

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
              <div style={{ fontSize: "2rem" }}>🏁</div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "2.1rem",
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
                  fontSize: "0.84rem",
                }}
              >
                {rank}
              </div>

              {needsName ? (
                <form
                  onSubmit={handleNameSubmit}
                  style={{
                    width: "100%",
                    maxWidth: 280,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    marginTop: 4,
                  }}
                >
                  <label
                    htmlFor="player-name-input"
                    style={{ fontSize: "0.84rem", fontWeight: 800, color: "var(--ink)" }}
                  >
                    🏆 ¡Anotate en el Ranking del Nammi!
                  </label>
                  <input
                    id="player-name-input"
                    type="text"
                    maxLength={22}
                    placeholder="Tu nombre o apodo..."
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    autoFocus
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      borderRadius: 14,
                      border: "2.5px solid var(--ink)",
                      background: "#ffffff",
                      fontSize: "0.95rem",
                      fontWeight: 700,
                      color: "var(--ink)",
                      outline: "none",
                    }}
                  />
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ minHeight: 46, padding: "10px 16px", fontSize: "0.92rem" }}
                  >
                    <Trophy size={16} /> Guardar en el Ranking
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingScore(null)}
                    style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ink-soft)" }}
                  >
                    Omitir por ahora
                  </button>
                </form>
              ) : (
                <>
                  {playerName && lastSavedPos && (
                    <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--cyan-deep)" }}>
                      ✅ Guardado como {playerName} · Puesto #{lastSavedPos}
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                    <button type="button" className="btn-primary" onClick={startGame}>
                      <RotateCcw size={17} /> Jugar otra vez
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        `Hola José! Soy ${playerName || "un pasajero"} e hice ${score} puntos (${rank}) manejando el Nammi en jmtraslados.app ⚡🎮`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      💬 Mandar récord
                    </a>
                  </div>
                </>
              )}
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

      {/* RANKING DEL AUTO */}
      {!fullscreen && (
        <div className="pop-card" style={{ marginTop: 16 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <Trophy size={20} color="#f59e0b" />
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 800 }}>
                RANKING DEL NAMMI 🏆
              </h3>
              {isOnlineRanking && (
                <span
                  style={{
                    fontSize: "0.68rem",
                    fontFamily: "var(--font-mono)",
                    fontWeight: 800,
                    background: "#dcfce7",
                    color: "#15803d",
                    border: "1.5px solid var(--ink)",
                    borderRadius: 999,
                    padding: "2px 8px",
                  }}
                >
                  🌐 ONLINE
                </span>
              )}
            </div>

            {playerName && (
              <button
                type="button"
                onClick={handleChangePlayer}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: "0.78rem",
                  fontWeight: 800,
                  color: "var(--cyan-deep)",
                }}
              >
                <User size={14} /> {playerName} (cambiar)
              </button>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {ranking.map((entry, idx) => {
              const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
              const isMe =
                playerName && entry.name.toLowerCase() === playerName.toLowerCase();
              return (
                <div
                  key={entry.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "10px 14px",
                    borderRadius: 14,
                    background: isMe ? "var(--volt)" : "#f8fafc",
                    border: "2px solid var(--ink)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontWeight: 800,
                        fontSize: idx < 3 ? "1.2rem" : "0.9rem",
                        width: 28,
                        textAlign: "center",
                        flexShrink: 0,
                      }}
                    >
                      {medal}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 800,
                          fontSize: "0.92rem",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {entry.name} {isMe ? "(Vos)" : ""}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "var(--ink-soft)", fontWeight: 600 }}>
                        {entry.rank}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontWeight: 800,
                      fontSize: "0.96rem",
                      flexShrink: 0,
                    }}
                  >
                    {entry.score} pts
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
