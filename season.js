/* Seasonal theme. Switches by itself on Nairobi time (UTC+3), every year.
   Christmas: 1 Dec - 29 Dec. New Year: 30 Dec - 2 Jan. Otherwise: plain gold.
   Preview any time with ?season=christmas, ?season=newyear or ?season=none */
(function () {
  var root = document.documentElement;
  var forced = (location.search.match(/[?&]season=(christmas|newyear|none)/) || [])[1];
  var current, badge, sky, ctx, bits = [], raf = 0, last = 0;
  var px = -1, py = -1, moved = -1e9, lastBoom = 0;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function now() { return new Date(Date.now() + 3 * 3600e3); } /* read with getUTC* */
  function seasonFor(d) {
    var m = d.getUTCMonth() + 1, day = d.getUTCDate();
    if ((m === 12 && day >= 30) || (m === 1 && day <= 2)) return "newyear";
    if (m === 12) return "christmas";
    return "none";
  }
  function greeting(season, d) {
    var m = d.getUTCMonth() + 1, y = d.getUTCFullYear();
    if (season === "christmas") return "\u2726 Merry Christmas";
    if (m !== 12) return "\u2726 Happy New Year " + y;
    return "\u2726 Counting down to " + (y + 1);
  }
  function years() {
    var y = now().getUTCFullYear();
    var c = document.getElementById("copyright");
    if (c) c.textContent = c.textContent.replace(/\d{4}/, y);
    var f = document.querySelector(".cr-foot span");
    if (f) f.textContent = f.textContent.replace(/\d{4}/, y);
  }

  function size() { if (sky) { sky.width = innerWidth; sky.height = innerHeight; } }
  function flake(top) {
    return { x: Math.random() * innerWidth, y: top ? -10 : Math.random() * innerHeight,
      r: 1 + Math.random() * 2.2, v: 25 + Math.random() * 40, p: Math.random() * 6.28, gold: Math.random() < 0.35 };
  }
  function burst(x, y) {
    if (x === undefined) { x = innerWidth * (0.15 + Math.random() * 0.7); y = innerHeight * (0.12 + Math.random() * 0.35); }
    for (var i = 0; i < 38; i++) {
      var a = i / 38 * 6.28, s = 40 + Math.random() * 90;
      bits.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.6, gold: i % 3 !== 0 });
    }
  }
  /* a flurry around the pointer; these flakes fall once and disappear */
  function flurry(dt) {
    for (var n = dt * 70 + Math.random(); n >= 1 && bits.length < 420; n--)
      bits.push({ x: px + (Math.random() - 0.5) * 110, y: py + (Math.random() - 0.7) * 60, r: 0.8 + Math.random() * 2.2,
        v: 40 + Math.random() * 70, p: Math.random() * 6.28, gold: Math.random() < 0.35, once: 2.2 });
  }
  function point(x, y, boom) {
    px = x; py = y; moved = performance.now();
    if (still || !ctx || current !== "newyear") return;
    if (boom || moved - lastBoom > 550) { lastBoom = moved; if (bits.length < 500) burst(x, y); }
  }
  addEventListener("pointermove", function (e) { point(e.clientX, e.clientY); }, { passive: true });
  addEventListener("pointerdown", function (e) { point(e.clientX, e.clientY, true); }, { passive: true });
  addEventListener("touchmove", function (e) { point(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });

  function frame(t) {
    var dt = Math.min((t - last) / 1000 || 0, 0.05); last = t;
    ctx.clearRect(0, 0, sky.width, sky.height);
    var light = root.getAttribute("data-theme") === "light";
    var gold = "#d4af6a", pale = light ? "#b8904a" : "#fff6dc";
    if (current === "newyear" && Math.random() < dt * 0.8) burst();
    if (current === "christmas" && px >= 0 && t - moved < 900) flurry(dt);
    for (var i = bits.length - 1; i >= 0; i--) {
      var b = bits[i];
      if (current === "christmas") {
        b.y += b.v * dt; b.p += dt; b.x += Math.sin(b.p) * 12 * dt;
        if (b.once !== undefined) { b.once -= dt; if (b.once <= 0) { bits.splice(i, 1); continue; } }
        else if (b.y > sky.height + 10) b = bits[i] = flake(true);
        ctx.globalAlpha = b.once === undefined ? 0.7 : Math.min(b.once, 1) * 0.9;
      } else {
        b.life -= dt; b.vy += 45 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.985; b.vy *= 0.985;
        if (b.life <= 0) { bits.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(b.life, 1) * 0.85;
      }
      ctx.fillStyle = b.gold ? gold : pale;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r || 1.8, 0, 6.29); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }

  function apply() {
    var d = now(), season = forced || seasonFor(d);
    years();
    if (badge) badge.textContent = season === "none" ? "" : greeting(season, d);
    if (season === current) return;
    current = season;
    root.setAttribute("data-season", season);
    cancelAnimationFrame(raf); bits = [];
    if (ctx) ctx.clearRect(0, 0, sky.width, sky.height);
    if (season === "none") return;
    if (!badge) {
      badge = document.createElement("div"); badge.className = "season-badge"; document.body.appendChild(badge);
      sky = document.createElement("canvas"); sky.className = "season-sky"; sky.setAttribute("aria-hidden", "true");
      document.body.appendChild(sky); ctx = sky.getContext("2d"); size(); addEventListener("resize", size);
    }
    badge.textContent = greeting(season, d);
    if (still) return;
    if (season === "christmas") for (var i = 0; i < (innerWidth < 700 ? 40 : 90); i++) bits.push(flake(false));
    raf = requestAnimationFrame(frame);
  }

  apply();
  setInterval(apply, 30000); /* switches even if the tab is left open */
})();
