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

  /* ---------- 5. oil trail: a glossy, iridescent slick that follows the pointer and slowly spreads ---------- */
  (function () {
    var cv = document.createElement("canvas");
    cv.className = "fx-oil"; cv.setAttribute("aria-hidden", "true");
    var gl = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    document.body.appendChild(cv);
    var VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
    var NOISE = "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}";
    var SIM = "precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec2 res,a,b;uniform float t,on,rad;" + NOISE +
      "void main(){vec2 px=v*res;float e=1.;vec2 q=px/38.+vec2(0.,t*.25);" +
      "vec2 flow=vec2(n(q+vec2(0,e))-n(q-vec2(0,e)),-(n(q+vec2(e,0))-n(q-vec2(e,0))));" +
      "vec2 uv=v-flow*1.6/res;float d=texture2D(s,uv).r*.4;" +
      "d+=(texture2D(s,uv+vec2(1.,0.)/res).r+texture2D(s,uv-vec2(1.,0.)/res).r+texture2D(s,uv+vec2(0.,1.)/res).r+texture2D(s,uv-vec2(0.,1.)/res).r)*.15;" +
      "d=max(d*.975-.006,0.);vec2 pa=px-a,ba=b-a;float k=clamp(dot(pa,ba)/max(dot(ba,ba),.001),0.,1.);" +
      "float w=rad*(.75+.6*n(px/14.+t));d=max(d,on*smoothstep(w,w*.2,length(pa-ba*k)));gl_FragColor=vec4(d,0.,0.,1.);}";
    var SHOW = "precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec2 res;uniform float t;" + NOISE +
      "void main(){vec2 o=1.5/res;float d=texture2D(s,v).r;if(d<.02){gl_FragColor=vec4(0.);return;}" +
      "float dx=texture2D(s,v+vec2(o.x,0.)).r-texture2D(s,v-vec2(o.x,0.)).r,dy=texture2D(s,v+vec2(0.,o.y)).r-texture2D(s,v-vec2(0.,o.y)).r;" +
      "vec3 nr=normalize(vec3(-dx*2.2,-dy*2.2,.55));float film=d*5.+n(v*res/22.+t*.3)*2.4+nr.x*2.;" +
      "vec3 sheen=.5+.5*cos(6.2831*(film*.33+vec3(0.,.33,.67)));" +
      "vec3 col=mix(vec3(.035,.025,.02),mix(sheen,vec3(.83,.69,.42),.5),.25+.55*(1.-nr.z));" +
      "float spec=pow(max(dot(nr,normalize(vec3(-.45,.6,.65))),0.),28.);col+=spec*vec3(1.,.93,.74)*.9;" +
      "float al=smoothstep(.03,.22,d)*.82;gl_FragColor=vec4(col*al,al);}";
    function prog(fs) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(p, s); });
      gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
      var u = {}; ["s", "res", "a", "b", "t", "on", "rad"].forEach(function (k) { u[k] = gl.getUniformLocation(p, k); });
      return { p: p, u: u };
    }
    var sim = prog(SIM), show = prog(SHOW);
    if (!gl.getProgramParameter(sim.p, gl.LINK_STATUS) || !gl.getProgramParameter(show.p, gl.LINK_STATUS)) { cv.remove(); return; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var W = 1, H = 1, buf = [], k = 0.5;
    function target() {
      var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (f) { gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR); });
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (f) { gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE); });
      var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
      return { tx: tx, fb: fb };
    }
    function size() {
      W = Math.max(1, Math.round(innerWidth * k)); H = Math.max(1, Math.round(innerHeight * k)); cv.width = W; cv.height = H;
      buf = [target(), target()];
    }
    size(); addEventListener("resize", size);
    var x = 0, y = 0, lx = 0, ly = 0, moved = -1e9, fresh = true, running = false;
    function draw(t) {
      var on = t - moved < 60 ? 1 : 0;
      gl.viewport(0, 0, W, H);
      gl.useProgram(sim.p); gl.bindFramebuffer(gl.FRAMEBUFFER, buf[1].fb); gl.bindTexture(gl.TEXTURE_2D, buf[0].tx);
      gl.uniform2f(sim.u.res, W, H); gl.uniform2f(sim.u.a, lx * k, H - ly * k); gl.uniform2f(sim.u.b, x * k, H - y * k);
      gl.uniform1f(sim.u.t, t / 1000); gl.uniform1f(sim.u.on, on); gl.uniform1f(sim.u.rad, fine ? 9 : 7);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(show.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, buf[1].tx);
      gl.uniform2f(show.u.res, W, H); gl.uniform1f(show.u.t, t / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      buf.reverse(); lx = x; ly = y;
      if (t - moved < 4000) requestAnimationFrame(draw); else running = false;
    }
    function move(px, py) {
      x = px; y = py; if (fresh) { lx = x; ly = y; fresh = false; }
      moved = performance.now(); if (!running) { running = true; requestAnimationFrame(draw); }
    }
    addEventListener("pointermove", function (e) { move(e.clientX, e.clientY); }, { passive: true });
    addEventListener("touchstart", function (e) { fresh = true; move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    addEventListener("touchmove", function (e) { move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  })();

  /* ---------- 6. thumbnails: a spinning PLAY badge, and the poster glows under the pointer ---------- */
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
