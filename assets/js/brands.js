/* ============================================================================
   BRANDS  —  builds the reel from assets/js/brands-data.js
   No dependencies. The reel drifts on its own, one frame at a time, and stays
   completely in your hand: hover it to hold it still, drag it either way with a
   mouse or a finger, step it with the two arrows or the arrow keys, and it
   stops on the frame you leave it on. The frame under the playhead is the one
   in the gate, and it is the biggest one on the strip. Every logo comes back in
   its own colour on hover, focus or tap.
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.BRANDS || [];
  var strip = document.querySelector('[data-brands-strip]');
  if (!strip || !DATA.length) return;

  var hud = document.querySelector('[data-brands-hud]');
  var totalEl = document.querySelector('[data-brands-total]');
  var prevBtn = document.querySelector('[data-brands-prev]');
  var nextBtn = document.querySelector('[data-brands-next]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ARABIC = /[\u0600-\u06FF]/;
  var N = DATA.length;
  var SPEED = 42;            /* px per second the reel drifts on its own */
  var frames = [];           /* the set, then a copy of it, so it can loop */
  var setW = 0;              /* the width of one full set */
  var dragged = false;

  /* ---------- colour helpers --------------------------------------------- */
  function hexToRgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6 || /[^0-9a-f]/i.test(h)) return null;
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgba(hex, a) {
    var c = hexToRgb(hex);
    return c ? 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')' : '';
  }

  /* ---------- one logo ---------------------------------------------------- */
  function makeArt(brand) {
    var art = document.createElement('span');
    art.className = 'brand-art';

    if (brand.logo && brand.tint) {
      var mask = document.createElement('span');
      mask.className = 'brand-art-mask';
      mask.style.setProperty('--logo', 'url("' + new URL(brand.logo, document.baseURI).href + '")');
      if (brand.w) mask.style.setProperty('--w', brand.w + 'px');
      if (brand.h) mask.style.setProperty('--h', brand.h + 'px');
      art.appendChild(mask);
    } else if (brand.logo) {
      var img = document.createElement('img');
      img.src = brand.logo;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      if (brand.h) img.style.setProperty('--h', brand.h + 'px');
      if (brand.maxw) img.style.setProperty('--maxw', brand.maxw + 'px');
      art.appendChild(img);
    } else {
      var word = document.createElement('span');
      word.className = 'brand-word' + (ARABIC.test(brand.name) ? ' is-ar' : '');
      word.textContent = brand.name;
      art.appendChild(word);
    }

    return art;
  }

  /* ---------- one frame --------------------------------------------------- */
  function makeFrame(brand, index, isCopy) {
    var frame = document.createElement('div');
    frame.className = 'brands-frame' + (isCopy ? ' is-copy' : '');
    frame.style.setProperty('--brand', brand.color || '#C08BF0');
    if (brand.color) {
      frame.style.setProperty('--brand-10', rgba(brand.color, .10));
      frame.style.setProperty('--brand-16', rgba(brand.color, .16));
    }
    if (brand.field) {
      frame.style.setProperty('--field', brand.field);
      frame.style.setProperty('--field-bg', rgba(brand.field, .16));
    }
    frame.appendChild(makeArt(brand));

    if (isCopy) {
      frame.setAttribute('aria-hidden', 'true');
      return frame;
    }

    frame.setAttribute('role', 'button');
    frame.setAttribute('tabindex', '0');
    frame.setAttribute('aria-label', brand.name);
    frame.addEventListener('click', function () {
      if (!dragged) centre(index);
    });
    frame.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); centre(index); }
    });
    return frame;
  }

  /* ---------- build the reel --------------------------------------------- */
  var padL = document.createElement('div');
  padL.className = 'brands-pad';
  strip.appendChild(padL);

  for (var k = 0; k < N * 2; k++) {
    var f = makeFrame(DATA[k % N], k, k >= N);
    strip.appendChild(f);
    frames.push(f);
  }

  var padR = document.createElement('div');
  padR.className = 'brands-pad';
  strip.appendChild(padR);

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  if (totalEl) totalEl.textContent = pad2(N);

  /* ---------- where the gate is ------------------------------------------ */
  function centreOf(i) {
    var el = frames[i];
    if (!el) return 0;
    return el.offsetLeft - strip.clientWidth / 2 + el.offsetWidth / 2;
  }

  function measure() {
    setW = frames.length > N ? centreOf(N) - centreOf(0) : 0;
  }

  function current() {
    var c = strip.scrollLeft + strip.clientWidth / 2;
    var best = 0, bd = Infinity;
    for (var i = 0; i < frames.length; i++) {
      var d = Math.abs(frames[i].offsetLeft + frames[i].offsetWidth / 2 - c);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  var lastGate = -1;
  function sync() {
    var i = current();
    if (i !== lastGate) {
      if (frames[lastGate]) frames[lastGate].classList.remove('is-gate');
      frames[i].classList.add('is-gate');
      lastGate = i;
    }
    if (hud) hud.textContent = pad2((i % N) + 1);
    if (prevBtn) prevBtn.disabled = i <= 0 && strip.scrollLeft <= 2;
    if (nextBtn) nextBtn.disabled = false;
  }

  function centre(i) {
    var target = Math.max(0, Math.min(frames.length - 1, i));
    strip.scrollTo({ left: centreOf(target), behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- stepping one frame, and wrapping round ---------------------- */
  function step(delta) {
    var i = current() + delta;
    if (setW > 0 && i > frames.length - 1) {
      strip.scrollLeft -= setW;
      i = current() + delta;
    } else if (setW > 0 && i < 0) {
      strip.scrollLeft += setW;
      i = current() + delta;
    }
    centre(i);
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

  /* ---------- scroll: the gate and the counter follow the hand ------------ */
  var ticking = false;
  strip.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; sync(); });
  }, { passive: true });
  window.addEventListener('resize', function () { measure(); sync(); }, { passive: true });

  /* ---------- keyboard ---------------------------------------------------- */
  strip.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'Home') { e.preventDefault(); centre(0); }
    else if (e.key === 'End') { e.preventDefault(); centre(N - 1); }
  });

  /* ---------- the reel drifts, and yields the moment you touch it --------- */
  var paused = false, resumeTimer = null, inView = false, lastT = 0, fpos = null;
  var down = false, x0 = 0, left0 = 0, moved = 0;

  function hold() {
    paused = true;
    if (resumeTimer) { window.clearTimeout(resumeTimer); resumeTimer = null; }
  }
  function release(delay) {
    if (resumeTimer) window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(function () {
      resumeTimer = null;
      if (!down) paused = false;
    }, delay);
  }

  function tick(t) {
    if (!lastT) lastT = t;
    var dt = Math.min(80, t - lastT);
    lastT = t;
    if (!reduce && inView && !paused && !down && !document.hidden && setW > 0) {
      /* keep the drift on a float of our own: a browser snaps scrollLeft to
         whole pixels, and rounding every frame would speed the reel up */
      if (fpos === null) fpos = strip.scrollLeft;
      fpos += SPEED * dt / 1000;
      if (fpos >= setW) fpos -= setW;
      strip.scrollLeft = fpos;
    } else {
      fpos = strip.scrollLeft;
    }
    window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);

  strip.addEventListener('pointerenter', hold);
  strip.addEventListener('pointerleave', function () { if (!down) release(1400); });
  strip.addEventListener('focusin', hold);
  strip.addEventListener('focusout', function () { release(1400); });
  strip.addEventListener('touchstart', hold, { passive: true });
  strip.addEventListener('touchend', function () { release(2400); }, { passive: true });

  /* ---------- drag with a mouse ------------------------------------------ */
  /* A phone and a trackpad use the browser's own swipe; this is only for a
     pressed mouse, so a drag never fights the native gesture. */
  strip.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    hold();
    down = true;
    moved = 0;
    x0 = e.clientX;
    left0 = strip.scrollLeft;
    strip.classList.add('is-dragging');
    if (strip.setPointerCapture) { try { strip.setPointerCapture(e.pointerId); } catch (err) {} }
  });

  strip.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - x0;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 4) {
      e.preventDefault();
      strip.scrollLeft = left0 - dx;
    }
  });

  function endDrag() {
    if (!down) return;
    down = false;
    strip.classList.remove('is-dragging');
    if (moved > 8) {
      dragged = true;
      window.setTimeout(function () { dragged = false; }, 0);
    }
    if (setW > 0 && strip.scrollLeft >= setW) strip.scrollLeft -= setW;
    release(1800);
  }

  strip.addEventListener('pointerup', endDrag);
  strip.addEventListener('pointercancel', endDrag);
  strip.addEventListener('pointerleave', endDrag);
  strip.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* ---------- reveal, then measure --------------------------------------- */
  function start() {
    measure();
    strip.classList.add('is-in');
    sync();
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        inView = entry.isIntersecting;
        if (inView && !strip.classList.contains('is-in')) start();
      });
    }, { rootMargin: '120px 0px', threshold: 0 });
    io.observe(strip);
  } else {
    inView = true;
    start();
  }

  window.addEventListener('load', function () { measure(); sync(); }, { once: true });
})();
