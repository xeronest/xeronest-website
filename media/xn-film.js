// Xeronest opening film (test page only, 30 Dec 2026, Bryan 14:45: "rather an animated video").
// The approved 3D story (xn-story.js) rendered offline into a film: a wide version for computers, a tall one for phones.
// The film is scrubbed by the scroll, both ways. The headline, captions, big words and the readout stay real page text,
// driven from a table recorded while the film was rendered, so they always match the frame on screen.
// Before the film can play (or if it can't), the section is a still hero with the first frame as its picture.
// Reduce motion: the still hero only.
(function () {
  'use strict';
  var sec = document.getElementById('assemble'); if (!sec) return;
  var vid = sec.querySelector('.as-film'); if (!vid) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = matchMedia('(max-width: 760px)').matches;
  var base = 'media/film/' + (phone ? 'phone' : 'desk');
  vid.poster = base + '-poster.jpg';
  if (reduce) { sec.classList.add('as-still'); return; }

  var steps = [].slice.call(sec.querySelectorAll('.as-step')), bigs = [].slice.call(sec.querySelectorAll('.as-big span'));
  var intro = sec.querySelector('.as-intro'), copy = sec.querySelector('.as-copy'), bigBox = sec.querySelector('.as-big'), bar = sec.querySelector('.as-bar i');
  var labs = [].slice.call(sec.querySelectorAll('.as-labels span'));
  var ro = {}; ['parts', 'cut', 'pierce', 'bends'].forEach(function (k) { ro[k] = sec.querySelector('[data-ro=' + k + ']'); });
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function setText(el, v) { if (el && el.textContent !== v) el.textContent = v; }

  // big words: each one shrinks to fit the width, so nothing is ever cut off
  function fitBig() {
    var max = sec.clientWidth * 0.92;
    bigs.forEach(function (el) { el.style.fontSize = ''; var w = el.scrollWidth; if (w > max) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * max / w).toFixed(1) + 'px'; });
  }

  fetch(base + '.json').then(function (r) { if (!r.ok) throw new Error('table'); return r.json(); }).then(function (T) {
    var N = T.rows.length, fps = T.fps;
    vid.src = base + '.mp4';
    vid.addEventListener('loadeddata', function () { start(T, N, fps); }, { once: true });
    vid.addEventListener('error', function () { console.warn('film off'); }, { once: true });
    vid.load();
  }).catch(function (e) { console.warn('film off:', e); });

  function start(T, N, fps) {
    sec.classList.add('as-ready');
    fitBig(); if (document.fonts) document.fonts.ready.then(fitBig);
    addEventListener('resize', function () { fitBig(); kick(); });
    // iPhones only allow seeking once the video has been started by the page: start it and pause straight away
    var primed = false;
    function prime() { if (primed) return; primed = true; var p = vid.play(); if (p && p.then) p.then(function () { vid.pause(); }).catch(function () {}); else vid.pause(); }
    ['touchstart', 'scroll', 'wheel', 'pointerdown'].forEach(function (e) { addEventListener(e, prime, { passive: true, once: true }); });

    function progress() { var r = sec.getBoundingClientRect(), span = r.height - innerHeight; return span > 0 ? clamp01(-r.top / span) : 0; }
    var cur = progress(), raf = 0, last = 0, wantT = -1, shown = -1;
    // Some phones (older iPhones especially) seek slowly. If the first seeks take long, switch to "chase": the film plays
    // forward at up to 4x towards the scroll position instead of jumping, and only jumps when you scroll back up.
    var seekAt = 0, seekTimes = [], chase = false, chaseRaf = 0;
    function seekTo(t) { seekAt = performance.now(); vid.currentTime = t; }
    vid.addEventListener('seeked', function () {
      if (seekAt && !chase) { seekTimes.push(performance.now() - seekAt);
        if (seekTimes.length >= 5) { var m = seekTimes.slice().sort(function (a, b) { return a - b; })[2]; if (m > 220) { chase = true; chaseLoop(); } } }
      seekAt = 0;
      if (!chase && wantT >= 0 && Math.abs(vid.currentTime - wantT) > 0.5 / fps) seekTo(wantT);
    });
    function chaseLoop() {
      if (chaseRaf) return;
      chaseRaf = requestAnimationFrame(function step() {
        chaseRaf = 0; var d = wantT - vid.currentTime;
        if (d > 0.06) { vid.playbackRate = Math.min(4, Math.max(1, d * 1.5)); if (vid.paused) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } }
        else if (d < -0.3) { vid.pause(); if (!vid.seeking) vid.currentTime = wantT; }
        else if (!vid.paused) vid.pause();
        if (Math.abs(d) > 0.06 || !vid.paused) chaseRaf = requestAnimationFrame(step);
      });
    }

    function draw(S) {
      var k = ease(clamp01((S - 0.02) / 0.07)), s = clamp01((S - 0.09) / 0.89);
      var kOut = clamp01(k / 0.5), kIn = clamp01((k - 0.5) / 0.5);
      if (intro) { intro.style.opacity = String(1 - kOut); intro.style.transform = 'translate3d(0,' + (-40 * kOut).toFixed(1) + 'px,0)'; intro.style.visibility = kOut > 0.995 ? 'hidden' : 'visible'; }
      if (copy) copy.style.opacity = String(kIn);
      if (bigBox) bigBox.style.opacity = String(kIn);
      sec.style.setProperty('--as-k', k.toFixed(3));
      var f = Math.round(S * (N - 1)), row = T.rows[f];
      if (f !== shown) {
        shown = f; wantT = f / fps;
        if (chase) chaseLoop(); else if (!vid.seeking) seekTo(wantT);
      }
      var on = row[0];
      steps.forEach(function (el, i) { el.classList.toggle('on', i === on); var a = el.querySelector('a'); if (a) a.tabIndex = i === on && k > 0.5 ? 0 : -1; });
      bigs.forEach(function (el, i) { el.classList.toggle('on', i === on); });
      if (bar) bar.style.transform = 'scaleX(' + s + ')';
      setText(ro.parts, row[1]); setText(ro.cut, row[2]); setText(ro.pierce, row[3]); setText(ro.bends, row[4]);
      // X-ray labels: anchored to the optics in the frame (positions recorded at render time, as fractions of the frame).
      // The film is shown with object-fit: cover, so map the frame fractions through the same crop.
      var L = row[5];
      if (!L) labs.forEach(function (el) { el.style.opacity = '0'; });
      if (L && labs.length) {
        var pin = sec.querySelector('.as-pin'), W = pin.clientWidth, H = pin.clientHeight, ar = T.aspect || (phone ? 720 / 1558 : 16 / 9);
        var dw = Math.max(W, H * ar), dh = dw / ar, ox = (W - dw) / 2, oy = (H - dh) / 2;
        var limit = (copy ? copy.offsetTop : H) - 14;                  // a label never sits over the captions or the readout
        labs.forEach(function (el, i) { var p = L[i]; if (!p) return; var y = oy + p[1] * dh; el.style.opacity = y < limit ? String(p[2]) : '0'; if (p[2] > 0) el.style.transform = 'translate(' + (ox + p[0] * dw).toFixed(1) + 'px,' + y.toFixed(1) + 'px) translateY(-50%)'; });
      }
    }
    function frame(now) {
      raf = 0; var tgt = progress(), diff = tgt - cur;
      var dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60; last = now;
      cur = Math.abs(diff) < 0.0004 ? tgt : cur + diff * (1 - Math.exp(-dt * 10));
      draw(cur);
      if (Math.abs(tgt - cur) > 0) raf = requestAnimationFrame(frame); else last = 0;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    addEventListener('scroll', kick, { passive: true });
    draw(cur);
    window.__xnFilm = { draw: function (S) { cur = S; draw(S); }, frames: N, mode: function () { return { chase: chase, seeks: seekTimes.slice() }; }, forceChase: function () { chase = true; chaseLoop(); } };   // for the page's own tests
  }
})();
