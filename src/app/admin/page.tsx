"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bell,
  BellRing,
  CheckCheck,
  Cpu,
  Database,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";

interface AlertItem {
  id: string;
  severity: "critical" | "warning" | "info";
  category: "error" | "limit" | "ai_credits" | "system";
  title: string;
  detail: string;
  source: string;
  createdAt: string;
  read: boolean;
}

interface MonitorData {
  adminEmail: string;
  unreadCount: number;
  redis: {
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
  };
  aiStatus: {
    tokensUsedMonth: number;
    estimatedUsdMonth: number;
    creditLimitUsd: number;
    limitExceeded: boolean;
    lastError: string | null;
    updatedAt: string;
  };
  siteStats?: {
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
  };
  notifications: {
    emailConfigured: boolean;
    webhookConfigured: boolean;
  };
  alerts: AlertItem[];
}

export default function AdminMonitorPage() {
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState("leandromartinez38@gmail.com");
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [data, setData] = useState<MonitorData | null>(null);
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | "unsupported">("default");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (typeof Notification === "undefined") {
      setNotifPerm("unsupported");
    } else {
      setNotifPerm(Notification.permission);
    }
  }, []);

  const loadMonitor = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/alerts", { cache: "no-store" });
      if (res.status === 401) {
        setIsAdmin(false);
        return;
      }
      if (res.ok) {
        const json = (await res.json()) as MonitorData;
        setData(json);
        setIsAdmin(true);
      }
    } finally {
      setRefreshing(false);
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void loadMonitor();
  }, [loadMonitor]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setAuthError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, pin }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(json.error || "Credenciales incorrectas");
        return;
      }
      setPin("");
      await loadMonitor();
    } catch {
      setAuthError("Error de red al autenticar");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setIsAdmin(false);
    setData(null);
  };

  const runAction = async (action: string) => {
    await fetch("/api/admin/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    await loadMonitor();
  };

  const requestBrowserNotifications = async () => {
    if (typeof Notification === "undefined") return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === "granted") {
      new Notification("JM Traslados · Monitor activo", {
        body: "Vas a recibir avisos privados de errores, límites de Upstash y créditos de IA.",
      });
    }
  };

  const formatUyTime = (iso: string) => {
    try {
      return new Intl.DateTimeFormat("es-UY", {
        timeZone: "America/Montevideo",
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  if (checking) {
    return (
      <main className="container" style={{ paddingTop: 48, textAlign: "center" }}>
        <div className="pop-card">Cargando monitor privado...</div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="container" style={{ paddingTop: 36, maxWidth: 460 }}>
        <Link href="/" className="hud-pill" style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 16 }}>
          <ArrowLeft size={15} /> Volver a JM Traslados
        </Link>

        <div className="pop-card">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div className="brand-badge">
              <Lock size={18} />
            </div>
            <div>
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 800 }}>
                MONITOR PRIVADO
              </h1>
              <p style={{ fontSize: "0.8rem", color: "var(--ink-soft)" }}>
                Acceso exclusivo para leandromartinez38@gmail.com
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <label htmlFor="admin-email" className="mp-label">
                Email autorizado
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mp-input"
              />
            </div>

            <div>
              <label htmlFor="admin-pin" className="mp-label">
                PIN de acceso
              </label>
              <input
                id="admin-pin"
                type="password"
                required
                placeholder="Ingresá tu PIN..."
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="mp-input"
              />
            </div>

            {authError && <div className="mp-error-banner">⚠️ {authError}</div>}

            <button type="submit" disabled={submitting} className="btn-primary" style={{ marginTop: 4 }}>
              <ShieldCheck size={18} /> {submitting ? "Verificando..." : "Entrar al Monitor"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 60 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
        <Link href="/" className="hud-pill" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <ArrowLeft size={15} /> Volver a la app
        </Link>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={loadMonitor}
            className="hud-pill"
            style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
          >
            <RefreshCw size={14} className={refreshing ? "spin" : ""} /> Actualizar
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="hud-pill"
            style={{ background: "#fee2e2", display: "inline-flex", alignItems: "center", gap: 5 }}
          >
            <LogOut size={14} /> Salir
          </button>
        </div>
      </div>

      <div className="pop-card" style={{ marginBottom: 16, background: "#fefce8" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <span className="section-kicker" style={{ marginBottom: 6 }}>
              🔒 SOLO VISIBLE PARA {data?.adminEmail?.toUpperCase()}
            </span>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.65rem", fontWeight: 800 }}>
              MONITOR DE SALUD & ALERTAS
            </h1>
          </div>

          {notifPerm !== "unsupported" && (
            <button
              type="button"
              onClick={requestBrowserNotifications}
              className="btn-primary"
              style={{ minHeight: 42, padding: "8px 14px", fontSize: "0.85rem" }}
            >
              {notifPerm === "granted" ? <BellRing size={16} /> : <Bell size={16} />}
              {notifPerm === "granted" ? "Avisos del navegador ACTIVOS" : "Activar avisos en este celular"}
            </button>
          )}
        </div>
      </div>

      {/* ESTADO UPSTASH REDIS + IA */}
      <div className="trips-grid" style={{ marginBottom: 16 }}>
        <div className="pop-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Database size={18} color="#0284c7" /> Upstash Redis
            </strong>
            <span
              className="hud-pill"
              style={{
                background: data?.redis.online ? "#dcfce7" : "#fee2e2",
                color: data?.redis.online ? "#15803d" : "#b91c1c",
              }}
            >
              {data?.redis.online ? `ONLINE · ${data.redis.latencyMs}ms` : "OFFLINE ⚠️"}
            </span>
          </div>

          <div style={{ fontSize: "0.84rem", color: "var(--ink-soft)", marginBottom: 8 }}>
            Comandos este mes:{" "}
            <strong style={{ color: "var(--ink)" }}>
              {data?.redis.monthlyOps.toLocaleString("es-UY")} /{" "}
              {data?.redis.monthlyLimit.toLocaleString("es-UY")}
            </strong>{" "}
            ({data?.redis.percentUsed}%)
          </div>

          <div className="mp-timer-track" style={{ height: 12 }}>
            <div
              className="mp-timer-fill"
              style={{
                width: `${Math.min(100, data?.redis.percentUsed || 0)}%`,
                background:
                  (data?.redis.percentUsed || 0) >= 90
                    ? "#ef4444"
                    : (data?.redis.percentUsed || 0) >= 75
                      ? "#f59e0b"
                      : "#84cc16",
              }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--ink-soft)", marginTop: 8 }}>
            <span>Hoy: {data?.redis.dailyOps.toLocaleString("es-UY")} cmds</span>
            <span>
              {data?.redis.economyMode ? "🛡️ Modo ahorro activo" : "Vars: " + (data?.redis.envSource || "no detectadas")}
            </span>
          </div>
          {data?.redis.error && (
            <div className="mp-error-banner" style={{ marginTop: 8 }}>
              {data.redis.error}
            </div>
          )}
        </div>

        <div className="pop-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Cpu size={18} color="#7c3aed" /> Créditos IA & Tokens
            </strong>
            <span
              className="hud-pill"
              style={{
                background: data?.aiStatus.limitExceeded ? "#fee2e2" : "#dcfce7",
                color: data?.aiStatus.limitExceeded ? "#b91c1c" : "#15803d",
              }}
            >
              {data?.aiStatus.limitExceeded ? "LÍMITE SUPERADO" : "OK · $0 GASTADO"}
            </span>
          </div>

          <div style={{ fontSize: "0.84rem", color: "var(--ink-soft)", lineHeight: 1.5 }}>
            <div>
              Tokens mes:{" "}
              <strong style={{ color: "var(--ink)" }}>
                {data?.aiStatus.tokensUsedMonth.toLocaleString("es-UY")}
              </strong>
            </div>
            <div>
              Consumo / Tope:{" "}
              <strong style={{ color: "var(--ink)" }}>
                ${data?.aiStatus.estimatedUsdMonth.toFixed(2)} / ${data?.aiStatus.creditLimitUsd.toFixed(2)} USD
              </strong>
            </div>
            <div style={{ fontSize: "0.74rem", marginTop: 6 }}>
              Si algún endpoint devuelve <code>429 / insufficient_quota / credit limit</code>, te
              llega aviso inmediato acá y en la app.
            </div>
          </div>
        </div>
      </div>

      {/* ESTADÍSTICAS EN VIVO DE LA APP */}
      {data?.siteStats && (
        <div className="pop-card" style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
            <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.12rem" }}>
              📊 ESTADÍSTICAS EN VIVO DE LA APP
            </strong>
            <span className="hud-pill" style={{ background: "#e0f2fe" }}>
              {data.siteStats.online ? "🌐 Sincronizado en Upstash" : "Sin conexión"}
            </span>
          </div>

          <div className="tele-grid" style={{ marginTop: 0 }}>
            <div className="tele-box" style={{ background: "#f8fafc" }}>
              <div style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: "var(--ink-muted)" }}>
                VISITAS
              </div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 800 }}>
                {data.siteStats.visits.toLocaleString("es-UY")}
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--ink-soft)" }}>Sesiones</div>
            </div>
            <div className="tele-box" style={{ background: "#fef2f2" }}>
              <div style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: "var(--ink-muted)" }}>
                BUENA ONDA 🔥
              </div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 800 }}>
                {data.siteStats.hype.toLocaleString("es-UY")}
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--ink-soft)" }}>Aplausos globales</div>
            </div>
            <div className="tele-box" style={{ background: "#ecfccb" }}>
              <div style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: "var(--ink-muted)" }}>
                PARTIDAS SOLO 🎮
              </div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 800 }}>
                {data.siteStats.gamesTotal.toLocaleString("es-UY")}
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--ink-soft)" }}>
                🚗{data.siteStats.gamesById.rambla} · 🟡{data.siteStats.gamesById.pacman} · 🐦{data.siteStats.gamesById.flappy} · 🐍{data.siteStats.gamesById.snake} · 🧱{data.siteStats.gamesById.bricks}
              </div>
            </div>
            <div className="tele-box" style={{ background: "#fefce8" }}>
              <div style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: "var(--ink-muted)" }}>
                MULTIJUGADOR 👥
              </div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 800 }}>
                {data.siteStats.mpMatchesStarted.toLocaleString("es-UY")}
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--ink-soft)" }}>
                {data.siteStats.mpRoomsCreated} salas · ⚡ {data.siteStats.turbo} turbos
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FEED DE ALERTAS */}
      <div className="pop-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          <strong style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "1.05rem" }}>
            <Activity size={18} /> Alertas recientes ({data?.unreadCount || 0} sin leer)
          </strong>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button type="button" onClick={() => runAction("test_alert")} className="hud-pill" style={{ background: "var(--volt)" }}>
              🧪 Probar aviso
            </button>
            <button type="button" onClick={() => runAction("mark_read")} className="hud-pill" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              <CheckCheck size={14} /> Leídas
            </button>
            <button type="button" onClick={() => runAction("clear")} className="hud-pill" style={{ background: "#fee2e2", display: "inline-flex", alignItems: "center", gap: 4 }}>
              <Trash2 size={14} /> Limpiar
            </button>
          </div>
        </div>

        {!data?.alerts.length ? (
          <div style={{ padding: 20, textAlign: "center", color: "var(--ink-soft)", fontSize: "0.9rem" }}>
            ✅ Todo funcionando sin errores ni límites superados.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {data.alerts.map((al) => (
              <div
                key={al.id}
                style={{
                  padding: "10px 12px",
                  borderRadius: 14,
                  border: "2px solid var(--ink)",
                  background: al.read
                    ? "#f8fafc"
                    : al.severity === "critical"
                      ? "#fef2f2"
                      : "#fefce8",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                  <strong style={{ fontSize: "0.88rem", display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <AlertTriangle
                      size={15}
                      color={al.severity === "critical" ? "#dc2626" : "#d97706"}
                    />
                    {al.title}
                  </strong>
                  <span style={{ fontSize: "0.72rem", fontFamily: "var(--font-mono)", color: "var(--ink-soft)" }}>
                    {formatUyTime(al.createdAt)}
                  </span>
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--ink-soft)", marginTop: 4 }}>
                  {al.detail}
                </div>
                <div style={{ fontSize: "0.68rem", fontFamily: "var(--font-mono)", color: "var(--ink-muted)", marginTop: 4 }}>
                  {al.category.toUpperCase()} · {al.source} {!al.read ? "· NUEVA" : ""}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
