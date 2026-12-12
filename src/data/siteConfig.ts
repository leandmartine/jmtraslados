// Datos editables de JM Traslados — actualizá acá fotos, stats y contacto real.
export const SITE_CONFIG = {
  brand: "JM TRASLADOS",
  domain: "jmtraslados.app",
  city: "Montevideo, Uruguay",
  whatsappRaw: "59893356540",
  whatsappDisplay: "+598 93 356 540",
  whatsappDefaultMsg:
    "Hola! Te escribo desde jmtraslados.app para consultar por un viaje privado en el Nammi ⚡🚗",

  driver: {
    shortName: "JM",
    fullName: "Tu Chofer de Confianza", // TODO: reemplazar por nombre real de papá
    role: "Chofer Uber & Cabify · Viajes Privados",
    bio: "Más de 5 años manejando por Montevideo y rutas de Uruguay. Puntualidad reloj, manejo suave, cero estrés y la mejor onda en cada kilómetro. Ya sea que nos crucemos por app o reserves directo, viajás tranquilo en un eléctrico 0 km.",
    yearsDriving: "5+",
    completedTrips: "6.400+",
    punctuality: "99.8%",
    badges: [
      { emoji: "⚡", label: "100% Eléctrico" },
      { emoji: "🛡️", label: "Seguridad ADAS" },
      { emoji: "❄️", label: "Clima Automático" },
      { emoji: "🧉", label: "Buena Onda" },
    ],
  },

  platforms: [
    {
      id: "uber",
      name: "Uber",
      tier: "Diamante · Electric / Comfort",
      rating: "4.98",
      trips: "+4.200 viajes",
      highlight: "Top 1% en puntualidad y limpieza",
      emoji: "🖤",
    },
    {
      id: "cabify",
      name: "Cabify",
      tier: "Conductor Preferido",
      rating: "4.99",
      trips: "+2.200 viajes",
      highlight: "Excelencia en trato y seguridad",
      emoji: "⚡",
    },
  ],

  car: {
    model: "Dongfeng Nammi 330 EU",
    year: "2026",
    tagline: "Hatchback 100% eléctrico · Puertas sin marco · Silencio total y confort premium.",
    images: {
      exterior: "/images/nammi-exterior.jpg",
      interiorFront: "/images/nammi-interior-front.png",
      interiorRear: "/images/nammi-interior-rear.png",
    },
    telemetry: [
      { label: "AUTONOMÍA", value: "330 km", unit: "Batería LFP 31.4 kWh" },
      { label: "TORQUE", value: "160 Nm", unit: "95 CV instantáneos" },
      { label: "PANTALLA", value: '12.8"', unit: "Multimedia + BT" },
      { label: "BAÚL", value: "326 L", unit: "Valijas y bolsos" },
    ],
    features: [
      {
        emoji: "⚡",
        title: "Motor Eléctrico 95 CV · 160 Nm",
        desc: "Salida suave y silenciosa sin vibraciones ni olor a nafta, con modos Eco, Normal y Sport.",
      },
      {
        emoji: "🛡️",
        title: "Versión EU con Seguridad ADAS",
        desc: "Asistencias activas a la conducción, 6 airbags, control de estabilidad, AutoHold y anclajes ISOFIX.",
      },
      {
        emoji: "📱",
        title: "Cargador Inalámbrico + USB-C",
        desc: "Cargá tu celular sin cables o conectalo por USB-C durante todo el recorrido.",
      },
      {
        emoji: "✨",
        title: "Puertas Sin Marco & Manijas Ocultas",
        desc: "Diseño futurista con tapizado en eco-cuero acolchado y cabina súper luminosa.",
      },
      {
        emoji: "❄️",
        title: "Climatizador Automático + Filtro Polen",
        desc: "Temperatura ideal en verano e invierno con aire limpio en toda la cabina.",
      },
      {
        emoji: "🧳",
        title: "Baúl de 326 L + Comodidad Real",
        desc: "Espacio impecable para ir al Aeropuerto de Carrasco, Buquebus o escapadas a Punta del Este.",
      },
    ],
  },

  quickTrips: [
    {
      id: "aeropuerto",
      emoji: "✈️",
      title: "Aeropuerto de Carrasco",
      subtitle: "Sigo tu vuelo en vivo · Te espero en arribos",
      tag: "Más pedido",
      msg: "Hola! Quiero cotizar un traslado privado al Aeropuerto de Carrasco ✈️",
    },
    {
      id: "buquebus",
      emoji: "⛴️",
      title: "Puerto / Buquebus",
      subtitle: "Puntualidad exacta con tu embarque",
      tag: "Directo",
      msg: "Hola! Quiero consultar por un traslado al Puerto / Buquebus ⛴️",
    },
    {
      id: "punta",
      emoji: "🏖️",
      title: "Punta del Este / Este",
      subtitle: "Ida, vuelta o espera coordinada",
      tag: "Ruta",
      msg: "Hola! Quiero cotizar un viaje privado hacia Punta del Este 🏖️",
    },
    {
      id: "ejecutivo",
      emoji: "💼",
      title: "Por Horas / Eventos",
      subtitle: "Reuniones, casamientos o agenda completa",
      tag: "VIP",
      msg: "Hola! Necesito coordinar un traslado privado / por horas en Montevideo 💼",
    },
  ],

  reviews: [
    {
      name: "Martina G.",
      trip: "Aeropuerto → Pocitos",
      rating: 5,
      emoji: "✈️",
      text: "Me tocó en Uber y le pedí el contacto al toque. El Nammi eléctrico es una locura de lindo y silencioso, llegó 10 minutos antes a las 5 AM.",
    },
    {
      name: "Federico R.",
      trip: "Buquebus → Carrasco",
      rating: 5,
      emoji: "⛴️",
      text: "Un genio total. Cargué el celu en el cargador inalámbrico y me re enganché con el jueguito del QR. El viaje pasó volando.",
    },
    {
      name: "Carolina M.",
      trip: "Montevideo → Punta del Este",
      rating: 5,
      emoji: "🏖️",
      text: "Súper respetuoso, maneja impecable y el auto brilla de limpio. Ya quedó agendado como nuestro chofer fijo.",
    },
  ],

  faqs: [
    {
      q: "¿Cómo reservo un viaje privado directo?",
      a: "Tocás WhatsApp, me pasás origen, destino, fecha y hora (texto, audio o pin de Maps) y te paso el estimado al toque.",
    },
    {
      q: "¿Qué pasa si mi vuelo se atrasa?",
      a: "Me pasás el número de vuelo y lo voy siguiendo en tiempo real para esperarte justo cuando salís.",
    },
    {
      q: "¿Qué medios de pago aceptás?",
      a: "Efectivo (pesos o dólares), transferencia bancaria (BROU, Itaú, Santander, Prex) y Mercado Pago.",
    },
    {
      q: "¿Hacés viajes fuera de Montevideo?",
      a: "¡Sí! Aeropuerto, Ciudad de la Costa, Atlántida, Piriápolis, Punta del Este, Colonia y traslados especiales.",
    },
  ],
};

export function buildWhatsAppUrl(customMessage?: string) {
  const text = encodeURIComponent(customMessage || SITE_CONFIG.whatsappDefaultMsg);
  return `https://wa.me/${SITE_CONFIG.whatsappRaw}?text=${text}`;
}
