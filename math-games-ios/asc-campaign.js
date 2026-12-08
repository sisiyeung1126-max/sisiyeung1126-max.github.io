/* asc-campaign.js — Privacy-safe App Store Connect Campaign Link helper (parent website only)
 *
 * 100% cookie-free, zero PII, zero third-party trackers.
 * Once you copy your Provider Token (pt) from App Store Connect → App Analytics → Campaign Links,
 * set ASC_PROVIDER_TOKEN below and every App Store download button across sobomath.github.io
 * automatically appends &pt=<token>&mt=8 alongside its static ct= campaign tag.
 */
(function () {
  'use strict';
  var ASC_PROVIDER_TOKEN = ''; // Paste numeric App Store Connect pt token here when ready.
  var MAX_CT_LEN = 40;

  function sanitizeCt(raw) {
    if (!raw) return '';
    return String(raw).trim().replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, MAX_CT_LEN);
  }

  function incomingCampaign() {
    try {
      var sp = new URLSearchParams(window.location.search || '');
      return sanitizeCt(sp.get('ct') || sp.get('utm_campaign') || '');
    } catch (e) {
      return '';
    }
  }

  function decorateLinks() {
    var incoming = incomingCampaign();
    var links = document.querySelectorAll('a[href*="apps.apple.com/"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute('href') || '';
      if (!href || href.indexOf('action=write-review') !== -1) continue;
      try {
        var u = new URL(href, window.location.origin);
        if (!u.searchParams.get('mt')) u.searchParams.set('mt', '8');
        if (incoming) {
          var baseCt = sanitizeCt(u.searchParams.get('ct') || '');
          u.searchParams.set('ct', baseCt ? sanitizeCt(incoming + '_' + baseCt) : incoming);
        }
        if (ASC_PROVIDER_TOKEN && !u.searchParams.get('pt')) {
          u.searchParams.set('pt', ASC_PROVIDER_TOKEN);
        }
        a.setAttribute('href', u.toString());
      } catch (eUrl) {}
    }
  }

  window.SoboAscCampaign = {
    providerToken: ASC_PROVIDER_TOKEN,
    decorateLinks: decorateLinks
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', decorateLinks);
  } else {
    decorateLinks();
  }
})();
