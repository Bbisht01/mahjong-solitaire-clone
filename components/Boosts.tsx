import type { Game } from "@/hooks/useGame";
import type { Boosts as Counts } from "@/lib/progress";
import { Icon, type IconName } from "./Icon";

interface Props {
  game: Game;
  counts: Counts;
  /** Called when a boost has run out */ onEarn(): void;
}

export function Boosts({ game, counts, onEarn }: Props) {
  const playing = game.phase === "playing";
  const tools: { name: keyof Counts & IconName; label: string; use(): void; off?: boolean }[] = [
    { name: "shuffle", label: "Shuffle", use: game.shuffle },
    { name: "magnet", label: "Magnet", use: game.magnet },
    { name: "hint", label: "Hint", use: game.hint },
    { name: "undo", label: "Undo", use: game.undo, off: !game.state?.history.length },
  ];
  return (
    <footer className="boosts">
      {tools.map(({ name, label, use, off }) => (
        <button
          key={name}
          type="button"
          className="boost"
          disabled={!playing || (off && counts[name] > 0)}
          onClick={counts[name] > 0 ? use : onEarn}
          aria-label={counts[name] > 0 ? `${label}, ${counts[name]} left` : `${label}, none left. Earn more`}
        >
          <Icon name={name} />
          {label}
          <em>{counts[name] || "+"}</em>
        </button>
      ))}
    </footer>
  );
}
