/**
 * THE SANCTUM SPACE · Christmas Tree — Google Apps Script
 *
 * Paste this whole file into Extensions → Apps Script of the Google Sheet
 * that has the "Christmas Tree" tab. Setup steps: docs/SETUP-GOOGLE-SHEET.md
 *
 *  GET  → returns the offers as JSON (cached for 60 seconds)
 *  POST → saves an interest-form submission to the "Leads" tab and emails the team
 */

var SETTINGS = {
  OFFERS_TAB: 'Christmas Tree',
  LEADS_TAB: 'Leads',
  TEAM_EMAIL: 'team@thesanctum.space',
  CACHE_SECONDS: 60
};

var LEADS_HEADERS = ['Timestamp', 'Name', 'WhatsApp number', 'Interests', 'Message', 'Consent', 'Language'];

/* ------------------------------------------------------------------ */
/* GET: offers JSON                                                    */
/* ------------------------------------------------------------------ */

function doGet() {
  try {
    var cache = CacheService.getScriptCache();
    var cached = cache.get('offers');
    if (cached) return jsonOutput_(cached);

    var body = JSON.stringify(readOffers_());
    cache.put('offers', body, SETTINGS.CACHE_SECONDS);
    return jsonOutput_(body);
  } catch (err) {
    return jsonOutput_(JSON.stringify({ error: String(err && err.message || err) }));
  }
}

function readOffers_() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS.OFFERS_TAB);
  if (!sheet) throw new Error('Tab "' + SETTINGS.OFFERS_TAB + '" not found');

  var values = sheet.getDataRange().getValues();
  var headers = values.shift().map(function (h) { return String(h).trim().toLowerCase(); });
  function col(name) { return headers.indexOf(name.toLowerCase()); }

  var c = {
    chakra: col('Chakra'),
    offer: col('Offer'),
    available: col('Available'),
    sold: col('Sold'),
    left: col('Left'),
    price: col('Final deal price'),
    notes: col('Notes')
  };
  if (c.chakra < 0) throw new Error('Column "Chakra" not found');

  var offers = values
    .filter(function (row) { return String(row[c.chakra]).trim() !== ''; })
    .map(function (row) {
      var available = toNumber_(row[c.available]);
      var sold = toNumber_(row[c.sold]);
      var left = toNumber_(row[c.left]);
      if (left === null && available !== null) left = available - (sold || 0);
      return {
        chakra: cleanChakra_(row[c.chakra]),
        offer: c.offer >= 0 ? String(row[c.offer]) : '',
        available: available,
        sold: sold,
        left: left === null ? null : Math.max(0, left),
        price: c.price >= 0 ? String(row[c.price]) : '',
        notes: c.notes >= 0 ? String(row[c.notes]) : ''
      };
    });

  return { updated: new Date().toISOString(), source: 'sheet', offers: offers };
}

// "⚪ Crown" → "Crown" (emoji in the sheet are fine)
function cleanChakra_(value) {
  return String(value).replace(/[^A-Za-zÀ-ÿ ]/g, '').trim();
}

function toNumber_(value) {
  if (value === '' || value === null || value === undefined) return null;
  var n = Number(value);
  return isNaN(n) ? null : n;
}

/* ------------------------------------------------------------------ */
/* POST: interest form                                                 */
/* ------------------------------------------------------------------ */

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var data = parseBody_(e);

    // Spam trap: bots fill the hidden "website" field. Pretend it worked.
    if (data.website) return jsonOutput_(JSON.stringify({ ok: true }));

    var name = clip_(data.name, 80);
    var whatsapp = clip_(data.whatsapp, 25);
    var message = clip_(data.message, 1000);
    var interests = (Array.isArray(data.interests) ? data.interests : [data.interests])
      .filter(Boolean).map(function (i) { return clip_(i, 60); }).join(', ');
    var consent = data.consent === true || data.consent === 'true' || data.consent === 'on';
    var lang = clip_(data.lang, 5);

    if (!name || !whatsapp) throw new Error('Name and WhatsApp number are required');
    if (!consent) throw new Error('Consent is required');

    lock.waitLock(10000);
    var sheet = getLeadsSheet_();
    sheet.appendRow([new Date(), safe_(name), safe_(whatsapp), safe_(interests), safe_(message), 'Yes', safe_(lang)]);
    lock.releaseLock();

    try {
      MailApp.sendEmail({
        to: SETTINGS.TEAM_EMAIL,
        subject: '🎄 New Christmas Tree enquiry: ' + name,
        body: [
          'New interest form on the Christmas Tree page:',
          '',
          'Name: ' + name,
          'WhatsApp: ' + whatsapp,
          'Interested in: ' + (interests || '-'),
          'Message: ' + (message || '-'),
          'Language: ' + (lang || '-'),
          '',
          'Reply on WhatsApp: https://wa.me/' + whatsapp.replace(/\D/g, '').replace(/^00/, ''),
          'All leads: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
        ].join('\n')
      });
    } catch (mailErr) {
      console.error('Email failed (lead is saved in the sheet): ' + mailErr);
    }

    return jsonOutput_(JSON.stringify({ ok: true }));
  } catch (err) {
    try { lock.releaseLock(); } catch (ignore) {}
    return jsonOutput_(JSON.stringify({ ok: false, error: String(err && err.message || err) }));
  }
}

function parseBody_(e) {
  if (e && e.postData && e.postData.contents) {
    try { return JSON.parse(e.postData.contents); } catch (ignore) {}
  }
  return (e && e.parameter) || {};
}

function getLeadsSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SETTINGS.LEADS_TAB);
  if (!sheet) {
    sheet = ss.insertSheet(SETTINGS.LEADS_TAB);
    sheet.appendRow(LEADS_HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, LEADS_HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function clip_(value, max) {
  return String(value === undefined || value === null ? '' : value).trim().slice(0, max);
}

// Stops text like "=..." or "+34..." being read as a formula by Sheets
function safe_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function jsonOutput_(body) {
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------------------------------------------ */
/* Run this ONCE from the editor (Run ▶) to grant permissions,         */
/* create the Leads tab and check that the offers can be read.         */
/* ------------------------------------------------------------------ */

function setup() {
  getLeadsSheet_();
  var result = readOffers_();
  console.log('Found ' + result.offers.length + ' offers: ' +
    result.offers.map(function (o) { return o.chakra + ' (' + o.left + ' left)'; }).join(', '));
  // Triggers the email permission prompt; sends nothing.
  console.log('Emails left today: ' + MailApp.getRemainingDailyQuota());
}
