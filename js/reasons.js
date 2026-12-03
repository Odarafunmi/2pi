/* ============================================================
   reasons.js · Section 4
   Ten reasons opened one at a time, a reading tracker, and an
   eleventh that unlocks when all ten have been read.
   ============================================================ */
(function () {
  'use strict';
  if (!window.AY) return;
  var AY = window.AY, $ = AY.$, $$ = AY.$$;

  var list = $('#reasons-list'), fill = $('#tracker-fill'), countEl = $('#tracker-count');
  var heart = $('#tracker-heart'), surprise = $('#surprise');
  if (!list) return;

  var read = {}, readCount = 0, openRow = null, unlocked = false;

  AY.match(function (env) {
    var reduce = env.reduce;

    var rows = $$('.reason', list).map(function (el) {
      return {
        el: el,
        btn: $('.reason__btn', el),
        panel: $('.reason__panel', el),
        p: $('.reason__inner p', el),
        ttl: $('.reason__title', el),
        icon: $('.reason__icon', el),
        hair: $('.reason__hair', el),
        eleventh: el.classList.contains('reason--eleventh')
      };
    });
    var ten = rows.filter(function (r) { return !r.eleventh; });
    var eleventh = rows.filter(function (r) { return r.eleventh; })[0];

    /* ---- tracker ---- */
    function rollCount(n) {
      var old = countEl.firstElementChild;
      var next = document.createElement('span');
      next.textContent = String(n);
      if (reduce || !old) {
        countEl.textContent = '';
        countEl.appendChild(next);
        return;
      }
      gsap.to(old, { yPercent: -100, duration: 0.25, ease: 'power2.in', onComplete: function () { old.remove(); } });
      gsap.fromTo(next, { yPercent: 100 }, { yPercent: 0, duration: 0.25, delay: 0.2, ease: AY.EASE.soft });
      countEl.appendChild(next);
    }

    function unlock() {
      unlocked = true;
      heart.classList.add('is-full');
      eleventh.el.hidden = false;
      if (reduce) return;
      gsap.fromTo(heart, { scale: 1 }, { scale: 1.7, duration: 0.3, ease: 'power2.out', yoyo: true, repeat: 3, transformOrigin: '50% 50%' });
      gsap.fromTo(eleventh.el,
        { height: 0, opacity: 0, marginTop: 0 },
        {
          height: 'auto', opacity: 1, marginTop: '2.5rem', duration: 0.9, ease: 'power3.inOut',
          onComplete: function () { gsap.set(eleventh.el, { clearProps: 'height' }); ScrollTrigger.refresh(); }
        });
      gsap.fromTo(eleventh.el, { '--sweep': '-101%' }, { '--sweep': '101%', duration: 1.1, delay: 0.3, ease: 'power2.inOut' });
    }

    function markRead(row) {
      if (row.eleventh || read[row.btn.id]) return;
      read[row.btn.id] = true;
      readCount++;
      if (reduce) gsap.set(fill, { scaleX: readCount / 10 });
      else gsap.to(fill, { scaleX: readCount / 10, duration: 0.6, ease: AY.EASE.soft });
      rollCount(readCount);
      if (readCount === 10 && !unlocked) unlock();
    }

    /* ---- open and close ---- */
    function openRowFn(row) {
      openRow = row;
      row.el.classList.add('is-open');
      row.btn.setAttribute('aria-expanded', 'true');
      row.panel.hidden = false;
      gsap.killTweensOf(row.panel);
      if (reduce) {
        gsap.set(row.panel, { height: 'auto' });
      } else {
        gsap.fromTo(row.panel, { height: row.panel.offsetHeight }, { height: 'auto', duration: 0.7, ease: 'power3.inOut' });
        var words = AY.Split.flatten(AY.Split.lines(row.p));
        gsap.from(words, {
          y: 16, autoAlpha: 0, duration: 0.5, ease: AY.EASE.soft, delay: 0.25,
          stagger: function (i, t) { return t.__line * 0.05; }
        });
      }
      gsap.to(row.icon, { '--rot': 45, duration: 0.4, ease: AY.EASE.soft });
      // only one row is open: the others step back
      gsap.to(rows.filter(function (r) { return r !== row; }).map(function (r) { return r.el; }), { opacity: 0.35, duration: 0.4, ease: 'power2.out' });
      markRead(row);
      ScrollTrigger.refresh();
    }

    function closeRowFn(row) {
      if (openRow === row) openRow = null;
      row.el.classList.remove('is-open');
      row.btn.setAttribute('aria-expanded', 'false');
      gsap.killTweensOf(row.panel);
      gsap.to(row.panel, {
        height: 0, duration: reduce ? 0 : 0.7, ease: 'power3.inOut',
        onComplete: function () { row.panel.hidden = true; ScrollTrigger.refresh(); }
      });
      gsap.to(row.icon, { '--rot': 0, duration: 0.4, ease: AY.EASE.soft });
      gsap.to(rows.map(function (r) { return r.el; }), { opacity: 1, duration: 0.4, ease: 'power2.out' });
    }

    function toggle(row) {
      if (openRow === row) closeRowFn(row);
      else {
        if (openRow) closeRowFn(openRow);
        openRowFn(row);
      }
    }

    /* ---- per row ---- */
    rows.forEach(function (row) {
      // every row starts closed
      gsap.set(row.panel, { height: 0 });
      row.panel.hidden = true;
      gsap.set(row.el, { opacity: 1 });
      gsap.set(row.icon, { '--rot': 0 });
      gsap.set(row.ttl, { x: 0 });
      row.btn.setAttribute('aria-expanded', 'false');
      row.el.classList.remove('is-open');

      env.on(row.btn, 'click', function () { toggle(row); });

      // desktop: the title leans in on hover. touch: a soft ripple from the finger
      env.on(row.btn, 'pointerenter', function (e) {
        if (e.pointerType === 'mouse' && !reduce) gsap.to(row.ttl, { x: 10, duration: 0.4, ease: AY.EASE.soft });
      });
      env.on(row.btn, 'pointerleave', function (e) {
        if (e.pointerType === 'mouse' && !reduce) gsap.to(row.ttl, { x: 0, duration: 0.4, ease: AY.EASE.soft });
      });
      env.on(row.btn, 'pointerdown', function (e) {
        if (e.pointerType === 'mouse' || reduce) return;
        var r = row.el.getBoundingClientRect();
        var rip = document.createElement('span');
        rip.className = 'reason__ripple';
        row.el.appendChild(rip);
        gsap.fromTo(rip,
          { x: e.clientX - r.left, y: e.clientY - r.top, scale: 0, opacity: 0.7 },
          { scale: 14, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: function () { rip.remove(); } });
      });

      if (row.eleventh) return;

      // entrance: the hairline draws, then the title rises
      AY.reveal(row.hair, { trigger: row.el, start: 'top 90%', from: { scaleX: 0, y: 0, autoAlpha: 1 }, duration: 0.8 });
      AY.reveal(row.ttl, { trigger: row.el, start: 'top 90%', from: { y: 24 }, delay: 0.1 });
    });

    env.on(surprise, 'click', function () {
      var unread = ten.filter(function (r) { return !read[r.btn.id]; });
      var pool = unread.length ? unread : ten;
      var row = pool[(Math.random() * pool.length) | 0];
      if (openRow !== row) toggle(row);
      AY.scrollTo(row.el, 0.9, window.innerHeight * 0.22);
    });

    // restore tracker state after a rebuild
    countEl.innerHTML = '<span>' + readCount + '</span>';
    gsap.set(fill, { scaleX: readCount / 10 });
    if (unlocked) heart.classList.add('is-full');
    openRow = null;
  });
})();
