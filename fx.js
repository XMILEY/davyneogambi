/* Motion layer: tile flip + gradient hover, scroll reveals, marquee bands,
   portrait spotlight, trailing cursor. Pure enhancement: the site works without it. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduce) return;
  root.classList.add("fx-on");

  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------- 1. scroll reveal with stagger ---------- */
  var SEL = ".rail-head, .section-head, .about-opener, .about-sign, .portrait, .chapter, .process li, .svc-wrap, .cr-card, .cr-sec h2, .cr-hero h1, .contact-side, #form, .brands-head, .partner";
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }) : null;

  function wrapTiles() {
    $$(".service").forEach(function (t) {
      if (t.parentNode.classList.contains("svc-wrap")) return;
      var w = document.createElement("div"); w.className = "svc-wrap";
      t.parentNode.insertBefore(w, t); w.appendChild(t); bindTile(w, t);
    });
  }

  function scan() {
    wrapTiles();
    $$(SEL).forEach(function (el) {
      if (el.__fx) return; el.__fx = 1;
      if (!io) { el.classList.add("in"); return; }
      var sibs = el.parentNode ? Array.prototype.filter.call(el.parentNode.children, function (c) { return c.matches(SEL); }) : [el];
      el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6) * 90 + "ms");
      el.classList.add("fx-reveal");
      io.observe(el);
    });
  }
  scan();
  window.addEventListener("hashchange", function () { setTimeout(scan, 250); });
  setTimeout(scan, 600);

  /* ---------- 2. giant scroll-driven bands between sections ---------- */
  function makeBand(words, rev) {
    var row = document.createElement("div");
    row.className = "band-row" + (rev ? " rev" : "");
    var unit = words.map(function (w, i) { return '<span class="' + (i % 2 ? "fill" : "line") + '">' + w + '</span><i aria-hidden="true">✦</i>'; }).join("");
    row.innerHTML = '<div class="band-track">' + unit + unit + unit + unit + "</div>";
    return row;
  }
  var bands = [];
  var about = document.getElementById("about");
  if (about && about.parentNode) {
    var band = document.createElement("section");
    band.className = "band"; band.setAttribute("aria-hidden", "true");
    band.appendChild(makeBand(["Films", "Gallery", "Live production", "Reels"], false));
    band.appendChild(makeBand(["Shot", "Directed", "Edited", "Delivered"], true));
    about.parentNode.insertBefore(band, about);
    bands = $$(".band-row", band);
  }
  var lastY = window.scrollY, vel = 0, base = 0;
  function bandFrame() {
    var y = window.scrollY; vel += (y - lastY - vel) * 0.12; lastY = y;
    base += 0.35;
    bands.forEach(function (r, i) {
      var t = r.firstChild, w = t.scrollWidth / 4; if (!w) return;
      var dir = r.classList.contains("rev") ? 1 : -1;
      var x = (base + y * 0.45 + vel * 2) % w;
      t.style.transform = "translate3d(" + (dir < 0 ? -x : x - w) + "px,0,0) skewX(" + Math.max(-8, Math.min(8, -vel * 0.25)) + "deg)";
    });
    requestAnimationFrame(bandFrame);
  }
  if (bands.length) requestAnimationFrame(bandFrame);

  /* ---------- 3. service tiles: tilt, flip, gradient that follows the mouse ----------
     Hover is tracked on a static wrapper, so the tile turning edge-on can never
     make the browser think the mouse left (that caused the flicker loop). */
  function bindTile(w, t) {
    if (!fine) return;
    var hover = false, hot = false, busy = false;
    function settle() { if (hover !== hot) flip(); }
    function flip() {
      busy = true; var target = hover;
      t.classList.remove("flip"); void t.offsetWidth; t.classList.add("flip");
      setTimeout(function () { hot = target; t.classList.toggle("hot", hot); }, 270);
      setTimeout(function () { t.classList.remove("flip"); busy = false; settle(); }, 560);
    }
    w.addEventListener("pointerenter", function () { hover = true; if (!busy) settle(); });
    w.addEventListener("pointerleave", function () {
      hover = false; t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg");
      if (!busy) settle();
    });
    w.addEventListener("pointermove", function (e) {
      var r = w.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.style.setProperty("--mx", px * 100 + "%");
      t.style.setProperty("--my", py * 100 + "%");
      t.style.setProperty("--ang", Math.round(100 + px * 120) + "");
      if (!busy) {
        t.style.setProperty("--ry", ((px - 0.5) * 10).toFixed(2) + "deg");
        t.style.setProperty("--rx", ((0.5 - py) * 8).toFixed(2) + "deg");
      }
    }, { passive: true });
  }
  if (fine) {
    document.addEventListener("pointermove", function (e) {
      var el = e.target.closest && e.target.closest(".process li, .chapter, .cr-card");
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) / r.width * 100 + "%");
      el.style.setProperty("--my", (e.clientY - r.top) / r.height * 100 + "%");
    }, { passive: true });
  }

  /* ---------- 4. portrait: cursor spotlight reveals an amber duotone ---------- */
  var port = document.getElementById("portrait");
  function buildPortrait() {
    if (!port || port.querySelector(".rv")) return;
    var img = port.querySelector("img"); if (!img) return;
    var rv = document.createElement("div"); rv.className = "rv"; rv.setAttribute("aria-hidden", "true");
    rv.innerHTML = '<div class="g" style="background-image:url(\'' + img.getAttribute("src") + '\')"></div><div class="t"></div>';
    port.insertBefore(rv, port.querySelector("figcaption"));
  }
  buildPortrait();
  if (port && fine) {
    var tx = 50, ty = 50, cx = 50, cy = 50, on = false, raf = 0;
    function pf() {
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      port.style.setProperty("--px", cx + "%"); port.style.setProperty("--py", cy + "%");
      raf = on || Math.abs(tx - cx) > 0.1 ? requestAnimationFrame(pf) : 0;
    }
    port.addEventListener("pointermove", function (e) {
      var r = port.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100;
      if (!raf) raf = requestAnimationFrame(pf);
    });
    port.addEventListener("pointerenter", function () { on = true; port.classList.add("lit"); });
    port.addEventListener("pointerleave", function () { on = false; port.classList.remove("lit"); });
  }

  /* ---------- 5. cursor mosaic: orange tiles light up in a ~1cm radius around the pointer and fade out ---------- */
  if (fine) {
    var cv = document.createElement("canvas");
    cv.className = "fx-mosaic"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    var g = cv.getContext("2d"), TILE = 12, GAP = 2, R = 38 /* ~1cm in CSS px */;
    var cols = 0, rows = 0, heat = null, dpr = 1, px = -999, py = -999, live = false, running = false;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.ceil(window.innerWidth * dpr); cv.height = Math.ceil(window.innerHeight * dpr);
      cols = Math.ceil(window.innerWidth / TILE); rows = Math.ceil(window.innerHeight / TILE);
      heat = new Float32Array(cols * rows);
    }
    size(); window.addEventListener("resize", size);
    function kick() { if (!running) { running = true; requestAnimationFrame(mf); } }
    document.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; live = true; kick(); }, { passive: true });
    document.addEventListener("pointerleave", function () { live = false; });
    function mf() {
      var c0 = Math.max(0, Math.floor((px - R) / TILE)), c1 = Math.min(cols - 1, Math.floor((px + R) / TILE));
      var r0 = Math.max(0, Math.floor((py - R) / TILE)), r1 = Math.min(rows - 1, Math.floor((py + R) / TILE));
      if (live) for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
        var dx = c * TILE + TILE / 2 - px, dy = r * TILE + TILE / 2 - py, d = Math.sqrt(dx * dx + dy * dy);
        if (d < R) { var v = 1 - d / R; v = 0.35 + 0.65 * v; var k = r * cols + c; if (v > heat[k]) heat[k] = v; }
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, window.innerWidth, window.innerHeight);
      var any = false;
      for (var rr = 0; rr < rows; rr++) for (var cc = 0; cc < cols; cc++) {
        var i2 = rr * cols + cc, h = heat[i2];
        if (h < 0.02) { heat[i2] = 0; continue; }
        any = true;
        g.fillStyle = "rgba(255," + Math.round(205 - 90 * h) + ",0," + (0.92 * h).toFixed(3) + ")";
        g.fillRect(cc * TILE, rr * TILE, TILE - GAP, TILE - GAP);
        heat[i2] = h * 0.9;
      }
      if (any || live) requestAnimationFrame(mf); else running = false;
    }
  }
})();
