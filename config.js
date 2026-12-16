/* =============================================================
   THE SANCTUM SPACE · Christmas Tree landing page
   ALL settings you may want to change live in this one file.
   Edit the values between the quotes, save, and redeploy.
   ============================================================= */

window.SANCTUM_CONFIG = {

  // 1) Google Apps Script web app URL (ends with /exec).
  //    Leave it empty ('') to use only the fallback numbers in data/offers-fallback.json.
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbymYhah8RanPC2Uzrmtk9gIv5iMBLorsW_mQv2988msvRMq3dSVMBj48wSZyFU1CvB9ag/exec',

  // 2) Where the page looks for the fallback numbers if the sheet can't be reached.
  FALLBACK_JSON_URL: 'data/offers-fallback.json',

  // 3) How often the page refreshes the spots, in seconds.
  REFRESH_SECONDS: 60,

  // 4) WhatsApp number: digits only, with country code, no "+" or spaces.
  WHATSAPP_NUMBER: '34623473368',

  // 5) Instagram handle (without @) and privacy page link.
  INSTAGRAM_HANDLE: 'thesanctum.space',
  PRIVACY_URL: 'privacy.html',

  // 6) When the Christmas Tree closes (Madrid time, winter = +01:00).
  CLOSES_AT: '2026-12-24T23:59:00+01:00',

  // 7) The seven offers, top of the tree (Crown) to bottom (Root).
  //    sheetName must match the "Chakra" column in the Google Sheet.
  //    The texts shown on each card live in translations.js.
  OFFERS: [
    {
      id: 'crown',
      sheetName: 'Crown',
      color: '#c9b8dd',
      gift: false,
      buyUrl: 'https://go.mindbodyonline.com/book/app/pricing/bus_11kYeoZpRhenq1PEKg/cntr_11kYeoZpRhenpVtj5x?mbo_src=contracts-page'
    },
    {
      id: 'thirdEye',
      sheetName: 'Third Eye',
      color: '#6b5a9e',
      gift: false,
      buyUrl: 'https://go.mindbodyonline.com/book/app/pricing/bus_11kYeoZpRhenq1PEKg/cntr_11kYeoZpRhenpVtj6y?mbo_src=contracts-page'
    },
    {
      id: 'throat',
      sheetName: 'Throat',
      color: '#4f86b0',
      gift: false,
      buyUrl: 'https://go.mindbodyonline.com/book/app/pricing/bus_11kYeoZpRhenq1PEKg/po_11kYeoZpRhenpWQStY?mbo_src=po-mgmt-copy-link'
    },
    {
      id: 'heart',
      sheetName: 'Heart',
      color: '#6f9a6a',
      gift: true,
      buyUrl: 'https://go.mindbodyonline.com/book/app/pricing/bus_11kYeoZpRhenq1PEKg/po_11kYeoZpRhenpWQUcE?mbo_src=po-mgmt-copy-link'
    },
    {
      id: 'solarPlexus',
      sheetName: 'Solar Plexus',
      color: '#e0b443',
      gift: false,
      buyUrl: 'https://go.mindbodyonline.com/book/app/pricing/bus_11kYeoZpRhenq1PEKg/cntr_11kYeoZpRhenpVtj8_?mbo_src=contracts-page'
    },
    {
      id: 'sacral',
      sheetName: 'Sacral',
      color: '#dd8440',
      gift: true,
      buyUrl: 'https://clients.mindbodyonline.com/classic/ws?studioid=5754236&stype=42&sLoc=0&giftCardID=100183'
    },
    {
      id: 'root',
      sheetName: 'Root',
      color: '#b5453c',
      gift: true,
      buyUrl: 'https://go.mindbodyonline.com/book/app/pricing/bus_11kYeoZpRhenq1PEKg/po_11kYeoZpRhenpWQTCr?mbo_src=po-mgmt-copy-link'
    }
  ]
};
