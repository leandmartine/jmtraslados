import crypto from "crypto";
import { cookies } from "next/headers";
import {
  UPSTASH_CRIT_THRESHOLD,
  UPSTASH_MONTHLY_FREE_LIMIT,
  UPSTASH_WARN_THRESHOLD,
  getRedis,
} from "./redis";

export const ALLOWED_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "leandromartinez38@gmail.com"
)
  .trim()
  .toLowerCase();

export const ADMIN_COOKIE_NAME = "jm_admin_monitor_session";
const ALERTS_REDIS_KEY = "jm:mon:alerts:v1";
const AI_BUDGET_REDIS_KEY = "jm:mon:ai_status:v1";
const MAX_ALERTS = 60;

export type AlertSeverity = "critical" | "warning" | "info";
export type AlertCategory = "error" | "limit" | "ai_credits" | "system";

export interface AdminAlert {
  id: string;
  severity: AlertSeverity;
  category: AlertCategory;
  title: string;
  detail: string;
  source: string;
  createdAt: string;
  read: boolean;
  count: number;
}

export interface AiCreditStatus {
  tokensUsedMonth: number;
  estimatedUsdMonth: number;
  creditLimitUsd: number;
  limitExceeded: boolean;
  lastError: string | null;
  updatedAt: string;
}

// In-memory fallback so alerts STILL appear even if Upstash Redis itself is down
const memoryAlerts: AdminAlert[] = [];
const dedupeMap = new Map<string, number>();

function getAdminPin(): string {
  return (process.env.ADMIN_ALERT_PIN || "5475").trim();
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    `jm-admin-secret-${getAdminPin()}`
  );
}

export function verifyAdminCredentials(email: string, pin: string): boolean {
  const cleanEmail = email.trim().toLowerCase();
  const cleanPin = pin.trim();
  if (cleanEmail !== ALLOWED_ADMIN_EMAIL) return false;

  const expected = getAdminPin();
  if (cleanPin.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(cleanPin), Buffer.from(expected));
}

export function createAdminSessionToken(email: string): string {
  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 30, // 30 days
  });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(token?: string | null): { valid: boolean; email?: string } {
  if (!token || !token.includes(".")) return { valid: false };
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return { valid: false };

  try {
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(encoded)
      .digest("base64url");
    if (sig.length !== expectedSig.length) return { valid: false };
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
      return { valid: false };
    }
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || parsed.email.toLowerCase() !== ALLOWED_ADMIN_EMAIL) {
      return { valid: false };
    }
    if (!parsed.exp || Date.now() > parsed.exp) {
      return { valid: false };
    }
    return { valid: true, email: parsed.email };
  } catch {
    return { valid: false };
  }
}

export async function isCurrentRequestAdmin(): Promise<{ isAdmin: boolean; email?: string }> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    const check = verifyAdminSessionToken(token);
    return { isAdmin: check.valid, email: check.email };
  } catch {
    return { isAdmin: false };
  }
}

async function dispatchExternalNotification(alert: AdminAlert): Promise<void> {
  // 1) Optional Resend Email ONLY to ALLOWED_ADMIN_EMAIL (leandromartinez38@gmail.com)
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey && alert.severity !== "info") {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.ALERT_FROM_EMAIL || "JM Traslados Monitor <onboarding@resend.dev>",
          to: [ALLOWED_ADMIN_EMAIL],
          subject: `[JM Traslados · ${alert.category.toUpperCase()}] ${alert.title}`,
          html: `
            <div style="font-family:sans-serif;padding:16px;border:2px solid #0f172a;border-radius:12px;">
              <h2 style="margin:0 0 8px;">⚠️ Alerta privada JM Traslados</h2>
              <p><strong>Severidad:</strong> ${alert.severity.toUpperCase()}</p>
              <p><strong>Categoría:</strong> ${alert.category}</p>
              <p><strong>Origen:</strong> ${alert.source}</p>
              <p><strong>Detalle:</strong> ${alert.detail}</p>
              <p style="font-size:12px;color:#64748b;">Solo visible para ${ALLOWED_ADMIN_EMAIL} · Revisá el monitor en https://jmtraslados.app/admin</p>
            </div>
          `,
        }),
      });
    } catch {
      // ignore email errors
    }
  }

  // 2) Optional Webhook (n8n / Telegram / Slack) configured via ADMIN_ALERT_WEBHOOK_URL
  const webhookUrl = process.env.ADMIN_ALERT_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient: ALLOWED_ADMIN_EMAIL,
          app: "jmtraslados.app",
          alert,
        }),
      });
    } catch {
      // ignore webhook errors
    }
  }
}

export async function recordAdminAlert(params: {
  severity: AlertSeverity;
  category: AlertCategory;
  title: string;
  detail: string;
  source: string;
  dedupeKey?: string;
  dedupeWindowMs?: number;
}): Promise<AdminAlert | null> {
  const key = params.dedupeKey || `${params.category}:${params.source}:${params.title}`;
  const windowMs = params.dedupeWindowMs ?? 1000 * 60 * 15; // 15 min dedupe
  const now = Date.now();
  const lastAt = dedupeMap.get(key) || 0;
  if (windowMs > 0 && now - lastAt < windowMs) {
    return null;
  }
  dedupeMap.set(key, now);

  const alert: AdminAlert = {
    id: `al_${now}_${Math.random().toString(36).slice(2, 7)}`,
    severity: params.severity,
    category: params.category,
    title: params.title.slice(0, 120),
    detail: params.detail.slice(0, 400),
    source: params.source,
    createdAt: new Date(now).toISOString(),
    read: false,
    count: 1,
  };

  // Always save to in-memory buffer
  memoryAlerts.unshift(alert);
  if (memoryAlerts.length > MAX_ALERTS) memoryAlerts.length = MAX_ALERTS;

  // Persist to Redis when available
  const redis = getRedis();
  if (redis) {
    try {
      const existing = (await redis.get<AdminAlert[]>(ALERTS_REDIS_KEY)) || [];
      const merged = [alert, ...existing].slice(0, MAX_ALERTS);
      await redis.set(ALERTS_REDIS_KEY, merged, { ex: 60 * 60 * 24 * 30 });
    } catch {
      // Redis might be the thing failing — memoryAlerts still holds the alert
    }
  }

  // Optional proactive delivery (Resend email / n8n webhook)
  await dispatchExternalNotification(alert);
  return alert;
}

export async function checkUpstashLimitAndAlert(monthlyOps: number): Promise<void> {
  const ratio = monthlyOps / UPSTASH_MONTHLY_FREE_LIMIT;
  const pct = Math.round(ratio * 100);
  if (ratio >= UPSTASH_CRIT_THRESHOLD) {
    await recordAdminAlert({
      severity: "critical",
      category: "limit",
      title: `Upstash Redis al ${pct}% del cupo mensual`,
      detail: `Se registraron ${monthlyOps.toLocaleString("es-UY")} de ${UPSTASH_MONTHLY_FREE_LIMIT.toLocaleString("es-UY")} comandos gratis este mes. Al 95% se activa el modo ahorro automático.`,
      source: "upstash-quota",
      dedupeKey: `upstash-crit-${new Date().toISOString().slice(0, 10)}`,
      dedupeWindowMs: 1000 * 60 * 60 * 6,
    });
  } else if (ratio >= UPSTASH_WARN_THRESHOLD) {
    await recordAdminAlert({
      severity: "warning",
      category: "limit",
      title: `Upstash Redis superó el ${pct}% mensual`,
      detail: `Consumo estimado actual: ${monthlyOps.toLocaleString("es-UY")} / ${UPSTASH_MONTHLY_FREE_LIMIT.toLocaleString("es-UY")} comandos gratuitos.`,
      source: "upstash-quota",
      dedupeKey: `upstash-warn-${new Date().toISOString().slice(0, 10)}`,
      dedupeWindowMs: 1000 * 60 * 60 * 12,
    });
  }
}

export async function detectAndReportError(source: string, err: unknown): Promise<void> {
  const msg = err instanceof Error ? err.message : String(err || "Error desconocido");
  const lower = msg.toLowerCase();

  const isAiCreditError =
    lower.includes("insufficient_quota") ||
    lower.includes("credit") ||
    lower.includes("token limit") ||
    lower.includes("budget exceeded") ||
    lower.includes("billing_hard_limit");

  const isLimitError =
    lower.includes("max daily request limit") ||
    lower.includes("rate limit") ||
    lower.includes("429") ||
    lower.includes("quota") ||
    lower.includes("too many requests");

  if (isAiCreditError) {
    await updateAiCreditStatus({ limitExceeded: true, lastError: msg });
    await recordAdminAlert({
      severity: "critical",
      category: "ai_credits",
      title: "Límite de créditos / tokens de IA superado",
      detail: msg,
      source,
    });
    return;
  }

  if (isLimitError) {
    await recordAdminAlert({
      severity: "critical",
      category: "limit",
      title: `Límite de servicio alcanzado en ${source}`,
      detail: msg,
      source,
    });
    return;
  }

  await recordAdminAlert({
    severity: "critical",
    category: "error",
    title: `Error de servidor en ${source}`,
    detail: msg,
    source,
  });
}

export async function getAdminAlerts(): Promise<AdminAlert[]> {
  const redis = getRedis();
  if (redis) {
    try {
      const stored = (await redis.get<AdminAlert[]>(ALERTS_REDIS_KEY)) || [];
      // Merge any in-memory alerts not yet in Redis
      const seen = new Set(stored.map((a) => a.id));
      const combined = [...memoryAlerts.filter((a) => !seen.has(a.id)), ...stored];
      combined.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      return combined.slice(0, MAX_ALERTS);
    } catch {
      return [...memoryAlerts];
    }
  }
  return [...memoryAlerts];
}

export async function markAllAlertsRead(): Promise<void> {
  for (const a of memoryAlerts) a.read = true;
  const redis = getRedis();
  if (!redis) return;
  try {
    const stored = (await redis.get<AdminAlert[]>(ALERTS_REDIS_KEY)) || [];
    const updated = stored.map((a) => ({ ...a, read: true }));
    await redis.set(ALERTS_REDIS_KEY, updated, { ex: 60 * 60 * 24 * 30 });
  } catch {
    // ignore
  }
}

export async function clearAllAlerts(): Promise<void> {
  memoryAlerts.length = 0;
  dedupeMap.clear();
  const redis = getRedis();
  if (!redis) return;
  try {
    await redis.del(ALERTS_REDIS_KEY);
  } catch {
    // ignore
  }
}

export async function getAiCreditStatus(): Promise<AiCreditStatus> {
  const defaultStatus: AiCreditStatus = {
    tokensUsedMonth: 0,
    estimatedUsdMonth: 0,
    creditLimitUsd: Number(process.env.AI_MONTHLY_BUDGET_USD || "5") || 5,
    limitExceeded: false,
    lastError: null,
    updatedAt: new Date().toISOString(),
  };

  const redis = getRedis();
  if (!redis) return defaultStatus;
  try {
    const stored = await redis.get<AiCreditStatus>(AI_BUDGET_REDIS_KEY);
    return stored ? { ...defaultStatus, ...stored } : defaultStatus;
  } catch {
    return defaultStatus;
  }
}

export async function updateAiCreditStatus(patch: Partial<AiCreditStatus>): Promise<AiCreditStatus> {
  const current = await getAiCreditStatus();
  const next: AiCreditStatus = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  if (next.estimatedUsdMonth >= next.creditLimitUsd) {
    next.limitExceeded = true;
  }

  const redis = getRedis();
  if (redis) {
    try {
      await redis.set(AI_BUDGET_REDIS_KEY, next, { ex: 60 * 60 * 24 * 45 });
    } catch {
      // ignore
    }
  }
  return next;
}
