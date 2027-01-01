// Public demo workspace: the welcome, the guided tour of one job and the closing offer (Bryan, 1 Jan 2027, option A).
// Only demo visitors load this file (app.js xnDemoBar). Nothing here writes to the server: the actions are played on this screen.
// The pictures are real screens of one sample job (FQ-000030, 60 x MB-450 for Copperline HVAC). Cost, markup and tax are that job's own.
const IMG = new URL('./media/demo/', import.meta.url).href;
const JOB = { material: 315.96, bending: 175, cutting: 37.83, qty: 60, tax: .07, rule: 30 };
const COST = JOB.material + JOB.bending + JOB.cutting;
const usd = n => (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const cents = n => Math.round(n * 100) / 100;
const price = m => { const sell = cents(COST * (1 + m / 100)), tax = cents(sell * JOB.tax); return { sell, tax, total: cents(sell + tax), each: sell / JOB.qty, profit: cents(sell - COST), margin: (sell - COST) / sell * 100 }; };

// hot: the real button on the picture [left, top, width, height] in %. phone: the part of the picture a narrow screen shows.
const STEPS = [
  { n: 'Email', h: 'A request has just arrived', p: 'Ben Russo at Copperline HVAC needs 60 mounting channels, cut and bent. His drawing is attached.', do: 'Press “Open quote”. Xeronest has already started it.', img: 't7-inbox', r: [1400, 1115], hot: [2.5, 17, 24.6, 7.2], hl: 'Open quote FQ-000030', phone: [0, 0, 84, 86] },
  { n: 'Read', h: 'Watch it read the drawing', p: 'Nobody types this in. Each value shows the words, or the line in the drawing, it was read from.', img: 'part-read', r: [2160, 713], phone: [36.2, 0, 35.4, 100], next: 'Check the part', read: [[16.8, 12, 'Part number', 'MB-450, from the file name'], [28.8, 16, 'Material', 'Mild steel, from the email'], [44.8, 15.8, 'Thickness', '11 gauge is 3.038 mm'], [60.6, 12, 'Supply condition', 'Hot rolled, the standard for this sheet'], [72.6, 16.2, 'Quantity', '60, from “quote 60 off”'], [88.8, 11.2, 'Bends', '2, from the drawing']] },
  { n: 'Check', h: 'You check the part', p: 'The drawing is cleaned and checked before it can cost you a sheet.', do: 'Press the numbers.', img: 't8-draw', r: [1600, 1003], phone: [0, 12, 70, 58], next: 'Nest the parts', spots: [[3, 21, 94, 5.5, 'Bend line', 'Both bends are 90° up. The small notch at each end shows the operator where to bend.', 'm'], [11, 31.5, 4, 7.5, 'Hole', 'Four holes and two slots. Every closed shape is counted.'], [33, 46.5, 34.5, 7, 'Slots', 'No open ends and no double lines, so the laser can cut it as it is.', 'm']] },
  { n: 'Nest', h: 'Put 60 parts on the steel', p: 'Your price is only right if you know how much steel the job uses. So it is nested before it is priced.', do: 'Press “Nest 60 parts”.', img: 'p7-nesting', r: [1400, 1040], phone: [0, 0, 100, 100], start: 'Nest 60 parts', after: { img: 't8-nest', r: [1600, 828], phone: [0, 8, 70, 66], h: 'Two sheets, and the first is 92.4% full', p: '33 parts on sheet 1 and 27 on sheet 2. It tried several layouts and kept the best.' }, next: 'See the price' },
  { n: 'Price', h: 'Set your margin', p: 'This is what the job costs the shop, from its own machines, steel and rates. What you add is up to you.', do: 'Move the slider and watch the price.', calc: 1, next: 'Make the quote' },
  { n: 'Quote', h: 'One yes from you', p: 'The quote, its PDF and the reply to Ben are ready. Nothing goes out until a person approves it.', do: 'Press “Approve for customer”.', img: 't8-approve', r: [1600, 427], hot: [1.8, 31, 18.8, 11], hl: 'Approve for customer, send quote', phone: [0, 20, 46, 78], after: { img: 't7-send', r: [1300, 594], phone: [0, 0, 74, 100], h: 'The reply is written', p: 'It answers Ben’s own email, from your address, with the PDF attached.', send: 'Send the quote', said: 'Sent, for practice only. No email left this demo.' }, next: 'Be the customer' },
  { n: 'Accept', h: 'Now you are the customer', p: 'This is what Ben opens: the parts, the price and one button.', do: 'Press “Accept quote & place order”.', img: 't7-portal', r: [1500, 303], hot: [83.6, 10, 15.2, 16], hl: 'Accept quote and place order', phone: [58, 0, 42, 100], said: 'Order ORD-0008 is placed.', next: 'See the job cards' },
  { n: 'Job cards', h: 'The job cards make themselves', p: 'The moment Ben accepts, the price is locked and job cards <span style="white-space:nowrap">J-0008-L</span> and <span style="white-space:nowrap">J-0008-D</span> are ready for the floor.', do: 'Press the numbers to see what changed.', img: 'q8-locked', r: [1600, 345], phone: [0, 0, 62, 100], next: 'Go to the laser', spots: [[1.9, 4, 25, 12, 'Price locked', 'The price can’t drift after the customer has said yes.'], [3, 60, 28.5, 11, 'Accepted', 'The office sees where the order stands.'], [79.5, 59, 19, 28, 'Released', 'The shop can start. Nobody walked a folder to the floor.', 'l']] },
  { n: 'Shop floor', h: 'You are at the laser', p: 'The tablet says which sheet to load and which settings to start from.', do: 'Press “Start cutting”.', img: 'dl8-station', r: [1290, 820], hot: [1.6, 32, 97, 14], hl: 'Start cutting', phone: [0, 0, 100, 62], after: { img: 't7-bend', r: [1600, 1157], phone: [32, 26, 68, 74], h: 'Then the press brake', p: 'Bend 2 first, then bend 1. The order was checked against the shop’s own punch and die: no crashes.' }, next: 'Hand the parts over' },
  { n: 'Dispatch', h: 'Copperline has come to collect', p: 'Count the pile at the dispatch tablet, then let the driver sign.', sign: 1 },
];
const CSS = `
:host{all:initial}*{box-sizing:border-box}
dialog{border:0;padding:0;margin:0;max-width:none;max-height:none;background:#0B1426;color:#EAF1FF;font:400 16px/1.55 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
dialog::backdrop{background:rgba(5,11,24,.82)}
h1,h2,h3{font-family:'Space Grotesk',Inter,sans-serif;font-weight:600;line-height:1.15;margin:0;text-wrap:balance;color:#fff}p{margin:0}
button,a.b{font:600 15px/1.2 Inter,system-ui,sans-serif;cursor:pointer}
.b{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 20px;border-radius:11px;border:1px solid #3A548C;background:#18294D;color:#fff;text-decoration:none;box-shadow:0 2px 0 #060D1C;transition:transform .1s,background .15s}
.b:hover{background:#203560}.b:active{transform:translateY(2px);box-shadow:none}.b.p{background:#0066E6;border-color:#0066E6;box-shadow:0 2px 0 #00409A}.b.p:hover{background:#0A70F0}.b:disabled{opacity:.45;cursor:default}
:focus-visible{outline:3px solid #4DA3FF;outline-offset:2px}:focus:not(:focus-visible),[tabindex="-1"]:focus-visible{outline:0}
.wel{margin:auto;width:min(640px,calc(100vw - 32px));border:1px solid #2C4374;border-radius:18px;background:#132140;overflow:hidden}
.wel .pic{display:block;width:100%;height:210px;object-fit:cover;object-position:0 42%;border-bottom:1px solid #2C4374}.wel .in{padding:30px 34px 32px}.wel h1{font-size:33px}.wel p{margin-top:14px;color:#C6D3EC;font-size:17px}.wel .go{color:#fff;font-weight:600}
.row{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}.fine{font-size:14px!important;color:#9FB2D6!important}
.tour{width:100vw;height:100vh;height:100dvh;overflow:hidden}.tour[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}
.top{display:flex;align-items:center;gap:22px;padding:12px 22px;border-bottom:1px solid #22345E;background:#0F1B33;min-width:0}.top b{font-weight:600;white-space:nowrap}
.rail{display:flex;gap:5px;flex:1;min-width:0;list-style:none;margin:0;padding:0}.rail li{flex:1;min-width:0}.rail button{display:block;width:100%;background:none;border:0;padding:9px 0 5px;text-align:left;color:#9FB2D6;font-weight:500;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rail button::before{content:"";display:block;height:4px;border-radius:2px;background:#2C4374;margin-bottom:7px}.rail .d button::before{background:#2E6FCB}.rail .c button{color:#fff;font-weight:600}.rail .c button::before{background:#4DA3FF}.rail button:disabled{cursor:default}
.top .b{min-height:42px;padding:8px 15px;font-size:14px;white-space:nowrap}
.body{display:grid;grid-template-columns:minmax(300px,380px) minmax(0,1fr);min-height:0}
.say{padding:34px 30px;overflow:auto;display:flex;flex-direction:column;align-items:flex-start;border-right:1px solid #22345E}.say .k{color:#4DA3FF;font-size:14px;font-weight:600;margin-bottom:10px}.say h2{font-size:30px}.say .t{margin-top:14px;color:#C6D3EC;font-size:17px}.say .do{margin-top:20px;font-weight:600;color:#fff}.say .row{margin-top:26px}
.list{list-style:none;margin:20px 0 0;padding:0;width:100%}.list li{display:flex;gap:10px;padding:8px 0;border-top:1px solid #22345E;opacity:0;transition:opacity .3s;font-size:15px;color:#C6D3EC}.list li.on{opacity:1}.list b{color:#fff;font-weight:600;min-width:128px;flex:none}
.note{margin-top:20px;padding:14px 16px;background:#132140;border:1px solid #2C4374;border-radius:12px;width:100%}.note b{display:block;color:#fff}.note[hidden]{display:none}
.stage{display:grid;place-items:center;padding:28px;min-height:0;min-width:0;overflow:auto;background:#0B1426}
.wrap{width:100%}.shot{position:relative;margin:0 auto;border:1px solid #2C4374;border-radius:12px;overflow:clip;background:#101c2c;max-width:100%}.shot img{position:absolute;display:block;max-width:none}.shot .dim{position:absolute;inset:0;background:rgba(8,15,31,.72);display:grid;place-items:center}
.cap{margin-top:12px;color:#9FB2D6;font-size:14px;text-align:center}
.hot{position:absolute;padding:0;border:3px solid #4DA3FF;border-radius:10px;background:rgba(77,163,255,.14);animation:ring 1.5s ease-in-out infinite}.hot:hover{background:rgba(77,163,255,.28)}@keyframes ring{50%{outline:7px solid rgba(77,163,255,.28);outline-offset:0}}
.num{position:absolute;padding:0;border:2px solid #4DA3FF;border-radius:8px;background:rgba(77,163,255,.08)}.num i{position:absolute;left:calc(100% + 7px);top:50%;margin-top:-15px;width:30px;height:30px;border-radius:9px;background:#0066E6;color:#fff;display:grid;place-items:center;font-style:normal;font-size:15px}.num.m i{left:calc(50% - 15px)}.num.l i{left:-38px}.num.ok i{background:#17794C}.num.on{background:rgba(77,163,255,.24);border-color:#fff}
.veil{position:absolute;background:#18252e;transition:opacity .35s}.veil.off{opacity:0}
.card{width:min(620px,100%);background:#132140;border:1px solid #2C4374;border-radius:16px;padding:28px 30px}.card h3{font-size:22px}.ln{display:flex;justify-content:space-between;gap:16px;padding:10px 0;border-top:1px solid #22345E;color:#C6D3EC}.ln b{color:#fff;font-weight:600;font-variant-numeric:tabular-nums}.ln:first-of-type{margin-top:16px}
.sl{display:block;margin-top:22px;font-weight:600;color:#fff}.sl span{float:right;font-size:22px;font-family:'Space Grotesk',Inter,sans-serif}.sl input{display:block;width:100%;height:44px;margin:4px 0 0;accent-color:#0071FC;cursor:pointer}
.tot{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:8px}.tot div{background:#0F1B33;border-radius:12px;padding:14px 16px;color:#9FB2D6;font-size:14px}.tot b{display:block;font:600 27px/1.2 'Space Grotesk',Inter,sans-serif;color:#fff;font-variant-numeric:tabular-nums}
.big{font:600 52px/1.1 'Space Grotesk',Inter,sans-serif;color:#fff;margin:16px 0}.big small{font:400 18px Inter,sans-serif;color:#9FB2D6}canvas{display:block;width:100%;height:auto;margin-top:16px;border-radius:12px;background:#F4F7FB;touch-action:none;cursor:crosshair}
.end{grid-column:1/-1;display:grid;place-items:center;padding:28px;overflow:auto}.end>div{max-width:820px}.end h2{font-size:clamp(32px,4.4vw,54px)}.end .l{margin-top:18px;font-size:20px;color:#C6D3EC;max-width:36em}.end .o{margin-top:30px;font:600 25px/1.3 'Space Grotesk',Inter,sans-serif;color:#fff}.end .b{min-height:54px;font-size:16px;padding:12px 24px}.end .fine{margin-top:16px}.end .fine a{color:#8CC4FF}
@media(max-width:1180px){.rail button{font-size:0;padding-bottom:0}.top .who{display:none}}
@media(max-width:820px){.wel .pic{height:130px}.wel .in{padding:22px 20px 24px}.wel h1{font-size:26px}.wel p{font-size:16px}.top{gap:12px;padding:9px 12px}.rail{gap:3px}.top .b{padding:8px 12px;font-size:13px}.body{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;overflow:auto;align-content:start}.say{border:0;padding:18px 16px 6px;overflow:visible}.say h2{font-size:24px}.say .t{margin-top:8px;font-size:16px}.say .do{margin-top:10px}.say .row{margin-top:14px}.say .row .b{flex:1}.stage{padding:12px 12px 28px;overflow:visible}.card{padding:20px 18px}.tot{grid-template-columns:repeat(2,minmax(0,1fr))}.list li{padding:5px 0;font-size:14px}.list b{min-width:112px}.note{margin-top:12px;padding:11px 13px}.num i{width:26px;height:26px;margin-top:-13px}.end{place-items:start}.row .b{flex:1 1 auto}}
@media(max-width:820px) and (min-width:1px){.shot.w .hot{border-width:2px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}`;

export function mountDemo({ leaveTo, currency }) {
  if (document.getElementById('xn-demo-tour')) return null;
  const host = document.createElement('div'); host.id = 'xn-demo-tour'; document.body.appendChild(host);
  const root = host.attachShadow({ mode: 'open' }); root.innerHTML = `<style>${CSS}</style><dialog class="wel" aria-labelledby="wh"></dialog><dialog class="tour" aria-label="Guided tour of one job"></dialog>`;
  const wel = root.querySelector('.wel'), tour = root.querySelector('.tour'), $ = s => tour.querySelector(s);
  const mine = () => leaveTo('https://app.xeronest.com/start-trial.html');
  let at = 0, far = 0, token = 0, count = 0, markup = JOB.rule;
  const small = () => innerWidth <= 820;
  const pre = n => { const s = STEPS[n]; for (const x of [s, s?.after]) if (x?.img) new Image().src = IMG + x.img + '.jpg'; };

  // ---------- a real screen, cut to the part that matters on a phone
  function shot(x, extra = '') {
    const c = small() ? x.phone : [0, 0, 100, 100], [W, H] = x.r, w = W * c[2] / 100, h = H * c[3] / 100;
    const box = b => `left:${(b[0] - c[0]) / c[2] * 100}%;top:${(b[1] - c[1]) / c[3] * 100}%;width:${b[2] / c[2] * 100}%;height:${b[3] / c[3] * 100}%`;
    return { box, html: `<div class="wrap"><div class="shot" style="aspect-ratio:${w}/${h};width:min(100%,${Math.round(w)}px,calc(${(w / h).toFixed(4)}*${small() ? '60vh' : '(100dvh - 170px)'}))"><img src="${IMG + x.img}.jpg" alt="" style="width:${10000 / c[2]}%;left:${-c[0] / c[2] * 100}%;top:${-c[1] / c[3] * 100}%">${extra}</div><p class="cap">Real Xeronest screen, sample job in US dollars</p></div>` };
  }
  const say = (s, more = '', btn = '') => { $('.say').innerHTML = `<p class="k">Step ${at + 1} of ${STEPS.length}</p><h2 tabindex="-1">${s.h}</h2><p class="t">${s.p}</p>${s.do ? `<p class="do">${s.do}</p>` : ''}${more}<div class="note" role="status" hidden></div><div class="row">${btn}</div>`; };
  const note = (b, t = '') => { const n = $('.note'); n.hidden = false; n.innerHTML = `<b>${b}</b>${t}`; };
  const nextBtn = (t, p = true) => `<button type="button" class="b${p ? ' p' : ''}" data-next>${t}</button>`;
  const swap = (t, p = true) => { $('.say .row').innerHTML = nextBtn(t, p); };

  function show(n, focus = true) {
    at = n; far = Math.max(far, n); const my = ++token, s = STEPS[n], live = () => my === token && tour.open;
    $('.body').innerHTML = '<section class="say"></section><section class="stage"></section>'; rail(); pre(n + 1); const st = $('.stage');
    if (s.calc) { calc(s); }
    else if (s.sign) { say(s); dispatch(st); }
    else if (s.read) {
      const q = shot(s); say(s, `<ol class="list">${s.read.map(r => `<li><b>${r[2]}</b><span>${r[3]}</span></li>`).join('')}</ol>`, nextBtn(s.next, false)); st.innerHTML = shot(s, s.read.map(r => `<span class="veil" style="${q.box([36.6, r[0], 63, r[1]])}"></span>`).join('')).html;
      const quick = matchMedia('(prefers-reduced-motion: reduce)').matches; s.read.forEach((r, i) => setTimeout(() => { if (!live() || at !== n) return; st.querySelectorAll('.veil')[i]?.classList.add('off'); tour.querySelectorAll('.list li')[i]?.classList.add('on'); if (i === s.read.length - 1) swap(s.next); }, quick ? 0 : 700 + i * 620));
    } else if (s.spots) {
      const q = shot(s), seen = new Set(), c = small() ? s.phone : [0, 0, 100, 100], spots = s.spots.filter(p => p[0] + 4 < c[0] + c[2] && p[1] + 2 < c[1] + c[3] && p[0] + p[2] > c[0]); say(s, '', nextBtn(s.next, false)); st.innerHTML = shot(s, spots.map((p, i) => `<button type="button" class="num ${p[6] || ''}" data-i="${i}" aria-label="${i + 1}: ${p[4]}" style="${q.box(p)}"><i>${i + 1}</i></button>`).join('')).html;
      st.onclick = e => { const b = e.target.closest('.num'); if (!b) return; const i = +b.dataset.i; seen.add(i); st.querySelectorAll('.num').forEach(x => x.classList.toggle('on', x === b)); b.classList.add('ok'); note(spots[i][4], spots[i][5]); if (seen.size === spots.length) { const r = $('.say .row'); if (!r.querySelector('.p')) swap(s.next); } };
    } else if (s.start) {
      say(s); st.innerHTML = shot(s, `<div class="dim"><button type="button" class="b p" data-run>${s.start}</button></div>`).html;
      st.querySelector('[data-run]').onclick = () => { st.querySelector('.dim').remove(); $('.do').textContent = 'Trying layouts…'; setTimeout(() => { if (live() && at === n) after(s, st); }, 2200); };
    } else {
      const q = shot(s); say(s); st.innerHTML = shot(s, `<button type="button" class="hot" aria-label="${s.hl}" style="${q.box(s.hot)}"></button>`).html;
      st.querySelector('.hot').onclick = e => { if (s.after) return after(s, st); if (s.next) { e.currentTarget.remove(); $('.do')?.remove(); note(s.said, 'Xeronest made the order and told the shop.'); swap(s.next); $('[data-next]').focus(); } else show(n + 1); };
    }
    if (focus) $('h2')?.focus({ preventScroll: true }); $('.body').scrollTop = 0;
  }
  function after(s, st) {
    const a = s.after; say({ h: a.h, p: a.p }, '', a.send ? `<button type="button" class="b p" data-send>${a.send}</button>` : nextBtn(s.next)); st.innerHTML = shot(a).html; $('h2').focus({ preventScroll: true }); $('.body').scrollTop = 0;
    const b = $('[data-send]'); if (b) b.onclick = () => { note(a.said); swap(s.next); $('[data-next]').focus(); };
  }
  function calc(s) {
    say(s, '', nextBtn(s.next)); $('.stage').innerHTML = `<div class="card"><h3>60 × MB-450 mounting channel</h3><div class="ln"><span>Material, 2 sheets</span><b>${usd(JOB.material)}</b></div><div class="ln"><span>Bending</span><b>${usd(JOB.bending)}</b></div><div class="ln"><span>Laser cutting</span><b>${usd(JOB.cutting)}</b></div><div class="ln"><span>What it costs the shop</span><b>${usd(COST)}</b></div><label class="sl">Your markup <span></span><input type="range" min="0" max="80" step="1" value="${markup}"></label><div class="tot" aria-live="polite"><div><b data-a></b>your price</div><div><b data-b></b>you make</div><div><b data-c></b>margin</div></div><p class="fine" style="margin-top:14px"></p></div>`;
    const i = $('.sl input'), run = () => { markup = +i.value; const x = price(markup); $('.sl span').textContent = markup + '%'; $('[data-a]').textContent = usd(x.sell); $('[data-b]').textContent = usd(x.profit); $('[data-c]').textContent = x.margin.toFixed(1) + '%'; $('.card .fine').textContent = `${usd(x.each)} each. With 7% sales tax the customer pays ${usd(x.total)}.` + (markup === JOB.rule ? '' : ' The tour carries on with this shop’s own 30%.'); i.setAttribute('aria-valuetext', `${markup}% markup, price ${usd(x.sell)}`); };
    i.oninput = run; run();
  }
  function dispatch(st) {
    const cap = '<p class="cap">Practice version of the dispatch tablet. Nothing is kept.</p>'; count = 0;
    const pile = () => { const c = count; st.innerHTML = `<div style="width:min(620px,100%)"><div class="card"><h3>Count the pile</h3><p style="margin-top:8px;color:#C6D3EC">12 channels to a layer. Press once for each layer.</p><p class="big">${c} <small>of 60</small></p><button type="button" class="b p">${c < 60 ? 'Count a layer' : 'All here'}</button></div>${cap}</div>`; const b = st.querySelector('.b'); b.onclick = () => { if (count < 60) { count += 12; pile(); st.querySelector('.b').focus(); } else pad(); }; };
    const pad = () => { st.innerHTML = `<div style="width:min(620px,100%)"><div class="card"><h3>Sign for 60 of 60</h3><p style="margin-top:8px;color:#C6D3EC">Use the mouse or your finger.</p><canvas width="900" height="260" aria-label="Signature box"></canvas><div class="row"><button type="button" class="b p" data-ok disabled>Received in good order</button><button type="button" class="b" data-skip>Skip signing</button></div></div>${cap}</div>`;
      const k = st.querySelector('canvas'), g = k.getContext('2d'); g.strokeStyle = '#0050c8'; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; let d = false, len = 0, px, py; const pos = e => { const r = k.getBoundingClientRect(); return [(e.clientX - r.left) * 900 / r.width, (e.clientY - r.top) * 260 / r.height]; };
      k.onpointerdown = e => { d = true; k.setPointerCapture(e.pointerId); [px, py] = pos(e); }; k.onpointermove = e => { if (!d) return; const [x, y] = pos(e); g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); len += Math.hypot(x - px, y - py); px = x; py = y; if (len > 120) st.querySelector('[data-ok]').disabled = false; }; k.onpointerup = k.onpointercancel = () => d = false;
      st.querySelector('[data-ok]').onclick = st.querySelector('[data-skip]').onclick = end; };
    pile();
  }
  function end() {
    token++; at = STEPS.length; rail(); $('.body').innerHTML = `<section class="end"><div><h2 tabindex="-1">You’ve just taken a job from inbox to production.</h2><p class="l">Now imagine doing that with your own customers, your own machines and your own prices.</p><p class="o">Make it yours for 60 days.<br>Not happy? Give it back.</p><div class="row"><button type="button" class="b p" data-mine>Make it mine for 60 days</button><button type="button" class="b" data-close>Continue exploring</button></div><p class="fine">No credit card required. <a href="mailto:info@xeronest.com?subject=Xeronest%20live%20demo%20request">Or book a live demo with us</a></p></div></section>`; $('h2').focus({ preventScroll: true });
  }
  function rail() { tour.querySelectorAll('.rail li').forEach((l, i) => { l.className = i === at ? 'c' : i < at ? 'd' : ''; const b = l.firstChild; b.disabled = i > far; b.setAttribute('aria-current', i === at ? 'step' : 'false'); }); }
  tour.onclick = e => { if (e.target.closest('[data-next]')) show(at + 1); else if (e.target.closest('[data-mine]')) mine(); else if (e.target.closest('[data-close]')) tour.close(); else { const r = e.target.closest('[data-r]'); if (r && !r.disabled) show(+r.dataset.r); } };
  let was = small(); addEventListener('resize', () => { if (tour.open && was !== small() && at < STEPS.length && !STEPS[at].calc && !STEPS[at].sign) show(at, false); was = small(); });
  function start() { if (wel.open) wel.close(); far = 0; markup = JOB.rule; tour.innerHTML = `<div class="top"><b class="who">Your demo job</b><ol class="rail">${STEPS.map((s, i) => `<li><button type="button" data-r="${i}" aria-label="Step ${i + 1}: ${s.n}">${s.n}</button></li>`).join('')}</ol><button type="button" class="b p" data-mine>Make it mine</button><button type="button" class="b" data-close>Close</button></div><div class="body"></div>`; if (!tour.open) tour.showModal(); show(0); }
  function welcome() {
    pre(0); wel.innerHTML = `<img class="pic" src="${IMG}t8-nest.jpg" alt=""><div class="in"><h1 id="wh">Welcome to your virtual factory.</h1><p>Your machines are running, your customers are waiting, and a new quote request has just arrived.</p><p class="go">Let’s turn it into your next order.</p><div class="row"><button type="button" class="b p" data-go autofocus>Show me how</button><button type="button" class="b" data-look>Let me explore</button></div><p class="fine">The tour takes about 3 minutes. Everything here is sample data, and nothing you do is saved.</p></div>`;
    wel.querySelector('[data-go]').onclick = start; wel.querySelector('[data-look]').onclick = () => wel.close(); wel.showModal();
  }
  return { start, welcome, mine };
}
