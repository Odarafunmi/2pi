/* ============================================================
   main.js · Page-level behaviour
   The scroll-progress hairline, and ScrollTrigger refreshes
   after images and fonts have settled.
   ============================================================ */
(function () {
  'use strict';
  if (!window.AY) return;
  var AY = window.AY, $ = AY.$, $$ = AY.$$;

  /* ------------------------------------------------------------
     Entrances for everything marked in the markup. The hero title
     is left alone: the opening section plays its own timeline.
     ------------------------------------------------------------ */
  $$('[data-reveal]').forEach(function (el) {
    AY.reveal(el, { start: 'top 90%' });
  });
  $$('[data-split-words]').forEach(function (el) {
    if (el.id === 'hero-title') return;
    AY.revealWords(el, { start: 'top 88%' });
  });

  /* ------------------------------------------------------------
     Scroll-progress hairline
     ------------------------------------------------------------ */
  var bar = $('#progress-bar');
  if (bar) {
    gsap.to(bar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.2
      }
    });
  }

  /* ------------------------------------------------------------
     Lazy images change the height of the page as they load, so
     ScrollTrigger has to recalculate once they have settled.
     ------------------------------------------------------------ */
  var pending = 0;
  function settled() {
    if (--pending > 0) return;
    pending = 0;
    ScrollTrigger.refresh();
  }
  $$('img').forEach(function (img) {
    if (img.complete) return;
    pending++;
    img.addEventListener('load', settled, { once: true });
    img.addEventListener('error', settled, { once: true });
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }

  /* A late-loading image below the fold can still shift things. */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var img = entry.target;
        io.unobserve(img);
        if (img.complete) return;
        pending++;
        img.addEventListener('load', settled, { once: true });
        img.addEventListener('error', settled, { once: true });
      });
    }, { rootMargin: '300px 0px' });
    $$('img[loading="lazy"]').forEach(function (img) { io.observe(img); });
  }
})();
