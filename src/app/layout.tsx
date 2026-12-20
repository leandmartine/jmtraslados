import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { CORE_SEO_KEYWORDS, GEO_META, SITE_URL } from "@/data/seoConfig";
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

const DEFAULT_TITLE =
  "JM Traslados ⚡ | Traslados de Pasajeros en Uruguay · Chofer Privado, Uber & Cabify";
const DEFAULT_DESCRIPTION =
  "Traslados privados de pasajeros en Montevideo y todo Uruguay en Dongfeng Nammi 330 EU 100% eléctrico. Aeropuerto de Carrasco (MVD), Buquebus, Punta del Este y corporativos. Chofer 4.98⭐ en Uber y 4.99⭐ en Cabify, POS a bordo y factura electrónica.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | JM Traslados Uruguay",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: "JM Traslados",
  keywords: CORE_SEO_KEYWORDS,
  authors: [{ name: "José Martínez", url: SITE_URL }],
  creator: "José Martínez — JM Traslados",
  publisher: "JM Traslados Uruguay",
  category: "Transporte y Traslados de Pasajeros",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48 32x32 16x16" },
      { url: "/icon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  alternates: {
    canonical: "/",
    languages: {
      "es-UY": "/",
      "es": "/",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "JM Traslados ⚡ | Traslados Privados en Montevideo, Carrasco & Punta del Este",
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    siteName: "JM Traslados Uruguay",
    locale: GEO_META.locale,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "JM Traslados ⚡ | Traslados Eléctricos en Uruguay · 4.98⭐ Uber & Cabify",
    description:
      "Chofer privado en Montevideo, Aeropuerto de Carrasco, Buquebus y Punta del Este en Dongfeng Nammi 330 EU 100% eléctrico. POS y factura electrónica.",
  },
  formatDetection: {
    telephone: true,
    address: false,
    email: false,
  },
  other: {
    "geo.region": GEO_META.regionCode,
    "geo.placename": `${GEO_META.city}, ${GEO_META.countryName}`,
    "geo.position": GEO_META.position,
    ICBM: GEO_META.icbm,
    "content-language": GEO_META.language,
  },
};

export const viewport: Viewport = {
  themeColor: "#f5f8ff",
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
      className={`${bricolage.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
