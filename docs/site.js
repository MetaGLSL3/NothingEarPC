(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- scroll progress + sticky nav ---------- */
  const bar = $("#progress"), nav = $("#nav");
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    nav.classList.toggle("scrolled", h.scrollTop > 24);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll (staggered inside each group) ---------- */
  const groups = new Map();
  $$(".reveal").forEach((el) => {
    const p = el.parentElement;
    const i = groups.get(p) || 0;
    groups.set(p, i + 1);
    el.style.setProperty("--d", Math.min(i, 8) * 0.08 + "s");
  });
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$(".reveal").forEach((el) => io.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("in"));
  }

  /* ---------- animated counters ---------- */
  const count = (el) => {
    const to = +el.dataset.count;
    if (reduce || to === 0) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { count(e.target); co.unobserve(e.target); }
    }), { threshold: 0.6 });
    $$("[data-count]").forEach((el) => co.observe(el));
  } else { $$("[data-count]").forEach(count); }

  /* ---------- cursor spotlight on cards ---------- */
  $$(".card, .plat-card, .dl-card, .step").forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", e.clientX - r.left + "px");
      c.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------- screenshot gallery + 3D tilt ---------- */
  const SCREENS = [
    ["home", "Home", "Connection state, battery of each earbud and the case, and the active mode."],
    ["noise", "Noise", "Noise cancellation, transparency or off, with a live visual of the active mode."],
    ["equalizer", "Equalizer", "Presets and a 3-band custom curve, with import and export of profiles."],
    ["gestures", "Gestures", "The action of every gesture, earbud by earbud, drawn on the earbuds."],
    ["volume", "Volume", "Volume and mute of the earbuds' audio output."],
    ["automation", "Automation", "Profiles applied according to the program in the foreground."],
    ["settings", "Settings", "In-ear detection, low latency, fit test, notifications, safe mode and language."],
    ["advanced", "Advanced", "Low-battery threshold, global shortcuts and the local API."],
    ["info", "Info", "Model, firmware, connection details and supported features."],
    ["console", "Console", "Raw frames for diagnostics, with export."],
    ["about", "About", "Version, license, credits and technical information to copy."],
  ];
  const tabs = $("#tabs"), shot = $("#shot"), title = $("#frame-title"), cap = $("#shot-caption"), frame = $("#frame");
  SCREENS.forEach(([id, name], i) => {
    const b = document.createElement("button");
    b.className = "tab"; b.role = "tab"; b.textContent = name; b.dataset.id = id;
    b.setAttribute("aria-selected", i === 0 ? "true" : "false");
    b.addEventListener("click", () => select(i));
    tabs.appendChild(b);
  });
  let cur = 0;
  function select(i) {
    cur = i;
    const [id, name, text] = SCREENS[i];
    $$(".tab", tabs).forEach((t, k) => t.setAttribute("aria-selected", k === i ? "true" : "false"));
    shot.classList.add("swap");
    setTimeout(() => {
      shot.src = "img/" + id + ".webp";
      shot.alt = name + " screen of Nothing Ear PC";
      title.textContent = name;
      cap.textContent = text;
      shot.onload = () => shot.classList.remove("swap");
      setTimeout(() => shot.classList.remove("swap"), 400);
    }, reduce ? 0 : 180);
  }
  cap.textContent = SCREENS[0][2];
  tabs.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") select((cur + 1) % SCREENS.length);
    else if (e.key === "ArrowLeft") select((cur + SCREENS.length - 1) % SCREENS.length);
    else return;
    $$(".tab", tabs)[cur].focus();
  });
  if (!reduce) {
    frame.addEventListener("pointermove", (e) => {
      const r = frame.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform = `perspective(1100px) rotateY(${x * 7}deg) rotateX(${-y * 6}deg) scale(1.01)`;
    });
    frame.addEventListener("pointerleave", () => { frame.style.transform = ""; });
  }

  /* ---------- hero FX: outside noise vs. the active mode ---------- */
  const MODES = {
    "anc-high": { a: 0.96, hue: 8, text: "Illustration: outside noise is cancelled before it reaches you." },
    "anc-mid": { a: 0.72, hue: 8, text: "Illustration: most of the outside noise is cancelled." },
    "anc-low": { a: 0.42, hue: 8, text: "Illustration: a light reduction of the outside noise." },
    adaptive: { a: -1, hue: 28, text: "Illustration: the cancellation adapts to the noise around you." },
    transparency: { a: 0, hue: 150, text: "Illustration: the world comes through, as if you wore nothing." },
    off: { a: 0, hue: 215, text: "Illustration: no processing, noise passes through." },
  };
  let mode = MODES["anc-high"];
  $$("#modes .chip").forEach((b) => b.addEventListener("click", () => {
    $$("#modes .chip").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    mode = MODES[b.dataset.mode];
    $("#demo-caption").textContent = mode.text;
  }));

  const cv = $("#fx"), ctx = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1, parts = [], running = true, mx = 0, my = 0, tmx = 0, tmy = 0, att = 0.96;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function resize() {
    DPR = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.round(Math.min(170, Math.max(70, (W * H) / 9000)));
    parts = Array.from({ length: n }, () => spawn(true));
  }
  function spawn(anywhere) {
    const ang = Math.random() * Math.PI * 2, d = anywhere ? rnd(0, Math.hypot(W, H) / 2) : Math.hypot(W, H) / 2 + 20;
    return { ang, d, sp: rnd(0.35, 1.1), sz: rnd(0.8, 2.2), tw: Math.random() * 6.28, voice: Math.random() < 0.12 };
  }
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let t0 = performance.now();
  function frameFx(now) {
    if (!running) return;
    const dt = Math.min(48, now - t0); t0 = now;
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    const cx = W / 2 + mx * 14, cy = H * 0.5 + my * 10;
    const target = mode.a < 0 ? 0.5 + 0.4 * Math.sin(now / 1400) : mode.a;
    att += (target - att) * 0.04;
    ctx.clearRect(0, 0, W, H);

    const R = Math.min(W, H) * 0.26;           // radius where cancellation is complete
    const hue = mode.hue;
    // central glow
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6);
    g.addColorStop(0, `hsla(${hue},95%,60%,${0.12 + att * 0.1})`);
    g.addColorStop(1, `hsla(${hue},95%,60%,0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.6, 0, 7); ctx.fill();
    // "silence" rings
    const ringN = 4;
    for (let i = 0; i < ringN; i++) {
      const k = ((now / 3200 + i / ringN) % 1);
      ctx.strokeStyle = `hsla(${hue},95%,65%,${(1 - k) * (0.08 + att * 0.28)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, R * (0.35 + k * 0.95), 0, 7); ctx.stroke();
    }
    // incoming noise
    for (const p of parts) {
      p.d -= p.sp * (dt / 16) * 1.1;
      if (p.d < R * 0.12) Object.assign(p, spawn(false));
      const x = cx + Math.cos(p.ang) * p.d, y = cy + Math.sin(p.ang) * p.d;
      let a = 0.75;
      const inside = 1 - smooth(R * 0.55, R * 1.35, p.d);   // 0 far .. 1 near the ears
      if (p.voice && mode.a === 0 && hue === 150) { a = 0.95; }  // transparency lets voices through
      else a *= 1 - att * inside;
      if (a < 0.02) continue;
      const tw = 0.75 + 0.25 * Math.sin(now / 400 + p.tw);
      ctx.fillStyle = p.voice && hue === 150 ? `hsla(150,85%,65%,${a * tw})` : `hsla(${hue === 8 || hue === 28 ? 20 : 215},20%,92%,${a * tw})`;
      ctx.beginPath(); ctx.arc(x, y, p.sz, 0, 7); ctx.fill();
    }
    // core
    ctx.fillStyle = `hsl(${hue},95%,62%)`;
    ctx.shadowColor = `hsl(${hue},95%,60%)`; ctx.shadowBlur = 24;
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    requestAnimationFrame(frameFx);
  }
  const hero = $(".hero");
  addEventListener("resize", resize);
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    tmx = (e.clientX - r.left) / r.width - 0.5; tmy = (e.clientY - r.top) / r.height - 0.5;
  });
  resize();
  if (reduce) {
    running = true; frameFx(performance.now()); running = false;   // one static frame
  } else {
    new IntersectionObserver((es) => {
      const vis = es[0].isIntersecting;
      if (vis && !running) { running = true; t0 = performance.now(); requestAnimationFrame(frameFx); }
      if (!vis) running = false;
    }).observe(hero);
    requestAnimationFrame(frameFx);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) running = false;
    else if (!running && !reduce) { running = true; t0 = performance.now(); requestAnimationFrame(frameFx); }
  });

  /* ---------- downloads: real file names from the latest release (falls back to the releases page) ---------- */
  const ua = navigator.userAgent || "", plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  const os = /win/i.test(plat + ua) ? "win" : /mac|iphone|ipad/i.test(plat + ua) ? "mac" : /linux|x11|cros/i.test(plat + ua) && !/android/i.test(ua) ? "linux" : "other";
  $$("#dl .dl-card").forEach((c) => c.classList.toggle("is-mine", c.dataset.os === os));
  const label = { win: "Download for Windows", mac: "Download for macOS", linux: "Download for Linux", other: "Download" }[os];
  $("#hero-download-label").textContent = label;
  const note = { win: "Windows 11 · 64-bit · free under an end-user license", mac: "macOS · experimental build · free under an end-user license", linux: "Linux x86_64 · experimental build · free under an end-user license", other: "Windows 11 (validated), Linux and macOS (experimental)" }[os];
  $("#hero-note").textContent = note;

  const PICK = { setup: /setup-win64\.exe$/, portable: /portable-win64\.zip$/, "mac-arm": /macos-arm64\.dmg$/, "mac-intel": /macos-x86_64\.dmg$/, linux: /linux-x86_64\.tar\.gz$/ };
  fetch("https://api.github.com/repos/MetaGLSL3/NothingEarPC/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((rel) => {
      const assets = rel.assets || [];
      $("#release-line").innerHTML = `Latest release: <a href="${rel.html_url}">${rel.name || rel.tag_name}</a> · ${new Date(rel.published_at).toISOString().slice(0, 10)}`;
      $$("#dl .dl-card").forEach((c) => {
        const a = assets.find((x) => PICK[c.dataset.kind].test(x.name));
        if (!a) return;
        c.href = a.browser_download_url;
        const f = $("[data-file]", c);
        f.textContent = `${a.name} · ${(a.size / 1048576).toFixed(0)} MB`;
      });
      const mine = $$("#dl .dl-card.is-mine")[0];
      if (mine && os === "win") {
        const setup = $('#dl .dl-card[data-kind="setup"]');
        $("#hero-download").href = setup.href;
      }
    })
    .catch(() => { /* offline or rate-limited: the cards keep pointing to the releases page */ });
  $("#hero-download").addEventListener("click", () => { /* default: jump to the download section unless a direct link was set */ });
})();
