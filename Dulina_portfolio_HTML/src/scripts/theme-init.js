/* ==========================================================
   theme-init.js
   Runs in <head> BEFORE the page paints so the saved (or
   system) theme is applied immediately with no flash.
   ========================================================== */
(function () {
  var theme = 'light';
  try {
    var saved = window.localStorage.getItem('portfolio-theme');
    theme = saved
      ? saved
      : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch (e) {}
  document.documentElement.dataset.theme = theme;
})();
