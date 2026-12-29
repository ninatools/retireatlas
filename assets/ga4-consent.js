/* RetireAtlas GA4 with privacy-first consent + Google CMP coexistence.
   - Google tag is NOT loaded until analytics consent is granted.
   - Outside EEA/UK/Switzerland (no CMP signal): our own banner asks
     analytics only; advertising consent stays denied by default.
   - When a Google-certified CMP is present (TCF __tcfapi / Funding
     Choices googlefc, shown by Google in EEA/UK/Switzerland), the CMP
     is the single consent surface: our banner stays hidden and this
     script never sets advertising consent itself — the CMP's Consent
     Mode integration owns ad_storage/ad_user_data/ad_personalization.
   - This script only ever updates analytics_storage. */
(function () {
  'use strict';
  var MEASUREMENT_ID = 'G-4JE3RSEHLG';
  var STORAGE_KEY = 'ra-ga4-consent-v1';
  if (window.__raGa4Consent) return;
  window.__raGa4Consent = true;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'denied',
    personalization_storage: 'denied',
    security_storage: 'granted',
    wait_for_update: 500
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', false);

  function storedChoice() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function saveChoice(value) {
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch (e) {}
  }

  var loaded = false;
  function loadGoogleTag() {
    window['ga-disable-' + MEASUREMENT_ID] = false;
    if (loaded || document.querySelector('script[data-ra-ga4]')) {
      gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }
    loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', MEASUREMENT_ID, {
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
    s.setAttribute('data-ra-ga4', MEASUREMENT_ID);
    document.head.appendChild(s);
  }

  function disableAnalytics() {
    /* Withdrawal: stop GA sending hits and drop its cookies. */
    window['ga-disable-' + MEASUREMENT_ID] = true;
    gtag('consent', 'update', { analytics_storage: 'denied' });
    var host = window.location && window.location.hostname;
    (document.cookie || '').split(';').forEach(function (pair) {
      var name = pair.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0 || name === '_gid') {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        if (host) document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.' + host;
      }
    });
  }

  function removeBanner() {
    var el = document.getElementById('ra-consent-banner');
    if (el) el.remove();
  }

  function showBanner() {
    if (document.getElementById('ra-consent-banner')) return;
    var style = document.getElementById('ra-consent-style') || document.createElement('style');
    style.id = 'ra-consent-style';
    style.textContent =
      '#ra-consent-banner{position:fixed;left:16px;right:16px;bottom:16px;z-index:10000;max-width:760px;margin:auto;background:#172b4d;color:#fff;border-radius:16px;padding:18px 20px;box-shadow:0 18px 45px rgba(0,0,0,.35);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}' +
      '#ra-consent-banner p{margin:0 0 14px;font-size:16px;line-height:1.55}' +
      '#ra-consent-banner a{color:#cfc7ff;font-weight:700}' +
      '.ra-consent-actions{display:flex;gap:10px;flex-wrap:wrap}' +
      '.ra-consent-actions button{border:0;border-radius:10px;padding:11px 18px;font:inherit;font-weight:800;cursor:pointer}' +
      '#ra-consent-accept{background:#6d5ce7;color:#fff}' +
      '#ra-consent-reject{background:#fff;color:#172b4d}';
    document.head.appendChild(style);

    var banner = document.createElement('section');
    banner.id = 'ra-consent-banner';
    banner.setAttribute('aria-label', 'Analytics consent');
    var text = document.createElement('p');
    text.innerHTML =
      '<strong>Help us improve RetireAtlas?</strong> With your permission, Google Analytics measures visits and page use. ' +
      'This banner covers analytics only and does not enable advertising. You can reject and still use every tool. ' +
      '<a href="/privacy-policy/">Privacy Policy</a>';
    var actions = document.createElement('div');
    actions.className = 'ra-consent-actions';
    var acceptBtn = document.createElement('button');
    acceptBtn.type = 'button'; acceptBtn.id = 'ra-consent-accept';
    acceptBtn.textContent = 'Accept analytics';
    var rejectBtn = document.createElement('button');
    rejectBtn.type = 'button'; rejectBtn.id = 'ra-consent-reject';
    rejectBtn.textContent = 'Reject';
    actions.appendChild(acceptBtn);
    actions.appendChild(rejectBtn);
    banner.appendChild(text);
    banner.appendChild(actions);
    document.body.appendChild(banner);

    acceptBtn.addEventListener('click', function () {
      saveChoice('granted');
      removeBanner();
      loadGoogleTag();
    });
    rejectBtn.addEventListener('click', function () {
      saveChoice('denied');
      disableAnalytics();
      removeBanner();
    });
  }


  /* ---- Google CMP (TCF / Funding Choices) coexistence ---- */
  var cmpPresent = false;      // CMP script detected on page
  var cmpApplies = null;       // true = EEA/UK/CH, false = not, null = unknown yet
  var cmpAnalytics = null;     // analytics consent from CMP, if known

  function detectCmp() {
    return typeof window.__tcfapi === 'function' ||
           typeof window.googlefc !== 'undefined';
  }

  function applyCmpAnalytics(granted) {
    cmpAnalytics = granted;
    removeBanner();
    if (granted) loadGoogleTag();
    else disableAnalytics();
  }

  function onTcData(tcData, success) {
    if (!success || !tcData) return;
    cmpPresent = true;
    if (tcData.gdprApplies === false) {
      cmpApplies = false;
      initOwnBanner();
      return;
    }
    if (tcData.gdprApplies === true) {
      cmpApplies = true;
      removeBanner(); // CMP is the only consent surface here
      var purposes = tcData.purpose && tcData.purpose.consents;
      /* TCF Purpose 1 = store/access information on a device. Google
         Consent Mode (configured in the CMP) maps purposes to
         analytics_storage; we mirror Purpose 1 only to decide whether
         loading the GA tag is permitted at all. */
      if (purposes && typeof purposes[1] === 'boolean' &&
          (tcData.eventStatus === 'useractioncomplete' ||
           tcData.eventStatus === 'tcloaded')) {
        applyCmpAnalytics(purposes[1]);
      }
    }
  }

  function watchCmp() {
    if (typeof window.__tcfapi === 'function') {
      cmpPresent = true;
      try {
        window.__tcfapi('addEventListener', 2, onTcData);
      } catch (e) { /* fall through to own banner only if CMP absent */ }
      return true;
    }
    if (typeof window.googlefc !== 'undefined') {
      cmpPresent = true;
      cmpApplies = true; // Funding Choices message targets EEA/UK/CH
      removeBanner();
      return true;
    }
    return false;
  }

  function showCmpNotice() {
    /* Footer fallback when the CMP cannot be reopened from here:
       explain instead of a dead link, and still offer analytics off. */
    if (document.getElementById('ra-consent-banner')) return;
    showBanner();
    var p = document.querySelector('#ra-consent-banner p');
    if (p) p.innerHTML =
      '<strong>Cookie choices.</strong> Advertising choices for visitors ' +
      'in the EEA, UK and Switzerland are managed in the Google consent ' +
      'message. Here you can change analytics only; rejecting stops ' +
      'Google Analytics on this site. ' +
      '<a href="/privacy-policy/">Privacy Policy</a>';
  }

  function addCookieChoicesLink() {
    var legal = document.querySelector('.ra-legal') || document.querySelector('footer');
    if (!legal || document.getElementById('ra-cookie-choices')) return;
    var sep = document.createTextNode(' · ');
    var link = document.createElement('a');
    link.id = 'ra-cookie-choices';
    link.href = '#';
    link.textContent = 'Cookie choices';
    link.style.color = '#cfc7ff';
    link.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (cmpApplies === true || (cmpPresent && cmpApplies !== false)) {
        if (window.googlefc &&
            typeof window.googlefc.showRevocationMessage === 'function') {
          window.googlefc.showRevocationMessage();
          return;
        }
        showCmpNotice();
        return;
      }
      try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      showBanner();
    });
    legal.appendChild(sep);
    legal.appendChild(link);
  }

  var ownBannerInit = false;
  function initOwnBanner() {
    if (ownBannerInit) return;
    ownBannerInit = true;
    var choice = storedChoice();
    if (choice === 'granted') loadGoogleTag();
    else if (choice !== 'denied') showBanner();
  }

  function init() {
    addCookieChoicesLink();
    if (watchCmp()) {
      /* CMP present: wait for its signal; never stack our banner.
         Safety: if no TCF answer arrives, analytics stays off and
         no banner is shown rather than asking twice. */
      return;
    }
    initOwnBanner();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
