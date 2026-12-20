import { NextRequest, NextResponse } from "next/server";
import { GAMES_META, GameId, RankingEntry } from "@/components/games/arcadeUtils";
import { checkUpstashLimitAndAlert, detectAndReportError } from "@/lib/adminAlerts";
import { getRedis, isEconomyMode, trackRedisOps } from "@/lib/redis";
import { STATS_HASH_KEY } from "@/lib/siteStats";

export const dynamic = "force-dynamic";

const VALID_GAMES = new Set<GameId>(["rambla", "pacman", "flappy", "snake", "bricks"]);

const MAX_SANE_SCORE: Record<GameId, number> = {
  rambla: 100_000,
  pacman: 200_000,
  flappy: 5_000,
  snake: 25_000,
  bricks: 200_000,
};

function scoresKey(gameId: GameId) {
  return `jm:rank:v1:${gameId}:scores`;
}

function namesKey(gameId: GameId) {
  return `jm:rank:v1:${gameId}:names`;
}

async function fetchTopRanking(gameId: GameId): Promise<{
  entries: RankingEntry[];
  online: boolean;
}> {
  const meta = GAMES_META[gameId];
  const redis = getRedis();
  if (!redis || isEconomyMode()) {
    return { entries: meta.defaultRanking, online: false };
  }

  try {
    // Upstash zrange with rev + withScores returns alternating [member, score, ...]
    const raw = await redis.zrange<(string | number)[]>(scoresKey(gameId), 0, 9, {
      rev: true,
      withScores: true,
    });
    void trackRedisOps(1, checkUpstashLimitAndAlert);

    if (!raw || raw.length === 0) {
      // Seed defaults cleanly in Redis on first read
      const pipe = redis.pipeline();
      for (const seed of meta.defaultRanking) {
        const norm = seed.name.toLowerCase();
        pipe.zadd(scoresKey(gameId), { score: seed.score, member: norm });
        pipe.hset(namesKey(gameId), { [norm]: seed.name });
      }
      await pipe.exec();
      void trackRedisOps(meta.defaultRanking.length * 2, checkUpstashLimitAndAlert);
      return { entries: meta.defaultRanking, online: true };
    }

    const members: string[] = [];
    const pairs: Array<{ member: string; score: number }> = [];
    for (let i = 0; i < raw.length; i += 2) {
      const member = String(raw[i]);
      const score = Number(raw[i + 1]) || 0;
      members.push(member);
      pairs.push({ member, score });
    }

    const displayNames =
      members.length > 0
        ? (await redis.hmget<Record<string, string>>(namesKey(gameId), ...members)) || {}
        : {};
    void trackRedisOps(1, checkUpstashLimitAndAlert);

    const entries: RankingEntry[] = pairs.slice(0, 8).map((p, idx) => {
      const display = displayNames[p.member] || p.member;
      return {
        id: `online-${gameId}-${idx}-${p.member}`,
        name: display,
        score: Math.floor(p.score),
        rank: meta.getRankTitle(p.score),
      };
    });

    return { entries, online: true };
  } catch (err) {
    await detectAndReportError("api/rankings:GET", err);
    return { entries: meta.defaultRanking, online: false };
  }
}

export async function GET(req: NextRequest) {
  const gameParam = req.nextUrl.searchParams.get("game") as GameId | null;
  if (!gameParam || !VALID_GAMES.has(gameParam)) {
    return NextResponse.json({ error: "Juego inválido" }, { status: 400 });
  }

  const result = await fetchTopRanking(gameParam);
  return NextResponse.json({
    gameId: gameParam,
    online: result.online,
    entries: result.entries,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      gameId?: string;
      name?: string;
      score?: number;
    };

    const gameId = body.gameId as GameId;
    if (!gameId || !VALID_GAMES.has(gameId)) {
      return NextResponse.json({ error: "Juego inválido" }, { status: 400 });
    }

    const cleanName = String(body.name || "")
      .replace(/[<>]/g, "")
      .trim()
      .slice(0, 22);
    const cleanScore = Math.max(0, Math.min(MAX_SANE_SCORE[gameId], Math.floor(Number(body.score) || 0)));

    if (!cleanName) {
      return NextResponse.json({ error: "Nombre requerido" }, { status: 400 });
    }

    const redis = getRedis();
    if (!redis || isEconomyMode()) {
      return NextResponse.json({
        online: false,
        entries: GAMES_META[gameId].defaultRanking,
        pos: null,
      });
    }

    const normalized = cleanName.toLowerCase();

    // Keep player's highest score in sorted set
    const existingScore = await redis.zscore(scoresKey(gameId), normalized);
    const bestScore = existingScore !== null ? Math.max(Number(existingScore), cleanScore) : cleanScore;

    const pipe = redis.pipeline();
    pipe.zadd(scoresKey(gameId), { score: bestScore, member: normalized });
    pipe.hset(namesKey(gameId), { [normalized]: cleanName });
    pipe.hincrby(STATS_HASH_KEY, `games_${gameId}`, 1);
    await pipe.exec();
    void trackRedisOps(4, checkUpstashLimitAndAlert);

    const { entries, online } = await fetchTopRanking(gameId);
    const posIdx = entries.findIndex((e) => e.name.toLowerCase() === normalized);

    return NextResponse.json({
      online,
      entries,
      pos: posIdx >= 0 ? posIdx + 1 : null,
      bestScore,
    });
  } catch (err) {
    await detectAndReportError("api/rankings:POST", err);
    return NextResponse.json({ error: "No se pudo guardar el puntaje" }, { status: 500 });
  }
}
