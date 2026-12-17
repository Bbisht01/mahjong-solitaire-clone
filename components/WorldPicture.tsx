"use client";
import { useEffect, useRef } from "react";
import { WORLDS } from "@/lib/stage/worlds";

/** A small painting of one of the worlds. */
export function WorldPicture({
  world,
  width = 480,
  height = 300,
}: {
  world: number;
  width?: number;
  height?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    c.clearRect(0, 0, width, height);
    WORLDS[world].draw(c, width, height);
  }, [world, width, height]);
  return (
    <canvas
      ref={ref}
      className="picture"
      width={width}
      height={height}
      role="img"
      aria-label={WORLDS[world].name}
    />
  );
}
