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
  var SEL = ".rail-head, .section-head, .about-opener, .about-sign, .portrait, .chapter, .process li, .service, .cr-card, .cr-sec h2, .cr-hero h1, .contact-side, #form, .brands-head, .partner";
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }) : null;

  function scan() {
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
    band.appendChild(makeBand(["Films", "Live production", "Reels", "Stills"], false));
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

  /* ---------- 3. service tiles: tilt, flip, gradient that follows the mouse ---------- */
  if (fine) {
    var flipping = new WeakMap();
    function flip(el, hot) {
      if (!!el.__hot === hot) return; el.__hot = hot;
      clearTimeout(flipping.get(el));
      el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip");
      flipping.set(el, setTimeout(function () { el.classList.toggle("hot", hot); }, 260));
      setTimeout(function () { el.classList.remove("flip"); }, 640);
    }
    document.addEventListener("pointerover", function (e) {
      var el = e.target.closest && e.target.closest(".service");
      if (el && !el.contains(e.relatedTarget)) flip(el, true);
    });
    document.addEventListener("pointerout", function (e) {
      var el = e.target.closest && e.target.closest(".service");
      if (el && !el.contains(e.relatedTarget)) { flip(el, false); el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); }
    });
    document.addEventListener("pointermove", function (e) {
      var el = e.target.closest && e.target.closest(".service, .process li, .chapter, .cr-card");
      if (!el) return;
      var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", px * 100 + "%");
      el.style.setProperty("--my", py * 100 + "%");
      if (el.classList.contains("service")) {
        el.style.setProperty("--ang", Math.round(100 + px * 120) + "");
        if (!el.classList.contains("flip")) {
          el.style.setProperty("--ry", ((px - 0.5) * 16).toFixed(2) + "deg");
          el.style.setProperty("--rx", ((0.5 - py) * 12).toFixed(2) + "deg");
        }
      }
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

  /* ---------- 5. trailing cursor ring ---------- */
  if (fine) {
    var ring = document.createElement("div");
    ring.className = "fx-ring"; ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = "<span></span>";
    document.body.appendChild(ring);
    var label = ring.firstChild, mx = -100, my = -100, rx = -100, ry = -100, shown = false;
    document.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; rx = mx; ry = my; ring.classList.add("show"); }
      var t = e.target.closest ? e.target.closest(".card, .hero-poster, a, button, .service, .chip, input, textarea, select, .portrait") : null;
      var play = t && t.matches(".card, .hero-poster");
      ring.classList.toggle("big", !!t);
      ring.classList.toggle("play", !!play);
      label.textContent = play ? "Play" : "";
      ring.classList.toggle("hide", !!document.querySelector("dialog[open]"));
    }, { passive: true });
    document.addEventListener("pointerleave", function () { shown = false; ring.classList.remove("show"); });
    (function rf() {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      requestAnimationFrame(rf);
    })();
  }
})();
