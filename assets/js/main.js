/* ============================================================
   Youssef El Shereif — portfolio behaviour
   Renders the work grid from assets/projects/projects.js
   ============================================================ */
(function () {
  "use strict";

  var projects = (window.PROJECTS || []).filter(function (p) {
    return p && p.video && !p.hidden;
  });

  var grid = document.getElementById("workGrid");
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     1. Work grid
     --------------------------------------------------------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function makeVideo(project) {
    var video = document.createElement("video");
    video.className = "tile-media";
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "none";
    video.setAttribute("poster", project.poster);
    video.setAttribute("aria-hidden", "true");
    video.dataset.src = project.video;
    return video;
  }

  function makeTags(project) {
    var tags = el("div", "tile-tags");
    (project.tags || []).forEach(function (t) {
      tags.appendChild(el("span", null, t));
    });
    return tags;
  }

  function attachPreview(tile, video) {
    var loaded = false;
    function on() {
      if (!loaded) { video.src = video.dataset.src; loaded = true; }
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }
    function off() {
      if (!loaded) return;
      video.pause();
      try { video.currentTime = 0; } catch (e) {}
    }
    tile.addEventListener("mouseenter", on);
    tile.addEventListener("mouseleave", off);
    tile.addEventListener("focus", on);
    tile.addEventListener("blur", off);
  }

  function buildTile(project, index) {
    var feature = !!project.feature;
    var tile = el("div", "tile" + (feature ? " is-feature" : ""));

    tile.setAttribute("role", "button");
    tile.setAttribute("tabindex", "0");
    tile.setAttribute("aria-label", "Play " + project.title);
    tile.dataset.index = String(index);

    var video = makeVideo(project);
    var play = el("span", "tile-play");
    play.setAttribute("aria-hidden", "true");

    if (feature) {
      /* --- featured project: copy panel + stage --- */
      var side = el("div", "tile-side");
      side.appendChild(
        el("span", project.placeholder ? "tile-badge" : "tile-kicker",
           project.placeholder ? "Placeholder" : "Selected work")
      );
      side.appendChild(el("h3", "tile-title", project.title));
      if (project.blurb) side.appendChild(el("p", "tile-blurb", project.blurb));
      if (project.tags && project.tags.length) side.appendChild(makeTags(project));
      side.appendChild(el("span", "tile-cta mono", "Play"));

      var stage = el("div", "tile-stage");
      var frame = el("div", "tile-frame");
      frame.style.aspectRatio = String(project.format || "16:9").replace(":", " / ");
      frame.appendChild(video);
      stage.appendChild(frame);
      stage.appendChild(play);

      tile.appendChild(side);
      tile.appendChild(stage);
    } else {
      /* --- regular tile --- */
      tile.appendChild(el("div", "tile-bd"));
      tile.appendChild(video);
      tile.appendChild(el("div", "tile-shade"));
      if (project.placeholder) tile.appendChild(el("span", "tile-badge", "Placeholder"));
      tile.appendChild(play);

      var info = el("div", "tile-info");
      info.appendChild(el("h3", "tile-title", project.title));
      if (project.tags && project.tags.length) info.appendChild(makeTags(project));
      tile.appendChild(info);
    }

    attachPreview(tile, video);

    tile.addEventListener("click", function () { openLightbox(index); });
    tile.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(index);
      }
    });

    return tile;
  }

  if (grid) {
    projects.forEach(function (p, i) { grid.appendChild(buildTile(p, i)); });
  }

  /* ---------------------------------------------------------
     2. Lightbox
     --------------------------------------------------------- */
  var lb = document.getElementById("lb");
  var lbVideo = document.getElementById("lbVideo");
  var lbTitle = document.getElementById("lbTitle");
  var lbBlurb = document.getElementById("lbBlurb");
  var lbTags = document.getElementById("lbTags");
  var lbClose = document.getElementById("lbClose");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");
  var current = -1;
  var lastFocus = null;

  function openLightbox(index) {
    if (!lb || !projects.length) return;
    current = (index + projects.length) % projects.length;
    var p = projects[current];

    lbTitle.textContent = p.title;
    lbBlurb.textContent = p.blurb || "";

    lbTags.innerHTML = "";
    var bits = (p.tags || []).slice();
    if (p.client) bits.unshift(p.client);
    if (p.year) bits.push(p.year);
    bits.forEach(function (t) { lbTags.appendChild(el("span", null, t)); });

    lbVideo.src = p.video;
    lbVideo.setAttribute("poster", p.poster);

    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.classList.add("lb-open");
    requestAnimationFrame(function () { lb.classList.add("is-open"); });

    var playing = lbVideo.play();
    if (playing && playing.catch) playing.catch(function () {});
    lbClose.focus();
  }

  function closeLightbox() {
    if (!lb || lb.hidden) return;
    lb.classList.remove("is-open");
    lbVideo.pause();
    lbVideo.removeAttribute("src");
    lbVideo.load();
    document.body.classList.remove("lb-open");
    setTimeout(function () {
      lb.hidden = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }, 300);
  }

  if (lb) {
    lbClose.addEventListener("click", closeLightbox);
    lbPrev.addEventListener("click", function () { openLightbox(current - 1); });
    lbNext.addEventListener("click", function () { openLightbox(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });

    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(current - 1);
      if (e.key === "ArrowRight") openLightbox(current + 1);
    });
  }

  document.querySelectorAll("[data-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openLightbox(parseInt(btn.dataset.open, 10) || 0);
    });
  });

  /* ---------------------------------------------------------
     3. Header state
     --------------------------------------------------------- */
  var head = document.getElementById("siteHead");
  var nav = document.getElementById("nav");
  var menuBtn = document.getElementById("menuBtn");

  function onScroll() {
    if (!head) return;
    head.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------------------------------------------------------
     5. Marquee — duplicate the track so the loop is seamless
     --------------------------------------------------------- */
  var track = document.getElementById("marqueeTrack");
  if (track) track.innerHTML += track.innerHTML;

  /* ---------------------------------------------------------
     6. Hero timecode
     --------------------------------------------------------- */
  var tc = document.getElementById("tc");
  if (tc) {
    var fps = 24;
    var start = Date.now();
    var pad = function (n, l) { return String(n).padStart(l, "0"); };
    setInterval(function () {
      var ms = Date.now() - start;
      var total = Math.floor(ms / 1000);
      var f = Math.floor((ms % 1000) / (1000 / fps));
      tc.textContent =
        pad(Math.floor(total / 3600), 2) + ":" +
        pad(Math.floor((total % 3600) / 60), 2) + ":" +
        pad(total % 60, 2) + ":" + pad(f, 2);
    }, 1000 / fps);
  }
})();


/* ============================================================
   Stats row + experience timeline, read from assets/js/site-data.js
   Anything missing from the data is simply not drawn, so the page
   still reads correctly with one stat or no timeline.
   ============================================================ */
(function () {
  "use strict";

  var data = window.SITE || {};

  var statsEl = document.getElementById("stats");
  if (statsEl && Array.isArray(data.stats)) {
    data.stats.forEach(function (st) {
      if (!st || !st.value) return;
      var cell = document.createElement("div");
      cell.className = "stat";

      var v = document.createElement("span");
      v.className = "stat-value";
      v.appendChild(document.createTextNode(String(st.value)));
      if (st.suffix) {
        var em = document.createElement("em");
        em.textContent = st.suffix;
        v.appendChild(em);
      }
      cell.appendChild(v);

      if (st.label) {
        var l = document.createElement("span");
        l.className = "stat-label";
        l.textContent = st.label;
        cell.appendChild(l);
      }
      statsEl.appendChild(cell);
    });
    if (!statsEl.children.length) statsEl.style.display = "none";
  }

  var tl = document.getElementById("timeline");
  if (tl && Array.isArray(data.experience)) {
    data.experience.forEach(function (job) {
      if (!job || (!job.role && !job.org)) return;

      var li = document.createElement("li");

      var per = document.createElement("span");
      per.className = "tl-period";
      per.innerHTML = job.period || "";
      li.appendChild(per);

      var body = document.createElement("div");
      body.className = "tl-body";

      var role = document.createElement("span");
      role.className = "tl-role";
      role.innerHTML = job.role || "";

      if (job.current) {
        var now = document.createElement("span");
        now.className = "tl-now";
        now.textContent = "Now";
        role.appendChild(now);
      }
      body.appendChild(role);

      if (job.org) {
        var org = document.createElement("span");
        org.className = "tl-org";
        org.innerHTML = job.org;
        body.appendChild(org);
      }

      if (job.note) {
        var note = document.createElement("p");
        note.className = "tl-note";
        note.innerHTML = job.note;
        body.appendChild(note);
      }

      li.appendChild(body);
      tl.appendChild(li);
    });
    if (!tl.children.length) {
      var sec = document.getElementById("experience");
      if (sec) sec.style.display = "none";
    }
  }
})();

/* ============================================================
   Motion — every element reveals as it enters the viewport.
   One system: same distance, same easing, staggered inside each
   group so a section reads as one move rather than random pops.
   ============================================================ */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SEL = [
    ".hero-chips li", ".eyebrow", ".hero-title span", ".hero-sub", ".hero-actions .btn",
    ".portrait", ".portrait-cap", ".stat", ".hero-foot > *",
    ".marquee", ".tools-label", ".tool",
    ".sec-label", ".sec-title", ".sec-note", ".frames-head > *",
    ".work-card", ".work-note", ".work-folder > *",
    ".about-title", ".about-body p", ".facts li",
    ".timeline li", ".service",
    ".contact-title", ".contact-copy", ".contact-card",
    ".site-foot > *"
  ].join(",");

  function countUp(nodes) {
    nodes.forEach(function (v) {
      if (!v || v.dataset.counted || v.children.length) return;
      var raw = v.textContent.trim();
      var m = raw.match(/^([0-9]+(?:\.[0-9]+)?)/);
      if (!m) return;                        /* "AR / EN" is left alone */
      v.dataset.counted = "1";
      var target = parseFloat(m[1]);
      var dec = (m[1].split(".")[1] || "").length;
      var tail = raw.slice(m[1].length);
      var t0 = performance.now(), dur = 1100;
      function step(now) {
        var p = Math.min(1, (now - t0) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        v.textContent = (target * e).toFixed(dec) + tail;
        if (p < 1) requestAnimationFrame(step);
        else v.textContent = target.toFixed(dec) + tail;
      }
      requestAnimationFrame(step);
    });
  }

  function init() {
    var els = [].slice.call(document.querySelectorAll(SEL));
    var seen = new Map();

    els.forEach(function (n) {
      n.setAttribute("data-rv", "");
      var k = n.parentNode;
      var i = seen.get(k) || 0;
      seen.set(k, i + 1);
      n.style.setProperty("--rv-d", Math.min(i, 6) * 55 + "ms");
    });

    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach(function (n) { n.classList.add("is-in"); });
      countUp([].slice.call(document.querySelectorAll(".stat-value")));
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        if (entry.target.classList.contains("stat")) {
          countUp([entry.target.querySelector(".stat-value")]);
        }
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    els.forEach(function (n) { io.observe(n); });

    /* safety net: nothing stays invisible if the observer never fires */
    setTimeout(function () {
      els.forEach(function (n) { n.classList.add("is-in"); });
      countUp([].slice.call(document.querySelectorAll(".stat-value")));
    }, 5000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
