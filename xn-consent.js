/* Xeronest visit count (added 2026-12-14). Separate from the consent code below: it sets no cookie and stores nothing
   personal, so it runs whatever the visitor chooses. One beacon per page view to Xeronest's own server.
   Not counted: Do Not Track, Global Privacy Control, and browsers opened once with xeronest.com/?xn_ignore=1 (our own). */
(function () {
  try {
    var q = location.search;
    if (/[?&]xn_ignore=1/.test(q)) localStorage.setItem('xn_ignore', '1');
    if (/[?&]xn_ignore=0/.test(q)) localStorage.removeItem('xn_ignore');
    if (localStorage.getItem('xn_ignore') === '1' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl || !navigator.sendBeacon) return;
    var m = q.match(/[?&]utm_source=([^&#]*)/);
    navigator.sendBeacon('https://app.xeronest.com/forge-api/hq-hit', new Blob([JSON.stringify({
      p: location.pathname, r: document.referrer, u: m ? decodeURIComponent(m[1]) : '', w: window.innerWidth
    })], { type: 'text/plain' }));
  } catch (e) {}
})();

/* Xeronest: cookie consent + one tracking helper for Google Analytics 4 / Google Ads, Meta Pixel and LinkedIn Insight Tag.
   Nothing loads until the visitor chooses. Placeholders (..._HERE) switch that platform off, so the site works before every ID exists.
   Added 2026-12-10. Edit the IDs in XN_TAGS only. */
(function () {
  'use strict';
  var XN_TAGS = {
    ga: 'G-B939Q6PM4L',                         // Google Analytics 4 (xeronest.com property)
    ads: 'GOOGLE_ADS_ID_HERE',                  // AW-XXXXXXXXX
    adsLabels: { demo: 'GOOGLE_ADS_LABEL_DEMO_HERE', lead: 'GOOGLE_ADS_LABEL_LEAD_HERE' },
    meta: 'PIXEL_ID_HERE',
    linkedin: 'LINKEDIN_PARTNER_ID_HERE',
    linkedinConv: { demo: 'LINKEDIN_CONVERSION_DEMO_HERE', lead: 'LINKEDIN_CONVERSION_LEAD_HERE' },
    calcom: 'https://cal.com/CALCOM_USERNAME_HERE/demo'
  };
  var KEY = 'xn_consent_v1';
  var ok = function (v) { return !!v && !/_HERE$/.test(v); };
  window.XN_TAGS = XN_TAGS;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  // Consent Mode v2: everything denied until the visitor chooses.
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });

  function read() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  var state = read();
  var loaded = { ga: false, meta: false, li: false };

  function addScript(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }

  function apply(c) {
    if (!c) return;
    gtag('consent', 'update', {
      analytics_storage: c.analytics ? 'granted' : 'denied',
      ad_storage: c.ads ? 'granted' : 'denied',
      ad_user_data: c.ads ? 'granted' : 'denied',
      ad_personalization: c.ads ? 'granted' : 'denied'
    });
    var wantGoogle = (c.analytics && ok(XN_TAGS.ga)) || (c.ads && ok(XN_TAGS.ads));
    if (wantGoogle && !loaded.ga) {
      loaded.ga = true;
      addScript('https://www.googletagmanager.com/gtag/js?id=' + (ok(XN_TAGS.ga) ? XN_TAGS.ga : XN_TAGS.ads));
      gtag('js', new Date());
      if (ok(XN_TAGS.ga)) gtag('config', XN_TAGS.ga, { linker: { domains: ['xeronest.com', 'app.xeronest.com'] } });
      if (ok(XN_TAGS.ads)) gtag('config', XN_TAGS.ads);
    }
    if (c.ads && ok(XN_TAGS.meta) && !loaded.meta) {
      loaded.meta = true;
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', XN_TAGS.meta);
      window.fbq('track', 'PageView');
    }
    if (c.ads && ok(XN_TAGS.linkedin) && !loaded.li) {
      loaded.li = true;
      window._linkedin_partner_id = XN_TAGS.linkedin;
      window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
      window._linkedin_data_partner_ids.push(XN_TAGS.linkedin);
      if (!window.lintrk) { window.lintrk = function (a, b) { window.lintrk.q.push([a, b]); }; window.lintrk.q = []; }
      addScript('https://snap.licdn.com/li.lms-analytics/insight.min.js');
    }
    var page = pageView();
    if (page) track('ViewContent', { content: page });
  }

  // Pages that count as ViewContent (pricing, product and comparison pages).
  function pageView() {
    var p = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '');
    return /^(pricing|product|tour|.*-alternative|.*-alternatives|.*-comparison|.*-software)$/.test(p) ? p : '';
  }

  // One helper: our event name in, every allowed platform out. Before consent it only writes to dataLayer.
  var MAP = {
    ViewContent:         { meta: 'ViewContent',      ga: 'view_content' },
    DemoWorkspaceOpened: { metaCustom: 'DemoWorkspaceOpened', ga: 'demo_workspace_opened', ads: 'demo', li: 'demo' },
    Lead:                { meta: 'Lead',             ga: 'generate_lead', ads: 'lead', li: 'lead' },
    Contact:             { meta: 'Contact',          ga: 'contact' },
    InitiateCheckout:    { meta: 'InitiateCheckout', ga: 'begin_checkout' },
    StartTrial:          { meta: 'StartTrial',       ga: 'sign_up' },
    Subscribe:           { meta: 'Subscribe',        ga: 'purchase' }
  };
  function track(name, params) {
    params = params || {};
    var o = { event: name }; for (var k in params) o[k] = params[k];
    window.dataLayer.push(o);
    var c = state, m = MAP[name];
    if (!c || !m) { if (c && c.analytics && loaded.ga && ok(XN_TAGS.ga)) gtag('event', name, params); return; }
    if (c.analytics && loaded.ga && m.ga) gtag('event', m.ga, params);
    if (c.ads) {
      if (m.ads && ok(XN_TAGS.ads) && ok(XN_TAGS.adsLabels[m.ads])) gtag('event', 'conversion', { send_to: XN_TAGS.ads + '/' + XN_TAGS.adsLabels[m.ads] });
      if (window.fbq && loaded.meta) { if (m.meta) window.fbq('track', m.meta, params); else if (m.metaCustom) window.fbq('trackCustom', m.metaCustom, params); }
      if (m.li && window.lintrk && loaded.li && ok(XN_TAGS.linkedinConv[m.li])) window.lintrk('track', { conversion_id: XN_TAGS.linkedinConv[m.li] });
    }
  }
  window.xnTrack = track;

  // Clicks: data-track labels, the demo workspace, email links, checkout buttons.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a,button,[data-track]');
    if (!a) return;
    if (a.hasAttribute('data-xn-cookies')) { e.preventDefault(); openBanner(true); return; }
    var href = a.getAttribute('href') || '';
    if (a.hasAttribute('data-track')) track(a.getAttribute('data-track'), { label: (a.getAttribute('data-plan') || a.textContent || '').trim().slice(0, 60) });
    if (/forge-api\/demo\/start/.test(href) || /(^|\/)demo\.html/.test(href)) track('DemoWorkspaceOpened', { from: location.pathname });
    else if (/^mailto:/.test(href) && a.id !== 'cfg-sub') track('Contact', { from: location.pathname });
    if (a.id === 'cfg-sub' || a.id === 'cfg-pay' || a.hasAttribute('data-checkout')) track('InitiateCheckout', { plan: a.getAttribute('data-plan') || '' });
  }, true);
  document.addEventListener('play', function (e) { if (e.target.matches && e.target.matches('video[data-track]')) track('video_play', { src: e.target.currentSrc }); }, true);

  // "Book a live demo": Cal.com when the booking page exists, email until then.
  function wireBooking() {
    var links = document.querySelectorAll('[data-book]');
    if (XN_TAGS.calcom.indexOf('_HERE') >= 0) return; // no booking page yet: keep the email link
    for (var i = 0; i < links.length; i++) { links[i].href = XN_TAGS.calcom; links[i].target = '_blank'; links[i].rel = 'noopener'; }
  }

  // ---------- banner ----------
  var css = '.xn-ck{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DCE3EE;border-radius:14px;box-shadow:0 20px 50px -20px rgba(1,30,93,.45);padding:20px 22px;font:15px/1.55 Inter,system-ui,sans-serif;color:#1B2B4B;box-sizing:border-box}' +
    '.xn-ck p{margin:0 0 14px}.xn-ck .r{display:flex;flex-wrap:wrap;gap:10px}' +
    '.xn-ck button{min-height:44px;padding:0 18px;border-radius:10px;font:600 15px Inter,system-ui,sans-serif;cursor:pointer;border:1px solid #B9C4D6;background:#FFFFFF;color:#011E5D}' +
    '.xn-ck button.p{background:#0066E6;border-color:#0066E6;color:#FFFFFF}.xn-ck button:focus-visible{outline:2px solid #0066E6;outline-offset:2px}' +
    '.xn-ck label{display:flex;gap:10px;align-items:flex-start;margin:0 0 10px;font-size:14px}.xn-ck label input{margin-top:3px;width:18px;height:18px;flex:none}' +
    '.xn-ck .ch{display:none;border-top:1px solid #E6EBF3;padding-top:14px;margin:0 0 14px}.xn-ck.open .ch{display:block}' +
    '.xn-ck a{color:#0060D9}@media (max-width:480px){.xn-ck{left:10px;right:10px;bottom:10px;padding:16px}.xn-ck button{flex:1 1 auto}}';
  var box;
  function openBanner(choose) {
    if (!box) {
      var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      box = document.createElement('div'); box.className = 'xn-ck'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Cookie choices');
      box.innerHTML = '<p>We use cookies to see which pages help shop owners and to show our ads to people who have visited. Nothing loads until you choose. <a href="/privacy.html#cookies">Privacy</a></p>' +
        '<div class="ch"><label><input type="checkbox" checked disabled> <span><b>Necessary</b>: remembers your cookie choice. Always on.</span></label>' +
        '<label><input type="checkbox" id="xn-ck-an"> <span><b>Analytics</b>: Google Analytics.</span></label>' +
        '<label><input type="checkbox" id="xn-ck-ad"> <span><b>Advertising</b>: Meta, LinkedIn, Google Ads.</span></label></div>' +
        '<div class="r"><button type="button" class="p" data-a="all">Accept all</button><button type="button" data-a="none">Reject all</button><button type="button" data-a="choose">Choose</button></div>';
      document.body.appendChild(box);
      box.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        var a = b.getAttribute('data-a');
        if (a === 'choose') { box.classList.add('open'); b.setAttribute('data-a', 'save'); b.textContent = 'Save choices'; return; }
        var c = a === 'all' ? { analytics: true, ads: true } : a === 'none' ? { analytics: false, ads: false } : { analytics: box.querySelector('#xn-ck-an').checked, ads: box.querySelector('#xn-ck-ad').checked };
        c.t = Date.now(); state = c; save(c); box.hidden = true; apply(c);
      });
    }
    var c = state || {};
    box.querySelector('#xn-ck-an').checked = !!c.analytics; box.querySelector('#xn-ck-ad').checked = !!c.ads;
    if (choose) { box.classList.add('open'); var cb = box.querySelector('[data-a="choose"]'); if (cb) { cb.setAttribute('data-a', 'save'); cb.textContent = 'Save choices'; } }
    box.hidden = false;
  }
  window.xnCookies = function () { openBanner(true); };

  function start() { wireBooking(); if (state) apply(state); else openBanner(false); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
