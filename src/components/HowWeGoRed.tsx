"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import styles from "./HowWeGoRed.module.css";
import { HIGHLIGHTS, type Highlight } from "@/lib/event";

function FlipCard({ item, index }: { item: Highlight; index: number }) {
  const [flipped, setFlipped] = useState(false);
  const pointer = useRef("");

  return (
    <motion.li
      className={styles.item}
      initial={{ opacity: 0, y: 70, rotate: index % 2 ? 4 : -4, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ type: "spring", stiffness: 110, damping: 15, delay: (index % 3) * 0.1 }}
    >
      <button
        type="button"
        className={styles.card}
        aria-pressed={flipped}
        onPointerDown={(e) => (pointer.current = e.pointerType)}
        onClick={(e) => {
          // Mouse users flip via hover; a click must not undo it. Taps and keyboard (detail 0) toggle.
          if (pointer.current === "mouse" && e.detail > 0) return;
          setFlipped((f) => !f);
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && setFlipped(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setFlipped(false)}
      >
        <span className={`${styles.inner} ${flipped ? styles.flipped : ""}`}>
          {/* Front */}
          <span className={`doodle-bg ${styles.face}`}>
            <span className={styles.stamp}>
              <Image
                src={item.image}
                alt=""
                fill
                sizes="(max-width: 640px) 80vw, 25vw"
                className={styles.photo}
                style={{
                  objectPosition: item.position ?? "50% 50%",
                  transform: `scale(${item.zoom ?? 1})`,
                  transformOrigin: item.position ?? "50% 50%",
                }}
              />
            </span>
            <span className={`sub ${styles.title}`}>{item.title}</span>
            <span className={styles.hint} aria-hidden>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5" />
              </svg>
            </span>
          </span>
          {/* Back */}
          <span className={`doodle-bg ${styles.face} ${styles.back}`}>
            <span className={styles.backText}>{item.back}</span>
          </span>
        </span>
      </button>
    </motion.li>
  );
}

export function HowWeGoRed() {
  return (
    <section id="experience" className={styles.section} aria-labelledby="how-title">
      <div className="container">
        <motion.div
          className={styles.head}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          transition={{ staggerChildren: 0.15 }}
        >
          <motion.span
            className={`wave ${styles.waveLine}`}
            variants={{ hidden: { opacity: 0, scaleX: 0 }, show: { opacity: 1, scaleX: 1 } }}
            aria-hidden
          />
          <motion.h2
            id="how-title"
            className={`sub ${styles.heading}`}
            variants={{ hidden: { opacity: 0, y: 26, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1 } }}
          >
            Here&rsquo;s How We Go Red
          </motion.h2>
          <motion.span
            className={`wave ${styles.waveLine}`}
            style={{ animationDirection: "reverse" }}
            variants={{ hidden: { opacity: 0, scaleX: 0 }, show: { opacity: 1, scaleX: 1 } }}
            aria-hidden
          />
        </motion.div>

        <ul className={styles.grid}>
          {HIGHLIGHTS.map((h, i) => (
            <FlipCard key={h.id} item={h} index={i} />
          ))}
        </ul>
        <p className={styles.tip}>Hover or tap a card to flip it</p>
      </div>
    </section>
  );
}
