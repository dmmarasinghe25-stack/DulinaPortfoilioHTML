/* ==========================================================
   main.js  -  shared behaviour used on every page
   1. Mobile navigation menu
   2. Light / dark theme toggle
   3. Footer year
   ========================================================== */

/* ---------- 1. Mobile navigation menu ---------- */
var menuToggle = document.getElementById('menu-toggle');
var nav = document.getElementById('nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuToggle.textContent = open ? '✕' : '☰';
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', function () {
  setMenu(!nav.classList.contains('open'));
});
nav.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', function () { setMenu(false); });
});
document.querySelector('.site-header .logo').addEventListener('click', function () {
  setMenu(false);
});

/* ---------- 2. Light / dark theme toggle ---------- */
var themeToggle = document.getElementById('theme-toggle');

function applyTheme(theme) {
  var dark = theme === 'dark';
  var next = dark ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  themeToggle.querySelector('span').textContent = dark ? '☀' : '☾';
  themeToggle.setAttribute('aria-label', 'Switch to ' + next + ' mode');
  themeToggle.title = 'Switch to ' + next + ' mode';
  try { window.localStorage.setItem('portfolio-theme', theme); } catch (e) {}
}

/* ---------- 2.1 Ink wipe: the new theme spreads out from the toggle ---------- */
var themeWiping = false;

function switchTheme() {
  var nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Older browsers / reduce motion: switch instantly, as before.
  if (!document.startViewTransition || reduceMotion) {
    applyTheme(nextTheme);
    return;
  }
  if (themeWiping) return; // ignore fast double-clicks while the ink spreads
  themeWiping = true;

  // Centre of the toggle; fall back to the top-right corner if it is hidden.
  var box = themeToggle.getBoundingClientRect();
  var x = box.width ? box.left + box.width / 2 : window.innerWidth - 40;
  var y = box.height ? box.top + box.height / 2 : 40;
  // Far enough to cover the farthest corner of the screen.
  var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  var root = document.documentElement;
  root.classList.add('theme-wiping');

  var transition = document.startViewTransition(function () {
    applyTheme(nextTheme);
  });

  transition.ready.then(function () {
    root.animate(
      { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
      { duration: 750, easing: 'cubic-bezier(.65, .05, .36, 1)', pseudoElement: '::view-transition-new(root)' }
    );
  }).catch(function () {});

  transition.finished.then(done, done);
  function done() {
    root.classList.remove('theme-wiping');
    themeWiping = false;
  }
}

themeToggle.addEventListener('click', switchTheme);
applyTheme(document.documentElement.dataset.theme);

/* ---------- 3. Footer year ---------- */
document.getElementById('footer-year').textContent = new Date().getFullYear();
