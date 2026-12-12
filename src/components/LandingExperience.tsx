"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Car,
  ChevronDown,
  Flame,
  Gamepad2,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import AmbientMotionCanvas from "./AmbientMotionCanvas";
import IgnitionLoader from "./IgnitionLoader";
import RamblaRushGame from "./RamblaRushGame";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/data/siteConfig";

interface FloatingEmote {
  id: number;
  emoji: string;
  x: number;
}

const TICKER_ITEMS = [
  "⚡ 100% ELÉCTRICO EN MONTEVIDEO",
  "✈️ AEROPUERTO DE CARRASCO 24/7",
  "⭐ 4.98 UBER · 4.99 CABIFY",
  "⛴️ PUERTO & BUQUEBUS",
  "🏖️ PUNTA DEL ESTE & INTERIOR",
  "🎮 MINIJUEGO A BORDO",
  "🔋 CARGADOR USB-C & CLIMA BI-ZONA",
];

const HYPE_EMOJIS = ["🔥", "⚡", "⭐", "🚀", "🧉", "👏"];

export default function LandingExperience() {
  const [loaded, setLoaded] = useState(false);
  const [carView, setCarView] = useState<"exterior" | "interior">("exterior");
  const [turboFlash, setTurboFlash] = useState(false);
  const [turboCount, setTurboCount] = useState(0);
  const [hypeCount, setHypeCount] = useState(148);
  const [floatingEmotes, setFloatingEmotes] = useState<FloatingEmote[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleLoaderDone = useCallback(() => {
    setLoaded(true);
  }, []);

  const triggerTurboBoost = () => {
    setTurboFlash(true);
    setTurboCount((c) => c + 1);
    setTimeout(() => setTurboFlash(false), 450);
  };

  const triggerHype = () => {
    setHypeCount((c) => c + 1);
    const burst: FloatingEmote[] = Array.from({ length: 5 }, (_, idx) => ({
      id: Date.now() + idx + Math.random(),
      emoji: HYPE_EMOJIS[Math.floor(Math.random() * HYPE_EMOJIS.length)],
      x: (Math.random() - 0.5) * 140,
    }));
    setFloatingEmotes((prev) => [...prev.slice(-15), ...burst]);
    setTimeout(() => {
      setFloatingEmotes((prev) => prev.filter((item) => !burst.some((b) => b.id === item.id)));
    }, 1200);
  };

  return (
    <>
      {!loaded && <IgnitionLoader onComplete={handleLoaderDone} />}
      <AmbientMotionCanvas />

      <div className="page-shell">
        {/* NAVBAR */}
        <header className="navbar">
          <div className="container navbar-inner">
            <a href="#inicio" className="brand-mark">
              <span className="brand-bolt">⚡</span>
              <span>{SITE_CONFIG.brand}</span>
            </a>

            <nav className="nav-links" aria-label="Navegación principal">
              <a href="#chofer">El Chofer</a>
              <a href="#auto">La Nave EV</a>
              <a href="#juego">🎮 Minijuego</a>
              <a href="#viajes">Viajes Privados</a>
              <a href="#faq">Preguntas</a>
            </nav>

            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-cta"
            >
              <MessageCircle size={17} />
              WhatsApp
            </a>
          </div>
        </header>

        {/* HERO */}
        <main id="inicio">
          <section className="hero">
            <div className="container hero-grid">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="hero-eyebrow">
                  <Zap size={15} />
                  <span>MONTEVIDEO · UBER & CABIFY · TRASLADOS PRIVADOS</span>
                </div>

                <h1 className="hero-title">
                  VIAJÁ EN MODO <span className="hero-title-accent">ELÉCTRICO ⚡</span>
                </h1>

                <p className="hero-subtitle">
                  ¿Estás arriba del auto ahora o querés agendar tu próximo traslado privado? Conocé
                  a <strong>{SITE_CONFIG.driver.shortName}</strong>, descubrí la nave 100%
                  eléctrica, jugá a <strong>Rambla Rush EV</strong> en el viaje y guardá el contacto
                  directo por WhatsApp.
                </p>

                <div className="hero-actions">
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <MessageCircle size={20} />
                    Pedir Viaje por WhatsApp
                  </a>
                  <a href="#juego" className="btn-secondary">
                    <Gamepad2 size={20} />
                    Jugar Ahora 🎮
                  </a>
                </div>

                <div className="hero-metrics-strip">
                  <div className="mini-stat">
                    <div className="mini-stat-value" style={{ color: "var(--amber)" }}>
                      4.98 ⭐
                    </div>
                    <div className="mini-stat-label">Uber & Cabify</div>
                  </div>
                  <div className="mini-stat">
                    <div className="mini-stat-value" style={{ color: "var(--cyan)" }}>
                      {SITE_CONFIG.driver.completedTrips}
                    </div>
                    <div className="mini-stat-label">Viajes hechos</div>
                  </div>
                  <div className="mini-stat">
                    <div className="mini-stat-value" style={{ color: "var(--volt)" }}>
                      100% EV
                    </div>
                    <div className="mini-stat-label">Cero ruido</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="hero-visual"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  x: turboFlash ? [0, -5, 5, -3, 0] : 0,
                }}
                transition={{ duration: turboFlash ? 0.3 : 0.7 }}
              >
                <div className="car-stage">
                  <img
                    src={SITE_CONFIG.car.images.exterior}
                    alt="Auto 100% eléctrico de JM Traslados en la Rambla de Montevideo"
                    className="car-stage-img"
                  />
                  <div className="car-stage-vignette" />

                  <AnimatePresence>
                    {turboFlash && (
                      <motion.div
                        className="flash-burst"
                        initial={{ opacity: 0.95 }}
                        animate={{ opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45 }}
                      />
                    )}
                  </AnimatePresence>

                  <div className="car-stage-hud">
                    <div className="car-hud-left">
                      <span className="car-hud-tag">
                        {turboCount > 0
                          ? `⚡ BOOST ACTIVADO x${turboCount} · 100% TORQUE`
                          : "⚡ RAMBLA DE MONTEVIDEO · MODO SILENCIO"}
                      </span>
                      <span className="car-hud-name">
                        {SITE_CONFIG.car.model} · {SITE_CONFIG.car.year}
                      </span>
                    </div>

                    <button
                      type="button"
                      id="turbo-boost-btn"
                      className="turbo-btn"
                      onClick={triggerTurboBoost}
                    >
                      <Zap size={15} />
                      ACELERAR ⚡
                    </button>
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
                  <span className="ticker-sep">///</span>
                </span>
              ))}
            </div>
          </div>

          {/* SECCIÓN EL CHOFER + UBER/CABIFY */}
          <section id="chofer" className="section">
            <div className="container">
              <div className="section-header">
                <div className="section-kicker">👤 QUIÉN TE LLEVA</div>
                <h2 className="section-title">TU CHOFER DE CONFIANZA EN MONTEVIDEO</h2>
                <p className="section-desc">
                  La tranquilidad de saber con quién viajás, respaldada por miles de viajes 5
                  estrellas en apps.
                </p>
              </div>

              <div className="driver-grid">
                <motion.div
                  className="surface-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="driver-top">
                    <div className="driver-avatar">{SITE_CONFIG.driver.shortName}</div>
                    <div>
                      <h3 className="driver-name">{SITE_CONFIG.driver.fullName}</h3>
                      <div className="driver-role">{SITE_CONFIG.driver.role}</div>
                    </div>
                  </div>

                  <p className="driver-bio">{SITE_CONFIG.driver.bio}</p>

                  <div className="badge-row">
                    {SITE_CONFIG.driver.badges.map((b) => (
                      <span key={b.label} className="driver-chip">
                        <span>{b.emoji}</span>
                        <span>{b.label}</span>
                      </span>
                    ))}
                  </div>

                  <div className="hype-bar">
                    <div style={{ position: "relative" }}>
                      <button
                        type="button"
                        id="hype-applause-btn"
                        className="hype-btn"
                        onClick={triggerHype}
                      >
                        <Flame size={18} />
                        Tirar buena onda ({hypeCount}) 🔥
                      </button>

                      <AnimatePresence>
                        {floatingEmotes.map((em) => (
                          <motion.span
                            key={em.id}
                            initial={{ opacity: 1, y: 0, x: em.x * 0.2, scale: 0.8 }}
                            animate={{ opacity: 0, y: -95, x: em.x, scale: 1.5 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1.05, ease: "easeOut" }}
                            style={{
                              position: "absolute",
                              left: "50%",
                              top: 0,
                              pointerEvents: "none",
                              fontSize: "1.45rem",
                            }}
                          >
                            {em.emoji}
                          </motion.span>
                        ))}
                      </AnimatePresence>
                    </div>

                    <a
                      href={`tel:+${SITE_CONFIG.whatsappRaw}`}
                      className="driver-chip"
                      style={{ color: "var(--cyan)" }}
                    >
                      <Phone size={15} />
                      {SITE_CONFIG.whatsappDisplay}
                    </a>
                  </div>
                </motion.div>

                <div className="platforms-stack">
                  {SITE_CONFIG.platforms.map((plat, idx) => (
                    <motion.div
                      key={plat.id}
                      className="platform-card"
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.45, delay: idx * 0.1 }}
                    >
                      <div className="platform-head">
                        <div className="platform-title">
                          <span>{plat.emoji}</span>
                          <span>{plat.name}</span>
                        </div>
                        <div className="platform-rating">
                          <Star size={18} fill="#ffb800" color="#ffb800" />
                          <span>{plat.rating}</span>
                        </div>
                      </div>

                      <div className="platform-meta">
                        <span>{plat.tier}</span>
                        <span style={{ fontFamily: "var(--font-mono)", color: "var(--text-primary)" }}>
                          {plat.trips}
                        </span>
                      </div>

                      <div className="platform-highlight">✓ {plat.highlight}</div>
                    </motion.div>
                  ))}

                  <div
                    className="platform-card"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(184,255,0,0.14), rgba(0,240,255,0.08))",
                      borderColor: "rgba(184,255,0,0.32)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800 }}>
                      <Sparkles size={18} color="#b8ff00" />
                      <span>¿Te gustó el viaje por app?</span>
                    </div>
                    <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                      Agendame directo para tu próximo vuelo, ida a Buquebus o viaje especial sin
                      depender de la suerte del algoritmo.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECCIÓN LA NAVE (EL AUTO) */}
          <section id="auto" className="section">
            <div className="container">
              <div className="section-header">
                <div className="section-kicker">⚡ FICHA TÉCNICA DE LA NAVE</div>
                <h2 className="section-title">EL AUTO: CONFORT 100% ELÉCTRICO</h2>
                <p className="section-desc">{SITE_CONFIG.car.tagline}</p>
              </div>

              <div className="car-tabs" role="tablist" aria-label="Vista del vehículo">
                <button
                  type="button"
                  role="tab"
                  aria-selected={carView === "exterior"}
                  className={`car-tab ${carView === "exterior" ? "active" : ""}`}
                  onClick={() => setCarView("exterior")}
                >
                  🚘 Exterior
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={carView === "interior"}
                  className={`car-tab ${carView === "interior" ? "active" : ""}`}
                  onClick={() => setCarView("interior")}
                >
                  🛋️ Interior & Confort
                </button>
              </div>

              <div className="car-showcase-grid">
                <div>
                  <motion.div
                    key={carView}
                    className="car-stage"
                    initial={{ opacity: 0.4, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35 }}
                  >
                    <img
                      src={
                        carView === "exterior"
                          ? SITE_CONFIG.car.images.exterior
                          : SITE_CONFIG.car.images.interior
                      }
                      alt={
                        carView === "exterior"
                          ? "Exterior del auto eléctrico"
                          : "Interior amplio y limpio para pasajeros"
                      }
                      className="car-stage-img"
                    />
                  </motion.div>

                  <div className="telemetry-grid">
                    {SITE_CONFIG.car.telemetry.map((t) => (
                      <div key={t.label} className="telemetry-box">
                        <div className="telemetry-label">{t.label}</div>
                        <div className="telemetry-val">{t.value}</div>
                        <div className="telemetry-unit">{t.unit}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="features-list">
                  {SITE_CONFIG.car.features.map((feat, idx) => (
                    <motion.div
                      key={feat.title}
                      className="feature-row"
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.35, delay: idx * 0.05 }}
                    >
                      <span className="feature-emoji">{feat.emoji}</span>
                      <div>
                        <div className="feature-title">{feat.title}</div>
                        <div className="feature-desc">{feat.desc}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* SECCIÓN MINIJUEGO */}
          <section id="juego" className="section">
            <div className="container">
              <RamblaRushGame />
            </div>
          </section>

          {/* SECCIÓN VIAJES PRIVADOS */}
          <section id="viajes" className="section">
            <div className="container">
              <div className="section-header">
                <div className="section-kicker">🚀 RESERVA EN 1 TOQUE</div>
                <h2 className="section-title">VIAJES PRIVADOS & TRASLADOS</h2>
                <p className="section-desc">
                  Elegí tu destino y se abre WhatsApp directo con el mensaje listo para cotizar al
                  toque.
                </p>
              </div>

              <div className="trips-grid">
                {SITE_CONFIG.quickTrips.map((trip) => (
                  <motion.a
                    key={trip.id}
                    href={buildWhatsAppUrl(trip.msg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="trip-card"
                    whileHover={{ y: -4 }}
                  >
                    <div>
                      <div className="trip-head">
                        <span className="trip-emoji">{trip.emoji}</span>
                        <span className="trip-tag">{trip.tag}</span>
                      </div>
                      <h3 className="trip-title" style={{ marginTop: 12 }}>
                        {trip.title}
                      </h3>
                      <p className="trip-sub" style={{ marginTop: 6 }}>
                        {trip.subtitle}
                      </p>
                    </div>
                    <div className="trip-cta">
                      <span>Cotizar por WhatsApp</span>
                      <ArrowRight size={16} />
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>
          </section>

          {/* SECCIÓN RESEÑAS */}
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div className="section-kicker">⭐ RECOMENDACIONES</div>
                <h2 className="section-title">LO QUE DICEN LOS PASAJEROS</h2>
              </div>

              <div className="reviews-grid">
                {SITE_CONFIG.reviews.map((rev) => (
                  <div key={rev.name} className="review-card">
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                        <span className="review-stars">{"★".repeat(rev.rating)}</span>
                        <span>{rev.emoji}</span>
                      </div>
                      <p className="review-text">“{rev.text}”</p>
                    </div>
                    <div>
                      <div className="review-author">{rev.name}</div>
                      <div className="review-trip">{rev.trip}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECCIÓN PREGUNTAS FRECUENTES */}
          <section id="faq" className="section">
            <div className="container">
              <div className="section-header">
                <div className="section-kicker">❓ DUDAS RÁPIDAS</div>
                <h2 className="section-title">PREGUNTAS FRECUENTES</h2>
              </div>

              <div className="faq-list">
                {SITE_CONFIG.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.q} className="faq-item">
                      <button
                        type="button"
                        className="faq-trigger"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          size={18}
                          style={{
                            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 0.2s",
                            flexShrink: 0,
                            color: "var(--cyan)",
                          }}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            style={{ overflow: "hidden" }}
                          >
                            <div className="faq-body">{faq.a}</div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="footer">
          <div className="container footer-inner">
            <div>
              <strong style={{ color: "var(--text-primary)", fontFamily: "var(--font-display)" }}>
                ⚡ {SITE_CONFIG.brand}
              </strong>{" "}
              · {SITE_CONFIG.city} · {SITE_CONFIG.domain}
            </div>
            <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--volt)", fontWeight: 700 }}
              >
                💬 {SITE_CONFIG.whatsappDisplay}
              </a>
              <button
                type="button"
                onClick={() => setLoaded(false)}
                style={{ color: "var(--cyan)", fontSize: "0.84rem", fontWeight: 600 }}
              >
                🔄 Repetir encendido EV
              </button>
            </div>
          </div>
        </footer>

        {/* MOBILE DOCK */}
        <nav className="mobile-dock" aria-label="Accesos rápidos">
          <a href="#auto" className="dock-item">
            <Car size={18} />
            <span>El Auto</span>
          </a>
          <a href="#juego" className="dock-item">
            <Gamepad2 size={18} />
            <span>Jugar</span>
          </a>
          <a href="#viajes" className="dock-item">
            <MapPin size={18} />
            <span>Privados</span>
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
