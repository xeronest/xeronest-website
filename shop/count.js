// What visitors open in the 3D shop, counted the same way as page views: by Xeronest's own server, without cookies,
// and never for Do Not Track, Global Privacy Control or our own browsers (xn_ignore). Each thing counts once per visit.
// HQ > Results reads these as /shop/ev/<name>. With consent, Google Analytics gets the same as "shop_action".
const seen = new Set();
export function hit(name) {
  if (seen.has(name)) return; seen.add(name);
  try {
    window.xnTrack?.('shop_action', { action: name });
    if (localStorage.getItem('xn_ignore') === '1' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl || !navigator.sendBeacon) return;
    navigator.sendBeacon('https://app.xeronest.com/forge-api/hq-hit', new Blob([JSON.stringify({ p: '/shop/ev/' + name, r: '', u: '', w: innerWidth })], { type: 'text/plain' }));
  } catch { /* counting never gets in the visitor's way */ }
}
