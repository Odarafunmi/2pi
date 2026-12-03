/* Mosaic reflow: the seeded binary-split layout and timing from the supplied preview. */
(function () {
  'use strict';
  if (!window.AY) return;
  var section = document.getElementById('moments-mosaic');
  var reveal = document.getElementById('surprise-reveal');
  if (!section || !reveal) return;
  // Native details still opens without JavaScript. Animate only when it has dimensions.
  function startWhenOpen() {
    if (!reveal.open) return;
    reveal.removeEventListener('toggle', startWhenOpen);
    try { init(); }
    catch (error) {
      section.classList.remove('is-ready');
      console.warn('Photo animation unavailable; showing the static gallery.', error);
    }
  }
  reveal.addEventListener('toggle', startWhenOpen);
  startWhenOpen();

  function init() {
  var AY = window.AY;
  var stage = document.getElementById('mosaic-stage');
  var tiles = Array.prototype.slice.call(stage.querySelectorAll('.mosaic__tile'));
  var images = tiles.map(function (tile) { return tile.querySelector('img'); });
  var caption = document.getElementById('mosaic-caption');
  var counter = document.getElementById('mosaic-counter');
  var pause = document.getElementById('mosaic-pause');
  var picker = document.getElementById('mosaic-picker');
  var scrollButton = document.getElementById('mosaic-scroll-mode');
  var scrollMode = false, pinTrigger = null, scrollStep = -1;
  var config = { gap: 6, radius: 18, pace: 2.8, heroWeight: 100 };
  var hero = 0, seed = 7, visible = false, userPaused = false, introDone = false;
  var seen = new Set([0]), inBento = false;
  var timer = null, layoutTl = null, introTween = null, push = null, holdUntil = 0;
  var lastWidth = 0, lastHeight = 0;

  tiles.forEach(function (tile, i) {
    var option = document.createElement('option');
    option.value = String(i); option.textContent = tile.dataset.caption; picker.appendChild(option);
  });

  function mulberry(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  // Same seeded shuffle, weights, nearest split and longer-side cuts as the preview.
  function computeRects() {
    var rng = mulberry(seed * 9973 + hero * 131 + 17);
    var result = [], items = tiles.map(function (_, i) { return { i: i, w: i === hero ? config.heroWeight : 1 + rng() * 3 }; });
    for (var j = items.length - 1; j > 0; j--) {
      var k = Math.floor(rng() * (j + 1)), temp = items[j]; items[j] = items[k]; items[k] = temp;
    }
    function split(list, x, y, width, height) {
      if (list.length === 1) { result[list[0].i] = { x: x, y: y, w: width, h: height }; return; }
      var total = list.reduce(function (sum, item) { return sum + item.w; }, 0);
      var acc = 0, best = 1, diff = Infinity;
      for (var i = 1; i < list.length; i++) {
        acc += list[i - 1].w;
        var d = Math.abs(acc - (total - acc));
        if (d < diff) { diff = d; best = i; }
      }
      var a = list.slice(0, best), b = list.slice(best);
      var ratio = a.reduce(function (sum, item) { return sum + item.w; }, 0) / total;
      if (width >= height) {
        var w = width * ratio;
        split(a, x, y, w, height); split(b, x + w, y, width - w, height);
      } else {
        var h = height * ratio;
        split(a, x, y, width, h); split(b, x, y + h, width, height - h);
      }
    }
    split(items, 0, 0, stage.clientWidth, stage.clientHeight);
    return result;
  }
  function box(rect) {
    return { left: rect.x + config.gap / 2, top: rect.y + config.gap / 2, width: Math.max(rect.w - config.gap, 2), height: Math.max(rect.h - config.gap, 2) };
  }
  function paint() {
    caption.textContent = tiles[hero].dataset.caption;
    counter.textContent = String(hero + 1).padStart(2, '0') + ' / ' + tiles.length;
    picker.value = String(hero);
    tiles.forEach(function (tile, i) { tile.setAttribute('aria-pressed', String(i === hero)); });
  }
  function setLayout(animate, even) {
    var cols = stage.clientWidth > stage.clientHeight ? 5 : 3, rows = tiles.length / cols;
    var rects = even ? tiles.map(function (_, i) {
      return { x: (i % cols) * stage.clientWidth / cols, y: Math.floor(i / cols) * stage.clientHeight / rows, w: stage.clientWidth / cols, h: stage.clientHeight / rows };
    }) : computeRects(), rng = mulberry(seed + 3);
    if (layoutTl) { layoutTl.kill(); layoutTl = null; }
    if (!animate || AY.isReduced()) {
      tiles.forEach(function (tile, i) { gsap.set(tile, box(rects[i])); });
      return;
    }
    layoutTl = gsap.timeline();
    tiles.forEach(function (tile, i) {
      layoutTl.to(tile, Object.assign(box(rects[i]), { duration: even ? 1.5 : 1.1, ease: 'power3.inOut', overwrite: 'auto' }), rng() * .35);
    });
  }
  function treat() {
    if (push) { push.kill(); push = null; }
    images.forEach(function (image, i) {
      gsap.killTweensOf(image);
      var brightness = i === hero ? 'brightness(1)' : 'brightness(0.8)';
      if (AY.isReduced()) gsap.set(image, { filter: brightness, scale: 1 });
      else gsap.to(image, { filter: brightness, scale: 1, duration: i === hero ? .5 : .6, overwrite: 'auto' });
    });
    if (!AY.isReduced() && visible && !document.hidden && !userPaused) {
      push = gsap.fromTo(images[hero], { scale: 1 }, { scale: 1.08, duration: 3.2, ease: 'none', overwrite: 'auto' });
    }
    gsap.killTweensOf(caption);
    if (AY.isReduced()) gsap.set(caption, { opacity: 1, yPercent: 0 });
    else gsap.fromTo(caption, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, delay: .7, ease: 'power3.out', overwrite: 'auto' });
  }
  function clearTimer() { if (timer) clearTimeout(timer); timer = null; }
  function canPlay() { return reveal.open && visible && !document.hidden && !userPaused && !AY.isReduced() && !scrollMode; }
  function arm(delay) {
    clearTimer();
    if (!canPlay()) return;
    var ms = Math.max((delay == null ? config.pace : delay) * 1000, holdUntil - Date.now(), 0);
    timer = setTimeout(function () {
      if (inBento) { inBento = false; seen = new Set(); go(0); }
      else if (seen.size === tiles.length) {
        inBento = true; seed++; caption.textContent = 'All our moments.';
        tiles.forEach(function (tile) { tile.setAttribute('aria-pressed', 'false'); });
        if (push) { push.kill(); push = null; }
        gsap.to(images, { scale: 1, filter: 'brightness(1)', duration: .5, overwrite: true });
        setLayout(true, true); arm(1.9);
      } else go(hero + 1);
    }, ms);
  }
  function go(index, hold) {
    hero = (index + tiles.length) % tiles.length; seed++; inBento = false; seen.add(hero);
    holdUntil = hold ? Date.now() + hold * 1000 : 0;
    paint(); setLayout(true); treat(); arm(hold);
  }
  function updatePlayback() {
    var reduced = AY.isReduced();
    pause.disabled = reduced;
    pause.textContent = reduced ? 'Motion paused' : userPaused ? 'Play' : 'Pause';
    pause.setAttribute('aria-label', reduced ? 'Gallery animation paused for reduced motion' : userPaused ? 'Play the gallery' : 'Pause the gallery');
    if (!reveal.open || !visible || document.hidden) {
      clearTimer(); if (layoutTl) layoutTl.pause(); if (introTween) introTween.pause(); if (push) push.pause();
    } else {
      // Finish an in-progress reflow when the user pauses; do not leave gaps mid-transition.
      if (layoutTl) layoutTl.resume(); if (introTween) introTween.resume();
      if (push) { if (userPaused || reduced) push.pause(); else push.resume(); }
      if (canPlay()) arm(); else clearTimer();
    }
  }
  pause.addEventListener('click', function () { userPaused = !userPaused; updatePlayback(); });
  document.getElementById('mosaic-prev').addEventListener('click', function () { go(hero - 1, config.pace * 1.6); });
  document.getElementById('mosaic-next').addEventListener('click', function () { go(hero + 1, config.pace * 1.6); });
  picker.addEventListener('change', function () { go(Number(picker.value), 5); });
  document.addEventListener('visibilitychange', updatePlayback);
  reveal.addEventListener('toggle', function () { if (!reveal.open) clearTimer(); updatePlayback(); });
  function disableScrollMode() {
    scrollMode = false; scrollButton.setAttribute('aria-pressed', 'false'); scrollButton.textContent = 'Explore by scrolling';
    if (pinTrigger) { pinTrigger.kill(); pinTrigger = null; ScrollTrigger.refresh(); }
    updatePlayback();
  }
  scrollButton.addEventListener('click', function () {
    if (scrollMode) { disableScrollMode(); return; }
    scrollMode = true; scrollStep = -1; clearTimer();
    scrollButton.setAttribute('aria-pressed', 'true'); scrollButton.textContent = 'Return to autoplay';
    pinTrigger = ScrollTrigger.create({
      trigger: stage, pin: true, start: 'top top+=24', end: function () { return '+=' + window.innerHeight * 3; },
      scrub: true, anticipatePin: 1,
      onUpdate: function (self) {
        var step = Math.min(6, Math.floor(self.progress * 7));
        if (step === scrollStep || userPaused || document.hidden || Date.now() < holdUntil) return;
        scrollStep = step; go(step);
      }
    });
    ScrollTrigger.refresh();
  });
  window.addEventListener('resize', function () {
    if (scrollMode && (window.innerWidth < 900 || AY.isReduced())) disableScrollMode();
  });
  section.addEventListener('keydown', function (event) {
    if (event.target.matches('input, select')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); go(hero + (event.key === 'ArrowRight' ? 1 : -1), config.pace * 1.6);
    }
  });

  var pointer = null, suppressClickUntil = 0, lastTap = { time: 0, x: 0, y: 0 };
  stage.addEventListener('pointerdown', function (event) {
    if (event.pointerType === 'touch') pointer = { x: event.clientX, y: event.clientY };
  });
  stage.addEventListener('pointerup', function (event) {
    if (!pointer) return;
    var dx = event.clientX - pointer.x, dy = event.clientY - pointer.y; pointer = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      suppressClickUntil = Date.now() + 500; go(hero + (dx < 0 ? 1 : -1), config.pace * 1.6);
    }
  });
  stage.addEventListener('pointercancel', function () { pointer = null; });
  function heart(x, y) {
    if (AY.isReduced()) return;
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'mosaic__heart'); use.setAttribute('href', '#i-heart'); svg.appendChild(use); stage.appendChild(svg);
    var rect = stage.getBoundingClientRect();
    gsap.set(svg, { left: x - rect.left - 33.6, top: y - rect.top - 33.6, scale: 0 });
    gsap.timeline({ onComplete: function () { svg.remove(); } }).to(svg, { scale: 1.2, duration: .3, ease: 'back.out(1.7)' }).to(svg, { scale: 1, duration: .15 }).to(svg, { y: -90, opacity: 0, duration: .9, ease: 'power1.out' });
  }
  tiles.forEach(function (tile, i) {
    tile.addEventListener('click', function (event) {
      if (Date.now() < suppressClickUntil) return;
      var now = Date.now();
      if (event.detail && now - lastTap.time < 350 && Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 48) {
        heart(event.clientX, event.clientY); lastTap.time = 0; return;
      }
      lastTap = { time: now, x: event.clientX, y: event.clientY };
      if (i !== hero) go(i, 5);
    });
  });

  function knob(id, outputId, unit, key, after) {
    var input = document.getElementById(id), output = document.getElementById(outputId);
    input.addEventListener('input', function () {
      config[key] = Number(input.value); output.textContent = input.value + unit; after();
    });
  }
  knob('mosaic-gap', 'mosaic-gap-output', ' px', 'gap', function () { setLayout(false, inBento); });
  knob('mosaic-radius', 'mosaic-radius-output', ' px', 'radius', function () { section.style.setProperty('--mosaic-radius', config.radius + 'px'); });
  knob('mosaic-pace', 'mosaic-pace-output', ' s', 'pace', function () { arm(); });
  knob('mosaic-weight', 'mosaic-weight-output', '', 'heroWeight', function () { setLayout(true, inBento); });

  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || (w === lastWidth && h === lastHeight)) return;
    lastWidth = w; lastHeight = h; setLayout(false, inBento);
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize', resize);
  section.classList.add('is-ready');
  paint(); setLayout(false); treat(); updatePlayback();
  ScrollTrigger.create({
    trigger: stage, start: 'top bottom', end: 'bottom top',
    onToggle: function (self) {
      visible = self.isActive;
      if (visible && !introDone) {
        introDone = true;
        if (!AY.isReduced()) introTween = gsap.from(tiles, { scale: 0, opacity: 0, duration: 1.4, ease: 'power4.out', stagger: { each: .05, from: 'center' }, clearProps: 'scale,opacity' });
        updatePlayback(); arm(1.6);
      } else updatePlayback();
    }
  });
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motionQuery.addEventListener) motionQuery.addEventListener('change', function () {
    if (motionQuery.matches && scrollMode) disableScrollMode();
    clearTimer(); if (push) { push.kill(); push = null; }
    if (introTween) { introTween.kill(); introTween = null; gsap.set(tiles, { clearProps: 'scale,opacity' }); }
    setLayout(false, inBento); treat(); updatePlayback();
  });
  }
})();
