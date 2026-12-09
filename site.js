// Shared behavior for every page: footer year + phone menu
(function () {
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Phone menu: toggle, close on link tap, Escape, or resizing up to tablet/desktop
  var header = document.getElementById('site-header');
  if (!header) return;
  var btn = header.querySelector('.menu-btn');
  function setOpen(open) {
    header.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  btn.addEventListener('click', function () { setOpen(!header.classList.contains('open')); });
  header.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  matchMedia('(min-width: 810px)').addEventListener('change', function (e) { if (e.matches) setOpen(false); });
})();
