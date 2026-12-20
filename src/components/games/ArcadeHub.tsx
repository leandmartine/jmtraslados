"use client";

import { useCallback, useEffect, useState } from "react";
import RamblaRushGame from "../RamblaRushGame";
import PacManGame from "./PacManGame";
import FlappyGame from "./FlappyGame";
import SnakeGame from "./SnakeGame";
import BrickBreakerGame from "./BrickBreakerGame";
import MultiplayerArena from "./MultiplayerArena";
import {
  GAMES_META,
  GAMES_ORDER,
  GameId,
  getSessionPlayerName,
  loadBestScore,
  saveSessionPlayerName,
} from "./arcadeUtils";

type HubTab = GameId | "multiplayer";

const COMPACT_LABELS: Record<GameId, string> = {
  rambla: "Rambla Rush",
  pacman: "Pac-Man",
  flappy: "Flappy",
  snake: "Viborita",
  bricks: "Bloques",
};

export default function ArcadeHub() {
  const [activeTab, setActiveTab] = useState<HubTab>("rambla");
  const [initialRoomCode, setInitialRoomCode] = useState("");
  const [soundOn, setSoundOn] = useState(true);
  const [playerName, setPlayerName] = useState("");
  const [bestScores, setBestScores] = useState<Record<GameId, number>>({
    rambla: 0,
    pacman: 0,
    flappy: 0,
    snake: 0,
    bricks: 0,
  });

  useEffect(() => {
    setPlayerName(getSessionPlayerName());
    setBestScores({
      rambla: loadBestScore("rambla"),
      pacman: loadBestScore("pacman"),
      flappy: loadBestScore("flappy"),
      snake: loadBestScore("snake"),
      bricks: loadBestScore("bricks"),
    });

    // Auto-open Multiplayer tab if friend scanned a QR / opened ?sala=XXXX
    try {
      const params = new URLSearchParams(window.location.search);
      const sala = (params.get("sala") || "").trim().toUpperCase();
      if (sala.length === 4) {
        setInitialRoomCode(sala);
        setActiveTab("multiplayer");
      }
    } catch {
      // ignore
    }
  }, []);

  const handlePlayerNameChange = useCallback((name: string) => {
    setPlayerName(name);
    saveSessionPlayerName(name);
  }, []);

  const handleBestScoreChange = useCallback((gameId: GameId, best: number) => {
    setBestScores((prev) => (prev[gameId] === best ? prev : { ...prev, [gameId]: best }));
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundOn((v) => !v);
  }, []);

  const sharedProps = {
    soundOn,
    onToggleSound: handleToggleSound,
    playerName,
    onPlayerNameChange: handlePlayerNameChange,
    onBestScoreChange: handleBestScoreChange,
  };

  return (
    <div>
      {/* SELECTOR COMPACTO DE JUEGOS */}
      <div className="arcade-selector" role="tablist" aria-label="Elegí un juego">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "multiplayer"}
          className={`arcade-tab ${activeTab === "multiplayer" ? "active" : ""}`}
          style={
            activeTab === "multiplayer"
              ? { background: "#fde047" }
              : { background: "#fefce8" }
          }
          onClick={() => setActiveTab("multiplayer")}
        >
          <span className="arcade-tab-emoji" aria-hidden="true">
            👥
          </span>
          <span className="arcade-tab-title">2-4 Amigos</span>
          <span className="arcade-tab-score">LIVE</span>
        </button>

        {GAMES_ORDER.map((id) => {
          const meta = GAMES_META[id];
          const isActive = activeTab === id;
          const best = bestScores[id];
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`arcade-tab ${isActive ? "active" : ""}`}
              style={isActive ? { background: meta.accent } : undefined}
              onClick={() => setActiveTab(id)}
            >
              <span className="arcade-tab-emoji" aria-hidden="true">
                {meta.emoji}
              </span>
              <span className="arcade-tab-title">{COMPACT_LABELS[id]}</span>
              {best > 0 && <span className="arcade-tab-score">{best}</span>}
            </button>
          );
        })}
      </div>

      {/* JUEGO ACTIVO */}
      <div>
        {activeTab === "multiplayer" && (
          <MultiplayerArena
            soundOn={soundOn}
            onToggleSound={handleToggleSound}
            playerName={playerName}
            onPlayerNameChange={handlePlayerNameChange}
            initialRoomCode={initialRoomCode}
          />
        )}
        {activeTab === "rambla" && <RamblaRushGame {...sharedProps} />}
        {activeTab === "pacman" && <PacManGame {...sharedProps} />}
        {activeTab === "flappy" && <FlappyGame {...sharedProps} />}
        {activeTab === "snake" && <SnakeGame {...sharedProps} />}
        {activeTab === "bricks" && <BrickBreakerGame {...sharedProps} />}
      </div>
    </div>
  );
}
