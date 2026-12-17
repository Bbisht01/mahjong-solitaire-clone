import type { ReactNode } from "react";
import { Icon, type IconName } from "../Icon";

export function Toggle({
  icon,
  label,
  note,
  on,
  onChange,
}: {
  icon: IconName;
  label: string;
  note?: string;
  on: boolean;
  onChange(on: boolean): void;
}) {
  return (
    <button type="button" className="option" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <Icon name={icon} />
      <span>
        {label}
        {note && <small>{note}</small>}
      </span>
      <i className="switch" aria-hidden="true">
        {on ? "On" : "Off"}
      </i>
    </button>
  );
}
export function LinkRow({ icon, label, onClick }: { icon: IconName; label: string; onClick(): void }) {
  return (
    <button type="button" className="option link" onClick={onClick}>
      <Icon name={icon} />
      <span>{label}</span>
      <Icon name="next" />
    </button>
  );
}
export function Meter({ value, goal }: { value: number; goal: number }) {
  const v = Math.min(value, goal);
  return (
    <div className="meter">
      <i style={{ width: `${(100 * v) / goal}%` }} />
      <span>
        {v} / {goal}
      </span>
    </div>
  );
}
export function Stars({ count }: { count: number }) {
  return [1, 2, 3].map((i) => <span key={i} className={i > count ? "st off" : "st"} />);
}
export const Row = ({ children }: { children: ReactNode }) => <div className="row">{children}</div>;
