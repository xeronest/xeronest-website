// Xeronest opening film (test page only, 30 Dec 2026). v8 (18:28 "make the video longer, tell the whole story, the end big"):
// about 55 s, 11 chapters plus a big offer ending that stays on screen, and a chapter bar to jump to any chapter.
// Bryan 14:45 "rather an animated video", 16:04 "still only moves when a scroll": the film now plays by itself.
// The approved 3D story (xn-story.js) is rendered offline into a film: wide for computers, tall for phones, about 30 s,
// paced so every caption stays on screen at least 2.5 s. It plays once, muted, when the hero is on screen (after the
// laser-X intro), then fades back to the first frame with the headline and a Replay button. It pauses when scrolled
// out of view and has a pause button. The headline, captions, big words, readout and X-ray labels are real page text,
// driven from a table recorded while the film was rendered, so they always match the frame on screen.
// Before the film can play (or if it can't), and with reduce motion, the section is a still hero with the first frame.
// 31 Dec (Bryan 14:12 "takes too long to start"): an inline script right after the <video> tag starts the film and its
// table downloading while the page is still being read; this file reuses them. On a first visit it starts the moment the
// laser-X logo is done and sets window.__xnFilm.playing once frames really move, so the intro fades into motion, not a still.
(function () {
  'use strict';
  var sec = document.getElementById('assemble'); if (!sec) return;
  var vid = sec.querySelector('.as-film'); if (!vid) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = matchMedia('(max-width: 760px)').matches;
  // the film fills the first screen under the site header, so its captions and buttons are never below the fold
  var hdr = document.querySelector('body > header, header.c');
  var setHdr = function () { if (hdr && sec.getBoundingClientRect().top + scrollY <= hdr.offsetHeight + 4) sec.style.setProperty('--xn-hdr', hdr.offsetHeight + 'px'); };
  setHdr(); addEventListener('resize', setHdr);
  var base = 'media/film/' + (phone ? 'phone' : 'desk'), FV = '?v=f11';   // bump with every re-render (and in the inline starter after the <video> tag)
  var F = window.__xnFilm = window.__xnFilm || {};   // shared with the intro: buf (0..1 of the first second), playing, failed
  if (!vid.getAttribute('poster')) vid.poster = base + '-poster.jpg' + FV;
  if (reduce) { F.failed = true; sec.classList.add('as-still'); return; }

  var pin = sec.querySelector('.as-pin');
  var steps = [].slice.call(sec.querySelectorAll('.as-step')), bigs = [].slice.call(sec.querySelectorAll('.as-big span'));
  var labs = [].slice.call(sec.querySelectorAll('.as-labels span'));
  var intro = sec.querySelector('.as-intro'), copy = sec.querySelector('.as-copy'), bigBox = sec.querySelector('.as-big'), bar = sec.querySelector('.as-bar i');
  var btn = sec.querySelector('.as-ctl');
  var endcard = sec.querySelector('.as-endcard'), endBtns = endcard ? [].slice.call(endcard.querySelectorAll('a')) : [];
  var END = steps.length - 1;   // the last step is the offer ending
  var ro = {}; ['parts', 'cut', 'pierce', 'bends'].forEach(function (k) { ro[k] = sec.querySelector('[data-ro=' + k + ']'); });
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function setText(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  function fitBig() {
    var max = sec.clientWidth * 0.8;   // leaves room for the pause button in the top corner
    bigs.forEach(function (el) { el.style.fontSize = ''; var w = el.scrollWidth; if (w > max) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * max / w).toFixed(1) + 'px'; });
  }

  // the film and its table load side by side; the inline starter has usually begun both already
  vid.muted = true; vid.playsInline = true; vid.setAttribute('muted', ''); vid.setAttribute('playsinline', '');
  if (!vid.getAttribute('src')) { vid.src = base + '.mp4' + FV; vid.load(); }
  var off = function (e) { F.failed = true; console.warn('film off:', e); };
  vid.addEventListener('error', function () { off('video'); }, { once: true });
  var buf = function () { try { if (vid.buffered.length) F.buf = Math.min(1, vid.buffered.end(0) / 1); } catch (e) {} };
  vid.addEventListener('progress', buf); vid.addEventListener('loadeddata', buf);
  var gotFrame = new Promise(function (res) { if (vid.readyState >= 2) res(); else vid.addEventListener('loadeddata', res, { once: true }); });
  var table = window.__xnFilmTable || fetch(base + '.json' + FV).then(function (r) { if (!r.ok) throw new Error('table'); return r.json(); });
  Promise.all([table, gotFrame]).then(function (a) { ready(a[0]); }).catch(off);

  function ready(T) {
    var N = T.rows.length, fps = T.fps, ended = false, autoPaused = false, wantPlay = true, visible = true, shown = -1;
    sec.classList.add('as-ready');
    fitBig(); if (document.fonts) document.fonts.ready.then(fitBig);
    addEventListener('resize', function () { fitBig(); shown = -1; draw(); });

    // chapter bar: one segment per chapter, sized by its length in the film; click or tap to jump there
    var chaps = null, barEl = sec.querySelector('.as-bar');
    if (barEl) {
      var starts = []; T.rows.forEach(function (r, i) { if (starts[r[0]] === undefined) starts[r[0]] = i; });
      starts[0] = 0;
      barEl.classList.add('as-chaps'); barEl.textContent = ''; barEl.setAttribute('role', 'group'); barEl.setAttribute('aria-label', 'Chapters');
      chaps = [];
      for (var c = 0; c < starts.length; c++) {
        if (starts[c] === undefined) continue;
        var nx = N; for (var d = c + 1; d < starts.length; d++) if (starts[d] !== undefined) { nx = starts[d]; break; }
        var name = c === END ? 'The offer' : (bigs[c] ? bigs[c].textContent : 'Chapter ' + (c + 1));
        var b = document.createElement('button'); b.type = 'button'; b.className = 'as-chap'; b.title = name; b.setAttribute('aria-label', 'Jump to: ' + name);
        b.style.flexGrow = String(nx - starts[c]);
        var fill = document.createElement('i'); b.appendChild(fill); barEl.appendChild(b);
        (function (at) { b.addEventListener('click', function () { vid.currentTime = (at + 0.5) / fps; shown = -1; draw(); play(); }); })(starts[c]);
        chaps.push({ a: starts[c], b: nx, fill: fill, u: -1 });
      }
    }

    function draw() {
      var f = Math.min(N - 1, Math.max(0, Math.round(vid.currentTime * fps)));
      if (f === shown) return; shown = f;
      // r5: during the wide opening shot the stage follows the email panel (zoom, centred), tracked from the rendered film every 5 frames; it ends on the normal 1.2 framing
      if (!phone) { var ZT = [[1.9,106.3,35.3],[1.9,106.1,35.4],[1.9,105.9,35.5],[1.9,105.7,35.5],[1.9,105.5,35.6],[1.9,105.3,35.7],[1.9,105.1,35.8],[1.9,105.0,35.9],[1.9,104.8,36.0],[1.9,104.6,36.0],[1.9,104.4,36.1],[1.9,104.2,36.2],[1.9,104.0,36.3],[1.9,103.8,36.4],[1.9,103.7,36.4],[1.9,103.5,36.5],[1.9,103.3,36.6],[1.9,103.1,36.7],[1.9,83.2,43.0],[1.9,69.3,48.0],[1.9,60.4,50.9],[1.9,55.8,51.9],[1.9,53.5,52.8],[1.9,53.4,53.1],[1.9,53.4,53.4],[1.9,53.3,53.6],[1.9,53.3,53.9],[1.9,53.2,54.4],[1.9,53.1,54.8],[1.9,53.0,55.9],[1.761,53.1,56.7],[1.587,53.5,58.0],[1.381,54.1,60.5],[1.214,55.0,66.2],[1.2,53.8,69.7],[1.2,52.1,70.6],[1.2,50.5,70.0],[1.2,49.0,68.0],[1.2,49.8,66.1],[1.2,50.0,64.0],[1.2,50.0,64.0]], zi = Math.min(ZT.length - 1, f / 5), z0 = ZT[Math.floor(zi)], z1 = ZT[Math.min(ZT.length - 1, Math.floor(zi) + 1)], zt = zi - Math.floor(zi);
        sec.style.setProperty('--as-z', (z0[0] + (z1[0] - z0[0]) * zt).toFixed(3)); sec.style.setProperty('--as-ox', (z0[1] + (z1[1] - z0[1]) * zt).toFixed(1) + '%'); sec.style.setProperty('--as-oy', (z0[2] + (z1[2] - z0[2]) * zt).toFixed(1) + '%'); }
      var row = T.rows[f], S = row[6];
      var k = ease(clamp01((S - 0.02) / 0.07)), kOut = clamp01(k / 0.5), kIn = clamp01((k - 0.5) / 0.5);
      if (intro) { intro.style.opacity = String(1 - kOut); intro.style.transform = 'translate3d(0,' + (-40 * kOut).toFixed(1) + 'px,0)'; intro.style.visibility = kOut > 0.995 ? 'hidden' : 'visible'; }
      if (copy) copy.style.opacity = String(kIn);
      if (bigBox) bigBox.style.opacity = String(kIn);
      sec.style.setProperty('--as-k', k.toFixed(3));
      var on = row[0];
      steps.forEach(function (el, i) { el.classList.toggle('on', i === on); el.querySelectorAll('a').forEach(function (a) { a.tabIndex = i === on && k > 0.5 ? 0 : -1; }); });
      var endOn = endcard && on === END;
      if (sec.classList.contains('as-endon') !== endOn) {
        sec.classList.toggle('as-endon', endOn); endcard.setAttribute('aria-hidden', endOn ? 'false' : 'true');
        endBtns.forEach(function (a) { a.tabIndex = endOn ? 0 : -1; });
      }
      bigs.forEach(function (el, i) { el.classList.toggle('on', i === on); });
      if (chaps) chaps.forEach(function (c) { var u = clamp01((f - c.a) / Math.max(1, c.b - c.a)); if (c.u !== u) { c.u = u; c.fill.style.transform = 'scaleX(' + u.toFixed(4) + ')'; } });
      else if (bar) bar.style.transform = 'scaleX(' + (f / (N - 1)).toFixed(4) + ')';
      setText(ro.parts, row[1]); setText(ro.cut, row[2]); setText(ro.pierce, row[3]); setText(ro.bends, row[4]);
      var L = row[5];
      if (!L) labs.forEach(function (el) { el.style.opacity = '0'; });
      else {
        // label positions are fractions of the rendered frame; map them through the video's cover crop
        var W = pin.clientWidth, H = pin.clientHeight, ar = T.aspect || (phone ? 720 / 1558 : 16 / 9);
        var dw = Math.max(W, H * ar), dh = dw / ar, ox = (W - dw) / 2, oy = (H - dh) / 2, limit = (copy ? copy.offsetTop : H) - 14;
        labs.forEach(function (el, i) { var p = L[i]; if (!p) return; var y = oy + p[1] * dh; el.style.opacity = y < limit ? String(p[2]) : '0'; if (p[2] > 0) el.style.transform = 'translate(' + (ox + p[0] * dw).toFixed(1) + 'px,' + y.toFixed(1) + 'px) translateY(-50%)'; });
      }
    }
    // keep the page text on the exact frame shown
    var rvfc = 'requestVideoFrameCallback' in HTMLVideoElement.prototype;
    function tick() { draw(); if (!vid.paused && !vid.ended) { if (rvfc) vid.requestVideoFrameCallback(tick); else requestAnimationFrame(tick); } }
    vid.addEventListener('play', function () { tick(); setBtn(); });
    // tell the intro the film is really moving (a frame after the first one has been shown), so it can fade into motion
    vid.addEventListener('playing', function () {
      if (F.playing) return;
      var t0 = vid.currentTime, mark = function () { if (vid.currentTime > t0 || vid.currentTime > 0.05) F.playing = true; else if (rvfc) vid.requestVideoFrameCallback(mark); else requestAnimationFrame(mark); };
      if (rvfc) vid.requestVideoFrameCallback(mark); else requestAnimationFrame(mark);
    });
    vid.addEventListener('pause', setBtn);
    vid.addEventListener('seeked', draw);

    function setBtn() {
      if (!btn) return;
      var label = ended ? 'Replay' : vid.paused ? 'Play' : 'Pause';
      btn.textContent = label; btn.setAttribute('aria-label', label + ' the film');
      btn.dataset.state = label.toLowerCase();
    }
    function play() {
      ended = false; wantPlay = true;
      var p = vid.play();
      if (p && p.catch) p.catch(function () { wantPlay = false; F.failed = true; setBtn(); });   // autoplay refused (e.g. low-power mode): wait for the button
      setBtn();
    }
    // at the end: stay on the offer with Replay (Bryan 18:28: "the end big")
    vid.addEventListener('ended', function () { ended = true; wantPlay = false; shown = -1; draw(); setBtn(); });
    if (btn) btn.addEventListener('click', function () {
      if (ended) { vid.currentTime = 0; play(); }
      else if (vid.paused) play();
      else { wantPlay = false; vid.pause(); }
    });
    // pause when the hero is off screen; carry on when it comes back (only if it was playing)
    new IntersectionObserver(function (es) {
      visible = es[0].intersectionRatio > 0.35;
      if (!visible && !vid.paused) { autoPaused = true; vid.pause(); }
      else if (visible && autoPaused && wantPlay) { autoPaused = false; play(); }
    }, { threshold: [0, 0.35, 0.6] }).observe(sec);
    document.addEventListener('visibilitychange', function () { if (document.hidden && !vid.paused) { autoPaused = true; vid.pause(); } });

    draw(); setBtn();
    // first visit: start the moment the laser-X logo is done (the intro holds until frames move, then fades into them); else at once
    var go = function () { if (visible && wantPlay) play(); else if (wantPlay) autoPaused = true; };   // 1 Jan 2027: below the first screen (phones, under the hero) it starts when scrolled into view
    if (document.getElementById('xi') && !F.introDone) addEventListener('xn-intro-done', go, { once: true }); else go();
    F.frames = N; F.state = function () { return { t: vid.currentTime, paused: vid.paused, ended: ended, frame: shown }; };   // for the page's own tests
  }
})();
