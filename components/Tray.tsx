"use client";
import type { Ref } from "react";
import type { Flight } from "@/hooks/useGame";
import type { GameState } from "@/lib/game";
import { FaceArt } from "./Tile";

interface Props {
  ref: Ref<HTMLDivElement>;
  state: GameState;
  flights: Flight[];
}

/** The four slots where tiles wait for their match. */
export function Tray({ ref, state, flights }: Props) {
  const used = state.tray.filter((t) => t !== null).length;
  const faces = state.tray.map((t) => (t === null ? null : state.faces[t]));
  return (
    <div
      ref={ref}
      className={["tray", used === state.tray.length - 1 && "warn", state.phase === "lost" && "lost"]
        .filter(Boolean)
        .join(" ")}
      role="group"
      aria-label={`Tray, ${used} of ${state.tray.length} slots used`}
    >
      {/* A tile being matched stays in its slot until its partner lands. */}
      {faces.map((face, slot) => {
        const arriving = flights.filter((f) => f.slot === slot),
          matched = arriving.find((f) => f.clears),
          shown = matched ? matched.items[0].face : face;
        const flying = !matched && arriving.length > 0;
        return (
          <div key={slot} className="slot" data-slot={slot}>
            {shown !== null && (
              <span className="tile" style={flying ? { visibility: "hidden" } : undefined}>
                <FaceArt face={shown} />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
