/* ============================================================
   story.js · Section 3
   Scroll-drawn timeline, milestone entrances, photo lightbox.
   ============================================================ */
(function () {
  'use strict';
  if (!window.AY) return;
  var AY = window.AY, $ = AY.$, $$ = AY.$$;

  var timelineEl = $('#story-timeline'), svg = $('#story-path');
  var track = $('#story-path-track'), prog = $('#story-path-progress');
  var rider = $('#story-rider'), endEl = $('.story__end'), endHeart = $('#story-end-heart');
  var milestones = $$('.milestone', timelineEl), dots = $$('.story__dot', timelineEl);
  if (!timelineEl) return;

  var drawTween = null, len = 0, ox = 0;

  function place(p) {
    var pt = prog.getPointAtLength(p * len);
    gsap.set(rider, { x: ox + pt.x, y: pt.y });
  }

  /* The path is built from where the milestones actually sit, so it stays
     correct at any width. It is rebuilt when the width changes. */
  function buildPath() {
    if (drawTween) {
      if (drawTween.scrollTrigger) drawTween.scrollTrigger.kill();
      drawTween.kill();
      drawTween = null;
    }
    var desktop = window.innerWidth >= 900;
    var H = timelineEl.offsetHeight;
    var W = desktop ? 120 : 48;
    var cx = W / 2;
    ox = desktop ? timelineEl.offsetWidth / 2 - 60 : 0;

    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.style.height = H + 'px';

    var ys = milestones.map(function (m) {
      var d = $('.milestone__date', m);
      return m.offsetTop + d.offsetTop + d.offsetHeight / 2;
    });

    var amp = desktop ? 34 : 5;
    var y0 = Math.max(0, ys[0] - (desktop ? 90 : 48));
    var y1 = endEl.offsetTop + endEl.offsetHeight / 2 - 24;

    // A straight lead-in, a gentle S between each pair of milestones, a straight lead-out
    var d = 'M' + cx + ' ' + y0 + ' L' + cx + ' ' + ys[0];
    for (var i = 0; i < ys.length - 1; i++) {
      var a = ys[i], b = ys[i + 1], dy = b - a;
      d += ' C' + (cx + amp) + ' ' + (a + dy * 0.35) + ' ' + (cx - amp) + ' ' + (a + dy * 0.65) + ' ' + cx + ' ' + b;
    }
    d += ' L' + cx + ' ' + y1;
    track.setAttribute('d', d);
    prog.setAttribute('d', d);

    len = prog.getTotalLength();
    prog.setAttribute('stroke-dasharray', String(len));
    prog.setAttribute('stroke-dashoffset', String(len));

    dots.forEach(function (dot, i) { gsap.set(dot, { x: ox + cx, y: ys[i] }); });

    var proxy = { v: 1 };
    drawTween = gsap.to(proxy, {
      v: 0,
      ease: 'none',
      onUpdate: function () {
        var p = 1 - proxy.v;
        prog.setAttribute('stroke-dashoffset', String(len * (1 - p)));
        place(p);
      },
      scrollTrigger: { trigger: timelineEl, start: 'top 70%', end: 'bottom 30%', scrub: 0.6 }
    });
    timelineEl.classList.add('is-ready');
  }

  buildPath();
  AY.onResize(buildPath);
  window.addEventListener('load', buildPath);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildPath);

  AY.match(function (env) {
    var reduce = env.reduce;

    milestones.forEach(function (m, i) {
      var date = $('.milestone__date', m), ttl = $('.milestone__title', m);
      var photo = $('.milestone__photo', m), text = $('.milestone__text', m);
      var img = $('img', photo), dot = dots[i];

      env.on(photo, 'click', function () {
        AY.lightbox.open({ img: img, title: ttl.textContent, meta: date.textContent, tapAnywhere: true });
      });

      if (reduce) {
        AY.reveal([date, ttl, photo, text], { trigger: m, start: 'top 85%', from: { y: 0 } });
        return;
      }

      if (AY.once(m)) {
        var tl = gsap.timeline({ paused: true });
        tl.from(date, { letterSpacing: '0.6em', autoAlpha: 0, duration: 0.9, ease: AY.EASE.soft }, 0)
          .from(photo, { clipPath: 'inset(0% 100% 0% 0%)', duration: AY.DUR.slow, ease: 'power3.inOut' }, 0.1)
          .from(ttl, { y: 24, autoAlpha: 0, duration: AY.DUR.base, ease: AY.EASE.soft }, 0.3)
          .fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.5, ease: AY.EASE.spring }, 0.15)
          .fromTo(dot, { '--ring': 1 }, { '--ring': 2.6, duration: 0.9, ease: 'power2.out' }, 0.3);
        AY.playOnce(m, 'top 78%', function () { return tl; });
        AY.revealLines(text, { trigger: m, start: 'top 78%', delay: 0.45, stagger: 0.1 });
      }

      // Photo parallax inside its frame
      gsap.fromTo(img, { yPercent: -8 }, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    if (reduce) return;

    // The last milestone ends with a heart that draws itself, then fills
    var hp = $('path', endHeart), L = hp.getTotalLength();
    gsap.set(hp, { strokeDasharray: L, strokeDashoffset: L });
    ScrollTrigger.create({
      trigger: endEl, start: 'top 85%', once: true,
      onEnter: function () {
        gsap.to(hp, {
          strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut',
          onComplete: function () { gsap.to(hp, { fill: '#E8506E', duration: 0.5, ease: 'power2.out' }); }
        });
      }
    });
  });
})();
