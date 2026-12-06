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

/* ---------- 1.1 Show the loader when returning home via a logo ---------- */
document.querySelectorAll('a.logo').forEach(function (logo) {
  var target = new URL(logo.href, window.location.href);
  target.searchParams.set('showLoader', '1');
  logo.href = target.href;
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

themeToggle.addEventListener('click', function () {
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});
applyTheme(document.documentElement.dataset.theme);

/* ---------- 3. Footer year ---------- */
document.getElementById('footer-year').textContent = new Date().getFullYear();
