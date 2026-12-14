"use client";
import { motion } from "framer-motion";
import styles from "./BigBanner.module.css";
import { EVENT } from "@/lib/event";

const TOKENS = ["•", "Switch up your NOODLES", "•", "Go Red", "•"];
const TOTAL = TOKENS.join("").length;

/** Vertical stretch for letter i — a lens-shaped envelope, tallest in the middle. */
const envelope = (i: number) => 0.62 + 0.92 * Math.pow(Math.sin((Math.PI * (i + 0.5)) / TOTAL), 0.85);

export function BigBanner() {
  let index = 0;
  return (
    <section className={`doodle-bg ${styles.section}`} aria-labelledby="banner-title">
      <h2 id="banner-title" className="sr-only">
        Switch up your NOODLES, Go Red
      </h2>
      <motion.div
        className={styles.row}
        aria-hidden
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-120px" }}
        transition={{ staggerChildren: 0.035 }}
      >
        {TOKENS.map((token, t) => (
          <span key={t} className={`${styles.token} ${token === "•" ? styles.bullet : ""}`}>
            {token.split("").map((ch) => {
              const i = index++;
              return (
                <motion.span
                  key={i}
                  className={styles.chWrap}
                  variants={{ hidden: { opacity: 0, y: 90 }, show: { opacity: 1, y: 0 } }}
                >
                  <span
                    className={styles.ch}
                    style={{ "--s": envelope(i).toFixed(3), "--d": `${(i * 90) % 1400}ms` } as React.CSSProperties}
                  >
                    {ch}
                  </span>
                </motion.span>
              );
            })}
          </span>
        ))}
      </motion.div>

      <motion.p
        className={`sub ${styles.meta}`}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3 }}
      >
        {EVENT.dateLabel}
        <br />
        {EVENT.venue} <span>|</span> {EVENT.time}
      </motion.p>
    </section>
  );
}
