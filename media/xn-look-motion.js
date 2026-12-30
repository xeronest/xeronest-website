// Xeronest look test, page-wide 3D scroll motion (test page only, 30 Dec 2026).
// Everything here follows the scroll, both ways, and only moves things: no text, number or price is changed.
//  1 app screenshots rise from a tilted, flat-ish angle to upright as they reach the middle of the screen
//  2 the laptop/tablet/phone group turns towards the reader
//  3 the two films come forward and straighten
//  4 the factory map lights up box by box in job order, and the route line draws itself
// Reduce motion: nothing runs. One rAF per scroll frame; elements off screen are skipped.
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var d = document, vh = innerHeight;
  var css = d.createElement('style');
  css.textContent = [
    '.xl-rise{transform-origin:50% 100%;will-change:transform}',
    '.fm-c{transition:box-shadow .5s,border-color .5s,background-color .5s}',
    '.fm-c.xl-lit{border-color:#0066E6!important;box-shadow:0 18px 34px -22px rgba(0,102,230,.55)}',
    '.fm-c.core.xl-lit{box-shadow:0 18px 34px -18px rgba(0,102,230,.8)}',
    '.fm-turn path{transition:none}'
  ].join('\n');
  d.head.appendChild(css);

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  // 0 when the element's top is at the bottom of the screen, 1 when it has risen to `stop` of the screen height
  function prog(el, stop) { var r = el.getBoundingClientRect(); return clamp((vh - r.top) / (vh * (1 - stop))); }
  function onScreen(el) { var r = el.getBoundingClientRect(); return r.bottom > -200 && r.top < vh + 200; }

  var items = [];
  // 1 screenshots in "The small things" and the feature images
  [].forEach.call(d.querySelectorAll('#checks .card img, #modules .mpic img'), function (img) {
    img.classList.add('xl-rise'); img.parentNode.style.perspective = '1100px';
    items.push({ el: img, stop: 0.42, f: function (p) { var k = 1 - ease(p); return 'rotateX(' + (26 * k).toFixed(2) + 'deg) translateY(' + (36 * k).toFixed(1) + 'px) scale(' + (0.94 + 0.06 * ease(p)).toFixed(3) + ')'; } });
  });
  // 2 the device group
  var stage = d.querySelector('.aw-stage');
  if (stage) items.push({ el: stage, stop: 0.35, f: function (p) { var k = 1 - ease(p); return 'perspective(1600px) rotateX(' + (22 * k).toFixed(2) + 'deg) rotateY(' + (-16 * k).toFixed(2) + 'deg) translateY(' + (60 * k).toFixed(1) + 'px)'; } });
  // 3 the films
  [].forEach.call(d.querySelectorAll('figure.wv'), function (fig) {
    items.push({ el: fig, stop: 0.4, f: function (p) { var k = 1 - ease(p); return 'perspective(1800px) rotateX(' + (18 * k).toFixed(2) + 'deg) scale(' + (0.9 + 0.1 * ease(p)).toFixed(3) + ')'; } });
  });

  // 4 factory map: boxes in job order (DOM order follows the job), plus the route line
  var fmBoxes = [], fmTurn = null, fm = null;
  function findMap() {
    fm = d.querySelector('.fm'); if (!fm) return false;
    fmBoxes = [].slice.call(fm.querySelectorAll('.fm-c'));
    fmTurn = fm.querySelector('.fm-turn path');
    return true;
  }

  var raf = 0;
  function frame() {
    raf = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i]; if (!onScreen(it.el)) continue;
      var t = it.f(prog(it.el, it.stop));
      if (t !== it.last) { it.el.style.transform = t; it.last = t; }
    }
    if (fm || findMap()) {
      if (onScreen(fm)) {
        var r = fm.getBoundingClientRect(), p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.1));
        var n = Math.round(p * (fmBoxes.length + 1));
        for (var j = 0; j < fmBoxes.length; j++) fmBoxes[j].classList.toggle('xl-lit', j < n);
        if (fmTurn && fmTurn.getTotalLength) {
          var L = fmTurn.getTotalLength(); if (L) { fmTurn.style.strokeDasharray = L; fmTurn.style.strokeDashoffset = (L * (1 - clamp(p * 1.6 - 0.35))).toFixed(1); }
        }
      }
    }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', function () { vh = innerHeight; kick(); });
  addEventListener('load', kick);
  kick(); setTimeout(kick, 600);
})();
