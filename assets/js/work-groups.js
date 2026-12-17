/* Work — packs each group into justified rows, reveals it once on scroll,
   and swaps a frame for the player on click. */
(function () {
  var root = document.getElementById('work');
  if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var groups = [].slice.call(root.querySelectorAll('.wg-group'));
  if (!groups.length) return;

  /* ---------------- layout: justified rows ---------------- */
  function config(W) {
    var narrow = W < 700;
    return narrow
      ? { W: W, gap: 10, gapMax: 24, hTarget: 240, hMin: 130, hMax: 420, maxPer: 2, noMix: true }
      : { W: W, gap: 20, gapMax: 46, hTarget: 300, hMin: 180, hMax: 560, maxPer: 5, noMix: false };
  }

  function endsList(n, maxPer, noMix, ars) {
    var out = [];
    (function walk(start, acc) {
      if (start === n) { out.push(acc.slice()); return; }
      for (var k = 1; k <= maxPer && start + k <= n; k++) {
        if (noMix && k > 1) {
          var mix = false;
          for (var i = start; i < start + k; i++) if (ars[i] > 1) mix = true;
          if (mix) break;
        }
        acc.push(start + k);
        walk(start + k, acc);
        acc.pop();
      }
    })(0, []);
    return out;
  }

  function score(ends, ars, cfg) {
    var s = 0, prev = 0, clamps = 0;
    for (var r = 0; r < ends.length; r++) {
      var end = ends[r], n = end - prev, sum = 0, i;
      for (i = prev; i < end; i++) sum += ars[i];
      var nat = (cfg.W - (n - 1) * cfg.gap) / sum;
      var h = Math.min(cfg.hMax, Math.max(cfg.hMin, nat));
      if (h !== nat) clamps++;
      var rowW = sum * h + (n - 1) * cfg.gap;
      s += Math.abs(h - cfg.hTarget) / cfg.hTarget;
      s += 1.4 * Math.max(0, cfg.W - rowW) / cfg.W;
      prev = end;
    }
    return s + 2.2 * clamps + 0.05 * ends.length;
  }

  function build(group) {
    var wrap = group.querySelector('.wg-rows');
    if (!wrap) return;
    var cards = [].slice.call(wrap.querySelectorAll('.wg-card'));
    if (!cards.length) return;
    var ars = cards.map(function (c) {
      var ar = parseFloat(c.getAttribute('data-ar')) || 1.7778;
      c.style.setProperty('--ar', ar);
      return ar;
    });
    var cfg = config(wrap.clientWidth);
    if (cfg.W < 40) return;

    var best = null;
    var forced = (group.getAttribute('data-rows') || '').split(',')
      .map(function (n) { return parseInt(n, 10); })
      .filter(function (n) { return n > 0; });
    var forcedTotal = forced.reduce(function (a, b) { return a + b; }, 0);
    if (forced.length > 1 && forcedTotal === cards.length && cfg.W >= 700) {
      var acc = 0;
      best = forced.map(function (n) { acc += n; return acc; });
    }
    if (!best) {
      var cands = endsList(cards.length, cfg.maxPer, cfg.noMix, ars);
      var bestScore = Infinity;
      best = cands[0];
      cands.forEach(function (ends) {
        var sc = score(ends, ars, cfg);
        if (sc < bestScore) { bestScore = sc; best = ends; }
      });
    }

    /* a row holding one card takes the height of the group's fuller rows, so
       the group keeps one card height instead of a lone oversized frame */
    var specs = [], prevH = 0, i0;
    best.forEach(function (end) {
      var n = end - prevH, sum = 0, i;
      for (i = prevH; i < end; i++) sum += ars[i];
      specs.push({ start: prevH, end: end, n: n, sum: sum, nat: (cfg.W - (n - 1) * cfg.gap) / sum });
      prevH = end;
    });
    if (specs.length > 1) {
      var dominant = 0;
      specs.forEach(function (sp) { if (sp.n > 1) dominant = Math.max(dominant, Math.min(cfg.hMax, sp.nat)); });
      if (dominant > 0) {
        specs.forEach(function (sp) {
          if (sp.n === 1 && sp.nat > dominant) sp.nat = dominant;
        });
      }
    }

    var rows = specs.map(function (sp) {
      var n = sp.n, sum = sp.sum, i;
      var h = Math.round(Math.min(cfg.hMax, Math.max(cfg.hMin, sp.nat)));
      var rowW = sum * h + (n - 1) * cfg.gap;
      var gap = cfg.gap, centre = false;
      if (rowW < cfg.W - 2) {
        var extra = (cfg.W - rowW) / Math.max(1, n - 1);
        if (n > 1 && gap + extra <= cfg.gapMax) { gap = gap + extra; rowW = cfg.W; }
        else centre = true;
      }
      var row = document.createElement('div');
      row.className = 'wg-row' + (centre ? ' is-center' : '');
      row.style.setProperty('--g', Math.round(gap) + 'px');
      row.style.setProperty('--h', h + 'px');
      row.setAttribute('data-h', h);
      for (i = sp.start; i < sp.end; i++) row.appendChild(cards[i]);
      return row;
    });

    var sig = best.join(',') + '|' + rows.map(function (r) { return r.getAttribute('data-h'); }).join(',');
    if (wrap.getAttribute('data-sig') === sig) return;
    wrap.setAttribute('data-sig', sig);

    var focused = document.activeElement;
    wrap.textContent = '';
    rows.forEach(function (r) { wrap.appendChild(r); });
    if (focused && focused.classList && focused.classList.contains('wg-card')) {
      try { focused.focus({ preventScroll: true }); } catch (e) { focused.focus(); }
    }
  }

  function buildAll() {
    if (window.performance && performance.mark) performance.mark('wg-start');
    groups.forEach(build);
    if (window.performance && performance.measure) {
      try { performance.measure('wg-layout', 'wg-start'); } catch (e) {}
    }
  }

  /* ---------------- reveal ---------------- */
  function initReveal() {
    groups.forEach(function (g) {
      /* the group title slides up out of its own box, so it needs an inner span */
      var title = g.querySelector('.wg-title');
      if (title && !title.querySelector('.wg-in')) {
        var inner = document.createElement('span');
        inner.className = 'wg-in';
        while (title.firstChild) inner.appendChild(title.firstChild);
        title.appendChild(inner);
      }
      [].slice.call(g.querySelectorAll('.wg-card')).forEach(function (c, i) {
        c.style.setProperty('--d', Math.min(i, 6) * 80 + 'ms');
      });
    });
    root.classList.add('wg-anim');
    if (reduce.matches || !('IntersectionObserver' in window)) {
      groups.forEach(function (g) { g.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '-8% 0px -12% 0px', threshold: 0.06 });
    groups.forEach(function (g) { io.observe(g); });
  }

  /* ---------------- play one frame ---------------- */
  function stopOthers(except) {
    [].slice.call(root.querySelectorAll('.wg-card.live')).forEach(function (c) {
      if (c === except) return;
      c.classList.remove('live');
      var f = c.querySelector('iframe');
      if (f) f.parentNode.removeChild(f);
    });
  }

  root.addEventListener('click', function (e) {
    var card = e.target.closest ? e.target.closest('.wg-card') : null;
    if (!card || card.classList.contains('live')) return;
    stopOthers(card);
    card.classList.add('live');
    var ifr = document.createElement('iframe');
    ifr.src = 'https://www.youtube-nocookie.com/embed/' + card.getAttribute('data-yt') +
              '?rel=0&playsinline=1&autoplay=1';
    ifr.title = card.getAttribute('data-label') || 'Work video';
    ifr.loading = 'lazy';
    ifr.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    ifr.referrerPolicy = 'strict-origin-when-cross-origin';
    ifr.allowFullscreen = true;
    card.appendChild(ifr);
  });

  root.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var live = root.querySelector('.wg-card.live');
    if (!live) return;
    stopOthers(null);
    live.focus();
  });

  /* ---------------- resize ---------------- */
  var lastW = 0, t = null;
  function onResize() {
    clearTimeout(t);
    t = setTimeout(function () {
      var w = root.clientWidth;
      if (w === lastW) return;
      lastW = w;
      buildAll();
    }, 120);
  }

  buildAll();
  lastW = root.clientWidth;
  initReveal();
  window.addEventListener('resize', onResize, { passive: true });
  if (reduce.addEventListener) reduce.addEventListener('change', function () {
    if (reduce.matches) groups.forEach(function (g) { g.classList.add('in'); });
  });
})();
