import { NextResponse } from "next/server";
import { EVENT } from "@/lib/event";
import { normalizeRegistration, validateRegistration } from "@/lib/validation";

export const runtime = "nodejs";

interface Payload {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  company?: unknown;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character] ?? character);
}

function buildEmail(firstName: string) {
  const safeFirstName = escapeHtml(firstName);
  const safeEventName = escapeHtml(EVENT.name);
  const safeDate = escapeHtml(EVENT.dateLabel);
  const safeVenue = escapeHtml(EVENT.venue);
  const siteUrl = process.env.PUBLIC_SITE_URL?.replace(/\/+$/, "");
  const templateUrl = siteUrl ? `${siteUrl}/img/Template.png` : "";
  const header = templateUrl
    ? `<td role="presentation" height="390" style="height:390px;background:#050505 url('${templateUrl}') center top / 100% auto no-repeat;"></td>`
    : `<td style="background:#050505;padding:70px 20px;text-align:center;border-bottom:8px solid #e50914;"><div style="font-size:38px;line-height:1;font-weight:900;color:#fff;">THE <span style="color:#e50914;">RED</span> EXPERIENCE</div></td>`;
  const text = `Hi ${firstName},\n\nYour registration is confirmed! 🎉\n\nYou’re officially on the guest list for The RED Flavour Fest, brought to you by Sedaap Supreme! Get ready for two exciting days of flavour, aroma, music, games, and unforgettable moments as you experience the delicious taste of the NEW Sedaap Supreme RED Noodles.\n\nCome ready to party, play, connect, and savour something deliciously different!\n\nEvent: The RED Flavour Fest\nDate: ${EVENT.dateLabel}\nVenue: ${EVENT.venue}\n\nGet ready to turn up the flavour!\n\nTeam Sedaap Supreme`;
  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#f4f4f4;color:#111;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f4;padding:24px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:680px;background:#fff;">
          <tr>${header}</tr>
          <tr><td style="padding:42px 42px 48px;text-align:center;">
            <p style="margin:0 0 24px;font-size:20px;">Hi ${safeFirstName},</p>
            <h1 style="margin:0 0 28px;font-size:27px;line-height:1.25;">Your registration is confirmed! 🎉</h1>
            <p style="margin:0 auto 28px;max-width:560px;font-size:18px;line-height:1.6;">You’re officially on the guest list for <strong>The RED Flavour Fest</strong>, brought to you by <strong>Sedaap Supreme</strong>! Get ready for two exciting days of flavour, aroma, music, games, and unforgettable moments as you experience the delicious taste of the <strong>NEW Sedaap Supreme RED Noodles</strong>.</p>
            <p style="margin:0 auto 32px;max-width:560px;font-size:18px;line-height:1.6;">Come ready to party, play, connect, and savour something deliciously different!</p>
            <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 auto 32px;font-size:18px;line-height:1.8;text-align:left;">
              <tr><td style="padding-right:8px;"><strong>Event:</strong></td><td>${safeEventName}</td></tr>
              <tr><td style="padding-right:8px;"><strong>Date:</strong></td><td>${safeDate}</td></tr>
              <tr><td style="padding-right:8px;"><strong>Venue:</strong></td><td>${safeVenue}</td></tr>
            </table>
            <p style="margin:0 0 34px;font-size:20px;font-weight:700;">Get ready to turn up the flavour!</p>
            <p style="margin:0;font-size:18px;">Team Sedaap Supreme</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
  return { text, html };
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
    }

    const payload = body as Payload;
    if (typeof payload.company === "string" && payload.company.trim() !== "") {
      return NextResponse.json({ ok: true });
    }

    const values = normalizeRegistration({
      name: typeof payload.name === "string" ? payload.name : "",
      phone: typeof payload.phone === "string" ? payload.phone : "",
      email: typeof payload.email === "string" ? payload.email : "",
    });
    const errors = validateRegistration(values);
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ ok: false, errors }, { status: 422 });
    }

    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    const resendApiKey = process.env.RESEND_API_KEY;
    const resendFrom = process.env.RESEND_FROM_EMAIL;
    if (!webhookUrl || !resendApiKey || !resendFrom) {
      console.error("[register] registration integrations are not fully configured");
      return NextResponse.json({ ok: false, error: "Registration is temporarily unavailable." }, { status: 503 });
    }

    const sheetResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, secret: process.env.GOOGLE_SHEETS_WEBHOOK_SECRET ?? "", registeredAt: new Date().toISOString() }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const sheetBody = await sheetResponse.text();
    const sheetResult = (() => {
      try {
        return JSON.parse(sheetBody) as { ok?: boolean; error?: string };
      } catch {
        return {} as { ok?: boolean; error?: string };
      }
    })();
    if (!sheetResponse.ok || sheetResult.ok !== true) {
      console.error("[register] Google Sheets webhook did not confirm the write", { status: sheetResponse.status, error: sheetResult.error ?? "Invalid webhook response" });
      return NextResponse.json({ ok: false, error: "Unable to save your registration right now." }, { status: 502 });
    }

    const email = buildEmail(values.name.split(" ")[0] || values.name);
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` },
      body: JSON.stringify({ from: resendFrom, to: [values.email], subject: "Your Sedaap Supreme RED Flavour Fest registration", text: email.text, html: email.html }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!emailResponse.ok) {
      const emailError = await emailResponse.text();
      console.error("[register] Resend failed", { status: emailResponse.status, error: emailError.slice(0, 300) });
      return NextResponse.json({ ok: false, error: "Registration saved, but we could not send the confirmation email." }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[register] request failed", error);
    return NextResponse.json({ ok: false, error: "Unable to process your registration right now." }, { status: 500 });
  }
}
