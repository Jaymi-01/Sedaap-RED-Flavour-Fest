# Google Sheets registration setup

1. Create a Google Sheet with a tab named `Registrations` and these headers in row 1:

   `Name | Phone | Email | Registered At`

2. Open **Extensions → Apps Script** from that Sheet. Paste the contents of `google-sheets-webhook.gs` below into the editor.

3. In Apps Script, open **Project Settings → Script Properties** and add:

   - Property: `WEBHOOK_SECRET`
   - Value: a long random secret, for example 32+ random characters

4. Deploy it using **Deploy → New deployment → Web app**:

   - Execute as: **Me**
   - Who has access: **Anyone**

   Authorize the script when Google asks, then copy the Web app URL ending in `/exec`. Google’s web app deployment uses a `doPost(e)` function for HTTP POST requests and can execute under the deploying account. See the official [Apps Script web app guide](https://developers.google.com/apps-script/guides/web).

5. Add these environment variables to the Next.js deployment:

   ```env
   GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   GOOGLE_SHEETS_WEBHOOK_SECRET=the_same_secret_as_script_properties
   ```

6. Restart or redeploy the Next.js app. A successful registration will append a row to the `Registrations` tab.

Keep the webhook URL and secret in server environment variables. Do not put either one in client-side code.

## Resend confirmation email

The registration API also sends a confirmation email to the registrant after the Sheet write succeeds. Add these server-only variables alongside the Google variables:

```env
RESEND_API_KEY=re_xxxxxxxxx
RESEND_FROM_EMAIL=Sedaap Supreme <hello@your-verified-domain.com>
```

Create the API key in Resend, verify the sending domain, and use an address from that verified domain as `RESEND_FROM_EMAIL`. Restart or redeploy after adding the variables. The API sends through `https://api.resend.com/emails` using the API key as a Bearer token.

## Apps Script (`google-sheets-webhook.gs`)

```javascript
const SHEET_NAME = "Registrations";

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || "{}");
    const expectedSecret = PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET");

    if (!expectedSecret || payload.secret !== expectedSecret) {
      return jsonResponse({ ok: false, error: "Unauthorized" });
    }

    if (!payload.name || !payload.phone || !payload.email) {
      return jsonResponse({ ok: false, error: "Missing registration fields" });
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) {
      return jsonResponse({ ok: false, error: "Sheet not found" });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet.appendRow([
        String(payload.name),
        String(payload.phone),
        String(payload.email),
        payload.registeredAt || new Date().toISOString(),
      ]);
    } finally {
      lock.releaseLock();
    }

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error(error);
    return jsonResponse({ ok: false, error: "Unable to save registration" });
  }
}

function jsonResponse(body) {
  return ContentService
    .createTextOutput(JSON.stringify(body))
    .setMimeType(ContentService.MimeType.JSON);
}
```
