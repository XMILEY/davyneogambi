/* Scroll story: a 3D mirrorless camera that spins and comes apart.
   Build:  npx esbuild src/intro3d.js --bundle --minify --format=iife --outfile=intro3d.js  */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const root = document.getElementById("lx");
const S = window.SITE;
if (root && S) start();

function start() {
  const CH = [
    { id: "front",    name: "Front lens element", tag: "Optics", yaw: -0.95, text: "The first glass the light meets. It gathers the scene and starts bending it towards the sensor. A wider front lets in more light.", tip: "On set: keep it clean. One fingerprint softens every highlight." },
    { id: "focus",    name: "Focus ring", tag: "Control", yaw: -1.25, text: "Turning it moves glass inside the lens, which shifts the plane that is sharp. Pulling focus moves the audience's eye without a cut.", tip: "On set: mark your start and end points before you roll." },
    { id: "aperture", name: "Aperture blades", tag: "Exposure", yaw: -0.7, text: "A ring of thin blades that opens and closes. A low f-number means a big opening, more light and a soft background.", tip: "f/1.4 for mood. f/8 when the whole crew must be sharp." },
    { id: "shutter",  name: "Shutter", tag: "Time", yaw: -0.35, text: "Two curtains that control how long the sensor sees the light. Fast freezes a jump. Slow turns movement into a trail.", tip: "For video, start near 1/(2 × frame rate)." },
    { id: "sensor",   name: "Image sensor", tag: "Capture", yaw: -0.65, text: "Millions of light-sensitive pixels turn light into an electrical signal. A larger sensor usually handles dark rooms better.", tip: "Full frame is about 36 × 24 mm." },
    { id: "board",    name: "Image processor", tag: "Brain", yaw: -0.45, text: "Turns the sensor's signal into colour, detail and video files. It also drives autofocus and noise reduction.", tip: "Log profiles keep more room for the grade." },
    { id: "evf",      name: "Electronic viewfinder", tag: "Seeing", yaw: 2.6, text: "A tiny screen behind the eyepiece. A mirrorless camera shows you the exposure before you press the button.", tip: "Bright sun outside? Shoot through the finder." },
    { id: "battery",  name: "Battery and memory card", tag: "Power and storage", yaw: 0.45, text: "One keeps the camera alive, the other keeps the story. Both fail at the worst time if you only carry one.", tip: "Live production rule: always pack spares." }
  ];

  const $ = (q) => root.querySelector(q);
  const track = $(".lx-track"), stage = $(".lx-stage"), title = $(".lx-title"), card = $(".lx-card"),
        outro = $(".lx-outro"), line = $(".lx-line line"), dot = $(".lx-line circle"), bar = $(".lx-prog i");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: $("canvas"), antialias: true, alpha: true }); }
  catch (e) {
    root.classList.add("nogl");
    $(".lx-fallback").innerHTML = CH.map((c) => "<li><b>" + c.name + "</b><p>" + c.text + "</p></li>").join("");
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const key = new THREE.DirectionalLight(0xfff1d6, 2.2); key.position.set(4, 6, 7); scene.add(key);
  const rim = new THREE.DirectionalLight(0xd4af6a, 3); rim.position.set(-6, 2, -5); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0x9b2c4a, 2); rim2.position.set(6, -3, -3); scene.add(rim2);

  /* ---------- materials and painted textures ---------- */
  const M = (color, metalness, roughness, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, metalness, roughness }, extra));
  const black = () => M(0x17171a, 0.45, 0.52), satin = () => M(0x26262b, 0.7, 0.34), rubber = () => M(0x101012, 0.05, 0.9),
        steel = () => M(0xb9bcc2, 1, 0.24), gold = () => M(0xd4af6a, 1, 0.28), copper = () => M(0xc8742f, 0.9, 0.35);
  const glass = () => new THREE.MeshPhysicalMaterial({ color: 0x9fb8d8, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.34, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, envMapIntensity: 2.4, depthWrite: false });
  function paint(w, h, fn) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const label = (text, w, h, size, color) => new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ transparent: true, map: paint(512, Math.round(512 * h / w), (g, W, H) => {
      g.fillStyle = color || "#e9e2d0"; g.font = "800 " + size + "px Manrope, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, W / 2, H / 2); }) }));
  const pcb = () => M(0xffffff, 0.35, 0.5, { map: paint(512, 384, (g, W, H) => {
    g.fillStyle = "#0e4a33"; g.fillRect(0, 0, W, H); g.strokeStyle = "#3fae78"; g.lineWidth = 2;
    for (let i = 0; i < 70; i++) { let x = Math.random() * W, y = Math.random() * H; g.beginPath(); g.moveTo(x, y); x += (Math.random() - 0.5) * 160; g.lineTo(x, y); g.lineTo(x + 20, y + 20); g.stroke(); }
    g.fillStyle = "#d4af6a"; for (let i = 0; i < 160; i++) g.fillRect(Math.random() * W, Math.random() * H, 6, 6); }) });

  /* ---------- geometry helpers ---------- */
  const mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); return m; };
  const box = (w, h, d, r, mat, x, y, z) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z);
  /* cylinder / tube along the lens axis (z) */
  const cyl = (r, len, mat, x, y, z, seg) => { const m = mesh(new THREE.CylinderGeometry(r, r, len, seg || 56), mat, x, y, z); m.rotation.x = Math.PI / 2; return m; };
  const tube = (ro, ri, len, mat, z) => {
    const pts = [[ri, -len / 2], [ro - 0.03, -len / 2], [ro, -len / 2 + 0.03], [ro, len / 2 - 0.03], [ro - 0.03, len / 2], [ri, len / 2], [ri, -len / 2]].map((p) => new THREE.Vector2(p[0], p[1]));
    const m = mesh(new THREE.LatheGeometry(pts, 72), mat, 0, 0, z); m.rotation.x = Math.PI / 2; return m;
  };
  const torus = (r, t, mat, x, y, z) => mesh(new THREE.TorusGeometry(r, t, 14, 80), mat, x, y, z);
  const knurl = (group, r, len, n, mat, z) => {
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, 0.035, len), mat, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; o.position.set(Math.cos(a) * r, Math.sin(a) * r, z); o.rotation.z = a + Math.PI / 2; o.updateMatrix(); inst.setMatrixAt(i, o.matrix); }
    group.add(inst);
  };
  const lensDisc = (r, bulge, z) => { const m = mesh(new THREE.SphereGeometry(r, 64, 32), glass(), 0, 0, z); m.scale.z = bulge; return m; };

  /* ---------- the camera ---------- */
  const rig = new THREE.Group(); scene.add(rig);
  const parts = [];
  function part(id, explode, center) {
    const g = new THREE.Group(); rig.add(g);
    const p = { id, g, explode: new THREE.Vector3(...explode), center: new THREE.Vector3(...center), hot: 0 };
    parts.push(p); return g;
  }
  const LY = -0.12; /* lens axis height */
  const lensPart = (id, ez, z) => { const g = part(id, [0, 0, ez], [0, LY, z]); const inner = new THREE.Group(); inner.position.y = LY; g.add(inner); return inner; };

  let g = lensPart("hood", 3.7, 2.45);
  g.add(tube(1.0, 0.8, 0.26, black(), 2.45), torus(0.9, 0.022, gold(), 0, 0, 2.585));
  const nameRing = label("DO CINE  24mm  1:1.4", 1.2, 0.14, 40); nameRing.position.set(0, 0.89, 2.585); g.add(nameRing);
  g = lensPart("front", 2.9, 2.28);
  g.add(lensDisc(0.76, 0.26, 2.24), torus(0.78, 0.05, black(), 0, 0, 2.24));
  g = lensPart("focus", 2.05, 1.85);
  g.add(tube(1.02, 0.86, 0.62, rubber(), 1.86)); knurl(g, 1.03, 0.5, 90, rubber(), 1.86);
  g.add(torus(1.02, 0.018, gold(), 0, 0, 2.17));
  g = lensPart("group", 1.4, 1.6);
  g.add(lensDisc(0.66, 0.2, 1.72), lensDisc(0.56, 0.14, 1.45), torus(0.68, 0.035, satin(), 0, 0, 1.72), torus(0.58, 0.035, satin(), 0, 0, 1.45));
  g = lensPart("aperture", 0.75, 1.28);
  g.add(tube(0.82, 0.68, 0.1, satin(), 1.28));
  const blades = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.quadraticCurveTo(0.34, 0.06, 0.55, 0.36); sh.lineTo(0.14, 0.44); sh.quadraticCurveTo(0.02, 0.24, 0, 0);
    const pivot = new THREE.Group(); pivot.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 1.29 + i * 0.004);
    const b = mesh(new THREE.ShapeGeometry(sh), M(0x2b2b31, 0.9, 0.3, { side: THREE.DoubleSide }));
    pivot.add(b); pivot.userData.a = a; g.add(pivot); blades.push(pivot);
  }
  g = lensPart("barrel", 0.3, 0.95);
  g.add(tube(0.95, 0.74, 0.55, black(), 0.98), torus(0.96, 0.028, copper(), 0, 0, 0.72));
  const marks = label("0.25   0.4   0.7   1.5   ∞", 1.1, 0.12, 36, "#d4af6a"); marks.position.set(0, 0.955, 1.02); marks.rotation.x = -Math.PI / 2; g.add(marks);
  g = lensPart("mount", -0.02, 0.66);
  g.add(tube(1.03, 0.84, 0.09, steel(), 0.66), torus(1.05, 0.02, copper(), 0, 0, 0.64));
  for (let i = 0; i < 10; i++) g.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.03), gold(), Math.cos(3.9 + i * 0.09) * 0.89, Math.sin(3.9 + i * 0.09) * 0.89, 0.72));

  /* body shell */
  const shellG = part("shell", [0, 0, -0.9], [0, 0, 0]);
  const shellMats = [];
  const sm = (m) => { shellMats.push(m); return m; };
  const bodyMat = sm(black()), gripMat = sm(rubber()), trimMat = sm(satin());
  shellG.add(box(3.7, 2.15, 1.05, 0.16, bodyMat, 0, -0.05, 0),
    box(0.95, 2.2, 0.72, 0.3, gripMat, -1.42, -0.05, 0.62),
    box(0.9, 1.7, 0.08, 0.04, gripMat, 1.38, -0.2, 0.53),
    torus(1.12, 0.07, trimMat, 0, LY, 0.53),
    cyl(0.12, 0.09, trimMat, 1.28, -0.7, 0.55));
  [-1.86, 1.86].forEach((x) => { const l = torus(0.13, 0.03, sm(steel()), x, 0.72, 0); l.rotation.y = Math.PI / 2; shellG.add(l); });
  const alpha = label("α7 · DO", 0.55, 0.2, 130, "#d4af6a"); alpha.position.set(1.35, 0.68, 0.58); shellG.add(alpha); shellMats.push(alpha.material);

  /* top plate, dials, finder hump */
  let t = part("top", [0, 1.15, 0], [-1.1, 1.25, 0]);
  const dial = (x, r, h) => { const d = mesh(new THREE.CylinderGeometry(r, r, h, 48), satin(), x, 1.03 + h / 2, -0.02); const cap = mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 0.03, 40), black(), x, 1.04 + h, -0.02); t.add(d, cap);
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; const k = mesh(new THREE.BoxGeometry(0.025, h * 0.8, 0.025), black(), x + Math.cos(a) * r, 1.03 + h / 2, -0.02 + Math.sin(a) * r); t.add(k); } };
  dial(-0.9, 0.27, 0.2); dial(1.05, 0.33, 0.2); dial(1.6, 0.2, 0.16);
  t.add(mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.1, 32), gold(), -1.45, 1.14, 0.5), mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 32), satin(), -1.45, 1.08, 0.5));

  g = part("evf", [0, 2.1, -0.1], [0, 1.35, -0.05]);
  g.add(box(1.15, 0.6, 0.98, 0.14, black(), 0, 1.3, -0.02), box(0.56, 0.07, 0.56, 0.02, steel(), 0, 1.63, -0.05), box(0.74, 0.46, 0.22, 0.09, rubber(), 0, 1.3, -0.6), box(0.42, 0.24, 0.02, 0.01, glass(), 0, 1.3, -0.72));
  const brand = label("DAVYNE", 0.95, 0.24, 105); brand.position.set(0, 1.33, 0.48); g.add(brand);

  /* internals */
  g = part("shutter", [2.75, 0.75, 0.3], [0, LY, 0.22]);
  [[0, 0.62, 1.7, 0.2], [0, -0.62, 1.7, 0.2], [-0.77, 0, 0.16, 1.06], [0.77, 0, 0.16, 1.06]].forEach((f) => g.add(box(f[2], f[3], 0.09, 0.02, black(), f[0], LY + f[1], 0.22)));
  const curtains = [];
  for (let i = 0; i < 4; i++) { const c = box(1.38, 0.15, 0.02, 0.008, M(0x55565e, 0.9, 0.28), 0, LY, 0.24 + i * 0.008); c.userData.i = i; g.add(c); curtains.push(c); }

  g = part("sensor", [2.7, -0.95, 0.2], [0, LY, 0.02]);
  g.add(box(1.62, 1.2, 0.08, 0.03, gold(), 0, LY, 0), box(1.34, 0.92, 0.04, 0.01, new THREE.MeshPhysicalMaterial({ color: 0x1b1040, metalness: 0.9, roughness: 0.08, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [120, 620] }), 0, LY, 0.06));
  [[-0.74, 0.52], [0.74, 0.52], [-0.74, -0.52], [0.74, -0.52]].forEach((s) => g.add(cyl(0.05, 0.05, steel(), s[0], LY + s[1], 0.06, 16)));

  g = part("board", [0, -2.15, 0.25], [0.15, -0.2, -0.3]);
  g.add(box(2.5, 1.45, 0.06, 0.02, pcb(), 0.15, -0.2, -0.3), box(0.66, 0.66, 0.09, 0.02, satin(), -0.05, -0.15, -0.23), box(0.4, 0.3, 0.07, 0.01, black(), 0.85, 0.15, -0.24), box(0.3, 0.3, 0.07, 0.01, black(), 0.8, -0.55, -0.24), box(0.55, 0.22, 0.07, 0.01, black(), -0.75, 0.3, -0.24));
  const chip = label("DO ENGINE", 0.56, 0.14, 80, "#d4af6a"); chip.position.set(-0.05, -0.15, -0.178); g.add(chip);
  for (let i = 0; i < 6; i++) g.add(box(0.07, 0.55, 0.012, 0.004, copper(), -0.55 + i * 0.1, -1.05, -0.3));

  g = part("battery", [-2.9, -0.75, 0.3], [-1.4, -0.45, -0.1]);
  g.add(box(0.62, 1.15, 0.5, 0.08, satin(), -1.4, -0.45, -0.1), box(0.3, 0.06, 0.2, 0.01, gold(), -1.4, 0.15, -0.1));
  const bl = label("DO 2280mAh", 0.95, 0.18, 74, "#d4af6a"); bl.position.set(-1.4, -0.45, 0.16); bl.rotation.z = Math.PI / 2; g.add(bl);
  g = part("card", [-2.9, 0.95, 0.2], [-1.4, 0.55, -0.1]);
  g.add(box(0.46, 0.6, 0.07, 0.02, M(0x8e1f3a, 0.3, 0.4), -1.4, 0.55, -0.1));
  const sd = label("128GB", 0.4, 0.14, 150); sd.position.set(-1.4, 0.55, -0.06); g.add(sd);

  /* rear screen cycles through the photographs */
  g = part("screen", [0, 0, -2.6], [0.1, -0.2, -0.58]);
  g.add(box(2.15, 1.5, 0.12, 0.05, black(), 0.1, -0.2, -0.57));
  const lcd = new THREE.MeshBasicMaterial({ color: 0x222228 });
  const lcdMesh = mesh(new THREE.PlaneGeometry(1.95, 1.3), lcd, 0.1, -0.2, -0.635); lcdMesh.rotation.y = Math.PI; g.add(lcdMesh);
  const loader = new THREE.TextureLoader(), shots = [];
  ["assets/detty-wizkid-4.jpg", "assets/solfest-cover.jpg", "assets/detty-uncle-waffles.jpg", "assets/detty-leemckrazy-1.jpg"].forEach((src) =>
    loader.load(src, (tx) => { tx.colorSpace = THREE.SRGBColorSpace; shots.push(tx); if (shots.length === 1) { lcd.map = tx; lcd.color.set(0xffffff); lcd.needsUpdate = true; } }));

  g = part("screws", [0, 0, 0], [0, 0, 0]);
  const screws = [];
  [[-1.65, 0.85], [1.65, 0.85], [-1.65, -0.95], [1.65, -0.95], [-0.8, 0.95], [0.8, 0.95], [-0.8, -1.05], [0.8, -1.05]].forEach((s, i) => {
    const sc = new THREE.Group(); sc.add(cyl(0.065, 0.04, steel(), 0, 0, 0.1, 20), cyl(0.028, 0.18, satin(), 0, 0, 0, 12));
    sc.position.set(s[0], s[1], 0.45); sc.userData = { x: s[0], y: s[1], i }; g.add(sc); screws.push(sc); });

  /* each part gets its own materials so it can light up on its own */
  parts.forEach((p) => { p.mats = []; p.g.traverse((o) => { if (o.material && o.material.emissive) p.mats.push(o.material); }); });
  const byId = {}; parts.forEach((p) => (byId[p.id] = p)); byId.battery.extra = byId.card;

  /* ---------- scroll ---------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const IN = 0.1, OUT = 0.86, span = (OUT - 0.17) / CH.length;
  const yawKeys = [[0, -0.55], [0.12, -0.9]].concat(CH.map((c, i) => [0.17 + span * (i + 0.5), c.yaw + Math.PI * 2 * Math.floor((i + 1) / 3)]), [[1, Math.PI * 6 - 0.55]]);
  function yawAt(p) {
    for (let i = 1; i < yawKeys.length; i++) if (p <= yawKeys[i][0]) { const a = yawKeys[i - 1], b = yawKeys[i]; return a[1] + (b[1] - a[1]) * smooth(a[0], b[0], p); }
    return yawKeys[yawKeys.length - 1][1];
  }
  let target = 0, cur = 0, chapter = -2, W = 0, H = 0, visible = true, mx = 0, my = 0, lastShot = 0, shot = 0;
  function measure() {
    const r = track.getBoundingClientRect(), total = track.offsetHeight - stage.offsetHeight;
    target = clamp(-r.top / total, 0, 1);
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
    b.addEventListener("click", () => scrollTo({ top: track.offsetTop + root.offsetTop + (track.offsetHeight - stage.offsetHeight) * (0.17 + span * (i + 0.5)), behavior: reduce ? "auto" : "smooth" }));
    $(".lx-dots").appendChild(b);
  });
  const dots = $(".lx-dots").children;

  const v = new THREE.Vector3();
  let prev = 0;
  function frame(time) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden || !W) return;
    const dt = Math.min((time - prev) / 1000, 0.25); prev = time;
    cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-6 * dt));
    const p = cur, open = smooth(IN, 0.2, p) * (1 - smooth(OUT, 0.95, p));
    const i = p > 0.17 && p < OUT ? Math.min(CH.length - 1, Math.floor((p - 0.17) / span)) : -1;
    if (i !== chapter) {
      chapter = i;
      card.classList.toggle("on", i >= 0);
      if (i >= 0) { const c = CH[i]; $(".lx-num").textContent = String(i + 1).padStart(2, "0") + " / " + String(CH.length).padStart(2, "0") + " · " + c.tag; $(".lx-card h3").textContent = c.name; $(".lx-text").textContent = c.text; $(".lx-tip").textContent = c.tip; }
      [...dots].forEach((d, k) => d.classList.toggle("on", k === i));
    }
    title.style.opacity = 1 - smooth(0.04, 0.13, p); title.style.visibility = p > 0.14 ? "hidden" : "visible";
    outro.classList.toggle("on", p > 0.93);
    bar.style.transform = "scaleX(" + p + ")";

    const hotId = i >= 0 ? CH[i].id : null;
    parts.forEach((q) => {
      const want = hotId && (q.id === hotId || (byId[hotId].extra === q)) ? 1 : 0;
      q.hot += (want - q.hot) * 0.1;
      q.g.position.copy(q.explode).multiplyScalar(open);
      q.mats.forEach((m) => { m.emissive.setHex(0xd4af6a); m.emissiveIntensity = q.hot * (m.transparent ? 0.25 : 0.2); });
    });
    const ghost = 1 - open * 0.72;
    shellMats.forEach((m) => { const tr = ghost < 0.99 || !!(m.map); if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = ghost; m.depthWrite = ghost > 0.9; });
    blades.forEach((b) => { const stop = hotId === "aperture" ? 0.5 + 0.5 * Math.sin(time / 520) : 0.3; b.rotation.z = b.userData.a + 1.75 + stop * 0.75; });
    curtains.forEach((c) => { const k = c.userData.i, sweep = hotId === "shutter" ? (Math.sin(time / 260) + 1) / 2 : 0; c.position.y = LY + 0.4 - k * 0.15 - sweep * k * 0.13; });
    screws.forEach((s) => { const u = s.userData; s.position.set(u.x * (1 + open * 0.95), u.y * (1 + open * 0.9), 0.45 + open * (0.9 + (u.i % 3) * 0.5)); s.rotation.z = open * 14; });
    if (shots.length > 1 && time - lastShot > 2200) { lastShot = time; lcd.map = shots[++shot % shots.length]; lcd.needsUpdate = true; }

    rig.rotation.y = yawAt(p) + (reduce ? 0 : Math.sin(time / 2600) * 0.09 * (1 - open * 0.6) + mx * 0.25);
    rig.rotation.x = 0.14 + Math.sin(p * Math.PI * 4) * 0.08 + (reduce ? 0 : my * 0.14);

    /* framing: camera sits beside the card on wide screens, above it on phones */
    const wide = W > 860, half = Math.tan((camera.fov * Math.PI) / 360), intro = 1 - smooth(0.04, 0.14, p);
    const out = smooth(0.9, 0.97, p);
    const needH = 2.1 + intro * 0.35 + open * 1.75 + out * 0.9, needW = 2.2 + open * 1.9;
    const usableW = wide && i >= 0 ? 0.7 : 1;
    const dist = Math.max(needH / half, needW / (half * camera.aspect * usableW));
    camera.position.set(0, 0.2, dist + 1.4); camera.lookAt(0, 0.15, 0.3);
    camera.userData.ox = (camera.userData.ox || 0) + (((wide && i >= 0 ? W * 0.14 : 0)) - (camera.userData.ox || 0)) * 0.08;
    const oy = (wide ? -H * (0.035 + intro * 0.11) : H * ((i >= 0 ? 0.12 : 0) - intro * 0.09)) + H * 0.13 * out;
    camera.setViewOffset(W, H, camera.userData.ox, oy, W, H);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);

    /* leader line from the card to the part */
    if (hotId) {
      const q = byId[hotId];
      v.copy(q.center).add(q.g.position); rig.localToWorld(v); v.project(camera);
      const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, c = card.getBoundingClientRect(), s = stage.getBoundingClientRect();
      line.setAttribute("x1", wide ? c.left - s.left : W / 2); line.setAttribute("y1", wide ? c.top - s.top + 28 : c.top - s.top);
      line.setAttribute("x2", x); line.setAttribute("y2", y); dot.setAttribute("cx", x); dot.setAttribute("cy", y);
    }
    $(".lx-line").style.opacity = hotId ? 1 : 0;
  }
  requestAnimationFrame(frame);
  root.classList.add("ready");
}

/* ---------- selected work wall ---------- */
if (S) {
  const wall = document.getElementById("lxWall");
  if (wall) {
    const all = {}; S.rails.forEach((r) => r.items.forEach((it) => (all[it.slug] = it)));
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const img = (it) => it.image || (it.youtube ? "https://i.ytimg.com/vi/" + it.youtube + "/maxresdefault.jpg" : "");
    wall.innerHTML = ["detty-december-film", "sol-fest-2026-photos", "terms-of-the-king", "detty-december-photos", "wedding-film", "aflewo-2026"]
      .map((k) => all[k]).filter(Boolean)
      .map((it) => '<a class="lx-work" href="#work/' + esc(it.slug) + '"><span><img loading="lazy" alt="" src="' + esc(img(it)) + '"></span><small>' + esc(it.sub) + "</small><b>" + esc(it.title) + "</b></a>").join("");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
    wall.querySelectorAll(".lx-work").forEach((el) => io.observe(el));
  }
}
