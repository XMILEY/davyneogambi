/* Seasonal theme. Switches by itself on Nairobi time (UTC+3), every year.
   Christmas: 1 Dec - 29 Dec. New Year: 30 Dec - 2 Jan. Otherwise: plain gold.
   Preview any time with ?season=christmas, ?season=newyear or ?season=none */
(function () {
  var root = document.documentElement;
  var forced = (location.search.match(/[?&]season=(christmas|newyear|none)/) || [])[1];
  var current, badge, sky, ctx, bits = [], raf = 0, last = 0;
  var lastBoom = 0, lastY = null;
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
    var z = Math.pow(Math.random(), 1.7); /* 0 far away, 1 close */
    return { x: Math.random() * innerWidth, y: top ? -12 : Math.random() * innerHeight, z: z,
      r: 0.7 + z * 4.2, v: 14 + z * 68, p: Math.random() * 6.28, gold: Math.random() < 0.3 };
  }
  function burst(x, y) {
    if (x === undefined) { x = innerWidth * (0.15 + Math.random() * 0.7); y = innerHeight * (0.12 + Math.random() * 0.35); }
    for (var i = 0; i < 38; i++) {
      var a = i / 38 * 6.28, s = 40 + Math.random() * 90;
      bits.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.6, gold: i % 3 !== 0 });
    }
  }
  function point(x, y, boom) {
    var moved = performance.now();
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
    var moved = scrollY - (lastY === null ? scrollY : lastY); lastY = scrollY;
    if (current === "newyear" && Math.random() < dt * 0.8) burst();
    for (var i = bits.length - 1; i >= 0; i--) {
      var b = bits[i];
      if (current === "christmas") {
        b.y += b.v * dt; b.p += dt; b.x += Math.sin(b.p) * 12 * dt;
        b.y -= moved * (0.05 + b.z * 0.4); /* near flakes slide past faster than far ones */
        if (b.y > sky.height + 12) b = bits[i] = flake(true);
        else if (b.y < -14) b.y += sky.height + 24;
        ctx.globalAlpha = 0.35 + b.z * 0.5;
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
      document.body.appendChild(sky); /* behind the page: see .season-sky */ ctx = sky.getContext("2d"); size(); addEventListener("resize", size);
    }
    badge.textContent = greeting(season, d);
    if (still) return;
    if (season === "christmas") for (var i = 0; i < (window.LITE ? 36 : innerWidth < 700 ? 80 : 180); i++) bits.push(flake(false));
    raf = requestAnimationFrame(frame);
  }

  apply();
  setInterval(apply, 30000); /* switches even if the tab is left open */
})();
