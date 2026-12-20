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
import { drawTopDownNammi } from "./nammiCanvasArt";

const CANVAS_W = 400;
const CANVAS_H = 500;
const COLS = 19;
const ROWS = 21;
const TILE = 20;
const OFFSET_X = (CANVAS_W - COLS * TILE) / 2; // 10
const OFFSET_Y = 58;

interface MazeTheme {
  name: string;
  wallFill: string;
  wallStroke: string;
  pelletColor: string;
  layout: string[];
}

const MAZES: MazeTheme[] = [
  {
    name: "RAMBLA CLÁSICO",
    wallFill: "#1e3a8a",
    wallStroke: "#00c2ff",
    pelletColor: "#c4ff00",
    layout: [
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
    ],
  },
  {
    name: "CENTRO TURBO",
    wallFill: "#3b0764",
    wallStroke: "#c084fc",
    pelletColor: "#fde047",
    layout: [
      "###################",
      "#o...............o#",
      "#.###.##.#.##.###.#",
      "#...#....#....#...#",
      "#.#.#.#######.#.#.#",
      "#.#.............#.#",
      "#.#.###.#.#.###.#.#",
      "#....#       #....#",
      "####.# ##-## #.####",
      "    .  #GGG#  .    ",
      "####.# ##### #.####",
      "#....#       #....#",
      "#.##.###.#.###.##.#",
      "#.................#",
      "#.###.##.#.##.###.#",
      "#o..#....P....#..o#",
      "###.#.###.###.#.###",
      "#.................#",
      "#.####.##.##.####.#",
      "#.................#",
      "###################",
    ],
  },
  {
    name: "CARRASCO PRO",
    wallFill: "#431407",
    wallStroke: "#ff5c39",
    pelletColor: "#38bdf8",
    layout: [
      "###################",
      "#o..#.........#..o#",
      "#.#.#.###.###.#.#.#",
      "#.#.............#.#",
      "#.#.##.##.##.##.#.#",
      "  ...............  ",
      "####.#.##.##.#.####",
      "####.#       #.####",
      "####.# ##-## #.####",
      "    .  #GGG#  .    ",
      "####.# ##### #.####",
      "#....#       #....#",
      "#.##.#.#####.#.##.#",
      "#.................#",
      "#.###.###.###.###.#",
      "#o....#..P..#....o#",
      "##.##.#.###.#.##.##",
      "#.....#.....#.....#",
      "#.###.###.###.###.#",
      "#.................#",
      "###################",
    ],
  },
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

interface BonusFruit {
  x: number;
  y: number;
  emoji: string;
  pts: number;
  expiresAt: number;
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

function getMazeForLevel(level: number): MazeTheme {
  return MAZES[(level - 1) % MAZES.length];
}

function buildGrid(level: number): string[][] {
  return getMazeForLevel(level).layout.map((row) => row.split(""));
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

function wrapCol(col: number): number {
  return ((col % COLS) + COLS) % COLS;
}

function isWallForPac(grid: string[][], col: number, row: number): boolean {
  if (row < 0 || row >= ROWS) return true;
  const ch = grid[row][wrapCol(col)];
  return ch === "#" || ch === "-" || ch === "G";
}

function isWallForGhost(grid: string[][], col: number, row: number, allowDoor: boolean): boolean {
  if (row < 0 || row >= ROWS) return true;
  const ch = grid[row][wrapCol(col)];
  if (ch === "#") return true;
  if (ch === "-" && !allowDoor) return true;
  if (ch === "G" && !allowDoor) return true;
  return false;
}

// BFS shortest-path next direction so ghosts navigate corridors intelligently
function findBestDirBFS(
  grid: string[][],
  startCol: number,
  startRow: number,
  targetCol: number,
  targetRow: number,
  allowedFirstDirs: Dir4[]
): Dir4 | null {
  const sc = wrapCol(startCol);
  const tc = wrapCol(Math.round(targetCol));
  const tr = Math.max(1, Math.min(ROWS - 2, Math.round(targetRow)));

  if (sc === tc && startRow === tr) return allowedFirstDirs[0] || null;

  const visited = new Uint8Array(ROWS * COLS);
  visited[startRow * COLS + sc] = 1;

  const queueC: number[] = [];
  const queueR: number[] = [];
  const queueFirst: Dir4[] = [];

  for (const d of allowedFirstDirs) {
    const dv = DIR_VEC[d];
    const nc = wrapCol(sc + dv.dx);
    const nr = startRow + dv.dy;
    if (!isWallForGhost(grid, nc, nr, false)) {
      const key = nr * COLS + nc;
      if (!visited[key]) {
        visited[key] = 1;
        if (nc === tc && nr === tr) return d;
        queueC.push(nc);
        queueR.push(nr);
        queueFirst.push(d);
      }
    }
  }

  let head = 0;
  let bestDir: Dir4 | null = null;
  let bestDist = Infinity;

  while (head < queueC.length) {
    const c = queueC[head];
    const r = queueR[head];
    const first = queueFirst[head];
    head++;

    const dist = Math.abs(c - tc) + Math.abs(r - tr);
    if (dist < bestDist) {
      bestDist = dist;
      bestDir = first;
    }

    for (const d of ALL_DIRS) {
      const dv = DIR_VEC[d];
      const nc = wrapCol(c + dv.dx);
      const nr = r + dv.dy;
      if (nr < 0 || nr >= ROWS) continue;
      const key = nr * COLS + nc;
      if (visited[key] || isWallForGhost(grid, nc, nr, false)) continue;
      visited[key] = 1;
      if (nc === tc && nr === tr) return first;
      queueC.push(nc);
      queueR.push(nr);
      queueFirst.push(first);
    }
  }

  return bestDir;
}

function createGhosts(now: number, level: number): Ghost[] {
  const delayScale = Math.max(0.45, 1 - (level - 1) * 0.14);
  return [
    {
      id: 0,
      name: "Blinky",
      color: "#ff5c39",
      x: 9,
      y: 7,
      dir: "left",
      inHouse: false,
      releaseAt: now,
      frightened: false,
    },
    {
      id: 1,
      name: "Pinky",
      color: "#f472b6",
      x: 9,
      y: 9,
      dir: "up",
      inHouse: true,
      releaseAt: now + Math.round(1100 * delayScale),
      frightened: false,
    },
    {
      id: 2,
      name: "Inky",
      color: "#00c2ff",
      x: 8,
      y: 9,
      dir: "up",
      inHouse: true,
      releaseAt: now + Math.round(2800 * delayScale),
      frightened: false,
    },
    {
      id: 3,
      name: "Clyde",
      color: "#ffb800",
      x: 10,
      y: 9,
      dir: "up",
      inHouse: true,
      releaseAt: now + Math.round(4600 * delayScale),
      frightened: false,
    },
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
    grid: buildGrid(1),
    totalPellets: countPellets(buildGrid(1)),
    pelletsLeft: countPellets(buildGrid(1)),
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
    bannerText: "",
    bannerSub: "",
    bannerUntil: 0,
    shake: 0,
    ghosts: createGhosts(0, 1),
    fruit: null as BonusFruit | null,
    fruitSpawnedCount: 0,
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
    const g = buildGrid(1);
    const total = countPellets(g);
    const s = gameRef.current;
    s.running = true;
    s.grid = g;
    s.totalPellets = total;
    s.pelletsLeft = total;
    s.score = 0;
    s.lives = 3;
    s.level = 1;
    s.pacX = 9;
    s.pacY = 15;
    s.pacDir = "left";
    s.nextDir = "left";
    s.frightUntil = 0;
    s.ghostCombo = 0;
    s.pauseUntil = now + 900;
    s.bannerText = "NIVEL 1";
    s.bannerSub = getMazeForLevel(1).name;
    s.bannerUntil = now + 1300;
    s.shake = 0;
    s.ghosts = createGhosts(now + 900, 1);
    s.fruit = null;
    s.fruitSpawnedCount = 0;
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

    const resetPositions = (now: number, lvl: number, pauseMs = 1000) => {
      const s = gameRef.current;
      s.pacX = 9;
      s.pacY = 15;
      s.pacDir = "left";
      s.nextDir = "left";
      s.frightUntil = 0;
      s.ghostCombo = 0;
      s.pauseUntil = now + pauseMs;
      s.ghosts = createGhosts(now + pauseMs, lvl);
    };

    const chooseGhostDir = (
      g: Ghost,
      tileX: number,
      tileY: number,
      isFright: boolean,
      s: typeof gameRef.current
    ): Dir4 => {
      const nonReverse = ALL_DIRS.filter((d) => {
        if (d === OPPOSITE[g.dir]) return false;
        const dv = DIR_VEC[d];
        return !isWallForGhost(s.grid, tileX + dv.dx, tileY + dv.dy, false);
      });

      const choices =
        nonReverse.length > 0
          ? nonReverse
          : ALL_DIRS.filter((d) => {
              const dv = DIR_VEC[d];
              return !isWallForGhost(s.grid, tileX + dv.dx, tileY + dv.dy, false);
            });

      if (choices.length === 0) return g.dir;
      if (choices.length === 1) return choices[0];

      if (isFright) {
        // Flee away from Pac-Man
        choices.sort((a, b) => {
          const va = DIR_VEC[a];
          const vb = DIR_VEC[b];
          const da = Math.hypot(tileX + va.dx - s.pacX, tileY + va.dy - s.pacY);
          const db = Math.hypot(tileX + vb.dx - s.pacX, tileY + vb.dy - s.pacY);
          return db - da;
        });
        return Math.random() < 0.78 ? choices[0] : choices[Math.floor(Math.random() * choices.length)];
      }

      // Personality-based targets
      let tx = s.pacX;
      let ty = s.pacY;

      if (g.id === 0) {
        // Blinky: relentless direct chaser
        tx = s.pacX;
        ty = s.pacY;
      } else if (g.id === 1) {
        // Pinky: ambushes 4 tiles ahead of Pac-Man
        tx = s.pacX + DIR_VEC[s.pacDir].dx * 4;
        ty = s.pacY + DIR_VEC[s.pacDir].dy * 4;
      } else if (g.id === 2) {
        // Inky: pincer flank using Blinky's position
        const blinky = s.ghosts[0];
        const aheadX = s.pacX + DIR_VEC[s.pacDir].dx * 2;
        const aheadY = s.pacY + DIR_VEC[s.pacDir].dy * 2;
        tx = aheadX + (aheadX - blinky.x);
        ty = aheadY + (aheadY - blinky.y);
      } else {
        // Clyde: hunts aggressively when far, circles bottom-left when very close
        const dPac = Math.hypot(tileX - s.pacX, tileY - s.pacY);
        if (dPac < 4.5) {
          tx = 1;
          ty = ROWS - 2;
        }
      }

      // Smart BFS pathfinding with high accuracy scaling with level
      const smartChance = Math.min(0.96, 0.8 + (s.level - 1) * 0.05);
      if (Math.random() < smartChance) {
        const bfsDir = findBestDirBFS(s.grid, tileX, tileY, tx, ty, choices);
        if (bfsDir) return bfsDir;
      }

      return choices[Math.floor(Math.random() * choices.length)];
    };

    let raf = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const s = gameRef.current;
      const theme = getMazeForLevel(s.level);

      // Update game physics
      if (s.running && now >= s.pauseUntil) {
        const pacSpeed = Math.min(7.2, 5.5 + (s.level - 1) * 0.3);
        s.mouthPhase += dt * 15;

        // Instant 180 reversal
        if (s.nextDir === OPPOSITE[s.pacDir]) {
          s.pacDir = s.nextDir;
        }

        // Check queued turn near tile center
        const cx = Math.round(s.pacX);
        const cy = Math.round(s.pacY);
        const nearCenter = Math.abs(s.pacX - cx) < 0.22 && Math.abs(s.pacY - cy) < 0.22;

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
        const tileCol = wrapCol(Math.round(s.pacX));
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
            s.frightUntil = now + Math.max(3600, 6500 - (s.level - 1) * 650);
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

          // Spawn bonus fruit halfway through level
          const eaten = s.totalPellets - s.pelletsLeft;
          if (
            !s.fruit &&
            ((s.fruitSpawnedCount === 0 && eaten >= Math.floor(s.totalPellets * 0.35)) ||
              (s.fruitSpawnedCount === 1 && eaten >= Math.floor(s.totalPellets * 0.72)))
          ) {
            s.fruitSpawnedCount++;
            const fruitPool = [
              { emoji: "🍒", pts: 150 },
              { emoji: "🧉", pts: 250 },
              { emoji: "⚡", pts: 350 },
            ];
            const pick = fruitPool[(s.level + s.fruitSpawnedCount - 2) % fruitPool.length];
            s.fruit = {
              x: 9,
              y: 11,
              emoji: pick.emoji,
              pts: pick.pts,
              expiresAt: now + 9500,
            };
          }

          // Level cleared!
          if (s.pelletsLeft <= 0) {
            s.level += 1;
            const bonus = 250 * s.level;
            s.score += bonus;
            setLevel(s.level);
            setScore(s.score);
            s.grid = buildGrid(s.level);
            s.totalPellets = countPellets(s.grid);
            s.pelletsLeft = s.totalPellets;
            s.fruit = null;
            s.fruitSpawnedCount = 0;
            resetPositions(now, s.level, 1400);
            s.bannerText = `NIVEL ${s.level}!`;
            s.bannerSub = `${getMazeForLevel(s.level).name} · +${bonus} PTS`;
            s.bannerUntil = now + 1800;
            playArcadeNotes(soundRef.current, [
              { freq: 523, delay: 0, dur: 0.1, type: "triangle" },
              { freq: 659, delay: 0.1, dur: 0.1, type: "triangle" },
              { freq: 784, delay: 0.2, dur: 0.1, type: "triangle" },
              { freq: 1046, delay: 0.3, dur: 0.24, type: "triangle" },
            ]);
            vibrateDevice([30, 40, 30]);
          }
        }

        // Bonus fruit check
        if (s.fruit) {
          if (now >= s.fruit.expiresAt) {
            s.fruit = null;
          } else if (Math.hypot(s.pacX - s.fruit.x, s.pacY - s.fruit.y) < 0.72) {
            const fx = OFFSET_X + s.fruit.x * TILE + TILE / 2;
            const fy = OFFSET_Y + s.fruit.y * TILE + TILE / 2;
            s.score += s.fruit.pts;
            setScore(s.score);
            spawnBurst(fx, fy, "#ffb800", 18);
            s.popups.push({ x: fx, y: fy, text: `+${s.fruit.pts}`, color: "#ffb800", life: 1.2 });
            playArcadeNotes(soundRef.current, [
              { freq: 660, delay: 0, dur: 0.08, type: "triangle" },
              { freq: 990, delay: 0.08, dur: 0.14, type: "triangle" },
            ]);
            vibrateDevice(22);
            s.fruit = null;
          }
        }

        // Expire frightened state
        if (s.frightUntil > 0 && now >= s.frightUntil) {
          s.frightUntil = 0;
          for (const g of s.ghosts) g.frightened = false;
        }

        // Update Ghosts (FIXED smooth grid crossing + BFS AI)
        for (const g of s.ghosts) {
          if (g.inHouse) {
            if (now >= g.releaseAt) {
              const targetX = 9;
              const targetY = 7;
              const exitSpd = 3.8 * dt;
              if (Math.abs(g.x - targetX) > 0.06) {
                g.x += Math.sign(targetX - g.x) * Math.min(exitSpd, Math.abs(targetX - g.x));
              } else {
                g.x = targetX;
                g.y -= exitSpd;
                if (g.y <= targetY) {
                  g.y = targetY;
                  g.inHouse = false;
                  g.frightened = now < s.frightUntil;
                  g.dir = chooseGhostDir(g, 9, 7, g.frightened, s);
                }
              }
            }
            continue;
          }

          const isFright = g.frightened && now < s.frightUntil;
          const baseGhostSpeed = Math.min(6.9, 4.75 + (s.level - 1) * 0.36 + (3 - g.id) * 0.08);
          const gSpeed = isFright ? baseGhostSpeed * 0.62 : baseGhostSpeed;

          const gv = DIR_VEC[g.dir];
          const step = gSpeed * dt;
          const prevX = g.x;
          const prevY = g.y;
          g.x += gv.dx * step;
          g.y += gv.dy * step;

          // Handle horizontal tunnel wrap first (skip turn-check on wrap frame)
          if (g.x < -0.5) {
            g.x = COLS - 0.5;
          } else if (g.x > COLS - 0.5) {
            g.x = -0.5;
          } else {
            // Strictly detect crossing a tile center in movement direction
            let crossed = false;
            let tileX = Math.round(prevX);
            let tileY = Math.round(prevY);
            let overshoot = 0;

            if (gv.dx > 0 && Math.floor(prevX) < Math.floor(g.x)) {
              crossed = true;
              tileX = Math.floor(g.x);
              tileY = Math.round(g.y);
              overshoot = g.x - tileX;
            } else if (gv.dx < 0 && Math.ceil(prevX) > Math.ceil(g.x)) {
              crossed = true;
              tileX = Math.ceil(g.x);
              tileY = Math.round(g.y);
              overshoot = tileX - g.x;
            } else if (gv.dy > 0 && Math.floor(prevY) < Math.floor(g.y)) {
              crossed = true;
              tileX = Math.round(g.x);
              tileY = Math.floor(g.y);
              overshoot = g.y - tileY;
            } else if (gv.dy < 0 && Math.ceil(prevY) > Math.ceil(g.y)) {
              crossed = true;
              tileX = Math.round(g.x);
              tileY = Math.ceil(g.y);
              overshoot = tileY - g.y;
            }

            // Safety check if ghost somehow faces a wall immediately
            const aheadBlocked = isWallForGhost(
              s.grid,
              gv.dx > 0 ? Math.ceil(g.x) : gv.dx < 0 ? Math.floor(g.x) : Math.round(g.x),
              gv.dy > 0 ? Math.ceil(g.y) : gv.dy < 0 ? Math.floor(g.y) : Math.round(g.y),
              false
            );

            if (crossed || aheadBlocked) {
              const snapX = crossed ? tileX : Math.round(prevX);
              const snapY = crossed ? tileY : Math.round(prevY);
              g.x = snapX;
              g.y = snapY;

              const nextDir = chooseGhostDir(g, snapX, snapY, isFright, s);
              g.dir = nextDir;

              // Carry over remaining movement into chosen direction
              const ndv = DIR_VEC[nextDir];
              if (
                overshoot > 0 &&
                !isWallForGhost(s.grid, snapX + ndv.dx, snapY + ndv.dy, false)
              ) {
                g.x += ndv.dx * overshoot;
                g.y += ndv.dy * overshoot;
              }
            }
          }

          // Check Pac-Man vs Ghost collision
          const dist = Math.hypot(g.x - s.pacX, g.y - s.pacY);
          if (dist < 0.72) {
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
              g.releaseAt = now + 2200;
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
                resetPositions(now, s.level, 1000);
                s.bannerText = "¡PREPARADO!";
                s.bannerSub = `TE QUEDAN ${s.lives} ${s.lives === 1 ? "VIDA" : "VIDAS"}`;
                s.bannerUntil = now + 1000;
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

      // Subtle arena glow
      ctx.fillStyle = "rgba(0, 194, 255, 0.04)";
      ctx.fillRect(OFFSET_X, OFFSET_Y, COLS * TILE, ROWS * TILE);

      // Draw Maze
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const ch = s.grid[r][c];
          const x = OFFSET_X + c * TILE;
          const y = OFFSET_Y + r * TILE;

          if (ch === "#") {
            ctx.fillStyle = theme.wallFill;
            ctx.beginPath();
            ctx.roundRect(x + 1.5, y + 1.5, TILE - 3, TILE - 3, 5);
            ctx.fill();
            ctx.strokeStyle = theme.wallStroke;
            ctx.lineWidth = 1.4;
            ctx.stroke();
          } else if (ch === "-") {
            ctx.fillStyle = "#f472b6";
            ctx.fillRect(x + 1, y + TILE / 2 - 2, TILE - 2, 4);
          } else if (ch === ".") {
            ctx.fillStyle = theme.pelletColor;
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

      // Draw Bonus Fruit
      if (s.fruit) {
        const fx = OFFSET_X + s.fruit.x * TILE + TILE / 2;
        const fy = OFFSET_Y + s.fruit.y * TILE + TILE / 2 + Math.sin(now * 0.01) * 2;
        ctx.fillStyle = "rgba(255, 184, 0, 0.25)";
        ctx.beginPath();
        ctx.arc(fx, fy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "17px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(s.fruit.emoji, fx, fy + 1);
      }

      // Draw Top-Down Animated Dongfeng Nammi 330 EU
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
      const powerActive = now < s.frightUntil;
      drawTopDownNammi(ctx, px, py, angleBase, s.mouthPhase, powerActive, s.running);

      // Draw Ghosts
      const frightRemaining = s.frightUntil - now;
      const flashWhite = frightRemaining > 0 && frightRemaining < 1800 && Math.floor(now / 150) % 2 === 0;

      for (const g of s.ghosts) {
        const gx = OFFSET_X + g.x * TILE + TILE / 2;
        const gy = OFFSET_Y + g.y * TILE + TILE / 2;
        const isFright = g.frightened && frightRemaining > 0;
        const bodyColor = isFright ? (flashWhite ? "#ffffff" : "#2563eb") : g.color;

        ctx.fillStyle = bodyColor;
        ctx.beginPath();
        ctx.arc(gx, gy - 1.5, 8.6, Math.PI, 0, false);
        ctx.lineTo(gx + 8.6, gy + 8);
        const wave = Math.sin(now * 0.016 + g.id) > 0 ? 1.5 : -1.5;
        ctx.lineTo(gx + 5, gy + 5.5 + wave * 0.4);
        ctx.lineTo(gx + 1.5, gy + 8);
        ctx.lineTo(gx - 1.5, gy + 5.5 - wave * 0.4);
        ctx.lineTo(gx - 5, gy + 8);
        ctx.lineTo(gx - 8.6, gy + 6);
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

      // Level / Ready banner
      if (s.running && now < s.bannerUntil) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
        ctx.strokeStyle = "#c4ff00";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(70, 224, 260, 62, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#c4ff00";
        ctx.font = "800 20px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(s.bannerText, CANVAS_W / 2, 246);

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 11px monospace";
        ctx.fillText(s.bannerSub, CANVAS_W / 2, 269);
      }

      // Footer info strip inside canvas
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.font = "700 10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`NIVEL ${s.level} · ${theme.name} · QUEDAN ${s.pelletsLeft} PUNTOS`, CANVAS_W / 2, CANVAS_H - 8);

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
            <div className="hud-pill" style={{ background: "var(--cyan)" }}>
              NV {level}
            </div>
            <div className="hud-pill" style={{ background: "#fecdd3" }}>
              {"❤️".repeat(Math.max(0, lives)) || "💀"}
            </div>
            <div className="hud-pill" style={{ background: "var(--volt)" }}>
              🏆 {lb.bestScore}
            </div>
          </div>

          {gameState === "idle" && (
            <div className="game-overlay">
              <div className="nammi-badge-float" aria-hidden="true">
                <svg width="96" height="48" viewBox="0 0 96 48" fill="none">
                  {/* Electric beam in front of Nammi */}
                  <path d="M82 25 L95 14 L95 36 Z" fill="rgba(0, 194, 255, 0.35)" />
                  <path
                    d="M14 33 C14 21, 26 9, 44 9 L62 9 C73 9, 81 18, 82 28 L84 33 C84 37, 81 38, 77 38 L18 38 C15 38, 14 36, 14 33 Z"
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth="3"
                  />
                  <path
                    d="M29 22 C32 14, 41 13, 56 13 L65 13 C70 13, 74 17, 76 22 Z"
                    fill="#0f172a"
                  />
                  <line x1="32" y1="32" x2="64" y2="32" stroke="#d89b82" strokeWidth="3.2" strokeLinecap="round" />
                  <line x1="77" y1="26" x2="84" y2="26" stroke="#00c2ff" strokeWidth="3.6" strokeLinecap="round" />
                  <circle cx="29" cy="38" r="7" fill="#0f172a" stroke="#ffffff" strokeWidth="2.2" />
                  <circle cx="68" cy="38" r="7" fill="#0f172a" stroke="#ffffff" strokeWidth="2.2" />
                </svg>
              </div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 800 }}>
                NAMMI PAC-MAN ⚡
              </h3>
              <p style={{ color: "var(--ink-soft)", fontSize: "0.9rem", maxWidth: 280 }}>
                Manejá el <strong>Dongfeng Nammi</strong> por 3 laberintos, agarrá los{" "}
                <strong>orbes grandes</strong> para cazar fantasmas y atrapá bonus 🍒🧉.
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
            <span className="hud-pill">🍒 Bonus +150..350</span>
          </div>
        )}
      </div>

      {!fullscreen && (
        <ArcadeRankingCard
          gameId="pacman"
          ranking={lb.ranking}
          playerName={playerName}
          onChangePlayer={lb.handleChangePlayer}
          isOnline={lb.isOnline}
        />
      )}
    </div>
  );
}
