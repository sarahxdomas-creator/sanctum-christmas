/* The Sanctum Space · Christmas Tree — page logic (no framework) */
(function () {
  'use strict';

  var CFG = window.SANCTUM_CONFIG;
  var T = window.SANCTUM_TRANSLATIONS;
  var LAST_LIVE_KEY = 'sanctum-xmas-last-live';
  var LANG_KEY = 'sanctum-lang';

  var state = {
    lang: pickLanguage(),
    spots: {},          // { crown: 1, thirdEye: 3, ... }
    source: null,       // 'live' | 'fallback'
    updatedAt: null,
    closed: false
  };

  /* ---------------- Language ---------------- */

  function pickLanguage() {
    var fromUrl = new URLSearchParams(location.search).get('lang');
    if (fromUrl && T[fromUrl]) return fromUrl;
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved && T[saved]) return saved;
    } catch (e) { /* private mode */ }
    return (navigator.language || 'en').toLowerCase().indexOf('es') === 0 ? 'es' : 'en';
  }

  function t(path, vars) {
    var value = path.split('.').reduce(function (obj, key) {
      return obj && obj[key] !== undefined ? obj[key] : undefined;
    }, T[state.lang]);
    if (value === undefined) value = path;
    if (vars) Object.keys(vars).forEach(function (k) { value = value.replace('{' + k + '}', vars[k]); });
    return value;
  }

  function setLanguage(lang) {
    state.lang = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
    document.documentElement.lang = lang;
    document.title = t('metaTitle');
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('metaDescription'));

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    document.querySelectorAll('.lang-toggle button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
    document.getElementById('whatsapp-btn').href = whatsappUrl(t('whatsappPrefill'));
    renderGoodToKnow();
    renderTree();
    renderStatus();
  }

  function renderGoodToKnow() {
    var list = document.getElementById('good-to-know');
    if (!list) return;
    list.innerHTML = '';
    (t('goodToKnow') || []).forEach(function (item) {
      var li = el('li');
      li.appendChild(el('strong', '', item[0]));
      li.appendChild(document.createTextNode(' ' + item[1]));
      list.appendChild(li);
    });
  }

  function whatsappUrl(text) {
    return 'https://wa.me/' + CFG.WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
  }

  /* ---------------- Offers tree ---------------- */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderTree() {
    var list = document.getElementById('tree');
    // remember which "What's included" toggles are open, so the refresh doesn't close them
    var openIds = {};
    list.querySelectorAll('.offer-details[open]').forEach(function (d) { openIds[d.parentNode.id] = true; });
    list.innerHTML = '';

    CFG.OFFERS.forEach(function (offer) {
      var copy = t('chakras.' + offer.id);
      var left = state.spots[offer.id];
      var known = typeof left === 'number';
      var soldOut = state.closed || (known && left <= 0);

      var card = el('li', 'card offer' + (known && left <= 0 ? ' sold-out' : ''));
      card.id = 'offer-' + offer.id;

      // Head: colour dot, chakra name, spots badge
      var head = el('div', 'offer-head');
      var dot = el('span', 'dot');
      dot.style.background = offer.color;
      dot.setAttribute('aria-hidden', 'true');
      head.appendChild(dot);
      head.appendChild(el('h3', 'offer-name', copy.name));
      if (known) {
        var badge = el('span', 'badge');
        if (left <= 0) { badge.classList.add('out'); badge.textContent = t('soldOut'); }
        else if (left <= 3) { badge.classList.add('low'); badge.textContent = left === 1 ? t('onlyLeftOne') : t('onlyLeft', { n: left }); }
        else { badge.textContent = t('spotsLeft', { n: left }); }
        head.appendChild(badge);
      }
      card.appendChild(head);

      // What you get / you pay
      var dl = el('dl');
      dl.style.margin = '0';
      [['youGet', copy.get, 'offer-get'], ['youPay', copy.pay, 'offer-pay']].forEach(function (row) {
        var wrap = el('div', 'offer-row ' + row[2]);
        wrap.appendChild(el('dt', '', t(row[0])));
        wrap.appendChild(el('dd', '', row[1]));
        dl.appendChild(wrap);
      });
      card.appendChild(dl);
      if (copy.note) card.appendChild(el('p', 'offer-note', copy.note));

      // Expandable "More details" bullets (translations.js → details)
      var details = t('details.' + offer.id);
      if (Array.isArray(details) && details.length) {
        var box = el('details', 'offer-details');
        if (openIds['offer-' + offer.id]) box.open = true;
        box.appendChild(el('summary', '', t('moreDetails')));
        var ul = el('ul');
        details.forEach(function (line) { ul.appendChild(el('li', '', line)); });
        box.appendChild(ul);
        card.appendChild(box);
      }

      // Foot: gift tag + buy button
      var foot = el('div', 'offer-foot');
      if (offer.gift) foot.appendChild(el('span', 'gift-tag', '🎁 ' + t('giftTag')));
      var btn = el('a', 'btn btn-primary', soldOut && !state.closed ? t('soldOut') : t('buyNow'));
      if (soldOut) {
        btn.setAttribute('aria-disabled', 'true');
        btn.setAttribute('role', 'link');
      } else {
        btn.href = offer.buyUrl;
        btn.target = '_blank';
        btn.rel = 'noopener';
        btn.setAttribute('aria-label', t('buyNow') + ': ' + copy.name);
      }
      foot.appendChild(btn);
      card.appendChild(foot);

      list.appendChild(card);
    });
  }

  function renderStatus() {
    var status = document.getElementById('data-status');
    if (!state.source) { status.textContent = ''; return; }
    if (state.source === 'live') {
      var time = state.updatedAt.toLocaleTimeString(state.lang === 'es' ? 'es-ES' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
      status.textContent = t('statusLive', { time: time });
    } else {
      status.textContent = t('statusFallback');
    }
  }

  /* ---------------- Data: live sheet → last live copy → fallback JSON ---------------- */

  function normalise(name) {
    return String(name || '').toLowerCase().replace(/[^a-z]/g, '');
  }

  // Turns the JSON ({ offers: [{ chakra, left, available, sold }] }) into { crown: 1, ... }
  function toSpots(data) {
    if (!data || !Array.isArray(data.offers)) throw new Error('Bad data');
    var byName = {};
    data.offers.forEach(function (row) { byName[normalise(row.chakra)] = row; });
    var spots = {};
    CFG.OFFERS.forEach(function (offer) {
      var row = byName[normalise(offer.sheetName)];
      if (!row) return;
      var left = Number(row.left);
      if (row.left === '' || row.left === null || isNaN(left)) {
        left = Number(row.available) - Number(row.sold);
      }
      if (!isNaN(left)) spots[offer.id] = Math.max(0, Math.floor(left));
    });
    if (!Object.keys(spots).length) throw new Error('No offers matched');
    return spots;
  }

  function getJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function applySpots(spots, source, updatedAt) {
    state.spots = spots;
    state.source = source;
    state.updatedAt = updatedAt || new Date();
    renderTree();
    renderStatus();
  }

  function loadFallback() {
    // 1) the most recent live numbers this phone has seen, 2) the JSON file in the repo
    try {
      var saved = JSON.parse(localStorage.getItem(LAST_LIVE_KEY) || 'null');
      var fileReq = getJson(CFG.FALLBACK_JSON_URL).then(toSpots).catch(function () { return null; });
      return fileReq.then(function (fileSpots) {
        var spots = fileSpots || {};
        // never show MORE spots than the latest live numbers we saw
        if (saved && saved.spots) {
          Object.keys(saved.spots).forEach(function (id) {
            spots[id] = spots[id] === undefined ? saved.spots[id] : Math.min(spots[id], saved.spots[id]);
          });
        }
        if (Object.keys(spots).length) applySpots(spots, 'fallback');
      });
    } catch (e) {
      return getJson(CFG.FALLBACK_JSON_URL).then(function (d) { applySpots(toSpots(d), 'fallback'); }).catch(function () {});
    }
  }

  function refresh() {
    if (!CFG.APPS_SCRIPT_URL) return loadFallback();
    var url = CFG.APPS_SCRIPT_URL + (CFG.APPS_SCRIPT_URL.indexOf('?') > -1 ? '&' : '?') + 't=' + Date.now();
    return getJson(url)
      .then(function (data) {
        var spots = toSpots(data);
        applySpots(spots, 'live', new Date());
        try { localStorage.setItem(LAST_LIVE_KEY, JSON.stringify({ spots: spots, at: Date.now() })); } catch (e) { /* ignore */ }
      })
      .catch(function (err) {
        console.warn('[Christmas Tree] live data failed, using fallback:', err);
        if (state.source !== 'live') return loadFallback();
        // keep showing the last live numbers, just mark them as "last known"
        state.source = 'fallback';
        renderStatus();
      });
  }

  /* ---------------- Countdown ---------------- */

  var closesAt = new Date(CFG.CLOSES_AT).getTime();
  var countdownTimer;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function tick() {
    var diff = closesAt - Date.now();
    if (diff <= 0) {
      clearInterval(countdownTimer);
      document.getElementById('countdown').hidden = true;
      document.getElementById('closed-banner').hidden = false;
      if (!state.closed) { state.closed = true; renderTree(); }
      return;
    }
    var s = Math.floor(diff / 1000);
    document.getElementById('cd-days').textContent = Math.floor(s / 86400);
    document.getElementById('cd-hours').textContent = pad(Math.floor(s % 86400 / 3600));
    document.getElementById('cd-minutes').textContent = pad(Math.floor(s % 3600 / 60));
    document.getElementById('cd-seconds').textContent = pad(s % 60);
  }

  /* ---------------- Interest form ---------------- */

  function setupForm() {
    var form = document.getElementById('interest-form');
    var errorBox = document.getElementById('form-error');
    var submitBtn = document.getElementById('submit-btn');

    function showError(key) {
      errorBox.textContent = t(key);
      errorBox.hidden = false;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errorBox.hidden = true;

      var name = form.elements.name.value.trim();
      var whatsapp = form.elements.whatsapp.value.trim();
      var digits = whatsapp.replace(/\D/g, '');
      var interests = Array.prototype.map.call(form.querySelectorAll('input[name="interests"]:checked'), function (i) { return i.value; });

      if (!name) { showError('errorName'); form.elements.name.focus(); return; }
      if (!/^(\+|00)/.test(whatsapp) || digits.length < 8 || digits.length > 15) { showError('errorWhatsapp'); form.elements.whatsapp.focus(); return; }
      if (!form.elements.consent.checked) { showError('errorConsent'); form.elements.consent.focus(); return; }

      var payload = {
        name: name,
        whatsapp: whatsapp,
        interests: interests,
        message: form.elements.message.value.trim(),
        consent: true,
        lang: state.lang,
        website: form.elements.website.value // spam trap
      };

      submitBtn.disabled = true;
      submitBtn.textContent = t('sending');

      sendLead(payload)
        .then(function () {
          form.hidden = true;
          document.getElementById('thank-you').hidden = false;
        })
        .catch(function (err) {
          console.warn('[Christmas Tree] form failed:', err);
          showError('errorSend');
          submitBtn.disabled = false;
          submitBtn.textContent = t('submit');
        });
    });
  }

  function sendLead(payload) {
    if (!CFG.APPS_SCRIPT_URL) {
      // Preview mode (no sheet connected yet): nothing is saved.
      console.info('[Christmas Tree] Preview mode, form not sent anywhere:', payload);
      return new Promise(function (resolve) { setTimeout(resolve, 500); });
    }
    // text/plain avoids a CORS preflight, which Apps Script does not support
    return fetch(CFG.APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    })
      .then(function (res) { return res.json(); })
      .then(function (data) { if (!data || !data.ok) throw new Error((data && data.error) || 'Not saved'); });
  }

  /* ---------------- Start ---------------- */

  document.querySelectorAll('.lang-toggle button').forEach(function (b) {
    b.addEventListener('click', function () { setLanguage(b.getAttribute('data-lang')); });
  });
  document.getElementById('privacy-link').href = CFG.PRIVACY_URL;
  var ig = document.getElementById('instagram-link');
  ig.href = 'https://instagram.com/' + CFG.INSTAGRAM_HANDLE;
  ig.textContent = '@' + CFG.INSTAGRAM_HANDLE;

  setLanguage(state.lang);
  tick();
  countdownTimer = setInterval(tick, 1000);
  setupForm();
  refresh();
  setInterval(refresh, Math.max(30, CFG.REFRESH_SECONDS) * 1000);
  // refresh straight away when someone comes back to the tab from WhatsApp/Mindbody
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
})();
