"use client";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { createStage, type StageHandle } from "@/lib/stage/stage";

export type StageEffects = Pick<StageHandle, "burst" | "celebrate">;

/** The painted world behind the board and the particles in front of it. */
export function Stage({
  world,
  weather,
  ref,
}: {
  world: number | null;
  weather: boolean;
  ref: Ref<StageEffects>;
}) {
  const scenes = useRef<HTMLDivElement>(null),
    ambient = useRef<HTMLCanvasElement>(null),
    fx = useRef<HTMLCanvasElement>(null);
  const stage = useRef<StageHandle | null>(null);

  useEffect(() => {
    stage.current = createStage(scenes.current!, ambient.current!, fx.current!);
    return () => {
      stage.current?.destroy();
      stage.current = null;
    };
  }, []);
  useEffect(() => stage.current?.setWeather(weather), [weather]);
  useEffect(() => {
    if (world !== null) stage.current?.setWorld(world);
  }, [world]);
  useImperativeHandle(
    ref,
    () => ({
      burst: (...a) => stage.current?.burst(...a),
      celebrate: (...a) => stage.current?.celebrate(...a),
    }),
    [],
  );

  return (
    <>
      <div ref={scenes} className="scenes" aria-hidden="true" />
      <canvas ref={ambient} className="ambient" aria-hidden="true" />
      <canvas ref={fx} className="fx" aria-hidden="true" />
    </>
  );
}
