"use client";
import { useState } from "react";
import { TILE_SETS, type TileSet } from "@/lib/faces";
import type { Settings } from "@/lib/progress";
import { WORLDS } from "@/lib/stage/worlds";
import { FaceArt } from "../Tile";
import { WorldPicture } from "../WorldPicture";
import { Modal } from "./Modal";

const SAMPLES = [0, 9, 20, 31, 35];
interface Props {
  settings: Settings;
  onSet(change: Partial<Settings>): void;
  onClose(): void;
}

export function ThemeDialog({ settings, onSet, onClose }: Props) {
  const [tab, setTab] = useState<"tiles" | "background">("tiles");
  return (
    <Modal title="Theme" onClose={onClose}>
      <div className="tabs" role="tablist">
        {(["tiles", "background"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t === "tiles" ? "Tiles" : "Background"}
          </button>
        ))}
      </div>
      {tab === "tiles" ? (
        <div className="choices" role="tabpanel">
          {(Object.keys(TILE_SETS) as TileSet[]).map((id) => (
            <button
              key={id}
              type="button"
              className="choice"
              aria-pressed={settings.tiles === id}
              onClick={() => onSet({ tiles: id })}
            >
              <b>{TILE_SETS[id].name}</b>
              <span className="samples">
                {SAMPLES.map((f) => (
                  <span key={f} className="tile">
                    <FaceArt face={f} set={id} />
                  </span>
                ))}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="choices two" role="tabpanel">
          <button
            type="button"
            className="choice wide"
            aria-pressed={settings.background === null}
            onClick={() => onSet({ background: null })}
          >
            <b>A new world each level</b>
          </button>
          {WORLDS.map((w, i) => (
            <button
              key={w.name}
              type="button"
              className="choice"
              aria-pressed={settings.background === i}
              onClick={() => onSet({ background: i })}
            >
              <WorldPicture world={i} />
              <b>{w.name}</b>
            </button>
          ))}
        </div>
      )}
      <button type="button" className="main full" onClick={onClose}>
        Done
      </button>
    </Modal>
  );
}
