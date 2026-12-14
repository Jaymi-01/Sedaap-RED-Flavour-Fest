import { NextResponse } from "next/server";
import { normalizeRegistration, validateRegistration } from "@/lib/validation";

export const runtime = "nodejs";

interface Payload {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  /** Honeypot — real users never fill this. */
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

    const name = typeof payload.name === "string" ? payload.name : "";
    const phone = typeof payload.phone === "string" ? payload.phone : "";
    const email = typeof payload.email === "string" ? payload.email : "";
    const values = normalizeRegistration({ name, phone, email });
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
      body: JSON.stringify({
        ...values,
        secret: process.env.GOOGLE_SHEETS_WEBHOOK_SECRET ?? "",
        registeredAt: new Date().toISOString(),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (!sheetResponse.ok) {
      console.error("[register] Google Sheets webhook returned", sheetResponse.status);
      return NextResponse.json({ ok: false, error: "Unable to save your registration right now." }, { status: 502 });
    }

    const sheetBody = await sheetResponse.text();
    const sheetResult = (() => {
      try {
        return JSON.parse(sheetBody) as { ok?: boolean; error?: string };
      } catch {
        return {} as { ok?: boolean; error?: string };
      }
    })();
    if (sheetResult.ok !== true) {
      console.error("[register] Google Sheets webhook did not confirm the write", {
        status: sheetResponse.status,
        error: sheetResult.error ?? "Invalid webhook response",
      });
      return NextResponse.json({ ok: false, error: "Unable to save your registration right now." }, { status: 502 });
    }

    const safeName = escapeHtml(values.name);
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: resendFrom,
        to: [values.email],
        subject: "Your Sedaap Supreme RED Flavour Fest registration",
        text: `Hi ${values.name},\n\nYour registration is confirmed. We’ll see you at ${"Unilag"}.\n\nSedaap Supreme RED Flavour Fest`,
        html: `<p>Hi ${safeName},</p><p>Your registration is confirmed. We’ll see you at <strong>Unilag</strong>.</p><p>Sedaap Supreme RED Flavour Fest</p>`,
      }),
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
    return NextResponse.json(
      { ok: false, error: "Unable to process your registration right now." },
      { status: 500 },
    );
  }
}
