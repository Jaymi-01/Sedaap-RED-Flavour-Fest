import { NextResponse } from "next/server";
import { normalizeRegistration, validateRegistration } from "@/lib/validation";
import { CONTACT, EVENT } from "@/lib/event";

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

    const firstName = values.name.trim().split(/\s+/)[0] || values.name;
    const safeName = escapeHtml(firstName);
    const eventDate = "December 17th – 18th, 2026";
    const eventVenue = EVENT.venue;
    const assetBaseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL ?? new URL(request.url).origin;
    const templateUrl = new URL("/img/Template.png", assetBaseUrl).toString();
    const safeTemplateUrl = escapeHtml(templateUrl);
    const address = "Plot 4–6, Block 1, Industrial Opic Estate, Agbara, Ogun State";
    const emailContent = {
      text: `Hi ${firstName},

Your registration is confirmed! 🎉

You're officially on the guest list for The RED Flavour Fest, brought to you by Sedaap Supreme! Get ready for two exciting days of flavour, aroma, music, games and unforgettable moments as you experience the delicious taste of the NEW Sedaap Supreme RED Noodles.

Come ready to party, play, connect and savour something deliciously different!

Event: The RED Flavour Fest
Date: ${eventDate}
Venue: ${eventVenue}

Get ready to turn up the flavour!

Team Sedaap Supreme

${address}
© 2026 Sedaap Supreme Noodles. All Rights Reserved.`,
      html: `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;">
          <tr>
            <td align="center" style="padding:0 12px;">
              <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;font-family:Arial,Helvetica,sans-serif;color:#171717;">
                <tr>
                  <td style="font-size:0;line-height:0;background:#ffffff;">
                    <img src="${safeTemplateUrl}" width="600" alt="Sedaap Supreme RED Flavour Fest" style="display:block;width:100%;max-width:600px;height:340px;object-fit:cover;object-position:top center;border:0;">
                  </td>
                </tr>
                <tr>
                  <td align="center" bgcolor="#ffffff" style="padding:42px 32px 36px;background-color:#ffffff;text-align:center;">
                    <p style="margin:0 0 24px;font-size:18px;line-height:1.5;">Hi ${safeName},</p>
                    <p style="margin:0 0 20px;font-size:26px;line-height:1.2;font-weight:700;color:#e30613;">Your registration is confirmed! 🎉</p>
                    <p style="margin:0 0 16px;font-size:16px;line-height:1.65;">You're officially on the guest list for The RED Flavour Fest, brought to you by Sedaap Supreme! Get ready for two exciting days of flavour, aroma, music, games and unforgettable moments as you experience the delicious taste of the NEW Sedaap Supreme RED Noodles.</p>
                    <p style="margin:0 0 24px;font-size:16px;line-height:1.65;">Come ready to party, play, connect and savour something deliciously different!</p>
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 26px;font-size:16px;line-height:1.7;text-align:center;">
                      <tr><td style="padding-right:8px;font-weight:700;">Event:</td><td>The RED Flavour Fest</td></tr>
                      <tr><td style="padding-right:8px;font-weight:700;">Date:</td><td>${eventDate}</td></tr>
                      <tr><td style="padding-right:8px;font-weight:700;">Venue:</td><td>${escapeHtml(eventVenue)}</td></tr>
                    </table>
                    <p style="margin:0 0 44px;font-size:18px;line-height:1.5;font-weight:700;">Get ready to turn up the flavour!</p>
                    <p style="margin:0 0 34px;font-size:16px;line-height:1.5;">Team Sedaap Supreme</p>
                    <p style="margin:0;font-size:12px;line-height:1.6;color:#555555;">${CONTACT.company} · ${address}<br>&copy; 2026 Sedaap Supreme Noodles. All Rights Reserved.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>`,
    };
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
        ...emailContent,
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
