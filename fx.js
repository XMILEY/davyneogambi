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

  /* touch: thumbnails that are well inside the screen get a slow orange hexagon sweep, so the effect shows without a mouse */
  var aio = (!fine && "IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle("fx-auto", e.isIntersecting); });
  }, { threshold: 0.6 }) : null;
  function bindAuto(el) { if (!aio || el.__auto) return; el.__auto = 1; aio.observe(el); }
  if (!fine && "MutationObserver" in window) {
    var mt = 0;
    new MutationObserver(function () { clearTimeout(mt); mt = setTimeout(scan, 200); }).observe(document.body, { childList: true, subtree: true });
  }

  function scan() {
    wrapTiles();
    if (!fine) $$(".card-media, .hero-poster").forEach(bindAuto);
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

  /* ---------- 5. cursor halftone: orange hexagons around the pointer, dense solid centre fading to dots ---------- */
  {
    var cv = document.createElement("canvas");
    cv.className = "fx-mosaic"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    var g = cv.getContext("2d"), S = 4.5 /* hex size */, R = fine ? 35 : 28 /* radius in CSS px; raise for a bigger burst */;
    var COL = "212,175,106", W = 1, H = 1, dpr = 1;
    var overMedia = false;
    var tx = -999, ty = -999, hx = -999, hy = -999, a = 0, want = 0, running = false, first = true;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr);
    }
    size(); window.addEventListener("resize", size);
    function hash(c, r) { var h = (Math.imul(c, 73856093) ^ Math.imul(r, 19349663)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h & 0xffff) / 65535; }
    function hexPath(x, y, rad) {
      g.beginPath();
      for (var k = 0; k < 6; k++) { var an = Math.PI / 180 * (60 * k - 30); var X = x + rad * Math.cos(an), Y = y + rad * Math.sin(an); k ? g.lineTo(X, Y) : g.moveTo(X, Y); }
      g.closePath();
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(hf); } }
    document.addEventListener("pointermove", function (e) {
      overMedia = !!(e.target.closest && e.target.closest(".card-media, .hero-poster"));
      tx = e.clientX; ty = e.clientY; want = (overMedia || document.querySelector("dialog[open]")) ? 0 : 1;
      if (first) { hx = tx; hy = ty; first = false; }
      kick();
    }, { passive: true });
    document.addEventListener("pointerleave", function () { want = 0; });
    /* touch screens: the burst follows your finger (even while scrolling) and fades when you lift it */
    if (!fine) {
      var litT = null;
      var tmove = function (e, snap) {
        var t = e.touches[0]; if (!t) return;
        tx = t.clientX; ty = t.clientY;
        var el = document.elementFromPoint(tx, ty), m = el && el.closest ? el.closest(".card-media, .hero-poster") : null;
        overMedia = !!m; want = (m || document.querySelector("dialog[open]")) ? 0 : 1;
        if (m) {
          var r = m.getBoundingClientRect();
          m.style.setProperty("--tx", (tx - r.left) + "px"); m.style.setProperty("--ty", (ty - r.top) + "px");
          if (litT !== m) { if (litT) litT.classList.remove("fx-lit"); litT = m; m.classList.add("fx-lit"); }
        } else if (litT) { litT.classList.remove("fx-lit"); litT = null; }
        if (snap || first) { hx = tx; hy = ty; first = false; }
        kick();
      };
      document.addEventListener("touchstart", function (e) { tmove(e, true); }, { passive: true });
      document.addEventListener("touchmove", function (e) { tmove(e, false); }, { passive: true });
      var tend = function () { want = 0; first = true; if (litT) { litT.classList.remove("fx-lit"); litT = null; } };
      document.addEventListener("touchend", tend, { passive: true });
      document.addEventListener("touchcancel", tend, { passive: true });
    }
    function hf() {
      hx += (tx - hx) * 0.6; hy += (ty - hy) * 0.6;
      a += (want - a) * 0.25;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      if (a > 0.01) {
        var dx = Math.sqrt(3) * S, dy = 1.5 * S;
        var r0 = Math.floor((hy - R) / dy) - 1, r1 = Math.ceil((hy + R) / dy) + 1;
        var c0 = Math.floor((hx - R) / dx) - 1, c1 = Math.ceil((hx + R) / dx) + 1;
        g.lineWidth = 0.7; g.lineJoin = "round";
        for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
          var x = c * dx + (r & 1 ? dx / 2 : 0), y = r * dy;
          var d = Math.hypot(x - hx, y - hy); if (d >= R) continue;
          var t = 1 - d / R, h = hash(c, r), col = "rgba(" + COL + "," + (a * 0.78).toFixed(3) + ")";
          g.fillStyle = col; g.strokeStyle = col;
          if (t > 0.72) {                       /* dense core: solid hexes with concentric rings */
            hexPath(x, y, S * 0.95); g.fill();
            if (h > 0.5) { g.strokeStyle = "rgba(255,255,255," + (0.45 * a).toFixed(3) + ")"; hexPath(x, y, S * 0.5); g.stroke(); }
          } else if (t > 0.3) {                 /* middle band: mix of solid, outlined and ringed hexes */
            var rad = S * (0.45 + 0.5 * t);
            if (h < 0.28) { hexPath(x, y, rad); g.fill(); }
            else if (h < 0.7) { hexPath(x, y, rad); g.stroke(); }
            else { hexPath(x, y, rad); g.stroke(); hexPath(x, y, rad * 0.45); g.stroke(); }
          } else {                              /* outer edge: halftone dots */
            g.beginPath(); g.arc(x, y, 0.25 + t * 2.1 * (0.6 + h * 0.8), 0, 6.2832); g.fill();
          }
        }
      }
      if (a > 0.01 || want) requestAnimationFrame(hf); else running = false;
    }
  }

  /* ---------- 6. thumbnails: the hex halftone collapses into a spinning PLAY hexagon, and the poster lights up in hexagons under the pointer ---------- */
  if (fine) {
    var pl = document.createElement("div");
    pl.className = "fx-play"; pl.setAttribute("aria-hidden", "true");
    pl.innerHTML = '<div class="pl"><svg class="ring" viewBox="0 0 132 132"><defs><path id="fxc" d="M66,66 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0"/></defs><text><textPath href="#fxc">PLAY \u2022 PLAY \u2022 PLAY \u2022 PLAY \u2022 PLAY \u2022 PLAY \u2022</textPath></text></svg><span class="hexb"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span></div>';
    document.body.appendChild(pl);
    var qx = -200, qy = -200, ux = -200, uy = -200, qOn = false, qRun = false, lit = null;
    function qf() {
      qx += (ux - qx) * 0.28; qy += (uy - qy) * 0.28;
      pl.style.transform = "translate3d(" + qx.toFixed(1) + "px," + qy.toFixed(1) + "px,0)";
      if (qOn || Math.abs(ux - qx) > 0.3 || Math.abs(uy - qy) > 0.3) requestAnimationFrame(qf); else qRun = false;
    }
    document.addEventListener("pointermove", function (e) {
      var m = e.target.closest && e.target.closest(".card-media, .hero-poster");
      var open = !!document.querySelector("dialog[open]");
      ux = e.clientX; uy = e.clientY;
      if (m && !open) {
        var r = m.getBoundingClientRect();
        m.style.setProperty("--tx", (e.clientX - r.left) + "px"); m.style.setProperty("--ty", (e.clientY - r.top) + "px");
        if (lit !== m) { if (lit) lit.classList.remove("fx-lit"); lit = m; m.classList.add("fx-lit"); }
        if (!qOn) { qOn = true; qx = ux; qy = uy; pl.classList.add("on"); }
        if (!qRun) { qRun = true; requestAnimationFrame(qf); }
      } else {
        if (lit) { lit.classList.remove("fx-lit"); lit = null; }
        if (qOn) { qOn = false; pl.classList.remove("on"); }
      }
    }, { passive: true });
    document.addEventListener("pointerleave", function () { if (lit) { lit.classList.remove("fx-lit"); lit = null; } qOn = false; pl.classList.remove("on"); });
  }
})();
