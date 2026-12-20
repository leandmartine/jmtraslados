import { ImageResponse } from "next/og";

export const alt =
  "JM Traslados Uruguay — Traslados privados en Dongfeng Nammi 330 EU 100% eléctrico";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #eef6ff 0%, #dbeafe 55%, #ecfccb 100%)",
          color: "#0f172a",
          fontFamily: "system-ui, sans-serif",
          border: "14px solid #0f172a",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "18px",
                background: "#c4ff00",
                border: "4px solid #0f172a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "34px",
                fontWeight: 900,
              }}
            >
              ⚡
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "34px", fontWeight: 900, letterSpacing: "-0.02em" }}>
                JM TRASLADOS
              </span>
              <span style={{ fontSize: "20px", fontWeight: 700, color: "#0284c7" }}>
                jmtraslados.app · Montevideo, Uruguay
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: "12px 22px",
              borderRadius: "999px",
              background: "#0f172a",
              color: "#c4ff00",
              fontSize: "22px",
              fontWeight: 800,
            }}
          >
            100% ELÉCTRICO · 0 EMISIONES
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Traslados de Pasajeros en Uruguay</span>
            <span style={{ color: "#0284c7" }}>Aeropuerto · Buquebus · Punta del Este</span>
          </div>

          <div
            style={{
              fontSize: "26px",
              fontWeight: 600,
              color: "#334155",
              maxWidth: "960px",
              lineHeight: 1.35,
            }}
          >
            José Martínez · Dongfeng Nammi 330 EU · Chofer Privado, Uber & Cabify con POS a bordo
            y facturación electrónica.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "16px",
            width: "100%",
          }}
        >
          {[
            "⭐ 4.98 Uber · 4.99 Cabify",
            "✈️ Carrasco MVD 24/7",
            "🧾 Factura Electrónica",
            "💳 POS Crédito y Débito",
          ].map((badge) => (
            <div
              key={badge}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "14px 20px",
                borderRadius: "16px",
                background: "#ffffff",
                border: "3px solid #0f172a",
                fontSize: "21px",
                fontWeight: 800,
              }}
            >
              {badge}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
