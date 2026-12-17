"use client";
import { useCallback, useEffect, useState } from "react";
import { loadProgress, refreshDay, saveProgress, type Progress, type Settings } from "@/lib/progress";
import { configureSound } from "@/lib/sound";

export function useProgress() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const update = useCallback((change: (p: Progress) => Progress) => setProgress((p) => p && change(p)), []);
  const set = useCallback(
    (settings: Partial<Settings>) => update((p) => ({ ...p, settings: { ...p.settings, ...settings } })),
    [update],
  );

  // Saved progress only exists in the browser, so it is read after the first render.
  useEffect(() => {
    setProgress(loadProgress());
    const midnight = setInterval(() => update(refreshDay), 20000);
    return () => clearInterval(midnight);
  }, [update]);
  useEffect(() => {
    if (progress) {
      saveProgress(progress);
      configureSound(progress.settings);
    }
  }, [progress]);
  return { progress, update, set };
}
