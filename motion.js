/* Moving type, the ribbon and the bending gallery panel. All of it follows the scroll. */
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var root = document.documentElement;
  root.classList.add("mv-on");
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var ease = function (v) { return v * v * (3 - 2 * v); };

  var lines = $$(".mv-head span"), heads = [];
  var show = document.getElementById("lxWork"), ribbon = document.querySelector(".mv-ribbon path");
  var mo = document.getElementById("mo"), stage = mo && mo.querySelector(".mo-stage"), panel = mo && mo.querySelector(".mo-panel");
  var shots = $$(".mo-shots img"), wordA = document.querySelector(".mo-a"), wordB = document.querySelector(".mo-b"), cta = document.querySelector(".mo-cta");
  var len = 0;
  if (ribbon) { len = ribbon.getTotalLength(); ribbon.style.strokeDasharray = len + " " + len; ribbon.style.strokeDashoffset = len; }

  /* section headings glide in from alternate sides */
  function findHeads() { heads = $$(".section-head h2, .rail-head h2, .contact-side h2, .brands-head h2"); }

  /* a curved, slightly twisted outline; flat again when c is 0 */
  function bend(c, twist) {
    var top = [], bottom = [], i, x, wave;
    for (i = 0; i <= 14; i++) {
      x = i / 14; wave = Math.sin(x * Math.PI);
      top.push((x * 100).toFixed(1) + "% " + (c * 13 * wave + twist * 12 * (1 - x)).toFixed(2) + "%");
      bottom.unshift((x * 100).toFixed(1) + "% " + (100 - c * 5 * (1 - wave) - twist * 10 * x).toFixed(2) + "%");
    }
    return "polygon(" + top.concat(bottom).join(",") + ")";
  }

  var cards = [];
  function findCards() { cards = $$(".card-media, .lx-work span, .cr-spec-item img"); cards.forEach(function (c) { c.classList.add("deep"); }); }
  function tilt(vw, vh) {
    cards.forEach(function (c) {
      var r = c.parentNode.getBoundingClientRect();
      if (r.bottom < -40 || r.top > vh + 40 || r.right < -40 || r.left > vw + 40) return;
      var x = Math.max(-1, Math.min(1, (r.left + r.width / 2 - vw / 2) / (vw / 2))), y = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2)));
      c.style.transform = "perspective(800px) rotateY(" + (-x * 13).toFixed(2) + "deg) rotateX(" + (y * 11).toFixed(2) + "deg)";
      c.style.setProperty("--lx", (x * 14).toFixed(1) + "px");
    });
  }
  /* rails scroll sideways too, and their scroll events do not bubble */
  document.addEventListener("scroll", function () { queue(); }, { passive: true, capture: true });
  var queued = false;
  function frame() {
    queued = false;
    var vh = innerHeight, vw = root.clientWidth;
    tilt(vw, vh);

    lines.forEach(function (el, i) {
      var r = el.parentNode.getBoundingClientRect(), side = i % 2 ? 1 : -1;
      var enter = ease(clamp((vh - r.top - i * vh * 0.07) / (vh * 0.55)));
      var drift = clamp((vh - r.top) / (vh + r.height)) - 0.5;
      el.style.transform = "translate3d(" + (side * (1 - enter) * vw * 0.8 - side * drift * vw * 0.09).toFixed(1) + "px,0,0) rotate(" + (side * (1 - enter) * 7).toFixed(2) + "deg)";
    });

    heads.forEach(function (el, i) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var side = i % 2 ? 1 : -1, enter = ease(clamp((vh - r.top) / (vh * 0.45)));
      var move = "translate3d(" + (side * (1 - enter) * vw * 0.45).toFixed(1) + "px,0,0)";
      el.style.transform = move;
      if (el.parentNode.matches(".rail-head, .brands-head") && el.nextElementSibling) el.nextElementSibling.style.transform = move;
    });

    if (ribbon && show) {
      var s = show.getBoundingClientRect();
      ribbon.style.strokeDashoffset = (len * (1 - clamp((vh * 0.85 - s.top) / (s.height * 0.8)))).toFixed(1);
    }

    if (mo) {
      var m = mo.getBoundingClientRect();
      if (m.top < vh && m.bottom > 0) {
        /* 0 as it appears, 1 once it has been scrolled most of the way through */
        var p = clamp((vh * 0.6 - m.top) / (m.height - vh * 0.4)), g = ease(clamp(p / 0.75)), rest = 1 - g;
        panel.style.transform = "perspective(1100px) translate3d(" + (-rest * 24).toFixed(2) + "%," + (rest * 6).toFixed(2) + "%,0) rotateY(" + (rest * 34).toFixed(2) + "deg) rotate(" + (-rest * 9).toFixed(2) + "deg) scale(" + (0.42 + 0.58 * g).toFixed(3) + ")";
        panel.style.clipPath = bend(Math.sin(g * Math.PI) * 0.9 + rest * 0.25, rest * 0.5);
        shots.forEach(function (img, i) { img.style.transform = "translate3d(0," + ((0.5 - p) * (i === 1 ? 22 : -16)).toFixed(2) + "%,0) scale(1.28)"; });
        var slide = 1 - ease(clamp((p - 0.15) / 0.55)), drift = (p - 0.75) * vw * 0.05;
        wordA.style.transform = "translate3d(" + (-slide * vw * 0.75 + drift).toFixed(1) + "px,0,0)";
        wordB.style.transform = "translate3d(" + (slide * vw * 0.75 - drift).toFixed(1) + "px,0,0)";
        cta.style.opacity = clamp((p - 0.65) / 0.2);
      }
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  addEventListener("site:ready", function () { findCards(); queue(); });
  addEventListener("hashchange", function () { setTimeout(function () { findHeads(); findCards(); queue(); }, 300); });
  findHeads(); findCards(); queue();
  setTimeout(function () { findHeads(); findCards(); queue(); }, 900);
  setTimeout(function () { findCards(); queue(); }, 3500);
})();
