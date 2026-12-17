import nodemailer, { type Transporter } from "nodemailer";

type Mail = { to: string; subject: string; text: string; html: string };

let transporter: Transporter | undefined;

function getTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    throw new Error("SMTP_HOST, SMTP_USER, and SMTP_PASS are required");
  }

  const port = Number(process.env.SMTP_PORT ?? "587");
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user, pass },
    pool: true,
    maxConnections: Number(process.env.SMTP_MAX_CONNECTIONS ?? "5"),
    maxMessages: Number(process.env.SMTP_MAX_MESSAGES ?? "100"),
  });
  return transporter;
}

export async function sendSmtpMail(mail: Mail) {
  const from = process.env.SMTP_FROM_EMAIL ?? process.env.RESEND_FROM_EMAIL;
  if (!from) throw new Error("SMTP_FROM_EMAIL or RESEND_FROM_EMAIL is required");

  return getTransporter().sendMail({ ...mail, from });
}
