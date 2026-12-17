import { AWARDS, canClaim, claim, PIECES, TASKS, type Boosts, type Progress } from "@/lib/progress";
import { WORLDS } from "@/lib/stage/worlds";
import { Icon, type IconName } from "../Icon";
import { WorldPicture } from "../WorldPicture";
import { Meter } from "./Controls";
import { Modal } from "./Modal";

const NAMES: Record<keyof Boosts, [one: string, many: string]> = {
  shuffle: ["shuffle", "shuffles"],
  magnet: ["magnet", "magnets"],
  hint: ["hint", "hints"],
  undo: ["undo", "undos"],
};
export const describe = (b: Partial<Boosts>) =>
  Object.entries(b)
    .map(([k, n]) => `${n} ${NAMES[k as keyof Boosts][n === 1 ? 0 : 1]}`)
    .join(" and ");

export function TasksDialog({
  progress,
  update,
  onClose,
}: {
  progress: Progress;
  update(change: (p: Progress) => Progress): void;
  onClose(): void;
}) {
  return (
    <Modal title="Today's tasks" onClose={onClose}>
      <p className="lead">Earn more boosts. New tasks arrive at midnight.</p>
      {TASKS.map((t) => {
        const claimed = progress.today.claimed.includes(t.id);
        return (
          <div key={t.id} className="item">
            <Icon name={Object.keys(t.reward)[0] as IconName} />
            <div>
              <b>{t.text}</b>
              <small>Reward: {describe(t.reward)}</small>
              <Meter value={t.done(progress)} goal={t.goal} />
            </div>
            <button
              type="button"
              className="main small"
              disabled={!canClaim(progress, t)}
              onClick={() => update((p) => claim(p, t))}
            >
              {claimed ? "Done" : "Claim"}
            </button>
          </div>
        );
      })}
    </Modal>
  );
}

export function AwardsDialog({ progress, onClose }: { progress: Progress; onClose(): void }) {
  return (
    <Modal title="Awards" onClose={onClose}>
      {AWARDS.map((a) => {
        const value = a.done(progress);
        return (
          <div key={a.name} className={value >= a.goal ? "item won" : "item"}>
            <Icon name="award" />
            <div>
              <b>{a.name}</b>
              <small>{a.text}</small>
              <Meter value={value} goal={a.goal} />
            </div>
          </div>
        );
      })}
    </Modal>
  );
}

export function PicturesDialog({ progress, onClose }: { progress: Progress; onClose(): void }) {
  return (
    <Modal title="Pictures" onClose={onClose}>
      <p className="lead">Every win uncovers one piece. A finished picture gives 2 shuffles and 2 magnets.</p>
      <div className="gallery">
        {WORLDS.map((w, i) => {
          const found = Math.max(0, Math.min(PIECES, progress.pieces - i * PIECES));
          return (
            <figure key={w.name}>
              <div className="puzzle">
                <WorldPicture world={i} width={420} height={420} />
                {Array.from({ length: PIECES }, (_, k) => (
                  <i key={k} className={(k * 4 + i) % PIECES < found ? "open" : ""} />
                ))}
              </div>
              <figcaption>
                {found ? w.name : "Not started"}
                <small>
                  {found} of {PIECES}
                </small>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </Modal>
  );
}
