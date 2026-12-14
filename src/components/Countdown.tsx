"use client";
import { AnimatePresence, motion } from "framer-motion";
import styles from "./Countdown.module.css";
import { useEventStatus } from "@/hooks/useEventStatus";

function Unit({ value, label }: { value: number | null; label: string }) {
  const text = value === null ? "--" : String(value).padStart(2, "0");
  return (
    <div className={styles.unit}>
      <div className={`display ${styles.num}`} aria-hidden>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            className={styles.digits}
            initial={{ y: "70%", opacity: 0, rotateX: -60 }}
            animate={{ y: "0%", opacity: 1, rotateX: 0 }}
            exit={{ y: "-70%", opacity: 0, rotateX: 60 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className={styles.label}>{label}</span>
    </div>
  );
}

export function Countdown() {
  const s = useEventStatus();

  if (s.phase === "live") {
    return (
      <p className={`sub ${styles.banner}`} role="status">
        <span className={styles.dot} aria-hidden /> It&rsquo;s happening now &mdash; come Go RED!
      </p>
    );
  }
  if (s.phase === "over") {
    return (
      <p className={`sub ${styles.banner}`} role="status">
        Thanks for going RED with us!
      </p>
    );
  }

  const ready = s.phase === "upcoming";
  const sr = ready
    ? `${s.days} days, ${s.hours} hours and ${s.minutes} minutes until the RED Flavour Fest`
    : "Countdown loading";

  return (
    <div className={styles.wrap}>
      <p className={styles.kicker}>Doors open in</p>
      <div className={styles.grid} role="timer" aria-label={sr}>
        <Unit value={ready ? s.days : null} label="Days" />
        <Unit value={ready ? s.hours : null} label="Hours" />
        <Unit value={ready ? s.minutes : null} label="Mins" />
        <Unit value={ready ? s.seconds : null} label="Secs" />
      </div>
    </div>
  );
}
