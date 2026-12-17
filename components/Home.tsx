"use client";
import { useEffect, useState } from "react";
import { config } from "@/lib/config";
import { dailyLevel, difficultyOf, type Mode } from "@/lib/game";
import { canClaim, PIECES, STREAK, TASKS, totalStars, type Progress } from "@/lib/progress";
import { WORLDS } from "@/lib/stage/worlds";
import type { DialogName } from "./App";
import { Icon, type IconName } from "./Icon";
import { FaceArt } from "./Tile";

/** Time left until the next daily board, as 5h 12m. */
function useCountdown() {
  const [text, setText] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date(),
        end = new Date(now);
      end.setHours(24, 0, 0, 0);
      const min = Math.ceil((end.getTime() - now.getTime()) / 60000);
      setText(`${Math.floor(min / 60)}h ${min % 60}m`);
    };
    tick();
    const timer = setInterval(tick, 10000);
    return () => clearInterval(timer);
  }, []);
  return text;
}

interface Props {
  progress: Progress;
  onPlay(level: number, mode: Mode): void;
  onOpen(dialog: DialogName): void;
}

export function Home({ progress: p, onPlay, onOpen }: Props) {
  const level = p.unlocked,
    difficulty = difficultyOf(level),
    countdown = useCountdown();
  const claims = TASKS.filter((t) => canClaim(p, t)).length,
    complete = p.pieces >= PIECES * WORLDS.length;
  const cards: { icon: IconName; title: string; text: string; badge?: number; onClick(): void }[] = [
    {
      icon: "calendar",
      title: "Daily board",
      text: p.today.daily ? `Done. Next in ${countdown}` : `${countdown} left`,
      onClick: () => onPlay(dailyLevel(p.today.day), "daily"),
    },
    {
      icon: "tasks",
      title: "Tasks",
      text: claims ? "Reward ready" : `${p.today.claimed.length} of ${TASKS.length} done`,
      badge: claims,
      onClick: () => onOpen("tasks"),
    },
    {
      icon: "puzzle",
      title: "Pictures",
      text: complete ? "All finished" : `${p.pieces % PIECES} of ${PIECES} pieces`,
      onClick: () => onOpen("pictures"),
    },
  ];
  return (
    <div className="app home">
      <header>
        <button type="button" className="player" onClick={() => onOpen("profile")}>
          <span className="avatar">
            <FaceArt face={p.avatar} set="pictures" />
          </span>
          <span>
            <b>{p.name}</b>
            <small>{totalStars(p)} stars</small>
          </span>
        </button>
        <button type="button" className="round" aria-label="Awards" onClick={() => onOpen("awards")}>
          <Icon name="award" />
        </button>
        <button type="button" className="round" aria-label="Theme" onClick={() => onOpen("theme")}>
          <Icon name="theme" />
        </button>
        <button type="button" className="round" aria-label="Settings" onClick={() => onOpen("settings")}>
          <Icon name="settings" />
        </button>
      </header>
      <main>
        <div className="fan" aria-hidden="true">
          {[34, 0, 37, 9, 35].map((face, i) => (
            <span
              key={i}
              className="tile"
              style={{
                rotate: `${(i - 2) * 13}deg`,
                translate: `${(i - 2) * 74}% ${Math.abs(i - 2) ** 1.7 * 9}%`,
                zIndex: i,
                animationDelay: `${i * 90}ms`,
              }}
            >
              <FaceArt face={face} />
            </span>
          ))}
        </div>
        <h1>{config.title}</h1>
        <div className="cards">
          {cards.map((c) => (
            <button key={c.title} type="button" onClick={c.onClick}>
              <Icon name={c.icon} />
              <b>{c.title}</b>
              <small>{c.text}</small>
              {c.badge ? <em>{c.badge}</em> : null}
            </button>
          ))}
        </div>
      </main>
      <div className="streak">
        <span>{STREAK} wins in a row open a gift</span>
        <span className="pips" role="img" aria-label={`${p.streak} of ${STREAK} wins`}>
          {Array.from({ length: STREAK }, (_, i) => (
            <i key={i} className={i < p.streak ? "on" : ""} />
          ))}
        </span>
        <Icon name="gift" />
      </div>
      <button
        type="button"
        className={`play ${difficulty.replace(" ", "-").toLowerCase()}`}
        onClick={() => onPlay(level, "level")}
      >
        <b>Level {level}</b>
        <small>
          {difficulty}
          {p.games.level?.level === level && p.games.level.history.length > 0 && ", continue your board"}
        </small>
      </button>
      <button type="button" className="allLevels" onClick={() => onOpen("levels")}>
        All levels
      </button>
    </div>
  );
}
