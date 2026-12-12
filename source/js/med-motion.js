/* Sunlit Mediterranean — scroll motion
 * - Frosted navigation bar that solidifies after the hero
 * - Gentle hero parallax and fade-out
 * - Words that light up one by one as you scroll (Apple-style statement)
 * - Content that fades and rises into view
 * Respects prefers-reduced-motion and never leaves content hidden.
 */
(function () {
  'use strict';

  window.__medMotionReady = true;

  var root = document.documentElement;
  var body = document.body;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animate = root.classList.contains('med-js') && !reduce;

  var hero = document.querySelector('.med-hero-full');
  var statements = Array.prototype.map.call(
    document.querySelectorAll('[data-med-words]'),
    function (el) {
      return { el: el, words: el.querySelectorAll('.med-word'), lit: -1 };
    }
  );

  // ------------------------------------------------------------------
  // Scroll-driven updates (nav state, hero parallax, lit words)
  // ------------------------------------------------------------------
  var ticking = false;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function updateNav(y) {
    var threshold = hero ? Math.max(hero.offsetHeight * 0.55, 80) : 8;
    body.classList.toggle('med-nav-solid', y > threshold);
  }

  function updateHero(y) {
    if (!hero || !animate) return;
    var h = hero.offsetHeight || 1;
    if (y > h * 1.2) return;
    hero.style.setProperty('--p', clamp(y / h, 0, 1).toFixed(4));
  }

  function updateStatements() {
    if (!animate || !statements.length) return;
    var vh = window.innerHeight;
    statements.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      var p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.32), 0, 1);
      var lit = Math.round(p * s.words.length);
      if (lit === s.lit) return;
      s.lit = lit;
      for (var i = 0; i < s.words.length; i++) {
        s.words[i].classList.toggle('is-lit', i < lit);
      }
    });
  }

  function update() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    updateNav(y);
    updateHero(y);
    updateStatements();
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();

  // ------------------------------------------------------------------
  // Fade-and-rise reveals
  // Keep this list in sync with the pre-hidden selectors in styles.styl.
  // ------------------------------------------------------------------
  if (!animate) return;

  var selectors = [
    '.med-reveal',
    '.main-inner.index .post-block',
    '.main-inner.post .post-header',
    '.main-inner.page .post-header',
    '.main-inner.post .post-body > *',
    '.main-inner.page .post-body > *',
    '.main-inner.post .post-footer > *',
    '.posts-collapse .collection-title',
    '.posts-collapse .collection-year',
    '.posts-collapse article',
    '.med-realm-card',
    '.category-list-item',
    '.tag-cloud-tags a'
  ];

  var targets = Array.prototype.slice.call(document.querySelectorAll(selectors.join(',')));

  function show(el, delay) {
    el.style.setProperty('--d', (delay || 0) + 'ms');
    el.classList.add('med-in');
  }

  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { show(el, 0); });
    return;
  }

  // Anything already scrolled past (e.g. restored scroll position) appears instantly.
  targets.forEach(function (el) {
    if (el.getBoundingClientRect().bottom < 0) el.classList.add('med-in', 'med-instant');
  });

  var observer = new IntersectionObserver(function (entries) {
    var batch = entries
      .filter(function (e) { return e.isIntersecting; })
      .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });

    batch.forEach(function (entry, i) {
      show(entry.target, Math.min(i * 90, 540));
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  targets.forEach(function (el) {
    if (!el.classList.contains('med-in')) observer.observe(el);
  });
})();
