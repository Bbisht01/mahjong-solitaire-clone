"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useCloud } from "@/hooks/useCloud";
import { useGame } from "@/hooks/useGame";
import { useProgress } from "@/hooks/useProgress";
import { prefersCalm } from "@/lib/animate";
import type { Mode } from "@/lib/game";
import { playMusic, say, sfx } from "@/lib/sound";
import { WORLDS } from "@/lib/stage/worlds";
import { AboutDialog, HelpDialog, LevelsDialog, ProfileDialog } from "./dialogs/Info";
import { LostDialog, WonDialog } from "./dialogs/Outcome";
import { AwardsDialog, PicturesDialog, TasksDialog } from "./dialogs/Rewards";
import { SaveDialog } from "./dialogs/Save";
import { OptionsDialog, SettingsDialog } from "./dialogs/Settings";
import { ThemeDialog } from "./dialogs/Theme";
import { GameScreen } from "./GameScreen";
import { Home } from "./Home";
import { Stage, type StageEffects } from "./Stage";
import { TileSetContext } from "./Tile";

export type DialogName =
  | "settings"
  | "options"
  | "theme"
  | "help"
  | "about"
  | "levels"
  | "tasks"
  | "awards"
  | "pictures"
  | "profile"
  | "save"
  | "won"
  | "lost";

export default function App() {
  const { progress, update, set } = useProgress();
  const cloud = useCloud(progress, update);
  const [screen, setScreen] = useState<"home" | "game">("home");
  // The last one is on show. Closing it goes back to the one before.
  const [dialogs, setDialogs] = useState<DialogName[]>([]);
  const dialog = dialogs.at(-1),
    active = screen === "game" && !dialog;
  const game = useGame(progress, update, active);
  const { state, phase, round, result } = game;
  const stage = useRef<StageEffects>(null);

  const open = (name: DialogName) => setDialogs((d) => [...d, name]);
  const close = () => setDialogs((d) => d.slice(0, -1));
  function play(level: number, mode: Mode, fresh = false) {
    setDialogs([]);
    setScreen("game");
    game.start(level, mode, fresh);
  }
  function goHome() {
    setDialogs([]);
    setScreen("home");
  }
  const giveUp = () => update((p) => ({ ...p, streak: 0 }));

  // Let the last tiles land before showing how it went.
  useEffect(() => {
    if (phase !== "won" && phase !== "lost") return;
    const calm = prefersCalm(),
      won = phase === "won";
    const party = setTimeout(
      () => {
        if (won) {
          sfx.win();
          say("Level cleared!");
          stage.current?.celebrate(sfx.boom);
        } else sfx.lose();
      },
      won ? 500 : 350,
    );
    const show = setTimeout(() => setDialogs([phase]), calm ? 500 : won ? 2300 : 1100);
    return () => {
      clearTimeout(party);
      clearTimeout(show);
    };
  }, [phase, round]);

  const music = progress?.settings.music ?? false;
  useEffect(() => (music ? playMusic() : undefined), [music]);

  const level = screen === "game" && state ? state.level : (progress?.unlocked ?? 1);
  const world = progress ? (progress.settings.background ?? (level - 1) % WORLDS.length) : null;
  const theme =
    world === null
      ? undefined
      : ({ "--back": WORLDS[world].back, "--accent": WORLDS[world].accent } as CSSProperties);

  return (
    <TileSetContext value={progress?.settings.tiles ?? "classic"}>
      <div style={theme}>
        <Stage ref={stage} world={world} weather={progress?.settings.weather ?? true} />
        {progress && world !== null && (
          <>
            {screen === "home" ? (
              <Home progress={progress} onPlay={play} onOpen={open} />
            ) : (
              <GameScreen
                game={game}
                progress={progress}
                world={world}
                active={active}
                stage={stage}
                onHome={goHome}
                onMenu={() => open("options")}
                onEarn={() => open("tasks")}
              />
            )}
            {dialog === "settings" && (
              <SettingsDialog settings={progress.settings} onSet={set} onOpen={open} onClose={close} />
            )}
            {dialog === "options" && state && (
              <OptionsDialog
                settings={progress.settings}
                onSet={set}
                onOpen={open}
                onClose={close}
                onHome={goHome}
                onRestart={() => play(state.level, state.mode, true)}
              />
            )}
            {dialog === "theme" && <ThemeDialog settings={progress.settings} onSet={set} onClose={close} />}
            {dialog === "help" && <HelpDialog onClose={close} />}
            {dialog === "about" && <AboutDialog onClose={close} />}
            {dialog === "levels" && (
              <LevelsDialog progress={progress} onPick={(l) => play(l, "level")} onClose={close} />
            )}
            {dialog === "tasks" && <TasksDialog progress={progress} update={update} onClose={close} />}
            {dialog === "awards" && <AwardsDialog progress={progress} onClose={close} />}
            {dialog === "pictures" && <PicturesDialog progress={progress} onClose={close} />}
            {dialog === "profile" && <ProfileDialog progress={progress} update={update} onClose={close} />}
            {dialog === "save" && (
              <SaveDialog
                progress={progress}
                cloud={cloud}
                onRestore={(p) => update(() => p)}
                onClose={close}
              />
            )}
            {dialog === "won" && result && (
              <WonDialog
                result={result}
                progress={progress}
                onHome={goHome}
                onAgain={() => play(result.level, "level", true)}
                onNext={() => play(result.level + 1, "level")}
              />
            )}
            {dialog === "lost" && state && (
              <LostDialog
                undos={progress.boosts.undo}
                onUndo={() => {
                  setDialogs([]);
                  game.undo();
                }}
                onRetry={() => {
                  giveUp();
                  play(state.level, state.mode, true);
                }}
                onHome={() => {
                  giveUp();
                  goHome();
                }}
              />
            )}
          </>
        )}
      </div>
    </TileSetContext>
  );
}
