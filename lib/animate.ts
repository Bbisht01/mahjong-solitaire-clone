export const prefersCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs a Web Animation and resolves when it ends. Resolves at once if the player prefers reduced motion. */
export function animate(
  el: Element,
  frames: Keyframe[],
  options: KeyframeAnimationOptions,
): Promise<unknown> {
  if (prefersCalm()) return Promise.resolve();
  return el.animate(frames, { fill: "backwards", ...options }).finished.catch(() => undefined);
}
