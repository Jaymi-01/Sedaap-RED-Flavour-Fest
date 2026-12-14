"use client";
import { motion } from "framer-motion";
import styles from "./Footer.module.css";
import { SocialIcon } from "./SocialIcon";
import { CONTACT, SOCIALS } from "@/lib/event";

export function Footer() {
  return (
    <footer id="contact" className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <motion.section
          className={styles.contact}
          aria-labelledby="contact-title"
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7 }}
        >
          <h2 id="contact-title" className="display">
            Contact
          </h2>
          <address>
            <p>
              {CONTACT.company}
              <br />
              {CONTACT.address[0]}
              <br />
              {CONTACT.address[1]}
            </p>
            <p>
              <a href={`mailto:${CONTACT.email}`} className={styles.mail}>
                {CONTACT.email}
              </a>
            </p>
          </address>
          <p className={styles.note}>{CONTACT.note}</p>
        </motion.section>

        <motion.section
          className={styles.follow}
          aria-labelledby="follow-title"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <h2 id="follow-title" className="display">
            Follow Us
          </h2>
          <ul className={styles.social}>
            {SOCIALS.map((s, i) => (
              <li key={s.id}>
                <motion.a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className={styles.icon}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.25 + i * 0.07 }}
                  whileHover={{ y: -8, rotate: i % 2 ? 10 : -10, scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <SocialIcon name={s.id} />
                </motion.a>
              </li>
            ))}
          </ul>
          <p className={styles.copy}>&copy; 2026 Sedaap Supreme Noodles. All Rights Reserved</p>
        </motion.section>
      </div>
    </footer>
  );
}
