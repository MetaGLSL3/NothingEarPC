/* Nothing Ear PC – presentation site. Vanilla JS + three.js (MIT, self-hosted). No tracking, no external requests
   except the public GitHub API call that lists the latest release files. */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const body = document.body;

/* ---------------------------------------------------------------- screens data */
const SCREENS = [
  ["home", "Home", "connection • battery • active mode", "Connection state, battery of each earbud and the case, and the active mode."],
  ["noise", "Noise", "anc • transparency • off", "Noise cancellation, transparency or off, with a live visual of the active mode."],
  ["equalizer", "Equalizer", "presets • 3 bands • import / export", "Presets and a 3-band custom curve, with import and export of profiles."],
  ["gestures", "Gestures", "touch • per earbud • actions", "The action of every gesture, earbud by earbud, drawn on the earbuds."],
  ["volume", "Volume", "output • mute • steps", "Volume and mute of the earbuds' audio output."],
  ["automation", "Automation", "profiles • foreground program", "Profiles applied according to the program in the foreground."],
  ["settings", "Settings", "in-ear • low latency • fit test", "In-ear detection, low latency, fit test, notifications, safe mode and language."],
  ["advanced", "Advanced", "shortcuts • local api • battery alert", "Low-battery threshold, global shortcuts and the local API."],
  ["info", "Info", "model • firmware • features", "Model, firmware, connection details and supported features."],
  ["console", "Console", "raw frames • diagnostics • export", "Raw frames for diagnostics, with export."],
  ["plugins", "Plug-ins", "built-in • recognised by name • unverified", "Built-in plug-ins, the one active for the connected device, its sources and the per-device experimental mode."],
  ["about", "About", "version • license • credits", "Version, license, credits and technical information to copy."],
];

/* ---------------------------------------------------------------- split text into masked words */
function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute("aria-label", el.textContent.trim());
  el.textContent = "";
  words.forEach((w, i) => {
    const l = document.createElement("span"); l.className = "l"; l.setAttribute("aria-hidden", "true");
    const s = document.createElement("span"); s.textContent = w; s.style.setProperty("--d", Math.min(i, 14) * 0.045 + "s");
    l.appendChild(s); el.appendChild(l);
  });
}
$$(".split").forEach(splitWords);

/* intro paragraph: each word lights up with scroll */
const intro = $("#intro-text");
const introWords = [];
{
  const words = intro.textContent.trim().split(/\s+/);
  intro.setAttribute("aria-label", intro.textContent.trim());
  intro.textContent = "";
  words.forEach((w) => {
    const s = document.createElement("span"); s.className = "w"; s.setAttribute("aria-hidden", "true"); s.textContent = w + " ";
    intro.appendChild(s); introWords.push(s);
  });
}

/* ---------------------------------------------------------------- work grid + lightbox */
const grid = $("#work-grid");
SCREENS.forEach(([id, name, tags], i) => {
  const a = document.createElement("button");
  a.className = "card rv"; a.type = "button"; a.dataset.cursor = "view"; a.dataset.i = i;
  a.innerHTML = `<div class="card-media"><img src="img/${id}.webp" alt="${name} screen of Nothing Ear PC" width="1000" height="740" loading="lazy"></div>
    <p class="mono card-tags">${tags}</p><p class="card-title"><span>${name}</span><i aria-hidden="true">↗</i></p>`;
  a.addEventListener("click", () => openLb(i));
  grid.appendChild(a);
});
const lb = $("#lightbox"), lbImg = $("#lb-img"), lbCap = $("#lb-cap");
let lbIndex = 0, lastFocus = null;
function openLb(i) {
  lbIndex = (i + SCREENS.length) % SCREENS.length;
  const [id, name, , text] = SCREENS[lbIndex];
  lbImg.src = `img/${id}.webp`; lbImg.alt = `${name} screen of Nothing Ear PC`;
  lbCap.textContent = `${String(lbIndex + 1).padStart(2, "0")} / ${SCREENS.length} · ${name} · ${text}`;
  if (!lb.classList.contains("open")) { lastFocus = document.activeElement; lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); $("#lb-close").focus(); }
}
function closeLb() { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); if (lastFocus) lastFocus.focus(); }
$("#lb-close").addEventListener("click", closeLb);
lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
lbImg.addEventListener("click", () => openLb(lbIndex + 1));

/* ---------------------------------------------------------------- menu */
const menu = $("#menu"), menuBtn = $("#menu-btn"), header = $("#header");
function setMenu(open) {
  menu.classList.toggle("open", open);
  menu.setAttribute("aria-hidden", open ? "false" : "true");
  menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  $("#menu-label").textContent = open ? "Close" : "Menu";
  header.classList.toggle("on-dark", open || darkUnderHeader());
}
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", (e) => {
  if (e.key === "Escape") { setMenu(false); closeLb(); }
  if (lb.classList.contains("open")) {
    if (e.key === "ArrowRight") openLb(lbIndex + 1);
    if (e.key === "ArrowLeft") openLb(lbIndex - 1);
  }
});

/* ---------------------------------------------------------------- scroll-driven bits */
const darkSections = $$("[data-theme], .footer");
function darkUnderHeader() {
  if (menu.classList.contains("open")) return true;
  return darkSections.some((s) => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; });
}
const how = $("#how"), howSteps = $$(".how-step"), howBar = $("#how-bar");
let lastY = 0, howIdx = 0;
function onScroll() {
  const y = scrollY, vh = innerHeight;
  header.classList.toggle("on-dark", darkUnderHeader());
  header.classList.toggle("hide", y > lastY && y > vh * 0.6 && !menu.classList.contains("open"));
  lastY = y;
  // intro words
  const r = intro.getBoundingClientRect();
  const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.35), 0, 1);
  const n = Math.round(p * introWords.length);
  introWords.forEach((w, i) => w.classList.toggle("on", i < n));
  // pinned steps
  const hr = how.getBoundingClientRect();
  const hp = clamp(-hr.top / (hr.height - vh), 0, 1);
  howBar.style.width = hp * 100 + "%";
  const idx = Math.min(howSteps.length - 1, Math.floor(hp * howSteps.length));
  if (idx !== howIdx) { howSteps.forEach((s, i) => s.classList.toggle("is-on", i === idx)); howIdx = idx; }
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();

/* reveal + counters */
if ("IntersectionObserver" in window && !reduce) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  $$(".rv, .split").forEach((el) => io.observe(el));
} else { $$(".rv, .split").forEach((el) => el.classList.add("in")); }
function count(el) {
  const to = +el.dataset.count;
  if (reduce || to === 0) { el.textContent = to; return; }
  const t0 = performance.now();
  (function tick(t) {
    const k = clamp((t - t0) / 1600, 0, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4)));
    if (k < 1) requestAnimationFrame(tick);
  })(t0);
}
if ("IntersectionObserver" in window) {
  const co = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } }), { threshold: 0.6 });
  $$("[data-count]").forEach((el) => co.observe(el));
} else $$("[data-count]").forEach(count);

/* ---------------------------------------------------------------- custom cursor */
if (fine && !reduce) {
  body.classList.add("has-cursor");
  const cur = $("#cursor"), label = $("#cursor-label");
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; });
  addEventListener("pointerdown", () => cur.classList.add("is-down"));
  addEventListener("pointerup", () => cur.classList.remove("is-down"));
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("[data-cursor], a, button, summary");
    cur.classList.remove("is-small", "is-big");
    if (!t) return;
    const kind = t.dataset.cursor;
    if (kind === "view") { cur.classList.add("is-big"); label.textContent = "View"; }
    else if (kind === "get") { cur.classList.add("is-big"); label.textContent = "Get"; }
    else cur.classList.add("is-small");
  });
  (function loop() {
    cx = lerp(cx, x, 0.22); cy = lerp(cy, y, 0.22);
    cur.style.transform = `translate(${cx}px,${cy}px)`;
    requestAnimationFrame(loop);
  })();
}

/* ---------------------------------------------------------------- downloads */
const ua = navigator.userAgent || "", plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
const os = /win/i.test(plat + ua) ? "win" : /mac|iphone|ipad/i.test(plat + ua) ? "mac" : /linux|x11|cros/i.test(plat + ua) && !/android/i.test(ua) ? "linux" : "other";
$$("#dl .dl").forEach((c) => c.classList.toggle("is-mine", c.dataset.os === os));
$("#hero-download-label").textContent = { win: "Download for Windows", mac: "Download for macOS", linux: "Download for Linux", other: "Download" }[os];
$("#hero-note").textContent = {
  win: "Windows 11 · 64-bit · free under an end-user license",
  mac: "macOS · experimental build · free under an end-user license",
  linux: "Linux x86_64 · experimental build · free under an end-user license",
  other: "Windows 11 (validated), Linux and macOS (experimental)",
}[os];
const PICK = { setup: /setup-win64\.exe$/, portable: /portable-win64\.zip$/, "mac-arm": /macos-arm64\.dmg$/, "mac-intel": /macos-x86_64\.dmg$/, linux: /linux-x86_64\.tar\.gz$/ };
fetch("https://api.github.com/repos/MetaGLSL3/NothingEarPC/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then((rel) => {
    const assets = rel.assets || [];
    $("#release-line").innerHTML = `Latest release: <a href="${rel.html_url}">${rel.name || rel.tag_name}</a> · ${new Date(rel.published_at).toISOString().slice(0, 10)}`;
    $$("#dl .dl").forEach((c) => {
      const a = assets.find((x) => PICK[c.dataset.kind].test(x.name));
      if (!a) return;
      c.href = a.browser_download_url;
      $("[data-file]", c).textContent = `${a.name} · ${(a.size / 1048576).toFixed(0)} MB`;
    });
    if (os === "win") $("#hero-download").href = $('#dl .dl[data-kind="setup"]').href;
  })
  .catch(() => { /* offline or rate-limited: the cards keep pointing to the releases page */ });

/* ---------------------------------------------------------------- noise modes (selector + shared state) */
const MODES = {
  "anc-high": { a: 0.97, tint: 0, text: "Noise cancellation, high: almost every sound is cancelled before it reaches you." },
  "anc-mid": { a: 0.72, tint: 0, text: "Noise cancellation, medium: most of the outside noise is cancelled." },
  "anc-low": { a: 0.42, tint: 0, text: "Noise cancellation, low: a light reduction of the outside noise." },
  adaptive: { a: -1, tint: 0, text: "Adaptive: the cancellation follows the noise around you." },
  transparency: { a: 0, tint: 1, text: "Transparency: the world comes through, as if you wore nothing." },
  off: { a: 0, tint: 0, text: "Off: no processing, every sound goes straight through." },
};
let mode = MODES["anc-high"];
const modeChips = $$("#modes .chip");
modeChips.forEach((b) => b.addEventListener("click", () => {
  modeChips.forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
  mode = MODES[b.dataset.mode];
  $("#modes-caption").textContent = mode.text;
}));

/* ---------------------------------------------------------------- 3D hero (three.js) */
const hero = $("#hero"), canvas = $("#gl");
let glReady = Promise.resolve();
function webglOK() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}
if (webglOK()) {
  glReady = import("./vendor/three.module.min.js").then(initGL).catch((e) => { console.warn("3D disabled:", e); });
}

function initGL(THREE) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 18);

  // soft studio environment drawn on a canvas, so the glossy material has something to reflect
  const envc = document.createElement("canvas"); envc.width = 512; envc.height = 256;
  const g = envc.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.45, "#dfe2ff"); grad.addColorStop(0.62, "#9aa6ff"); grad.addColorStop(1, "#1a2ffb");
  g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#fff"; g.fillRect(70, 40, 120, 26); g.fillRect(340, 70, 90, 18);
  g.fillStyle = "#c1ff00"; g.fillRect(250, 120, 60, 12);
  const envTex = new THREE.CanvasTexture(envc);
  envTex.mapping = THREE.EquirectangularReflectionMapping; envTex.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(envTex).texture;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8bfff, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(5, 8, 7); scene.add(key);
  const blue = new THREE.PointLight(0x1a2ffb, 70, 40); blue.position.set(-9, -3, 5); scene.add(blue);
  const green = new THREE.PointLight(0xc1ff00, 45, 40); green.position.set(9, -6, 4); scene.add(green);

  // "noise": capsules fly toward the earbuds; the selected mode decides what happens at the edge of the zone
  const small = innerWidth < 800;
  const N = reduce ? 50 : small ? 38 : 76;
  const palette = [0x1a2ffb, 0xc1ff00, 0xff4c41, 0x8832f7, 0xffffff, 0x0a0b10, 0x1a2ffb, 0xffffff].map((c) => new THREE.Color(c));
  const greenTint = new THREE.Color(0x7dff9a), tmpCol = new THREE.Color();
  const geo = new THREE.CapsuleGeometry(0.22, 0.62, 8, 20);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.1 });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const target = new THREE.Vector3(5, 0.55, 0);   // the earbuds (updated by layout())
  let zone = 3.1;                                  // radius where the mode acts
  const wideNow = () => camera.aspect > 1.1;
  function spawn(p, first) {
    const wide = wideNow();
    let th;
    do { th = rnd(-Math.PI, Math.PI); } while (wide && Math.cos(th) < -0.3 && Math.random() < 0.9);  // the title lives on the left
    const rx = wide ? 12.5 : 6.5, ry = wide ? 7 : 9;
    const f = first ? Math.random() : 1;                       // first wave: spread along the path
    p.x = target.x + Math.cos(th) * rx * f + 0.001; p.y = target.y + Math.sin(th) * ry * f; p.z = rnd(-2.5, 2);
    const ax = target.x + rnd(-1, 1) * zone * 0.85, ay = target.y + rnd(-1, 1) * zone * 0.85;
    const dx = ax - p.x, dy = ay - p.y, d = Math.hypot(dx, dy) || 1, sp = rnd(1.5, 3.0);
    p.vx = (dx / d) * sp; p.vy = (dy / d) * sp; p.vz = rnd(-0.1, 0.1);
    p.rx = rnd(0, 6.28); p.ry = rnd(0, 6.28); p.rz = rnd(0, 6.28); p.wx = rnd(-1.2, 1.2); p.wy = rnd(-1.2, 1.2); p.wz = rnd(-1.2, 1.2);
    p.s = rnd(0.6, 1.25); p.state = 0; p.t = 0;
    p.rolled = Math.hypot(p.x - target.x, p.y - target.y) < zone;   // already inside: leave it alone
    p.tint = 0;
  }
  const P = [];
  for (let i = 0; i < N; i++) { const p = { c: palette[i % palette.length] }; P.push(p); mesh.setColorAt(i, p.c); }

  // "anti-noise" pulses where a sound is cancelled, and a thin shield showing where the mode acts
  const pulses = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xc1ff00, transparent: true, opacity: 0, depthWrite: false }));
    m.visible = false; scene.add(m); pulses.push({ m, age: 1 });
  }
  let pulseIdx = 0;
  function pulse(x, y, z) { const q = pulses[pulseIdx++ % pulses.length]; q.age = 0; q.m.position.set(x, y, z); q.m.visible = true; }
  const shield = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 128), new THREE.MeshBasicMaterial({ color: 0x1a2ffb, transparent: true, opacity: 0.2, depthWrite: false }));
  scene.add(shield);

  // the hero piece: the real earbuds (transparent photos on two planes, tilting toward the pointer)
  const loader = new THREE.TextureLoader();
  const budTex = (url) => new Promise((res) => loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, () => res(null)));
  const buds = [];  // { g: group, base: {x,y,z,rz}, phase }
  const budGroup = new THREE.Group(); scene.add(budGroup);
  function glowTex(stops) {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const x = c.getContext("2d"), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, col]) => gr.addColorStop(o, col)); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }
  const glowBlue = glowTex([[0, "rgba(26,47,251,.55)"], [0.5, "rgba(136,50,247,.22)"], [1, "rgba(136,50,247,0)"]]);
  const glowGreen = glowTex([[0, "rgba(120,255,140,.5)"], [0.5, "rgba(193,255,0,.2)"], [1, "rgba(193,255,0,0)"]]);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), new THREE.MeshBasicMaterial({ map: glowBlue, transparent: true, depthWrite: false }));
  glow.position.z = -2; budGroup.add(glow);
  const texReady = Promise.all([budTex("img/ear-left.webp"), budTex("img/ear-right.webp")]).then(([tl, tr]) => {
    [[tl, 0], [tr, 1]].forEach(([tex, k]) => {
      if (!tex) return;
      const h = 4.2, w = h * (tex.image.width / tex.image.height);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.3, toneMapped: false }));
      const g = new THREE.Group(); g.add(m); budGroup.add(g); buds.push({ g, k, phase: k * 1.9 });
    });
    layout();
  });

  // sizing
  let W = 1, H = 1, wide = true;
  function layout() {
    wide = camera.aspect > 1.1;
    budGroup.position.set(wide ? 5.0 : 0, wide ? 0.55 : 3.7, 0);
    budGroup.scale.setScalar(wide ? 1 : 0.5);
    glow.scale.setScalar(wide ? 1 : 0.8);
    target.set(budGroup.position.x, budGroup.position.y, 0);
    zone = wide ? 3.1 : 1.7;
    shield.scale.setScalar(zone);
    buds.forEach(({ g, k }) => g.position.set((k ? 1 : -1) * 1.5, 0, k ? -0.7 : 0.3));
  }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;   // the canvas is 100vh tall: size the view from it, never from the hero
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    layout();
  }
  addEventListener("resize", resize); resize();

  // pointer in world space (z = 0 plane)
  const mouse = { x: 0, y: 0, wx: 99, wy: 99, down: false, active: false };
  const ray = new THREE.Vector3();
  function pointerWorld(e) {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1; mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.set(mouse.x, mouse.y, 0.5).unproject(camera).sub(camera.position).normalize();
    const t = -camera.position.z / ray.z;
    mouse.wx = camera.position.x + ray.x * t; mouse.wy = camera.position.y + ray.y * t;
    mouse.active = r.bottom > 0 && r.top < innerHeight;
  }
  addEventListener("pointermove", (e) => { pointerWorld(e); hint(); });
  addEventListener("pointerdown", (e) => {
    pointerWorld(e); hint();
    if (e.target.closest("a,button,nav,.menu,.lightbox,summary") || !mouse.active || scrollY > innerHeight * 0.9) return;
    mouse.down = true;
    for (const p of P) {            // shove the capsules near the click
      const dx = p.x - mouse.wx, dy = p.y - mouse.wy, d = Math.hypot(dx, dy) + 0.4;
      const f = Math.max(0, 1 - d / 7) * 5;
      p.vx += (dx / d) * f; p.vy += (dy / d) * f; p.wx += rnd(-3, 3); p.wy += rnd(-3, 3);
    }
  });
  addEventListener("pointerup", () => { mouse.down = false; });
  let hinted = false;
  function hint() { if (!hinted) { hinted = true; const h = $("#hint"); if (h) h.style.opacity = 0; } }

  const dummy = new THREE.Object3D();
  P.forEach((p) => spawn(p, true));
  let t0 = performance.now(), running = false;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.04, (now - t0) / 1000); t0 = now;
    const time = now / 1000;
    const att = mode.a < 0 ? 0.5 + 0.45 * Math.sin(time / 1.5) : mode.a;
    const farLimit = wideNow() ? 15 : 12;
    for (let i = 0; i < N; i++) {
      const p = P[i];
      const dx = p.x - target.x, dy = p.y - target.y, d = Math.hypot(dx, dy);
      if (p.state === 0) {
        if (!p.rolled && d < zone) {                  // enters the zone: the mode decides its fate, once
          p.rolled = true;
          if (Math.random() < att) { p.state = 1; p.t = 0; pulse(p.x, p.y, p.z); }
        }
        if (mouse.active) {                            // gentle push from the pointer
          const mx = p.x - mouse.wx, my = p.y - mouse.wy, d2 = mx * mx + my * my;
          if (d2 < 6) { const dd = Math.sqrt(d2) + 0.05, f = (1 - dd / 2.45) * 9; p.vx += (mx / dd) * f * dt; p.vy += (my / dd) * f * dt; }
        }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        p.rx += p.wx * dt; p.ry += p.wy * dt; p.rz += p.wz * dt;
        const inside = d < zone * 1.05 && mode.tint ? 1 : 0;
        p.tint = lerp(p.tint, inside, 0.12);
        if (p.rolled && d > farLimit && (dx * p.vx + dy * p.vy) > 0) spawn(p, false);
        else if (d > farLimit * 1.6) spawn(p, false);
      } else {                                         // cancelled: shrinks away
        p.t += dt / 0.4;
        p.vx *= Math.pow(0.05, dt); p.vy *= Math.pow(0.05, dt);
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.rx += p.wx * dt * 6; p.ry += p.wy * dt * 6;
        if (p.t >= 1) spawn(p, false);
      }
      const sc = p.state === 1 ? p.s * Math.max(0, 1 - p.t * p.t) : p.s;
      dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.rx, p.ry, p.rz); dummy.scale.setScalar(sc);
      dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      tmpCol.copy(p.c).lerp(greenTint, p.tint); mesh.setColorAt(i, tmpCol);
    }
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
    for (const q of pulses) {
      if (!q.m.visible) continue;
      q.age += dt / 0.55;
      if (q.age >= 1) { q.m.visible = false; continue; }
      q.m.scale.setScalar(0.25 + q.age * 1.5); q.m.material.opacity = (1 - q.age) * 0.9;
    }
    // shield + glow follow the mode
    const greenMode = mode.tint === 1, offMode = mode === MODES.off;
    shield.material.color.set(greenMode ? 0x7dff9a : 0x1a2ffb);
    shield.material.opacity = offMode ? 0.05 : greenMode ? 0.28 : 0.14 + att * 0.3 + Math.sin(time * 2.2) * 0.04;
    shield.position.set(target.x, target.y, 0);
    glow.material.map = greenMode ? glowGreen : glowBlue;
    glow.material.opacity = offMode ? 0.35 : 1;
    // the earbuds tilt toward the pointer and float
    budGroup.rotation.y = lerp(budGroup.rotation.y, mouse.x * 0.35, 0.05);
    budGroup.rotation.x = lerp(budGroup.rotation.x, -mouse.y * 0.18, 0.05);
    for (const b of buds) {
      b.g.position.y = Math.sin(time * 0.9 + b.phase) * 0.16;
      b.g.rotation.z = (b.k ? -0.06 : 0.06) + Math.sin(time * 0.6 + b.phase) * 0.035;
      b.g.rotation.y = Math.sin(time * 0.5 + b.phase) * 0.12;
    }
    // the scroll pulls the camera back a bit while the hero leaves
    camera.position.z = 18 + clamp(scrollY / innerHeight, 0, 1) * 5;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  function start() { if (!running && !reduce) { running = true; t0 = performance.now(); requestAnimationFrame(frame); } }
  if (reduce) { texReady.then(() => { running = true; frame(performance.now()); running = false; }); }
  else {
    new IntersectionObserver((es) => { if (es[0].isIntersecting) start(); else running = false; }).observe(hero);
    document.addEventListener("visibilitychange", () => { if (document.hidden) running = false; else start(); });
    start();
  }
  return texReady;
}

/* ---------------------------------------------------------------- loader */
(async function boot() {
  const num = $("#loader-num"), bar = $("#loader-bar"), loader = $("#loader");
  let shown = 0, target = 8, ready = false;
  const minTime = reduce ? 0 : 1300, t0 = performance.now();
  const parts = [document.fonts ? document.fonts.ready : Promise.resolve(), glReady,
    new Promise((res) => { const i = new Image(); i.onload = i.onerror = res; i.src = "img/home.webp"; })];
  let doneParts = 0;
  parts.forEach((p) => Promise.resolve(p).catch(() => {}).then(() => { doneParts++; target = 8 + (doneParts / parts.length) * 92; }));
  (function tick() {
    const elapsed = performance.now() - t0;
    const cap = clamp(elapsed / (minTime || 1), 0, 1) * 100;
    shown = lerp(shown, Math.min(target, cap), 0.12);
    const v = Math.min(100, Math.round(shown));
    num.textContent = v; bar.style.width = v + "%";
    if (doneParts === parts.length && elapsed >= minTime && v >= 99 && !ready) {
      ready = true; num.textContent = 100; bar.style.width = "100%";
      setTimeout(() => {
        body.classList.remove("is-loading"); body.classList.add("loaded"); loader.classList.add("done");
        setTimeout(() => { loader.style.display = "none"; }, 1300);
      }, 250);
      return;
    }
    requestAnimationFrame(tick);
  })();
  setTimeout(() => { if (!ready) { body.classList.remove("is-loading"); body.classList.add("loaded"); loader.classList.add("done"); } }, 9000); // never trap the visitor
})();
