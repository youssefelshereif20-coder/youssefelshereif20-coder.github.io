/* ============================================================================
   BRANDS  —  builds the reel from assets/js/brands-data.js
   No dependencies. The reel never moves on its own: you scrub it with the
   mouse or a finger, step it with the two arrows, or press the arrow keys. The
   frame under the playhead is the one in the gate, and the counter under the
   reel says which frame that is. Every logo comes back in its own colour on
   hover, focus or tap.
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
  var frames = [];
  var dragged = false;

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

  /* ---------- build the reel --------------------------------------------- */
  var padL = document.createElement('div');
  padL.className = 'brands-pad';
  strip.appendChild(padL);

  DATA.forEach(function (brand, i) {
    var frame = document.createElement('div');
    frame.className = 'brands-frame';
    frame.style.setProperty('--brand', brand.color || '#C08BF0');
    frame.setAttribute('role', 'button');
    frame.setAttribute('tabindex', '0');
    frame.setAttribute('aria-label', brand.name);
    frame.appendChild(makeArt(brand));
    frame.addEventListener('click', function () {
      if (!dragged) centre(i);
    });
    frame.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); centre(i); }
    });
    strip.appendChild(frame);
    frames.push(frame);
  });

  var padR = document.createElement('div');
  padR.className = 'brands-pad';
  strip.appendChild(padR);

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  if (totalEl) totalEl.textContent = pad2(frames.length);

  /* ---------- where the gate is ------------------------------------------ */
  function centreOf(i) {
    var f = frames[i];
    return f.offsetLeft - strip.clientWidth / 2 + f.offsetWidth / 2;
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

  function sync() {
    var i = current();
    for (var k = 0; k < frames.length; k++) {
      frames[k].classList.toggle('is-gate', k === i);
    }
    if (hud) hud.textContent = pad2(i + 1);
    if (prevBtn) prevBtn.disabled = i <= 0;
    if (nextBtn) nextBtn.disabled = i >= frames.length - 1;
  }

  function centre(i) {
    var target = Math.max(0, Math.min(frames.length - 1, i));
    strip.scrollTo({ left: centreOf(target), behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- the arrows -------------------------------------------------- */
  if (prevBtn) prevBtn.addEventListener('click', function () { centre(current() - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { centre(current() + 1); });

  /* ---------- scroll: the counter follows the gate ------------------------ */
  var ticking = false;
  strip.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; sync(); });
  }, { passive: true });
  window.addEventListener('resize', sync, { passive: true });

  /* ---------- keyboard ---------------------------------------------------- */
  strip.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); centre(current() + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); centre(current() - 1); }
    else if (e.key === 'Home') { e.preventDefault(); centre(0); }
    else if (e.key === 'End') { e.preventDefault(); centre(frames.length - 1); }
  });

  /* ---------- drag with a mouse ------------------------------------------ */
  /* A phone and a trackpad use the browser's own swipe; this is only for a
     pressed mouse, so a drag never fights the native gesture. */
  var down = false, x0 = 0, left0 = 0, moved = 0;

  strip.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.button !== 0) return;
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
  }

  strip.addEventListener('pointerup', endDrag);
  strip.addEventListener('pointercancel', endDrag);
  strip.addEventListener('pointerleave', endDrag);
  strip.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* ---------- reveal, then measure --------------------------------------- */
  function start() {
    strip.classList.add('is-in');
    sync();
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) { start(); io.disconnect(); } });
    }, { rootMargin: '120px 0px', threshold: 0.05 });
    io.observe(strip);
  } else {
    start();
  }

  window.addEventListener('load', sync, { once: true });
})();
