"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Bell, X } from "lucide-react";

interface AlertSummary {
  id: string;
  severity: "critical" | "warning" | "info";
  category: string;
  title: string;
  detail: string;
  read: boolean;
}

/**
 * Invisible for all normal passengers.
 * ONLY activates when the browser holds a verified admin session cookie for leandromartinez38@gmail.com.
 */
export default function AdminAlertWatcher() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestAlert, setLatestAlert] = useState<AlertSummary | null>(null);
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const notifiedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { isAdmin?: boolean } | null) => {
        if (active && data?.isAdmin) {
          setIsAdmin(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;

    const checkAlerts = async () => {
      try {
        const res = await fetch("/api/admin/alerts", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          unreadCount?: number;
          alerts?: AlertSummary[];
        };
        if (!active) return;
        const unread = (data.alerts || []).filter((a) => !a.read);
        setUnreadCount(data.unreadCount || unread.length);
        const top = unread[0] || null;
        setLatestAlert(top);

        // Fire native browser notification for brand-new critical/warning alerts
        if (
          top &&
          !notifiedIdsRef.current.has(top.id) &&
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        ) {
          notifiedIdsRef.current.add(top.id);
          try {
            new Notification(`JM Traslados · ${top.title}`, {
              body: top.detail,
            });
          } catch {
            // ignore
          }
        }
      } catch {
        // ignore
      }
    };

    void checkAlerts();
    const id = setInterval(checkAlerts, 45_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [isAdmin]);

  if (!isAdmin || unreadCount === 0 || !latestAlert || latestAlert.id === dismissedId) {
    return null;
  }

  return (
    <div
      role="status"
      style={{
        position: "fixed",
        top: 72,
        right: 12,
        left: 12,
        maxWidth: 420,
        marginLeft: "auto",
        zIndex: 120,
        background: latestAlert.severity === "critical" ? "#fef2f2" : "#fefce8",
        border: "2.5px solid #0f172a",
        boxShadow: "0 6px 0 #0f172a",
        borderRadius: 18,
        padding: "12px 14px",
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
      }}
    >
      <AlertTriangle
        size={20}
        color={latestAlert.severity === "critical" ? "#dc2626" : "#d97706"}
        style={{ flexShrink: 0, marginTop: 2 }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 800, fontSize: "0.84rem", color: "#0f172a" }}>
          <Bell size={12} style={{ display: "inline", marginRight: 4 }} />
          Aviso privado ({unreadCount}): {latestAlert.title}
        </div>
        <div style={{ fontSize: "0.76rem", color: "#475569", marginTop: 2, lineHeight: 1.35 }}>
          {latestAlert.detail}
        </div>
        <Link
          href="/admin"
          style={{
            display: "inline-block",
            marginTop: 6,
            fontSize: "0.75rem",
            fontWeight: 800,
            color: "#0284c7",
            textDecoration: "underline",
          }}
        >
          Abrir Monitor Privado →
        </Link>
      </div>
      <button
        type="button"
        onClick={() => setDismissedId(latestAlert.id)}
        aria-label="Cerrar aviso"
        style={{ padding: 4 }}
      >
        <X size={16} />
      </button>
    </div>
  );
}
