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
  var HERO_MS = 11000, hIdx = 0, hTimer = null, hPaused = false;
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
    }).join("") + "</div></div>" +
    '<div class="hero-dots" role="tablist" aria-label="Featured projects">' + feats.map(function (f, i) {
      return '<button role="tab" aria-selected="' + (i === 0) + '" aria-label="' + esc(f.title) + '" class="hero-dot' + (i === 0 ? " active" : "") + '" data-dot="' + i + '" type="button"><span></span></button>';
    }).join("") + "</div></div>";

  function showHero(i) {
    hIdx = (i + feats.length) % feats.length;
    hero.querySelectorAll(".hero-copy").forEach(function (e, k) { e.classList.toggle("on", k === hIdx); e.setAttribute("aria-hidden", k !== hIdx); if (k !== hIdx) e.setAttribute("inert", ""); else e.removeAttribute("inert"); });
    hero.querySelectorAll(".hero-poster").forEach(function (e, k) { e.classList.toggle("on", k === hIdx); e.tabIndex = k === hIdx ? 0 : -1; });
    hero.querySelectorAll(".hero-glow img").forEach(function (e, k) { e.classList.toggle("on", k === hIdx); });
    hero.querySelectorAll(".hero-dot").forEach(function (e, k) {
      e.classList.remove("active", "done"); void e.offsetWidth;
      if (k < hIdx) e.classList.add("done"); if (k === hIdx) e.classList.add("active");
      e.setAttribute("aria-selected", k === hIdx);
    });
    restartHero();
  }
  function restartHero() { clearTimeout(hTimer); if (!hPaused && feats.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) hTimer = setTimeout(function () { showHero(hIdx + 1); }, HERO_MS); }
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
        return '<a href="#work/' + it.slug + '" class="card"><div class="card-media"><img alt="" loading="lazy" decoding="async" src="' + (r.portrait ? art(it, 450, 800) : art(it, 800, 450)) + '"></div><div class="card-info"><span class="card-title">' + esc(it.title) + '</span><span class="card-sub">' + esc(it.sub) + "</span></div></a>";
      }).join("") + "</div></div></section>";
  }).join("");
  document.querySelectorAll(".rail").forEach(function (rail) {
    var track = $(".rail-track", rail), prev = $('[data-dir="-1"]', rail), next = $('[data-dir="1"]', rail);
    function upd() { prev.disabled = track.scrollLeft < 4; next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; }
    [prev, next].forEach(function (b) { b.addEventListener("click", function () { track.scrollBy({ left: +b.dataset.dir * track.clientWidth * 0.8, behavior: "smooth" }); }); });
    track.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
  });

  /* ---------- brands marquee ---------- */
  var brandHtml = S.brands.map(function (b) {
    var inner = b.logo ? '<img alt="' + esc(b.name) + '" class="mono-logo"' + (b.height ? ' style="height:' + (+b.height) + 'px"' : "") + ' src="' + esc(b.logo) + '">' : '<span class="brand-text">' + esc(b.name) + "</span>";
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
    var opts = function (list) { return list.map(function (o) { return "<option>" + esc(o) + "</option>"; }).join(""); };
    $("#creator").innerHTML =
      '<header class="cr-top"><div class="container"><a href="#top" class="cr-back"><span aria-hidden="true">←</span><span class="logo" aria-hidden="true"></span><span>Full portfolio</span></a><a href="#creator-brief" class="btn btn-amber nav-cta">Work with me</a></div></header>' +
      '<section class="cr-hero"><div class="container cr-hero-grid"><div><div class="eyebrow">' + esc(C.eyebrow) + "</div><h1>" + esc(C.heading) + "</h1><p class=\"cr-lead\">" + esc(C.text) + '</p><div class="cr-cards">' +
        '<a class="cr-card" href="' + esc(igUrl) + '" target="_blank" rel="noreferrer"><span class="mono">Instagram</span><b>@' + esc(S.instagram) + '</b></a>' +
        '<a class="cr-card" href="mailto:' + esc(S.email) + '"><span class="mono">Email</span><b>' + esc(S.email) + '</b></a>' +
        (S.phone ? '<a class="cr-card" href="' + telHref + '"><span class="mono">Phone</span><b>' + esc(phoneShow) + '</b></a>' : "") +
        '<div class="cr-card"><span class="mono">Brands &amp; clients</span><b>' + S.brands.length + "</b></div></div>" +
        '<div class="cr-actions"><a class="btn btn-amber" href="#creator-brief">Send a brief</a><a class="btn btn-ghost" href="#films">See my films</a></div><div class="cr-partner">' + partnerPill() + '</div></div>' +
        '<figure class="portrait" style="margin:0">' + portraitHtml + "</figure></div></section>" +
      '<section class="cr-sec"><div class="container"><div class="eyebrow">' + esc(C.coverEyebrow) + "</div><h2>" + esc(C.coverHeading) + '</h2><div class="services">' + cover + "</div></div></section>" +
      spec +
      '<section class="cr-sec"><div class="container cr-formats"><div><div class="eyebrow">' + esc(C.formatsEyebrow) + "</div><h2>" + esc(C.formatsHeading) + "</h2><ul class=\"cr-list\">" + C.formats.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul></div>" + rate + "</div></section>" +
      '<section class="cr-sec"><div class="container"><ol class="process">' + S.process.map(function (p, i) { return '<li><span class="mono">Step ' + (i + 1) + "</span><b>" + esc(p[0]) + "</b><p>" + esc(p[1]) + "</p></li>"; }).join("") + "</ol></div></section>" +
      '<section class="cr-sec cr-brief" id="creator-brief"><div class="container contact-grid"><div class="contact-side"><div class="eyebrow">' + esc(C.briefEyebrow) + "</div><h2>" + esc(C.briefHeading) + "</h2><p>" + esc(C.briefText) + '</p><div class="direct"><span class="mono" style="color:var(--fg-3)">Or email</span><div class="direct-row"><a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a></div>" + (S.phone ? '<div class="direct-row"><a href="' + telHref + '">Call ' + esc(phoneShow) + "</a></div>" : "") + "</div></div>" +
        '<form class="form" id="briefForm" novalidate>' +
        '<div class="field"><label for="b-brand">Brand or company</label><input id="b-brand" class="input" name="brand" placeholder="Brand name" autocomplete="organization"></div>' +
        '<div class="field"><label for="b-project">Project</label><input id="b-project" class="input" name="project" placeholder="What should I make?"></div>' +
        '<div class="field"><label for="b-name">Your name</label><input id="b-name" class="input" name="name" required autocomplete="name" placeholder="Your name"></div>' +
        '<div class="field"><label for="b-email">Email</label><input id="b-email" class="input" name="email" type="email" required autocomplete="email" placeholder="you@brand.com"></div>' +
        '<div class="field"><label for="b-need">What do you need?</label><select id="b-need" class="input" name="need">' + opts(["Film", "Photography", "Brand design", "A mix of these", "Not sure yet"]) + "</select></div>" +
        '<div class="field"><label for="b-count">How many pieces?</label><select id="b-count" class="input" name="count">' + opts(["One", "2 to 3", "4 to 6", "A series or ongoing"]) + "</select></div>" +
        '<div class="field full"><label for="b-brief">The brief</label><textarea id="b-brief" name="message" class="input" required placeholder="What\'s the story, and where will it be seen?"></textarea></div>' +
        '<div class="field"><label for="b-budget">Budget</label><div class="prefix"><span>' + esc(S.contact.currency) + '</span><input id="b-budget" class="input" inputmode="numeric" name="budget" placeholder="' + esc(S.contact.budgetPlaceholder) + '"></div></div>' +
        '<div class="field"><label for="b-timeline">Timeline <em>(optional)</em></label><input id="b-timeline" class="input" name="timeline" placeholder="e.g. Live by March"></div>' +
        '<div class="form-foot"><button class="btn btn-amber" type="submit" id="briefBtn">Send brief</button><span class="form-note" id="briefNote">' + esc(C.briefNote) + "</span></div></form></div></section>" +
      '<footer class="cr-foot"><div class="container"><span>© ' + new Date().getFullYear() + " " + esc(S.name) + '</span><nav aria-label="Creator footer"><a href="#top">Full portfolio</a><a href="' + esc(igUrl) + '" target="_blank" rel="noreferrer">Instagram</a><a href="mailto:' + esc(S.email) + '">Email</a>' + (S.phone ? '<a href="' + telHref + '">Call</a>' : "") + '</nav></div></footer>';
    $("#briefForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target;
      if (!f.checkValidity()) { f.reportValidity(); return; }
      var d = new FormData(f);
      var body = "Name: " + d.get("name") + "\nEmail: " + d.get("email") + "\nBrand: " + (d.get("brand") || "—") + "\nProject: " + (d.get("project") || "—") + "\nNeeds: " + d.get("need") + "\nPieces: " + d.get("count") + "\nBudget: " + S.contact.currency + " " + (d.get("budget") || "—") + "\nTimeline: " + (d.get("timeline") || "—") + "\n\n" + d.get("message");
      deliver(f, $("#briefNote"), $("#briefBtn"), d, "Brief from " + d.get("name") + (d.get("brand") ? " (" + d.get("brand") + ")" : ""), body);
    });
  }

  /* ---------- which page: portfolio or creator ---------- */
  function setView() {
    var cr = !!C && /^#creator/.test(location.hash), was = document.body.classList.contains("view-creator");
    document.body.classList.toggle("view-creator", cr);
    if (cr !== was) {
      var id = decodeURIComponent(location.hash.slice(1)), t = id && id !== "creator" && !/^work\//.test(id) ? document.getElementById(id) : null;
      if (t) t.scrollIntoView({ behavior: "instant" }); else window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  /* ---------- project modal (#work/slug) ---------- */
  var modal = $("#modal");
  function openWork(slug) {
    var it = bySlug(slug); if (!it) return;
    var media = $("#mMedia");
    media.classList.toggle("is-reel", !!it.instagram);
    if (it.instagram) {
      media.innerHTML = '<iframe class="ig-embed" src="https://www.instagram.com/reel/' + esc(it.instagram) + '/embed" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen scrolling="no" title="' + esc(it.title) + '"></iframe>';
    } else if (isFilm(it) && it.youtube) {
      media.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(it.youtube) + '?autoplay=1&rel=0&playsinline=1&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen title="' + esc(it.title) + '"></iframe>';
    } else if (it.images && it.images.length) {
      media.innerHTML = '<div class="gallery">' + it.images.map(function (src) { return '<img loading="lazy" alt="" src="' + esc(src) + '">'; }).join("") + "</div>";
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
    $("#mCredits").innerHTML = (it.credits || []).map(function (c) { return "<div><dt>" + esc(c[0]) + "</dt><dd>" + esc(c[1]) + "</dd></div>"; }).join("");
    if (!modal.open) { modal.showModal(); document.body.classList.add("lock"); }
    modal.scrollTop = 0;
  }
  function closeWork() { if (modal.open) modal.close(); }
  modal.addEventListener("close", function () {
    $("#mMedia").innerHTML = ""; document.body.classList.remove("lock");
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
