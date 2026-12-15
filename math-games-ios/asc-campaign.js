/* asc-campaign.js — Privacy-safe App Store Connect Campaign Link helper (parent website only)
 *
 * 100% cookie-free, zero PII, zero third-party trackers.
 * Once you copy your Provider Token (pt) from App Store Connect → App Analytics → Campaign Links,
 * set ASC_PROVIDER_TOKEN below and every App Store download button across sobomath.github.io
 * automatically appends &pt=<token>&mt=8 alongside its static ct= campaign tag.
 */
(function () {
  'use strict';
  var ASC_PROVIDER_TOKEN = '128690758'; // App Store Connect Provider Token (pt) — 100% cookie-free, zero PII.
  var MAX_CT_LEN = 40;

  function resolveProviderToken() {
    var tok = String(ASC_PROVIDER_TOKEN || '').trim();
    if (!tok) {
      try {
        var meta = document.querySelector('meta[name="asc-provider-token"]');
        if (meta && meta.content) tok = String(meta.content).trim();
      } catch (e) {}
    }
    if (!tok) {
      try {
        if (window.SOBO_ASC_PT) tok = String(window.SOBO_ASC_PT).trim();
      } catch (e2) {}
    }
    return /^\d{5,15}$/.test(tok) ? tok : '';
  }

  function sanitizeCt(raw) {
    if (!raw) return '';
    return String(raw).trim().replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, MAX_CT_LEN);
  }

  function incomingCampaign() {
    try {
      var sp = new URLSearchParams(window.location.search || '');
      var ct = sp.get('ct') || sp.get('utm_campaign') || '';
      if (!ct && sp.get('utm_source')) {
        ct = sp.get('utm_source') + (sp.get('utm_medium') ? '_' + sp.get('utm_medium') : '');
      }
      return sanitizeCt(ct);
    } catch (e) {
      return '';
    }
  }

  var _decoratedCount = 0;

  function decorateLinks() {
    var incoming = incomingCampaign();
    var pt = resolveProviderToken();
    var links = document.querySelectorAll('a[href*="apps.apple.com/"]');
    _decoratedCount = 0;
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
        if (pt && !u.searchParams.get('pt')) {
          u.searchParams.set('pt', pt);
        }
        a.setAttribute('href', u.toString());
        _decoratedCount++;
      } catch (eUrl) {}
    }
  }

  window.SoboAscCampaign = {
    providerToken: resolveProviderToken(),
    decorateLinks: decorateLinks,
    status: function () {
      var pt = resolveProviderToken();
      return { providerTokenSet: !!pt, decoratedLinks: _decoratedCount };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', decorateLinks);
  } else {
    decorateLinks();
  }
})();
