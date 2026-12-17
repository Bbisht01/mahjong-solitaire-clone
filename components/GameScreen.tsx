"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { Flight, Game } from "@/hooks/useGame";
import { difficultyOf, pairsLeft } from "@/lib/game";
import type { Progress } from "@/lib/progress";
import { say, sfx } from "@/lib/sound";
import { Board, type BoardHandle } from "./Board";
import { Boosts } from "./Boosts";
import { Flights } from "./Flights";
import { Icon } from "./Icon";
import type { StageEffects } from "./Stage";
import { Tray } from "./Tray";

interface Pop {
  id: number;
  x: number;
  y: number;
  points: number;
  combo: number;
}
const praise = (n: number) => (n >= 9 ? "Unstoppable!" : n >= 6 ? "Amazing!" : n >= 4 ? "Great!" : "Combo");
interface Props {
  game: Game;
  progress: Progress;
  world: number;
  active: boolean;
  stage: RefObject<StageEffects | null>;
  onHome(): void;
  onMenu(): void;
  onEarn(): void;
}

export function GameScreen({ game, progress, world, active, stage, onHome, onMenu, onEarn }: Props) {
  const { state, flights, landFlight } = game;
  const board = useRef<BoardHandle>(null),
    tray = useRef<HTMLDivElement>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const combo = pops.findLast((p) => p.combo > 1);

  const handleLand = useCallback(
    (flight: Flight, x: number, y: number, size: number) => {
      landFlight(flight.id);
      if (!flight.clears) return sfx.slot();
      stage.current?.burst(x, y, Math.max(size, 44), Math.min(flight.combo, 8));
      sfx.match(flight.combo);
      if (flight.combo > 4) board.current?.shake();
      if ([4, 6, 9].includes(flight.combo)) say(praise(flight.combo));
      setPops((p) => [...p, { id: flight.id, x, y, points: flight.points, combo: flight.combo }]);
      setTimeout(() => setPops((p) => p.filter((q) => q.id !== flight.id)), 950);
    },
    [landFlight, stage],
  );

  const { undo, hint, shuffle, magnet } = game;
  useEffect(() => {
    if (!active) return;
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const shortcuts: Record<string, () => void> = { u: undo, h: hint, s: shuffle, m: magnet };
      shortcuts[e.key.toLowerCase()]?.();
    }
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  if (!state) return null;
  const left = pairsLeft(state),
    difficulty = difficultyOf(state.level, state.mode);
  return (
    <div className="app">
      <header>
        <button type="button" className="round" aria-label="Home" onClick={onHome}>
          <Icon name="back" />
        </button>
        <div className="title">
          <h1>{state.mode === "daily" ? "Daily board" : `Level ${state.level}`}</h1>
          <p>
            {difficulty !== "Normal" && `${difficulty}. `}
            {state.score.toLocaleString("en")} points, {left} {left === 1 ? "pair" : "pairs"} left
          </p>
        </div>
        <button type="button" className="round" aria-label="Options" onClick={onMenu}>
          <Icon name="menu" />
        </button>
      </header>
      <Tray ref={tray} state={state} flights={flights} />
      <Board
        ref={board}
        state={state}
        refusal={game.refusal}
        world={world}
        hiddenTiles={progress.settings.hiddenTiles}
        onTap={game.tap}
        onGathered={game.scatter}
        onSettled={game.settle}
      />
      <p className="message" role="status">
        {state.message}
      </p>
      <Boosts game={game} counts={progress.boosts} onEarn={onEarn} />
      <Flights flights={flights} board={board} tray={tray} onLand={handleLand} />
      {pops.map((p) => (
        <div key={p.id} className="points" style={{ left: p.x, top: p.y }}>
          +{p.points}
        </div>
      ))}
      {combo && (
        <div key={`combo-${combo.id}`} className="combo" aria-hidden="true">
          {praise(combo.combo)} ×{combo.combo}
        </div>
      )}
    </div>
  );
}
