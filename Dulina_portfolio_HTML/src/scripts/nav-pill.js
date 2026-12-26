/* ==========================================================
   nav-pill.js  -  the lime "current page" pill glides between
   menu items: the front edge moves first and the back edge
   catches up, like a stretchy blob.

   Desktop: the click navigates straight away; the new page
   starts the pill where it was and glides it to the new item
   (the header itself stays still during the page change, see
   the view-transition rules in styles.css).
   Mobile menu: the pill glides inside the open menu first,
   then the page changes.
   On "Let's Talk" the pill becomes a lime ring around the
   button, so the button keeps its own look.
   ========================================================== */
(function () {
  'use strict';

  var nav = document.getElementById('nav');
  if (!nav || nav.querySelector('.nav-pill')) return;

  var links = Array.prototype.slice.call(nav.querySelectorAll(':scope > a'));
  var active = nav.querySelector(':scope > a.active');
  if (!active) return;

  var STORE_KEY = 'navPillFrom';
  var LEAD_MS = 320;   // front edge
  var TRAIL_DELAY = 90; // back edge waits a moment...
  var TRAIL_MS = 430;  // ...then catches up
  var CTA_RING = 4;    // lime ring around "Let's Talk"
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var pill = document.createElement('span');
  pill.className = 'nav-pill';
  pill.setAttribute('aria-hidden', 'true');
  nav.insertBefore(pill, nav.firstChild);
  nav.classList.add('has-pill');

  // Position of a menu item inside the nav (ignores the mobile menu's open/close scale).
  function rectFor(link) {
    var ring = link.classList.contains('nav-cta') ? CTA_RING : 0;
    return {
      left: link.offsetLeft - ring,
      top: link.offsetTop - ring,
      right: link.offsetLeft + link.offsetWidth + ring,
      bottom: link.offsetTop + link.offsetHeight + ring,
      radius: ring ? 8 : 6
    };
  }

  function draw(r) {
    pill.style.left = r.left + 'px';
    pill.style.top = r.top + 'px';
    pill.style.width = Math.max(0, r.right - r.left) + 'px';
    pill.style.height = Math.max(0, r.bottom - r.top) + 'px';
    pill.style.borderRadius = r.radius + 'px';
  }

  var gliding = false;
  var current = rectFor(active);

  function place() {
    if (gliding) return;
    current = rectFor(active);
    draw(current);
  }

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }

  // Glide from `from` to the item `to`; the edge facing the direction of travel leads.
  function glide(from, to, done) {
    if (reduceMotion) {
      active = to;
      place();
      if (done) done();
      return;
    }
    gliding = true;
    var start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = now - start;
      var target = rectFor(to); // live, so late font loading can't leave it off
      var dx = (target.left + target.right) - (from.left + from.right);
      var dy = (target.top + target.bottom) - (from.top + from.bottom);
      var lead = easeOut(clamp(t / LEAD_MS));
      var trail = easeInOut(clamp((t - TRAIL_DELAY) / TRAIL_MS));
      function edge(a, b, leading) { return a + (b - a) * (leading ? lead : trail); }
      var r = {
        left: edge(from.left, target.left, dx < 0),
        right: edge(from.right, target.right, dx >= 0),
        top: edge(from.top, target.top, dy < 0),
        bottom: edge(from.bottom, target.bottom, dy >= 0),
        radius: from.radius + (target.radius - from.radius) * trail
      };
      draw(r);
      current = r;
      if (t < Math.max(LEAD_MS, TRAIL_DELAY + TRAIL_MS)) {
        requestAnimationFrame(frame);
      } else {
        gliding = false;
        active = to;
        place();
        if (done) done();
      }
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Arriving on a page: continue the glide ---------- */
  var from = null;
  try {
    var saved = JSON.parse(window.sessionStorage.getItem(STORE_KEY) || 'null');
    window.sessionStorage.removeItem(STORE_KEY);
    if (saved && Date.now() - saved.time < 5000 && saved.viewport === window.innerWidth &&
        saved.href === active.href.split('#')[0]) {
      from = saved.rect;
    }
  } catch (e) { /* no storage: just show the pill in place */ }

  if (from) {
    draw(from);
    current = from;
    glide(from, active);
  } else {
    place();
  }

  /* ---------- Clicking a menu item ---------- */
  links.forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || link.target) return;
      var href = link.href.split('#')[0];
      if (link === active || href === window.location.href.split('#')[0]) return; // same page

      var menuOpen = nav.classList.contains('open');
      if (menuOpen && !reduceMotion) {
        // Mobile menu: show the glide in the open menu, then change page.
        event.preventDefault();
        event.stopImmediatePropagation(); // keep the menu open while the pill moves
        glide(current, link, function () { window.location.href = link.href; });
        return;
      }

      // Desktop: hand the pill's position to the next page and go now.
      try {
        window.sessionStorage.setItem(STORE_KEY, JSON.stringify({
          rect: current,
          href: href,
          viewport: window.innerWidth,
          time: Date.now()
        }));
      } catch (e) {}
    });
  });

  /* ---------- Keep it in place ---------- */
  window.addEventListener('resize', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  window.addEventListener('load', place);
  // Coming back with the Back button (page restored from memory).
  window.addEventListener('pageshow', function (event) { if (event.persisted) place(); });
})();
