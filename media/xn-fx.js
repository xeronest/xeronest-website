// Xeronest home page extras (test page only until approved):
//  1. Step tour: "One RFQ email" shows its three real app screens one at a time under three step tabs.
//  2. Live savings calculator: sliders, numbers that roll to the new value, a today-vs-Xeronest time bar.
//     The maths is NOT here: the page's own calculator still does every sum; this file only animates what it writes.
//  3. Factory map: the modules shown on one floor plan; hover or tab to a zone to see that module.
// Phones, small screens and "reduce motion" keep the page exactly as it was (the calculator sliders and the map
// still work there only where noted).
const d = document;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = w => matchMedia(`(min-width: ${w}px)`).matches;

const css = d.createElement('style');
css.textContent = `
/* 1. step tour */
.wft{display:flex;flex-direction:column;gap:22px}
.wft-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.wft-tab{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:8px;padding:18px 20px 20px;border:1px solid #DCE3EE;border-radius:16px;background:#FFFFFF;position:relative;overflow:hidden;transition:border-color .25s,box-shadow .25s,background .25s}
.wft-tab::before{content:"";position:absolute;left:0;top:0;height:3px;width:100%;background:#0066E6;transform:scaleX(0);transform-origin:left}
.wft-tab.on::before{transform:scaleX(var(--p,1))}
.wft-tab .k{font:12px/1 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:#7A8AA6}
.wft-tab b{font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:19px;line-height:1.25;color:#52607A}
.wft-tab.on{border-color:#A9C4F5;background:#F7FAFF;box-shadow:0 18px 40px -28px rgba(1,30,93,.45)}
.wft-tab.on b{color:#011E5D}.wft-tab.on .k{color:#0060D9}
.wft-tab:hover b{color:#011E5D}
.wft-tab:focus-visible{outline:3px solid #9CC3FF;outline-offset:2px}
.wft-cap{margin:0;max-width:880px;font-size:16px;line-height:1.65;color:#52607A;min-height:3.3em}
.wft-frame{border-radius:16px;border:1px solid #1E3350;background:#0D1B2A;box-shadow:0 40px 80px -44px rgba(1,30,93,.65);overflow:hidden}
.wft-bar{display:flex;align-items:center;gap:8px;height:34px;padding:0 14px;background:#0A1626;border-bottom:1px solid #1E3350}
.wft-bar i{width:9px;height:9px;border-radius:50%;background:#26364F}
.wft-bar span{margin-left:10px;font:12px/1 'JetBrains Mono',ui-monospace,monospace;color:#7F93B3}
.wft-view{position:relative;background:#0D1B2A}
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
/* 3. factory map */
#modules.fm-on .mwrap{display:none}
.fm{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:28px;align-items:start}
.fm-plan{background:#FFFFFF;border:1px solid #DCE3EE;border-radius:20px;padding:18px;position:relative}
.fm-plan svg{display:block;width:100%;height:auto;font-family:Inter,system-ui,sans-serif}
.fm-z{cursor:pointer;outline:none}
.fm-z rect.b{fill:#FFFFFF;stroke:#CCD6E4;stroke-width:1.2;transition:fill .3s,stroke .3s}
.fm-z.plan rect.b{stroke-dasharray:6 5}
.fm-z text{fill:#33415C;font-size:19px;font-weight:600;pointer-events:none}
.fm-z text.t{font:500 12.5px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.06em;fill:#7A8AA6}
.fm-z .g{stroke:#B8C4D6;fill:none;stroke-width:1.2;transition:stroke .3s}
.fm-z.on rect.b,.fm-z:hover rect.b,.fm-z:focus-visible rect.b{fill:#EEF4FF;stroke:#0066E6;stroke-width:2}
.fm-z.on text,.fm-z:hover text{fill:#011E5D}.fm-z.on text.t{fill:#0060D9}
.fm-z.on .g,.fm-z:hover .g{stroke:#4D8FEA}
.fm-z:focus-visible rect.b{stroke-width:3}
.fm-fixed rect{fill:#011E5D}.fm-fixed text{fill:#FFFFFF;font-size:19px;font-weight:600}.fm-fixed text.t{fill:#9CC3FF;font:500 12.5px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.06em}
.fm-flow{fill:none;stroke:#0066E6;stroke-width:1.6;stroke-dasharray:4 7;opacity:.55}
.fm-flow.run{animation:fmflow 1.6s linear infinite}@keyframes fmflow{to{stroke-dashoffset:-22}}
.fm-key{display:flex;gap:18px;margin:12px 4px 0;font-size:12px;color:#6B7A93}
.fm-key span{display:flex;align-items:center;gap:6px}.fm-key i{width:18px;height:10px;border-radius:3px;border:1.4px solid #9AA9C0;background:#FFF}.fm-key i.p{border-style:dashed}
.fm-card{padding:0!important;overflow:hidden;display:flex;flex-direction:column;border-radius:20px}
.fm-card .mpic{aspect-ratio:16/10;overflow:hidden}
.fm-card .mpic img{width:100%;height:100%;object-fit:cover;display:block;transition:opacity .35s}
.fm-card .mtxt{padding:22px 24px 26px;display:flex;flex-direction:column;gap:10px}
.fm-card h3{margin:0}
.fm-card .fm-n{font:12px/1 'JetBrains Mono',ui-monospace,monospace;color:#7A8AA6}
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
  const box = d.createElement('div'); box.className = 'wft';
  box.innerHTML = `<div class="wft-tabs" role="tablist" aria-label="How a quote is made">${data.map((x, i) =>
      `<button type="button" class="wft-tab" role="tab" id="wft-t${i}" aria-controls="wft-panel" aria-selected="false" tabindex="-1"><span class="k">${x.k}</span><b>${x.h}</b></button>`).join('')}</div>
    <div id="wft-panel" role="tabpanel"><p class="wft-cap"></p>
    <div class="wft-frame"><div class="wft-bar" aria-hidden="true"><i></i><i></i><i></i><span>app.xeronest.com · demo workspace</span></div><div class="wft-view"></div></div></div>`;
  rows[0].before(box);
  const tabs = [...box.querySelectorAll('.wft-tab')], cap = box.querySelector('.wft-cap'), view = box.querySelector('.wft-view'), panel = box.querySelector('[role=tabpanel]');
  data.forEach(x => { x.img.loading = 'eager'; view.appendChild(x.img); });
  rows.forEach(r => r.remove());
  // the frame keeps the tallest screen's shape, so switching steps never moves the page below
  view.style.aspectRatio = '1 / ' + Math.max(...data.map(x => +x.img.getAttribute('height') / +x.img.getAttribute('width')));
  let cur = -1;
  const set = n => {
    cur = n;
    tabs.forEach((t, k) => { t.classList.toggle('on', k === n); t.setAttribute('aria-selected', k === n); t.tabIndex = k === n ? 0 : -1; t.style.setProperty('--p', 1); });
    data.forEach((x, k) => { x.img.classList.toggle('on', k === n); x.img.setAttribute('aria-hidden', k !== n); });
    cap.textContent = data[n].p; panel.setAttribute('aria-labelledby', tabs[n].id);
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

// ---------- 3. factory map ----------
(function factory() {
  const sec = d.getElementById('modules'), cards = sec ? [...sec.querySelectorAll('.mcard')] : [];
  if (cards.length !== 9 || !wide(980)) return;
  const info = cards.map(c => ({
    name: c.querySelector('h3').firstChild.textContent.trim(),
    tag: c.querySelector('h3 .mono')?.textContent.trim() || '',
    text: c.querySelector('.mtxt p')?.textContent.trim() || '',
    img: c.querySelector('img'), planned: c.style.borderStyle === 'dashed'
  }));
  const by = n => info.findIndex(i => i.name === n);
  // zones on a simple shop floor plan (SVG units, 900 x 430)
  const Z = [
    ['Leads', 20, 20, 196, 104, 'office'], ['Marketplace', 232, 20, 196, 104, 'office'], ['Purchasing', 684, 20, 196, 104, 'office'],
    ['Stock', 20, 148, 160, 262, 'racks'], ['Assets', 196, 148, 468, 262, 'floor'],
    ['Panel', 680, 148, 200, 120, 'panel'], ['Production', 680, 284, 200, 126, 'dispatch'],
  ];
  const IN = [['Bend', 370, 204, 136, 176, 'brake'], ['Weld', 518, 204, 132, 176, 'weld']];
  if ([...Z, ...IN].some(z => by(z[0]) < 0)) return;
  const glyph = (k, x, y, w, h) => {
    const cx = x + w / 2, cy = y + h / 2 + 14;
    if (k === 'racks') return [0, 1, 2, 3, 4].map(i => `<path class="g" d="M${x + 24} ${y + 70 + i * 34}h${w - 48}"/>`).join('');
    if (k === 'office') return `<path class="g" d="M${x + 18} ${y + 78}h${w - 36}M${x + 18} ${y + 90}h${(w - 36) * 0.6}"/>`;
    if (k === 'brake') return `<path class="g" d="M${cx - 44} ${cy - 20}h88M${cx - 34} ${cy - 20}l34 24 34-24M${cx - 50} ${cy + 26}h100"/>`;
    if (k === 'weld') return `<path class="g" d="M${cx - 30} ${cy + 20}h60M${cx} ${cy + 20}v-30l22-22M${cx + 18} ${cy - 36}l8 8"/>`;
    if (k === 'panel') return `<rect class="g" x="${x + w - 62}" y="${y + 60}" width="44" height="46" rx="3"/><path class="g" d="M${x + w - 52} ${y + 72}h24M${x + w - 52} ${y + 82}h24M${x + w - 52} ${y + 92}h14"/>`;
    if (k === 'dispatch') return `<path class="g" d="M${cx - 50} ${y + 98}h100M${cx - 40} ${y + 98}v-26h36v26M${cx + 6} ${y + 98}v-34h34v34"/>`;
    return '';
  };
  const zone = ([n, x, y, w, h, k]) => {
    const i = by(n), it = info[i];
    return `<g class="fm-z${it.planned ? ' plan' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${n}: ${it.tag.toLowerCase()}">
      <rect class="b" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>${glyph(k, x, y, w, h)}
      <text x="${x + 14}" y="${y + 30}">${n}</text><text class="t" x="${x + 14}" y="${y + 50}">${it.tag}</text></g>`;
  };
  const laser = `<g class="fm-fixed" aria-hidden="true"><rect x="212" y="204" width="146" height="176" rx="10"/>
    <text x="226" y="234">Laser</text><text class="t" x="226" y="254">EVERY PLAN</text>
    <path d="M232 340h106M240 340v-56M330 340v-56M236 284h98M285 284v26" stroke="#4D8FEA" stroke-width="1.4" fill="none"/></g>`;
  const quote = `<g class="fm-fixed" aria-hidden="true"><rect x="444" y="20" width="224" height="104" rx="12"/>
    <text x="458" y="50">Quote</text><text class="t" x="458" y="70">EVERY PLAN · START HERE</text></g>`;
  const flow = `<path class="fm-flow" d="M556 124V136H782V148M782 268V284M680 347H664M556 136H100V148M180 290H212"/>`;
  const box = d.createElement('div'); box.className = 'fm';
  box.innerHTML = `<div class="fm-plan"><svg viewBox="0 0 900 430" role="group" aria-label="Xeronest modules on a factory floor plan">
      ${Z.filter(z => z[0] !== 'Assets').map(zone).join('')}${zone(Z[4])}${laser}${IN.map(zone).join('')}${quote}${flow}</svg>
      <div class="fm-key"><span><i></i>Available now</span><span><i class="p"></i>In development or planned</span><span style="margin-left:auto">Hover or tab to a zone</span></div></div>
    <div class="card fm-card" aria-live="polite"><div class="mpic"><img alt="" width="640" height="480"></div>
      <div class="mtxt"><p class="fm-n"></p><h3></h3><p></p></div></div>`;
  // the Assets zone sits under Laser, Bend and Weld: draw it first so the machines are on top
  const svg = box.querySelector('svg'), assets = svg.querySelector(`.fm-z[data-i="${by('Assets')}"]`);
  svg.insertBefore(assets, svg.firstChild);
  sec.querySelector('.mwrap').before(box); sec.classList.add('fm-on');
  const zones = [...svg.querySelectorAll('.fm-z')], card = box.querySelector('.fm-card'), img = card.querySelector('img');
  const order = ['Leads', 'Marketplace', 'Purchasing', 'Stock', 'Assets', 'Bend', 'Weld', 'Panel', 'Production'].map(by);
  let cur = -1;
  const show = i => {
    if (i === cur) return; cur = i; const it = info[i];
    zones.forEach(z => z.classList.toggle('on', +z.dataset.i === i));
    img.src = it.img.currentSrc || it.img.src; img.alt = it.img.alt; img.style.objectPosition = it.img.style.objectPosition || '50% 50%';
    card.querySelector('.fm-n').textContent = `${order.indexOf(i) + 1} of ${order.length}`;
    card.querySelector('h3').innerHTML = `${it.name} <span class="mono" style="font-size:11px;letter-spacing:.1em;color:#0060D9;margin-left:6px">${it.tag}</span>`;
    card.querySelector('.mtxt p:last-child').textContent = it.text;
    card.style.borderStyle = it.planned ? 'dashed' : '';
  };
  let held = false, timer = 0, k = 0;
  const hold = i => { held = true; clearInterval(timer); show(i); };
  zones.forEach(z => {
    const i = +z.dataset.i;
    z.addEventListener('mouseenter', () => hold(i)); z.addEventListener('focus', () => hold(i)); z.addEventListener('click', () => hold(i));
    z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hold(i); } });
  });
  show(order[0]);
  if (reduce) return;
  svg.querySelector('.fm-flow').classList.add('run');
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting && !held) timer = setInterval(() => { k = (k + 1) % order.length; show(order[k]); }, 2600);
  }, { threshold: 0.35 }).observe(box);
})();
