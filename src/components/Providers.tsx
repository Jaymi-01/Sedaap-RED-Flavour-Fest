"use client";
import { MotionConfig } from "framer-motion";

/** Honour the visitor's "reduce motion" OS setting across every animation. */
export function Providers({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
