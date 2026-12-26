/* ==========================================================
   intro.js  -  first-visit intro: loader 0-100%, then the
   logo becomes a window onto the homepage and zooms open.

   It plays on every homepage load (enter, refresh, DM logo).
   index.html's <head> switches it on before the first paint,
   so there is no flash; this file runs the sequence.
   ========================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var intro = document.getElementById('intro');
  var state = window.__intro;

  // Not switched on, or already running.
  if (!intro || !state || !root.classList.contains('intro-active') || state.started) return;
  state.started = true;

  var zoom = intro.querySelector('.intro-zoom');
  var logo = intro.querySelector('.intro-logo');
  var liquid = intro.querySelector('.intro-liquid');
  var curtain = intro.querySelector('.intro-curtain');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Geometry of the "I" stroke in the 600x600 logo artwork (x 318-350).
  var STROKE_CENTER_X = 334.5 / 600;
  var STROKE_CENTER_Y = 0.5;
  var STROKE_WIDTH = 33 / 600;
  var REVEAL_MS = 1700;

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function atMost(promise, ms) {
    return Promise.race([promise, wait(ms)]);
  }

  // The homepage (images + web fonts) is fully ready underneath.
  var pageReady = new Promise(function (resolve) {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve, { once: true });
  }).then(function () {
    return document.fonts && document.fonts.ready;
  });

  /* ---------- 1. Loader: 0% -> 100% ---------- */
  function startLoading() {
    if (reduceMotion) {
      intro.classList.add('is-full');
      atMost(pageReady, 3000).then(function () { return wait(400); }).then(fadeOut);
      return;
    }

    var reachedFull = false;
    function onFull() {
      if (reachedFull) return;
      reachedFull = true;
      intro.classList.add('is-full');
      // Let 100% register and the letters turn solid, and make sure the
      // homepage underneath is ready (capped so a slow image never blocks).
      Promise.all([wait(700), atMost(pageReady, 4000)]).then(reveal);
    }

    liquid.addEventListener('animationend', function (event) {
      if (event.animationName === 'intro-fill') onFull();
    });

    intro.classList.add('is-loading');

    // Backup in case animationend is not delivered (e.g. a background tab).
    var duration = parseFloat(getComputedStyle(liquid).animationDuration) || 8;
    setTimeout(onFull, duration * 1000 + 1500);
  }

  /* ---------- 2. Reveal: zoom through the logo ---------- */
  function reveal() {
    if (typeof zoom.animate !== 'function') {
      fadeOut();
      return;
    }

    var box = logo.getBoundingClientRect();
    var originX = box.left + box.width * STROKE_CENTER_X;
    var originY = box.top + box.height * STROKE_CENTER_Y;
    var strokeWidth = box.width * STROKE_WIDTH;
    var farthestX = Math.max(originX, window.innerWidth - originX);

    // Scale at which the "I" stroke is wider than the whole screen (+ margin),
    // so the last frame is 100% homepage.
    var endScale = Math.max(12, (2 * farthestX / strokeWidth) * 1.2);
    var dipScale = 0.93;
    var dipAt = 0.14;

    var frames = [
      { transform: 'scale(1)', offset: 0, easing: 'cubic-bezier(.45, 0, .2, 1)' },
      { transform: 'scale(' + dipScale + ')', offset: dipAt }
    ];
    // Exponential growth reads as a steady, accelerating push forward.
    var steps = 28;
    for (var i = 1; i <= steps; i++) {
      var u = i / steps;
      var eased = Math.pow(u, 1.55);
      var scale = dipScale * Math.pow(endScale / dipScale, eased);
      frames.push({ transform: 'scale(' + scale.toFixed(4) + ')', offset: dipAt + (1 - dipAt) * u });
    }

    intro.classList.add('is-revealing');

    var zoomAnimation = zoom.animate(frames, { duration: REVEAL_MS, fill: 'forwards' });

    // The solid lime letters dissolve into windows onto the homepage.
    logo.animate(
      [
        { opacity: 1, offset: 0 },
        { opacity: 1, offset: dipAt + 0.04, easing: 'cubic-bezier(.4, 0, .6, 1)' },
        { opacity: 0, offset: 0.46 },
        { opacity: 0, offset: 1 }
      ],
      { duration: REVEAL_MS, fill: 'forwards' }
    );

    // Soften the last slivers of curtain as they leave the screen.
    curtain.animate(
      [
        { opacity: 1, offset: 0 },
        { opacity: 1, offset: 0.8, easing: 'ease-in' },
        { opacity: 0, offset: 1 }
      ],
      { duration: REVEAL_MS, fill: 'forwards' }
    );

    // The homepage settles into place behind the window for a sense of depth.
    document.querySelectorAll('.site-header, main').forEach(function (el) {
      var rect = el.getBoundingClientRect();
      el.style.transformOrigin = (originX - rect.left) + 'px ' + (originY - rect.top) + 'px';
      el.animate(
        [
          { transform: 'scale(1.07)', offset: 0 },
          { transform: 'scale(1.07)', offset: dipAt, easing: 'cubic-bezier(.22, 1, .36, 1)' },
          { transform: 'scale(1)', offset: 1 }
        ],
        { duration: REVEAL_MS }
      ).finished.then(function () {
        el.style.transformOrigin = '';
      }, function () {});
    });

    var finished = zoomAnimation.finished || wait(REVEAL_MS);
    // Safety net if the finished promise is delayed (background tab).
    Promise.race([finished, wait(REVEAL_MS + 1500)]).then(complete, complete);
  }

  function fadeOut() {
    intro.style.transition = 'opacity .45s ease';
    intro.style.opacity = '0';
    wait(470).then(complete);
  }

  /* ---------- 3. Done: clean up ---------- */
  var completed = false;
  function complete() {
    if (completed) return;
    completed = true;
    intro.remove();
    root.classList.remove('intro-active');
  }

  // If the intro styles cannot load, step aside and show the homepage.
  function abort() {
    intro.remove();
    root.classList.remove('intro-active');
  }

  (state.assets || Promise.resolve()).then(startLoading, abort);
})();
