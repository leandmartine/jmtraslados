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
const COLS = 19;
const ROWS = 21;
const TILE = 20;
const OFFSET_X = (CANVAS_W - COLS * TILE) / 2; // 10
const OFFSET_Y = 58;

const MAZE_TEMPLATE = [
  "###################",
  "#........#........#",
  "#o##.###.#.###.##o#",
  "#.................#",
  "#.##.#.#####.#.##.#",
  "#....#...#...#....#",
  "####.###.#.###.####",
  "####.#       #.####",
  "####.# ##-## #.####",
  "    .  #GGG#  .    ",
  "####.# ##### #.####",
  "####.#       #.####",
  "####.# ##### #.####",
  "#........#........#",
  "#.##.###.#.###.##.#",
  "#o.#.....P.....#.o#",
  "##.#.#.#####.#.#.##",
  "#....#...#...#....#",
  "#.######.#.######.#",
  "#.................#",
  "###################",
];

type Vec = { dx: number; dy: number };
const DIR_VEC: Record<Dir4, Vec> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

const OPPOSITE: Record<Dir4, Dir4> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

const ALL_DIRS: Dir4[] = ["up", "left", "down", "right"];

interface Ghost {
  id: number;
  name: string;
  color: string;
  x: number;
  y: number;
  dir: Dir4;
  inHouse: boolean;
  releaseAt: number;
  frightened: boolean;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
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

function buildGrid(): string[][] {
  return MAZE_TEMPLATE.map((row) => row.split(""));
}

function countPellets(grid: string[][]): number {
  let c = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let col = 0; col < COLS; col++) {
      if (grid[r][col] === "." || grid[r][col] === "o") c++;
    }
  }
  return c;
}

function isWallForPac(grid: string[][], col: number, row: number): boolean {
  if (row < 0 || row >= ROWS) return true;
  const wrappedCol = ((col % COLS) + COLS) % COLS;
  const ch = grid[row][wrappedCol];
  return ch === "#" || ch === "-" || ch === "G";
}

function isWallForGhost(grid: string[][], col: number, row: number, allowDoor: boolean): boolean {
  if (row < 0 || row >= ROWS) return true;
  const wrappedCol = ((col % COLS) + COLS) % COLS;
  const ch = grid[row][wrappedCol];
  if (ch === "#") return true;
  if (ch === "-" && !allowDoor) return true;
  return false;
}

function createGhosts(now: number): Ghost[] {
  return [
    { id: 0, name: "Blinky", color: "#ff5c39", x: 9, y: 7, dir: "left", inHouse: false, releaseAt: now, frightened: false },
    { id: 1, name: "Pinky", color: "#f472b6", x: 9, y: 9, dir: "up", inHouse: true, releaseAt: now + 2200, frightened: false },
    { id: 2, name: "Inky", color: "#00c2ff", x: 8, y: 9, dir: "up", inHouse: true, releaseAt: now + 4800, frightened: false },
    { id: 3, name: "Clyde", color: "#ffb800", x: 10, y: 9, dir: "up", inHouse: true, releaseAt: now + 7500, frightened: false },
  ];
}

export default function PacManGame({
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
  const [activeDir, setActiveDir] = useState<Dir4>("left");

  const lb = useArcadeLeaderboard("pacman", playerName, onPlayerNameChange, onBestScoreChange);
  const soundRef = useRef(soundOn);
  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  const handleGameEndRef = useRef(lb.handleGameEnd);
  useEffect(() => {
    handleGameEndRef.current = lb.handleGameEnd;
  }, [lb.handleGameEnd]);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const gameRef = useRef({
    running: false,
    grid: buildGrid(),
    pelletsLeft: countPellets(buildGrid()),
    score: 0,
    lives: 3,
    level: 1,
    pacX: 9,
    pacY: 15,
    pacDir: "left" as Dir4,
    nextDir: "left" as Dir4,
    mouthPhase: 0,
    frightUntil: 0,
    ghostCombo: 0,
    pauseUntil: 0,
    shake: 0,
    ghosts: createGhosts(0),
    particles: [] as Particle[],
    popups: [] as FloatingText[],
    lastChompAt: 0,
  });

  const queueDir = useCallback((dir: Dir4) => {
    gameRef.current.nextDir = dir;
    setActiveDir(dir);
  }, []);

  const startGame = useCallback(() => {
    const now = performance.now();
    const g = buildGrid();
    const s = gameRef.current;
    s.running = true;
    s.grid = g;
    s.pelletsLeft = countPellets(g);
    s.score = 0;
    s.lives = 3;
    s.level = 1;
    s.pacX = 9;
    s.pacY = 15;
    s.pacDir = "left";
    s.nextDir = "left";
    s.frightUntil = 0;
    s.ghostCombo = 0;
    s.pauseUntil = now + 450;
    s.shake = 0;
    s.ghosts = createGhosts(now + 450);
    s.particles = [];
    s.popups = [];

    setScore(0);
    setLives(3);
    setLevel(1);
    setActiveDir("left");
    lb.resetRoundUI();
    setGameState("playing");

    playArcadeNotes(soundRef.current, [
      { freq: 440, delay: 0, dur: 0.09, type: "square", vol: 0.06 },
      { freq: 554, delay: 0.09, dur: 0.09, type: "square", vol: 0.06 },
      { freq: 659, delay: 0.18, dur: 0.12, type: "square", vol: 0.06 },
      { freq: 880, delay: 0.3, dur: 0.18, type: "triangle", vol: 0.07 },
    ]);
    vibrateDevice(25);
  }, [lb]);

  // Keyboard controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!gameRef.current.running) return;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        queueDir("up");
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        queueDir("down");
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        queueDir("left");
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        queueDir("right");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [queueDir]);

  // Main Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const spawnBurst = (px: number, py: number, color: string, count = 12) => {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 1.6 + Math.random() * 3.4;
        gameRef.current.particles.push({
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

    const resetPositions = (now: number) => {
      const s = gameRef.current;
      s.pacX = 9;
      s.pacY = 15;
      s.pacDir = "left";
      s.nextDir = "left";
      s.frightUntil = 0;
      s.ghostCombo = 0;
      s.pauseUntil = now + 900;
      s.ghosts = createGhosts(now + 900);
    };

    let raf = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const s = gameRef.current;

      // Update game physics
      if (s.running && now >= s.pauseUntil) {
        const pacSpeed = Math.min(7.2, 5.4 + (s.level - 1) * 0.35);
        s.mouthPhase += dt * 15;

        // Instant 180 reversal
        if (s.nextDir === OPPOSITE[s.pacDir]) {
          s.pacDir = s.nextDir;
        }

        // Check queued turn near tile center
        const cx = Math.round(s.pacX);
        const cy = Math.round(s.pacY);
        const nearCenter = Math.abs(s.pacX - cx) < 0.2 && Math.abs(s.pacY - cy) < 0.2;

        if (nearCenter && s.nextDir !== s.pacDir) {
          const nv = DIR_VEC[s.nextDir];
          if (!isWallForPac(s.grid, cx + nv.dx, cy + nv.dy)) {
            s.pacX = cx;
            s.pacY = cy;
            s.pacDir = s.nextDir;
          }
        }

        // Move Pac-Man forward
        const pv = DIR_VEC[s.pacDir];
        const nextX = s.pacX + pv.dx * pacSpeed * dt;
        const nextY = s.pacY + pv.dy * pacSpeed * dt;

        // Check ahead tile
        const aheadCol = pv.dx > 0 ? Math.ceil(nextX) : pv.dx < 0 ? Math.floor(nextX) : Math.round(nextX);
        const aheadRow = pv.dy > 0 ? Math.ceil(nextY) : pv.dy < 0 ? Math.floor(nextY) : Math.round(nextY);

        if (isWallForPac(s.grid, aheadCol, aheadRow)) {
          s.pacX = Math.round(s.pacX);
          s.pacY = Math.round(s.pacY);
        } else {
          s.pacX = nextX;
          s.pacY = nextY;
        }

        // Wrap tunnel horizontally
        if (s.pacX < -0.5) s.pacX = COLS - 0.5;
        if (s.pacX > COLS - 0.5) s.pacX = -0.5;

        // Eat pellets
        const tileCol = ((Math.round(s.pacX) % COLS) + COLS) % COLS;
        const tileRow = Math.max(0, Math.min(ROWS - 1, Math.round(s.pacY)));
        const cell = s.grid[tileRow][tileCol];

        if (cell === "." || cell === "o") {
          s.grid[tileRow][tileCol] = " ";
          s.pelletsLeft--;
          const px = OFFSET_X + tileCol * TILE + TILE / 2;
          const py = OFFSET_Y + tileRow * TILE + TILE / 2;

          if (cell === ".") {
            s.score += 10;
            if (now - s.lastChompAt > 110) {
              s.lastChompAt = now;
              playArcadeTone(soundRef.current, 320 + (s.score % 20 === 0 ? 90 : 0), 0.045, "triangle", 0.045);
            }
          } else {
            s.score += 50;
            s.frightUntil = now + Math.max(4500, 7200 - (s.level - 1) * 500);
            s.ghostCombo = 0;
            for (const g of s.ghosts) {
              if (!g.inHouse) {
                g.frightened = true;
                g.dir = OPPOSITE[g.dir];
              }
            }
            spawnBurst(px, py, "#c4ff00", 16);
            s.popups.push({ x: px, y: py, text: "⚡ POWER!", color: "#c4ff00", life: 1 });
            playArcadeNotes(soundRef.current, [
              { freq: 520, delay: 0, dur: 0.08, type: "sine", vol: 0.08 },
              { freq: 780, delay: 0.07, dur: 0.12, type: "sine", vol: 0.08 },
              { freq: 1040, delay: 0.15, dur: 0.14, type: "triangle", vol: 0.08 },
            ]);
            vibrateDevice(25);
          }

          setScore(s.score);

          // Level cleared!
          if (s.pelletsLeft <= 0) {
            s.level += 1;
            s.score += 250;
            setLevel(s.level);
            setScore(s.score);
            s.grid = buildGrid();
            s.pelletsLeft = countPellets(s.grid);
            resetPositions(now);
            s.popups.push({
              x: CANVAS_W / 2,
              y: CANVAS_H / 2,
              text: `NIVEL ${s.level}! +250`,
              color: "#c4ff00",
              life: 1.4,
            });
            playArcadeNotes(soundRef.current, [
              { freq: 523, delay: 0, dur: 0.1, type: "triangle" },
              { freq: 659, delay: 0.1, dur: 0.1, type: "triangle" },
              { freq: 784, delay: 0.2, dur: 0.1, type: "triangle" },
              { freq: 1046, delay: 0.3, dur: 0.22, type: "triangle" },
            ]);
            vibrateDevice([30, 40, 30]);
          }
        }

        // Expire frightened state
        if (s.frightUntil > 0 && now >= s.frightUntil) {
          s.frightUntil = 0;
          for (const g of s.ghosts) g.frightened = false;
        }

        // Update Ghosts
        for (const g of s.ghosts) {
          if (g.inHouse) {
            if (now >= g.releaseAt) {
              // Exit ghost house smoothly to (9, 7)
              const targetX = 9;
              const targetY = 7;
              const exitSpd = 3.2 * dt;
              if (Math.abs(g.x - targetX) > 0.08) {
                g.x += Math.sign(targetX - g.x) * Math.min(exitSpd, Math.abs(targetX - g.x));
              } else {
                g.x = targetX;
                g.y -= exitSpd;
                if (g.y <= targetY) {
                  g.y = targetY;
                  g.inHouse = false;
                  g.dir = Math.random() < 0.5 ? "left" : "right";
                  g.frightened = now < s.frightUntil;
                }
              }
            }
            continue;
          }

          const isFright = g.frightened && now < s.frightUntil;
          const baseGhostSpeed = Math.min(6.4, 4.35 + (s.level - 1) * 0.32 + g.id * 0.08);
          const gSpeed = isFright ? baseGhostSpeed * 0.62 : baseGhostSpeed;

          const gv = DIR_VEC[g.dir];
          const prevX = g.x;
          const prevY = g.y;
          g.x += gv.dx * gSpeed * dt;
          g.y += gv.dy * gSpeed * dt;

          // Tunnel wrap
          if (g.x < -0.5) g.x = COLS - 0.5;
          if (g.x > COLS - 0.5) g.x = -0.5;

          const gcx = Math.round(g.x);
          const gcy = Math.round(g.y);
          const crossedCenter =
            (gv.dx > 0 && prevX <= gcx && g.x >= gcx) ||
            (gv.dx < 0 && prevX >= gcx && g.x <= gcx) ||
            (gv.dy > 0 && prevY <= gcy && g.y >= gcy) ||
            (gv.dy < 0 && prevY >= gcy && g.y <= gcy);

          const blocked = isWallForGhost(
            s.grid,
            gv.dx > 0 ? Math.ceil(g.x) : gv.dx < 0 ? Math.floor(g.x) : gcx,
            gv.dy > 0 ? Math.ceil(g.y) : gv.dy < 0 ? Math.floor(g.y) : gcy,
            false
          );

          if (crossedCenter || blocked) {
            g.x = gcx;
            g.y = gcy;

            const validDirs = ALL_DIRS.filter((d) => {
              if (d === OPPOSITE[g.dir]) return false;
              const dv = DIR_VEC[d];
              return !isWallForGhost(s.grid, gcx + dv.dx, gcy + dv.dy, false);
            });

            const choices =
              validDirs.length > 0
                ? validDirs
                : ALL_DIRS.filter((d) => {
                    const dv = DIR_VEC[d];
                    return !isWallForGhost(s.grid, gcx + dv.dx, gcy + dv.dy, false);
                  });

            if (choices.length > 0) {
              if (isFright) {
                // Flee from Pac-Man
                choices.sort((a, b) => {
                  const va = DIR_VEC[a];
                  const vb = DIR_VEC[b];
                  const da = Math.hypot(gcx + va.dx - s.pacX, gcy + va.dy - s.pacY);
                  const db = Math.hypot(gcx + vb.dx - s.pacX, gcy + vb.dy - s.pacY);
                  return db - da;
                });
                g.dir = Math.random() < 0.72 ? choices[0] : choices[Math.floor(Math.random() * choices.length)];
              } else {
                // Personality target
                let tx = s.pacX;
                let ty = s.pacY;
                if (g.id === 1) {
                  tx += DIR_VEC[s.pacDir].dx * 3;
                  ty += DIR_VEC[s.pacDir].dy * 3;
                } else if (g.id === 2) {
                  tx -= DIR_VEC[s.pacDir].dx * 2;
                  ty -= DIR_VEC[s.pacDir].dy * 2;
                } else if (g.id === 3 && Math.hypot(gcx - s.pacX, gcy - s.pacY) < 5) {
                  tx = 1;
                  ty = ROWS - 2;
                }

                choices.sort((a, b) => {
                  const va = DIR_VEC[a];
                  const vb = DIR_VEC[b];
                  const da = Math.hypot(gcx + va.dx - tx, gcy + va.dy - ty);
                  const db = Math.hypot(gcx + vb.dx - tx, gcy + vb.dy - ty);
                  return da - db;
                });

                const chaseChance = Math.min(0.88, 0.65 + (s.level - 1) * 0.05);
                g.dir = Math.random() < chaseChance ? choices[0] : choices[Math.floor(Math.random() * choices.length)];
              }
            }
          }

          // Check Pac-Man vs Ghost collision
          const dist = Math.hypot(g.x - s.pacX, g.y - s.pacY);
          if (dist < 0.68) {
            const gxPx = OFFSET_X + g.x * TILE + TILE / 2;
            const gyPx = OFFSET_Y + g.y * TILE + TILE / 2;

            if (isFright) {
              s.ghostCombo++;
              const pts = 200 * Math.pow(2, Math.min(3, s.ghostCombo - 1));
              s.score += pts;
              setScore(s.score);
              g.x = 9;
              g.y = 9;
              g.inHouse = true;
              g.frightened = false;
              g.releaseAt = now + 2600;
              spawnBurst(gxPx, gyPx, "#00c2ff", 18);
              s.popups.push({ x: gxPx, y: gyPx, text: `+${pts}`, color: "#00c2ff", life: 1.1 });
              playArcadeTone(soundRef.current, 620, 0.16, "sine", 0.09, 1180);
              vibrateDevice(30);
            } else {
              // Lost a life
              s.lives--;
              setLives(s.lives);
              s.shake = 12;
              spawnBurst(OFFSET_X + s.pacX * TILE + TILE / 2, OFFSET_Y + s.pacY * TILE + TILE / 2, "#ffb800", 22);
              playArcadeNotes(soundRef.current, [
                { freq: 380, delay: 0, dur: 0.12, type: "sawtooth", vol: 0.08 },
                { freq: 260, delay: 0.11, dur: 0.14, type: "sawtooth", vol: 0.08 },
                { freq: 150, delay: 0.24, dur: 0.22, type: "sawtooth", vol: 0.08 },
              ]);
              vibrateDevice(90);

              if (s.lives <= 0) {
                s.running = false;
                setGameState("gameover");
                handleGameEndRef.current(s.score);
              } else {
                resetPositions(now);
              }
              break;
            }
          }
        }
      }

      // ===== RENDER =====
      ctx.save();
      if (s.shake > 0.5) {
        ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
        s.shake *= 0.85;
      }

      // Dark arcade backdrop
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle arcade grid glow
      ctx.fillStyle = "rgba(0, 194, 255, 0.04)";
      ctx.fillRect(OFFSET_X, OFFSET_Y, COLS * TILE, ROWS * TILE);

      // Draw Maze
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const ch = s.grid[r][c];
          const x = OFFSET_X + c * TILE;
          const y = OFFSET_Y + r * TILE;

          if (ch === "#") {
            ctx.fillStyle = "#1e3a8a";
            ctx.beginPath();
            ctx.roundRect(x + 1.5, y + 1.5, TILE - 3, TILE - 3, 5);
            ctx.fill();
            ctx.strokeStyle = "#00c2ff";
            ctx.lineWidth = 1.4;
            ctx.stroke();
          } else if (ch === "-") {
            ctx.fillStyle = "#f472b6";
            ctx.fillRect(x + 1, y + TILE / 2 - 2, TILE - 2, 4);
          } else if (ch === ".") {
            ctx.fillStyle = "#c4ff00";
            ctx.beginPath();
            ctx.arc(x + TILE / 2, y + TILE / 2, 2.7, 0, Math.PI * 2);
            ctx.fill();
          } else if (ch === "o") {
            const pulse = 5.5 + Math.sin(now * 0.01) * 1.6;
            ctx.fillStyle = "rgba(196, 255, 0, 0.28)";
            ctx.beginPath();
            ctx.arc(x + TILE / 2, y + TILE / 2, pulse + 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#c4ff00";
            ctx.beginPath();
            ctx.arc(x + TILE / 2, y + TILE / 2, pulse, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Draw Pac-Man
      const px = OFFSET_X + s.pacX * TILE + TILE / 2;
      const py = OFFSET_Y + s.pacY * TILE + TILE / 2;
      const angleBase =
        s.pacDir === "right"
          ? 0
          : s.pacDir === "down"
            ? Math.PI / 2
            : s.pacDir === "left"
              ? Math.PI
              : -Math.PI / 2;
      const mouth = s.running ? 0.14 + Math.abs(Math.sin(s.mouthPhase)) * 0.52 : 0.35;

      ctx.fillStyle = "#ffd60a";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.arc(px, py, 9.2, angleBase + mouth, angleBase + Math.PI * 2 - mouth);
      ctx.closePath();
      ctx.fill();

      // Cute Pac-Man eye
      const eyeOffsetAngle = angleBase - Math.PI / 2.6;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(px + Math.cos(eyeOffsetAngle) * 4.2, py + Math.sin(eyeOffsetAngle) * 4.2, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Draw Ghosts
      const frightRemaining = s.frightUntil - now;
      const flashWhite = frightRemaining > 0 && frightRemaining < 1900 && Math.floor(now / 160) % 2 === 0;

      for (const g of s.ghosts) {
        const gx = OFFSET_X + g.x * TILE + TILE / 2;
        const gy = OFFSET_Y + g.y * TILE + TILE / 2;
        const isFright = g.frightened && frightRemaining > 0;
        const bodyColor = isFright ? (flashWhite ? "#ffffff" : "#2563eb") : g.color;

        ctx.fillStyle = bodyColor;
        ctx.beginPath();
        ctx.arc(gx, gy - 1.5, 8.5, Math.PI, 0, false);
        ctx.lineTo(gx + 8.5, gy + 8);
        // Wavy bottom skirt
        const wave = Math.sin(now * 0.015 + g.id) > 0 ? 1.5 : -1.5;
        ctx.lineTo(gx + 5, gy + 5.5 + wave * 0.4);
        ctx.lineTo(gx + 1.5, gy + 8);
        ctx.lineTo(gx - 1.5, gy + 5.5 - wave * 0.4);
        ctx.lineTo(gx - 5, gy + 8);
        ctx.lineTo(gx - 8.5, gy + 6);
        ctx.closePath();
        ctx.fill();

        if (isFright) {
          ctx.fillStyle = flashWhite ? "#0f172a" : "#ffffff";
          ctx.beginPath();
          ctx.arc(gx - 3, gy - 2, 1.6, 0, Math.PI * 2);
          ctx.arc(gx + 3, gy - 2, 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = flashWhite ? "#0f172a" : "#ffffff";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(gx - 4.5, gy + 3);
          ctx.lineTo(gx - 2, gy + 1.5);
          ctx.lineTo(gx, gy + 3);
          ctx.lineTo(gx + 2, gy + 1.5);
          ctx.lineTo(gx + 4.5, gy + 3);
          ctx.stroke();
        } else {
          // Expressive directional eyes
          const dv = DIR_VEC[g.dir];
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(gx - 3, gy - 2, 2.7, 0, Math.PI * 2);
          ctx.arc(gx + 3, gy - 2, 2.7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#0f172a";
          ctx.beginPath();
          ctx.arc(gx - 3 + dv.dx * 1.2, gy - 2 + dv.dy * 1.2, 1.3, 0, Math.PI * 2);
          ctx.arc(gx + 3 + dv.dx * 1.2, gy - 2 + dv.dy * 1.2, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Particles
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

      // Floating score popups
      const alivePopups: FloatingText[] = [];
      ctx.font = "800 13px sans-serif";
      ctx.textAlign = "center";
      for (const pop of s.popups) {
        pop.y -= 0.65;
        pop.life -= 0.022;
        if (pop.life > 0) {
          ctx.globalAlpha = Math.min(1, pop.life);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, pop.x, pop.y);
          alivePopups.push(pop);
        }
      }
      ctx.globalAlpha = 1;
      s.popups = alivePopups;

      // Footer hint inside canvas bottom strip
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = "700 10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`NIVEL ${s.level} · DESLIZÁ EN LA PANTALLA O USÁ LAS FLECHAS`, CANVAS_W / 2, CANVAS_H - 8);

      ctx.restore();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Touch swipe handlers on stage
  const onPointerDown = (e: React.PointerEvent) => {
    if (!gameRef.current.running) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!gameRef.current.running || !swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    if (Math.hypot(dx, dy) > 18) {
      if (Math.abs(dx) > Math.abs(dy)) {
        queueDir(dx > 0 ? "right" : "left");
      } else {
        queueDir(dy > 0 ? "down" : "up");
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
          gameId="pacman"
          soundOn={soundOn}
          onToggleSound={onToggleSound}
          fullscreen={fullscreen}
          onToggleFullscreen={() => setFullscreen((v) => !v)}
        />

        <div
          className="game-stage-wrap"
          style={{ background: "#0f172a" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} className="game-canvas" />

          <div className="game-hud-top">
            <div className="hud-pill">🟡 {score}</div>
            <div className="hud-pill" style={{ background: "#fecdd3" }}>
              {"❤️".repeat(Math.max(0, lives)) || "💀"}
            </div>
            <div className="hud-pill" style={{ background: "var(--volt)" }}>
              🏆 {lb.bestScore}
            </div>
          </div>

          {gameState === "idle" && (
            <div className="game-overlay">
              <div style={{ fontSize: "2.6rem" }}>🟡👻⚡</div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 800 }}>
                NAMMI PAC-MAN
              </h3>
              <p style={{ color: "var(--ink-soft)", fontSize: "0.9rem", maxWidth: 280 }}>
                Comé todos los puntos del laberinto, agarrá los <strong>orbes grandes</strong> para
                cazar fantasmas y pasá de nivel. Deslizá el dedo o usá el pad de abajo.
              </p>
              <button type="button" className="btn-primary" onClick={startGame}>
                <Zap size={18} /> JUGAR PAC-MAN
              </button>
            </div>
          )}

          {gameState === "gameover" && (
            <ArcadeGameOverOverlay
              gameId="pacman"
              score={score}
              headlineEmoji="👻"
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

        {/* D-Pad táctil para móvil */}
        <ArcadeDPad onDir={queueDir} activeDir={activeDir} />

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
            <span className="hud-pill">• +10 pts</span>
            <span className="hud-pill">⚡ Poder +50</span>
            <span className="hud-pill">👻 Cazar +200..1600</span>
            <span className="hud-pill">🏁 Nivel {level}</span>
          </div>
        )}
      </div>

      {!fullscreen && (
        <ArcadeRankingCard
          gameId="pacman"
          ranking={lb.ranking}
          playerName={playerName}
          onChangePlayer={lb.handleChangePlayer}
        />
      )}
    </div>
  );
}
