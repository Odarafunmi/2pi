/* ============================================================
   core.js · shared helpers
   Configuration, dates, text splitting, entrances, odometer,
   shared heart pool, confetti canvas, lightbox, focus trap.
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;

  // Without GSAP there is no animation layer, so show the plain, readable page.
  if (!window.gsap || !window.ScrollTrigger) {
    root.classList.remove('js');
    root.classList.add('no-js');
    return;
  }

  gsap.registerPlugin([ScrollTrigger, Flip, Draggable].filter(Boolean));
  ScrollTrigger.config({ ignoreMobileResize: true });

  var AY = window.AY = {};

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  AY.$ = $;
  AY.$$ = $$;

  /* ------------------------------------------------------------
     Configuration
     ------------------------------------------------------------ */
  AY.CONFIG = {
    // The day the two of you began. Month one was 2 June 2026, so month seven is 2 December 2026.
    // Change this one line if the real date is different: the counter, the scrubber and the countdown all follow it.
    startISO: '2026-05-02T00:00:00+01:00',
    startOffsetMinutes: 60
  };

  AY.EASE = { soft: 'power3.out', glide: 'power2.inOut', spring: 'back.out(1.7)', pop: 'elastic.out(1, 0.6)' };
  AY.DUR = { micro: 0.25, base: 0.6, slow: 1.1, hero: 1.6 };

  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  AY.isReduced = function () { return reduceQuery.matches; };

  /* ------------------------------------------------------------
     Dates: whole calendar months, then the remainder
     ------------------------------------------------------------ */
  var START = Date.parse(AY.CONFIG.startISO);
  var OFFSET = AY.CONFIG.startOffsetMinutes * 60000;

  function addMonths(ms, n) {
    var d = new Date(ms + OFFSET);
    var target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
    var lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    return Date.UTC(
      target.getUTCFullYear(), target.getUTCMonth(), Math.min(d.getUTCDate(), lastDay),
      d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()
    ) - OFFSET;
  }

  AY.time = {
    start: START,
    addMonths: addMonths,
    elapsed: function (now) {
      now = now == null ? Date.now() : now;
      var months = 0;
      if (now >= START) {
        var a = new Date(START + OFFSET), b = new Date(now + OFFSET);
        months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
        if (addMonths(START, months) > now) months--;
      }
      var last = addMonths(START, months);
      var rem = Math.max(0, now - last);
      return {
        months: months,
        days: Math.floor(rem / 864e5),
        hours: Math.floor(rem / 36e5) % 24,
        minutes: Math.floor(rem / 6e4) % 60,
        seconds: Math.floor(rem / 1e3) % 60,
        total: Math.max(0, now - START),
        last: last,
        next: addMonths(START, months + 1)
      };
    },
    // "2 December 2026" for a timestamp, in the start date's timezone
    format: function (ms) {
      var d = new Date(ms + OFFSET);
      var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      return d.getUTCDate() + ' ' + months[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
    }
  };

  /* ------------------------------------------------------------
     Colours
     ------------------------------------------------------------ */
  function rgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function hex(r, g, b) {
    return '#' + [r, g, b].map(function (v) {
      return Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
    }).join('');
  }
  AY.mix = function (a, b, t) {
    var x = rgb(a), y = rgb(b);
    return hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
  };
  AY.darken = function (c, f) { var x = rgb(c); return hex(x[0] * f, x[1] * f, x[2] * f); };

  /* ------------------------------------------------------------
     matchMedia wrapper: rebuilds a section when the breakpoint or
     the reduced-motion preference changes
     ------------------------------------------------------------ */
  AY.match = function (build) {
    var mm = gsap.matchMedia();
    // "all" guarantees the build runs even when neither other query matches
    // (a phone with motion enabled matches neither "reduce" nor "desktop").
    mm.add({
      all: 'all',
      reduce: '(prefers-reduced-motion: reduce)',
      desktop: '(min-width: 900px)'
    }, function (ctx) {
      var cleanups = [];
      var env = {
        reduce: ctx.conditions.reduce,
        desktop: ctx.conditions.desktop,
        on: function (target, type, fn, opts) {
          target.addEventListener(type, fn, opts);
          cleanups.push(function () { target.removeEventListener(type, fn, opts); });
        },
        add: function (fn) { cleanups.push(fn); }
      };
      var extra = build(env);
      if (typeof extra === 'function') cleanups.push(extra);
      return function () { cleanups.forEach(function (fn) { fn(); }); };
    });
    return mm;
  };

  /* ------------------------------------------------------------
     Text splitting (plain JavaScript spans)
     ------------------------------------------------------------ */
  var splitEls = [];

  function buildWords(el, masked) {
    if (!el.__orig) {
      el.__orig = Array.prototype.map.call(el.childNodes, function (n) { return n.cloneNode(true); });
    }
    el.textContent = '';
    var words = [];

    function addText(text, parent) {
      text.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { parent.appendChild(document.createTextNode(' ')); return; }
        var s = document.createElement('span');
        s.className = 'w';
        s.textContent = part;
        if (masked) {
          var m = document.createElement('span');
          m.className = 'w-mask';
          m.appendChild(s);
          parent.appendChild(m);
        } else {
          parent.appendChild(s);
        }
        words.push(s);
      });
    }

    function walk(src, dst) {
      Array.prototype.forEach.call(src.childNodes, function (node) {
        if (node.nodeType === 3) {
          addText(node.nodeValue, dst);
        } else if (node.nodeType === 1) {
          if (node.tagName.toLowerCase() === 'br') { dst.appendChild(node.cloneNode(true)); return; }
          var clone = node.cloneNode(false);
          dst.appendChild(clone);
          if (node.children.length > 0 || node.textContent.trim()) walk(node, clone);
          else words.push(clone);
        }
      });
    }

    walk({ childNodes: el.__orig }, el);
    return words;
  }

  AY.Split = {
    // Words, optionally each inside an overflow-hidden mask (for rising headlines)
    words: function (el, masked) { return buildWords(el, masked); },
    // Words grouped into visual lines. Returns [[word, word], [word], ...]
    lines: function (el) {
      var words = buildWords(el, false);
      var lines = [], cur = [], curTop = null;
      var lh = parseFloat(getComputedStyle(el).lineHeight);
      var tol = (isNaN(lh) ? 24 : lh) * 0.4;
      words.forEach(function (w) {
        var top = w.offsetTop;
        if (curTop === null || Math.abs(top - curTop) <= tol) {
          cur.push(w);
          if (curTop === null) curTop = top;
        } else {
          lines.push(cur);
          cur = [w];
          curTop = top;
        }
      });
      if (cur.length) lines.push(cur);
      lines.forEach(function (line, i) { line.forEach(function (w) { w.__line = i; }); });
      if (splitEls.indexOf(el) === -1) splitEls.push(el);
      return lines;
    },
    flatten: function (lines) {
      return lines.reduce(function (a, l) { return a.concat(l); }, []);
    }
  };

  /* ------------------------------------------------------------
     Resize: only real width changes (not the phone's URL bar)
     ------------------------------------------------------------ */
  var resizeFns = [], lastW = window.innerWidth, rzTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(rzTimer);
    rzTimer = setTimeout(function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      splitEls.slice().forEach(function (el) {
        if (el.isConnected && el.offsetParent !== null) AY.Split.lines(el);
      });
      resizeFns.forEach(function (fn) { fn(); });
    }, 250);
  });
  AY.onResize = function (fn) { resizeFns.push(fn); };

  /* ------------------------------------------------------------
     Entrances. Every element is animated FROM a hidden state with
     gsap.from, so nothing is ever hidden by CSS and nothing
     replays after it has already been seen.
     ------------------------------------------------------------ */
  var played = new WeakSet();

  // Returns true the first time it is called for an element, false afterwards.
  AY.once = function (el) {
    if (played.has(el)) return false;
    played.add(el);
    return true;
  };

  /* Plays an entrance once, when its trigger first comes into view.
     The tween is deliberately NOT attached to the ScrollTrigger: a ScrollTrigger
     with once:true kills its own animation the moment the scroll passes the end
     of its range, which would freeze an entrance half-way on a fast flick or a
     reload part-way down the page. */
  AY.playOnce = function (trigger, start, build) {
    var tween = build();
    if (!tween) return null;
    if (trigger === false) { tween.play(); return tween; }
    ScrollTrigger.create({
      trigger: trigger,
      start: start || 'top 90%',
      once: true,
      onEnter: function () { tween.play(); }
    });
    return tween;
  };

  AY.reveal = function (els, o) {
    o = o || {};
    var reduce = AY.isReduced();
    gsap.utils.toArray(els).forEach(function (el) {
      if (played.has(el)) return;
      played.add(el);
      var vars = { duration: reduce ? 0.4 : (o.duration || AY.DUR.base), ease: reduce ? 'none' : (o.ease || AY.EASE.soft), delay: o.delay || 0, paused: true };
      var from = reduce ? { autoAlpha: 0 } : Object.assign({ autoAlpha: 0, y: 20 }, o.from || {});
      AY.playOnce(o.trigger === false ? false : (o.trigger || el), o.start, function () {
        return gsap.from(el, Object.assign(vars, from));
      });
    });
  };

  // Headline: each word rises from behind its mask
  AY.revealWords = function (el, o) {
    o = o || {};
    if (played.has(el)) return;
    if (AY.isReduced()) { AY.reveal(el, o); return; }
    played.add(el);
    var words = AY.Split.words(el, true);
    var vars = { duration: o.duration || 0.9, ease: AY.EASE.soft, stagger: o.stagger || 0.06, delay: o.delay || 0, paused: true };
    AY.playOnce(o.trigger === false ? false : (o.trigger || el), o.start, function () {
      return gsap.from(words, Object.assign(vars, { yPercent: 110 }));
    });
  };

  // Paragraph: lines fade up one after another. Lines are measured when the
  // paragraph enters, so they are always correct for the current width.
  AY.revealLines = function (el, o) {
    o = o || {};
    if (played.has(el)) return;
    if (AY.isReduced()) { AY.reveal(el, o); return; }
    played.add(el);
    var step = o.stagger == null ? 0.1 : o.stagger;
    gsap.set(el, { autoAlpha: 0 });
    ScrollTrigger.create({
      trigger: o.trigger || el,
      start: o.start || 'top 88%',
      once: true,
      onEnter: function () {
        var words = AY.Split.flatten(AY.Split.lines(el));
        gsap.set(el, { autoAlpha: 1 });
        gsap.from(words, {
          y: o.y == null ? 16 : o.y,
          autoAlpha: 0,
          duration: o.duration || AY.DUR.base,
          ease: AY.EASE.soft,
          stagger: function (i, t) { return t.__line * step; },
          delay: o.delay || 0
        });
      }
    });
  };

  /* ------------------------------------------------------------
     Odometer: each digit is a vertical strip of 0 to 9
     ------------------------------------------------------------ */
  AY.Odometer = function (el, opts) {
    opts = opts || {};
    var minDigits = opts.minDigits || 1;
    var digits = [];

    function makeDigit() {
      var box = document.createElement('span');
      box.className = 'odo__digit';
      var strip = document.createElement('span');
      strip.className = 'odo__strip';
      for (var i = 0; i < 10; i++) {
        var n = document.createElement('span');
        n.textContent = i;
        strip.appendChild(n);
      }
      box.appendChild(strip);
      return { box: box, strip: strip, value: 0 };
    }

    this.el = el;

    this.clear = function () {
      digits.forEach(function (d) { gsap.killTweensOf(d.strip); d.box.remove(); });
      digits = [];
    };

    this.set = function (n, o) {
      o = o || {};
      n = Math.max(0, Math.floor(n));
      var str = String(n), count = Math.max(minDigits, str.length);
      while (digits.length < count) { var d = makeDigit(); el.appendChild(d.box); digits.push(d); }
      while (digits.length > count) { var rm = digits.pop(); gsap.killTweensOf(rm.strip); rm.box.remove(); }
      str = str.padStart(count, '0');
      el.style.setProperty('--digits', count);
      for (var i = 0; i < count; i++) {
        var v = +str[i], dg = digits[i];
        if (dg.value === v) continue;
        dg.value = v;
        if (o.animate === false) gsap.set(dg.strip, { yPercent: -v * 10 });
        else gsap.to(dg.strip, { yPercent: -v * 10, duration: o.duration || 0.5, ease: o.ease || 'power2.out', overwrite: true });
      }
    };
  };

  /* ------------------------------------------------------------
     Scroll lock, focus trap, scrolling
     ------------------------------------------------------------ */
  AY.lockScroll = function (on) { root.classList.toggle('is-locked', !!on); };

  AY.trapFocus = function (container, onEscape, onKey) {
    var sel = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    function handler(e) {
      if (e.key === 'Escape') { e.preventDefault(); if (onEscape) onEscape(); return; }
      if (onKey && onKey(e) === true) return;
      if (e.key !== 'Tab') return;
      var items = $$(sel, container).filter(function (el) { return el.offsetParent !== null; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener('keydown', handler);
    return function () { document.removeEventListener('keydown', handler); };
  };

  AY.scrollTo = function (target, duration, offset, onComplete, ease) {
    var y = typeof target === 'number'
      ? target
      : (typeof target === 'string' ? $(target) : target).getBoundingClientRect().top + window.pageYOffset - (offset || 0);
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
    if (AY.isReduced()) {
      window.scrollTo(0, y);
      if (onComplete) onComplete();
      return;
    }
    var proxy = { y: window.pageYOffset };
    gsap.to(proxy, {
      y: y,
      duration: duration || 1,
      ease: ease || 'power2.inOut',
      onUpdate: function () { window.scrollTo(0, proxy.y); },
      onComplete: onComplete || null
    });
  };

  /* ------------------------------------------------------------
     Shared heart pool (one layer for every section)
     ------------------------------------------------------------ */
  AY.hearts = (function () {
    var layer = $('#fx'), pool = [];
    var NS = 'http://www.w3.org/2000/svg';
    function get() {
      if (pool.length) return pool.pop();
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', 'fx-heart');
      var use = document.createElementNS(NS, 'use');
      use.setAttribute('href', '#i-heart');
      svg.appendChild(use);
      layer.appendChild(svg);
      return svg;
    }
    return {
      // o: {x, y, dx, dy, scale, rotate, spin, duration, ease, color}
      spawn: function (o) {
        if (AY.isReduced()) return;
        var el = get();
        gsap.killTweensOf(el);
        el.style.fill = o.color || '';
        gsap.set(el, { x: o.x, y: o.y, scale: o.scale || 1, rotation: o.rotate || 0, opacity: 1, visibility: 'visible' });
        gsap.to(el, {
          x: o.x + (o.dx || 0),
          y: o.y + (o.dy || 0),
          rotation: (o.rotate || 0) + (o.spin || 0),
          opacity: 0,
          duration: o.duration || 1.6,
          ease: o.ease || 'power1.out',
          onComplete: function () { gsap.set(el, { visibility: 'hidden' }); pool.push(el); }
        });
      }
    };
  })();

  /* ------------------------------------------------------------
     Shared confetti canvas
     ------------------------------------------------------------ */
  AY.confetti = (function () {
    var canvas = $('#fx-canvas'), ctx = canvas.getContext('2d');
    var parts = [], raf = 0, W = 0, H = 0;
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    function frame() {
      ctx.clearRect(0, 0, W, H);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag;
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.flip += p.vf; p.life -= 1;
        if (p.life <= 0 || p.y > H + 60) { parts.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life / 30);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill();
        } else {
          var h = p.h * Math.abs(Math.cos(p.flip)) + 1;
          ctx.fillRect(-p.w / 2, -h / 2, p.w, h);
        }
        ctx.restore();
      }
      raf = parts.length ? requestAnimationFrame(frame) : 0;
    }

    return {
      // o: {x, y, count, colors, angle, spread}
      burst: function (o) {
        if (AY.isReduced()) return;
        o = o || {};
        var n = o.count || 60;
        var colors = o.colors || ['#E8506E', '#F9C9D4', '#C9A15B', '#F28C4B'];
        var x = o.x == null ? W / 2 : o.x, y = o.y == null ? H * 0.4 : o.y;
        var base = o.angle == null ? -Math.PI / 2 : o.angle;
        var spread = o.spread == null ? 0.8 : o.spread;
        for (var i = 0; i < n; i++) {
          var a = base + (Math.random() * 2 - 1) * spread * Math.PI;
          var v = gsap.utils.random(5, 15);
          parts.push({
            x: x, y: y,
            vx: Math.cos(a) * v, vy: Math.sin(a) * v,
            g: 0.26, drag: 0.985,
            rot: Math.random() * 6.28, vr: gsap.utils.random(-0.2, 0.2),
            flip: Math.random() * 6.28, vf: gsap.utils.random(0.08, 0.25),
            w: gsap.utils.random(6, 11), h: gsap.utils.random(8, 16),
            round: Math.random() < 0.25,
            color: colors[(Math.random() * colors.length) | 0],
            life: gsap.utils.random(110, 200)
          });
        }
        if (!raf) raf = requestAnimationFrame(frame);
      }
    };
  })();

  /* ------------------------------------------------------------
     Lightbox shared by the story and the gallery.
     The photo itself never leaves its card: a copy (the "ghost")
     is what travels, so nothing is clipped on the way.
     ------------------------------------------------------------ */
  AY.lightbox = (function () {
    var el = $('#lightbox'), frame = $('#lightbox-frame'), fig = $('#lightbox-figure'), cap = $('#lightbox-caption');
    var titleEl = $('#lightbox-title'), metaEl = $('#lightbox-meta');
    var closeBtn = $('#lightbox-close'), prevBtn = $('#lightbox-prev'), nextBtn = $('#lightbox-next'), stage = $('#lightbox-stage');
    var ghost = null, cur = null, untrap = null, drag = null, lastFocus = null, busy = false, dragged = false;
    var hidden = []; // card photos hidden while their copy is on screen

    function sizeFrame(img) {
      var ratio = (img.naturalWidth || 4) / (img.naturalHeight || 5);
      var maxW = window.innerWidth - 32, maxH = window.innerHeight - 150;
      var w = maxH * ratio, h = maxH;
      if (w > maxW) { w = maxW; h = w / ratio; }
      frame.style.width = Math.round(w) + 'px';
      frame.style.height = Math.round(h) + 'px';
    }

    function makeGhost(img) {
      var g = document.createElement('img');
      g.className = 'lightbox__img';
      g.src = img.currentSrc || img.src;
      g.alt = '';
      g.setAttribute('data-flip-id', 'lightbox');
      return g;
    }

    function killDrag() {
      if (drag) { drag.kill(); drag = null; }
      gsap.killTweensOf(fig);
    }

    function afterOpen() {
      untrap = AY.trapFocus(el, close, function (e) {
        if (!cur) return false;
        if (e.key === 'ArrowLeft' && cur.prev) { cur.prev(); return true; }
        if (e.key === 'ArrowRight' && cur.next) { cur.next(); return true; }
        return false;
      });
      closeBtn.focus();
      if (window.Draggable && !AY.isReduced()) {
        drag = Draggable.create(fig, {
          type: 'x,y',
          inertia: false,
          edgeResistance: 1,
          onPress: function () { dragged = false; },
          onDrag: function () { dragged = true; },
          onRelease: function () {
            var dx = this.x, dy = this.y;
            gsap.to(fig, { x: 0, y: 0, duration: 0.35, ease: AY.EASE.soft });
            if (cur.prev && dx > 60 && Math.abs(dx) > Math.abs(dy)) cur.prev();
            else if (cur.next && dx < -60 && Math.abs(dx) > Math.abs(dy)) cur.next();
            else if (dy > 90) close();
          }
        })[0];
      }
    }

    // o: {img, title, meta, prev, next, tapAnywhere}
    function open(o) {
      if (cur || busy) return;
      cur = { img: o.img, prev: o.prev || null, next: o.next || null, tapAnywhere: !!o.tapAnywhere };
      lastFocus = document.activeElement;
      sizeFrame(o.img);
      titleEl.textContent = o.title || '';
      metaEl.textContent = o.meta || '';
      prevBtn.hidden = !cur.prev;
      nextBtn.hidden = !cur.next;
      el.hidden = false;
      AY.lockScroll(true);
      ghost = makeGhost(o.img);
      frame.appendChild(ghost);
      gsap.set(o.img, { visibility: 'hidden' });
      hidden = [o.img];

      if (AY.isReduced() || !window.Flip) {
        gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
        afterOpen();
      } else {
        var state = Flip.getState(o.img, { props: 'borderRadius' });
        gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
        Flip.from(state, {
          targets: ghost,
          duration: 0.7,
          ease: AY.EASE.glide,
          absolute: true,
          onComplete: afterOpen
        });
        gsap.fromTo(cap, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, delay: 0.45, ease: AY.EASE.soft });
      }
    }

    function close() {
      if (!cur || busy) return;
      busy = true;
      var img = cur.img, g = ghost;
      killDrag();
      if (untrap) { untrap(); untrap = null; }

      var finish = function () {
        if (g && g.parentNode) g.parentNode.removeChild(g);
        hidden.forEach(function (h) { gsap.set(h, { visibility: 'visible' }); });
        hidden = [];
        gsap.set(fig, { x: 0, y: 0 });
        gsap.set(el, { clearProps: 'opacity,visibility' });
        el.hidden = true;
        cur = null; ghost = null; busy = false;
        AY.lockScroll(false);
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      };

      if (AY.isReduced() || !window.Flip) {
        gsap.to(el, { autoAlpha: 0, duration: 0.25, onComplete: finish });
        return;
      }
      var state = Flip.getState(g);
      Flip.fit(g, img, { scale: false });
      Flip.from(state, { targets: g, duration: 0.7, ease: AY.EASE.glide, absolute: true, onComplete: finish });
      gsap.to(cap, { autoAlpha: 0, duration: 0.2 });
    }

    // Swap the photo while open (gallery navigation)
    function set(o) {
      if (!cur || busy) return;
      var g = ghost;
      cur.img = o.img;
      sizeFrame(o.img);
      titleEl.textContent = o.title || '';
      metaEl.textContent = o.meta || '';
      gsap.to(g, {
        autoAlpha: 0,
        duration: 0.2,
        overwrite: true,
        onComplete: function () {
          hidden = hidden.filter(function (h) {
            if (h === cur.img) return true;
            gsap.set(h, { visibility: 'visible' });
            return false;
          });
          if (hidden.indexOf(cur.img) === -1) { gsap.set(cur.img, { visibility: 'hidden' }); hidden.push(cur.img); }
          g.src = o.img.currentSrc || o.img.src;
          gsap.to(g, { autoAlpha: 1, duration: 0.3 });
          gsap.fromTo(cap, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: AY.EASE.soft });
        }
      });
    }

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', function () { if (cur && cur.prev) cur.prev(); });
    nextBtn.addEventListener('click', function () { if (cur && cur.next) cur.next(); });
    stage.addEventListener('click', function (e) {
      if (dragged) { dragged = false; return; }
      if (e.target.closest('button')) return;
      if (!cur) return;
      if (cur.tapAnywhere || e.target === stage) close();
    });
    AY.onResize(function () { if (cur) sizeFrame(cur.img); });

    return {
      open: open,
      close: close,
      set: set,
      isOpen: function () { return !!cur; }
    };
  })();
})();
