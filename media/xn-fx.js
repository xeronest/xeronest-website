// Xeronest home page extras (test page only until approved):
//  1. Step tour: "One RFQ email" shows its three real app screens one at a time under three step tabs.
//  2. Live savings calculator: sliders, numbers that roll to the new value, a today-vs-Xeronest time bar.
//  3. Factory map: the modules drawn as a shop floor in job order, readable without hovering.
//     The maths is NOT here: the page's own calculator still does every sum; this file only animates what it writes.
// Phones, small screens and "reduce motion" keep the page exactly as it was (the calculator sliders and the map
// still work there only where noted).
const d = document;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = w => matchMedia(`(min-width: ${w}px)`).matches;

const css = d.createElement('style');
css.textContent = `
/* 1. step tour */
.wft{display:flex;flex-direction:column;gap:28px}
.wft-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.wft-tab{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:8px;padding:18px 20px 20px;border:1px solid #DCE3EE;border-radius:16px;background:#FFFFFF;position:relative;overflow:hidden;transition:border-color .25s,box-shadow .25s,background .25s}
.wft-tab::before{content:"";position:absolute;left:0;top:0;height:3px;width:100%;background:#0066E6;transform:scaleX(0);transform-origin:left}
.wft-tab.on::before{transform:scaleX(var(--p,1))}
.wft-tab{flex-direction:row!important;align-items:center;gap:14px!important;padding:16px 20px!important}
.wft-tab .k{flex:0 0 auto;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;border:1px solid #CCD6E4;font:600 13px/1 'JetBrains Mono',ui-monospace,monospace;color:#7A8AA6;background:#FFFFFF}
.wft-tab.on .k{background:#0066E6;border-color:#0066E6;color:#FFFFFF}
.wft-tab b{font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:19px;line-height:1.25;color:#52607A}
.wft-tab.on{border-color:#A9C4F5;background:#F7FAFF;box-shadow:0 18px 40px -28px rgba(1,30,93,.45)}
.wft-tab.on b{color:#011E5D}
.wft-tab:hover b{color:#011E5D}
.wft-tab:focus-visible{outline:3px solid #9CC3FF;outline-offset:2px}
.wft-head{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:40px;align-items:start;margin:4px 0 20px}
.wft-head h3{margin:0;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:clamp(22px,2.2vw,28px);line-height:1.2;color:#011E5D}
.wft-cap{margin:0;font-size:16px;line-height:1.65;color:#52607A}
.wft-frame{border-radius:16px;border:1px solid #1E3350;background:#0D1B2A;box-shadow:0 40px 80px -44px rgba(1,30,93,.65);overflow:hidden}
.wft-bar{display:flex;align-items:center;gap:8px;height:34px;padding:0 14px;background:#0A1626;border-bottom:1px solid #1E3350}
.wft-bar i{width:9px;height:9px;border-radius:50%;background:#26364F}
.wft-bar span{margin-left:10px;font:12px/1 'JetBrains Mono',ui-monospace,monospace;color:#7F93B3}
.wft-view{position:relative;background:#0D1B2A;transition:height .45s cubic-bezier(.2,.75,.2,1)}
.wft-view img{position:absolute;left:0;top:0;width:100%;height:auto;border:0!important;border-radius:0!important;box-shadow:none!important;opacity:0;transform:scale(.99);transition:opacity .45s ease,transform .6s cubic-bezier(.2,.75,.2,1)}
.wft-view img.on{opacity:1;transform:none}
.wft-view img:not(.on){pointer-events:none}
/* 2. savings calculator */
.rfield input.rfx-range{-webkit-appearance:none;appearance:none;width:100%;height:24px;min-height:0;padding:0;border:0;border-radius:0;background:transparent;margin:2px 0 0;cursor:pointer}
.rfx-range::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:linear-gradient(90deg,#0066E6 var(--p,50%),#DCE3EE var(--p,50%))}
.rfx-range::-moz-range-track{height:4px;border-radius:2px;background:#DCE3EE}
.rfx-range::-moz-range-progress{height:4px;border-radius:2px;background:#0066E6}
.rfx-range::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-7px;border-radius:50%;background:#FFFFFF;border:2px solid #0066E6;box-shadow:0 2px 6px rgba(1,30,93,.25)}
.rfx-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#FFFFFF;border:2px solid #0066E6}
.rfx-range:focus-visible{outline:3px solid #9CC3FF;outline-offset:2px;border-radius:6px}
.rfx-time{display:flex;flex-direction:column;gap:10px;padding:14px 0 2px;border-top:1px solid rgba(191,211,255,.18)}
.rfx-time p{margin:0;font-size:12px;color:#BFD3FF;letter-spacing:.02em}
.rfx-row{display:grid;grid-template-columns:104px 1fr 64px;align-items:center;gap:10px;font-size:13px;color:#DCE6FF}
.rfx-row .mono{text-align:right;font-size:13px}
.rfx-track{height:8px;border-radius:4px;background:rgba(191,211,255,.14);overflow:hidden}
.rfx-track i{display:block;height:100%;border-radius:4px;transform-origin:left;transition:transform .5s cubic-bezier(.2,.75,.2,1)}
.rfx-today i{background:#8DA2C6}.rfx-xn i{background:#4D9BFF}
/* 3. factory map (drawn, job order) */
#modules.fm-on .mwrap{display:none}
.fm{position:relative;background:#FFFFFF;border:1px solid #DCE3EE;border-radius:22px;padding:34px 30px 24px}
.fm-row{display:grid;gap:34px;position:relative;align-items:stretch}
.fm-r1{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)}
.fm-r2{grid-template-columns:minmax(0,1fr) minmax(0,3.2fr) minmax(0,1.1fr);margin-top:70px}
.fm-lab{position:absolute;top:-24px;right:2px;font:500 11px/1 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:#7A8AA6}
.fm-c{position:relative;display:flex;flex-direction:column;gap:6px;padding:16px 16px 18px;border:1.5px solid #CCD6E4;border-radius:14px;background:#FFFFFF;min-height:150px}
.fm-c.plan{border-style:dashed;background:#FBFCFE}
.fm-c.core{background:#011E5D;border-color:#011E5D}
.fm-r2>.fm-c{justify-content:center}
.fm-c svg.i{width:44px;height:44px;margin-bottom:6px;fill:none;stroke:#0066E6;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto}
.fm-c.plan svg.i{stroke:#8EA0BC}.fm-c.core svg.i{stroke:#7FB2FF}
.fm-c h4{margin:0;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:18px;line-height:1.2;color:#011E5D}
.fm-c .t{font:500 11px/1.2 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.08em;color:#0060D9}
.fm-c.plan .t{color:#7A8AA6}
.fm-c p{margin:4px 0 0;font-size:13.5px;line-height:1.45;color:#52607A}
.fm-c.core h4{color:#FFFFFF}.fm-c.core .t{color:#9CC3FF}.fm-c.core p{color:#C9D6EE}
.fm-c .opt{display:inline-block;margin-top:6px;font:500 11px/1 'JetBrains Mono',ui-monospace,monospace;color:#7A8AA6;letter-spacing:.04em}
/* two small boxes stacked in one column */
.fm-stack{display:grid;grid-template-rows:1fr 1fr;gap:22px;position:relative}
.fm-c.half{min-height:0;flex-direction:row;align-items:center;gap:12px;padding:12px 14px}
.fm-c.half svg.i{width:32px;height:32px;margin:0}
.fm-c.half h4{font-size:15.5px}.fm-c.half p{display:none}
.fm-c.half .t{display:block;margin-top:4px}
.fm-q .fm-c.half,.fm-r1>.fm-stack:first-of-type .fm-c.half{align-items:flex-start}
.fm-q .fm-c.half p,.fm-r1>.fm-stack:first-of-type .fm-c.half p{display:block;margin-top:6px;font-size:12.5px}
.fm-q .fm-c.core p{color:#C9D6EE}
/* right-pointing arrow after any element with .arw */
.arw::after{content:"";position:absolute;right:-28px;top:50%;width:20px;height:2px;background:#0066E6}
.arw::before{content:"";position:absolute;right:-29px;top:calc(50% - 4px);border:5px solid transparent;border-left:7px solid #0066E6;border-right:0;z-index:1}
.fm-r1 .fm-stack .arw::after,.fm-r1 .fm-stack .arw::before{right:-28px}
/* stock <-> purchasing: a two-way arrow between the stacked boxes */
.fm-swap{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;display:flex;align-items:center;gap:6px;background:#FFFFFF;border:1px solid #BCD2FF;border-radius:999px;padding:4px 10px;font:500 11px/1 Inter,system-ui,sans-serif;color:#0060D9;white-space:nowrap}
.fm-swap svg{width:12px;height:12px;stroke:#0060D9;fill:none;stroke-width:1.8}
.fm-hall{position:relative;border:1.5px solid #CCD6E4;border-radius:18px;padding:40px 14px 14px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:34px;background:#F7F9FC}
.fm-hall>.fm-lab{position:absolute;top:14px;left:16px;right:auto}
.fm-hall>.fm-lab b{color:#0060D9;font-weight:500}
.fm-turn{position:absolute;inset:0;pointer-events:none;overflow:visible}
.fm-turn path{fill:none;stroke:#0066E6;stroke-width:2}
.fm-key{display:flex;flex-wrap:wrap;gap:22px;margin-top:24px;font-size:12.5px;color:#6B7A93;align-items:center}
.fm-key span{display:flex;align-items:center;gap:8px}.fm-key i{width:20px;height:12px;border-radius:4px;border:1.5px solid #9AA9C0;background:#FFF}
.fm-key i.p{border-style:dashed}.fm-key i.n{background:#011E5D;border-color:#011E5D}
`;
d.head.appendChild(css);

// ---------- 1. step tour ----------
// Three step tabs over one large app screen. It moves on by itself while in view (a line on the tab shows the
// time left); click, tap or arrow-key to a step and it stays there. Screens under 900 px keep the original rows.
(function tour() {
  const sec = d.getElementById('workflow');
  const rows = sec ? [...sec.querySelectorAll('.wf-row')] : [];
  if (rows.length !== 3 || !wide(900)) return;
  const data = rows.map(r => ({ k: r.querySelector('.wf-k')?.textContent || '', h: r.querySelector('h3')?.textContent || '', p: r.querySelector('.wf-txt p:not(.wf-k)')?.textContent || '', img: r.querySelector('.wf-shot img') }));
  if (data.some(x => !x.img || !x.h)) return;
  const LABELS = ['Read the email', 'Nest the parts', 'Price and approve'];
  const box = d.createElement('div'); box.className = 'wft';
  box.innerHTML = `<div class="wft-tabs" role="tablist" aria-label="How a quote is made">${data.map((x, i) =>
      `<button type="button" class="wft-tab" role="tab" id="wft-t${i}" aria-controls="wft-panel" aria-selected="false" tabindex="-1"><span class="k">${i + 1}</span><b>${LABELS[i]}</b></button>`).join('')}</div>
    <div id="wft-panel" role="tabpanel"><div class="wft-head"><h3></h3><p class="wft-cap"></p></div>
    <div class="wft-frame"><div class="wft-bar" aria-hidden="true"><i></i><i></i><i></i><span>app.xeronest.com · demo workspace</span></div><div class="wft-view"></div></div></div>`;
  rows[0].before(box);
  const tabs = [...box.querySelectorAll('.wft-tab')], cap = box.querySelector('.wft-cap'), head = box.querySelector('.wft-head h3'), view = box.querySelector('.wft-view'), panel = box.querySelector('[role=tabpanel]');
  data.forEach(x => { x.img.loading = 'eager'; view.appendChild(x.img); });
  rows.forEach(r => r.remove());
  // Each screen shows at its own height (no empty band). The panel reserves the height of its tallest step (text +
  // screen), measured once per width, so switching steps never moves the rest of the page.
  const ratio = x => +x.img.getAttribute('height') / +x.img.getAttribute('width');
  const headBox = box.querySelector('.wft-head'), frame = box.querySelector('.wft-frame');
  let lastW = 0;
  const fit = () => {
    const w = view.clientWidth; if (!w) return;
    if (w !== lastW) {
      lastW = w; let max = 0;
      data.forEach((x, i) => {
        head.textContent = x.h; cap.textContent = x.p;
        max = Math.max(max, headBox.offsetHeight + 20 + (frame.offsetHeight - view.offsetHeight) + w * ratio(x));
      });
      const c = data[Math.max(0, cur)]; head.textContent = c.h; cap.textContent = c.p;
      panel.style.minHeight = Math.ceil(max) + 'px';
    }
    view.style.height = (w * ratio(data[Math.max(0, cur)])) + 'px';
  };
  addEventListener('resize', fit);
  let cur = -1;
  const set = n => {
    cur = n;
    tabs.forEach((t, k) => { t.classList.toggle('on', k === n); t.setAttribute('aria-selected', k === n); t.tabIndex = k === n ? 0 : -1; t.style.setProperty('--p', 1); });
    data.forEach((x, k) => { x.img.classList.toggle('on', k === n); x.img.setAttribute('aria-hidden', k !== n); });
    head.textContent = data[n].h; cap.textContent = data[n].p; fit(); panel.setAttribute('aria-labelledby', tabs[n].id);
  };
  // auto-advance: 7 s a step, only while in view and until the visitor picks a step
  const DUR = 7000; let held = reduce, inView = false, t0 = 0, raf = 0;
  const loop = now => {
    if (held || !inView || d.hidden) { raf = 0; return; }
    const p = Math.min(1, (now - t0) / DUR); tabs[cur].style.setProperty('--p', p);
    if (p >= 1) { set((cur + 1) % 3); t0 = now; tabs[cur].style.setProperty('--p', 0); }
    raf = requestAnimationFrame(loop);
  };
  const run = () => { if (!held && inView && !raf) { t0 = performance.now() - (parseFloat(tabs[cur].style.getPropertyValue('--p')) || 0) * DUR; raf = requestAnimationFrame(loop); } };
  const pick = n => { held = true; set(n); };
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => pick(k));
    t.addEventListener('keydown', e => {
      const n = e.key === 'ArrowRight' ? (k + 1) % 3 : e.key === 'ArrowLeft' ? (k + 2) % 3 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : -1;
      if (n >= 0) { e.preventDefault(); pick(n); tabs[n].focus(); }
    });
  });
  box.addEventListener('mouseenter', () => { if (!held) { cancelAnimationFrame(raf); raf = 0; } });
  box.addEventListener('mouseleave', run);
  set(0); if (!held) tabs[0].style.setProperty('--p', 0);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) run(); }, { threshold: 0.4 }).observe(box);
  d.addEventListener('visibilitychange', run);
})();

// ---------- 2. savings calculator ----------
(function roi() {
  const g = id => d.getElementById(id);
  if (!g('r-net')) return;
  // sliders: the number box stays the real input; the slider only types into it
  const R = { rq: [1, 100, 1], rm: [1, 120, 1], rr: [0, 60, 1], rh: [5, 150, 1], rd: [1, 31, 1] };
  const fire = el => el.dispatchEvent(new Event('input', { bubbles: true }));
  Object.entries(R).forEach(([id, [mn, mx, st]]) => {
    const box = g(id); if (!box) return;
    const lab = d.querySelector(`label[for="${id}"]`)?.textContent || id;
    const sl = d.createElement('input'); Object.assign(sl, { type: 'range', min: mn, max: mx, step: st, className: 'rfx-range' });
    sl.setAttribute('aria-label', lab + ' (slider)');
    const paint = () => { const v = Math.min(mx, Math.max(mn, parseFloat(box.value) || mn)); sl.value = v; sl.style.setProperty('--p', ((v - mn) / (mx - mn) * 100) + '%'); };
    box.after(sl); paint();
    sl.addEventListener('input', () => { box.value = sl.value; sl.style.setProperty('--p', ((sl.value - mn) / (mx - mn) * 100) + '%'); fire(box); });
    sl.addEventListener('change', () => box.dispatchEvent(new Event('change', { bubbles: true })));
    box.addEventListener('input', paint); box.addEventListener('change', paint);
  });
  // today vs Xeronest quoting time (hours a month), worked out from the same inputs and limits as the page's calculator
  const big = d.querySelector('.rout .rbig');
  const tb = d.createElement('div'); tb.className = 'rfx-time';
  tb.innerHTML = `<p>Quoting time per month</p>
    <div class="rfx-row rfx-today"><span>Today</span><span class="rfx-track"><i></i></span><span class="mono" data-k="a">0 h</span></div>
    <div class="rfx-row rfx-xn"><span>With Xeronest</span><span class="rfx-track"><i></i></span><span class="mono" data-k="b">0 h</span></div>`;
  big.after(tb);
  const num = id => { const el = g(id); let v = parseFloat(el.value); const mn = parseFloat(el.min), mx = parseFloat(el.max); if (isNaN(v)) v = 0; if (!isNaN(mn) && v < mn) v = mn; if (!isNaN(mx) && v > mx) v = mx; return v; };
  const hrs = n => (Math.round(n * 10) / 10).toLocaleString('en-US') + ' h';
  const bars = () => {
    const q = num('rq'), m = num('rm'), r = num('rr'), dd = num('rd');
    const a = q * m / 60 * dd, b = q * r / 60 * dd, top = Math.max(a, b, 1e-9);
    tb.querySelector('[data-k=a]').textContent = hrs(a); tb.querySelector('[data-k=b]').textContent = hrs(b);
    tb.querySelector('.rfx-today i').style.transform = `scaleX(${a / top})`; tb.querySelector('.rfx-xn i').style.transform = `scaleX(${b / top})`;
  };
  ['rq', 'rm', 'rr', 'rd'].forEach(id => { g(id).addEventListener('input', bars); g(id).addEventListener('change', bars); }); bars();
  // roll the results to their new value; the final text is always exactly what the page's calculator wrote
  if (reduce) return;
  const parse = s => { const neg = /^[−-]/.test(s); const n = parseFloat(s.replace(/[^0-9.]/g, '')); return isNaN(n) ? null : (neg ? -n : n); };
  const fmt = (s, n) => s.includes('$') ? (n < 0 ? '−' : '') + '$' + Math.round(Math.abs(n)).toLocaleString('en-US') : s.endsWith(' h') ? hrs(n) : s;
  // Our listeners are added after the page's calculator's, so on every input/change the calculator has already
  // written its final text; we read it, roll the number from what was on screen to it, and end on that exact text.
  const outs = ['r-net', 'r-yr', 'r-lab', 'r-h', 'r-hy'].map(id => ({ el: g(id), shown: parse(g(id).textContent), raf: 0 }));
  const roll = () => outs.forEach(o => {
    const target = o.el.textContent, to = parse(target), from = o.shown;
    cancelAnimationFrame(o.raf); o.shown = to;
    if (from === null || to === null || from === to) { o.el.textContent = target; return; }
    const t0 = performance.now();
    const step = tm => {
      const k = Math.min(1, (tm - t0) / 420), e = 1 - Math.pow(1 - k, 3);
      o.el.textContent = k < 1 ? fmt(target, from + (to - from) * e) : target;
      if (k < 1) o.raf = requestAnimationFrame(step);
    };
    o.el.textContent = fmt(target, from); o.raf = requestAnimationFrame(step);
  });
  ['rq', 'rm', 'rr', 'rh', 'rd', 'rp'].forEach(id => { g(id).addEventListener('input', roll); g(id).addEventListener('change', roll); });
})();

// ---------- 3. factory map (drawn, job order) ----------
// The modules drawn in the order a job really moves through a shop: an RFQ arrives, it is quoted, the order becomes a
// job card, material is checked (and bought only if short), it is cut, bent and welded as needed, enclosures are
// then it is dispatched and ready to invoice. Panel quotes enclosures and boards, so it sits beside Quote. Readable without hovering. Phones keep the original card carousel.
(function factory() {
  const sec = d.getElementById('modules'), cards = sec ? [...sec.querySelectorAll('.mcard')] : [];
  if (cards.length !== 9 || !wide(980)) return;
  const mod = n => { const c = cards.find(c => c.querySelector('h3').firstChild.textContent.trim() === n); return c ? { t: c.querySelector('h3 .mono')?.textContent.trim() || '', plan: c.style.borderStyle === 'dashed', full: c.querySelector('.mtxt p')?.textContent.trim() || '' } : null; };
  if (['Leads', 'Marketplace', 'Purchasing', 'Stock', 'Assets', 'Bend', 'Weld', 'Panel', 'Production'].some(n => !mod(n))) return;
  const I = {
    leads: '<circle cx="18" cy="16" r="7"/><path d="M5 38c1-8 6-12 13-12s12 4 13 12"/><path d="M36 14v12M30 20h12"/>',
    market: '<path d="M6 20h36l-4-10H10z"/><path d="M9 20v20h30V20"/><path d="M19 40V29h10v11"/>',
    mail: '<rect x="5" y="11" width="38" height="26" rx="3"/><path d="M6 13l18 14 18-14"/><path d="M30 33h10M35 28v10" />',
    quote: '<path d="M12 5h18l8 8v30H12z"/><path d="M30 5v8h8"/><path d="M18 22h14M18 28h14M18 34h8"/><path d="M29 35l3 3 6-7"/>',
    job: '<rect x="9" y="6" width="30" height="36" rx="3"/><path d="M17 6v5h14V6"/><path d="M15 20h4M23 20h10M15 27h4M23 27h10M15 34h4M23 34h10"/>',
    stock: '<path d="M6 34l10-6h28l-10 6z"/><path d="M6 27l10-6h28l-10 6z"/><path d="M6 20l10-6h28l-10 6z"/>',
    cart: '<path d="M4 8h6l5 22h22l4-15H13"/><circle cx="18" cy="38" r="3"/><circle cx="34" cy="38" r="3"/>',
    laser: '<path d="M4 40l8-8h32l-8 8z"/><path d="M18 6h12v10H18z"/><path d="M21 16l3 5 3-5"/><path d="M24 21v13" stroke-dasharray="2 2"/><path d="M24 36l-5-2M24 36l5-2M24 36l-4 3M24 36l4 3"/>',
    bend: '<path d="M10 6h28v8H10z"/><path d="M20 14l4 8 4-8"/><path d="M8 40h32v-8H8z"/><path d="M18 32l6 6 6-6"/><path d="M6 26h11l7 7 7-7h11"/>',
    weld: '<path d="M6 42h36"/><path d="M10 42V32h28v10"/><path d="M34 6L22 22"/><path d="M30 4l6 5"/><path d="M22 22l-2 6"/><path d="M20 30l-5-3M20 30l5-3M20 30l-4 5M20 30l4 5M20 30h-6M20 30h6"/>',
    panel: '<rect x="10" y="5" width="28" height="38" rx="2"/><path d="M16 12h16v8H16z"/><path d="M18 12v8M22 12v8M26 12v8M30 12v8"/><path d="M16 27h16M16 32h16M16 37h10"/>',
    ship: '<path d="M4 14h24v20H4z"/><path d="M28 20h8l6 7v7H28"/><circle cx="12" cy="36" r="3.5"/><circle cx="34" cy="36" r="3.5"/>',
  };
  const box = (o) => {
    const m = o.mod ? mod(o.mod) : null, tag = o.tag || m.t, cls = (o.core ? ' core' : m && m.plan ? ' plan' : '') + (o.half ? ' half' : '') + (o.arw ? ' arw' : '');
    return `<div class="fm-c${cls}"${m && m.full ? ` title="${m.full.replace(/"/g, '&quot;')}"` : ''}><svg class="i" viewBox="0 0 48 48" aria-hidden="true">${I[o.i]}</svg>
      <div><h4>${o.n}</h4><span class="t">${tag}</span>${o.p ? `<p>${o.p}</p>` : ''}${o.opt ? `<span class="opt">${o.opt}</span>` : ''}</div></div>`;
  };
  const el = d.createElement('div'); el.className = 'fm';
  el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Xeronest modules in the order a job moves through a shop');
  el.innerHTML = `
    <div class="fm-row fm-r1"><span class="fm-lab">Office</span>
      <div class="fm-stack">${box({ n: 'Leads', mod: 'Leads', i: 'leads', p: 'Find new customers and follow up.', half: true, arw: true })}${box({ n: 'Marketplace', mod: 'Marketplace', i: 'market', p: 'Buyers post RFQs; vetted suppliers bid.', half: true, arw: true })}</div>
      ${box({ n: 'RFQ arrives', tag: 'EMAIL · CORE AND UP', i: 'mail', p: 'By email (picked up from your inbox) or from the Marketplace.', arw: true })}
      <div class="fm-stack fm-q">${box({ n: 'Quote', tag: 'EVERY PLAN', core: true, i: 'quote', p: 'Sheet-metal parts: read, nested, costed. You approve.', half: true, arw: true })}${box({ n: 'Panel', mod: 'Panel', i: 'panel', p: 'Enclosures and boards with hardware and electrical parts.', half: true, arw: true })}</div>
      ${box({ n: 'Order & job card', mod: 'Production', i: 'job', p: 'The customer accepts; the job card is made.' })}
    </div>
    <div class="fm-row fm-r2"><span class="fm-lab">Shop floor</span>
      <div class="fm-stack arw">${box({ n: 'Stock', mod: 'Stock', i: 'stock', half: true })}${box({ n: 'Purchasing', mod: 'Purchasing', i: 'cart', half: true })}<span class="fm-swap"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4 1v10M1 8l3 3 3-3M8 11V1M5 4l3-3 3 3"/></svg>Order if short</span></div>
      <div class="fm-hall arw"><span class="fm-lab">Assets · <b>${mod('Assets').t}</b> · machine costs also feed every quote</span>
        ${box({ n: 'Laser', tag: 'EVERY PLAN', core: true, i: 'laser', p: 'Cut time and cost from your real nests.', arw: true })}
        ${box({ n: 'Bend', mod: 'Bend', i: 'bend', p: 'When a part has bends: read from the drawing and costed.', arw: true })}
        ${box({ n: 'Weld', mod: 'Weld', i: 'weld', p: 'When a job needs it: welding and assembly time.' })}</div>
      ${box({ n: 'Dispatch', mod: 'Production', i: 'ship', p: 'Delivered, signed off, ready to invoice.' })}
    </div>
    <svg class="fm-turn" aria-hidden="true"><path/></svg>
    <div class="fm-key"><span><i class="n"></i>In every plan</span><span><i></i>Available now</span><span><i class="p"></i>In development or planned</span></div>`;
  sec.querySelector('.mwrap').before(el); sec.classList.add('fm-on');
  // the turn from the end of the office row down and back to the start of the shop floor
  const turn = el.querySelector('.fm-turn'), path = turn.querySelector('path');
  const from = el.querySelector('.fm-r1 > .fm-c:last-of-type'), to = el.querySelector('.fm-r2 > .fm-stack');
  const draw = () => {
    const B = el.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const x1 = a.left + a.width / 2 - B.left, y1 = a.bottom - B.top, x2 = b.left + b.width / 2 - B.left, y2 = b.top - B.top, ym = y1 + (y2 - y1) * 0.42;
    turn.setAttribute('width', B.width); turn.setAttribute('height', B.height);
    path.setAttribute('d', `M${x1} ${y1}V${ym - 10}q0 10 -10 10H${x2 + 10}q-10 0 -10 10V${y2 - 9}M${x2 - 5} ${y2 - 9}l5 7 5 -7`);
  };
  draw(); addEventListener('resize', draw); new ResizeObserver(draw).observe(el);
})();
