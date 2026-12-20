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
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
