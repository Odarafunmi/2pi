/* ============================================================
   finale.js · Section 8
   Seven lanterns carrying seven promises. Lighting all seven
   turns the page to night and brings in the heart; pressing
   the heart reveals the closing message, the photo and the
   countdown to month eight.
   ============================================================ */
(function () {
  'use strict';
  if (!window.AY) return;
  var AY = window.AY, $ = AY.$, $$ = AY.$$;

  var PAPER = '#FFFCFB', WINE = '#4A1428', BLUSH = '#F9C9D4', GOLD = '#C9A15B';
  var TARGET = Date.parse('2027-01-02T00:00:00+01:00');

  var section = $('#promises'), lanterns = $('#lanterns'), lanternEls = $$('.lantern', lanterns);
  var swap = $('#promise-swap'), countEl = $('#promise-count'), skip = $('#finale-skip');
  var content = $('#finale'), ring = $('#finale-ring'), heart = $('#finale-heart');
  var message = $('#finale-message'), signature = $('#finale-signature'), photo = $('#finale-photo');
  var photoImg = photo ? $('img', photo) : null;
  var cd = $('#countdown'), cdDays = $('#countdown-days'), cdHours = $('#countdown-hours'), cdLive = $('#countdown-live');
  var replay = $('#replay');
  if (!section || !lanterns || !heart || !content) return;

  var lit = 0, night = false, pressed = false;
  var nightTl = null, pressTl = null, cdTimer = null, nightCall = null;
  var stars = [], starTweens = [];
  var odoD = cdDays ? new AY.Odometer(cdDays, { minDigits: 2 }) : null;
  var odoH = cdHours ? new AY.Odometer(cdHours, { minDigits: 2 }) : null;

  var messageLines = message ? $$('p', message).filter(function (p) { return p !== signature; }) : [];
  var tintTargets = $$('.label, .section__intro, .text-btn', section);
  var goldTargets = $$('.signature', section);

  /* ------------------------------------------------------------
     Tracker
     ------------------------------------------------------------ */
  function rollCount(n) {
    var old = countEl.firstElementChild;
    var next = document.createElement('span');
    next.textContent = String(n);
    if (AY.isReduced() || !old || old.textContent === String(n)) {
      countEl.textContent = '';
      countEl.appendChild(next);
      return;
    }
    gsap.to(old, { yPercent: -100, duration: 0.2, ease: 'power2.in', onComplete: function () { old.remove(); } });
    gsap.fromTo(next, { yPercent: 100 }, { yPercent: 0, duration: 0.3, delay: 0.15, ease: AY.EASE.soft });
    countEl.appendChild(next);
  }
  countEl.innerHTML = '<span>0</span>';

  /* ------------------------------------------------------------
     Promise card: old text leaves upward, new text rises in
     ------------------------------------------------------------ */
  function showPromise(n, instant) {
    var empty = $('.promise__empty', swap);
    var current = $('.promise__item.is-current', swap);
    var next = $$('.promise__item', swap).filter(function (el) { return Number(el.dataset.promise) === n; })[0];
    if (empty) empty.hidden = true;
    if (current === next) return;

    if (instant || AY.isReduced()) {
      if (current) {
        current.hidden = true;
        current.classList.remove('is-current');
        gsap.set(current, { clearProps: 'transform,opacity,visibility' });
      }
      if (next) {
        next.hidden = false;
        next.classList.add('is-current');
        gsap.set(next, { clearProps: 'transform,opacity,visibility' });
      }
      return;
    }

    if (current) {
      gsap.to(current, {
        yPercent: -20, autoAlpha: 0, duration: 0.25, ease: 'power2.in', overwrite: true,
        onComplete: function () {
          current.hidden = true;
          current.classList.remove('is-current');
          gsap.set(current, { clearProps: 'transform,opacity,visibility' });
        }
      });
    }
    if (next) {
      next.hidden = false;
      next.classList.add('is-current');
      gsap.fromTo(next, { yPercent: 20, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out', delay: current ? 0.2 : 0 });
    }
  }

  function resetPromise() {
    var empty = $('.promise__empty', swap);
    $$('.promise__item', swap).forEach(function (el) {
      gsap.killTweensOf(el);
      el.hidden = true;
      el.classList.remove('is-current');
      gsap.set(el, { clearProps: 'transform,opacity,visibility' });
    });
    if (empty) empty.hidden = false;
  }

  /* ------------------------------------------------------------
     Lanterns
     ------------------------------------------------------------ */
  function sparks(el) {
    for (var i = 0; i < 6; i++) {
      var s = document.createElement('i');
      s.className = 'lantern__spark';
      el.appendChild(s);
      gsap.fromTo(s,
        { x: gsap.utils.random(-14, 14), y: gsap.utils.random(-6, 14), scale: gsap.utils.random(0.6, 1.3), opacity: 1 },
        {
          x: gsap.utils.random(-34, 34), y: gsap.utils.random(-96, -58), opacity: 0,
          duration: gsap.utils.random(0.8, 1.3), delay: i * 0.07, ease: 'power1.out',
          onComplete: function () { s.remove(); }
        });
    }
  }

  function light(el, instant) {
    if (el.classList.contains('is-lit')) return;
    el.classList.add('is-lit');
    el.setAttribute('aria-pressed', 'true');
    lit++;
    rollCount(lit);
    showPromise(Number(el.dataset.promise), instant);

    var halo = $('.lantern__halo', el), litPath = $('.lantern__lit', el), svg = $('.lantern__svg', el);
    if (instant || AY.isReduced()) {
      gsap.set(litPath, { opacity: 1 });
      gsap.set(halo, { opacity: 0, scale: 0 });
      return;
    }
    gsap.to(litPath, { opacity: 1, duration: 0.7, ease: 'power2.out', overwrite: true });
    gsap.fromTo(halo, { scale: 0, opacity: 1 }, { scale: 2.4, opacity: 0, duration: 1.2, ease: 'power2.out', overwrite: true });
    gsap.fromTo(svg, { scale: 1 }, { scale: 1.12, duration: 0.35, ease: AY.EASE.spring, transformOrigin: '50% 100%', yoyo: true, repeat: 1, overwrite: true });
    sparks(el);
  }

  function onLantern(el) {
    if (el.classList.contains('is-lit')) return;
    light(el, false);
    if (lit === 7 && !night) {
      if (nightCall) nightCall.kill();
      nightCall = gsap.delayedCall(0.6, function () { toNight(false); });
    }
  }

  lanternEls.forEach(function (el) {
    el.addEventListener('click', function () { onLantern(el); });
  });

  /* ------------------------------------------------------------
     The page turns to night
     ------------------------------------------------------------ */
  function twinkle() {
    lanternEls.forEach(function (el) {
      for (var i = 0; i < 3; i++) {
        var s = document.createElement('i');
        s.className = 'finale__star';
        el.appendChild(s);
        stars.push(s);
        gsap.set(s, { x: gsap.utils.random(-30, 30), y: gsap.utils.random(-44, 44), scale: gsap.utils.random(0.7, 1.5) });
        starTweens.push(gsap.to(s, {
          opacity: gsap.utils.random(0.5, 1), duration: gsap.utils.random(0.7, 1.8),
          ease: 'sine.inOut', repeat: -1, yoyo: true, delay: -gsap.utils.random(0, 2)
        }));
      }
    });
  }

  function hideRest() {
    gsap.set(messageLines, { y: 24, autoAlpha: 0 });
    gsap.set(photo, { autoAlpha: 0 });
    if (photoImg) gsap.set(photoImg, { clipPath: 'circle(0% at 50% 50%)', scale: 1.2 });
    gsap.set(signature, { clipPath: 'inset(0% 100% 0% 0%)' });
    gsap.set(cd, { y: 20, autoAlpha: 0 });
  }

  function toNight(instant) {
    if (night) return;
    night = true;
    section.classList.add('is-finale');
    hideRest();
    gsap.set(heart, { scale: 0, autoAlpha: 0 });
    var reduce = AY.isReduced();

    if (instant) {
      gsap.set(section, { backgroundColor: WINE, color: PAPER });
      gsap.set(tintTargets, { color: BLUSH });
      gsap.set(goldTargets, { color: GOLD });
      gsap.set(lanternEls, { y: -24 });
      gsap.set(heart, { scale: 1, autoAlpha: 1 });
      ScrollTrigger.refresh();
      return;
    }

    var dur = reduce ? 0.6 : 1.6;
    nightTl = gsap.timeline({ onComplete: function () { ScrollTrigger.refresh(); } });
    nightTl.to(section, { backgroundColor: WINE, color: PAPER, duration: dur, ease: reduce ? 'none' : 'power2.inOut' }, 0)
      .to(tintTargets, { color: BLUSH, duration: dur, ease: reduce ? 'none' : 'power2.inOut' }, 0)
      .to(goldTargets, { color: GOLD, duration: dur, ease: reduce ? 'none' : 'power2.inOut' }, 0)
      .to(lanternEls, { y: -24, duration: dur, ease: reduce ? 'none' : 'power2.inOut' }, 0);

    if (reduce) {
      nightTl.to(heart, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'none' }, 0.3);
      return;
    }
    nightTl.add(twinkle, 0.8)
      .to(heart, { scale: 1, autoAlpha: 1, duration: 1.2, ease: AY.EASE.pop }, 0.9);
  }

  /* ------------------------------------------------------------
     Press the heart
     ------------------------------------------------------------ */
  function pulse() {
    if (AY.isReduced()) return;
    gsap.fromTo(ring, { scale: 1, opacity: 0.9 }, { scale: 2.6, opacity: 0, duration: 1.2, ease: 'power2.out', overwrite: true });
  }

  function press() {
    if (!night) return;
    var reduce = AY.isReduced();

    if (pressed) {
      // pressing it again is allowed: another pulse and a few more hearts
      pulse();
      if (!reduce) {
        var r = heart.getBoundingClientRect();
        for (var k = 0; k < 8; k++) {
          AY.hearts.spawn({
            x: r.left + r.width / 2 + gsap.utils.random(-30, 30), y: r.top + r.height / 2,
            dx: gsap.utils.random(-120, 120), dy: gsap.utils.random(-320, -180),
            scale: gsap.utils.random(0.7, 1.3), rotate: gsap.utils.random(-30, 30), spin: gsap.utils.random(-60, 60),
            duration: gsap.utils.random(1.6, 2.4), ease: 'power1.out'
          });
        }
      }
      return;
    }
    pressed = true;

    if (reduce) {
      // hearts are replaced by a simple glow: everything fades in
      gsap.to(messageLines, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'none', stagger: 0.08 });
      gsap.to(photo, { autoAlpha: 1, duration: 0.6, ease: 'none' });
      if (photoImg) gsap.set(photoImg, { clipPath: 'circle(50% at 50% 50%)', scale: 1 });
      gsap.to(signature, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'none' });
      gsap.to(cd, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'none', onComplete: startCountdown });
      return;
    }

    pulse();
    gsap.fromTo(heart, { scale: 0.9 }, { scale: 1, duration: 0.8, ease: AY.EASE.pop, overwrite: 'auto' });

    // thirty hearts rise from the bottom of the screen
    for (var i = 0; i < 30; i++) {
      AY.hearts.spawn({
        x: gsap.utils.random(0.04, 0.96) * window.innerWidth,
        y: window.innerHeight + gsap.utils.random(10, 60),
        dx: gsap.utils.random(-70, 70),
        dy: -gsap.utils.random(0.4, 0.95) * window.innerHeight,
        scale: gsap.utils.random(0.6, 1.5),
        rotate: gsap.utils.random(-30, 30), spin: gsap.utils.random(-40, 40),
        duration: gsap.utils.random(1.8, 3), ease: 'power1.out',
        color: i % 3 === 0 ? '#F9C9D4' : ''
      });
    }

    pressTl = gsap.timeline({ onComplete: function () { ScrollTrigger.refresh(); } });
    pressTl.to(messageLines, { y: 0, autoAlpha: 1, duration: 0.8, ease: AY.EASE.soft, stagger: 0.2 }, 0.7)
      .to(photo, { autoAlpha: 1, duration: 0.4, ease: 'none' }, 1.2);
    if (photoImg) {
      pressTl.fromTo(photoImg,
        { clipPath: 'circle(0% at 50% 50%)', scale: 1.2 },
        { clipPath: 'circle(50% at 50% 50%)', scale: 1, duration: 1.4, ease: 'power2.inOut' }, 1.2);
    }
    pressTl.to(signature, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power2.inOut' }, 2.0)
      .to(cd, { y: 0, autoAlpha: 1, duration: 0.8, ease: AY.EASE.soft, onStart: startCountdown }, 2.6);
  }

  heart.addEventListener('click', press);

  /* ------------------------------------------------------------
     Countdown to month eight
     ------------------------------------------------------------ */
  function startCountdown() {
    if (cdTimer) return;
    var last = '';
    var tick = function () {
      var left = Math.max(0, TARGET - Date.now());
      var d = Math.floor(left / 86400000), h = Math.floor(left % 86400000 / 3600000);
      if (odoD) odoD.set(d, { duration: 0.4 });
      if (odoH) odoH.set(h, { duration: 0.4 });
      var text = d + (d === 1 ? ' day' : ' days') + ' and ' + h + (h === 1 ? ' hour' : ' hours') + ' until month eight';
      if (cdLive && text !== last) { last = text; cdLive.textContent = text; }
      cdTimer = setTimeout(tick, 1000 - (Date.now() % 1000) + 20);
    };
    tick();
  }

  /* ------------------------------------------------------------
     Skip to the finale: lights what is left and goes to the heart
     ------------------------------------------------------------ */
  if (skip) {
    skip.addEventListener('click', function (e) {
      e.preventDefault();
      if (nightCall) { nightCall.kill(); nightCall = null; }
      lanternEls.forEach(function (el) { light(el, true); });
      toNight(false);
      AY.scrollTo(heart, 1, window.innerHeight * 0.28);
    });
  }

  /* ------------------------------------------------------------
     Replay from the start
     ------------------------------------------------------------ */
  if (replay) {
    replay.addEventListener('click', function () {
      if (nightTl) { nightTl.kill(); nightTl = null; }
      if (pressTl) { pressTl.kill(); pressTl = null; }
      if (nightCall) { nightCall.kill(); nightCall = null; }
      clearTimeout(cdTimer);
      cdTimer = null;

      night = false;
      pressed = false;
      lit = 0;
      section.classList.remove('is-finale');
      gsap.set(section, { clearProps: 'backgroundColor,color' });
      gsap.set(tintTargets, { clearProps: 'color' });
      gsap.set(goldTargets, { clearProps: 'color' });
      gsap.set(ring, { clearProps: 'opacity,transform' });

      starTweens.forEach(function (t) { t.kill(); });
      starTweens = [];
      stars.forEach(function (s) { s.remove(); });
      stars = [];

      lanternEls.forEach(function (el) {
        el.classList.remove('is-lit');
        el.setAttribute('aria-pressed', 'false');
        gsap.set(el, { y: 0 });
        gsap.set($('.lantern__lit', el), { opacity: 0 });
        gsap.set($('.lantern__halo', el), { opacity: 0, scale: 0 });
        gsap.set($('.lantern__svg', el), { scale: 1 });
        $$('.lantern__spark', el).forEach(function (s) { s.remove(); });
      });
      $$('.lantern__spark').forEach(function (s) { s.remove(); });

      countEl.innerHTML = '<span>0</span>';
      resetPromise();
      hideRest();
      gsap.set(heart, { scale: 0, autoAlpha: 0 });
      if (cdLive) cdLive.textContent = '';

      if (AY.letter && AY.letter.reset) AY.letter.reset();

      // back to the top over 1.6s, then the hero entrance plays again
      AY.scrollTo(0, 1.6, 0, function () {
        if (AY.opening && AY.opening.replay) AY.opening.replay();
        ScrollTrigger.refresh();
      }, 'power3.inOut');
    });
  }

  /* ------------------------------------------------------------
     Entrance and idle motion
     ------------------------------------------------------------ */
  AY.match(function (env) {
    var reduce = env.reduce;

    if (AY.once(lanterns)) {
      if (reduce) {
        AY.playOnce(lanterns, 'top 85%', function () {
          return gsap.from(lanternEls, { autoAlpha: 0, duration: 0.5, ease: 'none', stagger: 0.05, paused: true });
        });
      } else {
        lanternEls.forEach(function (el, i) {
          AY.playOnce(lanterns, 'top 80%', function () {
            return gsap.from(el, { y: -140, autoAlpha: 0, duration: 1, ease: 'power3.out', delay: i * 0.12, paused: true });
          });
        });
      }
    }

    // idle sway: plus and minus 3 degrees around the top of each lantern
    if (!reduce) {
      var sway = lanternEls.map(function (el) {
        return gsap.to(el, {
          rotation: 3, duration: gsap.utils.random(3, 5), ease: 'sine.inOut',
          repeat: -1, yoyo: true, delay: -gsap.utils.random(0, 4), transformOrigin: '50% 0%'
        });
      });
      var swayTrigger = ScrollTrigger.create({
        trigger: lanterns, start: 'top bottom', end: 'bottom top',
        onToggle: function (self) { sway.forEach(function (t) { if (self.isActive) t.play(); else t.pause(); }); }
      });
      if (!swayTrigger.isActive) sway.forEach(function (t) { t.pause(); });
      env.add(function () { sway.forEach(function (t) { t.kill(); }); });
    }
  });

  AY.finale = {
    lightAll: function () { lanternEls.forEach(function (el) { light(el, true); }); toNight(true); },
    press: press,
    isNight: function () { return night; },
    isPressed: function () { return pressed; }
  };
})();
