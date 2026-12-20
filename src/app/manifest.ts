import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JM Traslados Uruguay — Chofer Privado Eléctrico",
    short_name: "JM Traslados",
    description:
      "Traslados privados de pasajeros en Montevideo, Aeropuerto de Carrasco, Buquebus y Punta del Este en Dongfeng Nammi 330 EU 100% eléctrico.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f8ff",
    theme_color: "#f5f8ff",
    lang: "es-UY",
    categories: ["travel", "navigation", "lifestyle"],
    icons: [
      {
        src: "/icon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/icon-96x96.png",
        sizes: "96x96",
        type: "image/png",
      },
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
