import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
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
  title: "JM Traslados ⚡ | Dongfeng Nammi 330 EU · Uber, Cabify & Privados",
  description:
    "Viajá en Dongfeng Nammi 330 EU 100% eléctrico por Montevideo, Aeropuerto de Carrasco, Buquebus y Punta del Este. Calificación 4.98⭐, minijuego a bordo y reserva directa por WhatsApp.",
  metadataBase: new URL("https://jmtraslados.app"),
  openGraph: {
    title: "JM Traslados ⚡ | Tu Dongfeng Nammi Eléctrico en Montevideo",
    description:
      "Dongfeng Nammi 330 EU 100% eléctrico, ADAS, cargador inalámbrico, calificación 4.98⭐ y minijuego a bordo.",
    url: "https://jmtraslados.app",
    siteName: "JM Traslados",
    locale: "es_UY",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f5f8ff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-UY"
      className={`${bricolage.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
