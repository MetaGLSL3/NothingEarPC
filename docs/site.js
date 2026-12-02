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

  // swarm of capsules
  const small = innerWidth < 800;
  const N = reduce ? 60 : small ? 42 : 90;
  const palette = [0x1a2ffb, 0xc1ff00, 0xff4c41, 0x8832f7, 0xffffff, 0x0a0b10, 0x1a2ffb, 0xffffff].map((c) => new THREE.Color(c));
  const geo = new THREE.CapsuleGeometry(0.26, 0.78, 8, 20);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.1 });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  scene.add(mesh);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const P = [];
  for (let i = 0; i < N; i++) {
    mesh.setColorAt(i, palette[i % palette.length]);
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
    P.push({
      hx: Math.cos(a) * r * 11, hy: Math.sin(a) * r * 5.6, hz: rnd(-4, 3),
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
      rx: rnd(0, 6.28), ry: rnd(0, 6.28), rz: rnd(0, 6.28), wx: rnd(-1, 1), wy: rnd(-1, 1), wz: rnd(-1, 1),
      s: rnd(0.55, 1.35), ph: rnd(0, 6.28),
    });
    P[i].x = P[i].hx; P[i].y = P[i].hy; P[i].z = P[i].hz;
  }
  mesh.instanceColor.needsUpdate = true;

  // the hero piece: the real earbuds (transparent photos on two planes, tilting toward the pointer)
  const loader = new THREE.TextureLoader();
  const budTex = (url) => new Promise((res) => loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, () => res(null)));
  const buds = [];  // { g: group, base: {x,y,z,rz}, phase }
  const budGroup = new THREE.Group(); scene.add(budGroup);
  const glowc = document.createElement("canvas"); glowc.width = glowc.height = 256;
  { const c = glowc.getContext("2d"), gr = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(26,47,251,.55)"); gr.addColorStop(0.5, "rgba(136,50,247,.22)"); gr.addColorStop(1, "rgba(136,50,247,0)");
    c.fillStyle = gr; c.fillRect(0, 0, 256, 256); }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowc), transparent: true, depthWrite: false }));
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
    budGroup.position.set(wide ? 5.0 : 0, wide ? 0.55 : 3.95, 0);
    budGroup.scale.setScalar(wide ? 1 : 0.5);
    glow.scale.setScalar(wide ? 1 : 0.8);
    buds.forEach(({ g, k }) => g.position.set((k ? 1 : -1) * 1.5, 0, k ? -0.7 : 0.3));
  }
  function resize() {
    W = hero.clientWidth; H = Math.min(hero.clientHeight, innerHeight * 1.2);
    renderer.setSize(W, hero.clientHeight, false);
    camera.aspect = W / hero.clientHeight; camera.updateProjectionMatrix();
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
    for (const p of P) {            // burst away from the click
      const dx = p.x - mouse.wx, dy = p.y - mouse.wy, d = Math.hypot(dx, dy) + 0.4;
      const f = Math.max(0, 1 - d / 9) * 3.2;
      p.vx += (dx / d) * f; p.vy += (dy / d) * f; p.wx += rnd(-3, 3); p.wy += rnd(-3, 3);
    }
  });
  addEventListener("pointerup", () => { mouse.down = false; });
  let hinted = false;
  function hint() { if (!hinted) { hinted = true; const h = $("#hint"); if (h) h.style.opacity = 0; } }

  const dummy = new THREE.Object3D();
  let t0 = performance.now(), running = false;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.04, (now - t0) / 1000); t0 = now;
    const time = now / 1000;
    for (let i = 0; i < N; i++) {
      const p = P[i];
      // spring to home + slow drift
      const tx = p.hx + Math.sin(time * 0.35 + p.ph) * 0.9, ty = p.hy + Math.cos(time * 0.3 + p.ph * 1.3) * 0.7, tz = p.hz + Math.sin(time * 0.25 + p.ph) * 0.6;
      p.vx += (tx - p.x) * 0.9 * dt; p.vy += (ty - p.y) * 0.9 * dt; p.vz += (tz - p.z) * 0.9 * dt;
      // pointer repulsion
      if (mouse.active) {
        const dx = p.x - mouse.wx, dy = p.y - mouse.wy, d2 = dx * dx + dy * dy;
        if (d2 < 11) { const d = Math.sqrt(d2) + 0.05, f = (1 - d / 3.4) * (mouse.down ? -1.6 : 2.6); p.vx += (dx / d) * f * dt * 14; p.vy += (dy / d) * f * dt * 14; p.wz += f * dt * 6; }
      }
      const damp = Math.pow(0.12, dt);
      p.vx *= damp; p.vy *= damp; p.vz *= damp;
      p.x += p.vx * dt * 3.6; p.y += p.vy * dt * 3.6; p.z += p.vz * dt * 3.6;
      p.wx *= Math.pow(0.35, dt); p.wy *= Math.pow(0.35, dt); p.wz *= Math.pow(0.35, dt);
      p.rx += (p.wx * 0.4 + 0.15) * dt; p.ry += (p.wy * 0.4 + 0.2) * dt; p.rz += (p.wz * 0.4 + 0.1) * dt;
      dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.rx, p.ry, p.rz); dummy.scale.setScalar(p.s);
      dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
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
