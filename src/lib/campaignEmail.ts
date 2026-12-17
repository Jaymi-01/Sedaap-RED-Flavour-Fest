export interface CampaignRecipient {
  email: string;
  firstName?: string;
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

export function buildCampaignEmail(recipient: CampaignRecipient, logoUrl: string) {
  const firstName = recipient.firstName?.trim() || "there";
  const safeFirstName = escapeHtml(firstName);
  const safeLogoUrl = escapeHtml(logoUrl);
  const subject = "It's DAY 1! Are You Ready to Go RED?";
  const text = `Hey ${firstName},

The wait is over! Sedaap Supreme RED Flavour Fest kicks off TODAY!

Get ready for two days of amazing flavours, exciting games, great music and unforgettable experiences.

And that's not all! Get ready for LIVE performances from Skales and Rybeena, alongside loads of exciting activities and surprises waiting for you!

Date: 17th – 18th December 2026
Venue: UNILAG Main Bowl (Sports Centre), Akoka
Time: 2PM

Don't miss out! Gather your squad and come experience the excitement.
Switch Up Your Noodles. Go Red!

See you there!`;
  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#ffffff;color:#171717;font-family:Arial,Helvetica,sans-serif;text-align:center;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff;text-align:center;">
      <tr>
        <td align="center" style="padding:24px 12px;background:#ffffff;text-align:center;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background:#ffffff;text-align:center;">
            <tr>
              <td align="center" style="padding:0;background:#ffffff;text-align:center;">
                <img src="${safeLogoUrl}" width="620" alt="Sedaap Supreme RED Flavour Fest" style="display:block;width:100%;max-width:620px;height:auto;border:0;margin:0 auto;">
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:40px 36px 32px;background:#ffffff;font-size:16px;line-height:1.65;text-align:center;">
                <p style="margin:0 0 20px;">Hey ${safeFirstName},</p>
                <p style="margin:0 0 20px;">The wait is over! Sedaap Supreme RED Flavour Fest kicks off TODAY!</p>
                <p style="margin:0 0 20px;">Get ready for two days of amazing flavours, exciting games, great music and unforgettable experiences.</p>
                <p style="margin:0 0 24px;">And that's not all! Get ready for <strong>LIVE performances from Skales and Rybeena</strong>, alongside loads of exciting activities and surprises waiting for you!</p>
                <p style="margin:0 0 4px;"><strong>Date:</strong> 17th – 18th December 2026</p>
                <p style="margin:0 0 4px;"><strong>Venue:</strong> UNILAG Main Bowl (Sports Centre), Akoka</p>
                <p style="margin:0 0 24px;"><strong>Time:</strong> 2PM</p>
                <p style="margin:0 0 20px;">Don't miss out! Gather your squad and come experience the excitement.</p>
                <p style="margin:0 0 20px;font-weight:700;">Switch Up Your Noodles. Go Red!</p>
                <p style="margin:0;">See you there!</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}
