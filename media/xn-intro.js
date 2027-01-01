// Xeronest intro (test page only, 30 Dec 2026, Bryan: "the laser cutting the x logo, make that maybe a loading page").
// A fibre laser cuts the six pieces of the Xeronest X out of a steel plate, in nest order, with a hot kerf that cools.
// The pieces then lift out in the brand colours, the word mark appears, and the page shows through.
// Rules: once per visit (sessionStorage), about 2.6 s, skipped by any click, key, scroll or touch, never with
// "reduce motion", and the page underneath is already there (the headline stays in the HTML). If this script fails,
// the overlay hides itself after 4 s by CSS alone. Add ?intro to the address to see it again.
// 31 Dec (Bryan 14:12 "the video takes too long to start, the loading screen must merge into the video seamlessly"):
// the script is now inline in the page (starts at first paint, not after a 1 s round trip). After the word mark it holds
// on the finished logo with a thin line showing how much film is loaded, until the film is really moving underneath
// (xn-film.js sets window.__xnFilm.playing), then cross-fades straight into the moving film. Hold is capped at 5 s.
(function () {
  'use strict';
  var box = document.getElementById('xi'); if (!box) return;
  var M = {"w":146.0,"p":[[1,"2.5,2.1 2.0,3.5 2.0,4.4 2.5,5.6 3.0,6.2 3.8,7.4 6.5,10.6 12.7,18.6 14.8,20.9 16.1,22.8 17.9,24.8 20.2,27.8 21.3,29.0 26.3,35.3 27.7,36.8 29.8,38.1 31.5,38.8 33.7,39.2 36.6,39.2 36.8,39.3 55.6,39.3 55.7,39.2 60.0,39.2 60.1,39.3 72.5,39.2 72.6,39.3 74.3,39.3 74.4,39.2 78.8,39.2 80.4,38.6 81.4,37.4 81.6,36.5 81.5,35.1 80.0,32.8 74.3,25.8 74.1,25.4 72.7,23.9 71.3,21.8 69.2,19.5 67.3,16.9 64.0,13.1 63.1,11.7 61.3,9.7 57.0,4.3 55.5,2.7 53.2,1.2 52.3,1.0 51.5,0.6 50.5,0.3 49.8,0.3 49.0,0.1 45.8,0.1 45.7,0.0 38.2,0.0 38.1,0.1 35.6,0.1 35.5,0.0 34.4,0.0 34.3,0.1 32.1,0.1 32.0,0.0 11.2,0.1 10.0,0.0 9.9,0.1 5.6,0.1 4.1,0.6"],[0,"77.0,22.4 77.7,23.8 78.8,25.0 80.3,27.2 80.8,27.7 80.9,28.1 83.5,31.1 83.7,31.5 87.7,36.5 89.2,38.1 90.5,38.2 91.5,37.3 92.4,35.7 93.6,34.3 93.8,33.7 95.5,31.6 97.0,29.3 98.9,27.6 100.7,26.7 102.6,26.3 127.6,26.3 129.2,25.9 130.4,25.3 132.1,23.6 133.7,21.2 135.5,19.1 137.0,16.8 139.6,13.5 139.9,12.9 141.6,10.8 142.4,9.6 144.4,7.1 144.5,6.8 145.5,5.6 146.0,4.4 145.9,2.5 145.7,1.9 144.4,0.6 142.8,0.0 95.2,0.0 93.3,0.5 90.9,1.9 89.2,3.6 88.4,4.6 86.9,7.0 85.8,8.2 83.4,11.8 82.5,12.9 82.2,13.5 81.1,14.9 80.8,15.4 77.6,20.0 77.0,21.1"],[0,"125.8,31.0 124.2,30.8 104.1,30.9 103.4,31.0 101.7,31.7 100.6,32.7 99.9,33.6 99.4,34.6 99.2,35.6 99.2,59.3 99.4,60.1 100.0,61.1 100.8,61.9 101.1,62.0 101.6,62.5 103.2,62.8 105.2,62.7 106.1,62.5 107.3,61.8 108.5,60.8 110.7,57.3 111.8,55.8 112.7,54.1 114.5,51.6 114.8,51.1 115.2,50.6 115.3,50.2 115.9,49.5 116.1,48.9 116.6,48.5 118.7,45.1 120.0,43.5 120.9,41.8 122.7,39.3 125.6,34.5 126.0,34.0 126.6,33.0 126.7,32.2"],[0,"55.9,44.4 55.1,43.9 53.8,43.5 36.5,43.5 34.8,43.9 32.7,45.1 31.8,46.1 31.5,46.9 29.5,49.5 29.3,50.1 28.9,50.5 28.1,51.9 27.6,52.3 27.4,52.9 24.2,57.2 23.2,59.0 22.3,60.1 15.9,69.8 15.4,70.2 14.7,71.7 13.4,73.3 13.2,73.8 12.7,74.3 11.8,75.9 11.3,76.6 11.3,76.8 10.0,78.4 9.8,78.9 9.4,79.4 9.1,79.9 7.3,82.4 6.4,84.0 4.6,86.5 4.4,87.0 3.3,88.5 2.9,89.3 0.6,92.7 0.0,94.3 0.0,95.5 0.5,97.1 1.0,97.9 2.1,98.9 4.3,99.7 8.9,99.7 9.0,99.5 22.5,99.7 22.7,99.5 23.9,99.5 25.6,98.9 26.8,97.6 27.3,96.8 27.5,95.8 27.5,77.0 28.2,75.0 28.9,74.0 30.1,72.7 30.4,72.6 30.9,72.2 32.4,71.5 33.5,71.3 53.9,71.3 55.7,70.5 56.4,69.8 57.0,68.8 57.3,67.9 57.3,46.8 57.0,45.9"],[0,"93.6,44.8 92.2,43.9 90.4,43.4 89.9,43.5 89.7,43.4 88.3,43.4 88.2,43.5 66.5,43.5 65.2,43.7 64.0,44.4 62.8,45.9 62.6,46.8 62.6,68.9 62.5,69.9 61.8,72.0 61.1,73.1 59.3,74.7 57.9,75.4 56.9,75.6 36.2,75.6 34.8,76.1 33.9,76.7 32.9,77.7 32.6,78.2 32.1,79.8 32.1,95.7 32.4,97.0 33.0,98.2 33.9,99.0 35.3,99.5 37.3,99.5 37.4,99.7 49.4,99.5 50.8,99.1 52.1,98.3 53.0,97.4 56.0,92.7 57.0,91.4 57.9,89.9 58.5,89.3 60.0,87.0 60.4,86.6 60.7,86.0 65.2,79.9 69.4,73.6 71.9,70.5 72.2,69.9 73.4,68.3 74.9,66.0 76.0,64.7 77.7,63.4 79.7,62.6 81.2,62.3 88.7,62.3 88.8,62.2 90.5,62.3 92.3,61.9 93.7,60.8 94.3,59.9 94.5,59.0 94.5,46.8 94.3,45.8"],[1,"70.2,80.7 70.1,82.6 70.7,84.1 72.8,87.0 75.4,90.1 77.0,92.3 77.3,92.6 77.6,93.0 80.9,97.1 82.6,98.3 85.5,99.7 87.8,100.0 136.5,100.0 138.1,99.7 139.1,98.8 139.8,97.4 139.7,95.7 138.9,94.5 137.8,93.5 135.5,90.8 133.0,88.2 131.5,86.2 129.3,84.1 128.2,82.6 125.0,79.4 123.9,77.9 122.2,76.3 118.7,72.3 115.2,68.8 113.1,67.5 112.1,67.3 111.0,66.9 109.6,66.6 102.1,66.6 102.0,66.5 89.2,66.5 89.1,66.6 83.1,66.6 81.7,66.9 80.3,67.5 78.5,69.0 77.6,70.3 77.0,70.9 76.1,72.5 75.1,73.6 72.7,77.1 70.9,79.4"]]};
  var NS = 'http://www.w3.org/2000/svg', W = M.w, H = 100, PAD = 16;
  var NAVY = '#001E5E', BLUE = '#0070FB';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  var svg = el('svg', { viewBox: (-PAD) + ' ' + (-PAD) + ' ' + (W + PAD * 2) + ' ' + (H + PAD * 2), class: 'xi-svg', 'aria-hidden': 'true' });
  box.appendChild(svg);                      // in the page first, so outline lengths can be measured
  var defs = el('defs', {}, svg);
  var g1 = el('linearGradient', { id: 'xiSteel', gradientUnits: 'userSpaceOnUse', x1: -PAD, y1: -PAD, x2: W + PAD, y2: H + PAD }, defs);  // one gradient across the plate, so uncut pieces are invisible
  [['0', '#5B6576'], ['.45', '#9AA4B3'], ['.55', '#8590A0'], ['1', '#5F6A7B']].forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1] }, g1); });
  var pat = el('pattern', { id: 'xiBrush', width: '40', height: '3', patternUnits: 'userSpaceOnUse' }, defs);
  el('rect', { width: '40', height: '3', fill: 'transparent' }, pat);
  el('path', { d: 'M0 .8h26M8 2.2h32', stroke: '#fff', 'stroke-opacity': '.07', 'stroke-width': '.35' }, pat);
  var glow = el('filter', { id: 'xiGlow', x: '-200%', y: '-200%', width: '500%', height: '500%' }, defs);
  el('feGaussianBlur', { stdDeviation: '1.6' }, glow);
  var shadow = el('filter', { id: 'xiShadow', x: '-20%', y: '-20%', width: '140%', height: '160%' }, defs);
  el('feDropShadow', { dx: '0', dy: '2.2', stdDeviation: '1.6', 'flood-color': '#000', 'flood-opacity': '.55' }, shadow);

  var plate = el('g', { class: 'xi-plate' }, svg);
  el('rect', { x: -PAD + 4, y: -PAD + 4, width: W + PAD * 2 - 8, height: H + PAD * 2 - 8, rx: 1.5, fill: 'url(#xiSteel)' }, plate);
  el('rect', { x: -PAD + 4, y: -PAD + 4, width: W + PAD * 2 - 8, height: H + PAD * 2 - 8, rx: 1.5, fill: 'url(#xiBrush)' }, plate);
  var holes = el('g', {}, svg), parts = el('g', {}, svg), kerfs = el('g', {}, svg);
  var P = M.p.map(function (q) {
    var hole = el('polygon', { points: q[1], fill: '#060C18', opacity: '0' }, holes);
    var piece = el('polygon', { points: q[1], fill: 'url(#xiSteel)' }, parts);
    var kerf = el('polygon', { points: q[1], fill: 'none', stroke: '#FFE9B8', 'stroke-width': '1', 'stroke-linejoin': 'round' }, kerfs);
    var L = kerf.getTotalLength ? kerf.getTotalLength() : 300;
    kerf.setAttribute('stroke-dasharray', L + ' ' + L); kerf.setAttribute('stroke-dashoffset', L);
    return { hole: hole, piece: piece, kerf: kerf, L: L, col: q[0] ? NAVY : BLUE };
  });
  var head = el('g', { opacity: '0' }, svg);
  el('circle', { r: '4.2', fill: '#7FB2FF', opacity: '.55', filter: 'url(#xiGlow)' }, head);
  el('circle', { r: '1.15', fill: '#fff' }, head);
  var sparks = []; for (var i = 0; i < 9; i++) sparks.push(el('circle', { r: '.45', fill: '#FFB45C', opacity: '0' }, svg));

  var word = document.createElement('img'); word.src = 'media/logo-word.png'; word.alt = ''; word.className = 'xi-word';
  var note = document.createElement('p'); note.className = 'xi-skip'; note.textContent = 'Click anywhere to skip';
  var load = document.createElement('div'); load.className = 'xi-load'; load.appendChild(document.createElement('i'));
  box.appendChild(word); box.appendChild(load); box.appendChild(note);
  var HOLD_MAX = 5000, held = 0, cued = false, released = false;
  // tell the film the logo is done: it starts now, so the fade lands on its first frames, not on the middle
  function cue() { if (cued) return; cued = true; var f = window.__xnFilm = window.__xnFilm || {}; f.introDone = true; try { dispatchEvent(new Event('xn-intro-done')); } catch (e) {} }
  // runs at the top of the body, so look for the film each time; no film once the page is read means no hold
  function filmState() { var f = window.__xnFilm || {}, film = document.querySelector('#assemble .as-film'); var off = film && film.getBoundingClientRect().top > innerHeight * 0.55; return { go: (!film && document.readyState !== 'loading') || off || f.playing || f.failed, buf: f.buf || 0 }; }   // off: the film starts below the first screen (phones, under the hero), so the hero is what is on screen

  // timeline in ms
  var T0 = 250, CUT = 230, N = P.length, CUT_END = T0 + CUT * N, LIFT = 380, WORD = 260, HOLD = 260, OUT = 650;
  var tLift = CUT_END + 60, tWord = tLift + LIFT, tOut = tWord + WORD + HOLD, tEnd = tOut + OUT;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function mix(a, b, t) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), r = function (s) { return Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t); }; return 'rgb(' + r(16) + ',' + r(8) + ',' + r(0) + ')'; }
  function kerfColour(age) { return age < 120 ? mix('#FFE9B8', '#FF7A1A', age / 120) : mix('#FF7A1A', '#1B2433', clamp((age - 120) / 380)); }

  var start = 0, done = false, skipAt = 0;
  function frame(now) {
    if (done) return;
    if (!start) start = now;
    var t = now - start;
    if (skipAt && t < tOut) { start -= (tOut - t); t = tOut; }      // skip: jump straight to the fade-out
    // hold on the finished logo until the film is moving underneath (or the cap), so the fade lands on motion, not a still
    if (t >= tOut && !released) {
      cue();
      var fs = filmState();
      if (!skipAt && !fs.go && held < HOLD_MAX) { held += t - tOut; start += t - tOut; t = tOut; box.style.setProperty('--xi-load', Math.min(1, fs.buf).toFixed(3)); box.classList.add('xi-wait'); }
      else { released = true; start = now - tOut; t = tOut; box.classList.remove('xi-wait'); }   // the fade starts from its first step
    }
    box.style.setProperty('--xi-in', ease(clamp(t / T0)).toFixed(3));
    var cutting = false;
    P.forEach(function (p, i) {
      var a = T0 + i * CUT, k = clamp((t - a) / CUT);
      p.kerf.setAttribute('stroke-dashoffset', (p.L * (1 - k)).toFixed(2));
      if (k > 0 && k < 1) {
        cutting = true;
        var pt = p.kerf.getPointAtLength(p.L * k);
        head.setAttribute('transform', 'translate(' + pt.x.toFixed(2) + ' ' + pt.y.toFixed(2) + ')');
        sparks.forEach(function (s, j) {
          var r = Math.sin((j + 1) * 12.9898 + t * 0.07) * 43758.5453, f = r - Math.floor(r), ang = f * Math.PI * 2, d = 1.5 + f * 4.5;
          s.setAttribute('cx', (pt.x + Math.cos(ang) * d).toFixed(2)); s.setAttribute('cy', (pt.y + Math.sin(ang) * d + f * 2).toFixed(2));
          s.setAttribute('opacity', (0.9 - f * 0.7).toFixed(2));
        });
      }
      var age = t - (a + CUT);
      p.kerf.setAttribute('stroke', k < 1 ? '#FFE9B8' : kerfColour(age));
      // lift: the cut piece rises out of its hole and takes the brand colour
      var l = ease(clamp((t - tLift - i * 35) / (LIFT - 100)));
      if (l > 0) {
        p.hole.setAttribute('opacity', l.toFixed(3));
        p.piece.setAttribute('transform', 'translate(0 ' + (-2.6 * l).toFixed(2) + ')');
        p.piece.setAttribute('fill', l > 0.02 ? mix('#8792A2', p.col, l) : 'url(#xiSteel)');
        p.piece.setAttribute('filter', 'url(#xiShadow)');
        p.kerf.setAttribute('opacity', (1 - l).toFixed(3));
      }
    });
    head.setAttribute('opacity', cutting ? '1' : '0');
    if (!cutting) sparks.forEach(function (s) { s.setAttribute('opacity', '0'); });
    plate.setAttribute('opacity', (1 - 0.75 * ease(clamp((t - tLift) / LIFT))).toFixed(3));
    box.style.setProperty('--xi-word', ease(clamp((t - tWord) / WORD)).toFixed(3));
    var o = ease(clamp((t - tOut) / OUT));
    box.style.setProperty('--xi-out', o.toFixed(3));
    if (t >= tEnd) { finish(); return; }
    requestAnimationFrame(frame);
  }
  function finish() {
    if (done) return; done = true; cue();
    box.remove(); document.documentElement.classList.remove('xi-lock');
    ['click', 'keydown', 'wheel', 'touchstart'].forEach(function (e) { removeEventListener(e, skip, true); });
  }
  function skip() { if (!skipAt) skipAt = 1; }
  ['click', 'keydown', 'wheel', 'touchstart'].forEach(function (e) { addEventListener(e, skip, true); });
  box.classList.add('xi-run'); document.documentElement.classList.add('xi-lock');
  setTimeout(finish, tEnd + HOLD_MAX + 1500);   // safety: never keep the page covered
  requestAnimationFrame(frame);
})();
