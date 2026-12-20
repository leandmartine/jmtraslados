"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
  ArrowRight,
  Car,
  ChevronDown,
  CreditCard,
  FileCheck2,
  Flame,
  Gamepad2,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Star,
  Volume2,
} from "lucide-react";
import AmbientMotionCanvas from "./AmbientMotionCanvas";
import CarViewer360 from "./CarViewer360";
import IgnitionLoader from "./IgnitionLoader";
import NammiBurstRain from "./NammiBurstRain";
import ArcadeHub from "./games/ArcadeHub";
import AdminAlertWatcher from "./AdminAlertWatcher";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/data/siteConfig";
import { LOCAL_ROUTE_PAGES } from "@/data/seoConfig";

interface FloatingEmote {
  id: number;
  emoji: string;
  x: number;
}

const TICKER_ITEMS = [
  "👋 JOSÉ MARTÍNEZ · TU CHOFER EN MONTEVIDEO",
  "⚡ DONGFENG NAMMI 330 EU · 100% ELÉCTRICO",
  "💳 CRÉDITO EN CUOTAS & DÉBITO CON POS",
  "🧾 FACTURACIÓN ELECTRÓNICA DISPONIBLE",
  "⭐ 4.98 UBER · 4.99 CABIFY",
  "✈️ AEROPUERTO DE CARRASCO 24/7",
  "🕹️ 5 JUEGOS ARCADE A BORDO",
];

const HYPE_EMOJIS = ["🔥", "⚡", "⭐", "🚀", "🧉", "🎉", "👏"];

export default function LandingExperience() {
  const [loaded, setLoaded] = useState(false);
  const [carView, setCarView] = useState<"360" | "interiorFront" | "interiorRear">("360");
  const [turboFlash, setTurboFlash] = useState(false);
  const [turboCount, setTurboCount] = useState(0);
  const [hypeCount, setHypeCount] = useState(148);
  const [floatingEmotes, setFloatingEmotes] = useState<FloatingEmote[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 24 });

  // Cargar estadísticas globales en vivo (Buena Onda, Turbo) y registrar 1 visita por sesión
  useEffect(() => {
    let active = true;
    fetch("/api/stats", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { online?: boolean; hype?: number; turbo?: number } | null) => {
        if (!active || !data?.online) return;
        if (typeof data.hype === "number") setHypeCount(data.hype);
        if (typeof data.turbo === "number" && data.turbo > 0) setTurboCount(data.turbo);
      })
      .catch(() => {});

    try {
      if (!sessionStorage.getItem("jm_visit_counted")) {
        sessionStorage.setItem("jm_visit_counted", "1");
        fetch("/api/stats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ event: "visit" }),
        }).catch(() => {});
      }
    } catch {
      // ignore
    }

    return () => {
      active = false;
    };
  }, []);

  const handleLoaderDone = useCallback(() => {
    setLoaded(true);
  }, []);

  // Sonido tipo descarga eléctrica / flash EV (chispa + alto voltaje)
  const playElectricFlashSound = () => {
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;

      const bufferSize = Math.floor(ctx.sampleRate * 0.24);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.setValueAtTime(4200, now);
      bandpass.frequency.exponentialRampToValueAtTime(950, now + 0.22);
      bandpass.Q.value = 1.6;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.24, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      whiteNoise.connect(bandpass);
      bandpass.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      whiteNoise.start(now);

      const zapOsc = ctx.createOscillator();
      const zapGain = ctx.createGain();
      zapOsc.type = "sawtooth";
      zapOsc.frequency.setValueAtTime(1750, now);
      zapOsc.frequency.exponentialRampToValueAtTime(2950, now + 0.045);
      zapOsc.frequency.exponentialRampToValueAtTime(340, now + 0.22);

      zapGain.gain.setValueAtTime(0.09, now);
      zapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      zapOsc.connect(zapGain);
      zapGain.connect(ctx.destination);
      zapOsc.start(now);
      zapOsc.stop(now + 0.25);

      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = "sine";
      subOsc.frequency.setValueAtTime(160, now);
      subOsc.frequency.exponentialRampToValueAtTime(48, now + 0.16);
      subGain.gain.setValueAtTime(0.14, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      subOsc.connect(subGain);
      subGain.connect(ctx.destination);
      subOsc.start(now);
      subOsc.stop(now + 0.19);
    } catch {
      // ignore
    }
  };

  const triggerTurboBoost = () => {
    setTurboFlash(true);
    setTurboCount((c) => c + 1);
    playElectricFlashSound();
    fetch("/api/stats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "turbo" }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { value?: number | null } | null) => {
        if (d && typeof d.value === "number") setTurboCount(d.value);
      })
      .catch(() => {});
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate([25, 30, 40]);
      } catch {
        // ignore
      }
    }
    setTimeout(() => setTurboFlash(false), 420);
  };

  const triggerHype = () => {
    setHypeCount((c) => c + 1);
    fetch("/api/stats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "hype" }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { hype?: number | null } | null) => {
        if (d && typeof d.hype === "number") setHypeCount(d.hype);
      })
      .catch(() => {});
    const burst: FloatingEmote[] = Array.from({ length: 7 }, (_, idx) => ({
      id: Date.now() + idx + Math.random(),
      emoji: HYPE_EMOJIS[Math.floor(Math.random() * HYPE_EMOJIS.length)],
      x: (Math.random() - 0.5) * 180,
    }));
    setFloatingEmotes((prev) => [...prev.slice(-18), ...burst]);
    setTimeout(() => {
      setFloatingEmotes((prev) => prev.filter((item) => !burst.some((b) => b.id === item.id)));
    }, 1150);
  };

  return (
    <>
      {!loaded && <IgnitionLoader onComplete={handleLoaderDone} />}
      <NammiBurstRain active={loaded} />
      <AmbientMotionCanvas />
      <AdminAlertWatcher />

      {/* BARRA DE PROGRESO DE SCROLL */}
      <div className="scroll-car-bar" aria-hidden="true">
        <motion.div className="scroll-car-fill" style={{ scaleX }} />
      </div>

      <div className="page-shell">
        {/* NAVBAR */}
        <header className="navbar">
          <div className="container navbar-inner">
            <a href="#inicio" className="brand-mark">
              <motion.span className="brand-badge" whileTap={{ scale: 0.85, rotate: -12 }}>
                ⚡
              </motion.span>
              <span>{SITE_CONFIG.brand}</span>
            </a>

            <nav className="nav-links" aria-label="Navegación principal">
              <a href="#chofer">Sobre Mí</a>
              <a href="#viajes">Privados</a>
              <a href="#auto">El Auto</a>
              <a href="#juego">🎮 Jugar</a>
              <a href="#faq">FAQ</a>
            </nav>

            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-cta"
            >
              <MessageCircle size={16} />
              WhatsApp
            </a>
          </div>
        </header>

        <main id="inicio">
          {/* 1. INICIO / HERO EN PRIMERA PERSONA */}
          <section className="hero">
            <div className="container hero-grid">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
              >
                <motion.div
                  className="live-sticker"
                  animate={{ y: [0, -3, 0] }}
                  transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
                >
                  <span>👋</span>
                  <span>{SITE_CONFIG.hero.greeting.toUpperCase()}</span>
                </motion.div>

                <h1 className="hero-title">
                  TRASLADOS EN URUGUAY · TU VIAJE{" "}
                  <span className="highlight-pill">ELÉCTRICO ⚡</span>
                </h1>

                <p className="hero-subtitle">
                  {SITE_CONFIG.hero.intro} Chofer privado en{" "}
                  <strong>Montevideo, Aeropuerto de Carrasco, Buquebus y Punta del Este</strong>{" "}
                  con experiencia 4.98⭐ en Uber y 4.99⭐ en Cabify.
                </p>

                <div className="hero-actions">
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <MessageCircle size={20} />
                    Agendar mi WhatsApp
                  </a>
                  <a href="#juego" className="btn-secondary">
                    <Gamepad2 size={20} />
                    Jugar en el viaje 🎮
                  </a>
                </div>

                <div className="hero-stats">
                  <motion.div className="stat-pop" whileTap={{ scale: 0.94 }}>
                    <div className="stat-pop-val">4.98 ⭐</div>
                    <div className="stat-pop-lbl">Uber & Cabify</div>
                  </motion.div>
                  <motion.div className="stat-pop" whileTap={{ scale: 0.94 }}>
                    <div className="stat-pop-val">6.400+</div>
                    <div className="stat-pop-lbl">Viajes</div>
                  </motion.div>
                  <motion.div className="stat-pop" whileTap={{ scale: 0.94 }}>
                    <div className="stat-pop-val">POS 💳</div>
                    <div className="stat-pop-lbl">+ Factura Elec.</div>
                  </motion.div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{
                  opacity: 1,
                  scale: turboFlash ? [1, 1.03, 1] : 1,
                  rotate: turboFlash ? [-1.2, 1.4, -0.8, 0] : 0,
                }}
                transition={{
                  type: "tween",
                  duration: turboFlash ? 0.34 : 0.5,
                  ease: "easeInOut",
                }}
              >
                <div className="car-stage">
                  <span className="car-tag-top">
                    {turboCount > 0 ? `⚡ FLASH EV x${turboCount} · 160 Nm!` : "⚡ 0 KM · 0 EMISIONES"}
                  </span>

                  <img
                    src={SITE_CONFIG.car.images.exterior}
                    alt="Dongfeng Nammi 330 EU en la Rambla de Montevideo"
                    className="car-stage-img"
                  />
                  <div className="car-smoke-ribbon" />

                  <AnimatePresence>
                    {turboFlash && (
                      <motion.div
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.38 }}
                        style={{
                          position: "absolute",
                          inset: 0,
                          background:
                            "radial-gradient(circle, rgba(255,255,255,0.92), rgba(0,240,255,0.65), rgba(196,255,0,0.35), transparent 76%)",
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </AnimatePresence>

                  <div className="car-stage-hud">
                    <div>
                      <div
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.72rem",
                          color: "#c4ff00",
                          fontWeight: 700,
                        }}
                      >
                        RAMBLA DE MONTEVIDEO
                      </div>
                      <div style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 800 }}>
                        {SITE_CONFIG.car.model}
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      id="turbo-boost-btn"
                      className="btn-coral"
                      whileTap={{ scale: 0.9 }}
                      onClick={triggerTurboBoost}
                    >
                      <Volume2 size={16} />
                      TURBO ⚡
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* MARQUEE VELOCIDAD */}
          <div className="ticker-wrap" aria-hidden="true">
            <div className="ticker-track">
              {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
                <span key={idx} className="ticker-item">
                  <span>{item}</span>
                  <span className="ticker-sep">★</span>
                </span>
              ))}
            </div>
          </div>

          {/* 2. EL CHOFER: JOSÉ MARTÍNEZ */}
          <section id="chofer" className="section">
            <div className="container">
              <div className="section-header">
                <span className="section-kicker">👤 SOBRE MÍ</span>
                <h2 className="section-title">SOY {SITE_CONFIG.driver.fullName.toUpperCase()}</h2>
                <p className="section-desc">
                  Conocé quién te lleva y mis números reales en las plataformas.
                </p>
              </div>

              <div className="driver-grid">
                <motion.div
                  className="pop-card"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 18,
                        background: "var(--volt)",
                        border: "2.5px solid var(--ink)",
                        boxShadow: "0 4px 0 var(--ink)",
                        display: "grid",
                        placeItems: "center",
                        fontFamily: "var(--font-display)",
                        fontSize: "1.5rem",
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      {SITE_CONFIG.driver.shortName}
                    </div>
                    <div>
                      <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.35rem", fontWeight: 800 }}>
                        {SITE_CONFIG.driver.fullName}
                      </h3>
                      <div style={{ fontSize: "0.86rem", color: "var(--cyan-deep)", fontWeight: 700 }}>
                        {SITE_CONFIG.driver.role}
                      </div>
                    </div>
                  </div>

                  <p style={{ color: "var(--ink-soft)", lineHeight: 1.65, fontSize: "0.96rem", marginBottom: 16 }}>
                    {SITE_CONFIG.driver.bio}
                  </p>

                  {/* HABILITACIONES Y SEGURIDAD AL DÍA */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                      gap: 10,
                      marginBottom: 18,
                    }}
                  >
                    {SITE_CONFIG.driver.credentials.map((cred) => (
                      <div
                        key={cred.title}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 9,
                          padding: "10px 12px",
                          borderRadius: 14,
                          background: "#f0fdf4",
                          border: "1.5px solid var(--ink)",
                        }}
                      >
                        <span style={{ fontSize: "1.25rem", lineHeight: 1.1 }}>{cred.emoji}</span>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: "0.84rem", color: "var(--ink)" }}>
                            ✓ {cred.title}
                          </div>
                          <div style={{ fontSize: "0.74rem", color: "var(--ink-soft)", marginTop: 2 }}>
                            {cred.desc}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
                    {SITE_CONFIG.driver.badges.map((b) => (
                      <span
                        key={b.label}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "6px 12px",
                          borderRadius: 999,
                          background: "#f1f5f9",
                          border: "1.5px solid var(--ink)",
                          fontSize: "0.8rem",
                          fontWeight: 700,
                        }}
                      >
                        {b.emoji} {b.label}
                      </span>
                    ))}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      paddingTop: 14,
                      borderTop: "2px dashed rgba(15,23,42,0.14)",
                    }}
                  >
                    <div style={{ position: "relative" }}>
                      <motion.button
                        type="button"
                        id="hype-applause-btn"
                        className="btn-coral"
                        whileTap={{ scale: 0.9 }}
                        onClick={triggerHype}
                      >
                        <Flame size={17} />
                        Buena onda ({hypeCount}) 🔥
                      </motion.button>

                      <AnimatePresence>
                        {floatingEmotes.map((em) => (
                          <motion.span
                            key={em.id}
                            initial={{ opacity: 1, y: 0, x: em.x * 0.2, scale: 0.8 }}
                            animate={{ opacity: 0, y: -100, x: em.x, scale: 1.55 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1.05, ease: "easeOut" }}
                            style={{
                              position: "absolute",
                              left: "50%",
                              top: 0,
                              pointerEvents: "none",
                              fontSize: "1.5rem",
                            }}
                          >
                            {em.emoji}
                          </motion.span>
                        ))}
                      </AnimatePresence>
                    </div>

                    <a
                      href={`tel:+${SITE_CONFIG.whatsappRaw}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        fontWeight: 800,
                        fontSize: "0.88rem",
                        color: "var(--cyan-deep)",
                      }}
                    >
                      <Phone size={15} />
                      {SITE_CONFIG.whatsappDisplay}
                    </a>
                  </div>
                </motion.div>

                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {SITE_CONFIG.platforms.map((plat) => (
                    <motion.div key={plat.id} className="pop-card" whileHover={{ y: -3 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.35rem" }}>
                          {plat.emoji} {plat.name}
                        </strong>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            background: "#fef3c7",
                            border: "2px solid var(--ink)",
                            borderRadius: 999,
                            padding: "4px 10px",
                            fontFamily: "var(--font-mono)",
                            fontWeight: 800,
                          }}
                        >
                          <Star size={15} fill="#ffb800" color="#0f172a" />
                          {plat.rating}
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "0.86rem",
                          color: "var(--ink-soft)",
                          marginTop: 8,
                        }}
                      >
                        <span>{plat.tier}</span>
                        <strong style={{ color: "var(--ink)" }}>{plat.trips}</strong>
                      </div>
                      <div style={{ fontSize: "0.84rem", color: "#15803d", fontWeight: 700, marginTop: 6 }}>
                        ✓ {plat.highlight}
                      </div>
                    </motion.div>
                  ))}

                  <div className="pop-card" style={{ background: "var(--volt)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800 }}>
                      <Sparkles size={18} />
                      <span>¿Te gustó viajar conmigo?</span>
                    </div>
                    <p style={{ fontSize: "0.88rem", marginTop: 5, lineHeight: 1.48 }}>
                      Guardá esta web o escribime por WhatsApp para coordinar directo tu próximo
                      vuelo, evento o viaje privado.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. VIAJES PRIVADOS + MEDIOS DE PAGO & FACTURACIÓN ELECTRÓNICA */}
          <section id="viajes" className="section">
            <div className="container">
              <div className="section-header">
                <span className="section-kicker">🚀 RESERVA DIRECTA EN 1 TOQUE</span>
                <h2 className="section-title">VIAJES PRIVADOS & SERVICIOS</h2>
                <p className="section-desc">
                  Elegí el tipo de traslado y se abre WhatsApp listo para cotizar al toque.
                </p>
              </div>

              <div className="trips-grid">
                {SITE_CONFIG.quickTrips.map((trip) => (
                  <motion.div
                    key={trip.id}
                    className="trip-card"
                    whileHover={{ y: -3 }}
                  >
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "1.9rem" }}>{trip.emoji}</span>
                        <span
                          style={{
                            background: "var(--volt)",
                            border: "1.5px solid var(--ink)",
                            borderRadius: 999,
                            padding: "3px 10px",
                            fontFamily: "var(--font-mono)",
                            fontSize: "0.7rem",
                            fontWeight: 800,
                          }}
                        >
                          {trip.tag}
                        </span>
                      </div>
                      <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", marginTop: 10 }}>
                        {trip.title}
                      </h3>
                      <p style={{ fontSize: "0.88rem", color: "var(--ink-soft)", marginTop: 4 }}>
                        {trip.subtitle}
                      </p>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        marginTop: 6,
                      }}
                    >
                      <a
                        href={buildWhatsAppUrl(trip.msg)}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          fontWeight: 800,
                          color: "var(--cyan-deep)",
                          fontSize: "0.9rem",
                        }}
                      >
                        Cotizar por WhatsApp <ArrowRight size={16} />
                      </a>
                      <Link
                        href={`/${trip.slug}`}
                        style={{
                          fontSize: "0.8rem",
                          fontWeight: 800,
                          color: "var(--ink)",
                          textDecoration: "underline",
                          textUnderlineOffset: "3px",
                        }}
                      >
                        Ver info de la ruta
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* GUÍAS Y ZONAS DE COBERTURA EN URUGUAY (SEO + GEO) */}
              <div className="pop-card" style={{ marginTop: 16, background: "#f8fafc" }}>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.74rem",
                    fontWeight: 800,
                    color: "var(--cyan-deep)",
                    marginBottom: 8,
                  }}
                >
                  🗺️ RUTAS Y SERVICIOS EN URUGUAY
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {LOCAL_ROUTE_PAGES.map((route) => (
                    <Link
                      key={route.slug}
                      href={`/${route.slug}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "7px 13px",
                        borderRadius: 999,
                        background: "#ffffff",
                        border: "2px solid var(--ink)",
                        boxShadow: "0 3px 0 var(--ink)",
                        fontSize: "0.82rem",
                        fontWeight: 800,
                      }}
                    >
                      <span>{route.emoji}</span>
                      <span>{route.shortLabel}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* MEDIOS DE PAGO Y FACTURACIÓN ELECTRÓNICA */}
              <div className="pop-card" style={{ marginTop: 18, background: "#ffffff" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <CreditCard size={20} color="#0284c7" />
                  <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 800 }}>
                    MEDIOS DE PAGO & FACTURACIÓN
                  </h3>
                </div>

                <div className="tele-grid" style={{ marginTop: 0 }}>
                  {SITE_CONFIG.paymentMethods.map((pm) => (
                    <div key={pm.label} className="tele-box" style={{ background: "#f8fafc" }}>
                      <div style={{ fontSize: "1.45rem" }}>{pm.emoji}</div>
                      <div style={{ fontWeight: 800, fontSize: "0.86rem", marginTop: 4 }}>
                        {pm.label}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "var(--ink-soft)", marginTop: 2 }}>
                        {pm.detail}
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: 14,
                    padding: "12px 14px",
                    borderRadius: 14,
                    background: "#ecfccb",
                    border: "2px solid var(--ink)",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: "0.88rem",
                    fontWeight: 700,
                  }}
                >
                  <FileCheck2 size={20} style={{ flexShrink: 0 }} />
                  <span>{SITE_CONFIG.electronicInvoiceNote}</span>
                </div>
              </div>
            </div>
          </section>

          {/* 4. EL AUTO: DONGFENG NAMMI 330 EU */}
          <section id="auto" className="section">
            <div className="container">
              <div className="section-header">
                <span className="section-kicker">⚡ EL AUTO EN EL QUE VIAJÁS</span>
                <h2 className="section-title">{SITE_CONFIG.car.model}</h2>
                <p className="section-desc">{SITE_CONFIG.car.tagline}</p>
              </div>

              <div className="car-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={carView === "360"}
                  className={`car-tab ${carView === "360" ? "active" : ""}`}
                  onClick={() => setCarView("360")}
                >
                  🔄 Vista 360°
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={carView === "interiorFront"}
                  className={`car-tab ${carView === "interiorFront" ? "active" : ""}`}
                  onClick={() => setCarView("interiorFront")}
                >
                  🎛️ Tablero
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={carView === "interiorRear"}
                  className={`car-tab ${carView === "interiorRear" ? "active" : ""}`}
                  onClick={() => setCarView("interiorRear")}
                >
                  🛋️ Asientos
                </button>
              </div>

              {carView === "360" ? (
                <CarViewer360 />
              ) : (
                <motion.div
                  key={carView}
                  className="car-stage"
                  initial={{ opacity: 0.4, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25 }}
                >
                  <img
                    src={
                      carView === "interiorFront"
                        ? SITE_CONFIG.car.images.interiorFront
                        : SITE_CONFIG.car.images.interiorRear
                    }
                    alt={
                      carView === "interiorFront"
                        ? "Tablero acolchado blanco y pantalla 12.8 pulgadas del Dongfeng Nammi 330 EU"
                        : "Plazas traseras en eco-cuero negro del Dongfeng Nammi 330 EU"
                    }
                    className="car-stage-img"
                  />
                </motion.div>
              )}

              <div className="tele-grid">
                {SITE_CONFIG.car.telemetry.map((t) => (
                  <motion.div
                    key={t.label}
                    className="tele-box"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        color: "var(--ink-muted)",
                      }}
                    >
                      {t.label}
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "1.35rem",
                        fontWeight: 800,
                        color: "var(--cyan-deep)",
                        margin: "3px 0",
                      }}
                    >
                      {t.value}
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "var(--ink-soft)", fontWeight: 600 }}>
                      {t.unit}
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="features-grid">
                {SITE_CONFIG.car.features.map((feat, idx) => (
                  <motion.div
                    key={feat.title}
                    className="feature-row"
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.3, delay: idx * 0.04 }}
                  >
                    <span style={{ fontSize: "1.55rem", lineHeight: 1 }}>{feat.emoji}</span>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "0.96rem", marginBottom: 3 }}>
                        {feat.title}
                      </div>
                      <div style={{ fontSize: "0.86rem", color: "var(--ink-soft)", lineHeight: 1.48 }}>
                        {feat.desc}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* 5. SALA ARCADE A BORDO */}
          <section id="juego" className="section">
            <div className="container">
              <div className="section-header">
                <span className="section-kicker">🕹️ SALA ARCADE · SOLO Y MULTIJUGADOR</span>
                <h2 className="section-title">JUEGOS PARA EL VIAJE</h2>
                <p className="section-desc">
                  Jugá solo con ranking global online o armá sala de 2 a 4 amigos en el auto con
                  Trivia Flash y Duelo Turbo.
                </p>
              </div>
              <ArcadeHub />
            </div>
          </section>

          {/* 6. FAQ */}
          <section id="faq" className="section">
            <div className="container">
              <div className="section-header">
                <span className="section-kicker">❓ DUDAS RÁPIDAS</span>
                <h2 className="section-title">PREGUNTAS FRECUENTES</h2>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {SITE_CONFIG.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.q} className="faq-item">
                      <button
                        type="button"
                        className="faq-trigger"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${idx}`}
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          size={18}
                          style={{
                            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 0.2s",
                            flexShrink: 0,
                          }}
                        />
                      </button>
                      <div
                        id={`faq-panel-${idx}`}
                        className={`faq-collapse ${isOpen ? "open" : ""}`}
                      >
                        <div className="faq-collapse-inner">
                          <div className="faq-body">{faq.a}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer
          style={{
            borderTop: "2px solid rgba(15,23,42,0.1)",
            padding: "28px 0 40px",
            marginTop: 20,
            color: "var(--ink-soft)",
            fontSize: "0.86rem",
          }}
        >
          <div
            className="container"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <nav
              aria-label="Rutas de traslados en Uruguay"
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px 16px",
                fontSize: "0.82rem",
                fontWeight: 700,
              }}
            >
              {LOCAL_ROUTE_PAGES.map((route) => (
                <Link
                  key={route.slug}
                  href={`/${route.slug}`}
                  style={{ color: "var(--ink-soft)", textDecoration: "underline", textUnderlineOffset: "3px" }}
                >
                  {route.emoji} {route.shortLabel}
                </Link>
              ))}
            </nav>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div>
                <strong style={{ color: "var(--ink)" }}>⚡ {SITE_CONFIG.driver.fullName}</strong> ·{" "}
                {SITE_CONFIG.brand} · {SITE_CONFIG.city} · {SITE_CONFIG.domain}
              </div>
              <button
                type="button"
                onClick={() => setLoaded(false)}
                style={{ color: "var(--cyan-deep)", fontWeight: 800 }}
              >
                🔄 Repetir intro del Nammi
              </button>
            </div>
          </div>
        </footer>

        {/* MOBILE DOCK */}
        <nav className="mobile-dock" aria-label="Accesos rápidos">
          <a href="#viajes" className="dock-item">
            <MapPin size={18} />
            <span>Privados</span>
          </a>
          <a href="#auto" className="dock-item">
            <Car size={18} />
            <span>Nammi</span>
          </a>
          <a href="#juego" className="dock-item">
            <Gamepad2 size={18} />
            <span>Jugar</span>
          </a>
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="dock-item highlight"
          >
            <MessageCircle size={18} />
            <span>WhatsApp</span>
          </a>
        </nav>
      </div>
    </>
  );
}
