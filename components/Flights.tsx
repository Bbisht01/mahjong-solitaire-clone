"use client";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import type { Flight } from "@/hooks/useGame";
import { animate } from "@/lib/animate";
import type { BoardHandle } from "./Board";
import { FaceArt } from "./Tile";

interface Props {
  flights: Flight[];
  board: RefObject<BoardHandle | null>;
  tray: RefObject<HTMLDivElement | null>;
  onLand(flight: Flight, x: number, y: number, size: number): void;
}

export function Flights({ flights, ...rest }: Props) {
  return flights.map((f) => <FlightView key={f.id} flight={f} {...rest} />);
}

/** One tile on its way to the tray, or two that lift off, swing apart and crash together. */
function FlightView({ flight, board, tray, onLand }: Omit<Props, "flights"> & { flight: Flight }) {
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const land = useRef(onLand);
  useEffect(() => {
    land.current = onLand;
  });

  useLayoutEffect(() => {
    let cancelled = false;
    const els = [...refs.current],
      from = flight.items.map((i) => board.current?.rectOf(i.spot) ?? new DOMRect());
    const slot =
      flight.slot === null
        ? null
        : tray.current?.querySelector(`[data-slot="${flight.slot}"]`)?.getBoundingClientRect();
    const center = (r: DOMRect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 }),
      { width: w, height: h } = from[0];
    const to = slot
      ? center(slot)
      : { x: (center(from[0]).x + center(from[1]).x) / 2, y: (center(from[0]).y + center(from[1]).y) / 2 };
    const moves = els.map((el, i) => {
      if (!el) return;
      const at = center(from[i]),
        dx = to.x - at.x,
        dy = to.y - at.y,
        side = i ? 1 : -1;
      el.style.cssText = `left:${from[i].x}px;top:${from[i].y}px;--w:${w}px;--h:${h}px;--d:${w * 0.11}px`;
      const size = slot ? (slot.width * 0.86) / w : 1;
      return slot
        ? animate(
            el,
            [
              { transform: "none" },
              { transform: `translate(${dx * 0.1}px,${dy * 0.1 - 10}px) scale(1.12)`, offset: 0.25 },
              { transform: `translate(${dx}px,${dy}px) scale(${size})` },
            ],
            { duration: 300, easing: "cubic-bezier(.4,.1,.3,1)", fill: "both" },
          )
        : animate(
            el,
            [
              { transform: "none" },
              {
                transform: `translate(${dx + side * w * 1.25}px,${dy}px) scale(1.18) rotate(${side * 9}deg)`,
                offset: 0.62,
                easing: "cubic-bezier(.6,0,1,.5)",
              },
              { transform: `translate(${dx + side * w * 0.46}px,${dy}px) scale(1.12)` },
            ],
            { duration: 430, easing: "cubic-bezier(.2,.8,.3,1)", fill: "both" },
          );
    });
    void Promise.all(moves).then(() => {
      if (!cancelled) land.current(flight, to.x, to.y, slot?.width ?? w);
    });
    return () => {
      cancelled = true;
      els.forEach((el) => el?.getAnimations().forEach((a) => a.cancel()));
    };
  }, [flight, board, tray]);

  return flight.items.map((item, i) => (
    <span
      key={i}
      ref={(el) => {
        refs.current[i] = el;
      }}
      className="tile fly"
    >
      <FaceArt face={item.face} />
    </span>
  ));
}
