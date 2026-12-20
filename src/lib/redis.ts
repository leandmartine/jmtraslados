import { Redis } from "@upstash/redis";

export const UPSTASH_MONTHLY_FREE_LIMIT = 500_000;
export const UPSTASH_WARN_THRESHOLD = 0.75; // 75% (375k cmds)
export const UPSTASH_CRIT_THRESHOLD = 0.9; // 90% (450k cmds)
export const UPSTASH_ECONOMY_THRESHOLD = 0.95; // 95% (475k cmds)

let cachedRedis: Redis | null | undefined = undefined;

export function getRedisEnvCredentials(): { url: string; token: string; source: string } | null {
  const candidates: Array<{ url?: string; token?: string; source: string }> = [
    {
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
      source: "UPSTASH_REDIS_REST_*",
    },
    {
      url: process.env.KV_REST_API_URL,
      token: process.env.KV_REST_API_TOKEN,
      source: "KV_REST_API_*",
    },
    {
      url: process.env.STORAGE_REST_API_URL,
      token: process.env.STORAGE_REST_API_TOKEN,
      source: "STORAGE_REST_API_*",
    },
  ];

  for (const c of candidates) {
    if (c.url && c.token) {
      return { url: c.url.trim(), token: c.token.trim(), source: c.source };
    }
  }
  return null;
}

/**
 * Lazy Upstash Redis client — build-time safe (returns null if env vars aren't configured).
 */
export function getRedis(): Redis | null {
  if (cachedRedis !== undefined) return cachedRedis;
  const creds = getRedisEnvCredentials();
  if (!creds) {
    cachedRedis = null;
    return null;
  }
  cachedRedis = new Redis({ url: creds.url, token: creds.token });
  return cachedRedis;
}

export function getMonthKey(date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `jm:mon:ops:${y}-${m}`;
}

export function getDayKey(date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `jm:mon:ops:${y}-${m}-${d}`;
}

// Local buffer to avoid spending extra Redis commands on every single read
let pendingOpsBuffer = 0;
let lastFlushAt = 0;
let cachedMonthlyOps = 0;

export function getCachedMonthlyOps(): number {
  return cachedMonthlyOps;
}

export function isEconomyMode(): boolean {
  return cachedMonthlyOps >= UPSTASH_MONTHLY_FREE_LIMIT * UPSTASH_ECONOMY_THRESHOLD;
}

/**
 * Tracks estimated Redis commands with batching (flushes at most every 25 ops or 30s)
 * so monitoring itself adds < 4% overhead to Upstash usage.
 */
export async function trackRedisOps(
  opsCount: number,
  onLimitCheck?: (monthlyOps: number) => Promise<void>
): Promise<void> {
  pendingOpsBuffer += opsCount;
  const now = Date.now();
  if (pendingOpsBuffer < 25 && now - lastFlushAt < 30_000) return;

  const toFlush = pendingOpsBuffer;
  pendingOpsBuffer = 0;
  lastFlushAt = now;

  const redis = getRedis();
  if (!redis) return;

  try {
    const monthKey = getMonthKey();
    const dayKey = getDayKey();
    const [monthlyTotal] = await Promise.all([
      redis.incrby(monthKey, toFlush),
      redis.incrby(dayKey, toFlush),
    ]);
    // Set generous TTLs if newly created (fire-and-forget)
    if (monthlyTotal <= toFlush + 25) {
      await Promise.all([
        redis.expire(monthKey, 60 * 60 * 24 * 45),
        redis.expire(dayKey, 60 * 60 * 24 * 10),
      ]);
    }
    cachedMonthlyOps = Number(monthlyTotal) || 0;
    if (onLimitCheck) {
      await onLimitCheck(cachedMonthlyOps);
    }
  } catch {
    // Never break gameplay because of telemetry
  }
}

export async function readRedisUsageSnapshot(): Promise<{
  configured: boolean;
  envSource: string | null;
  online: boolean;
  latencyMs: number | null;
  monthlyOps: number;
  dailyOps: number;
  monthlyLimit: number;
  percentUsed: number;
  economyMode: boolean;
  error?: string;
}> {
  const creds = getRedisEnvCredentials();
  const redis = getRedis();
  if (!creds || !redis) {
    return {
      configured: false,
      envSource: null,
      online: false,
      latencyMs: null,
      monthlyOps: cachedMonthlyOps,
      dailyOps: 0,
      monthlyLimit: UPSTASH_MONTHLY_FREE_LIMIT,
      percentUsed: 0,
      economyMode: false,
      error: "Variables de entorno de Upstash Redis no detectadas",
    };
  }

  const t0 = Date.now();
  try {
    const [mVal, dVal] = await Promise.all([
      redis.get<number>(getMonthKey()),
      redis.get<number>(getDayKey()),
    ]);
    const latencyMs = Date.now() - t0;
    const monthlyOps = (Number(mVal) || 0) + pendingOpsBuffer;
    const dailyOps = (Number(dVal) || 0) + pendingOpsBuffer;
    cachedMonthlyOps = monthlyOps;
    const percentUsed = Math.min(100, Math.round((monthlyOps / UPSTASH_MONTHLY_FREE_LIMIT) * 1000) / 10);
    return {
      configured: true,
      envSource: creds.source,
      online: true,
      latencyMs,
      monthlyOps,
      dailyOps,
      monthlyLimit: UPSTASH_MONTHLY_FREE_LIMIT,
      percentUsed,
      economyMode: monthlyOps >= UPSTASH_MONTHLY_FREE_LIMIT * UPSTASH_ECONOMY_THRESHOLD,
    };
  } catch (err) {
    return {
      configured: true,
      envSource: creds.source,
      online: false,
      latencyMs: Date.now() - t0,
      monthlyOps: cachedMonthlyOps,
      dailyOps: 0,
      monthlyLimit: UPSTASH_MONTHLY_FREE_LIMIT,
      percentUsed: Math.min(100, Math.round((cachedMonthlyOps / UPSTASH_MONTHLY_FREE_LIMIT) * 1000) / 10),
      economyMode: true,
      error: err instanceof Error ? err.message : "Error de conexión con Upstash Redis",
    };
  }
}
