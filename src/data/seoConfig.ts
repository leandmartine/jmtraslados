import { SITE_CONFIG, buildWhatsAppUrl } from "./siteConfig";

export const SITE_URL = "https://www.jmtraslados.app";

export const GEO_META = {
  countryCode: "UY",
  countryName: "Uruguay",
  regionCode: "UY-MO",
  city: "Montevideo",
  latitude: -34.9011,
  longitude: -56.1645,
  position: "-34.9011;-56.1645",
  icbm: "-34.9011, -56.1645",
  locale: "es_UY",
  language: "es-UY",
} as const;

export const URUGUAY_AREAS_SERVED = [
  "Montevideo",
  "Aeropuerto Internacional de Carrasco",
  "Puerto de Montevideo",
  "Terminal Buquebus Montevideo",
  "Ciudad de la Costa",
  "Carrasco",
  "Pocitos",
  "Punta Carretas",
  "Centro de Montevideo",
  "Ciudad Vieja",
  "Tres Cruces",
  "Atlántida",
  "Piriápolis",
  "Maldonado",
  "Punta del Este",
  "José Ignacio",
  "Colonia del Sacramento",
  "Uruguay",
] as const;

export const CORE_SEO_KEYWORDS = [
  "traslados de pasajeros Uruguay",
  "traslados privados Montevideo",
  "chofer privado Montevideo",
  "traslado Aeropuerto de Carrasco",
  "transfer Aeropuerto Carrasco Montevideo",
  "traslado Buquebus Montevideo",
  "traslado Puerto de Montevideo",
  "traslado privado Punta del Este",
  "chofer Uber Montevideo",
  "chofer Cabify Montevideo",
  "alternativa a Uber en Montevideo",
  "remis eléctrico Montevideo",
  "auto eléctrico traslados Uruguay",
  "traslados corporativos Montevideo factura electrónica",
  "chofer por horas Montevideo",
  "Dongfeng Nammi 330 EU Montevideo",
  "JM Traslados",
  "José Martínez chofer Montevideo",
];

export interface LocalRouteFaq {
  q: string;
  a: string;
}

export interface LocalRouteFact {
  label: string;
  value: string;
}

export interface LocalRouteFeature {
  emoji: string;
  title: string;
  desc: string;
}

export interface LocalRoutePageConfig {
  slug: string;
  shortLabel: string;
  emoji: string;
  badge: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  h1: string;
  h1Highlight: string;
  lead: string;
  whatsappMsg: string;
  ctaLabel: string;
  quickFacts: LocalRouteFact[];
  summaryTitle: string;
  summaryText: string;
  highlights: LocalRouteFeature[];
  zonesTitle: string;
  zones: string[];
  faqs: LocalRouteFaq[];
  areaServed: string[];
  serviceType: string;
}

export const LOCAL_ROUTE_PAGES: LocalRoutePageConfig[] = [
  {
    slug: "traslados-aeropuerto-carrasco",
    shortLabel: "Aeropuerto de Carrasco",
    emoji: "✈️",
    badge: "MVD · 24/7 CON SEGUIMIENTO DE VUELO",
    metaTitle: "Traslado al Aeropuerto de Carrasco (MVD) 24/7 en Auto Eléctrico",
    metaDescription:
      "Reservá tu traslado privado al Aeropuerto Internacional de Carrasco en Montevideo en Dongfeng Nammi 100% eléctrico. Seguimiento de vuelo en vivo, espera en arribos, POS y factura electrónica.",
    keywords: [
      "traslado aeropuerto de carrasco",
      "transfer aeropuerto carrasco montevideo",
      "remis aeropuerto carrasco",
      "chofer privado aeropuerto montevideo",
      "uber aeropuerto carrasco alternativa",
      "traslado MVD montevideo",
      "traslado aeropuerto carrasco a punta del este",
    ],
    h1: "TRASLADOS AL AEROPUERTO DE",
    h1Highlight: "CARRASCO (MVD) ✈️",
    lead:
      "Viajá tranquilo desde o hacia el Aeropuerto Internacional de Carrasco en un Dongfeng Nammi 330 EU 100% eléctrico. Sigo tu vuelo en tiempo real, coordino el horario exacto y te llevo directo a Montevideo, Ciudad de la Costa o Punta del Este.",
    whatsappMsg:
      "Hola José! Quiero cotizar un traslado privado desde/hacia el Aeropuerto de Carrasco ✈️",
    ctaLabel: "Cotizar traslado al Aeropuerto",
    quickFacts: [
      { label: "COBERTURA", value: "MVD ↔ Montevideo, Costa de Oro y Punta del Este" },
      { label: "VUELOS", value: "Seguimiento en vivo sin estrés por demoras" },
      { label: "EQUIPAJE", value: "Baúl de 326 L cómodo para valijas y carry-on" },
      { label: "PAGOS", value: "POS (crédito/débito), transferencia, efectivo + e-Factura" },
    ],
    summaryTitle: "¿Cómo funciona el traslado privado al Aeropuerto de Carrasco?",
    summaryText:
      "Con JM Traslados reservás tu horario con anticipación por WhatsApp y viajás con precio acordado de antemano, sin sorpresas por tarifa dinámica de madrugada ni esperas inciertas. Si llegás a Uruguay por el Aeropuerto de Carrasco (MVD), me pasás el número de vuelo y monitoreo el aterrizaje en vivo para esperarte justo cuando salís de arribos.",
    highlights: [
      {
        emoji: "🛰️",
        title: "Seguimiento de vuelo en tiempo real",
        desc: "Si tu vuelo se adelanta o se atrasa, ajusto la espera automáticamente sin que tengas que preocuparte.",
      },
      {
        emoji: "🕒",
        title: "Puntualidad 99.8% incluso de madrugada",
        desc: "Ideal para vuelos internacionales temprano en la mañana o arribos nocturnos donde conseguir Uber o Cabify demora más.",
      },
      {
        emoji: "⚡",
        title: "Viaje silencioso en auto 100% eléctrico",
        desc: "Dongfeng Nammi 330 EU con climatizador automático, seguridad ADAS, cargador inalámbrico y USB-C para recargar el celular al aterrizar.",
      },
      {
        emoji: "🧾",
        title: "Factura electrónica y POS a bordo",
        desc: "Pagá con tarjeta de crédito en cuotas, débito, transferencia bancaria local o efectivo (UYU/USD) con factura electrónica para empresas.",
      },
    ],
    zonesTitle: "Principales conexiones desde y hacia Carrasco (MVD)",
    zones: [
      "Carrasco y Punta Gorda",
      "Pocitos y Punta Carretas",
      "Centro y Ciudad Vieja",
      "Buceo, Malvín y Parque Rodó",
      "Tres Cruces y Cordón",
      "Ciudad de la Costa y Lagomar",
      "Atlántida y Piriápolis",
      "Punta del Este y Maldonado",
    ],
    faqs: [
      {
        q: "¿Con cuánta anticipación conviene reservar un traslado al Aeropuerto de Carrasco?",
        a: "Lo ideal es coordinar entre 12 y 48 horas antes por WhatsApp para asegurar disponibilidad exacta, aunque también atiendo consultas en el día según agenda.",
      },
      {
        q: "¿Qué pasa si mi vuelo hacia Montevideo se demora o cambia de horario?",
        a: "Solo me pasás el número de vuelo al reservar. Lo sigo en vivo para coordinar tu retiro apenas aterrizás y pasás por migraciones.",
      },
      {
        q: "¿Hacés traslados directos desde el Aeropuerto de Carrasco a Punta del Este?",
        a: "Sí. Realizo traslados directos puerta a puerta desde el Aeropuerto de Carrasco (MVD) hacia Piriápolis, Maldonado, Punta del Este, La Barra y José Ignacio.",
      },
      {
        q: "¿Conviene reservar privado o pedir Uber/Cabify en el Aeropuerto de Carrasco?",
        a: "Si viajás con valijas, horarios de madrugada o necesitás factura electrónica para viáticos, el traslado privado te garantiza puntualidad confirmada, precio acordado sin tarifa dinámica y chofer conocido (4.98⭐ en Uber y 4.99⭐ en Cabify).",
      },
    ],
    areaServed: [
      "Aeropuerto Internacional de Carrasco",
      "Montevideo",
      "Ciudad de la Costa",
      "Canelones",
      "Punta del Este",
    ],
    serviceType: "Traslado privado al Aeropuerto Internacional de Carrasco",
  },
  {
    slug: "traslados-buquebus-puerto-montevideo",
    shortLabel: "Puerto / Buquebus",
    emoji: "⛴️",
    badge: "PUERTO DE MONTEVIDEO · EMBARQUE Y ARRIBO",
    metaTitle: "Traslado a Buquebus y Puerto de Montevideo | Chofer Privado Eléctrico",
    metaDescription:
      "Coordiná tu traslado privado al Puerto de Montevideo y Terminal Buquebus en auto 100% eléctrico. Puntualidad exacta con tu barco, ayuda con equipaje, POS y factura electrónica.",
    keywords: [
      "traslado buquebus montevideo",
      "transfer puerto de montevideo",
      "remis terminal buquebus montevideo",
      "chofer privado puerto montevideo",
      "traslado colonia express montevideo",
      "traslado buquebus a pocitos",
      "traslado buquebus a punta del este",
    ],
    h1: "TRASLADOS AL PUERTO Y",
    h1Highlight: "BUQUEBUS MONTEVIDEO ⛴️",
    lead:
      "Llegá sin apuros a tu embarque o bajá del barco con tu chofer esperándote en la Terminal Fluvial de Montevideo. Traslados cómodos, silenciosos y directos a tu hotel, domicilio, aeropuerto o Punta del Este.",
    whatsappMsg:
      "Hola José! Quiero coordinar un traslado privado hacia/desde el Puerto de Montevideo / Buquebus ⛴️",
    ctaLabel: "Reservar traslado a Buquebus",
    quickFacts: [
      { label: "PUNTO", value: "Terminal Fluvial / Puerto de Montevideo (Ciudad Vieja)" },
      { label: "DESTINOS", value: "Hoteles en Montevideo, Carrasco (MVD) y Punta del Este" },
      { label: "CONFIANZA", value: "4.98⭐ en Uber · 4.99⭐ en Cabify · IMM al día" },
      { label: "PAGOS", value: "Pesos uruguayos, dólares, POS a bordo y factura electrónica" },
    ],
    summaryTitle: "Conexión directa entre el Puerto de Montevideo y tu destino en Uruguay",
    summaryText:
      "Cuando llegan los barcos desde Buenos Aires a la Terminal de Buquebus en el Puerto de Montevideo, conseguir auto en las apps suele implicar demoras y tarifas dinámicas altas. Reservando directo con José Martínez tenés tu Dongfeng Nammi 330 EU eléctrico confirmado a la hora de tu arribo o embarque, con precio claro desde el inicio.",
    highlights: [
      {
        emoji: "⏱️",
        title: "Sincronizado con el horario del barco",
        desc: "Coordinamos tu retiro según el horario real de desembarque o check-in en el Puerto de Montevideo.",
      },
      {
        emoji: "🧳",
        title: "Cómodo para turistas y viajeros con valijas",
        desc: "Espacio limpio y ordenado para equipaje, aire acondicionado automático y cargador inalámbrico o USB-C.",
      },
      {
        emoji: "💵",
        title: "Medios de pago amigables para turistas",
        desc: "Podés abonar con tarjeta de crédito o débito en POS a bordo, efectivo en pesos uruguayos o dólares, o transferencia local.",
      },
      {
        emoji: "🏨",
        title: "Conexión directa a hoteles y costa este",
        desc: "Te llevo a hoteles en Ciudad Vieja, Centro, Pocitos, Punta Carretas, Carrasco, Aeropuerto o directo por ruta a Punta del Este.",
      },
    ],
    zonesTitle: "Rutas frecuentes desde el Puerto de Montevideo",
    zones: [
      "Puerto de Montevideo ↔ Pocitos / Punta Carretas",
      "Puerto de Montevideo ↔ Centro / Ciudad Vieja",
      "Puerto de Montevideo ↔ Carrasco / Sofitel",
      "Puerto de Montevideo ↔ Aeropuerto de Carrasco (MVD)",
      "Puerto de Montevideo ↔ Terminal Tres Cruces",
      "Puerto de Montevideo ↔ Punta del Este / Piriápolis",
    ],
    faqs: [
      {
        q: "¿Dónde nos encontramos al bajar de Buquebus en Montevideo?",
        a: "Coordinamos por WhatsApp en tiempo real apenas desembarcás y te indico el punto exacto a metros de la salida de la terminal para subir sin vueltas.",
      },
      {
        q: "¿Aceptás dólares o tarjetas extranjeras en el traslado desde Buquebus?",
        a: "Sí. Acepto tarjetas de crédito y débito mediante POS a bordo, efectivo en dólares o pesos uruguayos y transferencias bancarias locales.",
      },
      {
        q: "¿Hacés el tramo directo Puerto de Montevideo a Punta del Este?",
        a: "Sí, realizo el traslado privado puerta a puerta desde Buquebus hasta Piriápolis, Maldonado, Punta del Este o José Ignacio en el auto eléctrico.",
      },
    ],
    areaServed: [
      "Puerto de Montevideo",
      "Terminal Buquebus Montevideo",
      "Ciudad Vieja",
      "Montevideo",
      "Punta del Este",
    ],
    serviceType: "Traslado privado a Puerto de Montevideo y Buquebus",
  },
  {
    slug: "traslados-punta-del-este",
    shortLabel: "Punta del Este",
    emoji: "🏖️",
    badge: "MONTEVIDEO ↔ COSTA ESTE DE URUGUAY",
    metaTitle: "Traslado Privado Montevideo a Punta del Este | Auto 100% Eléctrico",
    metaDescription:
      "Viajá cómodo y en silencio de Montevideo o Aeropuerto de Carrasco a Punta del Este, Piriápolis, Atlántida o José Ignacio en Dongfeng Nammi 330 EU. Ida, vuelta o espera coordinada.",
    keywords: [
      "traslado montevideo punta del este",
      "transfer privado punta del este",
      "remis montevideo a punta del este",
      "chofer privado punta del este",
      "traslado aeropuerto carrasco punta del este",
      "viaje privado piriapolis atlantida",
      "traslado jose ignacio uruguay",
    ],
    h1: "TRASLADOS PRIVADOS A",
    h1Highlight: "PUNTA DEL ESTE 🏖️",
    lead:
      "Disfrutá el viaje por la Ruta Interbalnearia en un auto 100% eléctrico súper silencioso, climatizado y con asistentes de seguridad ADAS. Traslados puerta a puerta desde Montevideo o el Aeropuerto de Carrasco hacia toda la costa este.",
    whatsappMsg:
      "Hola José! Quiero cotizar un traslado privado hacia/desde Punta del Este 🏖️",
    ctaLabel: "Cotizar viaje a Punta del Este",
    quickFacts: [
      { label: "RUTA", value: "Montevideo / Carrasco ↔ Piriápolis, Punta del Este y José Ignacio" },
      { label: "MODALIDAD", value: "Solo ida, ida y vuelta en el día o espera coordinada" },
      { label: "VEHÍCULO", value: "Dongfeng Nammi 330 EU · 330 km autonomía · ADAS" },
      { label: "COMODIDAD", value: "Clima automático, eco-cuero, USB-C y juegos arcade a bordo" },
    ],
    summaryTitle: "Viajá puerta a puerta entre Montevideo y Punta del Este sin estrés",
    summaryText:
      "Ya sea por turismo, escapada de fin de semana, eventos o reuniones laborales en Maldonado y Punta del Este, un traslado privado te evita combinaciones de ómnibus, cargas de valijas y tiempos muertos. Salimos a la hora que elegís desde tu puerta en Montevideo o directo desde el Aeropuerto de Carrasco.",
    highlights: [
      {
        emoji: "🛣️",
        title: "Conducción suave y seguridad ADAS en ruta",
        desc: "El Dongfeng Nammi 330 EU cuenta con 6 airbags, control de estabilidad, asistencias activas ADAS y un andar sereno sin ruido ni vibraciones.",
      },
      {
        emoji: "🔁",
        title: "Ida, vuelta o espera programada",
        desc: "Si vas por el día a una reunión, casamiento o evento en Punta del Este o José Ignacio, podemos coordinar el regreso en el horario que precises.",
      },
      {
        emoji: "⚡",
        title: "Cero emisiones y cabina confortable",
        desc: "Aire acondicionado automático con filtro de polen, carga inalámbrica de celular y espacio amplio en las plazas traseras.",
      },
      {
        emoji: "🧾",
        title: "Facturación electrónica para viajes de trabajo",
        desc: "Ideal para ejecutivos, productoras, inmobiliarias y agencias que necesitan factura electrónica formal (DGI y BPS al día).",
      },
    ],
    zonesTitle: "Destinos de ruta en la Costa de Oro y Maldonado",
    zones: [
      "Atlántida y Parque del Plata",
      "Piriápolis y Punta Negra",
      "Punta Ballena y Solanas",
      "Maldonado y Península de Punta del Este",
      "Playa Mansa, Playa Brava y Roosevelt",
      "La Barra, Manantiales y José Ignacio",
      "Colonia del Sacramento (traslados especiales al Oeste)",
    ],
    faqs: [
      {
        q: "¿Cuánto dura el traslado privado de Montevideo a Punta del Este?",
        a: "Dependiendo del punto de salida en Montevideo o el Aeropuerto de Carrasco y el tránsito en Ruta Interbalnearia, el viaje suele durar entre 1 hora 40 minutos y 2 horas.",
      },
      {
        q: "¿El auto eléctrico llega sin parar de Montevideo a Punta del Este?",
        a: "Sí, el Dongfeng Nammi 330 EU tiene 330 km de autonomía (batería LFP), por lo que cubre el trayecto Montevideo–Punta del Este directo y con amplio margen.",
      },
      {
        q: "¿También hacés traslados a Colonia del Sacramento u otros departamentos?",
        a: "Sí. Además de toda la costa este (Atlántida, Piriápolis, Punta del Este y José Ignacio), coordino viajes privados a Colonia del Sacramento y otros destinos de Uruguay.",
      },
    ],
    areaServed: [
      "Punta del Este",
      "Maldonado",
      "Piriápolis",
      "Atlántida",
      "José Ignacio",
      "Montevideo",
      "Uruguay",
    ],
    serviceType: "Traslado privado Montevideo a Punta del Este y costa este",
  },
  {
    slug: "chofer-privado-montevideo",
    shortLabel: "Chofer Privado & Empresas",
    emoji: "💼",
    badge: "MONTEVIDEO · CORPORATIVO Y POR HORAS",
    metaTitle: "Chofer Privado en Montevideo y Traslados Corporativos | Factura Electrónica",
    metaDescription:
      "Servicio de chofer privado en Montevideo por viaje o por horas en auto 100% eléctrico. Habilitación IMM, DGI y BPS al día, facturación electrónica, POS a bordo y 99.8% de puntualidad.",
    keywords: [
      "chofer privado montevideo",
      "traslados corporativos montevideo",
      "remis ejecutivo montevideo",
      "chofer por horas montevideo",
      "traslados empresariales uruguay factura electronica",
      "transporte de pasajeros habilitado IMM",
      "traslados eventos montevideo",
    ],
    h1: "CHOFER PRIVADO Y TRASLADOS",
    h1Highlight: "CORPORATIVOS EN MONTEVIDEO 💼",
    lead:
      "Un servicio profesional, discreto y puntual para agendas ejecutivas, visitas empresariales, eventos, trámites o traslados diarios en Montevideo. Empresa formal con habilitación IMM y facturación electrónica.",
    whatsappMsg:
      "Hola José! Necesito coordinar un servicio de chofer privado / traslado corporativo en Montevideo 💼",
    ctaLabel: "Coordinar chofer privado",
    quickFacts: [
      { label: "FORMALIDAD", value: "Registro IMM + Seguro Total + DGI y BPS al día" },
      { label: "FACTURACIÓN", value: "Facturación electrónica (e-Ticket / e-Factura)" },
      { label: "MODALIDAD", value: "Punto a punto, agenda por horas o jornada completa" },
      { label: "EXPERIENCIA", value: "+6.400 viajes · 4.98⭐ Uber · 4.99⭐ Cabify" },
    ],
    summaryTitle: "Movilidad privada confiable para empresas y particulares en Montevideo",
    summaryText:
      "Si necesitás trasladar directivos, clientes internacionales, equipos de trabajo o coordinar múltiples paradas en Montevideo sin perder tiempo esperando vehículos en cada tramo, podés reservar tu chofer privado directo. Trabajo con discreción, vehículo impecable y emisión de factura electrónica para rendición de viáticos y contabilidad.",
    highlights: [
      {
        emoji: "🏛️",
        title: "100% habilitado y formal en Uruguay",
        desc: "Permiso de la Intendencia de Montevideo (IMM) al día, seguro total con responsabilidad civil para pasajeros y aportes DGI/BPS vigentes.",
      },
      {
        emoji: "🧾",
        title: "Facturación electrónica inmediata",
        desc: "Emito comprobante fiscal electrónico (con RUT para empresas), ideal para viáticos, hoteles, embajadas, productoras y estudios profesionales.",
      },
      {
        emoji: "🤫",
        title: "Ambiente silencioso para trabajar en viaje",
        desc: "Auto 100% eléctrico sin ruido de motor, climatización automática y carga inalámbrica o USB-C para atender llamadas o trabajar cómodo.",
      },
      {
        emoji: "📅",
        title: "Agenda a medida por horas o eventos",
        desc: "Reservá un bloque horario para reuniones en World Trade Center, Zonamerica, Aguada Park, Ciudad Vieja, Carrasco o congresos.",
      },
    ],
    zonesTitle: "Polos empresariales y barrios cubiertos en Montevideo",
    zones: [
      "World Trade Center (WTC) y Buceo",
      "Zonamerica y Ruta 8",
      "Aguada Park y Centro",
      "Ciudad Vieja y Puerto",
      "Carrasco, Parque Miramar y Latitud",
      "Pocitos, Punta Carretas y Tres Cruces",
      "Antel Arena, Kibón y centros de eventos",
    ],
    faqs: [
      {
        q: "¿Emitís factura electrónica con RUT para empresas en Uruguay?",
        a: "Sí. JM Traslados opera de forma formal con DGI y BPS al día y emite facturación electrónica apta para empresas, agencias y rendición de viáticos.",
      },
      {
        q: "¿Se puede contratar el servicio de chofer por horas en Montevideo?",
        a: "Sí. Podés coordinar traslados por horas con espera incluida para reuniones, eventos, recorridos inmobiliarios o visitas a varios puntos de la ciudad.",
      },
      {
        q: "¿Qué medios de pago aceptás para viajes corporativos?",
        a: "Transferencia bancaria a bancos locales de Uruguay, tarjeta de crédito (incluso en cuotas) o débito con POS a bordo, y efectivo en pesos o dólares.",
      },
    ],
    areaServed: ["Montevideo", "Zonamerica", "Ciudad de la Costa", "Canelones", "Uruguay"],
    serviceType: "Servicio de chofer privado y traslados corporativos en Montevideo",
  },
  {
    slug: "uber-cabify-traslados-uruguay",
    shortLabel: "Uber, Cabify & Alternativa",
    emoji: "⚡",
    badge: "4.98⭐ UBER · 4.99⭐ CABIFY EN URUGUAY",
    metaTitle: "Chofer Uber y Cabify en Montevideo (4.98⭐) | Reserva Directa Sin Tarifa Dinámica",
    metaDescription:
      "Conocé a José Martínez, chofer Diamante en Uber (4.98⭐) y Conductor Preferido en Cabify (4.99⭐) en Montevideo. Reservá viajes privados directos en auto eléctrico sin tarifa dinámica.",
    keywords: [
      "uber montevideo",
      "cabify montevideo",
      "chofer uber de confianza montevideo",
      "alternativa a uber en uruguay",
      "uber electric montevideo",
      "uber comfort montevideo",
      "viajes privados sin tarifa dinamica montevideo",
      "reservar chofer privado uruguay",
    ],
    h1: "TU CHOFER DE UBER & CABIFY",
    h1Highlight: "EN MONTEVIDEO Y URUGUAY ⚡",
    lead:
      "Más de 6.400 viajes en Uruguay con calificación 4.98⭐ en Uber (Diamante · Electric / Comfort) y 4.99⭐ en Cabify (Conductor Preferido). Cuando necesitás asegurar un viaje importante, podés coordinar directo conmigo por WhatsApp.",
    whatsappMsg:
      "Hola José! Vi tu perfil de chofer 4.98⭐ en jmtraslados.app y quiero consultar por un viaje privado ⚡🚗",
    ctaLabel: "Escribir directo por WhatsApp",
    quickFacts: [
      { label: "UBER", value: "4.98⭐ · Nivel Diamante · Electric / Comfort (+4.200 viajes)" },
      { label: "CABIFY", value: "4.99⭐ · Conductor Preferido (+2.200 viajes)" },
      { label: "VENTAJA", value: "Reserva anticipada sin tarifa dinámica ni cancelaciones" },
      { label: "AUTO", value: "Dongfeng Nammi 330 EU 2026 · 100% Eléctrico" },
    ],
    summaryTitle: "¿Por qué muchos pasajeros de Uber y Cabify en Montevideo guardan mi contacto?",
    summaryText:
      "En días de lluvia, madrugadas rumbo al Aeropuerto de Carrasco, recitales, salidas de Buquebus o viajes largos a Punta del Este, las apps de movilidad suelen disparar la tarifa dinámica o cancelar viajes. Al coordinar directo con JM Traslados viajás con un chofer habilitado por la IMM que ya conocés, en el mismo auto eléctrico impecable y con tarifa acordada antes de salir.",
    highlights: [
      {
        emoji: "🔒",
        title: "Sabés exactamente quién te busca y en qué auto",
        desc: "Siempre viajás con José Martínez en el Dongfeng Nammi 330 EU 100% eléctrico, con seguro total y mantenimiento oficial al día.",
      },
      {
        emoji: "💸",
        title: "Sin sorpresas por tarifa dinámica",
        desc: "Te paso el estimado por WhatsApp antes de confirmar, incluso en horarios pico, feriados o lluvias en Montevideo.",
      },
      {
        emoji: "📅",
        title: "Ideal para viajes programados y rutas largas",
        desc: "Asegurá tu traslado al Aeropuerto, Buquebus, Tres Cruces, eventos o Punta del Este sin depender de si hay autos libres a último momento.",
      },
      {
        emoji: "🎮",
        title: "Experiencia única a bordo",
        desc: "Cargador inalámbrico, USB-C, clima automático, música o silencio a tu gusto y 5 juegos arcade en jmtraslados.app para entretenerte en el trayecto.",
      },
    ],
    zonesTitle: "Dónde opera JM Traslados en Uruguay",
    zones: [
      "Todo Montevideo (Uber Electric / Comfort, Cabify y Privados)",
      "Aeropuerto Internacional de Carrasco",
      "Puerto de Montevideo / Buquebus",
      "Ciudad de la Costa y Canelones",
      "Atlántida, Piriápolis y Punta del Este",
      "Colonia del Sacramento y viajes especiales al interior",
    ],
    faqs: [
      {
        q: "¿JM Traslados es una app oficial de Uber o Cabify?",
        a: "No. JM Traslados es el sitio personal de José Martínez, chofer profesional habilitado en Montevideo que trabaja en Uber (4.98⭐) y Cabify (4.99⭐) y además ofrece traslados privados directos coordinados por WhatsApp.",
      },
      {
        q: "¿Cuándo conviene pedir un traslado privado en lugar de pedir un Uber o Cabify en el momento?",
        a: "Cuando tenés un vuelo en el Aeropuerto de Carrasco, un barco en Buquebus, un viaje a Punta del Este, una agenda corporativa con factura electrónica o querés viajar con un chofer de confianza sin tarifa dinámica.",
      },
      {
        q: "¿Cómo puedo pagar un viaje privado directo con José?",
        a: "Igual o más fácil que en las apps: tarjeta de crédito en cuotas o débito con POS a bordo, transferencia bancaria uruguaya o efectivo en pesos o dólares.",
      },
    ],
    areaServed: ["Montevideo", "Uruguay", "Aeropuerto Internacional de Carrasco", "Punta del Este"],
    serviceType: "Traslados de pasajeros en Montevideo y Uruguay por chofer de Uber y Cabify",
  },
];

export function getLocalRouteBySlug(slug: string): LocalRoutePageConfig | undefined {
  return LOCAL_ROUTE_PAGES.find((route) => route.slug === slug);
}

export function buildHomeJsonLd() {
  const businessId = `${SITE_URL}/#business`;
  const driverId = `${SITE_URL}/#driver`;
  const vehicleId = `${SITE_URL}/#vehicle`;
  const websiteId = `${SITE_URL}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: "JM Traslados Uruguay",
        alternateName: "JM Traslados Montevideo",
        description:
          "Traslados privados de pasajeros en Montevideo y todo Uruguay en Dongfeng Nammi 330 EU 100% eléctrico. Chofer 4.98⭐ en Uber y 4.99⭐ en Cabify.",
        inLanguage: "es-UY",
        publisher: { "@id": businessId },
      },
      {
        "@type": ["TaxiService", "LocalBusiness"],
        "@id": businessId,
        name: "JM Traslados — José Martínez",
        alternateName: "JM Traslados Uruguay",
        description:
          "Servicio profesional de traslados privados de pasajeros en Montevideo y todo Uruguay en Dongfeng Nammi 330 EU 100% eléctrico. Aeropuerto Internacional de Carrasco (MVD), Puerto / Buquebus, Punta del Este, traslados corporativos por horas con facturación electrónica y experiencia 4.98⭐ en Uber y 4.99⭐ en Cabify.",
        url: SITE_URL,
        image: `${SITE_URL}${SITE_CONFIG.car.images.exterior}`,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icon-512x512.png`,
          width: 512,
          height: 512,
        },
        telephone: `+${SITE_CONFIG.whatsappRaw}`,
        priceRange: "$$",
        currenciesAccepted: "UYU, USD",
        paymentAccepted: "Efectivo, Tarjeta de crédito en cuotas (POS), Débito (POS), Transferencia bancaria",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Montevideo",
          addressRegion: "Montevideo",
          addressCountry: "UY",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: GEO_META.latitude,
          longitude: GEO_META.longitude,
        },
        areaServed: URUGUAY_AREAS_SERVED.map((place) => ({
          "@type": place === "Uruguay" ? "Country" : "Place",
          name: place,
        })),
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: "00:00",
            closes: "23:59",
          },
        ],
        founder: { "@id": driverId },
        employee: { "@id": driverId },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: `+${SITE_CONFIG.whatsappRaw}`,
          contactType: "reservations",
          availableLanguage: ["Spanish"],
          areaServed: "UY",
          url: buildWhatsAppUrl(),
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.98",
          bestRating: "5",
          worstRating: "1",
          ratingCount: 6400,
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Servicios de traslados de pasajeros en Uruguay",
          itemListElement: LOCAL_ROUTE_PAGES.map((route) => ({
            "@type": "Offer",
            url: `${SITE_URL}/${route.slug}`,
            itemOffered: {
              "@type": "Service",
              name: route.serviceType,
              description: route.metaDescription,
              areaServed: route.areaServed.map((name) => ({ "@type": "Place", name })),
            },
          })),
        },
      },
      {
        "@type": "Person",
        "@id": driverId,
        name: SITE_CONFIG.driver.fullName,
        jobTitle: "Chofer Profesional de Traslados de Pasajeros (Uber, Cabify y Privados)",
        description: SITE_CONFIG.driver.bio,
        telephone: `+${SITE_CONFIG.whatsappRaw}`,
        worksFor: { "@id": businessId },
        homeLocation: {
          "@type": "Place",
          name: "Montevideo, Uruguay",
        },
      },
      {
        "@type": "Car",
        "@id": vehicleId,
        name: `${SITE_CONFIG.car.model} (${SITE_CONFIG.car.year})`,
        brand: { "@type": "Brand", name: "Dongfeng" },
        model: "Nammi 330 EU",
        vehicleModelDate: SITE_CONFIG.car.year,
        fuelType: "Electricity",
        vehicleSeatingCapacity: 4,
        description: SITE_CONFIG.car.tagline,
        image: `${SITE_URL}${SITE_CONFIG.car.images.exterior}`,
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: SITE_CONFIG.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
    ],
  };
}

export function buildLocalRouteJsonLd(route: LocalRoutePageConfig) {
  const pageUrl = `${SITE_URL}/${route.slug}`;
  const businessId = `${SITE_URL}/#business`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "JM Traslados Uruguay",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: route.shortLabel,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: route.serviceType,
        description: route.metaDescription,
        url: pageUrl,
        serviceType: route.serviceType,
        provider: {
          "@type": "TaxiService",
          "@id": businessId,
          name: "JM Traslados — José Martínez",
          url: SITE_URL,
          telephone: `+${SITE_CONFIG.whatsappRaw}`,
        },
        areaServed: route.areaServed.map((name) => ({
          "@type": name === "Uruguay" ? "Country" : "Place",
          name,
        })),
        availableChannel: {
          "@type": "ServiceChannel",
          serviceUrl: buildWhatsAppUrl(route.whatsappMsg),
          servicePhone: {
            "@type": "ContactPoint",
            telephone: `+${SITE_CONFIG.whatsappRaw}`,
            contactType: "reservations",
            availableLanguage: ["Spanish"],
          },
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: route.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
    ],
  };
}
