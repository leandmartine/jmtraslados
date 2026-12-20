import { checkUpstashLimitAndAlert, detectAndReportError } from "./adminAlerts";
import { getRedis, isEconomyMode, trackRedisOps } from "./redis";

export const STATS_HASH_KEY = "jm:stats:v1";
const BASE_HYPE = 148;

export interface SiteStatsSnapshot {
  online: boolean;
  visits: number;
  hype: number;
  turbo: number;
  gamesTotal: number;
  gamesById: {
    rambla: number;
    pacman: number;
    flappy: number;
    snake: number;
    bricks: number;
  };
  mpRoomsCreated: number;
  mpMatchesStarted: number;
}

const DEFAULT_SNAPSHOT: SiteStatsSnapshot = {
  online: false,
  visits: 0,
  hype: BASE_HYPE,
  turbo: 0,
  gamesTotal: 0,
  gamesById: {
    rambla: 0,
    pacman: 0,
    flappy: 0,
    snake: 0,
    bricks: 0,
  },
  mpRoomsCreated: 0,
  mpMatchesStarted: 0,
};

export async function readSiteStats(): Promise<SiteStatsSnapshot> {
  const redis = getRedis();
  if (!redis || isEconomyMode()) return DEFAULT_SNAPSHOT;

  try {
    const raw = (await redis.hgetall<Record<string, number | string>>(STATS_HASH_KEY)) || {};
    void trackRedisOps(1, checkUpstashLimitAndAlert);

    const n = (k: string) => Math.max(0, Number(raw[k]) || 0);
    const rambla = n("games_rambla");
    const pacman = n("games_pacman");
    const flappy = n("games_flappy");
    const snake = n("games_snake");
    const bricks = n("games_bricks");

    return {
      online: true,
      visits: n("visits"),
      hype: BASE_HYPE + n("hype"),
      turbo: n("turbo"),
      gamesTotal: rambla + pacman + flappy + snake + bricks,
      gamesById: { rambla, pacman, flappy, snake, bricks },
      mpRoomsCreated: n("mp_rooms"),
      mpMatchesStarted: n("mp_matches"),
    };
  } catch (err) {
    await detectAndReportError("siteStats:read", err);
    return DEFAULT_SNAPSHOT;
  }
}

export async function incrementSiteStat(field: string, by = 1): Promise<number | null> {
  const redis = getRedis();
  if (!redis || isEconomyMode()) return null;

  try {
    const val = await redis.hincrby(STATS_HASH_KEY, field, by);
    void trackRedisOps(1, checkUpstashLimitAndAlert);
    return Number(val) || 0;
  } catch (err) {
    await detectAndReportError(`siteStats:incr:${field}`, err);
    return null;
  }
}
