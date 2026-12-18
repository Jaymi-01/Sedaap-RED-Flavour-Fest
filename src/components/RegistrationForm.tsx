"use client";
import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import styles from "./RegistrationForm.module.css";
import { Confetti } from "./Confetti";
import { useElementSize } from "@/hooks/useElementSize";
import { burstPath } from "@/lib/shapes";
import { EVENT } from "@/lib/event";
import {
  normalizeRegistration,
  validateRegistration,
  type RegistrationErrors,
  type RegistrationValues,
} from "@/lib/validation";

type Status = "idle" | "loading" | "success" | "error";
const REGISTRATION_CLOSED = true;

const FIELDS = [
  { name: "name", label: "Full Name:", type: "text", autoComplete: "name", inputMode: "text" },
  { name: "phone", label: "Phone Number:", type: "tel", autoComplete: "tel", inputMode: "tel" },
  { name: "email", label: "Mail:", type: "email", autoComplete: "email", inputMode: "email" },
] as const;

export function RegistrationForm() {
  const uid = useId();
  const [values, setValues] = useState<RegistrationValues>({ name: "", phone: "", email: "" });
  const [honey, setHoney] = useState("");
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [shake, setShake] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [boxRef, { w, h }] = useElementSize<HTMLDivElement>({ w: 560, h: 470 });

  const setField = (name: keyof RegistrationValues, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
    if (status === "error") {
      setStatus("idle");
      setServerError("");
    }
  };

  const validateField = (name: keyof RegistrationValues) => {
    const fieldError = validateRegistration(values)[name];
    setErrors((current) => ({ ...current, [name]: fieldError }));
  };

  const focusFirstInvalid = (errs: RegistrationErrors) => {
    const first = FIELDS.find((f) => errs[f.name]);
    if (first) document.getElementById(`${uid}-${first.name}`)?.focus();
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (REGISTRATION_CLOSED) return;
    if (status === "loading") return;
    const errs = validateRegistration(values);
    if (Object.keys(errs).length) {
      setErrors(errs);
      setShake((s) => s + 1);
      focusFirstInvalid(errs);
      return;
    }
    const normalizedValues = normalizeRegistration(values);
    setValues(normalizedValues);
    setErrors({});
    setStatus("loading");
    setServerError("");
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...normalizedValues, company: honey }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        errors?: RegistrationErrors;
        error?: string;
      };
      if (res.ok && data.ok) {
        setStatus("success");
        setBurstKey((k) => k + 1);
        return;
      }
      if (data.errors) {
        setErrors(data.errors);
        setShake((s) => s + 1);
        focusFirstInvalid(data.errors);
        setStatus("idle");
        return;
      }
      setServerError(data.error ?? "We couldn’t submit your registration. Please try again.");
      setStatus("error");
    } catch {
      setServerError("We couldn’t reach the registration service. Check your connection and try again.");
      setStatus("error");
    }
  }

  const reset = () => {
    setValues({ name: "", phone: "", email: "" });
    setErrors({});
    setStatus("idle");
    setServerError("");
    setHoney("");
  };

  const firstName = values.name.trim().split(/\s+/)[0] || "friend";

  return (
    <div id="register" className={styles.wrap}>
      <motion.div
        className={styles.bubble}
        initial={{ opacity: 0, y: -30, rotate: -6 }}
        whileInView={{ opacity: 1, y: 0, rotate: -2.2 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ type: "spring", stiffness: 140, damping: 14 }}
      >
        <p className="sub">Secure your spot and get ready for an unforgettable time!</p>
      </motion.div>

      <motion.div
        ref={boxRef}
        className={styles.burst}
        initial={{ opacity: 0, scale: 0.82, rotate: 3 }}
        whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ type: "spring", stiffness: 120, damping: 13, delay: 0.12 }}
      >
        <motion.svg
          className={styles.burstSvg}
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="none"
          aria-hidden
          animate={{ rotate: [0, 0.7, 0, -0.7, 0] }}
          transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
        >
          <path d={burstPath(w, h, 60)} fill="#1a1a1a" transform="translate(7 9)" opacity="0.35" />
          <path d={burstPath(w, h, 60)} fill="#ffda00" />
        </motion.svg>

        <AnimatePresence mode="wait" initial={false}>
          {status === "success" ? (
            <motion.div
              key="done"
              className={styles.success}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 200, damping: 16 }}
              role="status"
            >
              <Confetti key={burstKey} />
              <h3 className="sub">You&rsquo;re in, {firstName}!</h3>
              <p>
                Thanks for registering. See you at {EVENT.venue} on {EVENT.dateLabel}, {EVENT.time}.
                <br />
                Come ready to go RED!
              </p>
              <button type="button" className={styles.link} onClick={reset}>
                Register someone else
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              noValidate
              onSubmit={onSubmit}
              className={styles.form}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-describedby={`${uid}-status`}
            >
              <motion.div
                key={shake}
                animate={shake ? { x: [0, -10, 9, -6, 4, 0] } : undefined}
                transition={{ duration: 0.4 }}
              >
                <p className={styles.serverError} role="status">
                  This registration form is no longer receiving responses.
                </p>
                {FIELDS.map((f) => {
                  const id = `${uid}-${f.name}`;
                  const error = errors[f.name];
                  return (
                    <div className={styles.field} key={f.name}>
                      <label htmlFor={id} className={`sub ${styles.label}`}>
                        {f.label}
                      </label>
                      <div className={styles.inputWrap}>
                        <input
                          id={id}
                          name={f.name}
                          type={f.type}
                          inputMode={f.inputMode}
                          autoComplete={f.autoComplete}
                          value={values[f.name]}
                          onChange={(e) => setField(f.name, e.target.value)}
                          onBlur={() => validateField(f.name)}
                          aria-invalid={error ? true : undefined}
                          aria-describedby={error ? `${id}-err` : undefined}
                          className={styles.input}
                        />
                        <span className={styles.line} aria-hidden />
                      </div>
                      <AnimatePresence>
                        {error && (
                          <motion.p
                            id={`${id}-err`}
                            role="alert"
                            className={styles.error}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                          >
                            {error}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </motion.div>

              {/* honeypot */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                value={honey}
                onChange={(e) => setHoney(e.target.value)}
                className={styles.honey}
              />

              <p id={`${uid}-status`} className={styles.serverError} role="alert" aria-live="assertive">
                {status === "error" ? serverError : ""}
              </p>

              <motion.button
                type="submit"
                className={`sub ${styles.submit}`}
                whileHover={{ scale: 1.08, rotate: -2 }}
                whileTap={{ scale: 0.94 }}
                disabled={REGISTRATION_CLOSED || status === "loading"}
              >
                {status === "loading" ? (
                  <span className={styles.spinner} aria-label="Sending" />
                ) : (
                  "Registration closed"
                )}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
