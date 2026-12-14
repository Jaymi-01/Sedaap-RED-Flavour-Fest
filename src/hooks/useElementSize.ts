"use client";
import { useEffect, useRef, useState } from "react";

/** Tracks an element's content size so SVG shapes can be generated at real pixel dimensions. */
export function useElementSize<T extends HTMLElement>(initial = { w: 560, h: 480 }) {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState(initial);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) {
        setSize((prev) =>
          Math.abs(prev.w - r.width) < 1 && Math.abs(prev.h - r.height) < 1
            ? prev
            : { w: Math.round(r.width), h: Math.round(r.height) },
        );
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return [ref, size] as const;
}
