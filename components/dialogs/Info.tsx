import type { CSSProperties } from "react";
import { config } from "@/lib/config";
import { difficultyOf } from "@/lib/game";
import { LAYOUTS } from "@/lib/layouts";
import { totalStars, type Progress } from "@/lib/progress";
import { worldFor } from "@/lib/stage/worlds";
import { FaceArt } from "../Tile";
import { Stars } from "./Controls";
import { Modal } from "./Modal";

export function HelpDialog({ onClose }: { onClose(): void }) {
  return (
    <Modal title="How to play" onClose={onClose}>
      <div className="demo" aria-hidden="true">
        {[34, 4, 34].map((face, i) => (
          <span
            key={i}
            className={i === 1 ? "tile blocked" : "tile"}
            style={{ left: i * 49 + 30, top: 4, zIndex: i }}
          >
            <FaceArt face={face} />
          </span>
        ))}
      </div>
      <ul>
        <li>Tap a free tile to move it to the tray. Two matching tiles in the tray clear each other.</li>
        <li>
          A tile is free when nothing lies on it and its left or right side is open. Blocked tiles look
          darker.
        </li>
        <li>
          The tray has four slots. If four tiles wait with no match, the level is over and you try again.
        </li>
        <li>The magnet pulls out a matching pair, even from under other tiles. It helps your tray first.</li>
        <li>Finish without a hint, shuffle or magnet for three stars. Undo does not cost stars.</li>
        <li>Every board can be cleared.</li>
      </ul>
      <button type="button" className="main full" onClick={onClose}>
        Got it
      </button>
    </Modal>
  );
}

export function AboutDialog({ onClose }: { onClose(): void }) {
  return (
    <Modal title="About" onClose={onClose}>
      <p className="lead">
        {config.title} is a free, open-source game with no ads. Your progress stays in your browser unless you
        choose to sign in.
      </p>
      <p className="lead">
        Based on Mahjong Solitaire by Bocaletto Luca and released under the GPLv3 license. Music, scenery and
        tiles are made in code.
      </p>
    </Modal>
  );
}

export function LevelsDialog({
  progress,
  onPick,
  onClose,
}: {
  progress: Progress;
  onPick(level: number): void;
  onClose(): void;
}) {
  return (
    <Modal title="Levels" onClose={onClose}>
      <div className="levelGrid">
        {Array.from({ length: Math.max(LAYOUTS.length, progress.unlocked + 3) }, (_, i) => {
          const level = i + 1,
            stars = progress.stars[level] ?? 0,
            locked = level > progress.unlocked,
            difficulty = difficultyOf(level);
          return (
            <button
              key={level}
              type="button"
              disabled={locked}
              aria-current={level === progress.unlocked || undefined}
              aria-label={`Level ${level}, ${difficulty}, ${locked ? "locked" : `${stars} stars`}`}
              style={{ "--c": worldFor(level).back } as CSSProperties}
              onClick={() => onPick(level)}
            >
              {level}
              <small>{locked ? "Locked" : stars ? <Stars count={stars} /> : "Play"}</small>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

const AVATARS = [23, 24, 25, 26, 27, 28, 29, 30, 31, 32];
export function ProfileDialog({
  progress: p,
  update,
  onClose,
}: {
  progress: Progress;
  update(change: (p: Progress) => Progress): void;
  onClose(): void;
}) {
  const stats = [
    ["Boards cleared", p.wins],
    ["Pairs matched", p.pairs],
    ["Longest combo", p.topCombo],
    ["Stars", totalStars(p)],
  ] as const;
  return (
    <Modal title="Your profile" onClose={onClose}>
      <label className="field">
        Name
        <input
          value={p.name}
          maxLength={16}
          onChange={(e) => update((q) => ({ ...q, name: e.target.value }))}
        />
      </label>
      <div className="avatars" role="group" aria-label="Picture">
        {AVATARS.map((a) => (
          <button
            key={a}
            type="button"
            className="avatar"
            aria-pressed={p.avatar === a}
            aria-label={`Picture ${a - 22}`}
            onClick={() => update((q) => ({ ...q, avatar: a }))}
          >
            <FaceArt face={a} set="pictures" />
          </button>
        ))}
      </div>
      <dl className="stats">
        {stats.map(([name, n]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{n.toLocaleString("en")}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
