// Shared behavior for every case study page.
(function () {
  // Sidebar index: built from every <section class="cs-section" id="…" data-nav="Label">.
  // Add, remove, rename or reorder sections in the HTML and the sidebar follows.
  var index = document.querySelector('.cs-index');
  var sections = Array.prototype.slice.call(document.querySelectorAll('.cs-section[data-nav][id]'));
  if (index && sections.length) {
    var links = sections.map(function (s) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + s.id;
      a.textContent = s.getAttribute('data-nav');
      li.appendChild(a);
      index.appendChild(li);
      return a;
    });
    // Highlight the section currently in view
    var update = function () {
      var current = 0;
      sections.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * 0.35) current = i; });
      links.forEach(function (a, i) { a.classList.toggle('active', i === current); });
    };
    addEventListener('scroll', update, { passive: true });
    update();
  }

  // Carousels: arrows + dots; swipe works natively on touch. One-slide carousels get no controls.
  document.querySelectorAll('.carousel').forEach(function (car) {
    var track = car.querySelector('.track');
    var slides = track.children;
    if (slides.length < 2) return;
    var arrow = function (d) { return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>'; };
    var prev = document.createElement('button'), next = document.createElement('button');
    prev.className = 'car-btn car-prev'; prev.setAttribute('aria-label', 'Previous'); prev.innerHTML = arrow('M10 3 5 8l5 5');
    next.className = 'car-btn car-next'; next.setAttribute('aria-label', 'Next'); next.innerHTML = arrow('M6 3l5 5-5 5');
    var dots = document.createElement('div'); dots.className = 'dots';
    Array.prototype.forEach.call(slides, function (s, i) {
      var b = document.createElement('button');
      b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      b.addEventListener('click', function () { go(i); });
      dots.appendChild(b);
    });
    car.append(prev, next, dots);
    function current() { return Math.round(track.scrollLeft / track.clientWidth); }
    function go(i) { track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' }); }
    // Wraps: Next on the last slide scrolls back to the first, Previous on the first scrolls to the last.
    // The smooth scroll animates across the slides in between, so the jump is visible, not instant.
    function step(d) { var n = slides.length; go((current() + d + n) % n); }
    function sync() {
      var i = current();
      Array.prototype.forEach.call(dots.children, function (d, j) { d.setAttribute('aria-current', j === i); });
    }
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    track.addEventListener('scroll', function () { requestAnimationFrame(sync); }, { passive: true });
    sync();

    // Auto-advance: add data-autoplay="2000" (ms) to a .carousel. A Pause/Play button turns it off.
    // It also waits while the pointer or keyboard focus is on the carousel or it's mostly off screen,
    // and starts paused for people who prefer reduced motion.
    var delay = parseInt(car.getAttribute('data-autoplay'), 10);
    if (!delay) return;
    var playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hovered = false, timer = null;
    var toggle = document.createElement('button');
    toggle.className = 'car-toggle';
    car.appendChild(toggle);
    function paint() {
      toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
      toggle.innerHTML = playing
        ? '<svg viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="3" width="2.5" height="10" rx="1"/><rect x="9.5" y="3" width="2.5" height="10" rx="1"/></svg><span>Pause</span>'
        : '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M5 3.5v9a.6.6 0 0 0 .9.5l7-4.5a.6.6 0 0 0 0-1l-7-4.5a.6.6 0 0 0-.9.5z"/></svg><span>Play</span>';
    }
    function onScreen() {
      var r = car.getBoundingClientRect();
      var seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      return seen > r.height / 2;
    }
    function schedule() {
      clearTimeout(timer);
      if (!playing) return;
      timer = setTimeout(function () {
        if (!hovered && onScreen() && document.visibilityState === 'visible') step(1);
        schedule();
      }, delay);
    }
    toggle.addEventListener('click', function () { playing = !playing; paint(); schedule(); });
    car.addEventListener('mouseenter', function () { hovered = true; });
    car.addEventListener('mouseleave', function () { hovered = false; schedule(); });
    car.addEventListener('focusin', function (e) { if (e.target !== toggle) hovered = true; });
    car.addEventListener('focusout', function () { hovered = false; });
    [prev, next, dots].forEach(function (el) { el.addEventListener('click', schedule); });  // restart the timer after a manual move
    paint();
    schedule();
  });
})();

/* Cover screen recordings: autoplay unless the visitor prefers reduced motion, with a Pause / Play button */
(function () {
  var PAUSE = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="2.6" height="9" rx=".6" fill="currentColor"/><rect x="7.4" y="1.5" width="2.6" height="9" rx=".6" fill="currentColor"/></svg>Pause';
  var PLAY = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.6v8.8a.6.6 0 0 0 .9.5l7-4.4a.6.6 0 0 0 0-1L3.9 1.1a.6.6 0 0 0-.9.5z" fill="currentColor"/></svg>Play';
  document.querySelectorAll('.cs-cover').forEach(function (cover) {
    var video = cover.querySelector('video.cover-video'), btn = cover.querySelector('.video-toggle');
    if (!video || !btn) return;
    function paint() {
      var playing = !video.paused;
      btn.innerHTML = playing ? PAUSE : PLAY;
      btn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    }
    video.addEventListener('play', paint);
    video.addEventListener('pause', paint);
    btn.addEventListener('click', function () { video.paused ? video.play() : video.pause(); });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var p = video.play(); if (p && p.catch) p.catch(paint);
    }
    paint();
  });
})();
