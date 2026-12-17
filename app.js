(function () {
  var S = window.SITE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); };

  /* ---------- placeholder poster art (used until you add real images) ---------- */
  function art(item, w, h) {
    if (item.image) return item.image;
    if (item.youtube) return "https://i.ytimg.com/vi/" + item.youtube + "/maxresdefault.jpg";
    var c = item.colors || ["#444", "#111"];
    var fg = item.dark ? "#111" : "#fff";
    w = w || 1280; h = h || 720;
    var words = String(item.title).toUpperCase().split(" ");
    var lines = [], cur = "";
    words.forEach(function (wd) { if ((cur + " " + wd).trim().length > 12 && cur) { lines.push(cur); cur = wd; } else { cur = (cur + " " + wd).trim(); } });
    if (cur) lines.push(cur);
    lines = lines.slice(0, 4);
    var maxLen = Math.max.apply(null, lines.map(function (l) { return l.length; }));
    var size = Math.min(lines.length > 2 ? 110 : 140, Math.floor(w * 0.86 / (maxLen * 0.72)));
    var startY = h / 2 - ((lines.length - 1) * size * 0.55) + size * 0.3;
    var text = lines.map(function (l, i) {
      return '<text x="' + (w / 2) + '" y="' + (startY + i * size * 1.1) + '" text-anchor="middle" font-family="Dela Gothic One,Arial Black,sans-serif" font-size="' + size + '" fill="' + fg + '">' + esc(l) + "</text>";
    }).join("");
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient>' +
      '<pattern id="d" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="2" fill="#fff" fill-opacity=".12"/></pattern></defs>' +
      '<rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" fill="url(#d)"/>' + text + "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* YouTube thumbnails: fall back to the standard size if no HD version exists */
  document.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG" && /i\.ytimg\.com\/vi\/[^/]+\/maxresdefault\.jpg/.test(t.src)) t.src = t.src.replace("maxresdefault", "hqdefault");
  }, true);

  var all = [];
  S.rails.forEach(function (r) { r.items.forEach(function (it) { it._rail = r; all.push(it); }); });
  var bySlug = function (s) { return all.filter(function (i) { return i.slug === s; })[0]; };
  var isFilm = function (it) { return it.kind === "film"; };

  /* ---------- static bindings ---------- */
  document.title = S.name + " · " + S.roles.replace(/ · /g, ", ");
  document.querySelectorAll("[data-bind]").forEach(function (el) { el.textContent = S[el.dataset.bind] || ""; });
  var mdesc = $('meta[name="description"]'); if (mdesc) mdesc.content = S.description;

  /* nav */
  var links = S.rails.map(function (r) { return '<a href="#' + r.id + '">' + esc(r.title) + "</a>"; }).concat(['<a href="#about">About</a>', '<a href="#services">Services</a>']).concat(S.creator ? ['<a href="#creator">Work with me</a>'] : []);
  $("#navLinks").innerHTML = links.join("");

  /* ---------- theme ---------- */
  var sun = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/></svg>';
  var moon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/></svg>';
  var root = document.documentElement;
  function paintTheme() {
    var t = root.getAttribute("data-theme");
    $("#themeBtn").innerHTML = t === "dark" ? sun : moon;
    $("#themeBtn").setAttribute("aria-label", "Switch to " + (t === "dark" ? "light" : "dark") + " mode");
  }
  try { if (!localStorage.getItem("portfolio-theme") && window.matchMedia("(prefers-color-scheme: light)").matches) root.setAttribute("data-theme", "light"); } catch (e) {}
  $("#themeBtn").addEventListener("click", function () {
    var n = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", n);
    try { localStorage.setItem("portfolio-theme", n); } catch (e) {}
    paintTheme();
  });
  paintTheme();

  /* ---------- hero ---------- */
  var playIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4l14 8-14 8z"/></svg>';
  var imgIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>';
  var feats = S.featured.map(bySlug).filter(Boolean);
  var HERO_MS = 3500, hIdx = 0, hTimer = null, hPaused = false, vTimer = 0;
  /* films with a YouTube video stay long enough to play; galleries and the rest get a shorter, still-comfortable slot */
  function heroMs(i) { var f = feats[i]; return f && isFilm(f) && f.youtube ? 9000 : 6000; }
  var vCleanup = null;
  function heroVid(i) {
    var box = hero.querySelector(".hero-vid"); if (!box) return;
    if (vCleanup) vCleanup();
    var f = feats[i];
    if (!f || !isFilm(f) || !f.youtube || matchMedia("(hover: none), (pointer: coarse), (max-width: 800px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector("dialog[open]")) return;
    /* a 3-second muted preview taken from the middle of the video, then back to the thumbnail */
    var timers = [], fr = null, sought = false, done = false;
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); }
    function cmd(fn, args) { try { fr.contentWindow.postMessage(JSON.stringify({ event: "command", func: fn, args: args || [] }), "*"); } catch (e) {} }
    function onMsg(ev) {
      if (!fr || ev.source !== fr.contentWindow || sought) return;
      var d; try { d = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data; } catch (e) { return; }
      if (!d || d.event !== "infoDelivery" || !d.info || !(d.info.duration > 20)) return;
      sought = true; cmd("seekTo", [Math.floor(d.info.duration / 2), true]); cmd("playVideo");
      later(show, 1000);
    }
    function show() {
      if (done || hIdx !== i) return cleanup();
      box.classList.add("on");
      later(function () { box.classList.remove("on"); later(cleanup, 1100); }, 3000);
    }
    function cleanup() {
      done = true; timers.forEach(clearTimeout); timers = [];
      window.removeEventListener("message", onMsg);
      box.classList.remove("on"); box.innerHTML = ""; fr = null; vCleanup = null;
    }
    vCleanup = cleanup;
    later(function () {
      if (hIdx !== i || document.querySelector("dialog[open]")) return cleanup();
      fr = document.createElement("iframe");
      fr.src = "https://www.youtube-nocookie.com/embed/" + f.youtube + "?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
      fr.setAttribute("allow", "autoplay; encrypted-media"); fr.setAttribute("tabindex", "-1"); fr.setAttribute("aria-hidden", "true"); fr.title = "";
      window.addEventListener("message", onMsg);
      fr.addEventListener("load", function () {
        var tries = 0;
        (function listen() {
          if (sought || done || tries++ > 12) return;
          try { fr.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*"); } catch (e) {}
          later(listen, 400);
        })();
        later(function () { if (!sought) cleanup(); }, 7000);
      });
      box.appendChild(fr);
    }, 700);
  }
  var hero = $("#hero");
  hero.style.setProperty("--hero-ms", HERO_MS + "ms");
  hero.innerHTML =
    '<div class="hero-glow" aria-hidden="true">' + feats.map(function (f, i) { return '<img alt="" class="' + (i === 0 ? "on" : "") + '" src="' + art(f, 640, 360) + '">'; }).join("") + "</div>" +
    '<div class="container"><div class="hero-grid">' +
    '<div class="hero-copies">' + feats.map(function (f, i) {
      return '<div class="hero-copy' + (i === 0 ? " on" : "") + '" data-i="' + i + '">' +
        '<div class="eyebrow">Featured · ' + (isFilm(f) ? "Film" : f._rail.title) + "</div>" +
        (i === 0 ? "<h1" : "<div") + ' class="hero-title">' + esc(f.title) + (i === 0 ? "</h1>" : "</div>") +
        '<p class="hero-logline">' + esc(f.logline) + "</p>" +
        '<div class="hero-meta mono">' + esc(f.meta || f.sub) + "</div>" +
        '<div class="hero-btns"><button class="btn btn-primary" data-open="' + f.slug + '" type="button">' + (isFilm(f) ? playIcon + " Play film" : imgIcon + " View gallery") + '</button>' +
        '<button class="btn btn-ghost" data-open="' + f.slug + '" type="button">Credits &amp; story</button></div></div>';
    }).join("") + "</div>" +
    '<div class="hero-frame">' + feats.map(function (f, i) {
      return '<button class="hero-poster' + (i === 0 ? " on" : "") + '" data-open="' + f.slug + '" aria-label="Open ' + esc(f.title) + '" type="button"><img alt="" src="' + art(f) + '"><span class="play-badge" aria-hidden="true">' + (isFilm(f) ? playIcon : imgIcon) + "</span></button>";
    }).join("") + '<div class="hero-vid" aria-hidden="true"></div></div></div>' +
    '<div class="hero-dots" role="tablist" aria-label="Featured projects">' + feats.map(function (f, i) {
      return '<button role="tab" aria-selected="' + (i === 0) + '" aria-label="' + esc(f.title) + '" class="hero-dot' + (i === 0 ? " active" : "") + '" data-dot="' + i + '" type="button"><span></span></button>';
    }).join("") + "</div></div>";

  function showHero(i) {
    hIdx = (i + feats.length) % feats.length;
    hero.querySelectorAll(".hero-copy").forEach(function (e, k) { e.classList.toggle("on", k === hIdx); e.setAttribute("aria-hidden", k !== hIdx); if (k !== hIdx) e.setAttribute("inert", ""); else e.removeAttribute("inert"); });
    hero.querySelectorAll(".hero-poster").forEach(function (e, k) { e.classList.toggle("on", k === hIdx); e.tabIndex = k === hIdx ? 0 : -1; });
    hero.querySelectorAll(".hero-glow img").forEach(function (e, k) { e.classList.toggle("on", k === hIdx); });
    heroVid(hIdx);
    hero.querySelectorAll(".hero-dot").forEach(function (e, k) {
      e.style.setProperty("--ms", heroMs(k) + "ms");
      e.classList.remove("active", "done"); void e.offsetWidth;
      if (k < hIdx) e.classList.add("done"); if (k === hIdx) e.classList.add("active");
      e.setAttribute("aria-selected", k === hIdx);
    });
    restartHero();
  }
  function restartHero() { clearTimeout(hTimer); if (!hPaused && feats.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) hTimer = setTimeout(function () { showHero(hIdx + 1); }, heroMs(hIdx)); }
  hero.addEventListener("mouseenter", function () { hPaused = true; hero.classList.add("paused"); clearTimeout(hTimer); });
  hero.addEventListener("mouseleave", function () { hPaused = false; hero.classList.remove("paused"); showHero(hIdx); });
  hero.querySelectorAll(".hero-dot").forEach(function (d) { d.addEventListener("click", function () { showHero(+d.dataset.dot); }); });
  if (feats.length) showHero(0);

  /* ---------- rails ---------- */
  var chev = function (d) { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + (d < 0 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6") + '"/></svg>'; };
  $("#rails").innerHTML = S.rails.map(function (r) {
    return '<section class="rail' + (r.portrait ? " rail-portrait" : "") + '" id="' + r.id + '" aria-labelledby="' + r.id + '-title"><div class="container">' +
      '<div class="rail-head"><h2 id="' + r.id + '-title">' + esc(r.title) + "</h2><p>" + esc(r.sub) + "</p>" +
      '<div class="arrows"><button class="icon-btn" data-dir="-1" aria-label="Scroll ' + esc(r.title) + ' left" type="button">' + chev(-1) + '</button><button class="icon-btn" data-dir="1" aria-label="Scroll ' + esc(r.title) + ' right" type="button">' + chev(1) + "</button></div></div>" +
      '<div class="rail-track">' + r.items.map(function (it) {
        return '<a href="#work/' + it.slug + '" class="card"><div class="card-media"><img alt="" loading="lazy" decoding="async" src="' + (r.portrait ? art(it, 450, 800) : art(it, 800, 450)) + '">' + (it.soon ? '<span class="soon-badge">Coming soon</span>' : "") + '</div><div class="card-info"><span class="card-title">' + esc(it.title) + '</span><span class="card-sub">' + esc(it.sub) + "</span></div></a>";
      }).join("") + "</div></div></section>";
  }).join("");
  function bindRail(rail) {
    var track = $(".rail-track", rail), prev = $('[data-dir="-1"]', rail), next = $('[data-dir="1"]', rail);
    function upd() { prev.disabled = track.scrollLeft < 4; next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; }
    [prev, next].forEach(function (b) { b.addEventListener("click", function () { track.scrollBy({ left: +b.dataset.dir * track.clientWidth * 0.8, behavior: "smooth" }); }); });
    track.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
  }
  document.querySelectorAll(".rail").forEach(bindRail);


  /* ---------- optional integrations (all driven by S.integrations in content.js) ---------- */
  var I = S.integrations || {};
  var waHref = I.whatsapp ? "https://wa.me/" + String(I.whatsapp).replace(/\D/g, "") + (I.whatsappText ? "?text=" + encodeURIComponent(I.whatsappText) : "") : "";
  var waIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 3.5A11 11 0 0 0 3.2 16.8L2 22l5.3-1.4A11 11 0 1 0 20.5 3.5zM12 20.2a9 9 0 0 1-4.6-1.3l-.3-.2-3.1.8.8-3-.2-.3A9 9 0 1 1 12 20.2z"/></svg>';
  var wa = $("#waFloat"); if (wa && waHref) { wa.href = waHref; wa.hidden = false; }
  function testiHtml() {
    var T = (S.testimonials || []).filter(function (x) { return x && x.quote; });
    if (!T.length) return "";
    return '<section class="testi" aria-labelledby="testi-title"><div class="container"><div class="eyebrow">Kind words</div><h2 id="testi-title">What clients say</h2><div class="testi-grid">' +
      T.map(function (x) { return '<figure class="testi-card"><blockquote>' + esc(x.quote) + "</blockquote><figcaption><b>" + esc(x.name || "") + "</b>" + (x.role ? "<span>" + esc(x.role) + "</span>" : "") + "</figcaption></figure>"; }).join("") + "</div></div></section>";
  }
  var after = "";
  if (I.instagramFeedId) {
    after += '<section class="ig-feed" aria-labelledby="ig-title"><div class="container"><div class="rail-head"><h2 id="ig-title">From Instagram</h2><p>@' + esc(S.instagram) + '</p></div><behold-widget feed-id="' + esc(I.instagramFeedId) + '"></behold-widget></div></section>';
    var bs = document.createElement("script"); bs.type = "module"; bs.src = "https://w.behold.so/widget.js"; document.head.appendChild(bs);
  }
  after += testiHtml();
  $("#rails").insertAdjacentHTML("afterend", after);
  if (I.youtubeChannelId) {
    fetch("/api/youtube?channel=" + encodeURIComponent(I.youtubeChannelId)).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.videos) return;
      var known = {}; all.forEach(function (x) { if (x.youtube) known[x.youtube] = 1; });
      var fresh = j.videos.filter(function (v) { return !known[v.id]; }).slice(0, 8);
      if (!fresh.length) return;
      var yr = { id: "youtube", title: "Latest on YouTube", sub: "Straight from the channel", items: [] };
      yr.items = fresh.map(function (v) { return { slug: "yt-" + v.id, title: v.title, sub: "YouTube", kind: "film", youtube: v.id, image: "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg", meta: "YouTube", _rail: yr }; });
      yr.items.forEach(function (it) { all.push(it); });
      var tmp = document.createElement("div");
      tmp.innerHTML = '<section class="rail" id="youtube" aria-labelledby="youtube-title"><div class="container"><div class="rail-head"><h2 id="youtube-title">' + esc(yr.title) + "</h2><p>" + esc(yr.sub) + '</p><div class="arrows"><button class="icon-btn" data-dir="-1" aria-label="Scroll left" type="button">' + chev(-1) + '</button><button class="icon-btn" data-dir="1" aria-label="Scroll right" type="button">' + chev(1) + '</button></div></div><div class="rail-track">' +
        yr.items.map(function (it) { return '<a href="#work/' + it.slug + '" class="card"><div class="card-media"><img alt="" loading="lazy" decoding="async" src="' + esc(it.image) + '"></div><div class="card-info"><span class="card-title">' + esc(it.title) + '</span><span class="card-sub">YouTube</span></div></a>'; }).join("") + "</div></div></section>";
      var sec = tmp.firstChild; $("#rails").appendChild(sec); bindRail(sec);
    }).catch(function () {});
  }
  /* footer newsletter signup (Web3Forms) */
  var nf = $("#newsForm");
  if (nf && I.newsletter && S.formEndpoint && S.formAccessKey) {
    nf.hidden = false;
    nf.addEventListener("submit", function (e) {
      e.preventDefault(); if (!nf.checkValidity()) { nf.reportValidity(); return; }
      var d = new FormData(nf), note = $("#newsNote"), b = nf.querySelector("button");
      d.append("access_key", S.formAccessKey); d.append("subject", "Newsletter signup: " + d.get("email")); d.append("from_name", "Portfolio website"); d.append("message", "Please add me to your list: " + d.get("email"));
      b.disabled = true; note.textContent = "Subscribing…";
      fetch(S.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: d }).then(function (r) { return r.json(); })
        .then(function (j) { if (j.success === false) throw 0; nf.reset(); note.textContent = "You're in. I'll share new work with you."; })
        .catch(function () { note.textContent = "Couldn't subscribe. Please try again."; }).finally(function () { b.disabled = false; });
    });
  }

  /* ---------- brands marquee ---------- */
  var brandHtml = S.brands.map(function (b) {
    var inner = b.logo ? '<img alt="' + esc(b.name) + '" class="' + (b.color ? "color-logo" : "mono-logo") + '"' + (b.height ? ' style="height:' + (+b.height) + 'px"' : "") + ' src="' + esc(b.logo) + '">' : '<span class="brand-text">' + esc(b.name) + "</span>";
    var tip = esc(b.name + (b.note ? " · " + b.note : ""));
    return b.href ? '<a class="brand" href="' + esc(b.href) + '" target="_blank" rel="noreferrer" title="' + tip + '">' + inner + "</a>" : '<span class="brand" title="' + tip + '">' + inner + "</span>";
  }).join('<span class="dot" aria-hidden="true"></span>');
  var group = function (hidden) { return '<div class="marquee-group"' + (hidden ? ' aria-hidden="true"' : "") + ">" + brandHtml + '<span class="dot" aria-hidden="true"></span>' + brandHtml + '<span class="dot" aria-hidden="true"></span></div>'; };
  $("#marquee").innerHTML = group(false) + group(true);

  /* ---------- about ---------- */
  var A = S.about;
  $("#about-title").textContent = A.eyebrow;
  $("#aboutOpener").innerHTML = A.opener.map(function (p) { return p[1] ? "<b" + (p[1] === "a" ? ' class="a"' : "") + ">" + esc(p[0]) + "</b>" : "<span>" + esc(p[0]) + "</span>"; }).join("");
  $("#aboutSign").textContent = S.name + " · " + S.city;
  $("#portrait").innerHTML = (A.portrait ? '<img alt="' + esc(A.portraitAlt) + '" src="' + esc(A.portrait) + '">' : '<div class="portrait-ph"><span>Add your portrait<br><small>assets/portrait.jpg</small></span></div>') + "<figcaption>" + esc(S.roles.replace(/ · /g, " · ")) + "</figcaption>";
  $("#chapters").innerHTML = A.chapters.map(function (c) { return '<article class="chapter"><span class="mono">' + esc(c.label) + "</span><h3>" + esc(c.title) + "</h3><p>" + esc(c.text) + "</p></article>"; }).join("");

  /* ---------- services ---------- */
  $("#servicesIntro").textContent = S.servicesIntro;
  $("#process").innerHTML = S.process.map(function (p, i) { return '<li><span class="mono">Step ' + (i + 1) + "</span><b>" + esc(p[0]) + "</b><p>" + esc(p[1]) + "</p></li>"; }).join("");
  $("#servicesGrid").innerHTML = S.services.map(function (s, i) { return '<article class="service"><span class="mono">0' + (i + 1) + "</span><h3>" + esc(s.title) + "</h3><ul>" + s.list.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul></article>"; }).join("");

  /* ---------- contact ---------- */
  $("#contact-title").textContent = S.contact.heading;
  $("#contactText").textContent = S.contact.text;
  $("#cur").textContent = S.contact.currency;
  $("#f-budget").placeholder = S.contact.budgetPlaceholder;
  $("#emailLink").href = "mailto:" + S.email; $("#emailLink").textContent = S.email;
  $("#igLink").href = "https://instagram.com/" + S.instagram; $("#igLink").textContent = "Instagram @" + S.instagram;
  var telHref = "tel:" + (S.phone || "").replace(/[^+\d]/g, ""), phoneShow = S.phoneDisplay || S.phone || "";
  if (S.phone) { $("#phoneLink").href = telHref; $("#phoneLink").textContent = "Call " + phoneShow; } else { $("#phoneLink").parentNode.remove(); }
  function partnerPill() {
    var P = S.partner; if (!P) return "";
    return '<a class="partner" href="' + esc(P.href) + '" target="_blank" rel="noreferrer">' + (P.logo ? '<img class="mono-logo" alt="" src="' + esc(P.logo) + '">' : "") + "<span>" + esc(P.prefix) + " <b>" + esc(P.name) + '</b></span><span class="partner-handle">' + esc(P.handle) + " ↗</span></a>";
  }
  $("#partnerBrand").innerHTML = partnerPill(); $("#partnerFoot").innerHTML = partnerPill();
  $("#copyBtn").addEventListener("click", function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(S.email) : Promise.reject()).then(function () { b.textContent = "Copied"; }, function () { b.textContent = "Press Ctrl+C"; });
    setTimeout(function () { b.textContent = "Copy"; }, 1800);
  });
  /* send a form: Web3Forms/Formspree endpoint if set, otherwise open the visitor's email app */
  function deliver(f, note, btn, d, subject, body) {
    if (S.formEndpoint) {
      btn.disabled = true; note.textContent = "Sending…";
      if (S.formAccessKey) {
        d.append("access_key", S.formAccessKey);
        d.append("subject", subject);
        d.append("from_name", "Portfolio website");
        d.append("replyto", d.get("email"));
      }
      fetch(S.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: d })
        .then(function (r) { return r.json().catch(function () { return { success: r.ok }; }); })
        .then(function (j) { if (j.success === false) throw 0; f.reset(); note.textContent = "Sent. I'll reply within two working days."; })
        .catch(function () { note.textContent = "Couldn't send. Please email me directly instead."; })
        .finally(function () { btn.disabled = false; });
    } else {
      location.href = "mailto:" + S.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      note.textContent = "Opening your email app…";
    }
  }
  $("#form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    var d = new FormData(f), svc = d.getAll("services").join(", ") || "—";
    var body = "Name: " + d.get("name") + "\nEmail: " + d.get("email") + "\nCompany: " + (d.get("company") || "—") + "\nNeeds: " + svc + "\nBudget: " + S.contact.currency + " " + (d.get("budget") || "—") + "\nTimeline: " + (d.get("timeline") || "—") + "\n\n" + d.get("message");
    deliver(f, $("#formNote"), $("#sendBtn"), d, "Project inquiry from " + d.get("name"), body);
  });

  /* ---------- footer ---------- */
  $("#copyright").textContent = "© " + new Date().getFullYear() + " " + S.name;
  $("#footNav").innerHTML = '<a href="https://instagram.com/' + esc(S.instagram) + '" target="_blank" rel="noreferrer">Instagram</a><a href="mailto:' + esc(S.email) + '">Email</a>' + (S.phone ? '<a href="' + telHref + '">Call</a>' : "") + (S.creator ? '<a href="#creator">Work with me</a>' : "") + '<a href="#top">Back to top</a>';

  /* ---------- intro splash ---------- */
  (function () {
    var el = $("#intro"), I = S.intro;
    if (!el) return;
    if (!I || I.enabled === false || document.documentElement.classList.contains("no-intro")) { el.remove(); return; }
    var parts = S.name.split(" "), first = parts.shift();
    $("#introName").innerHTML = esc(first) + (parts.length ? "<br>" + esc(parts.join(" ")) : "");
    $("#introRoles").textContent = (S.roles + " · " + S.city).toUpperCase();
    $("#introL1").textContent = (I.lines && I.lines[0]) || "";
    $("#introL2").textContent = (I.lines && I.lines[1]) || "";
    $("#introKicker").textContent = I.kicker || "";
    var ms = I.duration || 7000, done = false;
    el.style.setProperty("--intro-ms", ms + "ms");
    document.body.classList.add("intro-open");
    el.classList.add("play");
    function end() {
      if (done) return; done = true;
      try { sessionStorage.setItem("intro-seen", "1"); } catch (e) {}
      el.classList.add("out");
      document.body.classList.remove("intro-open");
      setTimeout(function () { el.remove(); }, 700);
    }
    var timer = setTimeout(end, ms);
    $("#introSkip").addEventListener("click", function () { clearTimeout(timer); end(); });
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape" && !done) { clearTimeout(timer); end(); document.removeEventListener("keydown", k); } });
    $("#introSkip").focus({ preventScroll: true });
  })();

  /* ---------- creator page (#creator) ---------- */
  var C = S.creator;
  if (C && $("#creator")) {
    var igUrl = "https://instagram.com/" + S.instagram;
    var portraitHtml = (A.portrait ? '<img alt="' + esc(A.portraitAlt) + '" src="' + esc(A.portrait) + '">' : '<div class="portrait-ph"><span>Add your portrait<br><small>assets/portrait.jpg</small></span></div>') + "<figcaption>" + esc(S.name + " · " + S.city) + "</figcaption>";
    var cover = S.services.map(function (s, i) { return '<article class="service"><span class="mono">0' + (i + 1) + "</span><h3>" + esc(s.title) + "</h3><ul>" + s.list.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul></article>"; }).join("");
    var rate = C.rate && C.rate.amount ? '<aside class="cr-rate"><span class="mono">' + esc(C.rate.label || "Starting rate") + "</span><b>" + esc(C.rate.amount) + "</b>" + (C.rate.per ? "<small>" + esc(C.rate.per) + "</small>" : "") + ((C.rate.includes || []).length ? "<ul>" + C.rate.includes.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") + '<a class="btn btn-amber" href="#creator-brief">Get a quote</a></aside>' : "";
    var spec = C.spec && (C.spec.items || []).length ? '<section class="cr-sec"><div class="container"><div class="eyebrow">' + esc(C.spec.eyebrow) + "</div><h2>" + esc(C.spec.heading) + "</h2>" + (C.spec.text ? "<p class=\"cr-lead\">" + esc(C.spec.text) + "</p>" : "") + '<div class="cr-spec">' + C.spec.items.map(function (it) {
      var media = it.image ? '<img loading="lazy" alt="" src="' + esc(it.image) + '">' : "";
      var inner = media + "<h3>" + esc(it.title) + "</h3><p>" + esc(it.text || "") + "</p>" + (it.href ? '<span class="cr-link">Watch ↗</span>' : "");
      return it.href ? '<a class="cr-spec-item" href="' + esc(it.href) + '" target="_blank" rel="noreferrer">' + inner + "</a>" : '<div class="cr-spec-item">' + inner + "</div>";
    }).join("") + "</div></div></section>" : "";
    $("#creator").innerHTML =
      '<header class="cr-top"><div class="container"><a href="#top" class="cr-back"><span aria-hidden="true">←</span><span class="logo" aria-hidden="true"></span><span>Full portfolio</span></a><a href="#creator-brief" class="btn btn-amber nav-cta">Work with me</a></div></header>' +
      '<section class="cr-hero"><div class="container cr-hero-grid"><div><div class="eyebrow">' + esc(C.eyebrow) + "</div><h1>" + esc(C.heading) + "</h1><p class=\"cr-lead\">" + esc(C.text) + '</p><div class="cr-cards">' +
        '<a class="cr-card" href="' + esc(igUrl) + '" target="_blank" rel="noreferrer"><span class="mono">Instagram</span><b>@' + esc(S.instagram) + '</b></a>' +
        '<a class="cr-card" href="mailto:' + esc(S.email) + '"><span class="mono">Email</span><b>' + esc(S.email) + '</b></a>' +
        (S.phone ? '<a class="cr-card" href="' + telHref + '"><span class="mono">Phone</span><b>' + esc(phoneShow) + '</b></a>' : "") +
        '<div class="cr-card"><span class="mono">Brands &amp; clients</span><b>' + S.brands.length + "</b></div></div>" +
        '<div class="cr-actions"><a class="btn btn-amber" href="#creator-brief">Send a brief</a>' + (waHref ? '<a class="btn btn-wa" href="' + esc(waHref) + '" target="_blank" rel="noreferrer">' + waIcon + ' WhatsApp me</a>' : "") + (I.bookingUrl ? '<a class="btn btn-ghost" href="#book">Book a call</a>' : "") + (I.payUrl ? '<a class="btn btn-ghost" href="' + esc(I.payUrl) + '" target="_blank" rel="noreferrer">' + esc(I.payLabel || "Pay a booking deposit") + '</a>' : "") + '<a class="btn btn-ghost" href="#films">See my films</a></div><div class="cr-partner">' + partnerPill() + '</div></div>' +
        '<figure class="portrait" style="margin:0">' + portraitHtml + "</figure></div></section>" +
      '<section class="cr-sec"><div class="container"><div class="eyebrow">' + esc(C.coverEyebrow) + "</div><h2>" + esc(C.coverHeading) + '</h2><div class="services">' + cover + "</div></div></section>" +
      spec +
      '<section class="cr-sec"><div class="container cr-formats"><div><div class="eyebrow">' + esc(C.formatsEyebrow) + "</div><h2>" + esc(C.formatsHeading) + "</h2><ul class=\"cr-list\">" + C.formats.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul></div>" + rate + "</div></section>" +
      '<section class="cr-sec"><div class="container"><ol class="process">' + S.process.map(function (p, i) { return '<li><span class="mono">Step ' + (i + 1) + "</span><b>" + esc(p[0]) + "</b><p>" + esc(p[1]) + "</p></li>"; }).join("") + "</ol></div></section>" +
      (I.bookingUrl ? '<section class="cr-sec cr-book" id="book"><div class="container"><div class="eyebrow">Book a call</div><h2>Pick a time that suits you</h2><iframe src="' + esc(I.bookingUrl) + '" loading="lazy" title="Book a call"></iframe></div></section>' : "") + testiHtml() +
      '<section class="cr-brief" id="creator-brief"><div id="creatorFormSlot"></div></section>' +
      '<footer class="cr-foot"><div class="container"><span>© ' + new Date().getFullYear() + " " + esc(S.name) + '</span><nav aria-label="Creator footer"><a href="#top">Full portfolio</a><a href="' + esc(igUrl) + '" target="_blank" rel="noreferrer">Instagram</a><a href="mailto:' + esc(S.email) + '">Email</a>' + (S.phone ? '<a href="' + telHref + '">Call</a>' : "") + '</nav></div></footer>';
  }

  /* ---------- which page: portfolio or creator ---------- */
  var contactEl = $("#contact"), contactHome = contactEl.parentNode, contactNext = contactEl.nextSibling;
  function setView() {
    var cr = !!C && /^#creator/.test(location.hash), was = document.body.classList.contains("view-creator");
    document.body.classList.toggle("view-creator", cr);
    /* one shared form: it lives in the portfolio page and is shown inside the Work with me page while that is open */
    var slot = $("#creatorFormSlot");
    if (cr && slot) { if (contactEl.parentNode !== slot) slot.appendChild(contactEl); }
    else if (contactEl.parentNode !== contactHome) contactHome.insertBefore(contactEl, contactNext);
    if (cr !== was) {
      var id = decodeURIComponent(location.hash.slice(1)), t = id && id !== "creator" && !/^work\//.test(id) ? document.getElementById(id) : null;
      if (t) t.scrollIntoView({ behavior: "instant" }); else window.scrollTo({ top: 0, behavior: "instant" });
    }
  }


  /* ---------- gallery slideshow: photos change on their own, with arrows, dots and a progress bar ---------- */
  var SLIDE_MS = 3500;
  function buildSlides(media, images) {
    var list = images.map(function (g) { return typeof g === "string" ? { src: g } : g; }), n = list.length;
    media.innerHTML = '<div class="slides" tabindex="0" aria-roledescription="carousel">' +
      list.map(function (g, k) {
        return '<figure class="g-item' + (k === 0 ? " on" : "") + '"><img ' + (k < 2 ? "" : 'loading="lazy" ') + 'alt="' + esc(g.name || "") + '" src="' + esc(g.src) + '">' +
          (g.name ? '<figcaption><b>' + esc(g.name) + "</b>" + (g.bio ? "<span>" + esc(g.bio) + "</span>" : "") + "</figcaption>" : "") + "</figure>";
      }).join("") +
      (n > 1 ? '<button class="s-nav prev" type="button" aria-label="Previous photo">\u2039</button><button class="s-nav next" type="button" aria-label="Next photo">\u203a</button>' +
        '<div class="s-count mono"></div><div class="s-dots">' + list.map(function (g, k) { return '<button type="button" aria-label="Photo ' + (k + 1) + '"></button>'; }).join("") + '</div><div class="s-bar"><i></i></div>' : "") +
      "</div>";
    if (n < 2) return;
    var root = media.firstChild, figs = Array.prototype.slice.call(root.querySelectorAll(".g-item")),
        dots = Array.prototype.slice.call(root.querySelectorAll(".s-dots button")), count = root.querySelector(".s-count"), bar = root.querySelector(".s-bar i"),
        i = 0, t = 0, paused = false, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function go(k) {
      i = (k + n) % n;
      figs.forEach(function (f, x) { f.classList.toggle("on", x === i); });
      dots.forEach(function (d, x) { d.classList.toggle("on", x === i); });
      count.textContent = (i + 1) + " / " + n;
      var nx = figs[(i + 1) % n].querySelector("img"); if (nx) nx.loading = "eager";
      bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = still || paused ? "none" : "sbar " + SLIDE_MS + "ms linear forwards";
      clearTimeout(t);
      if (!paused && !still) t = setTimeout(tick, SLIDE_MS);
    }
    function tick() { if (!root.isConnected || !root.offsetParent) return; go(i + 1); }
    root.querySelector(".prev").addEventListener("click", function () { go(i - 1); });
    root.querySelector(".next").addEventListener("click", function () { go(i + 1); });
    dots.forEach(function (d, x) { d.addEventListener("click", function () { go(x); }); });
    root.addEventListener("mouseenter", function () { paused = true; clearTimeout(t); bar.style.animation = "none"; });
    root.addEventListener("mouseleave", function () { paused = false; go(i); });
    root.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") go(i + 1); else if (e.key === "ArrowLeft") go(i - 1); });
    var sx = 0;
    root.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) { var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1)); }, { passive: true });
    go(0);
  }

  /* ---------- project modal (#work/slug) ---------- */
  var modal = $("#modal");
  function openWork(slug) {
    var it = bySlug(slug); if (!it) return;
    clearTimeout(hTimer); if (vCleanup) vCleanup();
    var media = $("#mMedia");
    media.classList.toggle("is-reel", !!it.instagram);
    if (it.instagram) {
      media.innerHTML = '<iframe class="ig-embed" src="https://www.instagram.com/reel/' + esc(it.instagram) + '/embed" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen scrolling="no" title="' + esc(it.title) + '"></iframe>';
    } else if (isFilm(it) && it.youtube) {
      media.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(it.youtube) + '?autoplay=1&rel=0&playsinline=1&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen title="' + esc(it.title) + '"></iframe>';
    } else if (it.images && it.images.length) {
      buildSlides(media, it.images);
    } else {
      media.innerHTML = '<img class="m-art" alt="" src="' + art(it) + '">';
    }
    $("#mKind").textContent = it._rail.title;
    $("#m-title").textContent = it.title;
    $("#mMeta").textContent = it.meta || it.sub;
    $("#mStory").textContent = it.story || "";
    $("#mLogline").textContent = "";
    var ytIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>';
    var linkHtml = [];
    if (it.youtube) linkHtml.push('<a class="btn btn-ghost" href="https://www.youtube.com/watch?v=' + esc(it.youtube) + '" target="_blank" rel="noreferrer">' + ytIcon + " Watch on YouTube</a>");
    if (it.instagram) linkHtml.push('<a class="btn btn-ghost" href="https://www.instagram.com/reel/' + esc(it.instagram) + '/" target="_blank" rel="noreferrer">Watch on Instagram</a>');
    (it.links || []).forEach(function (l) { linkHtml.push('<a class="btn btn-amber" href="' + esc(l.href) + '" target="_blank" rel="noreferrer">' + esc(l.label) + " ↗</a>"); });
    $("#mLinks").innerHTML = linkHtml.join("");
    $("#mPhoto").innerHTML = it.photo ? '<figure class="modal-photo"><img alt="' + esc(it.photo.alt || "") + '" src="' + esc(it.photo.src) + '" loading="lazy">' + (it.photo.caption ? "<figcaption>" + esc(it.photo.caption) + "</figcaption>" : "") + "</figure>" : "";
    $("#mCast").innerHTML = (it.cast || []).length ? '<details class="cast"><summary>Full cast</summary>' + it.cast.map(function (g) { return "<h4>" + esc(g[0]) + "</h4><ul>" + g[1].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }).join("") + "</details>" : "";
    $("#mCredits").innerHTML = (it.credits || []).map(function (c) { return "<div><dt>" + esc(c[0]) + "</dt><dd>" + esc(c[1]) + "</dd></div>"; }).join("");
    var pool = [], seen = {}; seen[it.title] = 1;
    function addPool(list) { list.forEach(function (x) { if (x.slug !== it.slug && !seen[x.title]) { seen[x.title] = 1; pool.push(x); } }); }
    addPool(it._rail.items.filter(function (x) { return !x.soon; }));
    S.rails.forEach(function (r) { addPool(r.items.filter(function (x) { return x.kind === it.kind && !x.soon; })); });
    S.rails.forEach(function (r) { addPool(r.items.filter(function (x) { return !x.soon; })); });
    pool = pool.slice(0, 4);
    $("#mMoreWrap").hidden = !pool.length;
    $("#mMore").innerHTML = pool.map(function (x) {
      return '<a href="#work/' + x.slug + '" class="card"><div class="card-media"><img alt="" loading="lazy" decoding="async" src="' + art(x, 800, 450) + '"></div><div class="card-info"><span class="card-title">' + esc(x.title) + '</span><span class="card-sub">' + esc(x.sub) + "</span></div></a>";
    }).join("");
    if (!modal.open) { modal.showModal(); document.body.classList.add("lock"); }
    modal.scrollTop = 0;
  }
  function closeWork() { if (modal.open) modal.close(); }
  modal.addEventListener("close", function () {
    $("#mMedia").innerHTML = ""; document.body.classList.remove("lock"); showHero(hIdx);
    if (/^#work\//.test(location.hash)) history.replaceState(null, "", location.pathname + location.search + "#" + (document.querySelector(".rail") ? "films" : "top"));
  });
  modal.addEventListener("click", function (e) { if (e.target === modal) closeWork(); });
  $("#mClose").addEventListener("click", closeWork);
  document.addEventListener("click", function (e) {
    var o = e.target.closest("[data-open]"); if (o) { e.preventDefault(); history.pushState(null, "", "#work/" + o.dataset.open); openWork(o.dataset.open); }
  });
  function route() { setView(); var m = location.hash.match(/^#work\/(.+)$/); if (m) openWork(m[1]); else closeWork(); }
  window.addEventListener("hashchange", route); route();
})();
