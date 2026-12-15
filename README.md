# The Christmas Tree · The Sanctum Space

One-page landing page for the "Christmas Tree – 7 Chakras" offers, 14–24 December 2026.
Live address (once connected): https://christmas.thesanctum.space

## For the team: when you sell a spot

1. Open the Google Sheet → tab **Christmas Tree**.
2. Find the offer's row and add 1 to the **Sold** number (e.g. 2 → 3).
3. That's it. **Left** recalculates by itself, and the page shows the new number **within about 1–2 minutes** (the sheet is cached for 60 seconds and the page checks every 60 seconds; someone switching back to the page gets a fresh check straight away).

- When **Left** reaches **0**, the card turns grey, says **Sold out**, and the Buy button stops working.
- At **3 or fewer**, the card says **Only X left**.
- Want to add spots? Raise **Available**.
- Don't rename the tab, the column headers or the chakra names. The page finds offers by those names.

## New enquiries

Form submissions appear in the **Leads** tab (time, name, WhatsApp, interests, message, consent, language) and an email goes to team@thesanctum.space. Reply on WhatsApp within the day 🤍.

## If the sheet can't be reached

The page shows the last numbers it knows: the most recent live numbers that phone saw, or the backup file `data/offers-fallback.json`. Every few days, update the backup file with the current **Left** numbers (on GitHub: open the file → ✏️ → change the `"left"` values → Commit).

## Files

| File | What it is |
|---|---|
| `config.js` | All settings: Apps Script URL, Mindbody buy links, WhatsApp number, closing time |
| `translations.js` | All texts in English and Spanish |
| `data/offers-fallback.json` | Backup spots numbers |
| `index.html`, `styles.css`, `app.js` | The page itself |
| `privacy.html` | Privacy page (placeholder, replace with the real policy) |
| `apps-script/Code.gs` | Google Apps Script for the sheet |
| `docs/SETUP-GOOGLE-SHEET.md` | How to connect the sheet |
| `docs/DEPLOY-RENDER.md` | How to put the page online on christmas.thesanctum.space |

Preview on your computer: in this folder run `python3 -m http.server` and open http://localhost:8000 (opening index.html by double-click won't load the spots numbers).

Until `APPS_SCRIPT_URL` is set in `config.js`, the form shows the thank-you message but **does not save anything**. Connect the sheet before sharing the link.
