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

/* ---- hero portrait: follows the cursor (magnetic tilt + light) ------------- */
(function(){
  var wrap = document.getElementById('heroPortrait');
  if (!wrap) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var THRESH = 120, DIV = 26, TILT = 4;
  var tx = 0, ty = 0, rx = 0, ry = 0, live = false;
  function render(){
    wrap.style.transform =
      'perspective(1000px) translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0) ' +
      'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) ' +
      'scale(' + (live ? 1.02 : 1) + ')';
  }
  function onMove(e){
    if (e.pointerType === 'touch') return;
    var r = wrap.getBoundingClientRect();
    if (!r.width) return;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var dx = e.clientX - cx, dy = e.clientY - cy;
    var near = Math.abs(dx) < r.width / 2 + THRESH && Math.abs(dy) < r.height / 2 + THRESH;
    if (near) {
      live = true;
      wrap.classList.add('is-live');
      wrap.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      wrap.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      tx = Math.max(-22, Math.min(22, dx / DIV));
      ty = Math.max(-22, Math.min(22, dy / DIV));
      rx = Math.max(-TILT, Math.min(TILT, -dy / 55));
      ry = Math.max(-TILT, Math.min(TILT, dx / 55));
    } else {
      live = false;
      wrap.classList.remove('is-live');
      tx = ty = rx = ry = 0;
    }
    render();
  }
  function reset(){
    live = false;
    wrap.classList.remove('is-live');
    tx = ty = rx = ry = 0;
    render();
  }
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('blur', reset);
  document.addEventListener('mouseleave', reset);
  render();
})();

/* ---- portrait: reacts when poked (click / tap / Enter) -------------------- */
(function(){
  var wrap = document.getElementById('heroPortrait');
  if (!wrap) return;
  var react = wrap.querySelector('.portrait-react');
  var img = wrap.querySelector('.portrait');
  if (!react || !img) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ac = null, timer = null;

  function soundAllowed(){
    try { return localStorage.getItem('yes-sound') !== 'off'; } catch (e) { return true; }
  }
  function blip(ny){
    if (reduced || !soundAllowed()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = ac || new AC();
      if (ac.state === 'suspended') ac.resume();
      var f = ny < 0.34 ? 760 : ny < 0.5 ? 620 : ny < 0.66 ? 500 : 400;
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.12);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.06, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + 0.18);
    } catch (e) {}
  }
  function sparks(lx, ly, w, h){
    if (reduced) return;
    var ring = document.createElement('span');
    ring.className = 'poke-ring';
    ring.style.left = lx + 'px';
    ring.style.top = ly + 'px';
    wrap.appendChild(ring);
    setTimeout(function(){ ring.remove(); }, 660);
    for (var i = 0; i < 9; i++) {
      var s = document.createElement('span');
      s.className = 'poke-spark';
      var a = (Math.PI * 2 * i) / 9 + Math.random() * 0.5;
      var d = 26 + Math.random() * 34;
      s.style.left = lx + 'px';
      s.style.top = ly + 'px';
      s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(1) + 'px');
      s.style.setProperty('--dy', (Math.sin(a) * d - 8).toFixed(1) + 'px');
      s.style.animationDelay = (Math.random() * 0.05).toFixed(2) + 's';
      wrap.appendChild(s);
      (function(el){ setTimeout(function(){ el.remove(); }, 780); })(s);
    }
  }
  function poke(cx, cy){
    var r = img.getBoundingClientRect();
    if (!r.width) return;
    var nx = Math.min(1, Math.max(0, (cx - r.left) / r.width));
    var ny = Math.min(1, Math.max(0, (cy - r.top) / r.height));
    wrap.style.setProperty('--pox', (nx * 100).toFixed(1) + '%');
    wrap.style.setProperty('--poy', (ny * 100).toFixed(1) + '%');
    var wr0 = wrap.getBoundingClientRect();
    wrap.style.setProperty('--mx', (((cx - wr0.left) / wr0.width) * 100).toFixed(1) + '%');
    wrap.style.setProperty('--my', (((cy - wr0.top) / wr0.height) * 100).toFixed(1) + '%');
    if (reduced) {
      wrap.classList.add('is-poked-quiet');
      clearTimeout(timer);
      timer = setTimeout(function(){ wrap.classList.remove('is-poked-quiet'); }, 620);
      return;
    }
    wrap.classList.remove('is-poked');
    void react.offsetWidth;
    wrap.classList.add('is-poked');
    var wr = wrap.getBoundingClientRect();
    sparks(cx - wr.left, cy - wr.top, r.width, r.height);
    blip(ny);
    clearTimeout(timer);
    timer = setTimeout(function(){ wrap.classList.remove('is-poked'); }, 600);
  }
  react.addEventListener('pointerdown', function(e){
    if (e.button && e.button !== 0) return;
    poke(e.clientX, e.clientY);
  });
  react.addEventListener('keydown', function(e){
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    e.preventDefault();
    var r = img.getBoundingClientRect();
    poke(r.left + r.width * 0.5, r.top + r.height * 0.3);
  });
})();
