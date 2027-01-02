/* Home page behaviour. Vanilla JS; the page reads fully without it. */
(function () {
  'use strict';
  var root = document.documentElement;
  var anim = root.classList.contains('anim');
  root.classList.add('ready');

  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function clamp(n) { return Math.max(0, Math.min(1, n)); }

  /* Menu (small screens) */
  var bar = $('.bar'), menu = $('.menu');
  function setMenu(open) { bar.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); }
  menu.addEventListener('click', function () { setMenu(!bar.classList.contains('open')); });
  $('#links').addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && bar.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  /* About: the sentence lights up word by word as it is read */
  var big = $('[data-words]'), words = [];
  if (anim && big) {
    var parts = big.textContent.split(' ');
    big.textContent = '';
    parts.forEach(function (w, i) {
      var s = document.createElement('span');
      s.textContent = w;
      words.push(s);
      big.append(s, i < parts.length - 1 ? ' ' : '');
    });
  }

  /* Everything tied to scroll position, once per frame */
  var hero = $('.hero'), stops = $$('.stops li'), step = $('[data-step]');
  var links = $$('#links a'), ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight, max = root.scrollHeight - vh;
    bar.classList.toggle('solid', y > 40);
    bar.style.setProperty('--read', max > 0 ? clamp(y / max) : 0);

    var current = null;
    links.forEach(function (a) {
      var t = $(a.getAttribute('href'));
      if (t.getBoundingClientRect().top < vh * 0.4) current = a;
    });
    if (max - y < 4) current = links[links.length - 1];
    links.forEach(function (a) { if (a === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });

    if (!anim) return;
    hero.style.setProperty('--sink', Math.min(y, hero.offsetHeight));   // the name sets behind the city

    var b = big.getBoundingClientRect();
    var lit = Math.round(clamp((vh * 0.85 - b.top) / (b.height + vh * 0.25)) * words.length);
    words.forEach(function (w, i) { w.classList.toggle('lit', i < lit); });

    var focus = vh * 0.6, n = 0;
    stops.forEach(function (li, i) {
      var r = li.getBoundingClientRect(), on = r.top + 22 <= focus;
      li.style.setProperty('--p', clamp((focus - r.top - 45) / (r.height - 45)).toFixed(3));
      li.classList.toggle('lit', on);
      if (on) n = i;
    });
    step.textContent = '0' + (n + 1);
  }
  function queue() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();

  /* Reveal on scroll, and count the figures up as they appear */
  var reveals = $$('[data-reveal]');
  if (anim) {
    var seen = new Map();
    reveals.forEach(function (el) {
      var i = seen.get(el.parentElement) || 0;
      el.style.setProperty('--i', i);
      seen.set(el.parentElement, i + 1);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        // anything already scrolled past counts too, so a jump never leaves gaps
        if (!en.isIntersecting && en.boundingClientRect.top > 0) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
        var c = en.target.querySelector('[data-count]');
        if (c) countUp(c);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }
  function countUp(el) {
    var to = Number(el.dataset.count), start = performance.now();
    (function tick(now) {
      var t = clamp((now - start) / 1100);
      el.textContent = Math.round(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }

  /* A soft light follows the pointer across the featured role */
  var flag = $('.flag');
  flag.addEventListener('pointermove', function (e) {
    var r = flag.getBoundingClientRect();
    flag.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    flag.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });

  /* Copy email */
  var copy = $('[data-copy]'), status = $('.status');
  copy.addEventListener('click', function () {
    var text = copy.dataset.copy;
    function failed() { status.textContent = 'Could not copy. The address is ' + text; }
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(text).then(function () { status.textContent = 'Email address copied.'; }, failed);
  });
})();
