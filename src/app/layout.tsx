import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const chakraPetch = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "JM Traslados ⚡ | Chofer Uber, Cabify & Viajes Privados en Montevideo",
  description:
    "Viajá en auto 100% eléctrico por Montevideo, Aeropuerto de Carrasco, Buquebus y Punta del Este. Calificación 4.98⭐ en Uber y Cabify. Jugá a Rambla Rush EV mientras viajás y reservá directo por WhatsApp.",
  metadataBase: new URL("https://jmtraslados.app"),
  openGraph: {
    title: "JM Traslados ⚡ | Tu Chofer Eléctrico en Montevideo",
    description:
      "Auto 100% eléctrico, calificación 4.98⭐, viajes privados al Aeropuerto y minijuego a bordo.",
    url: "https://jmtraslados.app",
    siteName: "JM Traslados",
    locale: "es_UY",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#06090e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-UY"
      className={`${chakraPetch.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
