"use client";

export type GameId = "rambla" | "pacman" | "flappy" | "snake" | "bricks";

export interface RankingEntry {
  id: string;
  name: string;
  score: number;
  rank: string;
  isCurrentSession?: boolean;
}

export interface GameMeta {
  id: GameId;
  title: string;
  shortTitle: string;
  emoji: string;
  controlHint: string;
  tag: string;
  accent: string;
  rankingKey: string;
  bestKey: string;
  whatsappVerb: string;
  defaultRanking: RankingEntry[];
  getRankTitle: (pts: number) => string;
}

export const SESSION_NAME_KEY = "jm_nammi_player_session";

export const GAMES_META: Record<GameId, GameMeta> = {
  rambla: {
    id: "rambla",
    title: "RAMBLA RUSH",
    shortTitle: "Rambla Rush",
    emoji: "🚗",
    controlHint: "PANTALLA DIVIDIDA",
    tag: "Carreras",
    accent: "#c4ff00",
    rankingKey: "jm_nammi_ranking_v1",
    bestKey: "jm_nammi_best",
    whatsappVerb: "manejando el Nammi en Rambla Rush",
    defaultRanking: [
      { id: "seed-1", name: "José M. (Chofer)", score: 1250, rank: "⚡ Copiloto Turbo VIP" },
      { id: "seed-2", name: "Martina G.", score: 840, rank: "⚡ Copiloto Turbo VIP" },
      { id: "seed-3", name: "Fede R.", score: 520, rank: "🧉 Pasajero 5 Estrellas" },
    ],
    getRankTitle: (pts: number) => {
      if (pts >= 1500) return "🏆 Leyenda del Nammi";
      if (pts >= 700) return "⚡ Copiloto Turbo VIP";
      if (pts >= 250) return "🧉 Pasajero 5 Estrellas";
      return "🚗 Recién Subido";
    },
  },
  pacman: {
    id: "pacman",
    title: "NAMMI PAC-MAN",
    shortTitle: "Pac-Man",
    emoji: "🟡",
    controlHint: "DESLIZÁ O D-PAD",
    tag: "Laberinto",
    accent: "#ffb800",
    rankingKey: "jm_arcade_pacman_ranking_v1",
    bestKey: "jm_arcade_pacman_best",
    whatsappVerb: "jugando Pac-Man en el Nammi",
    defaultRanking: [
      { id: "pm-1", name: "José M. (Chofer)", score: 2400, rank: "👻 Cazafantasmas PRO" },
      { id: "pm-2", name: "Sofía L.", score: 1580, rank: "⚡ Come-Rayos VIP" },
      { id: "pm-3", name: "Diego M.", score: 920, rank: "🟡 Clásico Arcade" },
    ],
    getRankTitle: (pts: number) => {
      if (pts >= 3000) return "🏆 Rey del Laberinto";
      if (pts >= 1800) return "👻 Cazafantasmas PRO";
      if (pts >= 900) return "⚡ Come-Rayos VIP";
      return "🟡 Recién Arrancado";
    },
  },
  flappy: {
    id: "flappy",
    title: "FLAPPY NAMMI",
    shortTitle: "Flappy Bird",
    emoji: "🐦",
    controlHint: "1 TOQUE PARA VOLAR",
    tag: "1 Toque",
    accent: "#00c2ff",
    rankingKey: "jm_arcade_flappy_ranking_v1",
    bestKey: "jm_arcade_flappy_best",
    whatsappVerb: "volando en Flappy Nammi",
    defaultRanking: [
      { id: "fl-1", name: "José M. (Chofer)", score: 28, rank: "🦅 Piloto de la Rambla" },
      { id: "fl-2", name: "Camila P.", score: 17, rank: "⚡ Vuelo Eléctrico" },
      { id: "fl-3", name: "Lucas V.", score: 9, rank: "🐦 Primer Vuelo" },
    ],
    getRankTitle: (pts: number) => {
      if (pts >= 40) return "🏆 Leyenda del Cielo";
      if (pts >= 22) return "🦅 Piloto de la Rambla";
      if (pts >= 10) return "⚡ Vuelo Eléctrico";
      return "🐦 Primer Vuelo";
    },
  },
  snake: {
    id: "snake",
    title: "VIBORITA MATE",
    shortTitle: "Viborita",
    emoji: "🐍",
    controlHint: "DESLIZÁ O D-PAD",
    tag: "Retro",
    accent: "#84cc16",
    rankingKey: "jm_arcade_snake_ranking_v1",
    bestKey: "jm_arcade_snake_best",
    whatsappVerb: "jugando a la Viborita Mate",
    defaultRanking: [
      { id: "sn-1", name: "José M. (Chofer)", score: 340, rank: "🐍 Anaconda del Este" },
      { id: "sn-2", name: "Valen C.", score: 210, rank: "🧉 Cebador Turbo" },
      { id: "sn-3", name: "Nico B.", score: 120, rank: "⚡ Víbora Eléctrica" },
    ],
    getRankTitle: (pts: number) => {
      if (pts >= 450) return "🏆 Cobra Legendaria";
      if (pts >= 260) return "🐍 Anaconda del Este";
      if (pts >= 130) return "🧉 Cebador Turbo";
      return "🐍 Viborita Inicial";
    },
  },
  bricks: {
    id: "bricks",
    title: "ROMPE BLOQUES EV",
    shortTitle: "Bloques",
    emoji: "🧱",
    controlHint: "ARRASTRÁ LA BARRA",
    tag: "Arcade",
    accent: "#ff5c39",
    rankingKey: "jm_arcade_bricks_ranking_v1",
    bestKey: "jm_arcade_bricks_best",
    whatsappVerb: "rompiendo bloques en el Nammi",
    defaultRanking: [
      { id: "br-1", name: "José M. (Chofer)", score: 1850, rank: "🔥 Demoledor Turbo" },
      { id: "br-2", name: "Agus T.", score: 1120, rank: "⚡ Rebote Maestro" },
      { id: "br-3", name: "Mati S.", score: 640, rank: "🧱 Rompe Bloques" },
    ],
    getRankTitle: (pts: number) => {
      if (pts >= 2500) return "🏆 Maestro Arkanoid";
      if (pts >= 1400) return "🔥 Demoledor Turbo";
      if (pts >= 700) return "⚡ Rebote Maestro";
      return "🧱 Calentando Motores";
    },
  },
};

export const GAMES_ORDER: GameId[] = ["rambla", "pacman", "flappy", "snake", "bricks"];

export interface ArcadeGameProps {
  soundOn: boolean;
  onToggleSound: () => void;
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  onBestScoreChange?: (gameId: GameId, best: number) => void;
}

// Singleton AudioContext para evitar fugas en navegadores móviles
let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!sharedAudioCtx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      sharedAudioCtx = new AC();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function playArcadeTone(
  soundOn: boolean,
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.08,
  endFreq?: number
) {
  if (!soundOn) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch {
    // ignore audio errors
  }
}

export function playArcadeNotes(
  soundOn: boolean,
  notes: Array<{ freq: number; delay: number; dur: number; type?: OscillatorType; vol?: number }>
) {
  if (!soundOn) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const base = ctx.currentTime;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.type || "triangle";
      osc.frequency.setValueAtTime(n.freq, base + n.delay);
      gain.gain.setValueAtTime(n.vol ?? 0.075, base + n.delay);
      gain.gain.exponentialRampToValueAtTime(0.001, base + n.delay + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(base + n.delay);
      osc.stop(base + n.delay + n.dur + 0.01);
    }
  } catch {
    // ignore
  }
}

export function vibrateDevice(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore
    }
  }
}

export function loadBestScore(gameId: GameId): number {
  if (typeof window === "undefined") return 0;
  try {
    return Number(localStorage.getItem(GAMES_META[gameId].bestKey) || "0") || 0;
  } catch {
    return 0;
  }
}

export function persistBestScore(gameId: GameId, score: number): number {
  const prev = loadBestScore(gameId);
  const next = Math.max(prev, score);
  try {
    localStorage.setItem(GAMES_META[gameId].bestKey, String(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadRanking(gameId: GameId): RankingEntry[] {
  const meta = GAMES_META[gameId];
  if (typeof window === "undefined") return meta.defaultRanking;
  try {
    const raw = localStorage.getItem(meta.rankingKey);
    if (raw) {
      const parsed = JSON.parse(raw) as RankingEntry[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return meta.defaultRanking;
}

export function upsertRanking(
  gameId: GameId,
  prev: RankingEntry[],
  name: string,
  finalScore: number
): { list: RankingEntry[]; pos: number | null } {
  const meta = GAMES_META[gameId];
  const cleanName = name.trim().slice(0, 22);
  if (!cleanName) return { list: prev, pos: null };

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
            rank: meta.getRankTitle(bestForPlayer),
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
        rank: meta.getRankTitle(finalScore),
        isCurrentSession: true,
      },
    ];
  }

  updated.sort((a, b) => b.score - a.score);
  const topList = updated.slice(0, 8);
  const posIdx = topList.findIndex((e) => e.name.toLowerCase() === normalized);

  try {
    localStorage.setItem(meta.rankingKey, JSON.stringify(topList));
  } catch {
    // ignore
  }

  return { list: topList, pos: posIdx >= 0 ? posIdx + 1 : null };
}

export function getSessionPlayerName(): string {
  if (typeof window === "undefined") return "";
  try {
    return sessionStorage.getItem(SESSION_NAME_KEY) || "";
  } catch {
    return "";
  }
}

export function saveSessionPlayerName(name: string) {
  try {
    if (name.trim()) {
      sessionStorage.setItem(SESSION_NAME_KEY, name.trim());
    } else {
      sessionStorage.removeItem(SESSION_NAME_KEY);
    }
  } catch {
    // ignore
  }
}
