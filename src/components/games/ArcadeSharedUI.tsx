"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Maximize2,
  Minimize2,
  RotateCcw,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/data/siteConfig";
import {
  GAMES_META,
  GameId,
  RankingEntry,
  loadBestScore,
  loadRanking,
  persistBestScore,
  upsertRanking,
} from "./arcadeUtils";

export function useArcadeLeaderboard(
  gameId: GameId,
  playerName: string,
  onPlayerNameChange: (name: string) => void,
  onBestScoreChange?: (gameId: GameId, best: number) => void
) {
  const [bestScore, setBestScore] = useState(0);
  const [ranking, setRanking] = useState<RankingEntry[]>(GAMES_META[gameId].defaultRanking);
  const [isOnline, setIsOnline] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [pendingScore, setPendingScore] = useState<number | null>(null);
  const [lastSavedPos, setLastSavedPos] = useState<number | null>(null);

  const playerNameRef = useRef(playerName);
  useEffect(() => {
    playerNameRef.current = playerName;
  }, [playerName]);

  useEffect(() => {
    const savedBest = loadBestScore(gameId);
    setBestScore(savedBest);
    setRanking(loadRanking(gameId));

    let cancelled = false;
    fetch(`/api/rankings?game=${gameId}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { online?: boolean; entries?: RankingEntry[] } | null) => {
        if (cancelled || !data || !Array.isArray(data.entries)) return;
        setIsOnline(Boolean(data.online));
        if (data.online && data.entries.length > 0) {
          setRanking(data.entries);
        }
      })
      .catch(() => {
        // Fallback to localStorage silently
      });

    return () => {
      cancelled = true;
    };
  }, [gameId]);

  const saveScoreToRanking = useCallback(
    (name: string, finalScore: number) => {
      // Optimistic local save
      setRanking((prev) => {
        const { list, pos } = upsertRanking(gameId, prev, name, finalScore);
        setLastSavedPos(pos);
        return list;
      });

      // Sync to global Upstash Redis ranking
      fetch("/api/rankings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, name, score: finalScore }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { online?: boolean; entries?: RankingEntry[]; pos?: number | null } | null) => {
          if (!data || !data.online || !Array.isArray(data.entries)) return;
          setIsOnline(true);
          setRanking(data.entries);
          if (typeof data.pos === "number") {
            setLastSavedPos(data.pos);
          }
        })
        .catch(() => {
          // Keep optimistic local result
        });
    },
    [gameId]
  );

  const handleGameEnd = useCallback(
    (finalScore: number) => {
      const nextBest = persistBestScore(gameId, finalScore);
      setBestScore(nextBest);
      onBestScoreChange?.(gameId, nextBest);

      if (playerNameRef.current) {
        saveScoreToRanking(playerNameRef.current, finalScore);
      } else {
        setPendingScore(finalScore);
      }
    },
    [gameId, onBestScoreChange, saveScoreToRanking]
  );

  const resetRoundUI = useCallback(() => {
    setPendingScore(null);
    setLastSavedPos(null);
  }, []);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nameInput.trim();
    if (!clean || pendingScore === null) return;
    onPlayerNameChange(clean);
    saveScoreToRanking(clean, pendingScore);
    setPendingScore(null);
  };

  const handleChangePlayer = () => {
    onPlayerNameChange("");
    setNameInput("");
  };

  return {
    bestScore,
    ranking,
    isOnline,
    nameInput,
    setNameInput,
    pendingScore,
    setPendingScore,
    lastSavedPos,
    handleGameEnd,
    resetRoundUI,
    handleNameSubmit,
    handleChangePlayer,
  };
}

interface ToolbarProps {
  gameId: GameId;
  soundOn: boolean;
  onToggleSound: () => void;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function ArcadeToolbar({
  gameId,
  soundOn,
  onToggleSound,
  fullscreen,
  onToggleFullscreen,
}: ToolbarProps) {
  const meta = GAMES_META[gameId];
  return (
    <div className="game-toolbar">
      <div>
        <span className="section-kicker" style={{ marginBottom: 0 }}>
          {meta.emoji} {meta.title} · {meta.controlHint}
        </span>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          onClick={onToggleSound}
          className="hud-pill"
          aria-label={soundOn ? "Silenciar sonido" : "Activar sonido"}
        >
          {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="hud-pill"
          style={{
            background: "var(--volt)",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          {fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          <span>{fullscreen ? "Salir" : "Pantalla Completa"}</span>
        </button>
      </div>
    </div>
  );
}

interface GameOverOverlayProps {
  gameId: GameId;
  score: number;
  unit?: string;
  headlineEmoji?: string;
  playerName: string;
  pendingScore: number | null;
  lastSavedPos: number | null;
  nameInput: string;
  onNameInputChange: (val: string) => void;
  onSubmitName: (e: React.FormEvent) => void;
  onSkipName: () => void;
  onRestart: () => void;
}

export function ArcadeGameOverOverlay({
  gameId,
  score,
  unit = "PTS",
  headlineEmoji = "🏁",
  playerName,
  pendingScore,
  lastSavedPos,
  nameInput,
  onNameInputChange,
  onSubmitName,
  onSkipName,
  onRestart,
}: GameOverOverlayProps) {
  const meta = GAMES_META[gameId];
  const rank = meta.getRankTitle(score);
  const needsName = pendingScore !== null && !playerName;

  return (
    <div className="game-overlay">
      <div style={{ fontSize: "2rem" }}>{headlineEmoji}</div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "2.1rem",
          fontWeight: 800,
        }}
      >
        {score} {unit}
      </div>
      <div
        style={{
          fontWeight: 800,
          background: "var(--volt)",
          border: "2px solid var(--ink)",
          borderRadius: 999,
          padding: "4px 12px",
          fontSize: "0.84rem",
        }}
      >
        {rank}
      </div>

      {needsName ? (
        <form
          onSubmit={onSubmitName}
          style={{
            width: "100%",
            maxWidth: 280,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            marginTop: 4,
          }}
        >
          <label
            htmlFor={`player-name-${gameId}`}
            style={{ fontSize: "0.84rem", fontWeight: 800, color: "var(--ink)" }}
          >
            🏆 ¡Anotate en el Ranking de {meta.shortTitle}!
          </label>
          <input
            id={`player-name-${gameId}`}
            type="text"
            maxLength={22}
            placeholder="Tu nombre o apodo..."
            value={nameInput}
            onChange={(e) => onNameInputChange(e.target.value)}
            autoFocus
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 14,
              border: "2.5px solid var(--ink)",
              background: "#ffffff",
              fontSize: "0.95rem",
              fontWeight: 700,
              color: "var(--ink)",
              outline: "none",
            }}
          />
          <button
            type="submit"
            className="btn-primary"
            style={{ minHeight: 46, padding: "10px 16px", fontSize: "0.92rem" }}
          >
            <Trophy size={16} /> Guardar en el Ranking
          </button>
          <button
            type="button"
            onClick={onSkipName}
            style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--ink-soft)" }}
          >
            Omitir por ahora
          </button>
        </form>
      ) : (
        <>
          {playerName && lastSavedPos && (
            <div style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--cyan-deep)" }}>
              ✅ Guardado como {playerName} · Puesto #{lastSavedPos}
            </div>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <button type="button" className="btn-primary" onClick={onRestart}>
              <RotateCcw size={17} /> Jugar otra vez
            </button>
            <a
              href={buildWhatsAppUrl(
                `Hola José! Soy ${playerName || "un pasajero"} e hice ${score} ${unit.toLowerCase()} (${rank}) ${meta.whatsappVerb} en jmtraslados.app ⚡🎮`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              💬 Mandar récord
            </a>
          </div>
        </>
      )}
    </div>
  );
}

interface RankingCardProps {
  gameId: GameId;
  ranking: RankingEntry[];
  playerName: string;
  onChangePlayer: () => void;
  unit?: string;
  isOnline?: boolean;
}

export function ArcadeRankingCard({
  gameId,
  ranking,
  playerName,
  onChangePlayer,
  unit = "pts",
  isOnline = false,
}: RankingCardProps) {
  const meta = GAMES_META[gameId];
  return (
    <div className="pop-card" style={{ marginTop: 16 }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          marginBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Trophy size={20} color="#f59e0b" />
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.18rem", fontWeight: 800 }}>
            RANKING · {meta.title} 🏆
          </h3>
          {isOnline && (
            <span
              style={{
                fontSize: "0.68rem",
                fontFamily: "var(--font-mono)",
                fontWeight: 800,
                background: "#dcfce7",
                color: "#15803d",
                border: "1.5px solid var(--ink)",
                borderRadius: 999,
                padding: "2px 8px",
              }}
            >
              🌐 ONLINE
            </span>
          )}
        </div>

        {playerName && (
          <button
            type="button"
            onClick={onChangePlayer}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: "0.78rem",
              fontWeight: 800,
              color: "var(--cyan-deep)",
            }}
          >
            <User size={14} /> {playerName} (cambiar)
          </button>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {ranking.map((entry, idx) => {
          const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
          const isMe = playerName && entry.name.toLowerCase() === playerName.toLowerCase();
          return (
            <div
              key={entry.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                padding: "10px 14px",
                borderRadius: 14,
                background: isMe ? "var(--volt)" : "#f8fafc",
                border: "2px solid var(--ink)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontWeight: 800,
                    fontSize: idx < 3 ? "1.2rem" : "0.9rem",
                    width: 28,
                    textAlign: "center",
                    flexShrink: 0,
                  }}
                >
                  {medal}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: "0.92rem",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {entry.name} {isMe ? "(Vos)" : ""}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "var(--ink-soft)", fontWeight: 600 }}>
                    {entry.rank}
                  </div>
                </div>
              </div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontWeight: 800,
                  fontSize: "0.96rem",
                  flexShrink: 0,
                }}
              >
                {entry.score} {unit}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export type Dir4 = "up" | "down" | "left" | "right";

interface DPadProps {
  onDir: (dir: Dir4) => void;
  activeDir?: Dir4 | null;
}

export function ArcadeDPad({ onDir, activeDir }: DPadProps) {
  const trigger = (dir: Dir4) => (e: React.PointerEvent) => {
    e.preventDefault();
    onDir(dir);
  };

  return (
    <div className="arcade-dpad" aria-label="Controles direccionales">
      <div />
      <button
        type="button"
        className={`dpad-btn ${activeDir === "up" ? "active" : ""}`}
        onPointerDown={trigger("up")}
        aria-label="Arriba"
      >
        <ArrowUp size={22} />
      </button>
      <div />

      <button
        type="button"
        className={`dpad-btn ${activeDir === "left" ? "active" : ""}`}
        onPointerDown={trigger("left")}
        aria-label="Izquierda"
      >
        <ArrowLeft size={22} />
      </button>
      <div className="dpad-center">⚡</div>
      <button
        type="button"
        className={`dpad-btn ${activeDir === "right" ? "active" : ""}`}
        onPointerDown={trigger("right")}
        aria-label="Derecha"
      >
        <ArrowRight size={22} />
      </button>

      <div />
      <button
        type="button"
        className={`dpad-btn ${activeDir === "down" ? "active" : ""}`}
        onPointerDown={trigger("down")}
        aria-label="Abajo"
      >
        <ArrowDown size={22} />
      </button>
      <div />
    </div>
  );
}
