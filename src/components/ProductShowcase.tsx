"use client";
import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import styles from "./ProductShowcase.module.css";
import { Tilt } from "./Tilt";
import { PRODUCT_COPY } from "@/lib/event";
import { tornStripPath } from "@/lib/shapes";

// Built once at module load (seeded) so server + client output match.
const PAPER_PATH = tornStripPath(1920, 640, 15, 21);

export function ProductShowcase() {
  const stage = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "end start"] });

  const knifeRot = useTransform(scrollYProgress, [0, 1], [-7, 5]);
  const forkRot = useTransform(scrollYProgress, [0, 1], [7, -5]);
  const cutleryY = useTransform(scrollYProgress, [0, 1], [-30, 70]);
  const oilRot = useTransform(scrollYProgress, [0, 1], [-200, 200]);
  const oilRotRev = useTransform(scrollYProgress, [0, 1], [200, -200]);

  return (
    <section id="product" className={styles.section} aria-labelledby="product-title">
      <div className={styles.edge} aria-hidden />

      <div ref={stage} className={styles.stage}>
        {/* Cutlery stays behind the paper and sways as you scroll */}
        <div className={styles.cutlery} aria-hidden>
          <motion.div
            className={styles.knife}
            style={{ rotate: knifeRot, y: cutleryY }}
            initial={{ x: -140, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 70, damping: 15 }}
          >
            <Image src="/img/knife.png" alt="" width={158} height={1500} sizes="200px" />
          </motion.div>
          <motion.div
            className={styles.fork}
            style={{ rotate: forkRot, y: cutleryY }}
            initial={{ x: 140, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 70, damping: 15, delay: 0.1 }}
          >
            <Image src="/img/fork.png" alt="" width={215} height={1500} sizes="200px" />
          </motion.div>
        </div>

        <h2 id="product-title" className="sr-only">
          Sedaap Supreme RED Noodles
        </h2>

        <div className={styles.top}>
          <motion.div
            className={styles.banner}
            initial={{ opacity: 0, scaleX: 0.5 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.2, 0.9, 0.3, 1] }}
          >
            <Image src="/img/full-of-flavour.png" alt="Full of flavour and aroma" width={1039} height={312} sizes="(max-width: 700px) 70vw, 520px" />
          </motion.div>

          <motion.div
            className={styles.pack}
            initial={{ opacity: 0, y: 90, scale: 0.85 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ type: "spring", stiffness: 80, damping: 14 }}
          >
            <Tilt max={8}>
              <motion.div
                animate={{ y: [0, -12, 0], rotate: [-1.5, 1.5, -1.5] }}
                transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
              >
                <Image
                  src="/img/pack.webp"
                  alt="Sedaap Supreme RED Noodles pack, full of flavour and aroma"
                  width={1353}
                  height={920}
                  sizes="(max-width: 1000px) 92vw, 980px"
                  className={styles.packImg}
                />
              </motion.div>
            </Tilt>
          </motion.div>
        </div>

        {/* Torn paper strip */}
        <div className={styles.paper}>
          <svg className={styles.paperSvg} viewBox="0 0 1920 640" preserveAspectRatio="none" aria-hidden>
            <path d={PAPER_PATH} fill="#fff" />
          </svg>
          <motion.p
            className={styles.copy}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7 }}
          >
            {PRODUCT_COPY}
          </motion.p>

          <motion.div className={`${styles.oil} ${styles.oilL}`} style={{ rotate: oilRot }} whileHover={{ scale: 1.15 }}>
            <Image src="/img/oil.webp" alt="" width={700} height={875} sizes="200px" />
          </motion.div>
          <motion.div className={`${styles.oil} ${styles.oilR}`} style={{ rotate: oilRotRev }} whileHover={{ scale: 1.15 }}>
            <Image src="/img/oil.webp" alt="With seasoning oil" width={700} height={875} sizes="200px" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
