/* =========================================================
   Mayank Kumar Yadav — Portfolio · UI + animations (GSAP + Lenis)
   ========================================================= */
(function () {
  "use strict";

  const IMG = "assets/img/";
  const VID = "assets/videos/";

  /* ---------------- project data ---------------- */
  const PROJECTS = [
    {
      title: "Ultrasonic Proximity <em>Alert</em>",
      name: "Ultrasonic Proximity Alert",
      desc: "An HC-SR04 ultrasonic sensor keeps measuring the distance in front of it. The moment an object — here, a pen — comes closer than the set threshold, the LED switches on. A potentiometer sets that threshold live, no re-upload needed.",
      how: [
        "Trigger pulse → echo time → distance in cm",
        "Potentiometer on an analog pin sets the trigger distance",
        "LED + resistor on a digital pin as the alert",
      ],
      tags: ["Arduino UNO", "HC-SR04", "Potentiometer", "LED"],
      main: { type: "video", src: VID + "proximity-threshold.mp4", poster: IMG + "10.jpg" },
      back: [IMG + "7.jpg", IMG + "6.jpg"],
      media: [
        { type: "video", src: VID + "proximity-threshold.mp4", poster: IMG + "10.jpg" },
        { type: "img", src: IMG + "7.jpg" },
        { type: "img", src: IMG + "6.jpg" },
        { type: "img", src: IMG + "8.jpg" },
      ],
    },
    {
      title: "Distance → Serial <em>Monitor</em>",
      name: "Ultrasonic Distance → Serial Monitor",
      desc: "The same sensor rig, but now the readings stream to the Arduino IDE Serial Monitor in real time — so you can watch the numbers change as the pen moves closer and the LED reacts.",
      how: [
        "Serial.begin() + Serial.println() for live distance logs",
        "Used to calibrate the alert threshold with real numbers",
        "Debugging hardware with data instead of guesswork",
      ],
      tags: ["Arduino IDE", "Serial Monitor", "HC-SR04", "Calibration"],
      main: { type: "video", src: VID + "ultrasonic-serial.mp4", poster: IMG + "12.jpg" },
      back: [IMG + "8.jpg", IMG + "12.jpg"],
      media: [
        { type: "video", src: VID + "ultrasonic-serial.mp4", poster: IMG + "12.jpg" },
        { type: "img", src: IMG + "8.jpg" },
        { type: "img", src: IMG + "12.jpg" },
      ],
    },
    {
      title: "Sensor-Triggered <em>LED</em>",
      name: "Sensor-Triggered LED",
      desc: "A digital sensor module wired straight to the UNO. When the sensor fires, the board lights up its LED — a clean test of reading a digital input and reacting instantly.",
      how: [
        "Module powered from 5V / GND, signal to a digital pin",
        "digitalRead() → digitalWrite() on the LED",
        "Quick loop with no blocking delays",
      ],
      tags: ["Arduino UNO", "Digital Input", "Sensor Module"],
      main: { type: "video", src: VID + "sensor-trigger.mp4", poster: IMG + "11.jpg" },
      back: [IMG + "11.jpg"],
      media: [
        { type: "video", src: VID + "sensor-trigger.mp4", poster: IMG + "11.jpg" },
        { type: "img", src: IMG + "11.jpg" },
      ],
    },
    {
      title: "Potentiometer LED <em>Dimmer</em>",
      name: "Potentiometer LED Dimmer",
      desc: "Turn the knob, change the brightness. The potentiometer's 0–1023 analog value is mapped to a 0–255 PWM signal that smoothly dims and brightens the LED.",
      how: [
        "analogRead(A0) → map(0–1023 → 0–255)",
        "analogWrite() on a PWM pin drives the LED",
        "Intro to analog vs. digital signals",
      ],
      tags: ["Arduino UNO", "PWM", "analogRead", "Potentiometer"],
      main: { type: "img", src: IMG + "5.jpg" },
      back: [IMG + "4.jpg"],
      media: [{ type: "img", src: IMG + "5.jpg" }, { type: "img", src: IMG + "4.jpg" }],
    },
    {
      title: "Multi-LED <em>Circuit</em>",
      name: "Multi-LED Circuit",
      desc: "Four LEDs, each on its own digital pin, with a potentiometer as an input — practice in wiring several outputs neatly on a breadboard and controlling them together from code.",
      how: [
        "4 independent outputs with current-limiting",
        "Potentiometer as a control input",
        "Clean breadboard layout with colour-coded jumpers",
      ],
      tags: ["Arduino UNO", "Breadboard", "LEDs", "Wiring"],
      main: { type: "img", src: IMG + "1.jpg" },
      back: [IMG + "2.jpg"],
      media: [{ type: "img", src: IMG + "1.jpg" }, { type: "img", src: IMG + "2.jpg" }],
    },
    {
      title: "Calculator <em>App</em>",
      name: "Calculator App",
      desc: "An Android calculator built in MIT App Inventor: two number inputs, four operation buttons (+ − × ÷) and a live result — designing the screen and wiring up the logic with blocks.",
      how: [
        "UI designed in the App Inventor designer",
        "Block-based event handlers for each operator",
        "Handles all four basic operations",
      ],
      tags: ["MIT App Inventor", "Android", "UI Design"],
      main: { type: "img", src: IMG + "3.jpg" },
      back: [],
      media: [{ type: "img", src: IMG + "3.jpg" }],
    },
  ];
  const BENCH = ["1.jpg", "2.jpg", "4.jpg", "5.jpg", "6.jpg", "7.jpg", "8.jpg", "3.jpg"];
  const GREETINGS = ["Hello", "नमस्ते", "Hola", "Bonjour", "Ciao", "こんにちは", "Hallo", "Olá", "I'm Mayank"];

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const small = matchMedia("(max-width: 960px)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  /* ---------------- render ---------------- */
  const shot = (m, cls) => m.type === "video"
    ? `<div class="project__shot ${cls}"><video muted loop playsinline preload="metadata" poster="${m.poster}" data-autoplay><source src="${m.src}" type="video/mp4" /></video></div>`
    : `<div class="project__shot ${cls}"><img src="${m.src}" alt="" loading="lazy" /></div>`;

  $("#projectList").innerHTML = PROJECTS.map((p, i) => {
    const backs = p.back.slice(0, 2).map((src, j) => shot({ type: "img", src }, j ? "project__shot--back2" : "project__shot--back")).join("");
    const hasVid = p.media.some((m) => m.type === "video");
    const badge = hasVid ? `<span class="project__badge"><i></i>Video</span>` : `<span class="project__badge">${p.media.length} photo${p.media.length > 1 ? "s" : ""}</span>`;
    return `
      <article class="project" data-index="${i}">
        <div class="project__media" role="button" tabindex="0" aria-label="Open ${p.name} media">
          <div class="project__stack">${shot(p.main, "project__shot--main")}${backs}</div>
          ${badge}
        </div>
        <div class="project__info">
          <span class="project__num">0${i + 1} / 0${PROJECTS.length}</span>
          <h3 class="project__title">${p.title}</h3>
          <p class="project__desc">${p.desc}</p>
          <ul class="project__how">${p.how.map((h) => `<li>${h}</li>`).join("")}</ul>
          <div class="project__tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>
        </div>
      </article>`;
  }).join("");

  const bench = $("#benchTrack");
  const benchHTML = BENCH.map((f) => `<img src="${IMG + f}" alt="Workbench photo" loading="lazy" data-file="${f}" />`).join("");
  bench.innerHTML = benchHTML + benchHTML;
  $("#year").textContent = new Date().getFullYear();

  // about paragraph → words (lit up by scroll)
  $$("[data-words]").forEach((el) => {
    el.setAttribute("aria-label", el.textContent.trim().replace(/\s+/g, " "));
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(" ");
  });

  /* ---------------- videos: play only when visible ---------------- */
  const vidObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()));
  }, { threshold: 0.35 });
  $$("video[data-autoplay]").forEach((v) => vidObserver.observe(v));

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
    lenis.stop();
  }
  const scrollToTarget = (hash) => {
    const t = hash === "#top" ? 0 : $(hash);
    if (lenis) lenis.scrollTo(t, { duration: 1.6 });
    else if (t === 0) scrollTo({ top: 0, behavior: "smooth" });
    else t && t.scrollIntoView({ behavior: "smooth" });
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const h = a.getAttribute("href");
    if (h.length > 1) { e.preventDefault(); scrollToTarget(h); }
  }));

  /* ---------------- lightbox ---------------- */
  const lb = $("#lightbox"), lbStage = $("#lbStage");
  let lbItems = [], lbIdx = 0, lbName = "";
  function lbRender() {
    const m = lbItems[lbIdx];
    lbStage.innerHTML = m.type === "video"
      ? `<video src="${m.src}" poster="${m.poster || ""}" controls autoplay playsinline loop></video>`
      : `<img src="${m.src}" alt="${lbName}" />`;
    $("#lbCount").textContent = `${String(lbIdx + 1).padStart(2, "0")} / ${String(lbItems.length).padStart(2, "0")}`;
    $("#lbTitle").textContent = lbName;
    const multi = lbItems.length > 1;
    $("#lbPrev").style.visibility = $("#lbNext").style.visibility = multi ? "visible" : "hidden";
    if (window.gsap && !reduceMotion) gsap.fromTo(lbStage.firstElementChild, { opacity: 0, scale: .95, filter: "blur(8px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: .6, ease: "expo.out" });
  }
  function lbOpen(items, name, idx = 0) {
    lbItems = items; lbName = name; lbIdx = Math.max(0, idx);
    lb.hidden = false; document.body.style.overflow = "hidden"; lenis && lenis.stop();
    lbRender(); $("#lbClose").focus();
  }
  function lbClose() { lb.hidden = true; lbStage.innerHTML = ""; document.body.style.overflow = ""; lenis && lenis.start(); }
  const lbStep = (d) => { lbIdx = (lbIdx + d + lbItems.length) % lbItems.length; lbRender(); };
  $("#lbClose").addEventListener("click", lbClose);
  $("#lbPrev").addEventListener("click", () => lbStep(-1));
  $("#lbNext").addEventListener("click", () => lbStep(1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target === lbStage) lbClose(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") lbClose();
    if (e.key === "ArrowLeft") lbStep(-1);
    if (e.key === "ArrowRight") lbStep(1);
  });
  $$(".project").forEach((card) => {
    const p = PROJECTS[+card.dataset.index];
    const media = $(".project__media", card);
    const open = () => lbOpen(p.media, p.name);
    media.addEventListener("click", open);
    media.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  bench.addEventListener("click", (e) => {
    const img = e.target.closest("img");
    if (img) lbOpen(BENCH.map((f) => ({ type: "img", src: IMG + f })), "Workbench", BENCH.indexOf(img.dataset.file));
  });

  /* ---------------- nav + progress ---------------- */
  const nav = $("#nav"), bar = $("#progressBar");
  let lastY = 0;
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("is-scrolled", y > 40);
    nav.classList.toggle("is-hidden", y > lastY && y > innerHeight * 0.8);
    lastY = y;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  addEventListener("scroll", onScroll, { passive: true });

  /* =========================================================
     ANIMATIONS
     ========================================================= */
  const loader = $("#loader");
  if (!window.gsap) { loader.remove(); document.body.classList.remove("is-loading"); return; }
  gsap.registerPlugin(ScrollTrigger);

  if (lenis) {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- custom cursor + magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    const cur = $("#cursor"), label = $("#cursorLabel");
    const cx = gsap.quickTo(cur, "x", { duration: .45, ease: "power3" });
    const cy = gsap.quickTo(cur, "y", { duration: .45, ease: "power3" });
    addEventListener("pointermove", (e) => { cur.classList.add("is-on"); cx(e.clientX); cy(e.clientY); });
    document.addEventListener("pointerover", (e) => {
      const t = e.target;
      const view = t.closest(".project__media, .bench__track img");
      const link = t.closest("a, button, .skill");
      cur.classList.toggle("is-view", !!view);
      cur.classList.toggle("is-link", !view && !!link);
      if (view) label.textContent = t.closest(".bench__track") ? "Open" : "View";
    });
    $$("[data-magnetic]").forEach((el) => {
      const mx = gsap.quickTo(el, "x", { duration: .6, ease: "elastic.out(1, .4)" });
      const my = gsap.quickTo(el, "y", { duration: .6, ease: "elastic.out(1, .4)" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * .3);
        my((e.clientY - r.top - r.height / 2) * .35);
      });
      el.addEventListener("pointerleave", () => { mx(0); my(0); });
    });
  } else {
    $("#cursor").remove();
  }

  /* ---------- initial states ---------- */
  gsap.set(".hi-line, .name-line", { yPercent: 115 });
  gsap.set(".name-line", { rotate: 4, transformOrigin: "0% 100%" });
  gsap.set(".idwrap__glow", { scale: 0, opacity: 0 });
  gsap.set(".idcard", { opacity: 0, rotateY: -70, rotateX: 18, y: 80, scale: .85, filter: "blur(12px)", transformPerspective: 1200 });
  gsap.set(".idcard__top, .idcard__main, .idcard__grid > div, .idcard__foot", { opacity: 0, y: 16 });
  gsap.set(".idwrap__chip", { opacity: 0, scale: .6, y: 20 });
  gsap.set(".nav", { opacity: 0, y: -20 });

  /* ---------- opening: greetings → curtain lifts → hero builds ---------- */
  function playOpening() {
    const word = $("#loaderWord"), count = $("#loaderCount");
    const path = $("#loaderPath");
    const curved = "M0 0 L1000 0 L1000 0 Q500 100 0 0 Z";
    const flat = "M0 0 L1000 0 L1000 0 Q500 0 0 0 Z";
    path.setAttribute("d", curved);

    const tl = gsap.timeline();
    const step = 0.17;
    const counter = { v: 0 };

    tl.to(".loader__word", { opacity: 1, y: 0, duration: .8, ease: "power3.out", startAt: { y: 24 } }, .1);
    GREETINGS.forEach((g, i) => {
      if (i === 0) return;
      const at = .9 + (i - 1) * step + (i === GREETINGS.length - 1 ? .25 : 0);
      tl.add(() => { word.textContent = g; }, at);
    });
    const end = .9 + (GREETINGS.length - 2) * step + .25;
    tl.to(counter, { v: 100, duration: end + .2, ease: "power1.inOut", onUpdate: () => { count.textContent = Math.round(counter.v); } }, 0)
      .to("#loaderBar", { scaleX: 1, duration: end + .2, ease: "power1.inOut" }, 0)
      .to(".loader__word", { scale: 1.06, duration: .6, ease: "power2.out" }, end)
      .addLabel("lift", end + .75)
      .to(".loader__word, .loader__foot", { opacity: 0, y: -40, duration: .5, ease: "power3.in" }, "lift-=0.25")
      .to(loader, { yPercent: -100, duration: 1.15, ease: "power4.inOut" }, "lift")
      .to(path, { attr: { d: flat }, duration: 1.15, ease: "power4.inOut" }, "lift")
      .add(() => { window.dispatchEvent(new Event("intro:open")); }, "lift")
      .add(() => { document.body.classList.remove("is-loading"); lenis && lenis.start(); }, "lift+=0.6")
      .add(() => { loader.remove(); ScrollTrigger.refresh(); }, "lift+=1.2");

    // hero
    tl.addLabel("hero", "lift+=0.55")
      .add(() => document.documentElement.style.setProperty("--hi-line", 1), "hero")
      .to(".hi-line", { yPercent: 0, duration: 1.1, ease: "expo.out" }, "hero")
      .to(".name-line", { yPercent: 0, rotate: 0, duration: 1.4, ease: "expo.out", stagger: .12 }, "hero+=0.1")
      .to(".hero .fade-up", { opacity: 1, y: 0, duration: 1.2, ease: "expo.out", stagger: .1 }, "hero+=0.5")
      .to(".nav", { opacity: 1, y: 0, duration: 1, ease: "expo.out" }, "hero+=0.6")
      // card: glow blooms → card swings in → details type in → chips settle
      .to(".idwrap__glow", { scale: 1, opacity: 1, duration: 1.8, ease: "expo.out" }, "hero")
      .to(".idcard", { opacity: 1, rotateY: 0, rotateX: 0, y: 0, scale: 1, filter: "blur(0px)", duration: 1.8, ease: "expo.out", clearProps: "filter" }, "hero+=0.15")
      .fromTo(".idcard__sheen", { xPercent: -120 }, { xPercent: 120, duration: 1.4, ease: "power2.inOut" }, "hero+=1")
      .to(".idcard__top, .idcard__main, .idcard__grid > div, .idcard__foot", { opacity: 1, y: 0, duration: .9, ease: "expo.out", stagger: .08 }, "hero+=0.7")
      .to(".idwrap__chip", { opacity: 1, scale: 1, y: 0, duration: 1, ease: "back.out(1.8)", stagger: .15 }, "hero+=1.3")
      .add(() => {
        gsap.to(".idcard", { y: -12, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.to(".idwrap__chip--a", { y: -10, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.to(".idwrap__chip--b", { y: 10, duration: 3.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
    return tl;
  }

  if (reduceMotion) {
    loader.remove();
    document.body.classList.remove("is-loading");
    document.documentElement.style.setProperty("--hi-line", 1);
    gsap.set(".hi-line, .name-line, .title-line", { yPercent: 0, rotate: 0 });
    gsap.set(".fade-up, .project__info > *, .nav, .idwrap__chip, .idwrap__glow, .idcard__top, .idcard__main, .idcard__grid > div, .idcard__foot", { opacity: 1, y: 0, scale: 1 });
    gsap.set(".idcard", { opacity: 1, rotateY: 0, rotateX: 0, y: 0, scale: 1, filter: "none" });
    gsap.set(".project__shot--main", { clipPath: "inset(0% 0 0 0 round 22px)" });
    gsap.set(".about__big .w", { opacity: 1 });
    window.dispatchEvent(new Event("intro:open"));
    return;
  }

  const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
  fontsReady.then(playOpening);

  /* ---------- hero: card tilts toward the mouse, light follows ---------- */
  if (finePointer) {
    const card = $("#idcard");
    const rx = gsap.quickTo(card, "rotateX", { duration: 1, ease: "power3" });
    const ry = gsap.quickTo(card, "rotateY", { duration: 1, ease: "power3" });
    const gx = gsap.quickTo(".idwrap__glow", "x", { duration: 1.4, ease: "power3" });
    const ca = gsap.quickTo(".idwrap__chip--a", "x", { duration: 1.2, ease: "power3" });
    const cb = gsap.quickTo(".idwrap__chip--b", "x", { duration: 1.2, ease: "power3" });
    addEventListener("pointermove", (e) => {
      if (scrollY > innerHeight || !card.style.opacity || +getComputedStyle(card).opacity < .99) return;
      const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      ry(nx * 18); rx(-ny * 14); gx(nx * 30); ca(-nx * 24); cb(nx * 24);
      card.style.setProperty("--mx", `${(nx + .5) * 100}%`);
      card.style.setProperty("--my", `${(ny + .5) * 100}%`);
    });
  }
  gsap.to(".hero__text", { yPercent: -14, opacity: .15, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  if (!small) gsap.to(".idwrap", { yPercent: 10, scale: .94, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  /* ---------- ticker: drifts, speeds up with scroll ---------- */
  const ticker = $("#ticker");
  let tx = 0, vel = 0, dir = -1;
  ScrollTrigger.create({ onUpdate: (st) => { vel = Math.min(Math.abs(st.getVelocity()) / 300, 12); dir = st.direction === 1 ? -1 : 1; } });
  gsap.ticker.add(() => {
    const half = ticker.scrollWidth / 2;
    tx += dir * (0.6 + vel);
    vel *= 0.92;
    if (tx <= -half) tx += half;
    if (tx > 0) tx -= half;
    ticker.style.transform = `translate3d(${tx}px,0,0)`;
  });

  /* ---------- titles ---------- */
  $$(".section .title-line").forEach((t) => {
    gsap.fromTo(t, { yPercent: 115, rotate: 3, transformOrigin: "0% 100%" }, {
      yPercent: 0, rotate: 0, duration: 1.4, ease: "expo.out",
      scrollTrigger: { trigger: t.closest(".mask"), start: "top 88%" },
    });
  });

  /* ---------- fade-ups ---------- */
  ScrollTrigger.batch(".section .fade-up", {
    start: "top 90%",
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, ease: "expo.out", stagger: .08 }),
  });

  /* ---------- about: words light up while scrolling ---------- */
  gsap.to(".about__big .w", {
    opacity: 1, stagger: .05, ease: "none",
    scrollTrigger: { trigger: ".about__big", start: "top 80%", end: "bottom 45%", scrub: true },
  });

  /* ---------- counters ---------- */
  $$("[data-count]").forEach((el) => {
    const o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: "top 90%", once: true,
      onEnter: () => gsap.to(o, { v: +el.dataset.count, duration: 1.8, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(o.v); } }),
    });
  });

  /* ---------- projects ---------- */
  $$(".project").forEach((card, i) => {
    const media = $(".project__media", card), stack = $(".project__stack", card);
    const main = $(".project__shot--main", card);
    const back = $(".project__shot--back", card), back2 = $(".project__shot--back2", card);
    const dir = i % 2 === 0 ? 1 : -1;
    const k = small ? 0.45 : 1; // keep the fanned-out photos inside the screen on phones

    const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 78%" } });
    tl.fromTo(main, { clipPath: "inset(100% 0% 0% 0% round 22px)" }, { clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 1.4, ease: "expo.inOut" })
      .fromTo($("img, video", main), { scale: 1.4 }, { scale: 1, duration: 2, ease: "expo.out" }, .2);
    if (back) tl.fromTo(back, { opacity: 0, rotate: 0 }, { opacity: .5, xPercent: 6 * dir * k, yPercent: -6 * k, rotate: 4 * dir * k, duration: 1.4, ease: "expo.out" }, .75);
    if (back2) tl.fromTo(back2, { opacity: 0, rotate: 0 }, { opacity: .3, xPercent: 11 * dir * k, yPercent: -11 * k, rotate: 8 * dir * k, duration: 1.4, ease: "expo.out" }, .85);
    tl.to($$(".project__info > *", card), { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: .08 }, .45);

    if (!small) gsap.fromTo(stack, { y: 60 }, { y: -60, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });

    if (finePointer) {
      const rx = gsap.quickTo(stack, "rotateX", { duration: .8, ease: "power3" });
      const ry = gsap.quickTo(stack, "rotateY", { duration: .8, ease: "power3" });
      media.addEventListener("pointermove", (e) => {
        const r = media.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - .5) * 10);
        rx(-((e.clientY - r.top) / r.height - .5) * 10);
      });
      media.addEventListener("pointerleave", () => { rx(0); ry(0); });
    }
  });
})();
