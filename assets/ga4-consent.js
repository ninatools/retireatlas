/* RetireAtlas GA4 with privacy-first consent.
   Google tag is NOT loaded until the visitor accepts analytics.
   Advertising storage/personalisation stay denied always. */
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
      gtag('consent', 'update', {
        analytics_storage: 'granted', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied'
      });
      return;
    }
    loaded = true;
    gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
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
    gtag('consent', 'update', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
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
      'Advertising and ad personalisation stay off. You can reject and still use every tool. ' +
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
      try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      showBanner();
    });
    legal.appendChild(sep);
    legal.appendChild(link);
  }

  function init() {
    addCookieChoicesLink();
    var choice = storedChoice();
    if (choice === 'granted') loadGoogleTag();
    else if (choice !== 'denied') showBanner();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
