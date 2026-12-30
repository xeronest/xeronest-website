// Xeronest website: motion layer (test pages only until Bryan approves). 30 Dec 2026.
// Seven effects from the "$500 vs $20,000 website" reel, kept subtle and tied to real content:
//  1. Section transitions  - headings wipe up into view, eyebrows draw a short line, the grey Modules band opens out.
//  2. Page transitions     - CSS only (@view-transition in each page's <head>); this file adds nothing for it.
//  3. Parallax             - the workflow app screens drift a little slower than their text.
//  4. Scroll animations    - the six workflow steps light up in order as the list passes, with a filling line.
//  5. Cursor interactions  - main buttons lean toward the pointer, cards tilt a few degrees, a "View larger" tag
//                            follows the pointer over app screens.
//  6. Media showcase       - click any real app screen to see it full size; arrows / keys move through all of them.
//  7. Micro interactions   - button press, nav underline, smooth FAQ open, focus rings.
// Rules: nothing here changes text, numbers or prices; nothing moves the layout (transforms and clip-path only);
// "reduce motion" switches every animation off (the showcase still works, without animation); the pointer effects
// run only with a mouse on screens 1024 px and wider. Never glow (taste log 2026-12-08).
(function () {
  'use strict';
  var d = document, root = d.documentElement, W = window;
  var reduce = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = W.matchMedia && matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches;
  root.classList.add('xm');
  if (!reduce) root.classList.add('xm-anim');
  if (fine && !reduce) root.classList.add('xm-fine');

  var css = [
    /* 1. section transitions */
    /* the heading itself stays unclipped so the page's reveal still sees it; its words sit in one span that wipes up */
    '.xm-anim section .h2.rv{opacity:1;transform:none}',
    '.xm-anim section .h2 .xm-w{display:block;clip-path:inset(-12% -2% 100% -2%);transform:translateY(.35em);transition:clip-path .95s cubic-bezier(.2,.75,.2,1),transform .95s cubic-bezier(.2,.75,.2,1);transition-delay:var(--d,0ms)}',
    '.xm-anim section .h2.rv.in .xm-w{clip-path:inset(-12% -2% -22% -2%);transform:none}',
    '.xm-anim section .eb{position:relative}',
    '.xm-anim section .eb.rv::before{content:"";display:inline-block;vertical-align:middle;height:2px;width:0;margin-right:0;background:#0066E6;border-radius:2px;transition:width .6s cubic-bezier(.2,.75,.2,1) .15s,margin-right .6s cubic-bezier(.2,.75,.2,1) .15s}',
    '.xm-anim section .eb.rv.in::before{width:22px;margin-right:10px}',
    '.xm-anim #modules{clip-path:inset(0 var(--mx,0px) round var(--mr,0px));will-change:clip-path}',
    /* 3. parallax (workflow screens) */
    '.xm-anim .wf-shot,.xm-anim .wft-frame{transform:translate3d(0,var(--px,0px),0);will-change:transform}',
    /* 4. workflow steps light up */
    '.xm-anim .wf6{position:relative}',
    '.xm-anim .wf6 li{transition:background-color .45s,border-color .45s,box-shadow .45s,transform .45s cubic-bezier(.2,.75,.2,1)}',
    '.xm-anim .wf6 li.lit{background:#FFFFFF;border-color:#A9C4F5;box-shadow:0 14px 30px -22px rgba(1,30,93,.45);transform:translateY(-3px)}',
    '.xm-anim .wf6 li b{transition:color .45s}',
    '.xm-anim .wf6 li:not(.lit) b{color:#8A97AE}',
    '.xm-anim .xm-rail{position:absolute;left:0;right:0;bottom:-14px;height:3px;border-radius:3px;background:#E6EBF3;overflow:hidden}',
    '.xm-anim .xm-rail i{display:block;height:100%;width:100%;background:#0066E6;transform-origin:0 50%;transform:scaleX(var(--wp,0));transition:transform .2s linear}',
    /* 5. cursor: magnetic buttons, card tilt, view tag */
    '.xm-fine .btn.p{transition:transform .35s cubic-bezier(.2,.75,.2,1),background-color .2s}',
    '.xm-fine .btn.p.xm-mag{transform:translate3d(var(--bx,0px),var(--by,0px),0)}',
    '.xm-fine .card.in.xm-tilt:hover,.xm-fine #modules .card.in.xm-tilt:hover,.xm-fine #security .card.in.xm-tilt:hover{transform:translateY(-5px) perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .12s linear,box-shadow .25s,border-color .25s}',
    '.xm-shot{cursor:zoom-in}',
    '.xm-tag{position:fixed;left:0;top:0;z-index:9000;pointer-events:none;padding:7px 12px;border-radius:999px;background:#011E5D;color:#FFFFFF;font:600 13px/1 Inter,system-ui,sans-serif;letter-spacing:.01em;opacity:0;transform:translate3d(-100px,-100px,0) scale(.8);transition:opacity .2s,scale .2s;white-space:nowrap;box-shadow:0 8px 20px -10px rgba(1,30,93,.6)}',
    '.xm-tag.on{opacity:1;scale:1.25}',
    /* 6. media showcase */
    '.xm-lb{position:fixed;inset:0;z-index:10000;display:none;background:rgba(1,14,40,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#FFFFFF}',
    '.xm-lb.open{display:block}',
    '.xm-lb .xm-fig{position:absolute;inset:64px 88px 112px;display:flex;align-items:center;justify-content:center;margin:0}',
    '.xm-lb img{display:block;max-width:100%;max-height:100%;border-radius:12px;border:1px solid #2A4366;background:#0D1B2A;box-shadow:0 40px 90px -40px rgba(0,0,0,.8);transform-origin:0 0}',
    '.xm-lb .xm-cap{position:absolute;left:88px;right:88px;bottom:28px;min-height:56px;display:flex;gap:18px;align-items:flex-start;justify-content:space-between;font:400 15px/1.5 Inter,system-ui,sans-serif;color:#D7E1F0}',
    '.xm-lb .xm-cap b{font:600 12px/1.9 "JetBrains Mono",monospace;color:#8FB6FF;white-space:nowrap}',
    '.xm-lb button{position:absolute;display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:12px;border:1px solid #2A4366;background:rgba(255,255,255,.06);color:#FFFFFF;cursor:pointer;font:500 22px/1 Inter,system-ui,sans-serif;transition:background-color .2s,border-color .2s,transform .15s}',
    '.xm-lb button:hover{background:rgba(255,255,255,.14);border-color:#5C82B8}',
    '.xm-lb button:active{transform:scale(.94)}',
    '.xm-lb .xm-x{top:12px;right:16px}',
    '.xm-lb .xm-prev{left:20px;top:calc(50% - 48px)}',
    '.xm-lb .xm-next{right:20px;top:calc(50% - 48px)}',
    '.xm-lb button:focus-visible{outline:2px solid #8FB6FF;outline-offset:2px}',
    '@media (max-width:760px){.xm-lb .xm-fig{inset:56px 12px 128px}.xm-lb .xm-cap{left:16px;right:16px;bottom:72px;font-size:14px}.xm-lb .xm-prev,.xm-lb .xm-next{top:auto;bottom:14px}.xm-lb .xm-prev{left:16px}.xm-lb .xm-next{right:16px}}',
    '.xm-anim .xm-lb.open{animation:xmFade .25s ease-out}',
    '@keyframes xmFade{from{opacity:0}to{opacity:1}}',
    /* 7. micro interactions */
    '.xm-anim .btn{transition:transform .15s,background-color .2s,border-color .2s}',
    '.xm-anim .btn:active{transform:scale(.97)}',
    '.xm-fine .btn.p.xm-mag:active{transform:translate3d(var(--bx,0px),var(--by,0px),0) scale(.97)}',
    '@media (min-width:1181px){.xm-anim #hdr .nav a{background-image:linear-gradient(#0060D9,#0060D9);background-repeat:no-repeat;background-position:0 calc(100% - 6px);background-size:0 2px;transition:background-size .3s cubic-bezier(.2,.75,.2,1),color .2s}',
    '.xm-anim #hdr .nav a:hover{background-size:100% 2px}}',
    '.xm-anim .faq summary::after{transition:transform .3s cubic-bezier(.2,.75,.2,1)}',
    '.xm-anim .faq[open] summary::after{transform:rotate(180deg)}',
    '.xm-anim .faq summary{transition:color .2s}',
    '.xm-anim .faq summary:hover{color:#0060D9}',
    '.xm .btn:focus-visible,.xm .faq summary:focus-visible,.xm .xm-shot:focus-visible{outline:2px solid #0066E6;outline-offset:3px;border-radius:10px}'
  ].join('\n');
  var st = d.createElement('style'); st.id = 'xm-css'; st.textContent = css; d.head.appendChild(st);
  if (!reduce) [].forEach.call(d.querySelectorAll('section .h2'), function (h) {   // same words, one wrapper
    if (h.querySelector('.xm-w')) return; var w = d.createElement('span'); w.className = 'xm-w';
    while (h.firstChild) w.appendChild(h.firstChild); h.appendChild(w);
  });

  // ---------- scroll loop shared by 1 (Modules band), 3 (parallax) and 4 (workflow steps) ----------
  var band = d.getElementById('modules');
  // on desktop the step tour (xn-fx.js) moves the three screens into one frame; drift that frame instead
  var shots = [].slice.call(d.querySelectorAll('.wft-frame, .wf-shot'));
  var steps = d.querySelector('.wf6'), lis = steps ? [].slice.call(steps.children) : [], rail = null;
  if (steps && !reduce) { rail = d.createElement('span'); rail.className = 'xm-rail'; rail.setAttribute('aria-hidden', 'true'); rail.appendChild(d.createElement('i')); steps.appendChild(rail); }
  var heads = [].slice.call(d.querySelectorAll('section .h2'));
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = W.innerHeight;
    heads.forEach(function (h) {   // safety net: a heading on screen is always shown, even if the page's own reveal missed it
      if (h.classList.contains('in')) return; var r = h.getBoundingClientRect(); if (r.top < vh * 0.92 && r.bottom > 0) h.classList.add('in');
    });
    if (band) {   // the grey band opens from a rounded inset card to full width as it comes into view
      var r = band.getBoundingClientRect(), p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.6)));
      var inset = Math.round((1 - p) * Math.min(48, W.innerWidth * 0.04));
      band.style.setProperty('--mx', inset + 'px'); band.style.setProperty('--mr', Math.round((1 - p) * 24) + 'px');
    }
    shots.forEach(function (f) {   // screens drift at most 16 px against their text
      var r = f.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      var c = (r.top + r.height / 2 - vh / 2) / vh; f.style.setProperty('--px', (Math.max(-1, Math.min(1, c)) * 16).toFixed(1) + 'px');
    });
    if (steps) {   // the steps sit in one row: they light one after another while the list moves from 90% to 45% of the screen height
      var sr = steps.getBoundingClientRect(), prog = Math.max(0, Math.min(1, (vh * 0.9 - sr.top) / (vh * 0.45)));
      var lit = Math.min(lis.length, Math.floor(prog * lis.length + 0.0001));
      lis.forEach(function (li, i) { li.classList.toggle('lit', i < lit); });
      if (rail) rail.style.setProperty('--wp', prog.toFixed(3));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  if (!reduce) { W.addEventListener('scroll', onScroll, { passive: true }); W.addEventListener('resize', onScroll); frame(); }

  // ---------- 5. cursor ----------
  if (fine && !reduce) {
    [].forEach.call(d.querySelectorAll('.btn.p'), function (b) {   // lean at most 6 px toward the pointer
      b.classList.add('xm-mag');
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        b.style.setProperty('--bx', (x * 12).toFixed(1) + 'px'); b.style.setProperty('--by', (y * 8).toFixed(1) + 'px');
      });
      b.addEventListener('mouseleave', function () { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
    [].forEach.call(d.querySelectorAll('.card'), function (c) {   // tilt at most 3 degrees (not cards inside the hero)
      if (c.closest('#top') || c.closest('.roi') || c.querySelector('input,select,textarea')) return;
      c.classList.add('xm-tilt');
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg'); c.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
      });
      c.addEventListener('mouseleave', function () { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
  }

  // ---------- 6. media showcase (real app screens only) ----------
  var imgs = [].slice.call(d.querySelectorAll('.wft-view img, .wf-shot img, .feat4 img, .aw-lap img')).filter(function (i) { return i.getAttribute('src'); });
  if (!imgs.length) return;
  var lb = d.createElement('div'); lb.className = 'xm-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Xeronest app screens');
  lb.innerHTML = '<figure class="xm-fig"><img alt=""></figure><div class="xm-cap"><span class="xm-t"></span><b class="xm-n"></b></div>' +
    '<button type="button" class="xm-x" aria-label="Close">&#x2715;</button><button type="button" class="xm-prev" aria-label="Previous screen">&#x2190;</button><button type="button" class="xm-next" aria-label="Next screen">&#x2192;</button>';
  d.body.appendChild(lb);
  var big = lb.querySelector('img'), cap = lb.querySelector('.xm-t'), num = lb.querySelector('.xm-n'), cur = -1, opener = null;
  var tag = null;
  if (fine && !reduce) { tag = d.createElement('div'); tag.className = 'xm-tag'; tag.textContent = 'View larger'; tag.setAttribute('aria-hidden', 'true'); d.body.appendChild(tag); }
  function captionOf(i) { var c = i.closest('.card'); var h = c && c.querySelector('h3'); return (h ? h.textContent + '. ' : '') + (i.getAttribute('alt') || ''); }
  function show(k, from) {
    cur = (k + imgs.length) % imgs.length; var src = imgs[cur];
    big.style.width = big.style.height = '';
    big.src = src.currentSrc || src.src; big.alt = src.alt || ''; cap.textContent = captionOf(src); num.textContent = (cur + 1) + ' of ' + imgs.length;
    var size = function () {
      var f = lb.querySelector('.xm-fig').getBoundingClientRect(), nw = big.naturalWidth, nh = big.naturalHeight; if (!nw || !nh) return;
      var k = Math.min(f.width / nw, f.height / nh, 1.6); big.style.width = Math.round(nw * k) + 'px'; big.style.height = Math.round(nh * k) + 'px';
    };
    if (big.complete && big.naturalWidth) size(); else big.addEventListener('load', size, { once: true });
    if (from && !reduce && big.animate) {   // grow from where the picture sits on the page
      var go = function () {
        var a = from.getBoundingClientRect(), b = big.getBoundingClientRect(); if (!b.width || !a.width) return;
        big.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + (a.width / b.width) + ')' }, { transform: 'none' }],
          { duration: 380, easing: 'cubic-bezier(.2,.75,.2,1)' });
      };
      if (big.complete && big.naturalWidth) go(); else big.addEventListener('load', go, { once: true });
    }
  }
  var padWas = '';
  function open(k, from) {
    opener = d.activeElement; padWas = d.body.style.paddingRight;
    var sb = W.innerWidth - root.clientWidth; if (sb > 0) d.body.style.paddingRight = sb + 'px';   // no page jump when the scrollbar goes
    root.style.overflow = 'hidden'; lb.classList.add('open'); show(k, from); lb.querySelector('.xm-x').focus({ preventScroll: true });
    if (tag) tag.classList.remove('on');
    if (W.dataLayer) W.dataLayer.push({ event: 'screen_showcase_open', screen: imgs[cur].getAttribute('src') });
  }
  function close() {
    lb.classList.remove('open'); root.style.overflow = ''; d.body.style.paddingRight = padWas; big.removeAttribute('src');
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }
  // the step tour stacks its three screens in one view and shows one (img.on): open the one on show
  function target(i) { var v = i.closest('.wft-view'); return (v && v.querySelector('img.on')) || i; }
  var tv = d.querySelector('.wft-view');
  if (tv) {
    tv.classList.add('xm-shot'); tv.setAttribute('tabindex', '0'); tv.setAttribute('role', 'button'); tv.setAttribute('aria-label', 'View this screen larger');
    tv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); var t = target(tv.querySelector('img')); open(imgs.indexOf(t), t); } });
  }
  imgs.forEach(function (i) {
    i.classList.add('xm-shot');
    if (!i.closest('.wft-view')) {
      i.setAttribute('tabindex', '0'); i.setAttribute('role', 'button'); i.setAttribute('aria-label', 'View larger: ' + (i.alt || 'app screen'));
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(imgs.indexOf(i), i); } });
    }
    i.addEventListener('click', function () { var t = target(i); open(imgs.indexOf(t), t); });
    if (tag) {
      i.addEventListener('mouseenter', function () { tag.classList.add('on'); });
      i.addEventListener('mouseleave', function () { tag.classList.remove('on'); });
      i.addEventListener('mousemove', function (e) { tag.style.transform = 'translate3d(' + (e.clientX + 16) + 'px,' + (e.clientY + 18) + 'px,0)'; });
    }
  });
  lb.querySelector('.xm-x').addEventListener('click', close);
  W.addEventListener('resize', function () { if (lb.classList.contains('open')) show(cur); });
  lb.querySelector('.xm-prev').addEventListener('click', function () { show(cur - 1); });
  lb.querySelector('.xm-next').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('xm-fig')) close(); });
  d.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
    else if (e.key === 'Tab') {   // keep focus inside the showcase
      var bs = [].slice.call(lb.querySelectorAll('button')), i = bs.indexOf(d.activeElement);
      e.preventDefault(); bs[(i + (e.shiftKey ? bs.length - 1 : 1)) % bs.length].focus();
    }
  });
  var tx = null;   // swipe on touch screens
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); }, { passive: true });

  // ---------- 7. FAQ opens smoothly ----------
  if (!reduce) {
    [].forEach.call(d.querySelectorAll('details.faq'), function (det) {
      var sum = det.querySelector('summary'); if (!sum) return;
      sum.addEventListener('click', function (e) {
        if (!det.animate) return;
        e.preventDefault();
        var start = det.offsetHeight;
        if (det.open) {
          var end = sum.offsetHeight;
          det.style.overflow = 'hidden';
          var a = det.animate({ height: [start + 'px', end + 'px'] }, { duration: 260, easing: 'cubic-bezier(.2,.75,.2,1)' });
          a.onfinish = function () { det.open = false; det.style.overflow = ''; };
        } else {
          det.open = true; var full = det.offsetHeight; det.style.overflow = 'hidden';
          var b = det.animate({ height: [start + 'px', full + 'px'] }, { duration: 300, easing: 'cubic-bezier(.2,.75,.2,1)' });
          b.onfinish = function () { det.style.overflow = ''; };
        }
      });
    });
  }
})();
