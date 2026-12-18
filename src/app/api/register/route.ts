import { NextResponse } from "next/server";
import { normalizeRegistration, validateRegistration } from "@/lib/validation";
import { sendSmtpMail } from "@/lib/smtp";

export const runtime = "nodejs";
const REGISTRATION_CLOSED = true;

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
    if (REGISTRATION_CLOSED) {
      return NextResponse.json({ ok: false, error: "Registration is closed." }, { status: 410 });
    }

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
    const smtpConfigured = Boolean(
      process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
        && (process.env.SMTP_FROM_EMAIL || resendFrom),
    );
    if (!webhookUrl || ((!resendApiKey || !resendFrom) && !smtpConfigured)) {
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

    const firstName = values.name.trim().split(/\s+/)[0] ?? values.name;
    const safeFirstName = escapeHtml(firstName);
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
      ?? request.headers.get("host");
    const requestBaseUrl = forwardedHost ? `https://${forwardedHost}` : "https://sedaapsupremenoodles.com";
    const assetBaseUrl = process.env.NEXT_PUBLIC_SITE_URL
      ?? process.env.SITE_URL
      ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : requestBaseUrl);
    const logoUrl = escapeHtml(new URL("/img/HEADER.png", assetBaseUrl).toString());
    const text = `Hi ${firstName},

You're officially GOING RED!

Thank you for registering for the Sedaap Supreme RED Flavour Fest. We're excited to have you join us for two days of flavour, music, fun and unforgettable experiences!

Here are your event details:

Date: 17th - 18th December
Time: 2pm
Venue: Unilag

Get ready to experience the delightful taste of the NEW Sedaap Supreme RED Noodles, enjoy exciting activities and make amazing memories!

Save the date. It's time to Switch Up Your Noodles. Go Red!

See you there!



Team Sedaap Supreme



Seedap Supreme Noodles · Plot 4–6, Block 1, Industrial Opic Estate, Agbara, Ogun State
© 2026 Sedaap Supreme Noodles. All Rights Reserved.`;
    const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#ffffff;color:#171717;font-family:Arial,Helvetica,sans-serif;text-align:center;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff;text-align:center;">
      <tr>
        <td align="center" style="padding:24px 12px;background:#ffffff;text-align:center;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background:#ffffff;text-align:center;">
            <tr>
              <td align="center" style="padding:0;background:#ffffff;text-align:center;">
                <img src="${logoUrl}" width="620" alt="Sedaap Supreme RED Flavour Fest" style="display:block;width:100%;max-width:620px;height:auto;border:0;margin:0 auto;">
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:40px 36px 32px;background:#ffffff;font-size:16px;line-height:1.65;text-align:center;">
                <p style="margin:0 0 20px;">Hi ${safeFirstName},</p>
                <p style="margin:0 0 20px;font-weight:700;">You're officially GOING RED!</p>
                <p style="margin:0 0 20px;">Thank you for registering for the Sedaap Supreme RED Flavour Fest. We're excited to have you join us for two days of flavour, music, fun and unforgettable experiences!</p>
                <p style="margin:0 0 4px;font-weight:700;">Here are your event details:</p>
                <p style="margin:20px 0 4px;"><strong>Date:</strong> 17th - 18th December</p>
                <p style="margin:0 0 4px;"><strong>Time:</strong> 2pm</p>
                <p style="margin:0 0 24px;"><strong>Venue:</strong> Unilag</p>
                <p style="margin:0 0 20px;">Get ready to experience the delightful taste of the NEW Sedaap Supreme RED Noodles, enjoy exciting activities and make amazing memories!</p>
                <p style="margin:0 0 20px;">Save the date. It's time to Switch Up Your Noodles. Go Red!</p>
                <p style="margin:0 0 40px;font-weight:700;">See you there!</p>
                <p style="margin:0 0 2px;">Team Sedaap Supreme</p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:20px 36px 28px;background:#ffffff;color:#686868;font-size:12px;line-height:1.6;text-align:center;">
                <p style="margin:0;">Seedap Supreme Noodles · Plot 4–6, Block 1, Industrial Opic Estate, Agbara, Ogun State</p>
                <p style="margin:4px 0 0;">© 2026 Sedaap Supreme Noodles. All Rights Reserved.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
    let emailSent = false;
    if (resendApiKey && resendFrom) {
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
          text,
          html,
        }),
        signal: AbortSignal.timeout(10_000),
      });

      if (emailResponse.ok) {
        emailSent = true;
      } else {
        const emailError = await emailResponse.text();
        console.error("[register] Resend failed; trying SMTP fallback", { status: emailResponse.status, error: emailError.slice(0, 300) });
      }
    }

    if (!emailSent && smtpConfigured) {
      try {
        await sendSmtpMail({
          to: values.email,
          subject: "Your Sedaap Supreme RED Flavour Fest registration",
          text,
          html,
        });
        emailSent = true;
      } catch (error) {
        console.error("[register] SMTP fallback failed", error);
      }
    }

    if (!emailSent) {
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
