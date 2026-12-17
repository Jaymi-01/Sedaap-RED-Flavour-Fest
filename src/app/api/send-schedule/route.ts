import { NextResponse } from "next/server";
import { buildCampaignEmail } from "@/lib/campaignEmail";
import { sendSmtpMail } from "@/lib/smtp";

export const runtime = "nodejs";
export const maxDuration = 300;

interface Recipient {
  email?: unknown;
  firstName?: unknown;
  name?: unknown;
}

function getFirstName(recipient: Recipient) {
  const value = typeof recipient.firstName === "string"
    ? recipient.firstName
    : typeof recipient.name === "string" ? recipient.name.trim().split(/\s+/)[0] : "there";
  return value || "there";
}

export async function POST(request: Request) {
  const secret = process.env.SCHEDULE_MAIL_SECRET;
  const authorization = request.headers.get("authorization");
  if (!secret || authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json() as { recipients?: unknown };
    if (!Array.isArray(body.recipients) || body.recipients.length === 0 || body.recipients.length > 1000) {
      return NextResponse.json({ ok: false, error: "Provide between 1 and 1000 recipients." }, { status: 400 });
    }

    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
      ?? request.headers.get("host");
    const requestBaseUrl = forwardedHost ? `https://${forwardedHost}` : "https://sedaapsupremenoodles.com";
    const assetBaseUrl = process.env.NEXT_PUBLIC_SITE_URL
      ?? process.env.SITE_URL
      ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : requestBaseUrl);
    const logoUrl = new URL("/img/HEADER.png", assetBaseUrl).toString();
    const recipients = (body.recipients as Recipient[]).map((recipient) => ({
      email: typeof recipient?.email === "string" ? recipient.email.trim().toLowerCase() : "",
      firstName: getFirstName(recipient),
    }));
    if (recipients.some((recipient) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient.email))) {
      return NextResponse.json({ ok: false, error: "Every recipient must include a valid email." }, { status: 422 });
    }

    const results = { sent: 0, failed: 0, failures: [] as Array<{ email: string; error: string }> };
    for (const recipient of recipients) {
      try {
        const message = buildCampaignEmail(recipient, logoUrl);
        await sendSmtpMail({ to: recipient.email, ...message });
        results.sent += 1;
      } catch (error) {
        results.failed += 1;
        results.failures.push({ email: recipient.email, error: error instanceof Error ? error.message : "Unknown SMTP error" });
      }
    }

    return NextResponse.json({ ok: results.failed === 0, ...results }, { status: results.failed === 0 ? 200 : 207 });
  } catch (error) {
    console.error("[send-schedule] request failed", error);
    return NextResponse.json({ ok: false, error: "Unable to send schedule email." }, { status: 500 });
  }
}
