/* ============================================================
   gallery.js · Section 6
   Filter, shuffle, pinned horizontal track (desktop), native
   scroller (mobile), double-tap hearts and the lightbox.
   ============================================================ */
(function () {
  'use strict';
  if (!window.AY) return;
  var AY = window.AY, $ = AY.$, $$ = AY.$$;
  var NS = 'http://www.w3.org/2000/svg';

  var section = $('#gallery'), scroller = $('#gallery-scroller'), track = $('#gallery-track');
  if (!section) return;
  var chips = $$('.chip', section), shuffleBtn = $('#gallery-shuffle'), heartsEl = $('#gallery-hearts');
  var countEl = $('#gallery-count'), totalEl = $('#gallery-total');
  var prevBtn = $('#gallery-prev'), nextBtn = $('#gallery-next');

  var cards = $$('.card', track);
  var hearts = 0, shown = 1, pinned = false;

  function visibleCards() { return cards.filter(function (c) { return c.style.display !== 'none'; }); }
  function pad(n) { return String(n).padStart(2, '0'); }

  /* ------------------------------------------------------------
     Counter and depth drift
     ------------------------------------------------------------ */
  function currentIndex() {
    var vis = visibleCards(), best = 0, bestD = Infinity, mid = window.innerWidth / 2;
    vis.forEach(function (c, i) {
      var r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }

  function rollCounter(idx) {
    if (idx === shown) return;
    shown = idx;
    var next = document.createElement('span');
    next.textContent = pad(idx + 1);
    var old = countEl.firstElementChild;
    if (AY.isReduced() || !old) {
      countEl.textContent = '';
      countEl.appendChild(next);
      return;
    }
    gsap.to(old, { yPercent: -100, duration: 0.2, ease: 'power2.in', onComplete: function () { old.remove(); } });
    gsap.fromTo(next, { yPercent: 100 }, { yPercent: 0, duration: 0.25, delay: 0.15, ease: AY.EASE.soft });
    countEl.appendChild(next);
  }

  function applyParallax() {
    var mid = window.innerWidth / 2;
    visibleCards().forEach(function (c) {
      var r = c.getBoundingClientRect();
      gsap.set($('img', c), { xPercent: gsap.utils.clamp(-6, 6, (r.left + r.width / 2 - mid) / mid * 6) });
    });
  }

  var ticking = false;
  function tick() {
    ticking = false;
    if (pinned) applyParallax();
    rollCounter(currentIndex());
  }
  function requestTick() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(tick);
  }
  scroller.addEventListener('scroll', requestTick, { passive: true });
  AY.onResize(requestTick);

  countEl.innerHTML = '<span>01</span>';

  /* ------------------------------------------------------------
     Filter and shuffle (Flip)
     ------------------------------------------------------------ */
  function afterLayout() {
    shown = -1;
    requestTick();
    if (pinned) ScrollTrigger.refresh();
    else scroller.scrollTo({ left: 0, behavior: AY.isReduced() ? 'auto' : 'smooth' });
  }

  function applyFilter(cat) {
    chips.forEach(function (c) {
      var on = c.dataset.filter === cat;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var show = cards.filter(function (c) { return cat === 'all' || c.dataset.cat === cat; });
    var hide = cards.filter(function (c) { return show.indexOf(c) === -1; });
    totalEl.textContent = pad(show.length);

    if (AY.isReduced() || !window.Flip) {
      hide.forEach(function (c) { c.style.display = 'none'; });
      show.forEach(function (c) { c.style.display = ''; });
      afterLayout();
      return;
    }
    var state = Flip.getState(show);
    hide.forEach(function (c) { c.style.display = 'none'; });
    show.forEach(function (c) { c.style.display = ''; });
    Flip.from(state, {
      duration: 0.7,
      ease: 'power3.inOut',
      absolute: true,
      stagger: 0.03,
      onEnter: function (els) { return gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.4 }); },
      onLeave: function (els) { return gsap.to(els, { opacity: 0, duration: 0.3 }); },
      onComplete: afterLayout
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { applyFilter(chip.dataset.filter); });
  });

  shuffleBtn.addEventListener('click', function () {
    var vis = visibleCards();
    if (vis.length < 2) return;
    var order = gsap.utils.shuffle(vis.slice());
    if (AY.isReduced() || !window.Flip) {
      order.forEach(function (c) { track.appendChild(c); });
      requestTick();
      return;
    }
    var state = Flip.getState(vis);
    order.forEach(function (c) { track.appendChild(c); });
    Flip.from(state, { duration: 0.7, ease: 'power3.inOut', absolute: true, stagger: 0.03, onComplete: requestTick });
  });

  /* ------------------------------------------------------------
     Mobile: previous / next buttons and arrow keys
     ------------------------------------------------------------ */
  function step(dir) {
    var vis = visibleCards();
    var card = vis[currentIndex()] || vis[0];
    if (!card) return;
    scroller.scrollBy({ left: dir * (card.getBoundingClientRect().width + 32), behavior: AY.isReduced() ? 'auto' : 'smooth' });
  }
  prevBtn.addEventListener('click', function () { step(-1); });
  nextBtn.addEventListener('click', function () { step(1); });
  scroller.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });

  /* ------------------------------------------------------------
     Tap opens the photo, double-tap sends a heart
     ------------------------------------------------------------ */
  var tapTimer = null, lastTap = { card: null, t: 0, x: 0, y: 0 };

  function sendHeart(card, cx, cy) {
    hearts++;
    heartsEl.textContent = String(hearts);
    var frame = $('.frame', card), r = frame.getBoundingClientRect();
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'card__heart');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<use href="#i-heart"/>';
    frame.appendChild(svg);
    var x = cx - r.left, y = cy - r.top;
    if (AY.isReduced()) {
      gsap.set(svg, { x: x, y: y });
      setTimeout(function () { svg.remove(); }, 1200);
      return;
    }
    gsap.fromTo(svg, { x: x, y: y, scale: 0, rotation: gsap.utils.random(-12, 12) }, {
      scale: 1.2, duration: 0.3, ease: AY.EASE.spring,
      onComplete: function () {
        gsap.to(svg, { scale: 1, duration: 0.15, ease: 'power2.out' });
        gsap.to(svg, { y: y - 90, opacity: 0, duration: 0.8, delay: 0.25, ease: 'power2.in', onComplete: function () { svg.remove(); } });
      }
    });
    gsap.fromTo(frame, { scale: 0.98 }, { scale: 1, duration: 0.45, ease: AY.EASE.spring });
  }

  function openCard(card) {
    if (AY.lightbox.isOpen()) return;
    var list = visibleCards();
    var i = list.indexOf(card);
    function target(dir) {
      list = visibleCards();
      i = (i + dir + list.length) % list.length;
      var c = list[i];
      return { img: $('img', c), title: $('.card__caption', c).textContent, meta: pad(i + 1) + ' / ' + pad(list.length) };
    }
    var first = target(0);
    AY.lightbox.open({
      img: first.img,
      title: first.title,
      meta: first.meta,
      prev: function () { AY.lightbox.set(target(-1)); },
      next: function () { AY.lightbox.set(target(1)); }
    });
  }

  track.addEventListener('click', function (e) {
    var btn = e.target.closest('.card__btn');
    if (!btn) return;
    var card = btn.closest('.card');
    if (e.detail === 0) { openCard(card); return; } // keyboard

    var now = performance.now();
    if (lastTap.card === card && now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 48) {
      clearTimeout(tapTimer);
      tapTimer = null;
      lastTap.card = null;
      sendHeart(card, e.clientX, e.clientY);
      return;
    }
    lastTap = { card: card, t: now, x: e.clientX, y: e.clientY };
    clearTimeout(tapTimer);
    tapTimer = setTimeout(function () {
      tapTimer = null;
      lastTap.card = null;
      openCard(card);
    }, 260);
  });

  /* ------------------------------------------------------------
     Desktop: pinned horizontal travel, tilt on hover.
     Mobile (and reduced motion): the native scroller.
     ------------------------------------------------------------ */
  AY.match(function (env) {
    var reduce = env.reduce;
    pinned = env.desktop && !reduce;
    section.classList.toggle('is-pinned', pinned);

    if (pinned) {
      var travel = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      gsap.to(track, {
        x: function () { return -travel(); },
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          end: function () { return '+=' + travel(); },
          onUpdate: requestTick
        }
      });
    } else {
      gsap.set(track, { clearProps: 'transform' });
      cards.forEach(function (c) { gsap.set($('img', c), { clearProps: 'transform' }); });
    }

    if (AY.once(track)) {
      if (reduce) {
        AY.playOnce(section, 'top 80%', function () {
          return gsap.from(cards, { autoAlpha: 0, duration: 0.4, ease: 'none', stagger: 0.03, paused: true });
        });
      } else {
        cards.forEach(function (c, i) {
          AY.playOnce(section, 'top 75%', function () {
            return gsap.from(c, {
              y: 40, autoAlpha: 0, rotation: i % 2 ? 3 : -3, duration: 0.8, ease: AY.EASE.soft, delay: i * 0.08, paused: true
            });
          });
        });
      }
    }

    if (env.desktop && !reduce) {
      cards.forEach(function (card) {
        var btn = $('.card__btn', card), frame = $('.frame', card), shine = $('.card__shine', card);
        var rx = gsap.quickTo(frame, 'rotationX', { duration: 0.4, ease: AY.EASE.soft });
        var ry = gsap.quickTo(frame, 'rotationY', { duration: 0.4, ease: AY.EASE.soft });
        env.on(btn, 'pointerenter', function (e) {
          if (e.pointerType === 'mouse') gsap.to(shine, { opacity: 1, duration: 0.3 });
        });
        env.on(btn, 'pointermove', function (e) {
          if (e.pointerType !== 'mouse') return;
          var r = btn.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
          ry(px * 12);
          rx(-py * 12);
          shine.style.setProperty('--sx', ((px + 0.5) * 100) + '%');
          shine.style.setProperty('--sy', ((py + 0.5) * 100) + '%');
        });
        env.on(btn, 'pointerleave', function () {
          rx(0);
          ry(0);
          gsap.to(shine, { opacity: 0, duration: 0.3 });
        });
      });
    }

    return function () {
      pinned = false;
      section.classList.remove('is-pinned');
    };
  });
})();
