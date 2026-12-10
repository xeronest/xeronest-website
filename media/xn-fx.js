// Xeronest home page extras (test page only until approved):
//  1. Step tour: "One RFQ email" shows its three real app screens one at a time under three step tabs.
//  2. Live savings calculator: sliders, numbers that roll to the new value, a today-vs-Xeronest time bar.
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
