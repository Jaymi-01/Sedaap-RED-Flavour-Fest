"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import styles from "./Nav.module.css";
import { NAV_LINKS } from "@/lib/event";

/**
 * Floating navigation pill.
 * - Highlights the section currently on screen (animated pill follows you down the page)
 * - Slides away when scrolling down, returns when scrolling up
 * - Collapses into a menu button on small screens
 */
export function Nav() {
  const { scrollY } = useScroll();
  const [active, setActive] = useState<string>(NAV_LINKS[0].id);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const prev = useRef(0);

  const updateActive = useCallback(() => {
    const line = window.innerHeight * 0.35;
    let current: string = NAV_LINKS[0].id;
    for (const { id } of NAV_LINKS) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= line) current = id;
    }
    // Footer can be too short to ever reach the trigger line, so pin it at the very bottom.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6) {
      current = NAV_LINKS[NAV_LINKS.length - 1].id;
    }
    setActive(current);
  }, []);

  useEffect(() => {
    updateActive();
    window.addEventListener("resize", updateActive);
    return () => window.removeEventListener("resize", updateActive);
  }, [updateActive]);

  useMotionValueEvent(scrollY, "change", (v) => {
    const diff = v - prev.current;
    if (v < 120) setHidden(false);
    else if (diff > 4) setHidden(true);
    else if (diff < -4) setHidden(false);
    prev.current = v;
    updateActive();
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Leaving the mobile breakpoint should never leave a stale open menu.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <motion.header
      className={styles.nav}
      initial={{ y: -120, opacity: 0 }}
      animate={{ y: hidden && !open ? -130 : 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 26, delay: hidden ? 0 : 0.05 }}
      onFocusCapture={() => setHidden(false)}
    >
      <nav aria-label="Primary" className={styles.bar}>
        <a href="#home" className={styles.brand} aria-label="Sedaap Supreme RED Flavour Fest — back to top">
          <motion.span whileHover={{ rotate: -10, scale: 1.1 }} whileTap={{ scale: 0.92 }} className={styles.logo}>
            <Image src="/img/logo.webp" alt="" width={56} height={56} sizes="56px" />
          </motion.span>
        </a>

        <ul className={styles.links}>
          {NAV_LINKS.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} className={`sub ${styles.link}`} aria-current={active === l.id ? "location" : undefined}>
                {active === l.id && (
                  <motion.span
                    layoutId="nav-active"
                    className={styles.pill}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className={styles.label}>{l.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.right}>
          <motion.a
            href="#register"
            className={`sub ${styles.cta}`}
            whileHover={{ scale: 1.06, rotate: -1.5 }}
            whileTap={{ scale: 0.94 }}
          >
            Register
          </motion.a>
          <button
            type="button"
            className={styles.burger}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden>
              <motion.path animate={open ? { d: "M6 6 L18 18" } : { d: "M4 7 L20 7" }} />
              <motion.path animate={open ? { opacity: 0 } : { opacity: 1 }} d="M4 12 L20 12" />
              <motion.path animate={open ? { d: "M6 18 L18 6" } : { d: "M4 17 L20 17" }} />
            </svg>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            id="mobile-menu"
            className={styles.panel}
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
          >
            {NAV_LINKS.map((l, i) => (
              <motion.li
                key={l.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * i + 0.05 }}
              >
                <a
                  href={`#${l.id}`}
                  className={`sub ${styles.panelLink} ${active === l.id ? styles.panelActive : ""}`}
                  aria-current={active === l.id ? "location" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </a>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
