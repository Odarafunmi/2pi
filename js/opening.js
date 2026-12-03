/* ============================================================
   opening.js · Section 1
   The gate (hold to open) and the hero entrance.
   ============================================================ */
(function () {
  'use strict';
  if (!window.AY) return;
  var AY = window.AY, $ = AY.$, $$ = AY.$$;

  var gate = $('#gate'), openBtn = $('#gate-open'), skipBtn = $('#gate-skip');
  var ring = $('#gate-ring-progress'), breath = $('.gate__breath');

  var hero = $('#opening'), petalsEl = $('#hero-petals'), glow = $('.hero__glow');
  var date = $('.hero__date'), sevenEl = $('#hero-seven'), title = $('#hero-title');
  var sub = $('.hero__sub'), portrait = $('.hero__portrait'), img = $('#hero-photo');
  var hint = $('.scroll-hint'), hintLine = $('.scroll-hint__line');

  var opened = false, heroPlayed = false, breathTween = null;

  /* ------------------------------------------------------------
     Hero entrance (plays once, as the gate lifts)
     ------------------------------------------------------------ */
  function playHero(instant) {
    if (heroPlayed) return;
    heroPlayed = true;

    if (instant || AY.isReduced()) {
      gsap.fromTo(hero, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'none' });
      return;
    }

    var words = AY.Split.words(title, true);
    var count = { v: 0 };

    var tl = gsap.timeline();
    tl.from(date, { autoAlpha: 0, y: 12, duration: AY.DUR.base, ease: AY.EASE.soft }, 0)
      .fromTo(sevenEl, { scale: 0.8, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.4, ease: AY.EASE.soft }, 0.1)
      .to(count, {
        v: 7, duration: 1.4, ease: AY.EASE.soft, snap: { v: 1 },
        onUpdate: function () { sevenEl.textContent = String(Math.round(count.v)); }
      }, 0.1)
      .from(words, { yPercent: 110, duration: 0.9, ease: AY.EASE.soft, stagger: 0.08 }, 0.35)
      .from(sub, { autoAlpha: 0, y: 16, duration: 0.8, ease: AY.EASE.soft }, 0.95)
      .fromTo(portrait,
        { clipPath: 'inset(100% 0% 0% 0% round 28px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: AY.DUR.hero, ease: 'power3.inOut' }, 0.45)
      .fromTo(img, { scale: 1.15 }, { scale: 1, duration: AY.DUR.hero, ease: AY.EASE.soft }, 0.45)
      .from(hint, { autoAlpha: 0, duration: AY.DUR.base, ease: 'none' }, 1.5)
      .add(function () {
        gsap.fromTo(hintLine, { scaleY: 0 }, {
          scaleY: 1, duration: 1.2, ease: 'power2.inOut', repeat: -1, yoyo: true, transformOrigin: '50% 0%'
        });
      }, 1.7);
  }

  /* ------------------------------------------------------------
     Ambient: drifting petals, pointer glow, portrait drift
     ------------------------------------------------------------ */
  AY.match(function (env) {
    var reduce = env.reduce;

    petalsEl.textContent = '';
    var loops = [];
    if (!reduce) {
      var w = hero.offsetWidth, h = hero.offsetHeight;
      for (var i = 0; i < 10; i++) {
        var p = document.createElement('span');
        p.className = 'petal';
        petalsEl.appendChild(p);
        var dur = gsap.utils.random(14, 22);
        gsap.set(p, {
          x: gsap.utils.random(0, w), y: -40,
          rotation: gsap.utils.random(0, 360),
          opacity: gsap.utils.random(0.2, 0.5),
          scale: gsap.utils.random(0.7, 1.4)
        });
        var t = gsap.timeline({ repeat: -1, delay: -gsap.utils.random(0, dur) });
        t.to(p, {
          y: h + 60,
          x: '+=' + gsap.utils.random(-90, 90),
          rotation: '+=' + gsap.utils.random(180, 540),
          duration: dur, ease: 'none'
        });
        loops.push(t);
      }
    }
    // Pause the petals whenever the hero is off screen
    var petalsTrigger = ScrollTrigger.create({
      trigger: hero, start: 'top bottom', end: 'bottom top',
      onToggle: function (self) {
        loops.forEach(function (l) { if (self.isActive) l.play(); else l.pause(); });
      }
    });
    if (!petalsTrigger.isActive) loops.forEach(function (l) { l.pause(); });

    // Desktop only: a soft blush circle follows the pointer
    if (env.desktop && !reduce) {
      var xTo = gsap.quickTo(glow, 'x', { duration: 0.8, ease: AY.EASE.soft });
      var yTo = gsap.quickTo(glow, 'y', { duration: 0.8, ease: AY.EASE.soft });
      gsap.set(glow, { x: hero.offsetWidth / 2, y: hero.offsetHeight / 2, opacity: 1 });
      env.on(hero, 'pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = hero.getBoundingClientRect();
        xTo(e.clientX - r.left);
        yTo(e.clientY - r.top);
      });
    }

    if (!reduce) {
      gsap.to(img, {
        yPercent: -8, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    env.on(hint, 'click', function (e) {
      e.preventDefault();
      AY.scrollTo('#time', 1.2);
    });
  });

  /* ------------------------------------------------------------
     The gate
     ------------------------------------------------------------ */
  if (!gate) { playHero(true); return; }

  AY.lockScroll(true);

  var hold = { p: 0 }, tween = null, holding = false;

  function paint() { ring.style.strokeDashoffset = String(1 - hold.p); }

  function startHold() {
    if (opened || holding) return;
    if (AY.isReduced()) { open(true); return; }
    holding = true;
    if (tween) tween.kill();
    tween = gsap.to(hold, {
      p: 1,
      duration: 1.2 * (1 - hold.p),
      ease: 'power1.inOut',
      onUpdate: paint,
      onComplete: function () { open(false); }
    });
  }

  function endHold() {
    if (opened || !holding) return;
    holding = false;
    if (tween) tween.kill();
    tween = gsap.to(hold, { p: 0, duration: 0.4 * hold.p, ease: 'power2.out', onUpdate: paint });
  }

  function open(instant) {
    if (opened) return;
    opened = true;
    AY.lockScroll(false);
    if (breathTween) breathTween.kill();

    if (instant) {
      gsap.to(gate, {
        autoAlpha: 0, duration: 0.35, ease: 'none',
        onComplete: function () { gate.remove(); playHero(true); }
      });
      return;
    }

    var petals = [];
    for (var i = 0; i < 14; i++) {
      var p = document.createElement('span');
      p.className = 'gate__petal';
      gate.appendChild(p);
      petals.push(p);
    }

    var tl = gsap.timeline({ onComplete: function () { gate.remove(); } });
    tl.to(breath, { scale: 1.4, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0);
    petals.forEach(function (p) {
      var a = Math.random() * Math.PI * 2, r = gsap.utils.random(110, 230);
      tl.fromTo(p,
        { x: 0, y: 0, rotation: gsap.utils.random(0, 360), autoAlpha: 1, scale: gsap.utils.random(0.7, 1.3) },
        { x: Math.cos(a) * r, y: Math.sin(a) * r, rotation: '+=180', autoAlpha: 0, duration: 0.9, ease: AY.EASE.soft }, 0.05);
    });
    tl.to(gate, { yPercent: -100, duration: AY.DUR.slow, ease: 'power3.inOut' }, 0.3);
    tl.add(function () { playHero(false); }, 0.6);
  }

  if (!AY.isReduced()) {
    breathTween = gsap.to(breath, { scale: 1.06, duration: 1.2, ease: 'power2.inOut', repeat: -1, yoyo: true });
  }

  openBtn.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    try { openBtn.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    startHold();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (type) {
    openBtn.addEventListener(type, endHold);
  });
  openBtn.addEventListener('keydown', function (e) {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) startHold();
  });
  openBtn.addEventListener('keyup', function (e) {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    endHold();
  });
  // With reduced motion a plain tap opens the gate
  openBtn.addEventListener('click', function () { if (AY.isReduced()) open(true); });
  openBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  skipBtn.addEventListener('click', function () { open(AY.isReduced()); });

  /* Used by "Replay from the start": the hero entrance plays again.
     The gate itself stays open. */
  AY.opening = {
    replay: function () {
      if (gate && gate.isConnected) return;
      heroPlayed = false;
      gsap.killTweensOf(hintLine);
      gsap.set(hintLine, { scaleY: 1 });
      playHero(false);
    }
  };
})();
