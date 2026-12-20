export type TriviaCategory = "mix" | "uruguay" | "futbol" | "pop";

export interface TriviaQuestion {
  id: string;
  category: Exclude<TriviaCategory, "mix">;
  prompt: string;
  options: [string, string, string, string];
  correctIdx: number;
}

export const TRIVIA_CATEGORIES: Array<{ id: TriviaCategory; label: string; emoji: string }> = [
  { id: "mix", label: "Mix de Todo", emoji: "🎲" },
  { id: "uruguay", label: "Uruguay", emoji: "🇺🇾" },
  { id: "futbol", label: "Fútbol", emoji: "⚽" },
  { id: "pop", label: "Música & Cine", emoji: "🎬" },
];

export const TRIVIA_BANK: TriviaQuestion[] = [
  // URUGUAY & MONTEVIDEO
  {
    id: "uy-1",
    category: "uruguay",
    prompt: "¿Cuántos kilómetros aprox. tiene la Rambla de Montevideo?",
    options: ["12 km", "22 km", "35 km", "8 km"],
    correctIdx: 1,
  },
  {
    id: "uy-2",
    category: "uruguay",
    prompt: "¿En qué departamento está ubicado Cabo Polonio?",
    options: ["Maldonado", "Canelones", "Rocha", "Colonia"],
    correctIdx: 2,
  },
  {
    id: "uy-3",
    category: "uruguay",
    prompt: "¿Cuál es el edificio icónico frente a la Plaza Independencia?",
    options: ["Torre Antel", "Palacio Salvo", "Teatro Solís", "Palacio Legislativo"],
    correctIdx: 1,
  },
  {
    id: "uy-4",
    category: "uruguay",
    prompt: "¿Qué famoso artista uruguayo construyó Casapueblo?",
    options: ["Joaquín Torres García", "Juan Manuel Blanes", "Carlos Páez Vilaró", "Pedro Figari"],
    correctIdx: 2,
  },
  {
    id: "uy-5",
    category: "uruguay",
    prompt: "¿Cuál es el punto más alto de Uruguay?",
    options: ["Cerro de Montevideo", "Cerro Pan de Azúcar", "Cerro Catedral", "Cerro Arequita"],
    correctIdx: 2,
  },
  {
    id: "uy-6",
    category: "uruguay",
    prompt: "¿Qué bebida tradicional uruguaya se toma con caña y limón?",
    options: ["Grappamiel", "Medio y Medio", "Clericó", "Espinillar"],
    correctIdx: 0,
  },
  {
    id: "uy-7",
    category: "uruguay",
    prompt: "¿Cuántos departamentos tiene Uruguay?",
    options: ["17", "18", "19", "21"],
    correctIdx: 2,
  },
  {
    id: "uy-8",
    category: "uruguay",
    prompt: "¿En qué barrio de Montevideo se encuentra la Feria de Tristán Narvaja?",
    options: ["Pocitos", "Cordón", "Ciudad Vieja", "Prado"],
    correctIdx: 1,
  },
  {
    id: "uy-9",
    category: "uruguay",
    prompt: "¿Cómo se llama el aeropuerto internacional que sirve a Montevideo?",
    options: ["Laguna del Sauce", "Carrasco", "Melilla", "Punta Carretas"],
    correctIdx: 1,
  },
  {
    id: "uy-10",
    category: "uruguay",
    prompt: "¿Cuál de estos ingredientes NO va en un chivito clásico al pan?",
    options: ["Lomo", "Panceta", "Huevo frito", "Palta"],
    correctIdx: 3,
  },
  {
    id: "uy-11",
    category: "uruguay",
    prompt: "¿Qué río separa a Uruguay de Argentina?",
    options: ["Río Negro", "Río Santa Lucía", "Río Uruguay", "Río Cebollatí"],
    correctIdx: 2,
  },
  {
    id: "uy-12",
    category: "uruguay",
    prompt: "¿En qué año se inauguró el Teatro Solís?",
    options: ["1856", "1901", "1930", "1825"],
    correctIdx: 0,
  },

  // FÚTBOL
  {
    id: "fut-1",
    category: "futbol",
    prompt: "¿En qué año ganó Uruguay el primer Mundial de Fútbol en el Centenario?",
    options: ["1924", "1928", "1930", "1950"],
    correctIdx: 2,
  },
  {
    id: "fut-2",
    category: "futbol",
    prompt: "¿Quién hizo el segundo gol del Maracanazo en 1950?",
    options: ["Obdulio Varela", "Juan Alberto Schiaffino", "Alcides Ghiggia", "Roque Máspoli"],
    correctIdx: 2,
  },
  {
    id: "fut-3",
    category: "futbol",
    prompt: "¿Quién es el máximo goleador histórico de la Selección Uruguaya?",
    options: ["Edinson Cavani", "Diego Forlán", "Luis Suárez", "Héctor Scarone"],
    correctIdx: 2,
  },
  {
    id: "fut-4",
    category: "futbol",
    prompt: "¿Qué selección ganó el Mundial Sub-20 de 2023 en Argentina?",
    options: ["Italia", "Brasil", "Uruguay", "Argentina"],
    correctIdx: 2,
  },
  {
    id: "fut-5",
    category: "futbol",
    prompt: "¿Cuántas Copas América ganó Uruguay en total?",
    options: ["12", "14", "15", "16"],
    correctIdx: 2,
  },
  {
    id: "fut-6",
    category: "futbol",
    prompt: "¿Quién ganó el Balón de Oro del Mundial Sudáfrica 2010?",
    options: ["Andrés Iniesta", "Diego Forlán", "Wesley Sneijder", "Lionel Messi"],
    correctIdx: 1,
  },
  {
    id: "fut-7",
    category: "futbol",
    prompt: "¿En qué club europeo es capitán Federico Valverde?",
    options: ["Atlético de Madrid", "Barcelona", "Real Madrid", "Liverpool"],
    correctIdx: 2,
  },
  {
    id: "fut-8",
    category: "futbol",
    prompt: "¿Cuántos minutos dura un partido reglamentario de fútbol sin alargue?",
    options: ["80 min", "90 min", "100 min", "85 min"],
    correctIdx: 1,
  },
  {
    id: "fut-9",
    category: "futbol",
    prompt: "¿Qué equipo uruguayo juega de local en el Gran Parque Central?",
    options: ["Peñarol", "Defensor Sporting", "Nacional", "Danubio"],
    correctIdx: 2,
  },
  {
    id: "fut-10",
    category: "futbol",
    prompt: "¿Contra qué país hizo Luis Suárez la famosa atajada con la mano en 2010?",
    options: ["Países Bajos", "Ghana", "Corea del Sur", "Alemania"],
    correctIdx: 1,
  },

  // MÚSICA, CINE & CULTURA POP
  {
    id: "pop-1",
    category: "pop",
    prompt: "¿Qué banda uruguaya compuso 'A las nueve' y 'Al vacío'?",
    options: ["La Vela Puerca", "El Cuarteto de Nos", "No Te Va Gustar", "Once Tiros"],
    correctIdx: 2,
  },
  {
    id: "pop-2",
    category: "pop",
    prompt: "¿Qué cantautor uruguayo ganó un Premio Óscar por 'Al otro lado del río'?",
    options: ["Jaime Roos", "Ruben Rada", "Jorge Drexler", "Eduardo Mateo"],
    correctIdx: 2,
  },
  {
    id: "pop-3",
    category: "pop",
    prompt: "¿De qué banda es el disco clásico 'A Contraluz'?",
    options: ["La Vela Puerca", "Buitres", "NTVG", "Cuarteto de Nos"],
    correctIdx: 0,
  },
  {
    id: "pop-4",
    category: "pop",
    prompt: "¿Cuál es la película más taquillera de la historia del cine?",
    options: ["Titanic", "Avengers: Endgame", "Avatar", "Star Wars VII"],
    correctIdx: 2,
  },
  {
    id: "pop-5",
    category: "pop",
    prompt: "¿Qué canción de El Cuarteto de Nos dice 'Ya no sé qué hacer conmigo'?",
    options: ["Yendo a la casa de Damián", "Ya no sé qué hacer conmigo", "Enamorado tuyo", "Invierno del 92"],
    correctIdx: 1,
  },
  {
    id: "pop-6",
    category: "pop",
    prompt: "¿Qué planeta es el más grande del Sistema Solar?",
    options: ["Saturno", "Neptuno", "Júpiter", "Urano"],
    correctIdx: 2,
  },
  {
    id: "pop-7",
    category: "pop",
    prompt: "¿En qué ciudad transcurre la serie 'La Casa de Papel'?",
    options: ["Barcelona", "Madrid", "Buenos Aires", "Sevilla"],
    correctIdx: 1,
  },
  {
    id: "pop-8",
    category: "pop",
    prompt: "¿Cuántas teclas tiene un piano estándar completo?",
    options: ["66", "76", "88", "92"],
    correctIdx: 2,
  },
  {
    id: "pop-9",
    category: "pop",
    prompt: "¿Qué cantante lanzó el álbum 'Un Verano Sin Ti'?",
    options: ["Feid", "Bad Bunny", "J Balvin", "Rauw Alejandro"],
    correctIdx: 1,
  },
  {
    id: "pop-10",
    category: "pop",
    prompt: "¿De qué país es originario el grupo Soda Stereo?",
    options: ["Chile", "Uruguay", "Argentina", "México"],
    correctIdx: 2,
  },
];

export function pickTriviaQuestions(category: TriviaCategory, count = 7): TriviaQuestion[] {
  const pool =
    category === "mix"
      ? [...TRIVIA_BANK]
      : TRIVIA_BANK.filter((q) => q.category === category);

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

export type DueloChallengeId = "tap_race" | "reflex" | "stop_five" | "bolt_rain";

export interface DueloRoundSpec {
  id: DueloChallengeId;
  title: string;
  emoji: string;
  instruction: string;
  durationMs: number;
  unitLabel: string;
  higherIsBetter: boolean;
}

export const DUELO_ROUNDS: DueloRoundSpec[] = [
  {
    id: "tap_race",
    title: "CARRERA TURBO NAMMI",
    emoji: "🚗⚡",
    instruction: "¡Tocá el botón TURBO lo más rápido posible durante 10 segundos!",
    durationMs: 10000,
    unitLabel: "taps",
    higherIsBetter: true,
  },
  {
    id: "reflex",
    title: "SEMÁFORO DE LA RAMBLA",
    emoji: "🚦",
    instruction: "Esperá a que se ponga VERDE y tocá al instante. ¡No te adelantes!",
    durationMs: 10500,
    unitLabel: "ms",
    higherIsBetter: false,
  },
  {
    id: "stop_five",
    title: "FRENO EXACTO 5.00s",
    emoji: "⏱️",
    instruction: "El cronómetro desaparece a los 2s. ¡Frenalo lo más cerca de 5.00s!",
    durationMs: 11000,
    unitLabel: "ms desvío",
    higherIsBetter: false,
  },
  {
    id: "bolt_rain",
    title: "LLUVIA DE RAYOS EV",
    emoji: "⚡",
    instruction: "Tocá todos los rayos ⚡ (+1) y esquivá los conos 🚧 (-2) en 12 segundos.",
    durationMs: 12000,
    unitLabel: "pts",
    higherIsBetter: true,
  },
];

export const PLAYER_AVATARS = ["🚗", "⚡", "🧉", "🔥", "🦊", "😎", "🚀", "🏆"];
