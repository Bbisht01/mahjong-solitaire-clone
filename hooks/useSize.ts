"use client";
import { useLayoutEffect, useState, type RefObject } from "react";
import type { Size } from "@/lib/geometry";

export function useSize(ref: RefObject<HTMLElement | null>): Size | null {
  const [size, setSize] = useState<Size | null>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const read = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    const observer = new ResizeObserver(read);
    read();
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}
