import { NextRequest, NextResponse } from "next/server";
import {
  ALLOWED_ADMIN_EMAIL,
  clearAllAlerts,
  getAdminAlerts,
  getAiCreditStatus,
  isCurrentRequestAdmin,
  markAllAlertsRead,
  recordAdminAlert,
  updateAiCreditStatus,
} from "@/lib/adminAlerts";
import { readRedisUsageSnapshot } from "@/lib/redis";
import { readSiteStats } from "@/lib/siteStats";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await isCurrentRequestAdmin();
  if (!auth.isAdmin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const [redis, alerts, aiStatus, siteStats] = await Promise.all([
    readRedisUsageSnapshot(),
    getAdminAlerts(),
    getAiCreditStatus(),
    readSiteStats(),
  ]);

  // If Upstash is offline or misconfigured, record a deduplicated critical alert
  if (!redis.online) {
    await recordAdminAlert({
      severity: "critical",
      category: "error",
      title: redis.configured ? "Upstash Redis sin respuesta" : "Upstash Redis sin variables configuradas",
      detail: redis.error || "Revisá la conexión de Upstash Storage en Vercel.",
      source: "health-check",
      dedupeKey: "redis-offline",
      dedupeWindowMs: 1000 * 60 * 15,
    });
  }

  const freshAlerts = !redis.online ? await getAdminAlerts() : alerts;
  const unreadCount = freshAlerts.filter((a) => !a.read).length;

  return NextResponse.json({
    adminEmail: ALLOWED_ADMIN_EMAIL,
    redis,
    aiStatus,
    siteStats,
    unreadCount,
    alerts: freshAlerts,
    notifications: {
      emailConfigured: Boolean(process.env.RESEND_API_KEY),
      webhookConfigured: Boolean(process.env.ADMIN_ALERT_WEBHOOK_URL),
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await isCurrentRequestAdmin();
  if (!auth.isAdmin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      action?: string;
      tokens?: number;
      usd?: number;
      budgetUsd?: number;
    };

    if (body.action === "mark_read") {
      await markAllAlertsRead();
      return NextResponse.json({ ok: true });
    }

    if (body.action === "clear") {
      await clearAllAlerts();
      return NextResponse.json({ ok: true });
    }

    if (body.action === "test_alert") {
      const alert = await recordAdminAlert({
        severity: "warning",
        category: "system",
        title: "Alerta de prueba (solo para Leandro)",
        detail: `Confirmado: los avisos de errores, límites de Upstash y créditos de IA llegan únicamente a ${ALLOWED_ADMIN_EMAIL}.`,
        source: "admin-test",
        dedupeWindowMs: 0,
      });
      return NextResponse.json({ ok: true, alert });
    }

    if (body.action === "update_ai_budget" && typeof body.budgetUsd === "number") {
      const next = await updateAiCreditStatus({
        creditLimitUsd: Math.max(0.5, Math.min(500, body.budgetUsd)),
        limitExceeded: false,
      });
      return NextResponse.json({ ok: true, aiStatus: next });
    }

    return NextResponse.json({ error: "Acción no reconocida" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Error procesando solicitud" }, { status: 500 });
  }
}
