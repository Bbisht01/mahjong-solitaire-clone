"use client";
import { createContext, memo, useContext, type CSSProperties } from "react";
import { TILE_SETS, type TileSet } from "@/lib/faces";

export const TileSetContext = createContext<TileSet>("classic");

export const FaceArt = memo(function FaceArt({ face, set }: { face: number; set?: TileSet }) {
  const current = useContext(TileSetContext);
  return (
    <svg viewBox="0 0 60 80" aria-hidden="true">
      {TILE_SETS[set ?? current].faces[face].art}
    </svg>
  );
});

interface Props {
  index: number;
  face: number;
  left: number;
  top: number;
  order: number;
  blocked: boolean;
  down: boolean;
  hinted: boolean;
  wall: boolean;
}

/** Taps are handled by the board, so a tile only draws itself again when something about it changes. */
export const Tile = memo(function Tile({
  index,
  face,
  left,
  top,
  order,
  blocked,
  down,
  hinted,
  wall,
}: Props) {
  const style: CSSProperties = { left, top, zIndex: order },
    set = useContext(TileSetContext);
  const className = ["tile", blocked && "blocked", down && "down", hinted && "hint", wall && "wall"]
    .filter(Boolean)
    .join(" ");
  return (
    <button
      type="button"
      className={className}
      style={style}
      data-tile={index}
      aria-label={down ? "Face-down tile" : TILE_SETS[set].faces[face].name}
      aria-disabled={blocked}
    >
      {!down && <FaceArt face={face} />}
    </button>
  );
});
