"use client";
import { motion } from "framer-motion";
import styles from "./DateBlock.module.css";
import { Marquee } from "./Marquee";
import { Countdown } from "./Countdown";
import { EVENT } from "@/lib/event";

function downloadCalendar() {
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sedaap Supreme//RED Flavour Fest//EN",
    "BEGIN:VEVENT",
    "UID:red-flavour-fest-2026@sedaapsupremenoodles.org",
    `DTSTAMP:${stamp}`,
    "DTSTART;VALUE=DATE:20261217",
    "DTEND;VALUE=DATE:20261219",
    `SUMMARY:${EVENT.name}`,
    `LOCATION:${EVENT.venue}`,
    `DESCRIPTION:${EVENT.tagline} Starts at ${EVENT.time} on both days.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "sedaap-red-flavour-fest.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const rise = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0 },
};

export function DateBlock() {
  return (
    <section id="when" className={styles.section} aria-labelledby="when-title">
      <Marquee direction={-1} speed={4} className={styles.top} />

      <div className={`doodle-bg ${styles.body}`}>
        <div className={styles.content}>
          <motion.h2
            id="when-title"
            className={`sub ${styles.heading}`}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            transition={{ staggerChildren: 0.18 }}
          >
            <motion.span variants={rise} className={styles.dateLine}>
              {EVENT.dateLabel}
            </motion.span>
            <motion.span variants={rise} className={styles.venueLine}>
              {EVENT.venue} <span className={styles.bar}>|</span> {EVENT.time}
              <svg className={styles.scribble} viewBox="0 0 800 30" preserveAspectRatio="none" aria-hidden>
                <motion.path
                  d="M6 18 C 90 6, 210 24, 330 13 S 560 22, 794 9"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: 0.6, ease: "easeOut" }}
                />
                <motion.path
                  d="M60 25 C 200 14, 380 28, 560 18 S 700 22, 760 16"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.95, ease: "easeOut" }}
                />
              </svg>
            </motion.span>
          </motion.h2>

          <motion.p
            className={`sub ${styles.tagline}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
          >
            {EVENT.tagline}
          </motion.p>

          <Countdown />

          <motion.button
            type="button"
            className={styles.cal}
            onClick={downloadCalendar}
            whileHover={{ scale: 1.05, rotate: -1.5 }}
            whileTap={{ scale: 0.95 }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
            Add to calendar
          </motion.button>
        </div>
      </div>

      <Marquee direction={1} speed={4} className={styles.bottom} />
    </section>
  );
}
