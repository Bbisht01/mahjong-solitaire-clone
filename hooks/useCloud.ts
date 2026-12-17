"use client";
import { useEffect, useRef, useState } from "react";
import { cloud, cloudReady, type Provider, type User } from "@/lib/cloud";
import { merge, type Progress } from "@/lib/progress";

export type CloudStatus = "idle" | "saving" | "saved" | "error";

/** Keeps progress in step with the player's account, if sign-in is switched on and they use it. */
export function useCloud(progress: Progress | null, update: (change: (p: Progress) => Progress) => void) {
  const [user, setUser] = useState<User | null>(null);
  const [syncedId, setSyncedId] = useState<string | null>(null);
  const [status, setStatus] = useState<CloudStatus>("idle");
  const loaded = progress !== null,
    id = user?.id ?? null;
  const player = useRef(user);
  useEffect(() => {
    player.current = user;
  }, [user]);

  useEffect(() => (cloudReady ? cloud.watch(setUser) : undefined), []);
  // Just signed in: join what is here with what is in the account.
  useEffect(() => {
    if (!id || !loaded) return;
    let cancelled = false;
    cloud.load(player.current!).then(
      (remote) => {
        if (cancelled) return;
        if (remote) update((p) => merge(p, remote));
        setSyncedId(id);
      },
      () => {
        if (!cancelled) setStatus("error");
      },
    );
    return () => {
      cancelled = true;
    };
  }, [id, loaded, update]);
  useEffect(() => {
    if (!id || syncedId !== id || !progress) return;
    const timer = setTimeout(() => {
      setStatus("saving");
      cloud.save(player.current!, progress).then(
        () => setStatus("saved"),
        () => setStatus("error"),
      );
    }, 2500);
    return () => clearTimeout(timer);
  }, [progress, id, syncedId]);

  const attempt = (work: Promise<void>) => {
    setStatus("idle");
    work.catch(() => setStatus("error"));
  };
  return {
    user,
    status,
    signIn: (p: Provider) => attempt(cloud.signIn(p)),
    signOut: () => attempt(cloud.signOut()),
    deleteAccount: () => attempt(cloud.deleteAccount()),
  };
}
export type Cloud = ReturnType<typeof useCloud>;
