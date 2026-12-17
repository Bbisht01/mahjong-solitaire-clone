"use client";
import { useState } from "react";
import { config } from "@/lib/config";
import type { Settings } from "@/lib/progress";
import { canVibrate } from "@/lib/sound";
import type { DialogName } from "../App";
import { LinkRow, Row, Toggle } from "./Controls";
import { Modal } from "./Modal";

interface Props {
  settings: Settings;
  onSet(change: Partial<Settings>): void;
  onOpen(dialog: DialogName): void;
  onClose(): void;
}

function SoundToggles({ settings: s, onSet }: Pick<Props, "settings" | "onSet">) {
  return (
    <div className="pair">
      <Toggle icon="music" label="Music" on={s.music} onChange={(music) => onSet({ music })} />
      <Toggle icon="sound" label="Sound" on={s.sound} onChange={(sound) => onSet({ sound })} />
      <Toggle icon="voice" label="Voice" on={s.voice} onChange={(voice) => onSet({ voice })} />
      {canVibrate() && (
        <Toggle
          icon="vibration"
          label="Vibrate"
          on={s.vibration}
          onChange={(vibration) => onSet({ vibration })}
        />
      )}
    </div>
  );
}

/** Opened from the home page */
export function SettingsDialog({ settings, onSet, onOpen, onClose }: Props) {
  const [shared, setShared] = useState(false);
  async function share() {
    const url = location.href.split("#")[0];
    try {
      if (navigator.share) await navigator.share({ title: config.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setShared(true);
      }
    } catch {
      /* the player closed the share sheet */
    }
  }
  return (
    <Modal title="Settings" onClose={onClose}>
      <SoundToggles settings={settings} onSet={onSet} />
      <LinkRow icon="save" label="Save your progress" onClick={() => onOpen("save")} />
      <LinkRow icon="help" label="How to play" onClick={() => onOpen("help")} />
      <LinkRow icon="share" label={shared ? "Link copied" : "Share with friends"} onClick={share} />
      {config.feedbackEmail && (
        <a
          className="option link"
          href={`mailto:${config.feedbackEmail}?subject=${encodeURIComponent(config.title)}`}
        >
          <span>Feedback</span>
        </a>
      )}
      <LinkRow icon="about" label="About" onClick={() => onOpen("about")} />
      {config.links.length > 0 && (
        <Row>
          {config.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
              {l.name}
            </a>
          ))}
        </Row>
      )}
    </Modal>
  );
}

/** Opened from the menu during a game */
export function OptionsDialog({
  settings: s,
  onSet,
  onOpen,
  onClose,
  onRestart,
  onHome,
}: Props & { onRestart(): void; onHome(): void }) {
  return (
    <Modal title="Options" onClose={onClose}>
      <SoundToggles settings={s} onSet={onSet} />
      <Toggle
        icon="auto"
        label="Auto complete"
        note="Finishes the last tiles for you"
        on={s.autoComplete}
        onChange={(autoComplete) => onSet({ autoComplete })}
      />
      <Toggle
        icon="match"
        label="Auto match"
        note="One tap takes both tiles if both are free"
        on={s.autoMatch}
        onChange={(autoMatch) => onSet({ autoMatch })}
      />
      <Toggle
        icon="hidden"
        label="Face-down tiles"
        note="Hard levels hide some tiles until they are free"
        on={s.hiddenTiles}
        onChange={(hiddenTiles) => onSet({ hiddenTiles })}
      />
      <Toggle
        icon="weather"
        label="Moving background"
        note="Petals, rain, leaves and snow"
        on={s.weather}
        onChange={(weather) => onSet({ weather })}
      />
      <LinkRow icon="theme" label="Theme" onClick={() => onOpen("theme")} />
      <LinkRow icon="help" label="How to play" onClick={() => onOpen("help")} />
      <Row>
        <button type="button" className="quiet" onClick={onHome}>
          Home
        </button>
        <button type="button" className="main" onClick={onRestart}>
          Restart level
        </button>
      </Row>
    </Modal>
  );
}
