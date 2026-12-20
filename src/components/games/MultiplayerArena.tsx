"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  Crown,
  LogOut,
  Play,
  QrCode,
  RotateCcw,
  Share2,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import {
  DUELO_ROUNDS,
  PLAYER_AVATARS,
  TRIVIA_CATEGORIES,
  TriviaCategory,
} from "@/lib/multiplayerData";
import type { MultiplayerMode, MultiplayerRoom } from "@/app/api/multiplayer/route";
import { playArcadeNotes, playArcadeTone, vibrateDevice } from "./arcadeUtils";

interface ClientRoom extends MultiplayerRoom {
  serverNow: number;
}

interface MultiplayerArenaProps {
  soundOn: boolean;
  onToggleSound: () => void;
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  initialRoomCode?: string;
}

const OPTION_COLORS = ["#38bdf8", "#c4ff00", "#ffb800", "#f472b6"];
const OPTION_LETTERS = ["A", "B", "C", "D"];

function getOrCreatePlayerId(): string {
  if (typeof window === "undefined") return "pl_ssr";
  try {
    const existing = sessionStorage.getItem("jm_mp_player_id");
    if (existing) return existing;
    const created = `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    sessionStorage.setItem("jm_mp_player_id", created);
    return created;
  } catch {
    return `pl_${Date.now().toString(36)}`;
  }
}

export default function MultiplayerArena({
  soundOn,
  onToggleSound,
  playerName,
  onPlayerNameChange,
  initialRoomCode = "",
}: MultiplayerArenaProps) {
  const [playerId, setPlayerId] = useState("");
  const [nameInput, setNameInput] = useState(playerName);
  const [avatar, setAvatar] = useState(PLAYER_AVATARS[0]);
  const [createMode, setCreateMode] = useState<MultiplayerMode>("trivia");
  const [joinCode, setJoinCode] = useState(initialRoomCode.toUpperCase());
  const [room, setRoom] = useState<ClientRoom | null>(null);
  const [clockOffset, setClockOffset] = useState(0);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [showQr, setShowQr] = useState(true);
  const [copied, setCopied] = useState(false);

  // Duelo local interactive states (reset on each round change)
  const [tapCount, setTapCount] = useState(0);
  const [dueloSubmittedRound, setDueloSubmittedRound] = useState<string>("");
  const [reflexResult, setReflexResult] = useState<string | null>(null);
  const [stopElapsedMs, setStopElapsedMs] = useState<number | null>(null);
  const [boltScore, setBoltScore] = useState(0);
  const [boltGrid, setBoltGrid] = useState<Array<"empty" | "bolt" | "cone">>(Array(9).fill("empty"));

  const soundRef = useRef(soundOn);
  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    setPlayerId(getOrCreatePlayerId());
  }, []);

  useEffect(() => {
    if (playerName && !nameInput) setNameInput(playerName);
  }, [playerName, nameInput]);

  useEffect(() => {
    if (initialRoomCode) {
      setJoinCode(initialRoomCode.toUpperCase());
    }
  }, [initialRoomCode]);

  // Smooth local timer tick during active rounds
  useEffect(() => {
    if (!room || room.phase !== "playing") return;
    const id = setInterval(() => setNowTick(Date.now()), 60);
    return () => clearInterval(id);
  }, [room]);

  // Generate QR code whenever in lobby
  useEffect(() => {
    if (!room || room.phase !== "lobby") return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://jmtraslados.app";
    const url = `${origin}/?sala=${room.code}#juego`;
    QRCode.toDataURL(url, {
      width: 170,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [room?.code, room?.phase]);

  const applyServerRoom = useCallback((nextRoom: ClientRoom) => {
    if (nextRoom.serverNow) {
      setClockOffset(nextRoom.serverNow - Date.now());
    }
    setRoom(nextRoom);
  }, []);

  const callRoomApi = useCallback(
    async (payload: Record<string, unknown>, silent = false) => {
      if (!silent) {
        setLoading(true);
        setErrorMsg("");
      }
      try {
        const res = await fetch("/api/multiplayer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          room?: ClientRoom;
          playerId?: string;
          error?: string;
        };
        if (!res.ok) {
          if (!silent) setErrorMsg(data.error || "No se pudo conectar a la sala");
          return null;
        }
        if (data.playerId) setPlayerId(data.playerId);
        if (data.room) applyServerRoom(data.room);
        return data.room || null;
      } catch {
        if (!silent) setErrorMsg("Sin conexión. Revisá tu señal 4G/Wi-Fi.");
        return null;
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [applyServerRoom]
  );

  // Polling live room state from Upstash Redis
  useEffect(() => {
    if (!room?.code) return;
    let active = true;
    const intervalMs = room.phase === "playing" ? 900 : 1400;

    const poll = async () => {
      try {
        const res = await fetch(`/api/multiplayer?code=${room.code}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { room?: ClientRoom };
        if (active && data.room) {
          applyServerRoom(data.room);
        }
      } catch {
        // retry on next tick
      }
    };

    const id = setInterval(poll, intervalMs);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [room?.code, room?.phase, applyServerRoom]);

  // Reset per-round local Duelo states when round changes
  const roundKey = room ? `${room.code}:${room.phase}:${room.roundIndex}:${room.roundStartedAt}` : "";
  useEffect(() => {
    setTapCount(0);
    setReflexResult(null);
    setStopElapsedMs(null);
    setBoltScore(0);
    setBoltGrid(Array(9).fill("empty"));
  }, [roundKey]);

  // Duelo Round 4 (Bolt Rain) spawner
  const currentDueloSpec =
    room && room.mode === "duelo" ? DUELO_ROUNDS[room.roundIndex] : null;
  const serverNowEst = nowTick + clockOffset;
  const remainingMs = room ? Math.max(0, room.roundEndsAt - serverNowEst) : 0;
  const elapsedMs = room ? Math.max(0, serverNowEst - room.roundStartedAt) : 0;

  useEffect(() => {
    if (
      !room ||
      room.phase !== "playing" ||
      room.mode !== "duelo" ||
      currentDueloSpec?.id !== "bolt_rain" ||
      dueloSubmittedRound === roundKey
    ) {
      return;
    }

    const tick = setInterval(() => {
      const next: Array<"empty" | "bolt" | "cone"> = Array(9).fill("empty");
      const boltCount = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < boltCount; i++) {
        next[Math.floor(Math.random() * 9)] = "bolt";
      }
      const coneIdx = Math.floor(Math.random() * 9);
      if (next[coneIdx] === "empty") next[coneIdx] = "cone";
      setBoltGrid(next);
    }, 760);

    return () => clearInterval(tick);
  }, [room, currentDueloSpec?.id, dueloSubmittedRound, roundKey]);

  // Auto-submit Tap Race or Bolt Rain right as timer ends
  const tapCountRef = useRef(0);
  const boltScoreRef = useRef(0);
  useEffect(() => {
    tapCountRef.current = tapCount;
  }, [tapCount]);
  useEffect(() => {
    boltScoreRef.current = boltScore;
  }, [boltScore]);

  useEffect(() => {
    if (!room || room.phase !== "playing" || room.mode !== "duelo") return;
    if (dueloSubmittedRound === roundKey) return;
    const spec = DUELO_ROUNDS[room.roundIndex];
    if (!spec) return;

    if (remainingMs <= 120) {
      setDueloSubmittedRound(roundKey);
      if (spec.id === "tap_race") {
        void callRoomApi(
          {
            action: "submit_duelo",
            code: room.code,
            playerId,
            value: tapCountRef.current,
            display: `${tapCountRef.current} taps`,
            done: true,
          },
          true
        );
      } else if (spec.id === "bolt_rain") {
        void callRoomApi(
          {
            action: "submit_duelo",
            code: room.code,
            playerId,
            value: boltScoreRef.current,
            display: `${boltScoreRef.current} ⚡`,
            done: true,
          },
          true
        );
      } else if (spec.id === "reflex" && !reflexResult) {
        void callRoomApi(
          {
            action: "submit_duelo",
            code: room.code,
            playerId,
            value: 3000,
            display: "⏱️ Tarde",
            done: true,
          },
          true
        );
      } else if (spec.id === "stop_five" && stopElapsedMs === null) {
        void callRoomApi(
          {
            action: "submit_duelo",
            code: room.code,
            playerId,
            value: 5000,
            display: "⏱️ Sin frenar",
            done: true,
          },
          true
        );
      }
    }
  }, [
    remainingMs,
    room,
    dueloSubmittedRound,
    roundKey,
    playerId,
    callRoomApi,
    reflexResult,
    stopElapsedMs,
  ]);

  // Handlers
  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim() || "Anfitrión";
    onPlayerNameChange(clean);
    playArcadeTone(soundRef.current, 620, 0.1, "triangle", 0.08, 880);
    await callRoomApi({
      action: "create",
      playerId,
      name: clean,
      avatar,
      mode: createMode,
      triviaCategory: "mix",
    });
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code.length !== 4) {
      setErrorMsg("Ingresá el código de 4 letras/números");
      return;
    }
    const clean = nameInput.trim() || "Amigo";
    onPlayerNameChange(clean);
    playArcadeTone(soundRef.current, 540, 0.1, "triangle", 0.08, 760);
    await callRoomApi({
      action: "join",
      code,
      playerId,
      name: clean,
      avatar,
    });
  };

  const handleCopyInvite = async () => {
    if (!room) return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://jmtraslados.app";
    const link = `${origin}/?sala=${room.code}#juego`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleLeave = async () => {
    if (room) {
      await callRoomApi({ action: "leave", code: room.code, playerId }, true);
    }
    setRoom(null);
    setErrorMsg("");
  };

  const handleTriviaAnswer = async (idx: number) => {
    if (!room || room.triviaAnswers[playerId]) return;
    playArcadeTone(soundRef.current, 580 + idx * 70, 0.09, "triangle", 0.075);
    vibrateDevice(18);
    await callRoomApi(
      { action: "submit_trivia", code: room.code, playerId, answerIdx: idx },
      true
    );
  };

  // Reflex green delay seeded identically for all players in the round (2.4s .. 5.8s)
  const reflexGreenAtMs = room ? 2400 + (room.roundSeed % 3400) : 3500;

  const handleReflexTap = async () => {
    if (!room || dueloSubmittedRound === roundKey) return;
    setDueloSubmittedRound(roundKey);
    const diff = elapsedMs - reflexGreenAtMs;
    if (diff < 0) {
      // False start!
      setReflexResult("🚫 ¡Muy rápido! (+900 ms penalización)");
      playArcadeTone(soundRef.current, 180, 0.2, "sawtooth", 0.08);
      vibrateDevice(70);
      await callRoomApi(
        {
          action: "submit_duelo",
          code: room.code,
          playerId,
          value: 1400,
          display: "🚫 Falso inicio",
          done: true,
        },
        true
      );
    } else {
      const ms = Math.max(40, Math.round(diff));
      setReflexResult(`⚡ ¡${ms} ms!`);
      playArcadeTone(soundRef.current, 780, 0.12, "triangle", 0.08, 1080);
      vibrateDevice(20);
      await callRoomApi(
        {
          action: "submit_duelo",
          code: room.code,
          playerId,
          value: ms,
          display: `${ms} ms`,
          done: true,
        },
        true
      );
    }
  };

  const handleStopFiveTap = async () => {
    if (!room || dueloSubmittedRound === roundKey) return;
    setDueloSubmittedRound(roundKey);
    const actual = Math.round(elapsedMs);
    const diff = Math.abs(actual - 5000);
    setStopElapsedMs(actual);
    playArcadeNotes(soundRef.current, [
      { freq: 620, delay: 0, dur: 0.08, type: "triangle" },
      { freq: diff < 250 ? 1040 : 480, delay: 0.08, dur: 0.14, type: "triangle" },
    ]);
    vibrateDevice(25);
    await callRoomApi(
      {
        action: "submit_duelo",
        code: room.code,
        playerId,
        value: diff,
        display: `${(actual / 1000).toFixed(2)}s`,
        done: true,
      },
      true
    );
  };

  const handleTapRaceClick = () => {
    if (!room || dueloSubmittedRound === roundKey || remainingMs <= 0) return;
    const next = tapCount + 1;
    setTapCount(next);
    playArcadeTone(soundRef.current, 420 + Math.min(480, next * 8), 0.04, "triangle", 0.055);
    vibrateDevice(8);
    // Sync live progress every 6 taps so friends see your bar move
    if (next % 6 === 0) {
      void callRoomApi(
        {
          action: "submit_duelo",
          code: room.code,
          playerId,
          value: next,
          display: `${next} taps`,
          done: false,
        },
        true
      );
    }
  };

  const handleBoltCellTap = (idx: number) => {
    if (!room || dueloSubmittedRound === roundKey || remainingMs <= 0) return;
    const kind = boltGrid[idx];
    if (kind === "empty") return;
    setBoltGrid((prev) => prev.map((v, i) => (i === idx ? "empty" : v)));
    if (kind === "bolt") {
      setBoltScore((s) => s + 1);
      playArcadeTone(soundRef.current, 820, 0.06, "sine", 0.07);
      vibrateDevice(10);
    } else {
      setBoltScore((s) => Math.max(0, s - 2));
      playArcadeTone(soundRef.current, 180, 0.14, "sawtooth", 0.07);
      vibrateDevice(45);
    }
  };

  const isHost = Boolean(room && room.hostId === playerId);
  const me = room?.players.find((p) => p.id === playerId);
  const sortedPlayers = room ? [...room.players].sort((a, b) => b.score - a.score) : [];

  // ==================== 1. ENTRY SCREEN (CREATE OR JOIN) ====================
  if (!room) {
    return (
      <div className="game-shell">
        <div className="game-toolbar">
          <span className="section-kicker" style={{ marginBottom: 0, background: "#fef08a" }}>
            👥 MULTIJUGADOR EN VIVO · 2 A 4 AMIGOS
          </span>
          <button type="button" onClick={onToggleSound} className="hud-pill" aria-label="Sonido">
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>

        <div className="mp-card-inner">
          <div style={{ textAlign: "center", marginBottom: 14 }}>
            <div style={{ fontSize: "2.1rem", lineHeight: 1 }}>🚗👥⚡</div>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.45rem", fontWeight: 800, marginTop: 6 }}>
              JUGÁ CON TUS AMIGOS EN EL AUTO
            </h3>
            <p style={{ fontSize: "0.86rem", color: "var(--ink-soft)", marginTop: 4 }}>
              Uno crea la sala y los demás escanean el QR o ponen el código de 4 letras.
            </p>
          </div>

          {/* Nombre y avatar compartidos */}
          <div className="mp-field-box">
            <label htmlFor="mp-player-name" className="mp-label">
              Tu nombre o apodo
            </label>
            <input
              id="mp-player-name"
              type="text"
              maxLength={18}
              placeholder="Ej: Leo, Sofi, Fede..."
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mp-input"
            />
            <div className="mp-avatar-row">
              {PLAYER_AVATARS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setAvatar(em)}
                  className={`mp-avatar-btn ${avatar === em ? "active" : ""}`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && <div className="mp-error-banner">⚠️ {errorMsg}</div>}

          <div className="mp-split-entry">
            {/* CREAR SALA */}
            <form onSubmit={handleCreateRoom} className="mp-option-card" style={{ background: "#f0fdf4" }}>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", marginBottom: 8 }}>
                ✨ Crear sala nueva
              </div>
              <div className="mp-mode-pills">
                <button
                  type="button"
                  className={`mp-mode-pill ${createMode === "trivia" ? "active" : ""}`}
                  onClick={() => setCreateMode("trivia")}
                >
                  🏆 Trivia Flash
                </button>
                <button
                  type="button"
                  className={`mp-mode-pill ${createMode === "duelo" ? "active" : ""}`}
                  onClick={() => setCreateMode("duelo")}
                >
                  ⚡ Duelo Turbo
                </button>
              </div>
              <p style={{ fontSize: "0.78rem", color: "var(--ink-soft)", marginBottom: 10 }}>
                {createMode === "trivia"
                  ? "7 preguntas rápidas de Uruguay, fútbol y música. ¡Gana el más rápido!"
                  : "4 mini-pruebas simultáneas: Carrera de Taps, Reflejos, Freno 5.00s y Rayos ⚡."}
              </p>
              <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", minHeight: 46 }}>
                <Zap size={17} /> {loading ? "Creando..." : "Crear Sala"}
              </button>
            </form>

            {/* UNIRSE A SALA */}
            <form onSubmit={handleJoinRoom} className="mp-option-card" style={{ background: "#f0f9ff" }}>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", marginBottom: 8 }}>
                🔗 Unirme con código
              </div>
              <input
                type="text"
                maxLength={4}
                placeholder="EJ: N4MM"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                className="mp-code-input"
              />
              <button
                type="submit"
                disabled={loading || joinCode.length !== 4}
                className="btn-secondary"
                style={{ width: "100%", minHeight: 46, background: "var(--cyan)" }}
              >
                <Users size={17} /> {loading ? "Entrando..." : "Entrar a la Sala"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ==================== 2. WAITING LOBBY ====================
  if (room.phase === "lobby") {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/?sala=${room.code}#juego`
        : `https://jmtraslados.app/?sala=${room.code}#juego`;

    return (
      <div className="game-shell">
        <div className="game-toolbar">
          <span className="section-kicker" style={{ marginBottom: 0, background: "var(--volt)" }}>
            👥 SALA {room.code} · {room.players.length}/4 AMIGOS
          </span>
          <div style={{ display: "flex", gap: 6 }}>
            <button type="button" onClick={onToggleSound} className="hud-pill" aria-label="Sonido">
              {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
            <button type="button" onClick={handleLeave} className="hud-pill" aria-label="Salir">
              <LogOut size={15} />
            </button>
          </div>
        </div>

        <div className="mp-card-inner">
          {/* Código gigante + QR para los amigos del auto */}
          <div className="mp-code-banner">
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "var(--ink-soft)" }}>
                CÓDIGO DE SALA
              </div>
              <div className="mp-big-code">{room.code}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                <button type="button" onClick={handleCopyInvite} className="hud-pill" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "¡Copiado!" : "Copiar link"}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`¡Sumate a mi sala en el Nammi! Código: ${room.code} 👉 ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hud-pill"
                  style={{ background: "var(--volt)", display: "inline-flex", alignItems: "center", gap: 4 }}
                >
                  <Share2 size={14} /> WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setShowQr((v) => !v)}
                  className="hud-pill"
                  style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                >
                  <QrCode size={14} /> {showQr ? "Ocultar QR" : "Ver QR"}
                </button>
              </div>
            </div>

            {showQr && qrDataUrl && (
              <div className="mp-qr-box">
                <img src={qrDataUrl} alt={`QR para entrar a sala ${room.code}`} width={116} height={116} />
                <div style={{ fontSize: "0.66rem", fontWeight: 800, marginTop: 2 }}>Escaneá para entrar</div>
              </div>
            )}
          </div>

          {/* Selector de modo (Host puede cambiar en vivo) */}
          <div className="mp-field-box" style={{ marginTop: 12 }}>
            <div className="mp-label">
              Modo de juego {isHost ? "(elegí vos)" : "(elige el anfitrión)"}
            </div>
            <div className="mp-mode-pills">
              <button
                type="button"
                disabled={!isHost}
                className={`mp-mode-pill ${room.mode === "trivia" ? "active" : ""}`}
                onClick={() => callRoomApi({ action: "config", code: room.code, playerId, mode: "trivia" }, true)}
              >
                🏆 Trivia Flash (7 preg.)
              </button>
              <button
                type="button"
                disabled={!isHost}
                className={`mp-mode-pill ${room.mode === "duelo" ? "active" : ""}`}
                onClick={() => callRoomApi({ action: "config", code: room.code, playerId, mode: "duelo" }, true)}
              >
                ⚡ Duelo Turbo (4 pruebas)
              </button>
            </div>

            {room.mode === "trivia" && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                {TRIVIA_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    disabled={!isHost}
                    onClick={() =>
                      callRoomApi(
                        {
                          action: "config",
                          code: room.code,
                          playerId,
                          triviaCategory: cat.id as TriviaCategory,
                        },
                        true
                      )
                    }
                    className="hud-pill"
                    style={{
                      background: room.triviaCategory === cat.id ? "var(--cyan)" : "#ffffff",
                      fontSize: "0.72rem",
                    }}
                  >
                    {cat.emoji} {cat.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Lista en vivo de amigos conectados */}
          <div style={{ marginTop: 12 }}>
            <div className="mp-label" style={{ marginBottom: 6 }}>
              Esperando jugadores ({room.players.length}/4)
            </div>
            <div className="mp-roster">
              {room.players.map((p) => (
                <div key={p.id} className={`mp-player-row ${p.id === playerId ? "me" : ""}`}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: "1.3rem" }}>{p.avatar}</span>
                    <strong>
                      {p.name} {p.id === playerId ? "(Vos)" : ""}
                    </strong>
                    {p.id === room.hostId && <Crown size={15} color="#f59e0b" />}
                  </div>
                  <span className={`mp-ready-pill ${p.ready ? "ok" : ""}`}>
                    {p.ready ? "✅ Listo" : "⏳ Esperando"}
                  </span>
                </div>
              ))}
              {Array.from({ length: Math.max(0, 4 - room.players.length) }).map((_, i) => (
                <div key={`empty-${i}`} className="mp-player-row empty">
                  <span>➕ Lugar libre para otro amigo...</span>
                </div>
              ))}
            </div>
          </div>

          {errorMsg && <div className="mp-error-banner" style={{ marginTop: 10 }}>⚠️ {errorMsg}</div>}

          <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
            {!isHost && (
              <button
                type="button"
                onClick={() => callRoomApi({ action: "ready", code: room.code, playerId }, true)}
                className="btn-primary"
                style={{ flex: 1, background: me?.ready ? "#dcfce7" : "var(--volt)" }}
              >
                {me?.ready ? "✅ Estoy Listo (tocar para cancelar)" : "✋ ¡Estoy Listo!"}
              </button>
            )}

            {isHost && (
              <button
                type="button"
                disabled={loading || room.players.length < 2}
                onClick={() => callRoomApi({ action: "start", code: room.code, playerId })}
                className="btn-primary"
                style={{ flex: 1, opacity: room.players.length < 2 ? 0.55 : 1 }}
              >
                <Play size={18} />
                {room.players.length < 2
                  ? "Esperando al menos 1 amigo más..."
                  : `ARRANCAR (${room.players.length} jugadores)`}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== 3. PLAYING PHASE ====================
  if (room.phase === "playing") {
    const totalRoundMs =
      room.mode === "trivia" ? 14000 : currentDueloSpec?.durationMs || 10000;
    const pctLeft = Math.max(0, Math.min(100, (remainingMs / totalRoundMs) * 100));

    // ---- TRIVIA FLASH ----
    if (room.mode === "trivia") {
      const q = room.questions[room.roundIndex];
      const myAns = room.triviaAnswers[playerId];
      const answeredCount = Object.keys(room.triviaAnswers).length;

      return (
        <div className="game-shell">
          <div className="game-toolbar">
            <span className="section-kicker" style={{ marginBottom: 0, background: "var(--cyan)" }}>
              🏆 PREGUNTA {room.roundIndex + 1}/{room.totalRounds}
            </span>
            <span className="hud-pill">
              ⏱️ {Math.ceil(remainingMs / 1000)}s · ✅ {answeredCount}/{room.players.length}
            </span>
          </div>

          <div className="mp-timer-track">
            <div className="mp-timer-fill" style={{ width: `${pctLeft}%` }} />
          </div>

          <div className="mp-card-inner" style={{ marginTop: 12 }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.28rem", fontWeight: 800, lineHeight: 1.28, marginBottom: 14 }}>
              {q?.prompt}
            </h3>

            <div className="mp-trivia-grid">
              {q?.options.map((opt, idx) => {
                const picked = myAns?.answerIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(myAns)}
                    onClick={() => handleTriviaAnswer(idx)}
                    className={`mp-trivia-opt ${picked ? "picked" : ""}`}
                    style={{
                      background: picked ? OPTION_COLORS[idx] : "#ffffff",
                      opacity: myAns && !picked ? 0.55 : 1,
                    }}
                  >
                    <span className="mp-opt-badge" style={{ background: OPTION_COLORS[idx] }}>
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span style={{ textAlign: "left", flex: 1 }}>{opt}</span>
                  </button>
                );
              })}
            </div>

            {myAns && (
              <div className="mp-wait-note">
                ✅ Respuesta enviada · Esperando a los demás ({answeredCount}/{room.players.length})...
              </div>
            )}
          </div>
        </div>
      );
    }

    // ---- DUELO TURBO PARTY ----
    const spec = currentDueloSpec!;
    const alreadyDone = dueloSubmittedRound === roundKey;
    const doneCount = Object.values(room.dueloScores).filter((d) => d.done).length;

    return (
      <div className="game-shell">
        <div className="game-toolbar">
          <span className="section-kicker" style={{ marginBottom: 0, background: "var(--volt)" }}>
            {spec.emoji} PRUEBA {room.roundIndex + 1}/{room.totalRounds} · {spec.title}
          </span>
          <span className="hud-pill">⏱️ {Math.ceil(remainingMs / 1000)}s</span>
        </div>

        <div className="mp-timer-track">
          <div className="mp-timer-fill" style={{ width: `${pctLeft}%` }} />
        </div>

        <div className="mp-card-inner" style={{ marginTop: 12, textAlign: "center" }}>
          <p style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--ink-soft)", marginBottom: 12 }}>
            {spec.instruction}
          </p>

          {/* CHALLENGE 1: TAP RACE */}
          {spec.id === "tap_race" && (
            <div>
              <div className="mp-race-lanes">
                {room.players.map((p) => {
                  const val = p.id === playerId ? tapCount : room.dueloScores[p.id]?.value || 0;
                  const pct = Math.min(100, (val / 55) * 100);
                  return (
                    <div key={p.id} className="mp-race-row">
                      <span className="mp-race-name">
                        {p.avatar} {p.name}
                      </span>
                      <div className="mp-race-track">
                        <div className="mp-race-fill" style={{ width: `${Math.max(8, pct)}%` }} />
                      </div>
                      <span className="mp-race-val">{val}</span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleTapRaceClick();
                }}
                disabled={alreadyDone}
                className="mp-big-tap-btn"
              >
                <span style={{ fontSize: "2rem" }}>⚡</span>
                <span>TURBO! ({tapCount})</span>
              </button>
            </div>
          )}

          {/* CHALLENGE 2: REFLEX GREEN LIGHT */}
          {spec.id === "reflex" && (
            <div>
              {reflexResult ? (
                <div className="mp-result-callout">
                  <div style={{ fontSize: "1.6rem", fontWeight: 800 }}>{reflexResult}</div>
                  <div style={{ fontSize: "0.82rem", color: "var(--ink-soft)", marginTop: 4 }}>
                    Esperando al resto ({doneCount}/{room.players.length})...
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handleReflexTap();
                  }}
                  className="mp-reflex-pad"
                  style={{
                    background: elapsedMs >= reflexGreenAtMs ? "#c4ff00" : "#ff5c39",
                    color: elapsedMs >= reflexGreenAtMs ? "#0f172a" : "#ffffff",
                  }}
                >
                  <span style={{ fontSize: "2.6rem" }}>
                    {elapsedMs >= reflexGreenAtMs ? "🟢" : "🔴"}
                  </span>
                  <span style={{ fontSize: "1.4rem", fontWeight: 800 }}>
                    {elapsedMs >= reflexGreenAtMs ? "¡TOCÁ YA!" : "ESPERÁ EL VERDE..."}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* CHALLENGE 3: STOP AT 5.00s */}
          {spec.id === "stop_five" && (
            <div>
              <div className="mp-stopwatch-box">
                {stopElapsedMs !== null
                  ? `${(stopElapsedMs / 1000).toFixed(2)}s`
                  : elapsedMs < 2000
                    ? `${(elapsedMs / 1000).toFixed(2)}s`
                    : "?.??s"}
              </div>
              {stopElapsedMs !== null ? (
                <div className="mp-wait-note">
                  Desvío: {Math.abs(stopElapsedMs - 5000)} ms · Esperando ({doneCount}/{room.players.length})...
                </div>
              ) : (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handleStopFiveTap();
                  }}
                  className="mp-big-tap-btn"
                  style={{ background: "var(--cyan)" }}
                >
                  <span>⏱️ FRENAR EN 5.00s</span>
                </button>
              )}
            </div>
          )}

          {/* CHALLENGE 4: BOLT RAIN */}
          {spec.id === "bolt_rain" && (
            <div>
              <div style={{ fontFamily: "var(--font-mono)", fontWeight: 800, fontSize: "1.1rem", marginBottom: 8 }}>
                ⚡ Tus puntos: {boltScore}
              </div>
              <div className="mp-bolt-grid">
                {boltGrid.map((cell, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      handleBoltCellTap(idx);
                    }}
                    className={`mp-bolt-cell ${cell}`}
                  >
                    {cell === "bolt" ? "⚡" : cell === "cone" ? "🚧" : ""}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== 4. ROUND RESULT ====================
  if (room.phase === "round_result") {
    const q = room.mode === "trivia" ? room.questions[room.roundIndex] : null;
    return (
      <div className="game-shell">
        <div className="game-toolbar">
          <span className="section-kicker" style={{ marginBottom: 0, background: "var(--volt)" }}>
            📊 RESULTADO RONDA {room.roundIndex + 1}/{room.totalRounds}
          </span>
          <span className="hud-pill">SALA {room.code}</span>
        </div>

        <div className="mp-card-inner">
          {q && (
            <div className="mp-answer-reveal">
              <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "#15803d" }}>
                RESPUESTA CORRECTA
              </div>
              <div style={{ fontWeight: 800, fontSize: "1rem", marginTop: 2 }}>
                ✅ {q.options[q.correctIdx]}
              </div>
            </div>
          )}

          <div className="mp-roster" style={{ marginTop: 12 }}>
            {sortedPlayers.map((p, idx) => (
              <div key={p.id} className={`mp-player-row ${p.id === playerId ? "me" : ""}`}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontWeight: 800, width: 24 }}>
                    {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`}
                  </span>
                  <span>{p.avatar}</span>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.9rem" }}>{p.name}</div>
                    <div style={{ fontSize: "0.72rem", color: "var(--ink-soft)", fontWeight: 700 }}>
                      {p.lastRoundMetric} (+{p.lastRoundPoints})
                    </div>
                  </div>
                </div>
                <strong style={{ fontFamily: "var(--font-mono)" }}>{p.score} pts</strong>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => callRoomApi({ action: "next_round", code: room.code, playerId })}
            className="btn-primary"
            style={{ width: "100%", marginTop: 14 }}
          >
            <Zap size={17} />
            {room.roundIndex + 1 >= room.totalRounds ? "VER PODIO FINAL 🏆" : "SIGUIENTE RONDA ➡️"}
          </button>
        </div>
      </div>
    );
  }

  // ==================== 5. FINAL PODIUM ====================
  const winner = sortedPlayers[0];
  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="section-kicker" style={{ marginBottom: 0, background: "#fef08a" }}>
          🏆 PODIO FINAL · SALA {room.code}
        </span>
        <button type="button" onClick={handleLeave} className="hud-pill" aria-label="Salir">
          <LogOut size={15} />
        </button>
      </div>

      <div className="mp-card-inner" style={{ textAlign: "center" }}>
        <div style={{ fontSize: "2.8rem" }}>🏆</div>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 800 }}>
          ¡GANÓ {winner?.avatar} {winner?.name?.toUpperCase()}!
        </h3>
        <p style={{ fontSize: "0.86rem", color: "var(--ink-soft)", marginBottom: 14 }}>
          {room.mode === "trivia" ? "Campeón de Trivia Flash a Bordo" : "Campeón del Duelo Turbo del Nammi"}
        </p>

        <div className="mp-roster" style={{ textAlign: "left" }}>
          {sortedPlayers.map((p, idx) => (
            <div key={p.id} className={`mp-player-row ${idx === 0 ? "me" : ""}`}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: "1.2rem" }}>
                  {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`}
                </span>
                <span>{p.avatar}</span>
                <strong>
                  {p.name} {p.id === playerId ? "(Vos)" : ""}
                </strong>
              </div>
              <strong style={{ fontFamily: "var(--font-mono)" }}>
                <Trophy size={13} style={{ display: "inline", marginRight: 3 }} />
                {p.score} pts
              </strong>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => callRoomApi({ action: "rematch", code: room.code, playerId })}
            className="btn-primary"
            style={{ flex: 1 }}
          >
            <RotateCcw size={17} /> Revancha / Cambiar Juego
          </button>
          <button type="button" onClick={handleLeave} className="btn-secondary">
            Salir
          </button>
        </div>
      </div>
    </div>
  );
}
