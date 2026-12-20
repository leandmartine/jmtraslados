"use client";

import { useCallback, useEffect, useState } from "react";
import RamblaRushGame from "../RamblaRushGame";
import PacManGame from "./PacManGame";
import FlappyGame from "./FlappyGame";
import SnakeGame from "./SnakeGame";
import BrickBreakerGame from "./BrickBreakerGame";
import {
  GAMES_META,
  GAMES_ORDER,
  GameId,
  getSessionPlayerName,
  loadBestScore,
  saveSessionPlayerName,
} from "./arcadeUtils";

const COMPACT_LABELS: Record<GameId, string> = {
  rambla: "Rambla Rush",
  pacman: "Pac-Man",
  flappy: "Flappy",
  snake: "Viborita",
  bricks: "Bloques",
};

export default function ArcadeHub() {
  const [activeGame, setActiveGame] = useState<GameId>("rambla");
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
        {GAMES_ORDER.map((id) => {
          const meta = GAMES_META[id];
          const isActive = activeGame === id;
          const best = bestScores[id];
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`arcade-tab ${isActive ? "active" : ""}`}
              style={isActive ? { background: meta.accent } : undefined}
              onClick={() => setActiveGame(id)}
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
        {activeGame === "rambla" && <RamblaRushGame {...sharedProps} />}
        {activeGame === "pacman" && <PacManGame {...sharedProps} />}
        {activeGame === "flappy" && <FlappyGame {...sharedProps} />}
        {activeGame === "snake" && <SnakeGame {...sharedProps} />}
        {activeGame === "bricks" && <BrickBreakerGame {...sharedProps} />}
      </div>
    </div>
  );
}
