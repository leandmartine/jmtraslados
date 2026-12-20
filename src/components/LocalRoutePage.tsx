import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Car,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Gamepad2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/data/siteConfig";
import { LOCAL_ROUTE_PAGES, type LocalRoutePageConfig } from "@/data/seoConfig";

interface LocalRoutePageProps {
  route: LocalRoutePageConfig;
}

export default function LocalRoutePage({ route }: LocalRoutePageProps) {
  const otherRoutes = LOCAL_ROUTE_PAGES.filter((item) => item.slug !== route.slug);
  const whatsappUrl = buildWhatsAppUrl(route.whatsappMsg);

  return (
    <div className="page-shell">
      <div className="daylight-bg" aria-hidden="true">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>

      {/* NAVBAR */}
      <header className="navbar">
        <div className="container navbar-inner">
          <Link href="/" className="brand-mark">
            <span className="brand-badge">⚡</span>
            <span>{SITE_CONFIG.brand}</span>
          </Link>

          <nav className="nav-links" aria-label="Navegación principal">
            <Link href="/">Inicio</Link>
            <Link href="/#chofer">Sobre Mí</Link>
            <Link href="/#auto">El Auto</Link>
            <Link href="/#juego">🎮 Juegos</Link>
          </nav>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-cta"
          >
            <MessageCircle size={16} />
            WhatsApp
          </a>
        </div>
      </header>

      <main>
        {/* HERO LOCAL */}
        <section className="hero">
          <div className="container">
            <nav className="route-breadcrumb" aria-label="Ruta de navegación">
              <Link href="/">Inicio</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{route.shortLabel}</span>
            </nav>

            <div className="hero-grid">
              <div>
                <div className="live-sticker">
                  <span>{route.emoji}</span>
                  <span>{route.badge}</span>
                </div>

                <h1 className="hero-title">
                  {route.h1} <span className="highlight-pill">{route.h1Highlight}</span>
                </h1>

                <p className="hero-subtitle">{route.lead}</p>

                <div className="hero-actions">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <MessageCircle size={20} />
                    {route.ctaLabel}
                  </a>
                  <Link href="/" className="btn-secondary">
                    <ArrowLeft size={18} />
                    Volver al inicio
                  </Link>
                </div>

                <div className="hero-stats">
                  <div className="stat-pop">
                    <div className="stat-pop-val">4.98 ⭐</div>
                    <div className="stat-pop-lbl">Uber · 4.99 Cabify</div>
                  </div>
                  <div className="stat-pop">
                    <div className="stat-pop-val">6.400+</div>
                    <div className="stat-pop-lbl">Viajes en Uruguay</div>
                  </div>
                  <div className="stat-pop">
                    <div className="stat-pop-val">e-Factura</div>
                    <div className="stat-pop-lbl">POS + DGI/BPS</div>
                  </div>
                </div>
              </div>

              <div className="car-stage">
                <span className="car-tag-top">⚡ {SITE_CONFIG.car.model} · 100% ELÉCTRICO</span>
                <img
                  src={SITE_CONFIG.car.images.exterior}
                  alt={`${route.serviceType} en ${SITE_CONFIG.car.model} eléctrico en Uruguay`}
                  className="car-stage-img"
                />
                <div className="car-smoke-ribbon" />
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
                      JOSÉ MARTÍNEZ · CHOFER HABILITADO IMM
                    </div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "1.18rem", fontWeight: 800 }}>
                      {SITE_CONFIG.car.model} ({SITE_CONFIG.car.year})
                    </div>
                  </div>
                  <a
                    href={`tel:+${SITE_CONFIG.whatsappRaw}`}
                    className="btn-coral"
                  >
                    <Phone size={15} />
                    {SITE_CONFIG.whatsappDisplay}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RESUMEN RÁPIDO (GEO FACT BOX) */}
        <section className="section">
          <div className="container">
            <article className="pop-card" style={{ background: "#ffffff" }}>
              <span className="section-kicker">📋 RESUMEN DEL SERVICIO</span>
              <h2 className="section-title" style={{ fontSize: "clamp(1.45rem, 5vw, 2rem)" }}>
                {route.summaryTitle}
              </h2>
              <p className="section-desc" style={{ marginTop: 10 }}>
                {route.summaryText}
              </p>

              <div className="tele-grid" style={{ marginTop: 18 }}>
                {route.quickFacts.map((fact) => (
                  <div key={fact.label} className="tele-box" style={{ background: "#f8fafc", textAlign: "left" }}>
                    <div
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.7rem",
                        fontWeight: 800,
                        color: "var(--cyan-deep)",
                      }}
                    >
                      {fact.label}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: "0.86rem", marginTop: 4, lineHeight: 1.35 }}>
                      {fact.value}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        {/* VENTAJAS DE LA RUTA */}
        <section className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">✨ POR QUÉ ELEGIR JM TRASLADOS</span>
              <h2 className="section-title">VENTAJAS DE VIAJAR CON JOSÉ MARTÍNEZ</h2>
            </div>

            <div className="features-grid" style={{ marginTop: 0 }}>
              {route.highlights.map((feat) => (
                <div key={feat.title} className="feature-row">
                  <span style={{ fontSize: "1.6rem", lineHeight: 1 }}>{feat.emoji}</span>
                  <div>
                    <h3 style={{ fontWeight: 800, fontSize: "0.98rem", marginBottom: 4 }}>
                      {feat.title}
                    </h3>
                    <p style={{ fontSize: "0.88rem", color: "var(--ink-soft)", lineHeight: 1.5 }}>
                      {feat.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* COBERTURA GEOGRÁFICA + CREDENCIALES */}
        <section className="section">
          <div className="container">
            <div className="driver-grid">
              <div className="pop-card">
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <MapPin size={20} color="#0284c7" />
                  <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.28rem", fontWeight: 800 }}>
                    {route.zonesTitle}
                  </h2>
                </div>
                <p style={{ fontSize: "0.9rem", color: "var(--ink-soft)", lineHeight: 1.55 }}>
                  Servicio puerta a puerta en Montevideo y destinos clave de Uruguay, con reserva
                  directa por WhatsApp y seguimiento en vivo.
                </p>
                <ul className="route-zones-list">
                  {route.zones.map((zone) => (
                    <li key={zone} className="route-zone-pill">
                      <CheckCircle2 size={15} color="#0284c7" />
                      <span>{zone}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pop-card" style={{ background: "#f0fdf4" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <ShieldCheck size={20} color="#15803d" />
                  <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.22rem", fontWeight: 800 }}>
                    HABILITACIONES Y PAGOS
                  </h2>
                </div>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 9, fontSize: "0.88rem" }}>
                  {SITE_CONFIG.driver.credentials.map((cred) => (
                    <li key={cred.title} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <span>{cred.emoji}</span>
                      <span>
                        <strong>{cred.title}:</strong> {cred.desc}
                      </span>
                    </li>
                  ))}
                  <li style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                    <CreditCard size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>
                      <strong>POS a bordo:</strong> crédito en cuotas, débito, transferencia local o
                      efectivo (UYU / USD).
                    </span>
                  </li>
                  <li style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                    <FileCheck2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>
                      <strong>Facturación electrónica:</strong> disponible para empresas, agencias y
                      viáticos.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQS DE LA RUTA (100% INDEXABLES EN HTML) */}
        <section className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">❓ PREGUNTAS FRECUENTES</span>
              <h2 className="section-title">DUDAS SOBRE {route.shortLabel.toUpperCase()}</h2>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {route.faqs.map((faq, idx) => (
                <details key={faq.q} className="faq-details" open={idx === 0}>
                  <summary>
                    <span>{faq.q}</span>
                    <span aria-hidden="true" style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>
                      +
                    </span>
                  </summary>
                  <div className="faq-body" style={{ paddingTop: 12 }}>
                    {faq.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA FINAL + OTRAS RUTAS EN URUGUAY */}
        <section className="section">
          <div className="container">
            <div className="pop-card" style={{ background: "var(--volt)", marginBottom: 22 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                <div style={{ maxWidth: 560 }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 800, fontSize: "0.86rem" }}>
                    <Star size={16} fill="#0f172a" />
                    <span>RESERVA DIRECTA SIN TARIFA DINÁMICA</span>
                  </div>
                  <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.55rem", fontWeight: 800, marginTop: 4 }}>
                    ¿Coordinamos tu próximo viaje por WhatsApp?
                  </h2>
                  <p style={{ fontSize: "0.92rem", marginTop: 6, lineHeight: 1.5 }}>
                    Pasame origen, destino, fecha y hora (o número de vuelo / barco) y te respondo
                    al instante con el estimado.
                  </p>
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <MessageCircle size={19} />
                  Cotizar ahora por WhatsApp
                </a>
              </div>
            </div>

            <div className="section-header" style={{ marginBottom: 14 }}>
              <span className="section-kicker">🗺️ MÁS TRASLADOS EN URUGUAY</span>
              <h2 className="section-title" style={{ fontSize: "1.5rem" }}>
                OTRAS RUTAS Y SERVICIOS
              </h2>
            </div>

            <div className="trips-grid">
              {otherRoutes.map((item) => (
                <Link key={item.slug} href={`/${item.slug}`} className="trip-card">
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "1.65rem" }}>{item.emoji}</span>
                      <span
                        style={{
                          background: "#e0f2fe",
                          border: "1.5px solid var(--ink)",
                          borderRadius: 999,
                          padding: "3px 10px",
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.68rem",
                          fontWeight: 800,
                        }}
                      >
                        URUGUAY
                      </span>
                    </div>
                    <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.18rem", marginTop: 8 }}>
                      {item.shortLabel}
                    </h3>
                    <p style={{ fontSize: "0.86rem", color: "var(--ink-soft)", marginTop: 4, lineHeight: 1.45 }}>
                      {item.metaDescription}
                    </p>
                  </div>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      fontWeight: 800,
                      color: "var(--cyan-deep)",
                      fontSize: "0.88rem",
                    }}
                  >
                    Ver detalles del servicio <ArrowRight size={15} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer
        style={{
          borderTop: "2px solid rgba(15,23,42,0.1)",
          padding: "28px 0 40px",
          marginTop: 16,
          color: "var(--ink-soft)",
          fontSize: "0.86rem",
        }}
      >
        <div
          className="container"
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
          <Link href="/" style={{ color: "var(--cyan-deep)", fontWeight: 800 }}>
            ← Volver a la app principal y juegos arcade
          </Link>
        </div>
      </footer>

      {/* MOBILE DOCK */}
      <nav className="mobile-dock" aria-label="Accesos rápidos">
        <Link href="/" className="dock-item">
          <ArrowLeft size={18} />
          <span>Inicio</span>
        </Link>
        <Link href="/#auto" className="dock-item">
          <Car size={18} />
          <span>Nammi</span>
        </Link>
        <Link href="/#juego" className="dock-item">
          <Gamepad2 size={18} />
          <span>Jugar</span>
        </Link>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="dock-item highlight"
        >
          <MessageCircle size={18} />
          <span>WhatsApp</span>
        </a>
      </nav>
    </div>
  );
}
