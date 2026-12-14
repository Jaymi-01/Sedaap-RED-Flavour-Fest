"use client";
import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import styles from "./Hero.module.css";
import { Tilt } from "./Tilt";
import { RegistrationForm } from "./RegistrationForm";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.25 } },
};
const word: Variants = {
  hidden: { y: "115%", rotate: 6, opacity: 0 },
  show: { y: "0%", rotate: 0, opacity: 1, transition: { type: "spring", stiffness: 170, damping: 15 } },
};

function Word({ children }: { children: React.ReactNode }) {
  return (
    <span className={styles.mask}>
      <motion.span className={styles.word} variants={word}>
        {children}
      </motion.span>
    </span>
  );
}

export function Hero() {
  return (
    <section id="home" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.inner}>
        <div className={styles.grid}>
          {/* Logo */}
          <motion.div
            className={styles.logo}
            initial={{ scale: 0, rotate: -40, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 150, damping: 12, delay: 0.1 }}
          >
            <motion.div
              animate={{ rotate: [-2.5, 2.5, -2.5], y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              whileHover={{ scale: 1.1, rotate: 8 }}
            >
              <Image
                src="/img/logo.webp"
                alt="Sedaap Supreme RED Flavour Fest logo"
                width={760}
                height={760}
                priority
                sizes="(max-width: 1024px) 200px, 340px"
              />
            </motion.div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            id="hero-title"
            className={`display ${styles.title}`}
            variants={container}
            initial="hidden"
            animate="show"
          >
            <span className={styles.line}>
              <Word>The</Word>{" "}
              <Word>
                <span className={styles.redBox}>RED</span>
              </Word>
            </span>
            <span className={styles.line}>
              <Word>Experience</Word>
            </span>
            <span className={styles.line}>
              <Word>starts</Word> <Word>here</Word>
            </span>
          </motion.h1>

          {/* Intro copy */}
          <motion.p
            className={styles.intro}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.7 }}
          >
            It&rsquo;s time to switch things up! Come party with us and be among the first to experience the
            delightful taste of the NEW Sedaap Supreme RED Noodles. Get ready for two days of flavour, aroma, music,
            games and unforgettable moments!
          </motion.p>

          {/* Product pack */}
          <motion.div
            className={styles.pack}
            initial={{ opacity: 0, x: -120, rotate: -18 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 70, damping: 14, delay: 0.5 }}
          >
            <Tilt max={9}>
              <motion.div
                animate={{ y: [0, -16, 0], rotate: [-6, -4, -6] }}
                transition={{ repeat: Infinity, duration: 6.5, ease: "easeInOut" }}
              >
                <Image
                  src="/img/pack.webp"
                  alt="Sedaap Supreme RED Noodles, 70g pack"
                  width={1353}
                  height={920}
                  priority
                  sizes="(max-width: 1024px) 90vw, 46vw"
                  className={styles.packImg}
                />
              </motion.div>
            </Tilt>
            <div className={styles.packShadow} aria-hidden />
          </motion.div>

          {/* Registration */}
          <div className={styles.form}>
            <RegistrationForm />
          </div>
        </div>
      </div>
    </section>
  );
}
