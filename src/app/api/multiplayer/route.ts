import { NextRequest, NextResponse } from "next/server";
import {
  DUELO_ROUNDS,
  PLAYER_AVATARS,
  TriviaCategory,
  TriviaQuestion,
  pickTriviaQuestions,
} from "@/lib/multiplayerData";
import { checkUpstashLimitAndAlert, detectAndReportError } from "@/lib/adminAlerts";
import { getRedis, isEconomyMode, trackRedisOps } from "@/lib/redis";
import { incrementSiteStat } from "@/lib/siteStats";

export const dynamic = "force-dynamic";

export type MultiplayerMode = "trivia" | "duelo";
export type RoomPhase = "lobby" | "playing" | "round_result" | "finished";

export interface RoomPlayer {
  id: string;
  name: string;
  avatar: string;
  ready: boolean;
  score: number;
  lastRoundPoints: number;
  lastRoundMetric: string;
  lastSeenAt: number;
}

export interface TriviaSubmission {
  answerIdx: number;
  answeredAt: number;
  correct: boolean;
  points: number;
}

export interface DueloSubmission {
  value: number;
  display: string;
  done: boolean;
  points?: number;
}

export interface MultiplayerRoom {
  code: string;
  hostId: string;
  mode: MultiplayerMode;
  triviaCategory: TriviaCategory;
  phase: RoomPhase;
  roundIndex: number;
  totalRounds: number;
  roundStartedAt: number;
  roundEndsAt: number;
  roundSeed: number;
  players: RoomPlayer[];
  questions: TriviaQuestion[];
  triviaAnswers: Record<string, TriviaSubmission>;
  dueloScores: Record<string, DueloSubmission>;
  createdAt: number;
  updatedAt: number;
}

const ROOM_TTL_SECONDS = 60 * 60; // 1 hour auto-expire
const MAX_PLAYERS = 4;
const TRIVIA_ROUND_MS = 14_000;
const TRIVIA_ROUNDS = 7;

function roomKey(code: string): string {
  return `jm:mp:v1:room:${code.toUpperCase()}`;
}

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function sanitizeName(name: string): string {
  return name.replace(/[<>]/g, "").trim().slice(0, 18) || "Pasajero";
}

function finalizeTriviaRound(room: MultiplayerRoom): boolean {
  if (room.phase !== "playing" || room.mode !== "trivia") return false;
  const now = Date.now();
  const allAnswered =
    room.players.length > 0 && room.players.every((p) => Boolean(room.triviaAnswers[p.id]));
  const expired = now >= room.roundEndsAt;

  if (!allAnswered && !expired) return false;

  for (const p of room.players) {
    const sub = room.triviaAnswers[p.id];
    if (sub) {
      p.score += sub.points;
      p.lastRoundPoints = sub.points;
      p.lastRoundMetric = sub.correct ? `✅ +${sub.points}` : "❌ 0 pts";
    } else {
      p.lastRoundPoints = 0;
      p.lastRoundMetric = "⏱️ Sin respuesta";
    }
  }

  room.phase = "round_result";
  room.updatedAt = now;
  return true;
}

function finalizeDueloRound(room: MultiplayerRoom): boolean {
  if (room.phase !== "playing" || room.mode !== "duelo") return false;
  const now = Date.now();
  const spec = DUELO_ROUNDS[room.roundIndex];
  if (!spec) return false;

  const allDone =
    room.players.length > 0 &&
    room.players.every((p) => Boolean(room.dueloScores[p.id]?.done));
  const expired = now >= room.roundEndsAt + 1200; // 1.2s grace for client submit

  if (!allDone && !expired) return false;

  // Rank players for this round
  const scored = room.players.map((p) => {
    const sub = room.dueloScores[p.id];
    const hasSub = Boolean(sub);
    const val = hasSub ? sub.value : spec.higherIsBetter ? -999999 : 999999;
    return { player: p, val, display: sub?.display || "—", hasSub };
  });

  scored.sort((a, b) => (spec.higherIsBetter ? b.val - a.val : a.val - b.val));

  const podiumPoints = [1000, 700, 450, 250];
  scored.forEach((entry, idx) => {
    const pts = entry.hasSub ? podiumPoints[Math.min(idx, podiumPoints.length - 1)] : 100;
    entry.player.score += pts;
    entry.player.lastRoundPoints = pts;
    entry.player.lastRoundMetric = entry.display;
    if (room.dueloScores[entry.player.id]) {
      room.dueloScores[entry.player.id].points = pts;
    }
  });

  room.phase = "round_result";
  room.updatedAt = now;
  return true;
}

function sanitizeRoomForClient(room: MultiplayerRoom) {
  // Hide correctIdx for upcoming/current Trivia question while still in "playing" phase
  const safeQuestions = room.questions.map((q, idx) => {
    const reveal =
      room.phase === "round_result" || room.phase === "finished" || idx < room.roundIndex;
    return reveal ? q : { ...q, correctIdx: -1 };
  });
  return {
    ...room,
    questions: safeQuestions,
    serverNow: Date.now(),
  };
}

export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get("code") || "").trim().toUpperCase();
  if (!code || code.length !== 4) {
    return NextResponse.json({ error: "Código de sala inválido" }, { status: 400 });
  }

  const redis = getRedis();
  if (!redis || isEconomyMode()) {
    return NextResponse.json(
      { error: "Multijugador pausado temporalmente (Upstash no disponible)" },
      { status: 503 }
    );
  }

  try {
    const room = await redis.get<MultiplayerRoom>(roomKey(code));
    void trackRedisOps(1, checkUpstashLimitAndAlert);
    if (!room) {
      return NextResponse.json({ error: "No encontramos esa sala (puede haber expirado)" }, { status: 404 });
    }

    let changed = false;
    if (room.mode === "trivia") changed = finalizeTriviaRound(room);
    else changed = finalizeDueloRound(room);

    if (changed) {
      await redis.set(roomKey(code), room, { ex: ROOM_TTL_SECONDS });
      void trackRedisOps(1, checkUpstashLimitAndAlert);
    }

    return NextResponse.json({ room: sanitizeRoomForClient(room) });
  } catch (err) {
    await detectAndReportError("api/multiplayer:GET", err);
    return NextResponse.json({ error: "Error leyendo la sala" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const redis = getRedis();
  if (!redis || isEconomyMode()) {
    return NextResponse.json(
      { error: "Multijugador no disponible en este momento" },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      action?: string;
      code?: string;
      playerId?: string;
      name?: string;
      avatar?: string;
      mode?: MultiplayerMode;
      triviaCategory?: TriviaCategory;
      answerIdx?: number;
      value?: number;
      display?: string;
      done?: boolean;
    };

    const action = body.action || "";
    const now = Date.now();

    // CREATE ROOM
    if (action === "create") {
      const playerId = body.playerId || `pl_${now}_${Math.random().toString(36).slice(2, 6)}`;
      const name = sanitizeName(body.name || "Anfitrión");
      const avatar = body.avatar || PLAYER_AVATARS[0];
      const mode: MultiplayerMode = body.mode === "duelo" ? "duelo" : "trivia";
      const triviaCategory: TriviaCategory = body.triviaCategory || "mix";

      let code = generateRoomCode();
      for (let i = 0; i < 5; i++) {
        const exists = await redis.exists(roomKey(code));
        if (!exists) break;
        code = generateRoomCode();
      }

      const room: MultiplayerRoom = {
        code,
        hostId: playerId,
        mode,
        triviaCategory,
        phase: "lobby",
        roundIndex: 0,
        totalRounds: mode === "trivia" ? TRIVIA_ROUNDS : DUELO_ROUNDS.length,
        roundStartedAt: 0,
        roundEndsAt: 0,
        roundSeed: Math.floor(Math.random() * 100_000),
        players: [
          {
            id: playerId,
            name,
            avatar,
            ready: true,
            score: 0,
            lastRoundPoints: 0,
            lastRoundMetric: "",
            lastSeenAt: now,
          },
        ],
        questions: [],
        triviaAnswers: {},
        dueloScores: {},
        createdAt: now,
        updatedAt: now,
      };

      await redis.set(roomKey(code), room, { ex: ROOM_TTL_SECONDS });
      void incrementSiteStat("mp_rooms", 1);
      void trackRedisOps(2, checkUpstashLimitAndAlert);
      return NextResponse.json({ room: sanitizeRoomForClient(room), playerId });
    }

    const code = (body.code || "").trim().toUpperCase();
    if (!code || code.length !== 4) {
      return NextResponse.json({ error: "Código de sala inválido" }, { status: 400 });
    }

    const room = await redis.get<MultiplayerRoom>(roomKey(code));
    void trackRedisOps(1, checkUpstashLimitAndAlert);
    if (!room) {
      return NextResponse.json({ error: "Sala no encontrada o expirada" }, { status: 404 });
    }

    const playerId = body.playerId || "";

    // JOIN ROOM
    if (action === "join") {
      const pid = playerId || `pl_${now}_${Math.random().toString(36).slice(2, 6)}`;
      const existing = room.players.find((p) => p.id === pid);
      if (!existing) {
        if (room.phase !== "lobby") {
          return NextResponse.json(
            { error: "La partida ya arrancó. Esperá la revancha o creá otra sala." },
            { status: 409 }
          );
        }
        if (room.players.length >= MAX_PLAYERS) {
          return NextResponse.json(
            { error: "La sala ya está llena (máximo 4 jugadores)" },
            { status: 409 }
          );
        }
        const usedAvatars = new Set(room.players.map((p) => p.avatar));
        const fallbackAvatar =
          PLAYER_AVATARS.find((a) => !usedAvatars.has(a)) || PLAYER_AVATARS[room.players.length % PLAYER_AVATARS.length];
        room.players.push({
          id: pid,
          name: sanitizeName(body.name || `Amigo ${room.players.length + 1}`),
          avatar: body.avatar || fallbackAvatar,
          ready: false,
          score: 0,
          lastRoundPoints: 0,
          lastRoundMetric: "",
          lastSeenAt: now,
        });
      } else {
        existing.lastSeenAt = now;
        if (body.name) existing.name = sanitizeName(body.name);
        if (body.avatar) existing.avatar = body.avatar;
      }

      room.updatedAt = now;
      await redis.set(roomKey(code), room, { ex: ROOM_TTL_SECONDS });
      void trackRedisOps(1, checkUpstashLimitAndAlert);
      return NextResponse.json({ room: sanitizeRoomForClient(room), playerId: pid });
    }

    // TOGGLE READY
    if (action === "ready") {
      const p = room.players.find((pl) => pl.id === playerId);
      if (p) {
        p.ready = !p.ready;
        p.lastSeenAt = now;
        room.updatedAt = now;
        await redis.set(roomKey(code), room, { ex: ROOM_TTL_SECONDS });
        void trackRedisOps(1, checkUpstashLimitAndAlert);
      }
      return NextResponse.json({ room: sanitizeRoomForClient(room) });
    }

    // HOST UPDATES CONFIG (MODE / CATEGORY)
    if (action === "config" && room.hostId === playerId && room.phase === "lobby") {
      if (body.mode === "trivia" || body.mode === "duelo") {
        room.mode = body.mode;
        room.totalRounds = body.mode === "trivia" ? TRIVIA_ROUNDS : DUELO_ROUNDS.length;
      }
      if (body.triviaCategory) {
        room.triviaCategory = body.triviaCategory;
      }
      room.updatedAt = now;
      await redis.set(roomKey(code), room, { ex: ROOM_TTL_SECONDS });
      void trackRedisOps(1, checkUpstashLimitAndAlert);
      return NextResponse.json({ room: sanitizeRoomForClient(room) });
    }

    // START GAME (Host only, requires >= 2 players)
    if (action === "start" && room.hostId === playerId && room.phase === "lobby") {
      if (room.players.length < 2) {
        return NextResponse.json(
          { error: "Necesitás al menos 2 amigos conectados en la sala para empezar" },
          { status: 400 }
        );
      }
      for (const p of room.players) {
        p.score = 0;
        p.lastRoundPoints = 0;
        p.lastRoundMetric = "";
      }
      room.roundIndex = 0;
      room.triviaAnswers = {};
      room.dueloScores = {};
      room.roundSeed = Math.floor(Math.random() * 100_000);

      if (room.mode === "trivia") {
        room.questions = pickTriviaQuestions(room.triviaCategory, TRIVIA_ROUNDS);
        room.totalRounds = room.questions.length;
        room.roundStartedAt = now;
        room.roundEndsAt = now + TRIVIA_ROUND_MS;
      } else {
        room.questions = [];
        room.totalRounds = DUELO_ROUNDS.length;
        room.roundStartedAt = now;
        room.roundEndsAt = now + DUELO_ROUNDS[0].durationMs;
      }

      room.phase = "playing";
      room.updatedAt = now;
      await redis.set(roomKey(code), room, { ex: ROOM_TTL_SECONDS });
      void incrementSiteStat("mp_matches", 1);
      void trackRedisOps(1, checkUpstashLimitAndAlert);
      return NextResponse.json({ room: sanitizeRoomForClient(room) });
    }

    // SUBMIT TRIVIA ANSWER
    if (action === "submit_trivia" && room.phase === "playing" && room.mode === "trivia") {
      const q = room.questions[room.roundIndex];
      if (q && !room.triviaAnswers[playerId] && room.players.some((p) => p.id === playerId)) {
        const answerIdx = Number(body.answerIdx);
        const correct = answerIdx === q.correctIdx;
        const elapsed = Math.max(0, now - room.roundStartedAt);
        const speedRatio = Math.max(0, 1 - elapsed / TRIVIA_ROUND_MS);
        const points = correct ? Math.round(500 + speedRatio * 500) : 0;

        room.triviaAnswers[playerId] = {
          answerIdx,
          answeredAt: now,
          correct,
          points,
        };

        finalizeTriviaRound(room);
        room.updatedAt = now;
        await redis.set(roomKey(code), room, { ex: ROOM_TTL_SECONDS });
        void trackRedisOps(1, checkUpstashLimitAndAlert);
      }
      return NextResponse.json({ room: sanitizeRoomForClient(room) });
    }

    // SUBMIT / UPDATE DUELO SCORE
    if (action === "submit_duelo" && room.phase === "playing" && room.mode === "duelo") {
      if (room.players.some((p) => p.id === playerId)) {
        const prev = room.dueloScores[playerId];
        if (!prev?.done) {
          room.dueloScores[playerId] = {
            value: Number(body.value) || 0,
            display: String(body.display || "").slice(0, 24),
            done: Boolean(body.done),
          };
          finalizeDueloRound(room);
          room.updatedAt = now;
          await redis.set(roomKey(code), room, { ex: ROOM_TTL_SECONDS });
          void trackRedisOps(1, checkUpstashLimitAndAlert);
        }
      }
      return NextResponse.json({ room: sanitizeRoomForClient(room) });
    }

    // NEXT ROUND (Host or any player if waiting)
    if (action === "next_round" && room.phase === "round_result") {
      if (room.roundIndex + 1 >= room.totalRounds) {
        room.phase = "finished";
      } else {
        room.roundIndex += 1;
        room.triviaAnswers = {};
        room.dueloScores = {};
        room.roundSeed = Math.floor(Math.random() * 100_000);
        room.roundStartedAt = now;
        room.roundEndsAt =
          room.mode === "trivia"
            ? now + TRIVIA_ROUND_MS
            : now + (DUELO_ROUNDS[room.roundIndex]?.durationMs || 10_000);
        room.phase = "playing";
      }
      room.updatedAt = now;
      await redis.set(roomKey(code), room, { ex: ROOM_TTL_SECONDS });
      void trackRedisOps(1, checkUpstashLimitAndAlert);
      return NextResponse.json({ room: sanitizeRoomForClient(room) });
    }

    // REMATCH (back to lobby keeping everyone connected)
    if (action === "rematch" && (room.phase === "finished" || room.hostId === playerId)) {
      room.phase = "lobby";
      room.roundIndex = 0;
      room.triviaAnswers = {};
      room.dueloScores = {};
      for (const p of room.players) {
        p.score = 0;
        p.lastRoundPoints = 0;
        p.lastRoundMetric = "";
        p.ready = p.id === room.hostId;
      }
      room.updatedAt = now;
      await redis.set(roomKey(code), room, { ex: ROOM_TTL_SECONDS });
      void trackRedisOps(1, checkUpstashLimitAndAlert);
      return NextResponse.json({ room: sanitizeRoomForClient(room) });
    }

    // LEAVE ROOM
    if (action === "leave") {
      room.players = room.players.filter((p) => p.id !== playerId);
      if (room.players.length === 0) {
        await redis.del(roomKey(code));
      } else {
        if (room.hostId === playerId) {
          room.hostId = room.players[0].id;
          room.players[0].ready = true;
        }
        room.updatedAt = now;
        await redis.set(roomKey(code), room, { ex: ROOM_TTL_SECONDS });
      }
      void trackRedisOps(1, checkUpstashLimitAndAlert);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ room: sanitizeRoomForClient(room) });
  } catch (err) {
    await detectAndReportError("api/multiplayer:POST", err);
    return NextResponse.json({ error: "Error procesando acción de sala" }, { status: 500 });
  }
}
