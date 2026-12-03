/* ============================================================
   counter.js · Section 2
   Live odometer tiles and the draggable month scrubber.
   ============================================================ */
(function () {
  'use strict';
  if (!window.AY) return;
  var AY = window.AY, $ = AY.$, $$ = AY.$$;

  /* Each tile shows the remainder after the last whole month.
     Tapping it shows the same stretch of time in another unit. */
  var UNITS = {
    months:  { label: 'Months',  min: 1, get: function (t) { return t.months; },  alt: { label: 'Weeks',         get: function (t) { return Math.floor(t.total / 6048e5); } } },
    days:    { label: 'Days',    min: 2, get: function (t) { return t.days; },    alt: { label: 'Total hours',   get: function (t) { return Math.floor(t.total / 36e5); } } },
    hours:   { label: 'Hours',   min: 2, get: function (t) { return t.hours; },   alt: { label: 'Total minutes', get: function (t) { return Math.floor(t.total / 6e4); } } },
    minutes: { label: 'Minutes', min: 2, get: function (t) { return t.minutes; }, alt: { label: 'Total seconds', get: function (t) { return Math.floor(t.total / 1e3); } } },
    seconds: { label: 'Seconds', min: 2, get: function (t) { return t.seconds; }, alt: { label: 'Heartbeats',    get: function (t) { return Math.round(t.total / 1e3 * 70 / 60); } } }
  };

  /* One stop per month, on the 2nd of each month. */
  var STOPS = [
    { name: 'June',      when: 'Month one',   text: 'The first month. Everything felt new, and somehow I already knew.' },
    { name: 'July',      when: 'Month two',   text: 'The second month. You became my favourite person to talk to at the end of the day.' },
    { name: 'August',    when: 'Month three', text: 'The third month. I stopped wondering if this was real and started planning around you.' },
    { name: 'September', when: 'Month four',  text: 'The fourth month. You showed me what steady love looks like.' },
    { name: 'October',   when: 'Month five',  text: 'The fifth month, and your birthday. I wanted the whole day to feel like you.' },
    { name: 'November',  when: 'Month six',   text: 'Half a year of you, and I am still finding new things to love.' },
    { name: 'December',  when: 'Month seven', text: 'The seventh month. I would choose you again today, and tomorrow.' }
  ];

  var tilesEl = $('#tiles'), liveEl = $('#time-live');
  var tiles = [];

  /* The scrubber keeps its place across matchMedia rebuilds. */
  var scrub = { index: 6, measure: null, kill: null };

  function describe(tile) {
    var u = UNITS[tile.unit];
    var a = tile.alt ? u.alt : u, b = tile.alt ? u : u.alt;
    tile.label.textContent = a.label;
    tile.el.setAttribute('aria-label', a.label + '. Tap to count in ' + b.label.toLowerCase() + '.');
  }

  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  function speak(t) {
    return [plural(t.months, 'month'), plural(t.days, 'day'), plural(t.hours, 'hour'), plural(t.minutes, 'minute')].join(', ');
  }

  /* Live tick, aligned to the second */
  var timer = null;
  function tick() {
    var t = AY.time.elapsed();
    tiles.forEach(function (tile) { if (!tile.spinning) tile.refresh(t, !AY.isReduced()); });
    if (liveEl) liveEl.textContent = speak(t);
    timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 4);
  }

  AY.match(function (env) {
    var reduce = env.reduce;

    tiles = $$('.tile', tilesEl).map(function (el) {
      var unit = el.dataset.unit;
      var odoEl = $('.odo', el);
      odoEl.textContent = '';
      var tile = {
        el: el, unit: unit,
        label: $('.tile__label', el),
        odo: new AY.Odometer(odoEl, { minDigits: UNITS[unit].min }),
        alt: false, spinning: false
      };
      tile.value = function (t) { return (tile.alt ? UNITS[unit].alt : UNITS[unit]).get(t); };
      tile.refresh = function (t, animate) {
        tile.odo.set(tile.value(t), animate ? { duration: 0.5, ease: 'power2.out' } : { animate: false });
      };
      describe(tile);
      tile.refresh(AY.time.elapsed(), false);

      env.on(el, 'click', function () {
        if (tile.spinning) return;
        tile.alt = !tile.alt;
        describe(tile);
        var o = tile.odo.el;
        gsap.killTweensOf(o);
        if (reduce) { tile.refresh(AY.time.elapsed(), false); return; }
        // the old number rolls out upward, the new one rolls in from below
        gsap.to(o, {
          yPercent: -110, duration: 0.25, ease: 'power2.in',
          onComplete: function () {
            tile.refresh(AY.time.elapsed(), false);
            gsap.fromTo(o, { yPercent: 110 }, { yPercent: 0, duration: 0.25, ease: 'power2.out' });
          }
        });
      });
      return tile;
    });

    if (!reduce) {
      // Entrance: every strip spins from 0 up to its live value
      ScrollTrigger.create({
        trigger: tilesEl, start: 'top 85%', once: true,
        onEnter: function () {
          var now = AY.time.elapsed();
          tiles.forEach(function (tile, i) {
            tile.spinning = true;
            var proxy = { v: 0 };
            gsap.to(proxy, {
              v: tile.value(now), duration: 1.4, ease: AY.EASE.soft, delay: i * 0.08,
              onUpdate: function () { tile.odo.set(proxy.v, { animate: false }); },
              onComplete: function () { tile.spinning = false; tile.refresh(AY.time.elapsed(), true); }
            });
          });
        }
      });
    }

    buildScrub(env);

    return function () {
      if (scrub.kill) scrub.kill();
    };
  });

  tick();

  /* ------------------------------------------------------------
     Month scrubber
     ------------------------------------------------------------ */
  function buildScrub(env) {
    var reduce = env.reduce;
    var scrubEl = $('#scrub'), line = $('#scrub-line'), progress = $('#scrub-progress');
    var handle = $('#scrub-handle'), swap = $('#scrub-swap'), play = $('#scrub-play');
    if (!scrubEl) return;
    var stops = $$('.scrub__stop', line);
    var width = 0, step = 0, drag = null, playing = false, timer = null;

    function sync() {
      gsap.set(progress, { scaleX: gsap.utils.clamp(0, 1, gsap.getProperty(handle, 'x') / (width || 1)) });
    }

    function place(animate) {
      var x = scrub.index * step;
      gsap.killTweensOf(handle);
      if (animate && !reduce) {
        gsap.to(handle, {
          x: x, duration: 0.45, ease: AY.EASE.soft,
          onUpdate: sync,
          onComplete: function () { if (drag) drag.update(); }
        });
      } else {
        gsap.set(handle, { x: x });
        gsap.killTweensOf(progress);
        sync();
        if (drag) drag.update();
      }
    }

    function measure() {
      width = line.offsetWidth;
      step = width / (stops.length - 1);
      if (drag) drag.applyBounds({ minX: 0, maxX: width, minY: 0, maxY: 0 });
      place(false);
    }

    function pop(stop) {
      if (reduce) return;
      gsap.fromTo($('.scrub__dot', stop), { scale: 1 }, { scale: 1.6, duration: 0.25, ease: AY.EASE.spring, yoyo: true, repeat: 1 });
    }

    function swapCaption(i) {
      var old = swap.firstElementChild;
      var next = document.createElement('div');
      var when = document.createElement('p');
      when.className = 'label scrub__when';
      when.textContent = AY.time.format(AY.time.addMonths(AY.time.start, i + 1)) + ' · ' + STOPS[i].when;
      var text = document.createElement('p');
      text.className = 'scrub__caption';
      text.textContent = STOPS[i].text;
      next.appendChild(when);
      next.appendChild(text);

      if (reduce || !old) {
        swap.textContent = '';
        swap.appendChild(next);
        return;
      }
      gsap.to(old, { yPercent: -20, autoAlpha: 0, duration: 0.25, ease: 'power2.in', onComplete: function () { old.remove(); } });
      gsap.fromTo(next, { yPercent: 20, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.25, delay: 0.25, ease: AY.EASE.soft });
      swap.appendChild(next);
    }

    // o: {silent, fromDrag}
    function setIndex(i, o) {
      o = o || {};
      i = Math.max(0, Math.min(stops.length - 1, i));
      var changed = i !== scrub.index;
      scrub.index = i;
      handle.setAttribute('aria-valuenow', String(i + 1));
      handle.setAttribute('aria-valuetext', STOPS[i].name + ', ' + STOPS[i].when.toLowerCase());
      stops.forEach(function (s, k) {
        s.classList.toggle('is-passed', k <= i);
        s.classList.toggle('is-active', k === i);
      });
      if (o.fromDrag) {
        gsap.to(progress, { scaleX: i / (stops.length - 1), duration: reduce ? 0 : 0.4, ease: 'power3.out', overwrite: true });
      } else {
        place(!o.silent);
      }
      if (changed && !o.silent) {
        pop(stops[i]);
        swapCaption(i);
      }
    }

    function setPlaying(on) {
      playing = on;
      clearTimeout(timer);
      play.setAttribute('aria-pressed', on ? 'true' : 'false');
      play.textContent = on ? 'Pause' : 'Walk me through';
      if (!on) return;
      var last = stops.length - 1;
      if (scrub.index >= last) setIndex(0);
      (function run() {
        timer = setTimeout(function () {
          if (!playing) return;
          setIndex(scrub.index + 1);
          if (scrub.index >= last) setPlaying(false);
          else run();
        }, 2500);
      })();
    }
    function stopPlay() { if (playing) setPlaying(false); }

    if (window.Draggable) {
      drag = Draggable.create(handle, {
        type: 'x',
        bounds: { minX: 0, maxX: line.offsetWidth, minY: 0, maxY: 0 },
        inertia: false,
        duration: reduce ? 0 : 0.4,
        ease: 'power3.out',
        snap: { x: function (v) { return Math.round(v / (step || 1)) * (step || 1); } },
        onDrag: function () { stopPlay(); sync(); },
        onRelease: function () { setIndex(Math.round(this.endX / (step || 1)), { fromDrag: true }); }
      })[0];
    }

    env.on(handle, 'keydown', function (e) {
      var k = e.key;
      if (k !== 'ArrowLeft' && k !== 'ArrowRight' && k !== 'ArrowUp' && k !== 'ArrowDown' && k !== 'Home' && k !== 'End') return;
      e.preventDefault();
      stopPlay();
      if (k === 'ArrowLeft' || k === 'ArrowDown') setIndex(scrub.index - 1);
      else if (k === 'ArrowRight' || k === 'ArrowUp') setIndex(scrub.index + 1);
      else if (k === 'Home') setIndex(0);
      else setIndex(stops.length - 1);
    });
    env.on(play, 'click', function () { setPlaying(!playing); });

    // Stop the walk when the scrubber scrolls out of view
    ScrollTrigger.create({
      trigger: scrubEl, start: 'top bottom', end: 'bottom top',
      onToggle: function (self) { if (!self.isActive) stopPlay(); }
    });

    measure();
    setIndex(scrub.index, { silent: true });
    scrub.measure = measure;

    // Draggable sits outside the matchMedia context, so it is removed on rebuild here
    scrub.kill = function () {
      clearTimeout(timer);
      if (drag) drag.kill();
      drag = null;
      scrub.measure = null;
    };
  }

  AY.onResize(function () { if (scrub.measure) scrub.measure(); });
})();
