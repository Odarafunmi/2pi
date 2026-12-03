/* The surprise opens natively; JavaScript only helps bring the gallery into view. */
(function () {
  'use strict';
  var reveal = document.getElementById('surprise-reveal');
  var target = document.getElementById('moments-mosaic');
  if (!reveal || !target) return;
  reveal.addEventListener('toggle', function () {
    if (!reveal.open) return;
    requestAnimationFrame(function () {
      if (!reveal.open) return;
      // The gallery is immediately below the wink. Refresh if available, but
      // never make opening it depend on an animation library or URL change.
      if (window.ScrollTrigger) {
        try { ScrollTrigger.refresh(); } catch (error) { console.warn('Could not refresh animations', error); }
      }
      var heading = document.getElementById('mosaic-title');
      if (heading) heading.focus({ preventScroll: true });
      window.scrollTo(0, window.scrollY + target.getBoundingClientRect().top);
    });
  });
})();
