/* ============================================================
   press-when.js · Section 5
   Nine press-when moments (plus a tenth), each with its own
   small interaction, opening into a full-screen message sheet.
   ============================================================ */
(function () {
  'use strict';
  if (!window.AY) return;
  var AY = window.AY, $ = AY.$, $$ = AY.$$;
  var NS = 'http://www.w3.org/2000/svg';

  var PAPER = '#FFFCFB', NIGHT = '#1F2240';
  var ORDER = ['heart', 'smile', 'blush', 'anchor', 'moon', 'leaf', 'cloud', 'star', 'sun', 'last'];
  var TITLES = {
    heart: 'When you miss me',
    smile: 'When you need a smile',
    blush: 'When you are sad',
    anchor: 'When you doubt my love',
    moon: 'When you cannot sleep',
    leaf: 'When I have upset you',
    cloud: 'When you are overwhelmed',
    star: 'When you doubt yourself',
    sun: 'When you have good news',
    last: 'Press me last'
  };
  var COLORS = {
    heart: '#E8506E', smile: '#F2B24C', blush: '#F59DB0', anchor: '#3F8F8B', moon: '#3B3F73',
    leaf: '#7FA37A', cloud: '#8FB4D9', star: '#A58BE6', sun: '#F28C4B', last: '#E8506E'
  };
  var HEART = 'M12 21s-7.5-4.35-9.3-9.3C1.5 8.1 3.6 5 6.8 5c1.9 0 3.6 1 5.2 2.9C13.6 6 15.3 5 17.2 5c3.2 0 5.3 3.1 4.1 6.7C19.5 16.65 12 21 12 21z';
  var SPARK = 'M12 2l1.8 8.2L22 12l-8.2 1.8L12 22l-1.8-8.2L2 12l8.2-1.8z';
  var STAR = 'M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5L2.6 9.8l6.5-.9z';

  var grid = $('#press-grid'), raw = $('#moments-raw');
  var sheet = $('#sheet'), scroller = $('#sheet-scroll'), content = $('#sheet-content');
  var sheetTitle = $('#sheet-title'), skipBtn = $('#sheet-skip'), closeBtn = $('#sheet-close'), nextBtn = $('#sheet-next');
  var lastWrap = $('#press-last'), lastBtn = $('.press__last-btn', lastWrap);
  if (!grid || !sheet || !raw) return;

  var moments = {}, opened = {}, unlocked = false;
  var current = null, active = null, busy = false, lastTrigger = null, untrap = null;
  var heartTotal = 0;

  function bgFor(id) { return AY.mix(PAPER, COLORS[id], 0.12); }

  /* The messages are in the HTML so they read without JavaScript.
     With JavaScript they move into the sheet. */
  ORDER.forEach(function (id) {
    var art = raw.querySelector('.moment[data-moment="' + id + '"]');
    if (!art) return;
    moments[id] = {
      id: id, el: art,
      stage: $('[data-stage]', art), hint: $('[data-hint]', art), body: $('[data-body]', art),
      revealed: false, tl: null
    };
    content.appendChild(art);
  });
  raw.remove();

  /* ------------------------------------------------------------
     Message reveal: paragraphs, then lines, then the signature
     ------------------------------------------------------------ */
  function showAll(m) {
    if (m.tl) { m.tl.kill(); m.tl = null; }
    var body = m.body;
    var paras = $$('p', body), words = $$('.w', body), sig = $('.signature', body);
    if (paras.length) gsap.killTweensOf(paras);
    gsap.set(body, { autoAlpha: 1 });
    if (words.length) gsap.set(words, { clearProps: 'opacity,visibility,transform' });
    if (sig) gsap.set(sig, { clipPath: 'inset(0% 0% 0% 0%)' });
    skipBtn.hidden = true;
  }

  function revealMessage(m, instant) {
    if (m.revealed) return;
    m.revealed = true;
    m.body.hidden = false;
    if (instant || AY.isReduced()) { showAll(m); return; }

    var body = m.body, sig = $('.signature', body);
    var paras = $$('p', body).filter(function (p) { return p !== sig; });
    var words = [], lineNo = 0;
    paras.forEach(function (p) {
      AY.Split.lines(p).forEach(function (line) {
        line.forEach(function (w) { w.__line = lineNo; words.push(w); });
        lineNo++;
      });
    });

    gsap.set(body, { autoAlpha: 1 });
    skipBtn.hidden = false;
    skipBtn.textContent = 'Tap to skip';
    m.tl = gsap.timeline({ onComplete: function () { skipBtn.hidden = true; } });
    m.tl.from(words, {
      y: 16, autoAlpha: 0, duration: 0.6, ease: AY.EASE.soft,
      stagger: function (i, t) { return t.__line * 0.18; }
    }, 0);
    m.tl.fromTo(sig,
      { clipPath: 'inset(0% 100% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power2.inOut' }, lineNo * 0.18 + 0.3);
  }

  function skipMessage(m) {
    m.revealed = true;
    m.body.hidden = false;
    showAll(m);
  }

  /* ------------------------------------------------------------
     Opened dots and the tenth button
     ------------------------------------------------------------ */
  function markOpened(id) {
    opened[id] = true;
    var btn = $('button[data-moment="' + id + '"]');
    if (btn) btn.classList.add('is-opened');
    if (!unlocked && ORDER.slice(0, 9).every(function (k) { return opened[k]; })) unlockLast();
  }

  function unlockLast() {
    unlocked = true;
    lastWrap.hidden = false;
    if (AY.isReduced()) return;
    gsap.fromTo(lastWrap, { height: 0, opacity: 0 }, {
      height: 'auto', opacity: 1, duration: 0.8, ease: 'power3.inOut',
      onComplete: function () { gsap.set(lastWrap, { clearProps: 'height' }); ScrollTrigger.refresh(); }
    });
    gsap.fromTo(lastBtn, { scale: 0.6 }, { scale: 1, duration: 0.8, delay: 0.15, ease: AY.EASE.spring });
    gsap.fromTo(lastBtn, { '--sweep': '-101%' }, { '--sweep': '101%', duration: 1.1, delay: 0.5, ease: 'power2.inOut' });
  }

  /* ------------------------------------------------------------
     Sheet: open, close, next
     ------------------------------------------------------------ */
  function startMoment(id, instant) {
    var m = moments[id];
    var reduce = AY.isReduced();
    if (!reduce) gsap.fromTo(m.stage, { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: AY.EASE.spring });
    try {
      active = BUILD[id](m, { reveal: function () { revealMessage(m, false); }, reduce: reduce, instant: instant, sheet: sheet }) || null;
    } catch (err) {
      // the message must never be blocked by a broken stage
      active = null;
      if (window.console) console.error('press-when: ' + id, err);
      revealMessage(m, true);
    }
  }

  function stopMoment() {
    var a = active;
    active = null;
    if (a && a.destroy) {
      try { a.destroy(); } catch (err) { if (window.console) console.error('press-when cleanup', err); }
    }
    if (current) {
      var m = moments[current];
      if (m.tl) { m.tl.kill(); m.tl = null; }
      m.revealed = false;
      m.body.hidden = true;
      gsap.set(m.body, { autoAlpha: 0 });
      gsap.set(m.stage, { clearProps: 'opacity,visibility,transform' });
    }
  }

  function open(id, trigger) {
    if (busy || current || !moments[id]) return;
    var m = moments[id];
    current = id;
    busy = true;
    lastTrigger = trigger || document.activeElement;
    markOpened(id);

    sheetTitle.textContent = TITLES[id];
    m.el.classList.add('is-active');
    m.body.hidden = true;
    m.revealed = false;
    skipBtn.hidden = false;
    skipBtn.textContent = 'Read the message now';
    sheet.hidden = false;
    sheet.classList.remove('is-night');
    scroller.scrollTop = 0;
    gsap.set(content, { x: 0, autoAlpha: 1 });
    gsap.set(sheet, { backgroundColor: bgFor(id) });
    AY.lockScroll(true);
    gsap.killTweensOf(sheet);

    var r = lastTrigger.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;

    if (AY.isReduced()) {
      gsap.fromTo(sheet, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'none', onComplete: function () { busy = false; startMoment(id, true); } });
    } else {
      // circular reveal from the button
      gsap.set(sheet, { autoAlpha: 1 });
      gsap.fromTo(sheet,
        { clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)' },
        {
          clipPath: 'circle(150% at ' + x + 'px ' + y + 'px)', duration: 0.9, ease: 'power3.inOut',
          onComplete: function () { gsap.set(sheet, { clipPath: 'none' }); busy = false; startMoment(id, false); }
        });
    }
    untrap = AY.trapFocus(sheet, close);
    closeBtn.focus();
  }

  function close() {
    if (!current || busy) return;
    busy = true;
    var id = current;
    stopMoment();
    gsap.killTweensOf(sheet);

    var finish = function () {
      moments[id].el.classList.remove('is-active');
      sheet.hidden = true;
      gsap.set(sheet, { clearProps: 'clipPath' });
      sheet.classList.remove('is-night');
      current = null; busy = false;
      AY.lockScroll(false);
      if (untrap) { untrap(); untrap = null; }
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
    };

    if (AY.isReduced()) {
      gsap.to(sheet, { autoAlpha: 0, duration: 0.25, ease: 'none', onComplete: finish });
      return;
    }
    // reverse the circular reveal, back to the button
    var r = lastTrigger.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    gsap.to(sheet, { clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)', duration: 0.7, ease: 'power3.inOut', onComplete: finish });
  }

  function show(id) {
    if (!current || busy || id === current || !moments[id]) return;
    busy = true;
    var old = moments[current], neu = moments[id];
    stopMoment();
    markOpened(id);
    sheetTitle.textContent = TITLES[id];
    sheet.classList.remove('is-night');

    var swap = function () {
      old.el.classList.remove('is-active');
      neu.el.classList.add('is-active');
      neu.body.hidden = true;
      neu.revealed = false;
      skipBtn.hidden = false;
      skipBtn.textContent = 'Read the message now';
      scroller.scrollTop = 0;
      current = id;
      var done = function () { busy = false; startMoment(id, AY.isReduced()); };
      if (AY.isReduced()) { gsap.set(content, { x: 0, autoAlpha: 1 }); done(); }
      else gsap.fromTo(content, { x: 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5, ease: AY.EASE.soft, onComplete: done });
    };

    gsap.to(sheet, { backgroundColor: bgFor(id), duration: AY.isReduced() ? 0.3 : 0.6, ease: 'power2.inOut', overwrite: true });
    if (AY.isReduced()) { swap(); return; }
    gsap.to(content, { x: -40, autoAlpha: 0, duration: 0.3, ease: 'power2.in', onComplete: swap });
  }

  function next() {
    if (!current) return;
    var list = ORDER.filter(function (id) { return id !== 'last' || unlocked; });
    show(list[(list.indexOf(current) + 1) % list.length]);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-moment]');
    if (btn) open(btn.dataset.moment, btn);
  });
  closeBtn.addEventListener('click', close);
  nextBtn.addEventListener('click', next);
  skipBtn.addEventListener('click', function () {
    if (!current) return;
    if (active && active.skip) active.skip();
    skipMessage(moments[current]);
  });
  AY.onResize(function () {
    // a width change while a message is revealing: show it in full
    if (current && moments[current].tl) skipMessage(moments[current]);
  });

  /* ------------------------------------------------------------
     The nine moments
     Each builder returns {destroy, skip?}
     ------------------------------------------------------------ */
  var BUILD = {

    /* HEART: beats at 60 bpm, every tap sends six hearts up */
    heart: function (m, api) {
      m.stage.innerHTML = '<button class="stage-btn" type="button" aria-label="Send hearts"><svg class="stage-icon stage-icon--heart" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + HEART + '"/></svg></button>';
      var btn = $('button', m.stage), svg = $('svg', m.stage);
      var countEl = document.createElement('p');
      countEl.className = 'moment__count';
      countEl.setAttribute('aria-live', 'polite');
      countEl.innerHTML = 'Hearts sent to you: <span>' + heartTotal + '</span>';
      m.hint.insertAdjacentElement('afterend', countEl);

      var beat = api.reduce ? null : gsap.to(svg, { scale: 1.12, duration: 0.5, ease: 'sine.inOut', repeat: -1, yoyo: true, transformOrigin: '50% 50%' });

      function send() {
        heartTotal += 6;
        countEl.querySelector('span').textContent = String(heartTotal);
        var r = svg.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        for (var i = 0; i < 6; i++) {
          AY.hearts.spawn({
            x: cx + gsap.utils.random(-24, 24), y: cy + gsap.utils.random(-6, 26),
            dx: gsap.utils.random(-70, 70), dy: gsap.utils.random(-240, -130),
            scale: gsap.utils.random(0.6, 1.35), rotate: gsap.utils.random(-30, 30), spin: gsap.utils.random(-50, 50),
            duration: 1.6, ease: 'power1.out'
          });
        }
        if (!api.reduce) gsap.fromTo(btn, { scale: 0.88 }, { scale: 1, duration: 0.5, ease: AY.EASE.spring });
      }
      btn.addEventListener('click', send);
      var call = api.instant ? null : gsap.delayedCall(0.6, api.reveal);
      if (api.instant) api.reveal();

      return {
        destroy: function () {
          if (beat) beat.kill();
          if (call) call.kill();
          btn.removeEventListener('click', send);
          countEl.remove();
          gsap.killTweensOf([btn, svg]);
        }
      };
    },

    /* SMILE: the mouth widens with each tap, sparkles pop, eyes squint on the third */
    smile: function (m, api) {
      m.stage.innerHTML = '<button class="stage-btn" type="button" aria-label="Smile"><svg class="stage-icon stage-icon--smile" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.5"/><path class="eye" d="M8.6 9.4Q8.6 9.6 8.6 9.8"/><path class="eye" d="M15.4 9.4Q15.4 9.6 15.4 9.8"/><path class="mouth" d="M8.4 14.2Q12 15.8 15.6 14.2"/></svg></button>';
      var btn = $('button', m.stage), svg = $('svg', m.stage), eyes = $$('.eye', svg), mouth = $('.mouth', svg);
      var MOUTH = ['M8.4 14.2Q12 15.8 15.6 14.2', 'M7.8 13.8Q12 17 16.2 13.8', 'M7.2 13.4Q12 18.4 16.8 13.4', 'M6.8 13Q12 19.6 17.2 13'];
      var EYES = [
        ['M8.6 9.4Q8.6 9.6 8.6 9.8', 'M7.5 10.1Q8.6 8.7 9.7 10.1'],
        ['M15.4 9.4Q15.4 9.6 15.4 9.8', 'M14.3 10.1Q15.4 8.7 16.5 10.1']
      ];
      var taps = 0;

      function sparkles() {
        var r = svg.getBoundingClientRect();
        [[0.29, 0.56], [0.71, 0.56]].forEach(function (c) {
          for (var i = 0; i < 4; i++) {
            var s = document.createElementNS(NS, 'svg');
            s.setAttribute('viewBox', '0 0 24 24');
            s.setAttribute('class', 'spark');
            s.setAttribute('aria-hidden', 'true');
            s.innerHTML = '<path d="' + SPARK + '"/>';
            m.stage.appendChild(s);
            var a = -Math.PI / 2 + (i - 1.5) * 0.6 + gsap.utils.random(-0.15, 0.15), d = gsap.utils.random(34, 58);
            var x = (c[0] - 0.5) * r.width, y = (c[1] - 0.5) * r.height;
            gsap.fromTo(s,
              { x: x, y: y, scale: 0, rotation: 0, opacity: 1 },
              {
                x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, scale: gsap.utils.random(0.6, 1.1),
                rotation: gsap.utils.random(-90, 90), opacity: 0, duration: 0.7, ease: 'power2.out',
                onComplete: function () { s.remove(); }
              });
          }
        });
      }

      function tap() {
        taps++;
        if (api.reduce) {
          mouth.setAttribute('d', MOUTH[3]);
          eyes.forEach(function (e, i) { e.setAttribute('d', EYES[i][1]); });
          return;
        }
        var idx = taps <= 3 ? taps : (taps % 2 ? 3 : 2);
        gsap.to(mouth, { attr: { d: MOUTH[idx] }, duration: 0.45, ease: AY.EASE.spring });
        if (taps >= 3) eyes.forEach(function (e, i) { gsap.to(e, { attr: { d: EYES[i][1] }, duration: 0.4, ease: AY.EASE.soft }); });
        gsap.fromTo(btn, { scale: 0.9 }, { scale: 1, duration: 0.45, ease: AY.EASE.spring });
        sparkles();
      }
      btn.addEventListener('click', tap);
      var call = api.instant ? null : gsap.delayedCall(0.6, api.reveal);
      if (api.instant) api.reveal();

      return {
        destroy: function () {
          if (call) call.kill();
          btn.removeEventListener('click', tap);
          gsap.killTweensOf([btn, mouth].concat(eyes));
          $$('.spark', m.stage).forEach(function (s) { s.remove(); });
        }
      };
    },

    /* BLUSH: hold to warm the cheeks. The message arrives when the hold completes. */
    blush: function (m, api) {
      m.stage.innerHTML = '<span class="blush-glow" aria-hidden="true"></span><button class="stage-btn" type="button" aria-label="Press and hold to warm the cheeks"><svg class="stage-icon stage-icon--blush" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.5"/><path class="face-line" d="M8.2 10.4Q9.2 9.3 10.2 10.4M13.8 10.4Q14.8 9.3 15.8 10.4"/><path class="face-line" d="M10.2 15.6Q12 16.5 13.8 15.6"/><g class="cheeks"><circle class="cheek" cx="7.4" cy="13.6" r="1.9"/><circle class="cheek" cx="16.6" cy="13.6" r="1.9"/></g></svg></button>';
      var btn = $('button', m.stage), glow = $('.blush-glow', m.stage);
      var cheeks = $$('.cheek', m.stage), group = $('.cheeks', m.stage);

      var warm = document.createElement('div');
      warm.className = 'sheet__warm';
      warm.setAttribute('aria-hidden', 'true');
      api.sheet.appendChild(warm);

      var prog = { v: 0 }, holding = false, done = false, tw = null;

      function apply() {
        gsap.set(warm, { yPercent: 100 - prog.v * 100 });
        gsap.set(glow, { opacity: prog.v * 0.9 });
        gsap.set(cheeks, { opacity: 0.45 + prog.v * 0.55, scale: 1 + prog.v * 0.3 });
      }
      apply();

      var pulse = api.reduce ? null : gsap.to(group, { scale: 1.12, duration: 1.2, ease: 'sine.inOut', repeat: -1, yoyo: true, svgOrigin: '12 13.6' });

      function start() {
        if (done || holding) return;
        if (api.reduce) { prog.v = 1; apply(); done = true; api.reveal(); return; }
        holding = true;
        if (tw) tw.kill();
        tw = gsap.to(prog, {
          v: 1, duration: 2 * (1 - prog.v), ease: 'none', onUpdate: apply,
          onComplete: function () { done = true; holding = false; api.reveal(); }
        });
      }
      function stop() {
        if (!holding || done) return;
        holding = false;
        if (tw) tw.kill();
        tw = gsap.to(prog, { v: 0, duration: 0.6, ease: 'power2.out', onUpdate: apply });
      }

      btn.addEventListener('pointerdown', function (e) {
        try { btn.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
        start();
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { btn.addEventListener(t, stop); });
      btn.addEventListener('keydown', function (e) {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        if (!e.repeat) start();
      });
      btn.addEventListener('keyup', function (e) {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        stop();
      });
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });

      if (api.instant) { done = true; prog.v = 1; apply(); api.reveal(); }

      return {
        destroy: function () {
          if (pulse) pulse.kill();
          if (tw) tw.kill();
          warm.remove();
          gsap.killTweensOf([glow, group].concat(cheeks));
        }
      };
    },

    /* ANCHOR: drag it down. Past 70% it drops, ripples settle, the message arrives. */
    anchor: function (m, api) {
      m.stage.innerHTML = '<div class="anchor-stage"><svg class="anchor-stage__rope" viewBox="0 0 200 232" aria-hidden="true" focusable="false"><line x1="100" y1="0" x2="100" y2="14"/></svg><div class="anchor-stage__water" aria-hidden="true"></div><span class="ripple" aria-hidden="true"></span><span class="ripple" aria-hidden="true"></span><span class="ripple" aria-hidden="true"></span><button class="anchor-stage__btn" type="button" aria-label="Drop the anchor"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="5" r="2"/><path d="M12 7v14M9 11h6M5 14a7 7 0 0 0 14 0"/></svg></button></div>';
      var TRACK = 160, LIMIT = TRACK * 0.7;
      var btn = $('button', m.stage), rope = $('line', m.stage), ripples = $$('.ripple', m.stage);
      var dropped = false, drag = null, call = null;

      function sync() { rope.setAttribute('y2', String(14 + gsap.getProperty(btn, 'y'))); }
      function setY(y) { gsap.set(btn, { y: y }); sync(); }

      function drop() {
        if (dropped) return;
        dropped = true;
        if (drag) drag.disable();
        gsap.to(btn, { y: TRACK, duration: api.reduce ? 0 : 0.7, ease: 'bounce.out', onUpdate: sync });
        gsap.to(api.sheet, { backgroundColor: AY.darken(bgFor('anchor'), 0.94), duration: 1.2, ease: 'power2.out', overwrite: true });
        if (!api.reduce) {
          ripples.forEach(function (r, i) {
            gsap.fromTo(r, { scale: 0.4, opacity: 0.9 }, { scale: 3 + i * 0.8, opacity: 0, duration: 1.4, delay: 0.35 + i * 0.28, ease: 'power2.out' });
          });
        }
        call = gsap.delayedCall(api.reduce ? 0 : 1.6, api.reveal);
      }

      if (window.Draggable && !api.reduce) {
        drag = Draggable.create(btn, {
          type: 'y',
          bounds: { minY: 0, maxY: TRACK, minX: 0, maxX: 0 },
          inertia: false,
          onDrag: function () { sync(); if (!dropped && this.y >= LIMIT) drop(); },
          onRelease: function () {
            if (dropped || this.y >= LIMIT) return;
            gsap.to(btn, { y: 0, duration: 0.5, ease: AY.EASE.soft, onUpdate: sync, onComplete: function () { if (drag) drag.update(); } });
          }
        })[0];
      }

      btn.addEventListener('keydown', function (e) {
        if (dropped) return;
        var y = gsap.getProperty(btn, 'y');
        if (e.key === 'ArrowDown') { e.preventDefault(); setY(Math.min(TRACK, y + 16)); if (drag) drag.update(); if (y + 16 >= LIMIT) drop(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setY(Math.max(0, y - 16)); if (drag) drag.update(); }
        else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          gsap.to(btn, { y: LIMIT, duration: 0.5, ease: 'power2.in', onUpdate: sync, onComplete: drop });
        }
      });
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });

      if (api.instant) { dropped = true; setY(TRACK); api.reveal(); }

      return {
        destroy: function () {
          if (drag) drag.kill();
          if (call) call.kill();
          gsap.killTweensOf(btn);
          gsap.killTweensOf(ripples);
        }
      };
    },

    /* MOON: night falls, stars twinkle, a breathing circle guides three rounds */
    moon: function (m, api) {
      m.stage.innerHTML = '<div class="moon-stage"><svg class="stage-icon stage-icon--moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><div class="breath"><span class="breath__ring" aria-hidden="true"></span><span class="breath__fill" aria-hidden="true"></span><span class="breath__word" aria-live="polite">In</span></div></div>';
      var fill = $('.breath__fill', m.stage), word = $('.breath__word', m.stage);

      var sky = document.createElement('div');
      sky.className = 'sheet__stars';
      sky.setAttribute('aria-hidden', 'true');
      var stars = [];
      for (var i = 0; i < 30; i++) {
        var s = document.createElement('i');
        s.className = 'twinkle';
        s.style.left = gsap.utils.random(2, 98) + '%';
        s.style.top = gsap.utils.random(2, 96) + '%';
        var size = gsap.utils.random(2, 4);
        s.style.width = s.style.height = size + 'px';
        sky.appendChild(s);
        stars.push(s);
      }
      api.sheet.appendChild(sky);
      gsap.set(stars, { opacity: 0.2 });
      var twinkles = api.reduce ? [] : stars.map(function (s) {
        return gsap.to(s, { opacity: 1, duration: gsap.utils.random(0.6, 2.2), ease: 'sine.inOut', repeat: -1, yoyo: true, delay: -gsap.utils.random(0, 2) });
      });

      gsap.to(api.sheet, { backgroundColor: NIGHT, duration: api.reduce ? 0.3 : 1.2, ease: 'power2.inOut', overwrite: true });
      api.sheet.classList.add('is-night');

      function say(text) {
        if (api.reduce) { word.textContent = text; return; }
        gsap.to(word, { autoAlpha: 0, duration: 0.25, ease: 'none', onComplete: function () { word.textContent = text; gsap.to(word, { autoAlpha: 1, duration: 0.35, ease: 'none' }); } });
      }

      var tl = null;
      gsap.set(fill, { scale: 0.55 });
      if (!api.reduce && !api.instant) {
        tl = gsap.timeline({ repeat: 2, onComplete: function () { api.reveal(); } });
        tl.call(function () { say('In'); }, null, 0)
          .to(fill, { scale: 1, duration: 4, ease: 'sine.inOut' }, 0)
          .call(function () { say('Hold'); }, null, 4)
          .to(fill, { scale: 1, duration: 4, ease: 'none' }, 4)
          .call(function () { say('Out'); }, null, 8)
          .to(fill, { scale: 0.55, duration: 6, ease: 'sine.inOut' }, 8);
      } else {
        api.reveal();
      }

      return {
        skip: function () { if (tl) tl.pause(); },
        destroy: function () {
          if (tl) tl.kill();
          twinkles.forEach(function (t) { t.kill(); });
          sky.remove();
          gsap.killTweensOf([fill, word]);
        }
      };
    },

    /* LEAF: the stroke draws, the leaf fills, veins follow, then it sways */
    leaf: function (m, api) {
      m.stage.innerHTML = '<svg class="stage-icon stage-icon--leaf" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g class="leaf-sway"><path class="leaf-fill" d="M5 19C5 10 10 5 20 5c0 10-5 14-15 14z"/><path class="leaf-line leaf-outline" d="M5 19C5 10 10 5 20 5c0 10-5 14-15 14z"/><path class="leaf-line leaf-vein leaf-main" d="M5 19C8 15 12 11 17.5 7.5"/><path class="leaf-line leaf-vein" d="M9.5 14.5l-1.1-3.3M12.6 11.4l-.9-3.5M15.6 9l-.5-2.7M9.5 14.5l3.5.5M12.6 11.4l3.7.4M15.6 9l2.9.2"/><path class="leaf-line leaf-stem" d="M5 19c-.9.1-1.8.5-2.4 1.1"/></g></svg>';
      var outline = $('.leaf-outline', m.stage), fillEl = $('.leaf-fill', m.stage);
      var veins = $$('.leaf-vein', m.stage), stem = $('.leaf-stem', m.stage), sway = $('.leaf-sway', m.stage);

      var strokes = [outline, stem].concat(veins).map(function (p) {
        var L = p.getTotalLength();
        gsap.set(p, { strokeDasharray: L, strokeDashoffset: L });
        return { p: p, L: L };
      });

      var tl = null, loop = null, call = null;
      if (api.reduce) {
        strokes.forEach(function (s) { gsap.set(s.p, { strokeDashoffset: 0 }); });
        gsap.set(fillEl, { opacity: 1 });
        api.reveal();
      } else {
        tl = gsap.timeline();
        tl.to(outline, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 0)
          .to(stem, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, 0.9)
          .to(fillEl, { opacity: 1, duration: 0.9, ease: 'power2.out' }, 1.1)
          .to(veins, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.out', stagger: 0.12 }, 1.6)
          .add(function () {
            loop = gsap.to(sway, { rotation: 6, duration: 2.4, ease: 'sine.inOut', repeat: -1, yoyo: true, svgOrigin: '5 19' });
          }, 2.2);
        call = gsap.delayedCall(1.4, api.reveal);
      }

      return {
        destroy: function () {
          if (tl) tl.kill();
          if (loop) loop.kill();
          if (call) call.kill();
        }
      };
    },

    /* CLOUD: swipe or tap it away, the rain stops, the sun rises */
    cloud: function (m, api) {
      var rays = '';
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        rays += '<path d="M' + (12 + Math.cos(a) * 6.6).toFixed(2) + ' ' + (12 + Math.sin(a) * 6.6).toFixed(2) + 'L' + (12 + Math.cos(a) * 9.2).toFixed(2) + ' ' + (12 + Math.sin(a) * 9.2).toFixed(2) + '"/>';
      }
      m.stage.innerHTML = '<div class="cloud-stage"><svg class="cloud-stage__sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g class="rays">' + rays + '</g><circle cx="12" cy="12" r="4.6"/></svg><button class="cloud-stage__btn" type="button" aria-label="Swipe the cloud away"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="cloud-stage__cloud" d="M7 18h10a4 4 0 0 0 .6-7.96A5.5 5.5 0 0 0 7.2 9.2 4.4 4.4 0 0 0 7 18z"/></svg></button><div class="rain" aria-hidden="true">' + '<i></i>'.repeat(7) + '</div></div>';
      var btn = $('button', m.stage), sun = $('.cloud-stage__sun', m.stage), raysEl = $('.rays', m.stage);
      var rain = $('.rain', m.stage), drops = $$('i', rain);
      var gone = false, moved = false, drag = null, call = null;

      gsap.set(sun, { yPercent: 130, opacity: 0 });
      gsap.set(drops, { opacity: 0 });

      var loops = [];
      if (!api.reduce) {
        drops.forEach(function (d, k) {
          d.style.left = (k / 6 * 100) + '%';
          var t = gsap.timeline({ repeat: -1, delay: -k * 0.13 });
          t.fromTo(d, { y: -4, opacity: 0 }, { y: 12, opacity: 1, duration: 0.3, ease: 'none' })
            .to(d, { y: 34, opacity: 0, duration: 0.4, ease: 'none' });
          loops.push(t);
        });
      }

      function go() {
        if (gone) return;
        gone = true;
        if (drag) drag.disable();
        if (api.reduce) {
          gsap.set(btn, { autoAlpha: 0 });
          gsap.set(rain, { opacity: 0 });
          gsap.set(sun, { yPercent: 0, opacity: 1 });
          api.reveal();
          return;
        }
        gsap.to(btn, { x: function () { return window.innerWidth; }, duration: 1.6, ease: 'power2.inOut' });
        gsap.to(rain, { opacity: 0, duration: 0.5, ease: 'power2.out' });
        gsap.to(sun, { yPercent: 0, opacity: 1, duration: 1.4, delay: 0.5, ease: AY.EASE.soft });
        call = gsap.delayedCall(1.9, api.reveal);
      }

      if (window.Draggable && !api.reduce) {
        drag = Draggable.create(btn, {
          type: 'x', inertia: false,
          onPress: function () { moved = false; },
          onDrag: function () { moved = true; },
          onRelease: function () {
            if (gone) return;
            if (this.x > 24) go();
            else gsap.to(btn, { x: 0, duration: 0.4, ease: AY.EASE.soft });
          }
        })[0];
      }
      btn.addEventListener('click', function () {
        if (gone) return;
        if (moved) { moved = false; return; }
        go();
      });
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });

      if (api.instant) { gone = true; gsap.set(btn, { autoAlpha: 0 }); gsap.set(rain, { opacity: 0 }); gsap.set(sun, { yPercent: 0, opacity: 1 }); api.reveal(); }

      return {
        destroy: function () {
          if (drag) drag.kill();
          if (call) call.kill();
          loops.forEach(function (l) { l.kill(); });
          gsap.killTweensOf([btn, sun, rain, raysEl]);
        }
      };
    },

    /* STAR: light seven stars; each draws a line to the one before it */
    star: function (m, api) {
      // six stars trace a heart, the seventh sits at its centre
      var P = [[140, 204], [62, 130], [74, 58], [140, 92], [206, 58], [218, 130], [140, 146]];
      var EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]];
      var lines = EDGES.map(function (e) {
        return '<line x1="' + P[e[0]][0] + '" y1="' + P[e[0]][1] + '" x2="' + P[e[1]][0] + '" y2="' + P[e[1]][1] + '"/>';
      }).join('');
      var buttons = P.map(function (p, i) {
        return '<button class="star-btn' + (i === 6 ? ' is-centre' : '') + '" type="button" style="left:' + (p[0] / 280 * 100) + '%;top:' + (p[1] / 220 * 100) + '%" aria-label="Light star ' + (i + 1) + ' of 7" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + STAR + '"/></svg></button>';
      }).join('');
      m.stage.innerHTML = '<div class="star-stage"><svg class="star-stage__lines" viewBox="0 0 280 220" aria-hidden="true" focusable="false">' + lines + '</svg>' + buttons + '</div>';

      var btns = $$('.star-btn', m.stage), lineEls = $$('line', m.stage);
      var icons = btns.map(function (b) { return $('svg', b); });
      var lit = [], count = 0, drawn = [], call = null;

      lineEls.forEach(function (l) {
        var L = l.getTotalLength();
        l.__len = L;
        gsap.set(l, { strokeDasharray: L, strokeDashoffset: L });
      });

      function light(i, silent) {
        if (lit[i]) return;
        lit[i] = true;
        count++;
        btns[i].classList.add('is-lit');
        btns[i].setAttribute('aria-pressed', 'true');
        if (!silent) {
          gsap.fromTo(icons[i], { scale: 0.4 }, { scale: 1, duration: 0.5, ease: AY.EASE.spring, transformOrigin: '50% 50%' });
          EDGES.forEach(function (e, k) {
            if (drawn[k] || (e[0] !== i && e[1] !== i) || !lit[e[0]] || !lit[e[1]]) return;
            drawn[k] = true;
            gsap.to(lineEls[k], { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' });
          });
        }
        if (count === 7) {
          if (silent) { api.reveal(); return; }
          // the whole constellation brightens
          gsap.to(lineEls, { strokeWidth: 2.6, duration: 0.6, ease: 'power2.out' });
          gsap.to(icons, { scale: 1.35, duration: 0.35, ease: 'power2.out', yoyo: true, repeat: 1, transformOrigin: '50% 50%', stagger: 0.04 });
          call = gsap.delayedCall(0.9, api.reveal);
        }
      }

      btns.forEach(function (b, i) { b.addEventListener('click', function () { light(i, false); }); });
      if (api.instant) for (var i = 0; i < 7; i++) light(i, true);

      return {
        destroy: function () {
          if (call) call.kill();
          gsap.killTweensOf(lineEls);
          gsap.killTweensOf(icons);
        }
      };
    },

    /* SUN: confetti and a bouncing seven */
    sun: function (m, api) {
      m.stage.innerHTML = '<button class="seven-btn" type="button" aria-label="Celebrate again">7</button>';
      var btn = $('button', m.stage);
      var COLORS_SUN = ['#E8506E', '#F9C9D4', '#C9A15B', '#F28C4B'];

      function burst(n) {
        var r = btn.getBoundingClientRect();
        AY.confetti.burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: n, colors: COLORS_SUN, spread: 0.8 });
      }
      function again() {
        burst(40);
        if (!api.reduce) gsap.fromTo(btn, { scale: 0.85 }, { scale: 1, duration: 0.7, ease: AY.EASE.pop });
      }
      btn.addEventListener('click', again);

      var call = null;
      if (api.reduce) {
        api.reveal();
      } else {
        gsap.fromTo(btn, { scale: 0 }, { scale: 1, duration: 1.1, ease: AY.EASE.pop });
        burst(120);
        call = gsap.delayedCall(0.9, api.reveal);
      }

      return {
        destroy: function () {
          if (call) call.kill();
          btn.removeEventListener('click', again);
          gsap.killTweensOf(btn);
        }
      };
    },

    /* PRESS ME LAST */
    last: function (m, api) {
      m.stage.innerHTML = '<span class="stage-icon-wrap"><svg class="stage-icon stage-icon--heart" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + HEART + '"/></svg></span>';
      var svg = $('svg', m.stage);
      var beat = api.reduce ? null : gsap.to(svg, { scale: 1.12, duration: 0.5, ease: 'sine.inOut', repeat: -1, yoyo: true, transformOrigin: '50% 50%' });
      var call = api.instant ? null : gsap.delayedCall(0.6, api.reveal);
      if (api.instant) api.reveal();
      return {
        destroy: function () {
          if (beat) beat.kill();
          if (call) call.kill();
        }
      };
    }
  };

  /* ------------------------------------------------------------
     Grid: entrance and press feedback
     ------------------------------------------------------------ */
  AY.match(function (env) {
    var reduce = env.reduce;
    var btns = $$('.press__btn', grid);

    if (AY.once(grid)) {
      if (reduce) {
        AY.playOnce(grid, 'top 85%', function () {
          return gsap.from(btns, { autoAlpha: 0, duration: 0.4, ease: 'none', stagger: 0.03, paused: true });
        });
      } else {
        AY.playOnce(grid, 'top 80%', function () {
          return gsap.from(btns, {
            scale: 0.6, autoAlpha: 0, duration: 0.6, ease: AY.EASE.spring,
            stagger: { each: 0.07, from: 'center', grid: 'auto' }, paused: true
          });
        });
      }
    }

    btns.forEach(function (btn) {
      env.on(btn, 'pointerdown', function () { gsap.to(btn, { scale: 0.94, duration: 0.12, ease: 'power2.out' }); });
      env.on(btn, 'pointerup', function () { gsap.to(btn, { scale: 1, duration: 0.4, ease: AY.EASE.spring }); });
      env.on(btn, 'pointercancel', function () { gsap.to(btn, { scale: 1, duration: 0.3 }); });

      if (!env.desktop || reduce) return;

      // desktop: lift on hover, and lean toward the pointer (max 10px)
      var xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: AY.EASE.soft });
      var yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: AY.EASE.soft });
      env.on(btn, 'pointerenter', function (e) {
        if (e.pointerType === 'mouse') gsap.to(btn, { scale: 1.06, duration: 0.3, ease: AY.EASE.soft });
      });
      env.on(btn, 'pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = btn.getBoundingClientRect();
        xTo(gsap.utils.clamp(-10, 10, (e.clientX - (r.left + r.width / 2)) * 0.25));
        yTo(gsap.utils.clamp(-10, 10, (e.clientY - (r.top + r.height / 2)) * 0.25));
      });
      env.on(btn, 'pointerleave', function () {
        xTo(0);
        yTo(0);
        gsap.to(btn, { scale: 1, duration: 0.3, ease: AY.EASE.soft });
      });
    });
  });
})();
