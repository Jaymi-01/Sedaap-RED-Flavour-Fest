"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import styles from "./ScrollUI.module.css";

/** Scroll progress bar, floating "Register" pill and a back-to-top button with a progress ring. */
export function ScrollUI() {
  const { scrollY, scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const [past, setPast] = useState(false);
  const [formInView, setFormInView] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  useMotionValueEvent(scrollY, "change", (v) => setPast(v > 700));

  useEffect(() => {
    const form = document.getElementById("register");
    const footer = document.querySelector("footer");
    const mk = (set: (v: boolean) => void) =>
      new IntersectionObserver(([e]) => set(e.isIntersecting), { threshold: 0.1 });
    const a = mk(setFormInView);
    const b = mk(setFooterInView);
    if (form) a.observe(form);
    if (footer) b.observe(footer);
    return () => {
      a.disconnect();
      b.disconnect();
    };
  }, []);

  const showCta = past && !formInView && !footerInView;

  return (
    <>
      <motion.div className={styles.progress} style={{ scaleX: bar }} aria-hidden />

      <AnimatePresence>
        {showCta && (
          <motion.button
            type="button"
            className={`sub ${styles.cta}`}
            initial={{ y: 90, opacity: 0, x: "-50%" }}
            animate={{ y: 0, opacity: 1, x: "-50%" }}
            exit={{ y: 90, opacity: 0, x: "-50%" }}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
            whileHover={{ scale: 1.07, rotate: -1.5 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => document.getElementById("register")?.scrollIntoView({ behavior: "smooth", block: "center" })}
          >
            <span className={styles.pulse} aria-hidden /> Register now
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {past && (
          <motion.button
            type="button"
            aria-label="Back to top"
            className={styles.top}
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 90 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            whileHover={{ scale: 1.12, y: -4 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <svg viewBox="0 0 64 64" className={styles.ring} aria-hidden>
              <circle cx="32" cy="32" r="29" fill="none" stroke="rgba(185,4,4,0.18)" strokeWidth="4" />
              <motion.circle
                cx="32"
                cy="32"
                r="29"
                fill="none"
                stroke="#b90404"
                strokeWidth="4"
                strokeLinecap="round"
                style={{ pathLength: scrollYProgress, rotate: -90, transformOrigin: "50% 50%" }}
              />
            </svg>
            <svg viewBox="0 0 24 24" className={styles.chev} aria-hidden fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 15l7-7 7 7" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
