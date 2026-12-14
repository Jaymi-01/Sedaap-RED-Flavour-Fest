"use client";
import { useMemo } from "react";
import { motion } from "framer-motion";

const COLORS = ["#ff0000", "#ffda00", "#ffffff", "#1a1a1a", "#ff7a00"];

/** One-shot confetti burst from the centre of its (relatively positioned) parent. */
export function Confetti({ count = 46 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const dist = 120 + Math.random() * 220;
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 60,
          rot: (Math.random() - 0.5) * 900,
          w: 6 + Math.random() * 8,
          h: 10 + Math.random() * 12,
          color: COLORS[i % COLORS.length],
          delay: Math.random() * 0.12,
          round: i % 4 === 0,
        };
      }),
    [count],
  );

  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible", zIndex: 5 }}>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 260], opacity: [1, 1, 0], scale: 1, rotate: p.rot }}
          transition={{ duration: 1.6, delay: p.delay, ease: "easeOut", times: [0, 0.45, 1] }}
          style={{
            position: "absolute",
            left: "50%",
            top: "46%",
            width: p.w,
            height: p.round ? p.w : p.h,
            borderRadius: p.round ? "50%" : 2,
            background: p.color,
            boxShadow: p.color === "#1a1a1a" ? "0 0 0 1px #fff" : undefined,
          }}
        />
      ))}
    </div>
  );
}
