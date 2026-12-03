/* ============================================================
   letter.js · Section 7
   Wax-seal envelope, a letter that lights up line by line,
   marker highlights that sweep in, and a portrait beside it.
   ============================================================ */
(function () {
  'use strict';
  if (!window.AY) return;
  var AY = window.AY, $ = AY.$, $$ = AY.$$;

  var stage = $('#letter-stage'), env = $('#envelope'), sheet = $('#envelope-sheet'), flap = $('#envelope-flap');
  var seal = $('#seal'), skip = $('#letter-skip'), again = $('#letter-again'), caption = $('.letter__caption');
  var layout = $('.letter__layout'), portrait = $('.letter__portrait'), photo = $('#letter-photo');
  var card = $('#letter-card'), line = $('#letter-line'), text = $('#letter-text');
  // the signature and the small heart sit inside #letter-text, which is rebuilt on every split
  var sig = $('#letter-signature'), heart = $('.letter__heart');
  if (!stage || !env || !card || !text) return;

  var state = 'closed', openTl = null, reading = null, sigTween = null, photoTween = null, heartDone = false;
  var DIM = 0.16; // unread lines

  /* ------------------------------------------------------------
     The letter is split into words and lines the first time it
     is opened, and again whenever the width changes.
     ------------------------------------------------------------ */
  var words = [], lines = [], marks = [];
  function split(force) {
    if (words.length && !force) return;
    lines = AY.Split.lines(text);
    words = AY.Split.flatten(lines);
    marks = $$('.mark', text);
    sig = $('#letter-signature', card);
    heart = $('.letter__heart', card);
    words.forEach(function (w) { w.__lit = false; });
    marks.forEach(function (m) {
      // where this highlight sits in the letter, as a fraction of its lines
      var first = $('.w', m);
      var idx = first ? lines.findIndex(function (ln) { return ln.indexOf(first) !== -1; }) : 0;
      m.__at = Math.max(0, idx) / Math.max(1, lines.length);
      m.__done = false;
    });
    // CSS shows the highlights so they also work without JavaScript; with
    // JavaScript they wait for the reader to reach them
    gsap.set(marks, { backgroundSize: '0% 100%' });
  }

  /* Each line fades in as it is reached. */
  function lightLine(n, instant) {
    var ln = lines[n];
    if (!ln) return;
    ln.forEach(function (w) { w.__lit = true; });
    if (instant) { gsap.set(ln, { opacity: 1 }); return; }
    gsap.to(ln, {
      opacity: 1, duration: 0.7, ease: 'power2.out',
      stagger: function (i, t) {
        // the very first word of the letter gets a touch more time
        if (n === 0 && i === 0) return 0;
        return 0.035;
      }
    });
  }

  function lightMark(mark, instant) {
    if (mark.__done) return;
    mark.__done = true;
    if (instant) gsap.set(mark, { backgroundSize: '100% 100%' });
    else gsap.to(mark, { backgroundSize: '100% 100%', duration: 0.9, ease: 'power2.inOut' });
  }

  function sweepMarks(progress) {
    // marker highlights trail the reading line by about half a line
    var p = progress - 0.04;
    marks.forEach(function (m) {
      if (m.__done) return;
      if (m.__at <= p) lightMark(m, false);
    });
  }

  /* Lights everything up to p (0 to 1 through the letter). */
  function readTo(p, instant) {
    var n = Math.min(lines.length - 1, Math.floor(p * lines.length));
    for (var k = 0; k <= n; k++) if (lines[k][0] && !lines[k][0].__lit) lightLine(k, instant);
    sweepMarks(p);
    gsap.set(line, { scaleY: p });
  }

  /* The reading: lines light as the letter scrolls through the viewport. */
  function startReading() {
    if (reading) { reading.kill(); reading = null; }
    split(true);
    gsap.set(lines, { opacity: DIM });
    gsap.set(line, { scaleY: 0 });
    reading = ScrollTrigger.create({
      trigger: card,
      start: 'top 62%',
      end: 'bottom 72%',
      onUpdate: function (self) { readTo(self.progress, false); }
    });
    readTo(reading.progress, false);
  }

  /* The portrait zooms slowly while she reads; the signature is
     written as the letter ends, then the small heart pulses once. */
  function stopScrubs() {
    [sigTween, photoTween].forEach(function (t) {
      if (!t) return;
      if (t.scrollTrigger) t.scrollTrigger.kill();
      t.kill();
    });
    sigTween = photoTween = null;
  }

  function pulseHeart() {
    if (heartDone || !heart) return;
    heartDone = true;
    gsap.fromTo(heart, { scale: 1 }, { scale: 1.45, duration: 0.28, ease: 'power2.out', yoyo: true, repeat: 1 });
  }

  function startScrubs() {
    stopScrubs();
    photoTween = gsap.fromTo(photo,
      { scale: 1, yPercent: 0 },
      {
        scale: 1.08, yPercent: -3, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top 70%', end: 'bottom 60%', scrub: true }
      });
    sigTween = gsap.fromTo(sig,
      { clipPath: 'inset(0% 100% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: {
          trigger: sig, start: 'top 88%', end: 'bottom 62%', scrub: 0.6,
          onUpdate: function (self) { if (self.progress > 0.97) pulseHeart(); }
        }
      });
  }

  /* The closed seal breathes. */
  var sealPulse = null;
  function startSealPulse() {
    if (sealPulse) {
      if (sealPulse.scrollTrigger) sealPulse.scrollTrigger.kill();
      sealPulse.kill();
      sealPulse = null;
    }
    if (AY.isReduced()) return;
    sealPulse = gsap.fromTo(seal, { scale: 1 }, {
      scale: 1.07, duration: 1.4, ease: 'sine.inOut', repeat: -1, yoyo: true, transformOrigin: '50% 50%',
      scrollTrigger: { trigger: stage, start: 'top 85%', toggleActions: 'play pause resume pause' }
    });
  }

  function stopAll() {
    if (openTl) { openTl.kill(); openTl = null; }
    if (reading) { reading.kill(); reading = null; }
    stopScrubs();
    gsap.killTweensOf([sheet, flap, card, sig, line, photo, portrait, env, stage, seal, heart]);
  }

  /* Everything visible at once: no reading light, no signature wipe. */
  function showWholeLetter(fade) {
    gsap.set(flap, { rotationX: -180, transformOrigin: '50% 0', zIndex: -1 });
    gsap.set(sheet, { yPercent: -118 });
    gsap.set(card, { y: 0, yPercent: 0, autoAlpha: 1 });
    gsap.set(portrait, { y: 0, autoAlpha: 1 });
    gsap.set(line, { scaleY: 1 });
    gsap.set(sig, { clipPath: 'inset(0% 0% 0% 0%)' });
    if (photo) gsap.set(photo, { scale: 1, yPercent: 0 });
    if (heart) gsap.set(heart, { scale: 1 });
    lines.forEach(function (ln) { ln.forEach(function (w) { w.__lit = true; }); });
    gsap.to(lines, {
      opacity: 1, duration: fade, ease: 'none',
      stagger: function (i, t) { return (t.__line || 0) * 0.012; }
    });
    marks.forEach(function (m) { m.__done = true; gsap.set(m, { backgroundSize: '100% 100%' }); });
  }

  /* ------------------------------------------------------------
     Open the envelope
     ------------------------------------------------------------ */
  function open(instant) {
    if (state !== 'closed') return;
    state = 'opening';
    stage.classList.add('is-open');
    split();
    seal.disabled = true;
    skip.hidden = true;
    if (caption) caption.hidden = true;
    heartDone = false;
    stopAll();

    var reduce = AY.isReduced() || instant;

    if (reduce) {
      showWholeLetter(instant ? 0 : 0.5);
      stage.hidden = true;
      state = 'open';
      ScrollTrigger.refresh();
      return;
    }

    gsap.set(lines, { opacity: DIM });
    gsap.set(line, { scaleY: 0 });

    // 1. the wax cracks: a small anticipation before the flap lifts
    openTl = gsap.timeline({
      onComplete: function () {
        openTl = null;
        stage.hidden = true;
        state = 'open';
        ScrollTrigger.refresh();
        startReading();
        startScrubs();
      }
    });
    openTl.to(seal, { scale: 1.18, duration: 0.2, ease: 'power2.out', transformOrigin: '50% 50%' }, 0)
      .to(seal, { scale: 0.6, autoAlpha: 0, duration: 0.35, ease: 'power3.in' }, 0.2)
      .to(flap, { rotationX: -180, duration: 0.9, ease: 'power2.inOut', transformOrigin: '50% 0' }, 0.45)
      // once the flap is edge-on it moves behind the envelope, so the letter comes out in front of it
      .set(flap, { zIndex: -1 }, 0.9)
      .to(sheet, { yPercent: -118, duration: 0.8, ease: 'power3.inOut' }, 0.75)
      // 2. the envelope drops away and the space it held closes up
      .to(env, { y: 90, autoAlpha: 0, duration: 0.7, ease: 'power2.in' }, 1.45)
      .to(stage, { height: 0, paddingTop: 0, duration: 0.8, ease: 'power2.inOut' }, 1.5)
      // 3. the portrait and the letter rise into that space
      .fromTo(portrait, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: AY.EASE.soft }, 1.55)
      .fromTo(card, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: AY.EASE.soft }, 1.65);
  }

  /* ------------------------------------------------------------
     Skip to the full letter
     ------------------------------------------------------------ */
  function revealAll() {
    stage.classList.add('is-open');
    split();
    stage.hidden = true;
    seal.disabled = true;
    skip.hidden = true;
    if (caption) caption.hidden = true;
    heartDone = true;
    stopAll();
    state = 'open';
    showWholeLetter(AY.isReduced() ? 0 : 0.4);
    ScrollTrigger.refresh();
  }

  /* ------------------------------------------------------------
     Fold it back (used when replaying from the start)
     ------------------------------------------------------------ */
  function reset() {
    stopAll();
    state = 'closed';
    stage.classList.remove('is-open');
    stage.hidden = false;
    seal.disabled = false;
    skip.hidden = false;
    if (caption) caption.hidden = false;
    heartDone = false;
    gsap.set(lines, { opacity: DIM });
    lines.forEach(function (ln) { ln.forEach(function (w) { w.__lit = false; }); });
    gsap.set(marks, { backgroundSize: '0% 100%' });
    marks.forEach(function (m) { m.__done = false; });
    gsap.set([sheet, flap, card, line, sig, portrait, photo, seal, env, stage, heart].filter(Boolean), { clearProps: 'all' });
    startSealPulse();
    ScrollTrigger.refresh();
  }

  seal.addEventListener('click', function () { open(false); });
  skip.addEventListener('click', revealAll);
  if (again) again.addEventListener('click', function () { AY.scrollTo(layout || card, 1.2, window.innerHeight * 0.12); });
  env.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && state === 'closed' && document.activeElement === seal) {
      e.preventDefault();
      open(false);
    }
  });

  AY.onResize(function () {
    if (state !== 'open' || !words.length) return;
    // core.js has re-split the text for the new width: rebuild the line list
    // and light whatever has already been read
    split(true);
    if (sigTween) startScrubs();
    var top = card.getBoundingClientRect().top, h = window.innerHeight;
    var p = AY.isReduced() ? 1 : gsap.utils.clamp(0, 1, (h * 0.62 - top) / Math.max(1, card.offsetHeight - h * 0.1));
    gsap.set(lines, { opacity: DIM });
    lines.forEach(function (ln) { ln.forEach(function (w) { w.__lit = false; }); });
    readTo(p, true);
    if (reading) ScrollTrigger.refresh();
  });

  /* ------------------------------------------------------------
     Entrance
     ------------------------------------------------------------ */
  AY.match(function (env2) {
    var reduce = env2.reduce;
    if (AY.once(env)) {
      if (reduce) {
        AY.playOnce(stage, 'top 80%', function () {
          return gsap.from(env, { autoAlpha: 0, duration: 0.5, ease: 'none', paused: true });
        });
      } else {
        AY.playOnce(stage, 'top 78%', function () {
          return gsap.from(env, { y: 50, autoAlpha: 0, rotation: -3, duration: 1, ease: AY.EASE.soft, paused: true });
        });
      }
    }
    startSealPulse();
  });

  AY.letter = { open: open, revealAll: revealAll, reset: reset, isOpen: function () { return state !== 'closed'; } };
})();
