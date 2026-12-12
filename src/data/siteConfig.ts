// Datos editables de JM Traslados — actualizá acá fotos, stats y contacto real.
export const SITE_CONFIG = {
  brand: "JM TRASLADOS",
  domain: "jmtraslados.app",
  city: "Montevideo, Uruguay",
  whatsappRaw: "59893356540",
  whatsappDisplay: "+598 93 356 540",
  whatsappDefaultMsg:
    "Hola José! Te escribo desde jmtraslados.app para consultar por un viaje privado ⚡🚗",

  hero: {
    greeting: "¡Hola! Soy José Martínez, tu chofer.",
    intro:
      "Creé esta app para que pases un buen rato durante el viaje, conozcas un poco más sobre mí, el auto y los servicios, y ya te quede mi contacto a mano por si te gustó viajar conmigo y necesitás coordinar otro traslado a futuro.",
  },

  driver: {
    shortName: "JM",
    fullName: "José Martínez",
    role: "Tu Chofer · Uber, Cabify & Viajes Privados",
    bio: "Me gusta que cada viaje sea un momento tranquilo y agradable. Te recibo con buena onda, manejo suave y respeto tu ritmo: si tenés ganas de charlar, charlamos; si venís cansado o trabajando, viajás en total silencio y comodidad. Trabajo con seriedad y prolijidad para que siempre te sientas seguro y bien cuidado arriba del auto.",
    completedTrips: "6.400+",
    punctuality: "99.8%",
    credentials: [
      { emoji: "🏛️", title: "Registro IMM al día", desc: "Habilitado para transporte de pasajeros" },
      { emoji: "🛡️", title: "Seguro Total + Resp. Civil", desc: "Cobertura completa vigente" },
      { emoji: "📋", title: "DGI y BPS al día", desc: "Empresa formal · Facturación electrónica" },
      { emoji: "🔧", title: "Services oficiales", desc: "Mantenimiento oficial del Dongfeng Nammi" },
    ],
    badges: [
      { emoji: "⚡", label: "100% Eléctrico" },
      { emoji: "🛡️", label: "Seguridad ADAS" },
      { emoji: "❄️", label: "Clima Automático" },
      { emoji: "🧾", label: "Facturación Electrónica" },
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

  paymentMethods: [
    { emoji: "💳", label: "Crédito en cuotas", detail: "Con POS a bordo" },
    { emoji: "💳", label: "Débito", detail: "Con POS a bordo" },
    { emoji: "🏦", label: "Transferencia", detail: "Bancos locales" },
    { emoji: "💵", label: "Efectivo", detail: "Pesos o dólares" },
  ],
  electronicInvoiceNote:
    "🧾 Contamos con facturación electrónica (ideal para viajes corporativos, empresas y rendición de viáticos).",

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
      msg: "Hola José! Quiero cotizar un traslado privado al Aeropuerto de Carrasco ✈️",
    },
    {
      id: "buquebus",
      emoji: "⛴️",
      title: "Puerto / Buquebus",
      subtitle: "Puntualidad exacta con tu embarque",
      tag: "Directo",
      msg: "Hola José! Quiero consultar por un traslado al Puerto / Buquebus ⛴️",
    },
    {
      id: "punta",
      emoji: "🏖️",
      title: "Punta del Este / Este",
      subtitle: "Ida, vuelta o espera coordinada",
      tag: "Ruta",
      msg: "Hola José! Quiero cotizar un viaje privado hacia Punta del Este 🏖️",
    },
    {
      id: "ejecutivo",
      emoji: "💼",
      title: "Por Horas / Corporativo",
      subtitle: "Reuniones, eventos o agenda completa con factura electrónica",
      tag: "Factura Electrónica",
      msg: "Hola José! Necesito coordinar un traslado privado / corporativo en Montevideo 💼",
    },
  ],

  reviews: [
    {
      name: "Martina G.",
      trip: "Aeropuerto → Pocitos",
      rating: 5,
      emoji: "✈️",
      text: "Me tocó con José en Uber y le pedí el contacto al toque. El Nammi eléctrico es una locura de lindo y silencioso, llegó 10 minutos antes a las 5 AM.",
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
      text: "Súper respetuoso, maneja impecable y pude pagar con tarjeta con POS y pedir factura electrónica para la empresa. Chofer fijo.",
    },
  ],

  faqs: [
    {
      q: "¿Cómo reservo un viaje privado directo con José?",
      a: "Tocás WhatsApp, me pasás origen, destino, fecha y hora (texto, audio o pin de Maps) y te paso un estimado al toque para coordinar.",
    },
    {
      q: "¿Qué medios de pago aceptás y emitís factura?",
      a: "Acepto tarjeta de crédito en cuotas y débito con POS a bordo, transferencia bancaria y efectivo (pesos o dólares). Además cuento con facturación electrónica.",
    },
    {
      q: "¿Qué pasa si mi vuelo se atrasa?",
      a: "Me pasás el número de vuelo y lo voy siguiendo en tiempo real para esperarte justo cuando aterrizás.",
    },
    {
      q: "¿Hacés viajes fuera de Montevideo?",
      a: "¡Sí! Aeropuerto, Ciudad de la Costa, Atlántida, Piriápolis, Punta del Este, Colonia y traslados especiales a todo el país.",
    },
  ],
};

export function buildWhatsAppUrl(customMessage?: string) {
  const text = encodeURIComponent(customMessage || SITE_CONFIG.whatsappDefaultMsg);
  return `https://wa.me/${SITE_CONFIG.whatsappRaw}?text=${text}`;
}
