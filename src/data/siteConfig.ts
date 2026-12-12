// Datos editables de JM Traslados — actualizá acá fotos, modelo, stats y contacto.
export const SITE_CONFIG = {
  brand: "JM TRASLADOS",
  domain: "jmtraslados.app",
  city: "Montevideo, Uruguay",
  whatsappRaw: "59893356540",
  whatsappDisplay: "+598 93 356 540",
  whatsappDefaultMsg:
    "Hola! Te escribo desde jmtraslados.app para consultar por un traslado privado ⚡🚗",

  driver: {
    shortName: "JM",
    fullName: "Tu Chofer de Confianza", // TODO: reemplazar por nombre real de papá
    role: "Chofer Profesional · Uber & Cabify · Viajes Privados",
    bio: "Más de 5 años recorriendo Montevideo y rutas de todo Uruguay. Puntualidad reloj, manejo suave, cero estrés y la mejor onda en cada kilómetro. Ya sea que nos crucemos por app o reserves tu traslado directo al aeropuerto, viajás tranquilo y en silencio eléctrico.",
    yearsDriving: "5+",
    completedTrips: "6.400+",
    punctuality: "99.8%",
    badges: [
      { emoji: "⚡", label: "100% Eléctrico" },
      { emoji: "🛡️", label: "Conductor Verificado" },
      { emoji: "🧊", label: "Clima Perfecto" },
      { emoji: "🧉", label: "Charla o Silencio a Elección" },
    ],
  },

  platforms: [
    {
      id: "uber",
      name: "Uber",
      tier: "Diamante · Comfort / Electric",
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
    model: "Sedán 100% Eléctrico", // TODO: reemplazar por marca/modelo exacto (ej. BYD Seal / Dolphin / Yuan)
    year: "2025",
    tagline: "Silencio total. Aceleración instantánea. Cero emisiones.",
    images: {
      exterior: "/images/car-hero.jpg",
      interior: "/images/car-interior.jpg",
    },
    telemetry: [
      { label: "MOTOR", value: "100% EV", unit: "Cero vibración" },
      { label: "CLIMA", value: "21°C", unit: "Bi-zona" },
      { label: "CARGA", value: "USB-C", unit: "Carga rápida" },
      { label: "BAÚL", value: "XL", unit: "3 valijas grandes" },
    ],
    features: [
      {
        emoji: "⚡",
        title: "Conducción 100% Eléctrica",
        desc: "Sin ruido de motor, sin olor a combustible y con salida súper suave para que disfrutes el trayecto.",
      },
      {
        emoji: "❄️",
        title: "Climatización Bi-Zona",
        desc: "Frío en verano, calentito en invierno. Pedí la temperatura que te quede más cómoda.",
      },
      {
        emoji: "🔋",
        title: "Cargadores a Bordo",
        desc: "Cables USB-C y Lightning disponibles en las plazas traseras para que nunca te quedes sin batería.",
      },
      {
        emoji: "🎵",
        title: "Música a Tu Gusto",
        desc: "¿Querés poner tu playlist de Spotify o preferís viajar en silencio? Vos mandás en la cabina.",
      },
      {
        emoji: "🧳",
        title: "Espacio Real para Valijas",
        desc: "Baúl amplio ideal para traslados al Aeropuerto de Carrasco, Buquebus o escapadas a Punta del Este.",
      },
      {
        emoji: "✨",
        title: "Impecable Siempre",
        desc: "Cabina limpia, aromatizada y mantenida todos los días. Cero sorpresas.",
      },
    ],
  },

  quickTrips: [
    {
      id: "aeropuerto",
      emoji: "✈️",
      title: "Aeropuerto de Carrasco",
      subtitle: "Seguimiento de vuelo en vivo · Te espero en arribos",
      tag: "Más pedido",
      msg: "Hola! Quiero cotizar un traslado privado al Aeropuerto de Carrasco ✈️",
    },
    {
      id: "buquebus",
      emoji: "⛴️",
      title: "Puerto / Buquebus",
      subtitle: "Puntualidad exacta con tu horario de embarque",
      tag: "Directo",
      msg: "Hola! Quiero consultar por un traslado al Puerto / Buquebus ⛴️",
    },
    {
      id: "punta",
      emoji: "🏖️",
      title: "Punta del Este / Este",
      subtitle: "Ida, vuelta o espera coordinada en ruta",
      tag: "Larga distancia",
      msg: "Hola! Quiero cotizar un viaje privado hacia Punta del Este 🏖️",
    },
    {
      id: "ejecutivo",
      emoji: "💼",
      title: "Viaje Corporativo / Por Horas",
      subtitle: "Reuniones, eventos, casamientos o agenda completa",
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
      text: "Me tocó en Uber y le pedí el contacto al toque. El auto eléctrico es una nave, cero ruido, y llegó 10 minutos antes para llevarme al vuelo de las 5 AM.",
    },
    {
      name: "Federico R.",
      trip: "Buquebus → Carrasco",
      rating: 5,
      emoji: "⛴️",
      text: "Un genio total. Tenía cargador USB-C, buena música y me tiró el dato del minijuego en el QR del asiento. Pasó volando el viaje.",
    },
    {
      name: "Carolina M.",
      trip: "Montevideo → Punta del Este",
      rating: 5,
      emoji: "🏖️",
      text: "Súper respetuoso, maneja impecable y el auto brilla de limpio. Ya quedó agendado como nuestro chofer fijo de familia.",
    },
  ],

  faqs: [
    {
      q: "¿Cómo reservo un viaje privado directo?",
      a: "Tocás el botón de WhatsApp, me pasás origen, destino, fecha y hora (podés mandar texto, audio o pin de Google Maps) y te paso un estimado al toque para confirmar.",
    },
    {
      q: "¿Qué pasa si mi vuelo se atrasa?",
      a: "Me pasás el número de vuelo y lo voy siguiendo en tiempo real. Si se demora, ajusto la espera para que salgas y ya esté ahí.",
    },
    {
      q: "¿Qué medios de pago aceptás?",
      a: "Efectivo (pesos o dólares), transferencia bancaria (BROU, Itaú, Santander, Prex) y Mercado Pago.",
    },
    {
      q: "¿Hacés viajes fuera de Montevideo?",
      a: "¡Sí! Aeropuerto, Ciudad de la Costa, Atlántida, Piriápolis, Punta del Este, Colonia y traslados especiales a todo el país.",
    },
    {
      q: "¿Cuántos pasajeros y valijas entran?",
      a: "Hasta 4 pasajeros súper cómodos y espacio en baúl para 2-3 valijas grandes + equipaje de mano.",
    },
  ],
};

export function buildWhatsAppUrl(customMessage?: string) {
  const text = encodeURIComponent(customMessage || SITE_CONFIG.whatsappDefaultMsg);
  return `https://wa.me/${SITE_CONFIG.whatsappRaw}?text=${text}`;
}
