"use client";
import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import styles from "./Marquee.module.css";
import { MARQUEE_WORDS } from "@/lib/event";

const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

interface MarqueeProps {
  /** -1 drifts left, 1 drifts right */
  direction?: -1 | 1;
  /** Base speed in "% of one phrase" per second */
  speed?: number;
  className?: string;
}

function Phrase() {
  return (
    <span className={styles.phrase} aria-hidden>
      {MARQUEE_WORDS.map((w) => (
        <span className={styles.item} key={w}>
          <span>{w}</span>
          <i className={styles.ring} />
        </span>
      ))}
    </span>
  );
}

/**
 * Infinite ticker that speeds up with scroll velocity and reverses when the
 * visitor scrolls the other way.
 */
export function Marquee({ direction = -1, speed = 4, className = "" }: MarqueeProps) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const boost = useTransform(smooth, [0, 1000], [0, 5], { clamp: false });
  const dir = useRef<number>(direction);

  useAnimationFrame((_, delta) => {
    const b = boost.get();
    if (b < -0.05) dir.current = -direction;
    else if (b > 0.05) dir.current = direction;
    let move = dir.current * speed * (delta / 1000);
    move += dir.current * Math.abs(move) * Math.abs(b);
    baseX.set(baseX.get() + move);
  });

  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);

  return (
    <div className={`${styles.ribbon} ${className}`} role="presentation">
      <span className="sr-only">Switch up your NOODLES, Go Red</span>
      <motion.div className={styles.track} style={{ x }}>
        <Phrase />
        <Phrase />
        <Phrase />
        <Phrase />
      </motion.div>
    </div>
  );
}
