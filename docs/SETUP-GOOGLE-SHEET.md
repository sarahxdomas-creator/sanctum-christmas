# Connect the Google Sheet (about 15 minutes)

You do this once. Afterwards the page reads the spots from the sheet and saves form submissions into it.

## 1. Prepare the sheet

1. Open your Google Sheet (or create one at sheets.google.com).
2. Make a tab called exactly **Landing page** (capital L, small p, one space).
3. In row 1 put these headers, one per column, starting in A1:

   | Chakra | Offer | Available | Sold | Left | Final deal price | Notes |
   |---|---|---|---|---|---|---|

4. Add one row per offer. The **Chakra** column must say one of: `Crown`, `Third Eye`, `Throat`, `Heart`, `Solar Plexus`, `Sacral`, `Root` (an emoji in front, like `⚪ Crown`, is fine).
5. In **Left**, use a formula so it updates itself: in E2 type `=C2-D2` and copy it down to E8.

   Starting numbers: Crown 1, Third Eye 3, Throat 5, Heart 8, Solar Plexus 8, Sacral 10, Root 20 in **Available**, and 0 in **Sold**.

You don't need to create the **Leads** tab. The script makes it.

## 2. Paste the script

1. In the sheet, click **Extensions → Apps Script**. A new tab opens.
2. Delete everything in the editor (the `function myFunction() {}` text).
3. Open `apps-script/Code.gs` from the site files, copy all of it, and paste it into the editor.
4. Click the 💾 **Save** icon. Name the project "Christmas Tree" if it asks.

## 3. Give permission (once)

1. In the toolbar, next to **Run**, choose the function **setup** in the dropdown.
2. Click **▶ Run**.
3. Google asks for permission: **Review permissions** → pick your account → if you see "Google hasn't verified this app", click **Advanced → Go to Christmas Tree (unsafe)**. It's safe: it's your own script. → **Allow**.
4. At the bottom you should see "Found 7 offers: Crown (1 left), …". A **Leads** tab now exists in your sheet.

Use the Google account that should send the email notifications. The emails to team@thesanctum.space come from that account.

## 4. Publish it as a web app

1. Top right: **Deploy → New deployment**.
2. Click the ⚙️ gear next to "Select type" and choose **Web app**.
3. Fill in:
   - Description: `Christmas Tree v1`
   - Execute as: **Me**
   - Who has access: **Anyone** (not "Anyone with Google account")
4. Click **Deploy**. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfy…/exec`.
5. Test it: paste the URL into a browser. You should see text starting with `{"updated":…,"offers":[…`.

## 5. Put the URL in config.js

1. Open `config.js`.
2. Paste the URL between the quotes on the `APPS_SCRIPT_URL` line:

   ```js
   APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfy…/exec',
   ```

3. Save and redeploy the site (see DEPLOY-RENDER.md: on Render, upload/commit the changed file and it redeploys on its own).
4. Open the page, send a test through the form, and check that a row appears in **Leads** and an email arrives.

## If you change the script later

Don't make a "New deployment" (that gives a new URL). Instead: **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. The URL stays the same.

## Good to know

- Spots are cached for 60 seconds, so a change in the sheet shows on the page within about 1–2 minutes.
- Gmail accounts can send about 100 notification emails a day from a script; Google Workspace accounts about 1,500. Leads are always saved in the sheet even if an email fails.
