# JM Traslados (`jmtraslados.app`) ⚡

Sitio web interactivo de **JM Traslados** — chofer profesional de Uber, Cabify y viajes privados en auto 100% eléctrico en Montevideo, Uruguay.

## Stack
- **Next.js 15 (App Router)** + **React 19** + **TypeScript**
- **Framer Motion** para animaciones fluidas, físicas y transiciones
- **HTML5 Canvas (60 FPS)** para efectos de velocidad/humo EV y el minijuego arcade **Rambla Rush EV**
- **CSS puro** con variables, responsive mobile-first (pensado para QR en el asiento del auto)

## Cómo personalizar fotos y datos
Todo el contenido editable está centralizado en [`src/data/siteConfig.ts`](src/data/siteConfig.ts):
- Nombre del chofer, bio, calificación de Uber y Cabify
- Modelo/año del auto y fotos (`public/images/car-hero.jpg`, `public/images/car-interior.jpg`)
- Número de WhatsApp y destinos rápidos
- Reseñas y preguntas frecuentes

## Desarrollo local
```bash
npm install
npm run dev
```

## Deploy en Vercel
1. Importá el repositorio `leandmartine/jmtraslados` en Vercel.
2. Framework preset: **Next.js** (autodetectado).
3. Conectá el dominio personalizado `jmtraslados.app`.
