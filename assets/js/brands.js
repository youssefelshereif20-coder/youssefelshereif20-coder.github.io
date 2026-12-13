/* ============================================================================
   BRANDS  —  builds the logo slider from assets/js/brands-data.js
   No dependencies. The rail drifts on its own, eases to a stop under the
   cursor, and every logo comes back in its own colour on hover, focus or tap.
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.BRANDS || [];
  var rail = document.querySelector('[data-brands-rail]');
  if (!rail || !DATA.length) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rows = [].slice.call(rail.querySelectorAll('.brands-row'));

  var ARABIC = /[\u0600-\u06FF]/;
  function isArabic(text) { return ARABIC.test(text || ''); }

  /* ---------- one logo ---------------------------------------------------- */
  function makeItem(brand, index) {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'brand-item';
    el.style.setProperty('--brand', brand.color || '#C08BF0');
    el.style.setProperty('--i', index);
    el.setAttribute('aria-pressed', 'false');
    el.setAttribute('aria-label', brand.name);

    var art = document.createElement('span');
    art.className = 'brand-art';

    if (brand.logo && brand.tint) {
      var mask = document.createElement('span');
      mask.className = 'brand-art-mask';
      mask.style.setProperty('--logo', 'url("' + new URL(brand.logo, document.baseURI).href + '")');
      var mw = brand.logoWidth || brand.w;
      if (mw) mask.style.setProperty('--w', mw + 'px');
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
      word.className = 'brand-word' + (isArabic(brand.name) ? ' is-ar' : '');
      word.textContent = brand.name;
      art.appendChild(word);
    }

    el.appendChild(art);

    el.addEventListener('click', function () {
      var on = el.classList.toggle('is-on');
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    return el;
  }

  /* ---------- fill one row ------------------------------------------------ */
  function fillRow(row, order) {
    var track = row.querySelector('[data-brand-track]');
    if (!track) return null;

    track.innerHTML = '';
    order.forEach(function (brand, i) { track.appendChild(makeItem(brand, i)); });

    var firstSet = [].slice.call(track.children);
    var setWidth = 0;
    firstSet.forEach(function (el) { setWidth += el.getBoundingClientRect().width; });
    if (!setWidth) return null;

    if (!reduce) {
      var need = Math.max(window.innerWidth * 2, setWidth * 2);
      var guard = 0;
      while (track.scrollWidth < need && guard < 10) {
        order.forEach(function (brand, i) { track.appendChild(makeItem(brand, i)); });
        guard++;
      }
    }
    return setWidth;
  }

  if (reduce) {
    /* one wrapped row is all you get when motion is turned off */
    while (rows.length > 1) { rows.pop().remove(); }
  }

  var state = rows.map(function (row, rowIndex) {
    var order = rowIndex === 0 ? DATA : DATA.slice().reverse();
    var width = fillRow(row, order);
    var base = parseFloat(row.getAttribute('data-speed') || '26');
    return {
      row: row,
      track: row.querySelector('[data-brand-track]'),
      base: base,
      speed: base,
      target: base,
      dir: parseFloat(row.getAttribute('data-dir') || '-1'),
      width: width || 0,
      pos: rowIndex === 0 ? 0 : (width || 0) * 0.32
    };
  });

  state.forEach(function (s) {
    if (!s.width || reduce) return;
    s.row.addEventListener('pointerenter', function () { s.target = 0; });
    s.row.addEventListener('pointerleave', function () { s.target = s.base; });
    s.row.addEventListener('focusin', function () { s.target = 0; });
    s.row.addEventListener('focusout', function () { s.target = s.base; });
  });

  /* ---------- the drift --------------------------------------------------- */
  var raf = null;
  var last = 0;
  var running = false;

  function frame(now) {
    var dt = last ? Math.min(64, now - last) / 1000 : 0;
    last = now;

    state.forEach(function (s) {
      if (!s.width) return;
      s.speed += (s.target - s.speed) * Math.min(1, dt * 7);
      s.pos = ((s.pos + s.dir * s.speed * dt) % s.width + s.width) % s.width;
      s.track.style.transform = 'translate3d(' + (-s.pos).toFixed(1) + 'px,0,0)';
    });

    raf = window.requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduce) return;
    running = true;
    last = 0;
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (raf) window.cancelAnimationFrame(raf);
    raf = null;
  }

  /* ---------- reveal, then run ------------------------------------------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          rail.classList.add('is-in');
          start();
        } else {
          stop();
        }
      });
    }, { rootMargin: '120px 0px', threshold: 0.05 });
    io.observe(rail);
  } else {
    rail.classList.add('is-in');
    start();
  }

  /* ---------- rebuild on resize ------------------------------------------ */
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      stop();
      state.forEach(function (s, i) {
        var order = i === 0 ? DATA : DATA.slice().reverse();
        s.width = fillRow(s.row, order) || s.width;
        s.track = s.row.querySelector('[data-brand-track]');
      });
      start();
    }, 240);
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else if (rail.classList.contains('is-in')) start();
  });
})();
