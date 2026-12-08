/* ============================================================================
   Interaction: reveals, scroll-linked work wall, mobile nav, interface ticks.
   No dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- reveal on scroll ------------------------------------------- */
  var revealItems = [].slice.call(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window) || reduce) {
    revealItems.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    revealItems.forEach(function (el) { io.observe(el); });
  }

  /* ---------- scroll-linked work wall ------------------------------------ */
  var rows = [].slice.call(document.querySelectorAll('.wall-row'));

  function setupRow(row) {
    var track = row.querySelector('.wall-track');
    if (!track) return null;
    var gap = parseFloat(getComputedStyle(row).columnGap || getComputedStyle(row).gap) || 14;
    var trackWidth = track.getBoundingClientRect().width + gap;
    if (!trackWidth) return null;
    var need = window.innerWidth + trackWidth * 2;
    var guard = 0;
    while (row.scrollWidth < need && guard < 12) {
      row.appendChild(track.cloneNode(true));
      guard++;
    }
    return trackWidth;
  }

  var rowData = rows.map(function (row) {
    return { el: row, speed: parseFloat(row.dataset.speed || '0.2'), width: setupRow(row) };
  });

  var ticking = false;
  function paint() {
    var y = window.scrollY || window.pageYOffset;
    rowData.forEach(function (d) {
      if (!d.width) return;
      var shift = y * d.speed;
      var offset = ((shift % d.width) + d.width) % d.width;
      d.el.style.transform = 'translate3d(' + (-d.width + offset).toFixed(1) + 'px,0,0)';
    });
    ticking = false;
  }

  if (!reduce) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(paint); }
    }, { passive: true });
    window.addEventListener('resize', function () {
      rowData.forEach(function (d) { d.width = setupRow(d.el) || d.width; });
      paint();
    });
    paint();
  }

  /* ---------- nav -------------------------------------------------------- */
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var links = document.getElementById('navLinks');

  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  window.addEventListener('scroll', function () {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  }, { passive: true });

  /* ---------- interface ticks ------------------------------------------- */
  var sndBtn = document.getElementById('snd');
  var soundOn = true;
  try {
    var saved = localStorage.getItem('yes-sound');
    if (saved === 'off') soundOn = false;
  } catch (err) { /* storage blocked, keep the default */ }

  var ctx = null;
  function audio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tick(freq, dur, gain) {
    if (!soundOn || reduce) return;
    var ac = audio();
    if (!ac) return;
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(g).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  }

  function syncSoundButton() {
    if (!sndBtn) return;
    sndBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    sndBtn.setAttribute('aria-label', soundOn ? 'Turn interface sounds off' : 'Turn interface sounds on');
  }
  syncSoundButton();

  if (sndBtn) {
    sndBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      syncSoundButton();
      try { localStorage.setItem('yes-sound', soundOn ? 'on' : 'off'); } catch (err) {}
      if (soundOn) tick(660, 0.09, 0.05);
    });
  }

  var interactive = [].slice.call(document.querySelectorAll('.pill, .badge, .card, .nav-links a, .cream-link, .contact-links a, .snd'));
  interactive.forEach(function (el) {
    el.addEventListener('pointerenter', function () { tick(880, 0.05, 0.022); });
    el.addEventListener('click', function () { tick(560, 0.1, 0.05); });
  });

  /* ---------- keep sticky cases honest on short viewports ---------------- */
  function fitCases() {
    var cards = [].slice.call(document.querySelectorAll('.case'));
    if (!cards.length) return;
    if (window.innerWidth <= 900) {
      cards.forEach(function (c) { c.style.top = ''; });
      return;
    }
    var tall = cards.reduce(function (m, c) { return Math.max(m, c.offsetHeight); }, 0);
    var top = Math.max(72, Math.round((window.innerHeight - Math.min(tall, window.innerHeight * 0.9)) / 2));
    cards.forEach(function (c) { c.style.top = Math.min(top, 110) + 'px'; });
  }
  fitCases();
  window.addEventListener('resize', fitCases);
})();
