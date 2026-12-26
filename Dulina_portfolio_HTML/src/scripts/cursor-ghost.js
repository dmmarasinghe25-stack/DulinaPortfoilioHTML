/* ==========================================================
   cursor-ghost.js  -  custom cursor + ghost copies that trail it
   - Replaces the mouse cursor with the site's rounded arrow
     (lime over links and buttons, text caret in form fields).
   - Faded copies of the same arrow follow the cursor, each one
     a little behind the one in front, and merge back into the
     cursor when it stops.
   - Visual only: never blocks clicks (pointer-events: none).
   - Only on devices with a mouse. The trail is off for
     "reduce motion" and while the homepage intro is playing.
   ========================================================== */
(function () {
  'use strict';

  if (window.__cursorGhost) return; // never start twice
  window.__cursorGhost = true;

  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canHover) return;

  var GHOSTS = 5;          // number of copies
  var FOLLOW = 0.35;       // how quickly each copy catches up (0-1, per frame at 60fps)
  var MAX_OPACITY = 0.5;   // opacity of the first copy; the rest fade from there

  /* ---------- The arrow shape ---------- */
  var SIZE_W = 14;
  var SIZE_H = 22;
  var HOTSPOT_X = 2;       // where the click lands: the rounded top-left tip
  var HOTSPOT_Y = 3;
  var SHAPE = 'M2 12C1 3 8 -1 15 3L79 50C88 56 86 69 75 69L52 70C42 70 35 74 29 83L19 96C14 103 5 101 5 92Z';

  function arrowSvg(fill, outline) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + SIZE_W + '" height="' + SIZE_H +
      '" viewBox="-4 -4 92 106"><path d="' + SHAPE + '" fill="' + fill + '" stroke="' + outline +
      '" stroke-width="7" stroke-linejoin="round"/></svg>';
  }

  function cursorValue(fill, outline, fallback) {
    return 'url("data:image/svg+xml,' + encodeURIComponent(arrowSvg(fill, outline)) + '") ' +
      HOTSPOT_X + ' ' + HOTSPOT_Y + ', ' + fallback;
  }

  /* ---------- 1. The real cursor ---------- */
  var style = document.createElement('style');
  style.textContent =
    'html.has-custom-cursor, html.has-custom-cursor * { cursor: ' + cursorValue('#000000', '#ffffff', 'auto') + ' !important; }' +
    // Clickable things: same arrow in the site's lime.
    'html.has-custom-cursor a, html.has-custom-cursor a *, html.has-custom-cursor button, html.has-custom-cursor button *,' +
    'html.has-custom-cursor label, html.has-custom-cursor select, html.has-custom-cursor summary,' +
    'html.has-custom-cursor [role="button"], html.has-custom-cursor input[type="submit"], html.has-custom-cursor input[type="button"],' +
    'html.has-custom-cursor input[type="checkbox"], html.has-custom-cursor input[type="radio"] { cursor: ' +
    cursorValue('#c4e85a', '#191a17', 'pointer') + ' !important; }' +
    // Typing fields keep the text caret.
    'html.has-custom-cursor textarea, html.has-custom-cursor [contenteditable="true"],' +
    'html.has-custom-cursor input:not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]) { cursor: text !important; }' +
    'html.has-custom-cursor button:disabled, html.has-custom-cursor button:disabled * { cursor: not-allowed !important; }';
  document.head.appendChild(style);
  document.documentElement.classList.add('has-custom-cursor');

  /* ---------- 2. The ghost copies ---------- */
  if (reduceMotion) return;

  var GHOST = arrowSvg('#000000', '#ffffff');

  var layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483646;overflow:hidden;';

  var ghosts = [];
  for (var i = 0; i < GHOSTS; i++) {
    var el = document.createElement('div');
    el.innerHTML = GHOST;
    el.style.cssText =
      'position:absolute;left:0;top:0;width:' + SIZE_W + 'px;height:' + SIZE_H + 'px;opacity:0;' +
      'will-change:transform,opacity;transform:translate3d(-100px,-100px,0);';
    layer.appendChild(el);
    ghosts.push({ el: el, x: 0, y: 0, maxOpacity: MAX_OPACITY * (1 - i / GHOSTS) });
  }

  var mouseX = 0;
  var mouseY = 0;
  var hasMouse = false;
  var running = false;
  var lastTime = 0;

  function introPlaying() {
    return document.documentElement.classList.contains('intro-active');
  }

  function frame(now) {
    var dt = lastTime ? Math.min(now - lastTime, 64) : 16.7;
    lastTime = now;
    // Same feel at any refresh rate (60Hz, 120Hz, 144Hz...).
    var follow = 1 - Math.pow(1 - FOLLOW, dt / 16.7);
    var hidden = !hasMouse || introPlaying();
    var settled = true;

    var targetX = mouseX;
    var targetY = mouseY;
    for (var i = 0; i < ghosts.length; i++) {
      var g = ghosts[i];
      g.x += (targetX - g.x) * follow;
      g.y += (targetY - g.y) * follow;

      // Fade with distance from the real cursor: invisible once merged back in.
      var gap = Math.hypot(mouseX - g.x, mouseY - g.y);
      var opacity = hidden ? 0 : g.maxOpacity * Math.min(1, gap / 14);
      if (gap > 0.3) settled = false;

      g.el.style.transform = 'translate3d(' + (g.x - HOTSPOT_X) + 'px,' + (g.y - HOTSPOT_Y) + 'px,0)';
      g.el.style.opacity = opacity.toFixed(3);

      targetX = g.x;
      targetY = g.y;
    }

    // Sleep when everything has caught up; wake again on the next mouse move.
    if (settled || hidden) {
      running = false;
      lastTime = 0;
      return;
    }
    requestAnimationFrame(frame);
  }

  function wake() {
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  }

  function onMove(event) {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    mouseX = event.clientX;
    mouseY = event.clientY;
    if (!hasMouse) {
      // First move (or back into the window): start the copies at the cursor.
      ghosts.forEach(function (g) { g.x = mouseX; g.y = mouseY; });
      hasMouse = true;
    }
    wake();
  }

  function hideAll() {
    hasMouse = false;
    ghosts.forEach(function (g) { g.el.style.opacity = '0'; });
  }

  function start() {
    document.body.appendChild(layer);
    window.addEventListener('pointermove', onMove, { passive: true });
    // Mouse left the browser window.
    document.documentElement.addEventListener('mouseleave', hideAll);
    window.addEventListener('blur', hideAll);
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
