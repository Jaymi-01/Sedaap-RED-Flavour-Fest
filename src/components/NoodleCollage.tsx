"use client";
import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import styles from "./NoodleCollage.module.css";

export function NoodleCollage() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const bowlRot = useTransform(scrollYProgress, [0, 1], [-60, 120]);
  const yL = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const yR = useTransform(scrollYProgress, [0, 1], [-50, 50]);
  const yTop = useTransform(scrollYProgress, [0, 1], [-30, 30]);

  return (
    <section aria-label="Sedaap Supreme RED Noodles gallery" className={styles.section}>
      <div ref={ref} className={styles.stage}>
        <motion.div
          className={`${styles.disc} ${styles.left}`}
          style={{ y: yL }}
          initial={{ opacity: 0, x: -140 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ type: "spring", stiffness: 60, damping: 16 }}
          whileHover={{ scale: 1.04 }}
        >
          <Image src="/img/woman.jpg" alt="Enjoying a fork of Sedaap Supreme RED Noodles" fill sizes="(max-width: 800px) 60vw, 36vw" className={styles.cover} />
        </motion.div>

        <motion.div
          className={`${styles.disc} ${styles.right}`}
          style={{ y: yR }}
          initial={{ opacity: 0, x: 140 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ type: "spring", stiffness: 60, damping: 16 }}
          whileHover={{ scale: 1.04 }}
        >
          <Image src="/img/woman.jpg" alt="" fill sizes="(max-width: 800px) 60vw, 36vw" className={styles.cover} />
        </motion.div>

        {/* peeking bowls at the top */}
        <motion.div className={`${styles.peek} ${styles.peekL}`} style={{ y: yTop }} aria-hidden>
          <Image src="/img/bowl.webp" alt="" width={1254} height={1254} sizes="30vw" />
        </motion.div>
        <motion.div className={`${styles.peek} ${styles.peekR}`} style={{ y: yTop }} aria-hidden>
          <Image src="/img/bowl.webp" alt="" width={1254} height={1254} sizes="30vw" />
        </motion.div>

        <motion.div
          className={`${styles.disc} ${styles.center}`}
          initial={{ opacity: 0, scale: 0.7, y: 120 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ type: "spring", stiffness: 70, damping: 15 }}
        >
          <motion.div className={styles.bowl} style={{ rotate: bowlRot }}>
            <Image src="/img/bowl.webp" alt="A bowl of Sedaap Supreme RED Noodles with egg, tomato and onion" width={1254} height={1254} sizes="(max-width: 800px) 90vw, 62vw" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
