"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import styles from "./Lineup.module.css";
import { LINEUP, type LineupSlot } from "@/lib/event";

function ArtistCard({ slot, index }: { slot: LineupSlot; index: number }) {
  const tilt = index % 2 === 0 ? -1.4 : 1.4;
  const filterId = `brush-${slot.id}`;

  return (
    <motion.li
      className={styles.card}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ type: "spring", stiffness: 100, damping: 16, delay: (index % 3) * 0.12 }}
    >
      <motion.div
        className={styles.frameBox}
        whileHover={{ rotate: tilt, y: -8, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 250, damping: 14 }}
      >
        <div className={styles.photoWrap}>
          <Image
            src={slot.image}
            alt={`${slot.role} — to be announced`}
            fill
            sizes="(max-width: 600px) 80vw, (max-width: 1000px) 40vw, 28vw"
            className={styles.photo}
          />
        </div>
        <svg className={styles.frame} viewBox="0 0 400 440" aria-hidden>
          <defs>
            <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.03 0.055" numOctaves={3} seed={index + 4} result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <motion.path
            d="M36 38 L366 28 L362 394 L30 404 Z"
            fill="none"
            stroke="#ff0000"
            strokeWidth={46}
            strokeLinejoin="miter"
            filter={`url(#${filterId})`}
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.1, delay: 0.15 + (index % 3) * 0.12, ease: "easeInOut" }}
          />
        </svg>
      </motion.div>

      <h3 className={`sub ${styles.role}`}>{slot.role}</h3>
      <p className={`sub ${styles.name}`}>
        <span className={styles.shimmer}>{slot.name}</span>
      </p>
      <p className={styles.day}>{slot.day}</p>
    </motion.li>
  );
}

export function Lineup() {
  return (
    <section id="lineup" className={styles.section} aria-labelledby="lineup-title">
      <div className={styles.edge} aria-hidden />

      <div className={`doodle-bg ${styles.body}`}>
        <motion.div
          className={styles.badge}
          style={{ left: "3.5%" }}
          initial={{ opacity: 0, y: -60, rotate: -30 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 120, damping: 11 }}
        >
          <motion.div
            animate={{ rotate: [-6, 6, -6], y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
            whileHover={{ rotate: 360, scale: 1.12, transition: { duration: 0.8 } }}
          >
            <Image src="/img/badge.webp" alt="" width={583} height={729} sizes="140px" />
          </motion.div>
        </motion.div>
        <motion.div
          className={styles.badge}
          style={{ right: "3.5%" }}
          initial={{ opacity: 0, y: -60, rotate: 30 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 120, damping: 11, delay: 0.1 }}
        >
          <motion.div
            animate={{ rotate: [6, -6, 6], y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut", delay: 0.4 }}
            whileHover={{ rotate: -360, scale: 1.12, transition: { duration: 0.8 } }}
          >
            <Image src="/img/badge.webp" alt="" width={583} height={729} sizes="140px" />
          </motion.div>
        </motion.div>

        <div className="container">
          <motion.header
            className={styles.head}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            transition={{ staggerChildren: 0.16 }}
          >
            <motion.span
              className={`wave ${styles.redWave}`}
              variants={{ hidden: { opacity: 0, scaleX: 0 }, show: { opacity: 1, scaleX: 1 } }}
              aria-hidden
            />
            <motion.h2
              id="lineup-title"
              className={`display ${styles.title}`}
              variants={{ hidden: { opacity: 0, y: 30, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1 } }}
            >
              The RED Hot Line-Up!
            </motion.h2>
            <motion.p
              className={`sub ${styles.subtitle}`}
              variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }}
            >
              Meet the stars bringing the <span>RED</span> energy!
            </motion.p>
          </motion.header>

          <ul className={styles.grid}>
            {LINEUP.map((slot, i) => (
              <ArtistCard key={slot.id} slot={slot} index={i} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
