/* Scroll story: a 3D camera that spins, comes apart and shows photos and films on its screen.
   Build:  npx esbuild src/intro3d.js --bundle --minify --format=iife --outfile=intro3d.js  */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const root = document.getElementById("lx");
const S = window.SITE;
if (root && S) start();

function start() {
  /* one chapter for each photo or film shown on the camera's screen; the words come from content.js */
  const all = {}; S.rails.forEach((r) => r.items.forEach((it) => (all[it.slug] = it)));
  const short = (t) => { t = String(t || "").split("\n")[0]; if (t.length <= 210) return t; const c = t.slice(0, 210); return c.slice(0, c.lastIndexOf(" ")) + "…"; };
  const film = (slug) => { const it = all[slug]; return it && { slug, name: it.title, tag: it.sub, text: short(it.story || it.logline), src: it.image || "https://i.ytimg.com/vi/" + it.youtube + "/maxresdefault.jpg" }; };
  const photo = (file) => { const set = all["detty-december-photos"], m = set && set.images.find((x) => x.src === file); return m && { slug: set.slug, name: m.name, tag: "Photograph · Detty December", text: short(m.bio || set.logline), src: m.src }; };
  const sol = all["sol-fest-2026-photos"];
  const CH = [
    film("detty-december-film"),
    photo("assets/detty-wizkid-1.webp"),
    photo("assets/detty-uncle-waffles.webp"),
    film("terms-of-the-king"),
    photo("assets/detty-azeezah-1.webp"),
    photo("assets/detty-leemckrazy-1.webp"),
    film("most-wanted-highlight"),
    sol && { slug: sol.slug, name: sol.title, tag: "Photograph · " + sol.meta.split(" · ")[1], text: short(sol.story), src: sol.image },
    film("aflewo-2026"),
    film("wedding-film")
  ].filter(Boolean);

  const $ = (q) => root.querySelector(q);
  const track = $(".lx-track"), stage = $(".lx-stage"), title = $(".lx-title"), card = $(".lx-card"),
        outro = $(".lx-outro"), bar = $(".lx-prog i");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: $("canvas"), antialias: !window.LITE, alpha: true, powerPreference: "high-performance" }); }
  catch (e) {
    root.classList.add("nogl");
    $(".lx-fallback").innerHTML = CH.map((c) => "<li><b>" + c.name + "</b><p>" + c.text + "</p></li>").join("");
    return;
  }
  let ratio = Math.min(devicePixelRatio || 1, window.LITE ? 1 : 1.75), slow = 0, frames = 0;
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  /* soft studio lighting: key, fill, and two edge lights that keep a hint of the site colours */
  const light = (color, power, x, y, z) => { const l = new THREE.DirectionalLight(color, power); l.position.set(x, y, z); scene.add(l); };
  light(0xfff6e8, 2.6, 4, 6, 7); light(0xdfe8ff, 0.9, -6, 1, 4); light(0xf2dcb0, 2.2, -6, 3, -5); light(0xb8697f, 0.9, 6, -3, -3);
  light(0xffffff, 1.1, -2, 5, -6);

  /* ---------- materials and painted textures ---------- */
  const M = (color, metalness, roughness, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, metalness, roughness }, extra));
  function canvas(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); return c; }
  function paint(w, h, fn) { const t = new THREE.CanvasTexture(canvas(w, h, fn)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
  /* grain for bump maps: fine paint speckle and pebbled leather */
  function grain(n, rMin, rMax, rx, ry) {
    const t = new THREE.CanvasTexture(canvas(256, 256, (g, W, H) => {
      g.fillStyle = "#808080"; g.fillRect(0, 0, W, H);
      for (let i = 0; i < n; i++) { const x = Math.random() * W, y = Math.random() * H, r = rMin + Math.random() * (rMax - rMin), l = Math.random() < 0.5 ? 40 : 215;
        const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(" + l + "," + l + "," + l + ",.9)"); gr.addColorStop(1, "rgba(" + l + "," + l + "," + l + ",0)");
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    }));
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
  }
  const speckle = grain(2600, 1, 2.6, 4, 4);
  const leather = (() => { /* pebbled leatherette: packed rounded cells with creases between them */
    const t = new THREE.CanvasTexture(canvas(512, 512, (g, W, H) => {
      g.fillStyle = "#303030"; g.fillRect(0, 0, W, H);
      const n = 34, c = W / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = (i + 0.2 + Math.random() * 0.6) * c, y = (j + 0.2 + Math.random() * 0.6) * c, r = c * (0.55 + Math.random() * 0.2);
        const gr = g.createRadialGradient(x - r * 0.2, y - r * 0.2, 0, x, y, r); gr.addColorStop(0, "#e8e8e8"); gr.addColorStop(0.7, "#a8a8a8"); gr.addColorStop(1, "rgba(60,60,60,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    }));
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 2.5); return t;
  })();
  const magnesium = () => M(0x45464b, 0.66, 0.5, { bumpMap: speckle, bumpScale: 0.3 });
  magnesium.seam = () => M(0x0b0b0c, 0.3, 0.7);
  const black = () => M(0x151517, 0.4, 0.5, { bumpMap: speckle, bumpScale: 0.35 }), satin = () => M(0x232327, 0.75, 0.32),
        rubber = () => M(0x111113, 0.05, 0.78), grip = () => M(0x121214, 0.12, 0.66, { bumpMap: leather, bumpScale: 4 }),
        steel = () => M(0xc3c6cc, 1, 0.22), brushed = () => M(0x9a9ea6, 1, 0.38), gold = () => M(0xd9b36a, 1, 0.26),
        copper = () => M(0xc07435, 1, 0.34), red = () => M(0xa5101c, 0.35, 0.3), hole = () => M(0x050506, 0.2, 0.9);
  const glass = () => new THREE.MeshPhysicalMaterial({ color: 0x1c2a40, metalness: 0.25, roughness: 0.025, transparent: true, opacity: 0.42, clearcoat: 1, clearcoatRoughness: 0.02,
    iridescence: 0.85, iridescenceIOR: 1.55, iridescenceThicknessRange: [180, 520], envMapIntensity: 3.2, depthWrite: false });
  /* crisp printed lettering */
  const label = (text, w, h, color) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false,
    map: paint(512, Math.max(32, Math.round(512 * h / w)), (g, W, H) => { g.fillStyle = color || "#d9d6cf"; g.font = "800 " + Math.round(H * 0.82) + "px Manrope, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, W / 2, H / 2 + H * 0.04, W * 0.97); }) }));
  const pcb = () => M(0xffffff, 0.4, 0.42, { map: paint(1024, 640, (g, W, H) => {
    g.fillStyle = "#0b3b2a"; g.fillRect(0, 0, W, H); g.strokeStyle = "#2c8a62"; g.lineWidth = 2;
    for (let i = 0; i < 190; i++) { let x = Math.random() * W, y = Math.random() * H; g.beginPath(); g.moveTo(x, y); x += (Math.random() - 0.5) * 220; g.lineTo(x, y); const d = (Math.random() - 0.5) * 60; g.lineTo(x + d, y + Math.abs(d)); g.stroke(); }
    g.fillStyle = "#cdae6c"; for (let i = 0; i < 420; i++) { g.beginPath(); g.arc(Math.random() * W, Math.random() * H, 2.5, 0, 7); g.fill(); }
    g.fillStyle = "rgba(255,255,255,.55)"; g.font = "14px monospace"; for (let i = 0; i < 60; i++) g.fillText((i % 2 ? "C" : "R") + (100 + i), Math.random() * W, Math.random() * H); }) });

  /* ---------- geometry helpers ---------- */
  const mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); return m; };
  const box = (w, h, d, r, mat, x, y, z) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat, x, y, z);
  /* cylinder along the lens axis (z), and along the vertical (y) */
  const cyl = (r, len, mat, x, y, z, seg) => { const m = mesh(new THREE.CylinderGeometry(r, r, len, seg || 56), mat, x, y, z); m.rotation.x = Math.PI / 2; return m; };
  const post = (r, len, mat, x, y, z, seg) => mesh(new THREE.CylinderGeometry(r, r, len, seg || 48), mat, x, y, z);
  const tube = (ro, ri, len, mat, z) => {
    const pts = [[ri, -len / 2], [ro - 0.025, -len / 2], [ro, -len / 2 + 0.025], [ro, len / 2 - 0.025], [ro - 0.025, len / 2], [ri, len / 2], [ri, -len / 2]].map((p) => new THREE.Vector2(p[0], p[1]));
    const m = mesh(new THREE.LatheGeometry(pts, 96), mat, 0, 0, z); m.rotation.x = Math.PI / 2; return m;
  };
  const torus = (r, t, mat, x, y, z) => mesh(new THREE.TorusGeometry(r, t, 14, 96), mat, x, y, z);
  /* grip ribs around a ring */
  const knurl = (group, r, len, n, mat, z, w) => {
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(w || 0.032, 0.03, len), mat, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; o.position.set(Math.cos(a) * r, Math.sin(a) * r, z); o.rotation.z = a + Math.PI / 2; o.updateMatrix(); inst.setMatrixAt(i, o.matrix); }
    group.add(inst);
  };
  /* printing wrapped round a barrel */
  const band = (r, len, words, z, color) => {
    const m = mesh(new THREE.CylinderGeometry(r, r, len, 96, 1, true), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false,
      map: paint(2048, 64, (g, W, H) => { g.fillStyle = color || "#e6e2d8"; g.font = "800 40px Manrope, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; words.forEach((t, i) => g.fillText(t, (i + 0.5) * W / words.length, H / 2)); }) }), 0, 0, z);
    m.rotation.x = Math.PI / 2; return m;
  };
  /* a real lens element: two curved faces and a ground edge */
  const element = (R, front, back, edge, z) => {
    const pts = [], n = 28;
    for (let i = 0; i <= n; i++) { const r = R * i / n; pts.push(new THREE.Vector2(r, -edge / 2 - back * (1 - (r / R) ** 2))); }
    for (let i = n; i >= 0; i--) { const r = R * i / n; pts.push(new THREE.Vector2(r, edge / 2 + front * (1 - (r / R) ** 2))); }
    const m = mesh(new THREE.LatheGeometry(pts, 96), glass(), 0, 0, z); m.rotation.x = Math.PI / 2; return m;
  };
  const screwHead = (r) => { const g = new THREE.Group(); g.add(cyl(r, 0.035, steel(), 0, 0, 0, 24), mesh(new THREE.BoxGeometry(r * 1.2, r * 0.26, 0.012), hole(), 0, 0, 0.022), mesh(new THREE.BoxGeometry(r * 0.26, r * 1.2, 0.012), hole(), 0, 0, 0.022)); return g; };

  /* a machined push button facing +y: recess, bright collar, chamfered cap with a shallow dome */
  const keyCap = (r, mat) => {
    const g = new THREE.Group();
    const prof = [[0, 0], [r, 0], [r, 0.05], [r * 0.9, 0.072], [r * 0.6, 0.082], [0, 0.086]].map((p) => new THREE.Vector2(p[0], p[1]));
    g.add(post(r * 1.34, 0.022, hole(), 0, 0.004, 0), torus(r * 1.2, r * 0.085, satin(), 0, 0.018, 0).rotateX(Math.PI / 2), mesh(new THREE.LatheGeometry(prof, 48), mat || satin()));
    return g;
  };
  /* printed legend lying on a face that looks up */
  const legend = (group, text, w, h, x, y, z, color) => { const l = label(text, w, h, color); l.position.set(x, y, z); l.rotation.set(-Math.PI / 2, 0, Math.PI); group.add(l); return l; };

  /* ---------- the camera: a compact cinema body with a standard zoom ---------- */
  const rig = new THREE.Group(); scene.add(rig);
  const parts = [], shellGroups = [];
  function part(id, explode, shell) {
    const g = new THREE.Group(); rig.add(g);
    parts.push({ id, g, explode: new THREE.Vector3(...explode) }); if (shell) shellGroups.push(g); return g;
  }
  const LY = -0.12; /* lens axis height */
  const lensPart = (id, ez, ex) => { const g = part(id, [ex || 0, 0, ez]); const inner = new THREE.Group(); inner.position.y = LY; g.add(inner); return inner; };

  /* filter ring and hood */
  let g = lensPart("hood", 3.9);
  g.add(tube(1.02, 0.86, 0.22, black(), 2.47), torus(0.9, 0.012, satin(), 0, 0, 2.58), torus(0.87, 0.008, satin(), 0, 0, 2.585), band(1.022, 0.1, ["DO CINE", "24-70", "1:2.8", "Ø82", "DO CINE", "24-70", "1:2.8", "Ø82"], 2.47));
  g = lensPart("front", 3.15);
  g.add(element(0.8, 0.2, 0.03, 0.05, 2.25), tube(0.86, 0.79, 0.1, satin(), 2.25));
  /* focus ring and its motor */
  g = lensPart("focus", 2.45);
  g.add(tube(1.0, 0.88, 0.5, black(), 1.92)); knurl(g, 1.005, 0.42, 132, rubber(), 1.92, 0.026);
  g = lensPart("group", 1.85);
  g.add(element(0.68, 0.11, -0.04, 0.06, 1.76), element(0.6, -0.04, 0.1, 0.08, 1.58), element(0.52, 0.07, 0.07, 0.04, 1.42), tube(0.74, 0.68, 0.07, brushed(), 1.76), tube(0.66, 0.6, 0.07, brushed(), 1.58), tube(0.58, 0.52, 0.06, brushed(), 1.42));
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; g.add(cyl(0.022, 0.5, steel(), Math.cos(a) * 0.76, Math.sin(a) * 0.76, 1.6, 12)); }
  g = lensPart("motor", 1.3);
  g.add(tube(0.82, 0.7, 0.1, black(), 1.33));
  for (let i = 0; i < 26; i++) g.add(torus(0.76, 0.011, copper(), 0, 0, 1.18 + i * 0.0052));
  g.add(box(0.34, 0.2, 0.2, 0.03, brushed(), 0.58, 0.58, 1.27), cyl(0.07, 0.12, gold(), 0.58, 0.58, 1.43, 20));
  /* aperture: eleven blades */
  g = lensPart("aperture", 0.8);
  g.add(tube(0.84, 0.66, 0.08, satin(), 1.1)); knurl(g, 0.845, 0.05, 60, black(), 1.1, 0.03);
  const blades = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2, sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.quadraticCurveTo(0.34, 0.04, 0.55, 0.34); sh.lineTo(0.16, 0.44); sh.quadraticCurveTo(0.02, 0.24, 0, 0);
    const pivot = new THREE.Group(); pivot.position.set(Math.cos(a) * 0.67, Math.sin(a) * 0.67, 1.14 + i * 0.003);
    pivot.add(mesh(new THREE.ShapeGeometry(sh), M(0x1f2025, 0.95, 0.34, { side: THREE.DoubleSide })), post(0.018, 0.02, steel(), 0, 0, 0, 8));
    pivot.userData.a = a; g.add(pivot); blades.push(pivot);
  }
  /* lens electronics: ring board with flex cable */
  g = lensPart("ring", 0.45);
  const rb = mesh(new THREE.RingGeometry(0.5, 0.84, 72, 1, 0.35, 5.6), pcb(), 0, 0, 0.9); rb.material.side = THREE.DoubleSide; g.add(rb);
  for (let i = 0; i < 34; i++) { const a = 0.45 + i * 0.16, r = i % 2 ? 0.6 : 0.73; const c = box(0.09, 0.06, 0.035, 0.008, i % 5 ? black() : gold(), Math.cos(a) * r, Math.sin(a) * r, 0.93); c.rotation.z = a; g.add(c); }
  g.add(box(0.16, 0.22, 0.012, 0.004, copper(), 0.02, -0.72, 0.9));
  /* zoom ring, switches and barrel */
  g = lensPart("barrel", 0.12);
  g.add(tube(0.96, 0.85, 0.58, black(), 1.37)); knurl(g, 0.965, 0.34, 110, rubber(), 1.46, 0.033);
  g.add(band(0.968, 0.1, ["70", "50", "35", "24", "·", "·", "·", "·", "·", "·", "·", "·"], 1.17), torus(0.962, 0.008, gold(), 0, 0, 1.66),
    tube(0.93, 0.83, 0.32, black(), 0.89), band(0.933, 0.09, ["IRIS 2.8", "4", "5.6", "8", "11", "16", "22", "A", "·", "·", "·", "·"], 0.83));
  const lensSwitch = new THREE.Group(); lensSwitch.position.set(0.94, 0, 0.94);
  lensSwitch.add(box(0.06, 0.34, 0.18, 0.02, satin(), 0, 0, 0), box(0.07, 0.11, 0.11, 0.02, brushed(), 0.02, 0.07, 0)); g.add(lensSwitch);
  const afmf = label("AF  MF", 0.3, 0.07); afmf.position.set(0.978, -0.22, 0.94); afmf.rotation.y = Math.PI / 2; g.add(afmf);
  g.add(box(0.2, 0.17, 0.06, 0.025, red(), 0, 0.955, 1.0));
  const badge = label("DO", 0.16, 0.11, "#fff"); badge.position.set(0, 0.995, 1.0); badge.rotation.x = -Math.PI / 2; g.add(badge);
  /* bayonet mount with contacts */
  g = lensPart("mount", -0.02);
  g.add(tube(1.04, 0.83, 0.08, steel(), 0.66), tube(0.9, 0.84, 0.07, brushed(), 0.72));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.RingGeometry(0.76, 0.85, 24, 1, i * 2.094 + 0.3, 0.8), steel(), 0, 0, 0.755));
  for (let i = 0; i < 10; i++) g.add(box(0.045, 0.075, 0.02, 0.006, gold(), Math.cos(4.3 + i * 0.09) * 0.8, Math.sin(4.3 + i * 0.09) * 0.8, 0.765));
  [0.4, 1.9, 3.4, 4.0, 5.4, 6.0].forEach((a) => { const s = screwHead(0.035); s.position.set(Math.cos(a) * 0.97, Math.sin(a) * 0.97, 0.71); g.add(s); });

  /* ---------- body shell ---------- */
  const front = part("shell", [0, 0, -0.55], true);
  front.add(box(3.7, 2.1, 0.62, 0.11, magnesium(), 0, -0.02, 0.21), box(0.92, 2.14, 0.78, 0.3, grip(), -1.43, -0.04, 0.6), torus(1.12, 0.055, satin(), 0, LY, 0.53), torus(1.07, 0.02, steel(), 0, LY, 0.545),
    cyl(0.15, 0.06, satin(), 1.45, -0.7, 0.54), cyl(0.09, 0.08, red(), 1.45, -0.7, 0.56), box(0.34, 0.09, 0.02, 0.008, red(), -1.45, 0.66, 1.0),
    box(0.3, 0.3, 0.06, 0.02, satin(), 0.98, 0.78, 0.52), cyl(0.07, 0.05, hole(), 0.98, 0.78, 0.55));
  const badgeF = label("DAVYNE", 0.66, 0.15, "#e9e4d8"); badgeF.position.set(1.36, 0.8, 0.53); front.add(badgeF);
  const ff = label("FULL FRAME", 0.6, 0.1); ff.position.set(1.34, -0.95, 0.53); front.add(ff);
  [[1.66, 0.45], [-0.82, -0.92], [0.82, -0.92]].forEach((s) => { const sc = screwHead(0.04); sc.position.set(s[0], s[1], 0.525); front.add(sc); });
  /* sides: ports on one, card door and vents on the other */
  const ports = new THREE.Group(); ports.position.set(1.86, 0, 0); ports.rotation.y = Math.PI / 2; front.add(ports);
  ports.add(box(0.74, 1.5, 0.04, 0.02, black(), -0.02, -0.12, 0), box(0.2, 0.46, 0.05, 0.02, steel(), -0.18, -0.34, 0.02), box(0.12, 0.38, 0.05, 0.01, hole(), -0.18, -0.34, 0.035),
    torus(0.085, 0.022, red(), 0.17, 0.3, 0.035), cyl(0.06, 0.02, hole(), 0.17, 0.3, 0.03), torus(0.085, 0.022, brushed(), 0.17, -0.02, 0.035), cyl(0.06, 0.02, hole(), 0.17, -0.02, 0.03));
  for (let i = 0; i < 11; i++) ports.add(box(0.24, 0.022, 0.03, 0.008, hole(), 0.2, -0.3 - i * 0.052, 0.025));
  const hdmi = label("HDMI", 0.22, 0.08); hdmi.position.set(-0.18, 0.0, 0.03); ports.add(hdmi);
  [["MIC", 0.17, 0.44], ["PHONES", 0.17, 0.12], ["USB-C  PD", 0.05, -0.93]].forEach((t) => { const l = label(t[0], 0.28, 0.055); l.position.set(t[1], t[2], 0.03); ports.add(l); });
  [-0.12, 0.14].forEach((x) => ports.add(box(0.2, 0.09, 0.03, 0.04, steel(), x, -0.79, 0.022), box(0.15, 0.045, 0.03, 0.02, hole(), x, -0.79, 0.032), box(0.1, 0.012, 0.012, 0.004, black(), x, -0.79, 0.047)));
  [[-0.33, 0.57], [0.3, 0.57], [-0.33, -0.83], [0.3, -0.83]].forEach((q) => { const sc = screwHead(0.022); sc.position.set(q[0], q[1], 0.028); ports.add(sc); });
  [-1.87, 1.87].forEach((x) => { const lug = torus(0.11, 0.028, steel(), x, 0.82, -0.05); lug.rotation.y = Math.PI / 2; front.add(lug); });
  /* card bay with two slots, behind a hinged door */
  front.add(box(0.03, 1.22, 0.56, 0.01, black(), -1.853, -0.15, -0.16));
  [0.13, -0.43].forEach((y, n) => {
    front.add(box(0.03, 0.5, 0.09, 0.01, hole(), -1.868, y, -0.16), box(0.02, 0.56, 0.014, 0.003, brushed(), -1.874, y, -0.098), box(0.02, 0.56, 0.014, 0.003, brushed(), -1.874, y, -0.222));
    const l = label(n ? "B" : "A", 0.09, 0.1); l.position.set(-1.872, y, 0.02); l.rotation.y = -Math.PI / 2; front.add(l);
  });
  const door = part("door", [0, 0, 0], true), doorHinge = new THREE.Group(); doorHinge.position.set(-1.89, -0.15, -0.46); door.add(doorHinge);
  doorHinge.add(box(0.045, 1.3, 0.62, 0.02, magnesium(), 0, 0, 0.31), box(0.02, 1.16, 0.48, 0.008, rubber(), 0.028, 0, 0.31), post(0.035, 1.3, satin(), 0, 0, 0, 20));
  const cardsTag = label("CARD", 0.3, 0.085); cardsTag.position.set(-0.026, 0, 0.32); cardsTag.rotation.y = -Math.PI / 2; doorHinge.add(cardsTag);
  for (let i = 0; i < 9; i++) front.add(box(0.03, 0.028, 0.34, 0.008, hole(), -1.86, 0.62 + i * 0.045 - 0.02, 0.15));

  /* rear plate and controls (seen from behind, the grip is on the right) */
  const rear = part("rear", [0, 0, -1.45], true);
  rear.add(box(3.66, 2.06, 0.3, 0.09, magnesium(), 0, -0.02, -0.38), box(0.24, 1.9, 0.12, 0.05, grip(), -1.73, -0.05, -0.53));
  const printed = (text, w, h, u, y, z, color) => { const l = label(text, w, h, color); l.position.set(-u, y, z); l.rotation.y = Math.PI; rear.add(l); };
  const button = (u, y, r, text, inner) => { const k = keyCap(r); k.position.set(-u, y, -0.535); k.rotation.x = -Math.PI / 2; rear.add(k); if (text) printed(text, r * (text.length > 1 ? 1.5 : 0.85), r * (text.length > 1 ? 0.55 : 1.05), u, y, -0.624, inner); };
  /* power switch, MODE, MENU, thumb dial */
  rear.add(box(0.46, 0.2, 0.06, 0.09, black(), 1.42, 0.78, -0.55), box(0.2, 0.15, 0.08, 0.04, brushed(), 1.48, 0.78, -0.58));
  printed("ON · OFF", 0.4, 0.07, -1.42, 0.93, -0.535);
  [[-0.82, "MODE"], [0.3, "MENU"]].forEach((b) => { rear.add(box(0.42, 0.17, 0.08, 0.07, satin(), -b[0], 0.78, -0.56)); printed(b[1], 0.32, 0.085, b[0], 0.78, -0.605); });
  rear.add(box(0.5, 0.035, 0.03, 0.01, hole(), 0.28, 0.78, -0.535));
  const thumb = new THREE.Group(); thumb.position.set(-1.08, 0.82, -0.55); thumb.rotation.z = Math.PI / 2; rear.add(thumb);
  thumb.add(post(0.14, 0.4, satin(), 0, 0, 0, 48)); for (let i = 0; i < 9; i++) thumb.add(post(0.152, 0.018, black(), 0, -0.17 + i * 0.043, 0, 48));
  printed("FOCUS MAG", 0.42, 0.065, 1.32, 0.6, -0.535);
  button(1.32, 0.42, 0.11, "5"); button(1.32, 0.12, 0.11, "Fn");
  /* control wheel */
  rear.add(cyl(0.3, 0.06, black(), -1.32, -0.36, -0.555), cyl(0.2, 0.1, satin(), -1.32, -0.36, -0.58), cyl(0.09, 0.14, brushed(), -1.32, -0.36, -0.6));
  const wheel = new THREE.Group(); wheel.position.set(-1.32, -0.36, 0); rear.add(wheel); knurl(wheel, 0.205, 0.09, 44, black(), -0.59, 0.014);
  printed("DISP", 0.2, 0.06, 1.32, -0.105, -0.592); printed("SHUTTER", 0.34, 0.058, 1.32, -0.615, -0.592);
  [["ZEBRA", 1.075, Math.PI / 2], ["PEAKING", 1.565, -Math.PI / 2]].forEach((t) => { const l = label(t[0], 0.3, 0.055); l.position.set(-t[1], -0.36, -0.592); l.rotation.set(0, Math.PI, t[2]); rear.add(l); });
  button(1.17, -0.8, 0.1, "▶"); button(1.49, -0.8, 0.1, "4");
  /* multi-selector stick, tally lamp */
  const stick = new THREE.Group(); stick.position.set(-0.7, 0.8, -0.535); stick.rotation.x = -Math.PI / 2; rear.add(stick);
  stick.add(post(0.14, 0.03, black(), 0, 0.01, 0), post(0.055, 0.08, satin(), 0, 0.05, 0), post(0.095, 0.05, rubber(), 0, 0.1, 0));
  for (let i = 0; i < 24; i++) { const a = i * 0.2618; stick.add(post(0.008, 0.012, black(), Math.cos(a) * 0.06, 0.128, Math.sin(a) * 0.06, 6)); }
  rear.add(cyl(0.032, 0.02, red(), 1.68, 0.78, -0.54, 16));
  /* screen hinge */
  [0.28, -0.68].forEach((y) => rear.add(post(0.075, 0.38, black(), 1.58, y, -0.57, 32), post(0.085, 0.05, satin(), 1.58, y, -0.57, 32)));
  [[1.72, 0.95], [-1.72, -0.98], [1.72, -0.98]].forEach((s) => { const sc = screwHead(0.035); sc.position.set(s[0], s[1], -0.535); sc.rotation.y = Math.PI; rear.add(sc); });

  /* the join between the two halves of the body, and the base with its tripod socket */
  [1.035, -1.075].forEach((y) => front.add(box(3.6, 0.012, 0.02, 0.004, magnesium.seam(), 0, y, -0.105)));
  [-1.852, 1.852].forEach((x) => front.add(box(0.012, 1.9, 0.02, 0.004, magnesium.seam(), x, -0.02, -0.105)));
  front.add(box(1.5, 0.05, 0.7, 0.02, black(), 0.35, -1.085, 0.14), post(0.14, 0.035, steel(), 0.0, -1.115, 0.16), post(0.09, 0.04, hole(), 0.0, -1.118, 0.16), post(0.045, 0.035, hole(), 0.42, -1.115, 0.16));
  [0.075, 0.055, 0.035].forEach((r) => front.add(torus(r, 0.005, brushed(), 0.0, -1.14, 0.16).rotateX(Math.PI / 2)));
  const plate = label("DAVYNE CINE  ·  DC-1  ·  NAIROBI", 1.0, 0.07, "#8f8b82"); plate.position.set(0.75, -1.113, 0.36); plate.rotation.x = Math.PI / 2; front.add(plate);

  /* flat top plate: shoe, mounting points, record button, zoom lever */
  const top = part("top", [0, 1.25, 0], true);
  top.add(box(3.5, 0.13, 0.78, 0.05, magnesium(), 0, 1.07, -0.08));
  top.add(box(0.56, 0.06, 0.56, 0.012, black(), 0.1, 1.165, -0.12));
  [-0.19, 0.39].forEach((x) => top.add(box(0.07, 0.08, 0.56, 0.01, brushed(), x, 1.2, -0.12), box(0.13, 0.025, 0.56, 0.008, brushed(), x + (x < 0.1 ? 0.04 : -0.04), 1.245, -0.12)));
  for (let i = 0; i < 9; i++) top.add(box(0.022, 0.015, 0.12, 0.004, gold(), 0.0 + i * 0.025, 1.202, -0.3));
  [[0.95, -0.1], [1.45, -0.1], [-0.55, -0.34]].forEach((h) => top.add(post(0.11, 0.035, steel(), h[0], 1.145, h[1]), post(0.072, 0.04, hole(), h[0], 1.15, h[1]), torus(0.05, 0.008, brushed(), h[0], 1.172, h[1]).rotateX(Math.PI / 2)));
  const rk = keyCap(0.14, red()); rk.position.set(-0.82, 1.14, 0.06); rk.scale.y = 1.25; top.add(rk);
  legend(top, "REC", 0.18, 0.075, -0.82, 1.253, 0.06, "#fff");
  [["1", -1.66, -0.3, "IRIS"], ["2", -1.12, -0.32, "WB"], ["3", -0.82, -0.32, "ISO"]].forEach((b) => { const k = keyCap(0.095); k.position.set(b[1], 1.14, b[2]); top.add(k); legend(top, b[0], 0.07, 0.09, b[1], 1.229, b[2]); legend(top, b[3], 0.17, 0.062, b[1], 1.138, b[2] + 0.19); });
  legend(top, "W", 0.09, 0.09, -1.16, 1.138, 0.3); legend(top, "T", 0.09, 0.09, -1.74, 1.138, 0.3);
  /* threads inside the mounting points, microphone holes, tally lamp, sensor-plane mark */
  [[0.95, -0.1], [1.45, -0.1], [-0.55, -0.34]].forEach((h) => { [0.066, 0.05, 0.034].forEach((r, n) => top.add(torus(r, 0.005, brushed(), h[0], 1.171 - n * 0.002, h[1]).rotateX(Math.PI / 2))); });
  for (let a = 0; a < 6; a++) for (let b = 0; b < 3; b++) top.add(post(0.014, 0.012, hole(), 0.5 + a * 0.042 + (b % 2) * 0.021, 1.137, 0.16 + b * 0.037 + 0.04, 10));
  top.add(post(0.035, 0.02, red(), -0.3, 1.14, 0.24, 20), torus(0.05, 0.007, steel(), -0.3, 1.142, 0.24).rotateX(Math.PI / 2));
  top.add(torus(0.055, 0.007, brushed(), -0.3, 1.14, -0.02).rotateX(Math.PI / 2), box(0.19, 0.006, 0.012, 0.002, brushed(), -0.3, 1.14, -0.02));
  top.add(post(0.3, 0.1, black(), -1.45, 1.17, 0.2), post(0.24, 0.08, satin(), -1.45, 1.25, 0.2), box(0.13, 0.08, 0.26, 0.04, brushed(), -1.45, 1.24, 0.46), post(0.14, 0.07, steel(), -1.45, 1.31, 0.2));
  const dialG = new THREE.Group(); dialG.position.set(-1.45, 1.17, 0.2); dialG.rotation.x = Math.PI / 2; top.add(dialG); knurl(dialG, 0.3, 0.09, 56, rubber(), 0, 0.018);
  const brand = label("DAVYNE  CINE", 0.9, 0.13); brand.position.set(1.22, 1.142, 0.2); brand.rotation.set(-Math.PI / 2, 0, 0); top.add(brand);

  /* ---------- internals ---------- */
  /* cooling fan and heatsink */
  g = part("fan", [0.2, 2.35, -0.3]);
  g.add(box(1.0, 0.78, 0.06, 0.02, brushed(), 0.45, 0.45, -0.17));
  for (let i = 0; i < 17; i++) g.add(box(0.022, 0.7, 0.14, 0.006, brushed(), -0.02 + i * 0.058, 0.45, -0.08));
  const fan = new THREE.Group(); fan.position.set(-0.62, 0.45, -0.1); g.add(fan);
  const duct = tube(0.42, 0.37, 0.16, black(), -0.1); duct.position.set(-0.62, 0.45, -0.1); g.add(duct);
  fan.add(cyl(0.11, 0.12, satin(), 0, 0, 0));
  for (let i = 0; i < 9; i++) { const arm = new THREE.Group(); arm.rotation.z = i * 0.698; const b = box(0.1, 0.25, 0.012, 0.004, black(), 0, 0.23, 0); b.rotation.set(0, 0.55, -0.25); arm.add(b); fan.add(arm); }

  /* sensor on its stabiliser */
  g = part("sensor", [2.6, -0.55, 0.15]);
  g.add(box(1.9, 1.42, 0.07, 0.03, black(), 0, LY, -0.04), box(1.6, 1.16, 0.07, 0.02, brushed(), 0, LY, 0.02), box(1.44, 1.02, 0.05, 0.012, gold(), 0, LY, 0.06),
    box(1.24, 0.84, 0.025, 0.006, new THREE.MeshPhysicalMaterial({ color: 0x141033, metalness: 0.85, roughness: 0.06, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [150, 650], clearcoat: 1 }), 0, LY, 0.095));
  [[-0.82, 0.6], [0.82, 0.6], [-0.82, -0.6], [0.82, -0.6]].forEach((s) => { const sc = screwHead(0.055); sc.position.set(s[0], LY + s[1], 0.02); g.add(sc); });
  [[-0.95, 0], [0.95, 0]].forEach((s) => { for (let i = 0; i < 9; i++) g.add(box(0.14, 0.018, 0.05, 0.006, copper(), s[0], LY - 0.2 + i * 0.048, -0.02)); });
  g.add(box(0.5, 0.2, 0.012, 0.004, copper(), 0, LY - 0.66, -0.02));

  g = part("board", [0.2, -2.25, 1.25]);
  g.add(box(2.6, 1.5, 0.05, 0.015, pcb(), 0.1, -0.15, -0.2));
  const chipAt = (w, h, x, y) => { g.add(box(w, h, 0.07, 0.008, black(), x, y, -0.14)); for (let i = 0; i < Math.floor(w / 0.06); i++) [1, -1].forEach((s) => g.add(box(0.025, 0.06, 0.012, 0.003, steel(), x - w / 2 + 0.045 + i * 0.06, y + s * (h / 2 + 0.025), -0.165))); };
  chipAt(0.66, 0.6, -0.05, -0.1); chipAt(0.36, 0.3, 0.82, 0.22); chipAt(0.3, 0.3, 0.8, -0.5); chipAt(0.5, 0.2, -0.75, 0.3);
  const chip = label("DO ENGINE", 0.52, 0.11, "#c9b88e"); chip.position.set(-0.05, -0.1, -0.102); g.add(chip);
  for (let i = 0; i < 90; i++) g.add(box(0.05, 0.028, 0.03, 0.005, i % 3 ? M(0x8a6b3f, 0.6, 0.4) : black(), -1.1 + Math.random() * 2.4, -0.8 + Math.random() * 1.25, -0.16));
  [[-1.0, -0.45], [1.15, 0.45], [0.3, -0.7]].forEach((c) => g.add(box(0.3, 0.09, 0.08, 0.01, M(0xd9d4c5, 0.1, 0.5), c[0], c[1], -0.14)));

  /* battery: drops out of the base of the grip, then comes forward */
  const texPlane = (w, h, tex) => mesh(new THREE.PlaneGeometry(w, h), M(0xffffff, 0.1, 0.55, { map: tex }));
  const batteryFace = paint(512, 1024, (x, W, H) => {
    x.fillStyle = "#1b1c20"; x.fillRect(0, 0, W, H); x.strokeStyle = "#3a3b40"; x.lineWidth = 6; x.strokeRect(24, 24, W - 48, H - 48);
    x.fillStyle = "#e9e4d8"; x.font = "900 88px Arial"; x.fillText("DAVYNE", 56, 160); x.font = "700 40px Arial"; x.fillText("POWER CELL  DC-Z", 58, 225);
    x.fillStyle = "#3fbf6b"; x.fillRect(56, 270, 130, 130); x.fillStyle = "#0d2414"; x.font = "900 110px Arial"; x.fillText("Z", 88, 374);
    x.fillStyle = "#e9e4d8"; x.font = "900 66px Arial"; x.fillText("2280mAh", 56, 520); x.font = "700 46px Arial"; x.fillText("7.2V   16.4Wh", 56, 590);
    x.fillStyle = "#9b978d"; x.font = "400 30px Arial"; ["Li-ion rechargeable battery pack", "Charge with the matching charger", "Do not open, crush or heat"].forEach((t, i) => x.fillText(t, 56, 690 + i * 46));
    x.fillStyle = "#e9e4d8"; for (let i = 0, p = 56; p < 420; i++) { const w = 3 + (i * 7) % 9; x.fillRect(p, 860, w, 90); p += w + 4 + (i % 3) * 3; } });
  const battery = part("battery", [0, 0, 0]);
  battery.add(box(0.56, 1.12, 0.46, 0.08, M(0x1d1e22, 0.3, 0.5, { bumpMap: speckle, bumpScale: 0.5 }), -1.38, -0.42, 0.15), box(0.4, 0.05, 0.3, 0.01, black(), -1.38, 0.16, 0.15),
    box(0.12, 0.09, 0.47, 0.02, black(), -1.6, -0.93, 0.15), box(0.06, 0.8, 0.05, 0.02, black(), -1.11, -0.42, 0.3));
  for (let i = 0; i < 3; i++) battery.add(box(0.06, 0.04, 0.14, 0.008, gold(), -1.5 + i * 0.12, 0.19, 0.15));
  const bf = texPlane(0.46, 0.92, batteryFace); bf.position.set(-1.664, -0.4, 0.15); bf.rotation.y = -Math.PI / 2; battery.add(bf);
  const bf2 = texPlane(0.46, 0.92, batteryFace); bf2.position.set(-1.38, -0.42, 0.382); battery.add(bf2);
  /* its door in the base, with a latch */
  const lid = part("lid", [0, 0, 0], true), lidHinge = new THREE.Group(); lidHinge.position.set(-1.02, -1.1, 0.15); lid.add(lidHinge);
  lidHinge.add(box(0.74, 0.055, 0.56, 0.02, magnesium(), -0.37, 0, 0), box(0.14, 0.035, 0.22, 0.012, satin(), -0.56, -0.035, 0), post(0.028, 0.56, satin(), 0, 0, 0, 16).rotateX(Math.PI / 2));

  /* two memory cards: each slides out of its slot, then turns to show its face */
  const flash = paint(512, 760, (x, W, H) => {
    x.fillStyle = "#18181c"; x.fillRect(0, 0, W, H); x.fillStyle = "#d4af6a"; x.fillRect(0, 70, W, 150); x.fillStyle = "#141414"; x.font = "900 96px Arial"; x.fillText("DAVYNE", 40, 182);
    x.fillStyle = "#fff"; x.font = "900 150px Arial"; x.fillText("160", 36, 420); x.font = "900 70px Arial"; x.fillText("GB", 320, 420);
    x.font = "700 56px Arial"; x.fillText("CFexpress  A", 40, 540); x.fillText("R 800  W 700 MB/s", 40, 630); x.fillStyle = "#9b978d"; x.font = "400 36px Arial"; x.fillText("cinema grade flash card", 40, 700); });
  const sd = paint(512, 680, (x, W, H) => {
    x.clearRect(0, 0, W, H); x.fillStyle = "#101c38"; x.beginPath(); x.moveTo(0, 0); x.lineTo(W - 110, 0); x.lineTo(W, 110); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    x.fillStyle = "#b3202a"; x.fillRect(0, 430, W, 250); x.fillStyle = "#fff"; x.font = "900 84px Arial"; x.fillText("DAVYNE", 36, 130); x.font = "700 44px Arial"; x.fillText("EXTREME", 38, 195);
    x.font = "900 150px Arial"; x.fillText("64", 36, 380); x.font = "900 66px Arial"; x.fillText("GB", 220, 380); x.font = "700 52px Arial"; x.fillText("SDXC  V90  U3", 36, 530); x.fillText("300 MB/s", 36, 610); });
  const memory = (y, isSd) => {
    const p = part(isSd ? "card2" : "card", [0, 0, 0]), inner = new THREE.Group(); inner.position.set(-1.5, y, -0.16); inner.rotation.y = Math.PI / 2; p.add(inner);
    /* built facing +z; turned so it sits edge-on in the slot */
    inner.add(box(0.44, 0.5, 0.045, 0.012, M(isSd ? 0x101c38 : 0x1a1a1e, 0.25, 0.45), 0, 0, -0.005));
    const face = mesh(new THREE.PlaneGeometry(0.43, isSd ? 0.5 : 0.52), M(0xffffff, 0.1, 0.42, { map: isSd ? sd : flash, transparent: false, alphaTest: 0.5 }), 0, 0, 0.019); inner.add(face);
    for (let i = 0; i < (isSd ? 8 : 12); i++) inner.add(box(isSd ? 0.032 : 0.02, 0.11, 0.006, 0.002, gold(), -0.17 + i * (isSd ? 0.049 : 0.031), isSd ? 0.17 : 0.19, -0.03));
    inner.add(box(0.3, 0.02, 0.012, 0.003, black(), 0, -0.255, 0));
    return { p, inner };
  };
  const cards = [memory(0.13, false), memory(-0.43, true)];

  /* rear screen: photographs and films */
  const SX = 0.36, SY = -0.22; /* screen centre */
  g = part("screen", [0, 0, -2.6]);
  g.add(box(2.24, 1.56, 0.13, 0.05, black(), SX, SY, -0.6), box(2.14, 1.46, 0.025, 0.012, M(0x08080a, 0.6, 0.12), SX, SY, -0.668));
  /* the screen dissolves between pictures: a slow push in, a soft wipe and a warm flare along its edge */
  const U = { tA: { value: null }, tB: { value: null }, cA: { value: new THREE.Vector4(1, 1, 0, 0) }, cB: { value: new THREE.Vector4(1, 1, 0, 0) }, k: { value: 1 } };
  const lcd = new THREE.ShaderMaterial({ uniforms: U, toneMapped: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform sampler2D tA, tB; uniform vec4 cA, cB; uniform float k; varying vec2 vUv;
      void main(){
        float e = k * k * (3.0 - 2.0 * k);
        vec2 c = vUv - 0.5;
        vec3 a = texture2D(tA, (c * (1.0 - 0.14 * e) + 0.5) * cA.xy + cA.zw).rgb;
        vec3 b = texture2D(tB, (c * (0.86 + 0.14 * e) + 0.5) * cB.xy + cB.zw).rgb;
        float x = vUv.x + (vUv.y - 0.5) * 0.3;
        float edge = e * 1.9 - 0.45;
        vec3 col = mix(a, b, 1.0 - smoothstep(edge - 0.28, edge + 0.28, x));
        col *= 1.0 - 0.3 * sin(e * 3.14159);
        col += vec3(1.0, 0.62, 0.25) * exp(-pow((x - edge) * 6.0, 2.0)) * sin(e * 3.14159) * 0.55;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }` });
  const crop = (t, v) => v.set(t.repeat.x, t.repeat.y, t.offset.x, t.offset.y);
  function show(t) {
    if (t === U.tB.value) return;
    U.tA.value = U.tB.value || t; crop(U.tA.value, U.cA.value);
    U.tB.value = t; crop(t, U.cB.value); U.k.value = reduce ? 1 : 0;
  }
  const lcdMesh = mesh(new THREE.PlaneGeometry(1.98, 1.32), lcd, SX, SY, -0.685); lcdMesh.rotation.y = Math.PI; g.add(lcdMesh);
  const loader = new THREE.TextureLoader();
  /* until a picture arrives (or if it cannot load) the screen shows its title */
  const shots = CH.map((c) => paint(600, 400, (x, W, H) => { x.fillStyle = "#15141a"; x.fillRect(0, 0, W, H); x.fillStyle = "#d4af6a"; x.font = "800 34px Manrope, Arial"; x.textAlign = "center"; x.fillText(c.name.slice(0, 32), W / 2, H / 2); }));
  function fill(c, k, src) {
    /* YouTube has no large thumbnail for some videos (it sends a 120px placeholder or an error): use the standard one */
    const backup = src.includes("maxresdefault") && src.replace("maxresdefault", "hqdefault");
    loader.load(src, (tx) => {
      if (backup && tx.image.width <= 120) return fill(c, k, backup);
      tx.colorSpace = THREE.SRGBColorSpace;
      const r = tx.image.width / tx.image.height / 1.5; /* crop to fill the 3:2 screen */
      if (r > 1) { tx.repeat.x = 1 / r; tx.offset.x = (1 - 1 / r) / 2; } else { tx.repeat.y = r; tx.offset.y = (1 - r) / 2; }
      shots[k] = tx;
    }, undefined, () => backup && fill(c, k, backup));
  }
  /* the first two pictures now, the rest once the site is open, so slow networks are not swamped */
  const small = (u) => u.replace(/^assets\/([^/]+\.webp)$/, "assets/sm/$1");
  const fillFrom = (a, b) => CH.slice(a, b).forEach((c, k) => fill(c, a + k, small(c.src)));
  fillFrom(0, 2);
  let rest = false;
  const fillRest = () => { if (!rest) { rest = true; fillFrom(2); } };
  addEventListener("site:ready", () => setTimeout(fillRest, 300), { once: true }); setTimeout(fillRest, 6000);
  show(shots[0]);

  g = part("screws", [0, 0, 0]);
  const screws = [];
  [[-1.65, 0.85], [1.65, 0.85], [-1.65, -0.95], [1.65, -0.95], [-0.8, 0.95], [0.8, 0.95], [-0.8, -1.05], [0.8, -1.05]].forEach((s, i) => {
    const sc = new THREE.Group(), head = screwHead(0.07); head.position.z = 0.1; sc.add(head, cyl(0.026, 0.18, brushed(), 0, 0, 0, 12));
    sc.userData = { x: s[0], y: s[1], i }; g.add(sc); screws.push(sc); });

  /* the shell turns see-through while it is apart */
  const shellMats = [];
  shellGroups.forEach((s) => s.traverse((o) => { const m = o.material; if (m && !shellMats.includes(m)) { m.userData.clear = m.transparent; shellMats.push(m); } }));

  /* ---------- the room the camera lives in ---------- */
  const dot = paint(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.45, "rgba(255,255,255,.75)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const N = window.LITE ? 90 : innerWidth < 700 ? 180 : 360, pos = new Float32Array(N * 3), fall = new Float32Array(N);
  for (let k = 0; k < N; k++) { pos[k * 3] = (Math.random() - 0.5) * 22; pos[k * 3 + 1] = (Math.random() - 0.5) * 13; pos[k * 3 + 2] = 5 - Math.random() * 19; fall[k] = 0.25 + Math.random() * 0.7; }
  const flakes = new THREE.BufferGeometry(); flakes.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const flakeMat = new THREE.PointsMaterial({ map: dot, transparent: true, depthWrite: false, size: 0.09, color: 0xffffff, opacity: 0.8 });
  const cloud = new THREE.Points(flakes, flakeMat); cloud.frustumCulled = false; scene.add(cloud);
  const floorTex = paint(1024, 1024, (g, W, H) => {
    g.strokeStyle = "rgba(212,175,106,.55)"; g.lineWidth = 2;
    for (let v = 0; v <= W; v += 64) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, H); g.moveTo(0, v); g.lineTo(W, v); g.stroke(); }
    g.globalCompositeOperation = "destination-in";
    const r = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W / 2); r.addColorStop(0, "rgba(0,0,0,.9)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, W, H);
  });
  const flat = (w, h, map, opacity, y) => { const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, opacity }), 0, y, 0); m.rotation.x = -Math.PI / 2; scene.add(m); return m; };
  const floor = flat(34, 34, floorTex, 0.55, -2.5);
  const shadow = flat(7, 3.4, paint(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "rgba(0,0,0,.9)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), 0.85, -2.45);
  const deep = document.createElement("div"); deep.className = "lx-deep"; deep.setAttribute("aria-hidden", "true"); deep.innerHTML = "<span>DAVYNE</span>";
  stage.insertBefore(deep, stage.firstChild);
  function room(dt, time, p, cx) {
    const snow = document.documentElement.getAttribute("data-season") === "christmas";
    flakeMat.color.set(snow ? 0xffffff : 0xe4c788); flakeMat.size = snow ? 0.11 : 0.06; flakeMat.opacity = snow ? 0.8 : 0.5;
    if (!reduce) {
      for (let k = 0; k < N; k++) {
        let y = pos[k * 3 + 1] - fall[k] * dt * (snow ? 1 : 0.25);
        if (y < -6.5) y = 6.5;
        pos[k * 3 + 1] = y; pos[k * 3] += Math.sin(time / 1700 + k) * 0.12 * dt;
      }
      flakes.attributes.position.needsUpdate = true;
    }
    cloud.position.x = cx * 0.5;
    floor.position.x = shadow.position.x = cx; floor.position.z = (p * 14) % 2.125; /* the floor runs toward you as you scroll */
    deep.style.transform = "translate3d(" + (-mx * 46).toFixed(1) + "px," + (-my * 30 - p * 60).toFixed(1) + "px,0) scale(" + (1 + p * 0.35).toFixed(3) + ")";
  }

  /* ---------- turn it by hand, and press the shutter ---------- */
  const cv = $("canvas"), ray = new THREE.Raycaster();
  let uy = 0, ux = 0, drag = null;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  /* only the top shutter button answers; the REC button next to it is noted so a tap on it is not mistaken for the shutter */
  const mark = (x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); top.add(o); return o; };
  const keys = [mark(-1.45, 1.33, 0.2)], recKey = mark(-0.82, 1.26, 0.06);
  const love = document.createElement("div"); love.className = "lx-love"; love.setAttribute("role", "status");
  stage.appendChild(love);
  let loveTimer = 0;
  function sayLove() {
    const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="url(#lxg)" d="M12 21.2C5.4 16.4 2 12.9 2 8.8 2 5.8 4.3 3.5 7.2 3.5c1.9 0 3.7 1 4.8 2.7 1.1-1.7 2.9-2.7 4.8-2.7C19.7 3.5 22 5.8 22 8.8c0 4.1-3.4 7.6-10 12.4z"/></svg>';
    let bits = "";
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, d = 110 + Math.random() * 130; bits += '<i style="--x:' + (Math.cos(a) * d).toFixed(0) + "px;--y:" + (Math.sin(a) * d).toFixed(0) + "px;--s:" + (14 + Math.random() * 18).toFixed(0) + 'px">' + heart + "</i>"; }
    love.innerHTML = '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="lxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9d5ff"/><stop offset=".45" stop-color="#a855f7"/><stop offset="1" stop-color="#6b21a8"/></linearGradient></defs></svg><b></b>' +
      bits + '<div class="lx-heart">' + heart + "<p>Through my lens, forever yours. 😂❤️<br>Every moment captured is a memory treasured.<br>Much love from Diana to Davyne. 🥹💕</p></div>";
    love.classList.remove("on"); void love.offsetWidth; love.classList.add("on");
    clearTimeout(loveTimer); loveTimer = setTimeout(() => { love.classList.remove("on"); love.innerHTML = ""; }, 7500);
  }
  function onShutter(x, y) {
    const r = cv.getBoundingClientRect(), v = new THREE.Vector3(), from = new THREE.Vector3();
    scene.updateMatrixWorld(); camera.getWorldPosition(from);
    return keys.some((k) => {
      k.getWorldPosition(v);
      const far = from.distanceTo(v), dir = v.clone().sub(from).normalize();
      const px = (r.height / 2 / Math.tan((camera.fov * Math.PI) / 360)) / far; /* pixels per unit at the button */
      v.project(camera);
      const away = (q) => Math.hypot(r.left + (q.x + 1) / 2 * r.width - x, r.top + (1 - q.y) / 2 * r.height - y);
      const near = away(v);
      if (near > Math.max(24, px * 0.32) || near > away(recKey.getWorldPosition(new THREE.Vector3()).project(camera))) return false;
      ray.set(from, dir); /* not while the button is on the far side of the camera */
      const hit = ray.intersectObject(rig, true)[0];
      return !hit || hit.distance > far - 0.35;
    });
  }
  cv.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: false };
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  });
  cv.addEventListener("pointermove", (e) => {
    if (!drag) return; /* no pointer change over the shutter: the message is a hidden signature */
    if (e.pointerId !== drag.id) return;
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 8) { drag.moved = true; cv.style.cursor = "grabbing"; }
    if (drag.moved) { uy += (e.clientX - drag.x) * 0.011; ux += (e.clientY - drag.y) * 0.009; }
    drag.x = e.clientX; drag.y = e.clientY;
  });
  cv.addEventListener("pointerup", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && performance.now() - drag.t < 600 && onShutter(e.clientX, e.clientY)) sayLove();
    drag = null; cv.style.cursor = "grab";
  });
  cv.addEventListener("pointercancel", () => { drag = null; }); /* an up-and-down swipe scrolls the page */

  /* ---------- scroll ---------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  /* scroll timeline: apart (0.05-0.14), shown off (to 0.22), back together (0.29), then the screen */
  const FROM = 0.29, OUT = 0.92, span = (OUT - FROM) / CH.length;
  /* how much scrolling each stretch gets: the opening, each picture, the ending (in screen heights) */
  const LEAD = 270, EACH = 92, TAIL = 80, ALL = LEAD + EACH * CH.length + TAIL;
  const QA = LEAD / ALL, QB = 1 - TAIL / ALL;
  const fromScroll = (q) => q < QA ? (q / QA) * FROM : q < QB ? FROM + ((q - QA) / (QB - QA)) * (OUT - FROM) : OUT + ((q - QB) / (1 - QB)) * (1 - OUT);
  track.style.height = ALL + 100 + "vh";
  const yawKeys = [[0, -0.55], [0.14, 1.05], [0.22, 1.4]]; /* while apart, the card and battery side faces the viewer */
  CH.forEach((c, i) => { const y = Math.PI * (2 * i + 1); yawKeys.push([FROM + span * (i + 0.22), y], [FROM + span * (i + 0.78), y]); });
  yawKeys.push([1, Math.PI * 2 * (CH.length + 1) - 0.55]);
  function yawAt(p) {
    for (let i = 1; i < yawKeys.length; i++) if (p <= yawKeys[i][0]) { const a = yawKeys[i - 1], b = yawKeys[i]; return a[1] + (b[1] - a[1]) * smooth(a[0], b[0], p); }
    return yawKeys[yawKeys.length - 1][1];
  }
  let target = 0, cur = 0, chapter = -2, W = 0, H = 0, visible = true, mx = 0, my = 0, look = 0;
  function measure() {
    if (drag && !drag.moved) drag = null;
    const r = track.getBoundingClientRect(), total = track.offsetHeight - stage.offsetHeight;
    target = fromScroll(clamp(-r.top / total, 0, 1));
  }
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight; renderer.setSize(W, H, false);
    camera.aspect = W / H; measure();
  }
  addEventListener("scroll", measure, { passive: true }); addEventListener("resize", resize);
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(stage);
  resize();

  CH.forEach((c, i) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", c.name); b.title = c.name;
    b.addEventListener("click", () => scrollTo({ top: track.offsetTop + root.offsetTop + (track.offsetHeight - stage.offsetHeight) * (QA + (QB - QA) * (i + 0.5) / CH.length), behavior: reduce ? "auto" : "smooth" }));
    $(".lx-dots").appendChild(b);
  });
  const dots = $(".lx-dots").children;

  let prev = 0, spin = null;
  function frame(time) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden || !W) return;
    const loading = document.documentElement.classList.contains("loading");
    if (compiling && loading) return;
    if (prev && loading) return; /* one warm-up frame is enough behind the loading screen */
    const dt = Math.min((time - prev) / 1000, 0.25); prev = time;
    /* if this device cannot keep up, draw fewer pixels so motion stays smooth */
    if (!loading && dt < 0.2) { frames++; if (dt > 0.034) slow++; if (frames >= 90) { if (slow > 45 && ratio > 1) { ratio = Math.max(1, ratio - 0.25); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); } frames = slow = 0; } }
    cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-6 * dt));
    const p = cur, open = smooth(0.05, 0.14, p) * (1 - smooth(0.22, FROM, p));
    const i = p > FROM - 0.01 && p < OUT ? clamp(Math.floor((p - FROM) / span), 0, CH.length - 1) : -1;
    if (i !== chapter) {
      chapter = i;
      if (i >= 0) { const c = CH[i]; $(".lx-num").textContent = String(i + 1).padStart(2, "0") + " / " + String(CH.length).padStart(2, "0") + " · " + c.tag; $(".lx-card h3").textContent = c.name; $(".lx-text").textContent = c.text; $(".lx-more").href = "#work/" + c.slug; card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap"); }
      [...dots].forEach((d, k) => d.classList.toggle("on", k === i));
    }
    title.style.opacity = 1 - smooth(0.04, 0.13, p); title.style.visibility = p > 0.14 ? "hidden" : "visible";
    outro.classList.toggle("on", p > 0.95);
    bar.style.transform = "scaleY(" + p + ")";

    parts.forEach((q) => q.g.position.copy(q.explode).multiplyScalar(open));
    /* doors swing first, then the battery drops and the cards slide out, then they come forward */
    const swing = smooth(0, 0.3, open), slide = smooth(0.15, 0.6, open), fly = smooth(0.5, 1, open);
    doorHinge.rotation.y = -2.5 * swing; lidHinge.rotation.z = 1.9 * swing;
    battery.position.set(-1.0 * fly, -1.25 * slide, 0.6 * fly);
    cards.forEach((c, n) => {
      c.p.position.set(-0.8 * slide - (n ? 1.25 : 1.5) * fly, (n ? -0.2 : 0.7) * fly, (n ? 1.05 : 0.45) * fly);
      c.inner.rotation.y = Math.PI / 2 * (1 - fly) - 1.25 * fly; /* face the viewer */
      c.inner.scale.setScalar(1 + 0.45 * fly);
    });
    look += ((i >= 0 ? 1 : 0) - look) * (1 - Math.exp(-5 * dt));
    const ghost = 1 - open * 0.74;
    shellMats.forEach((m) => { const tr = ghost < 0.99 || m.userData.clear; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = ghost; if (!m.userData.clear) m.depthWrite = ghost > 0.9; });
    blades.forEach((b) => { b.rotation.z = b.userData.a + 1.98 + (reduce ? 0 : Math.sin(time / 1400) * 0.14 * open); });
    if (!reduce) fan.rotation.z = -time / 90;
    screws.forEach((s) => { const u = s.userData; s.visible = open > 0.04; s.position.set(u.x * (1 + open * 0.95), u.y * (1 + open * 0.9), -0.3 + open * (0.2 + (u.i % 3) * 0.45)); s.rotation.z = open * 14; });

    /* a hand-turned camera stays put until the page is scrolled on, then settles back into the story */
    if (!drag && Math.abs(target - cur) > 0.0015) { const back = Math.exp(-5 * dt); uy = wrap(uy) * back; ux = wrap(ux) * back; }
    const turned = Math.min(1, Math.hypot(wrap(uy), wrap(ux)));
    /* the turn has a top speed, so a quick flick of the page does not whip the camera round */
    const want = yawAt(p);
    if (spin === null || reduce) spin = want;
    else { const d = want - spin, top = Math.max(2.3, Math.abs(d) * 0.7) * dt; spin += clamp(d * (1 - Math.exp(-3.2 * dt)), -top, top); }
    const arrived = i >= 0 && Math.round((spin / Math.PI - 1) / 2) === i; /* is this picture's turn the one in view? */
    const story = spin + (reduce ? 0 : (Math.sin(time / 2600) * 0.09 + mx * 0.25) * (1 - look * 0.85));
    rig.rotation.y = story + uy;
    rig.rotation.x = ux + (0.16 + (reduce ? 0 : my * 0.14)) * (1 - look) + 0.03 * look;

    /* the caption shows only while the screen faces the viewer */
    const facing = Math.cos(story);
    if (i < 0 || (arrived && facing < -0.25)) show(shots[Math.max(i, 0)]);
    U.k.value = Math.min(1, U.k.value + dt / 1.15);
    card.classList.toggle("on", arrived && facing < -0.6);

    /* framing: camera sits beside the card on wide screens, above it on phones */
    const wide = W > 860, half = Math.tan((camera.fov * Math.PI) / 360), intro = 1 - smooth(0.04, 0.14, p);
    const out = smooth(OUT, 0.98, p);
    const needH = 2.1 + intro * 0.35 + open * 1.75 + out * 0.9, needW = 2.3 + open * (wide ? 1.9 : 2.7) + (wide ? 0 : intro * 0.55);
    const dist = Math.max(needH / half, needW / (half * camera.aspect));
    /* while a chapter shows: the back of the camera (wide), or close on the screen (phones) */
    const near = wide ? Math.max(1.55 / half, 2.05 / 0.62 / (half * camera.aspect)) : Math.max(1.25 / half, 1.3 / (half * camera.aspect));
    const mix = (a, b) => a + (b - a) * look;
    const sx = wide ? 0 : -SX * look; /* centre the screen on phones */
    const cx = (wide ? 0.45 : 0.75) * open * (1 - look) + sx - (wide ? 0 : 0.3 * intro); /* keep the separated parts centred */
    camera.position.set(cx, mix(0.2, wide ? 0 : SY), mix(dist + 1.4, 0.65 + near + (1 + facing) * 1.3 + turned * 2.8) /* step back while the lens swings past */); camera.lookAt(cx, mix(0.15, wide ? 0 : SY), mix(0.3, 0.65));
    if (!reduce) {
      const free = (1 - look * 0.75) * (drag ? 0 : 1), drift = matchMedia("(hover: none)").matches ? Math.sin(time / 3400) * 0.22 : mx;
      camera.position.x += drift * 1.7 * free; camera.position.y -= my * 0.9 * free;
      camera.lookAt(cx, mix(0.15, wide ? 0 : SY), mix(0.3, 0.65));
    }
    room(dt, time, p, cx);
    camera.userData.ox = (camera.userData.ox || 0) + (((wide && i >= 0 ? W * 0.19 : 0)) - (camera.userData.ox || 0)) * 0.08;
    const oy = (wide ? -H * (0.035 + intro * 0.11) : H * ((i >= 0 ? 0.12 : 0) - intro * 0.09)) + H * 0.13 * out;
    camera.setViewOffset(W, H, camera.userData.ox, oy, W, H);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);

  }
  if (!window.LITE) backdrop();

  /* ---------- the parts keep floating behind the rest of the site, all the way to the bottom ---------- */
  function backdrop() {
    const cv = document.createElement("canvas"); cv.className = "depth-bg"; cv.setAttribute("aria-hidden", "true");
    /* copy the parts now, while the camera is still whole */
    const models = parts.filter((q) => q.id !== "screws" && q.id !== "screen").map((q) => {
      const c = q.g.clone(true); c.position.set(0, 0, 0);
      const mid = new THREE.Box3().setFromObject(c).getCenter(new THREE.Vector3()); c.position.sub(mid);
      const holder = new THREE.Group(); holder.add(c); return holder;
    });
    let r2, world, eye, items = [], shown = 0, last = 0, w = 0, h = 0;
    function build() {
      try { r2 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return false; }
      r2.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25)); r2.toneMapping = THREE.ACESFilmicToneMapping; r2.toneMappingExposure = 1.5;
      world = new THREE.Scene(); world.environment = new THREE.PMREMGenerator(r2).fromScene(new RoomEnvironment(), 0.04).texture;
      const key = new THREE.DirectionalLight(0xfff1d8, 2.4); key.position.set(4, 6, 7);
      const rim = new THREE.DirectionalLight(0xd4af6a, 2.2); rim.position.set(-6, 2, -4); world.add(key, rim);
      eye = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
      document.body.insertBefore(cv, document.body.firstChild);
      const count = Math.round(models.length * 1.5);
      for (let k = 0; k < count; k++) {
        const holder = k < models.length ? models[k] : models[(k * 5) % models.length].clone(true);
        world.add(holder);
        items.push({ g: holder, side: k % 2 ? 1 : -1, at: (k + 0.3) / count, z: -((k * 7) % 11), spin: 0.6 + ((k * 3) % 5) * 0.22 });
      }
      return true;
    }
    function place() {
      w = innerWidth; h = innerHeight; r2.setSize(w, h, false); eye.aspect = w / h; eye.updateProjectionMatrix();
    }
    const TRAVEL = 70, DIST = 11;
    function loop(time) {
      requestAnimationFrame(loop);
      if (document.hidden || document.querySelector("dialog[open]") || time - last < 32) return;
      const end = root.offsetTop + root.offsetHeight, fade = clamp((innerHeight - (end - scrollY)) / (innerHeight * 0.8), 0, 1);
      if (fade <= 0) { if (shown) { cv.style.opacity = shown = 0; } return; }
      if (!r2 && !build()) return;
      last = time;
      if (w !== innerWidth || Math.abs(h - innerHeight) > 90) place();
      const rest = Math.max(1, document.documentElement.scrollHeight - innerHeight - end + innerHeight);
      const p = clamp((scrollY - end + innerHeight) / rest, 0, 1), t = reduce ? 0 : time / 1000;
      eye.position.set(reduce ? 0 : mx * 1.4, -p * TRAVEL - (reduce ? 0 : my * 0.8), DIST); eye.lookAt(0, -p * TRAVEL, -4);
      const tan = Math.tan((eye.fov * Math.PI) / 360);
      items.forEach((it, k) => {
        const halfW = (DIST - it.z) * tan * eye.aspect;
        const narrow = eye.aspect < 0.8;
        it.g.position.set(it.side * halfW * (narrow ? 0.75 : 0.72) + Math.sin(t * 0.3 + k) * 0.25, -it.at * TRAVEL + Math.sin(t * 0.45 + k * 2) * 0.3, it.z);
        it.g.scale.setScalar(narrow ? 0.7 : 1);
        it.g.rotation.set(0.35 + Math.sin(t * 0.2 + k) * 0.25 + p * 2 * it.side, k + t * 0.14 * it.side + p * 9 * it.spin, Math.sin(k) * 0.3);
      });
      shown = fade * (document.documentElement.getAttribute("data-theme") === "light" ? 0.28 : 0.62);
      cv.style.opacity = shown.toFixed(3);
      r2.render(world, eye);
    }
    requestAnimationFrame(loop);
    addEventListener("site:ready", () => setTimeout(() => { if (!r2 && build()) { place(); r2.compileAsync(world, eye).catch(() => {}); } }, 2500), { once: true });
  }

  /* build the shaders while the loading screen is up, without freezing its counter where the browser allows */
  let compiling = true;
  window.scene3d = renderer.compileAsync(scene, camera).catch(() => {}).then(() => { compiling = false; });
  requestAnimationFrame(frame);
  root.classList.add("ready");
}

/* ---------- selected work wall ---------- */
if (S) {
  const wall = document.getElementById("lxWall");
  if (wall) {
    const all = {}; S.rails.forEach((r) => r.items.forEach((it) => (all[it.slug] = it)));
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const img = (it) => (it.image && it.image.replace(/^assets\/([^/]+\.webp)$/, "assets/sm/$1")) || (it.youtube ? "https://i.ytimg.com/vi/" + it.youtube + "/maxresdefault.jpg" : "");
    wall.innerHTML = ["detty-december-film", "sol-fest-2026-photos", "terms-of-the-king", "detty-december-photos", "wedding-film", "aflewo-2026"]
      .map((k) => all[k]).filter(Boolean)
      .map((it) => '<a class="lx-work" href="#work/' + esc(it.slug) + '"><span><img loading="lazy" alt="" src="' + esc(img(it)) + '"></span><small>' + esc(it.sub) + "</small><b>" + esc(it.title) + "</b></a>").join("");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
    wall.querySelectorAll(".lx-work").forEach((el) => io.observe(el));
  }
}
