/* Ashley: the website. English lives in index.html; the other six languages in assets/i18n/<lang>.json.
   A text that a language doesn't have yet is shown in English. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 860px)");
  const saving = !!(navigator.connection && navigator.connection.saveData);
  const near = (el, margin, cb) => new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting)), { rootMargin: margin }).observe(el);

  // ── Languages ───────────────────────────────────────────────────────
  const LANGS = ["en", "es", "fr", "ja", "de", "ru", "ko"], KEY = "ashley_landing_lang";
  const english = { motion_play: "Play the animation" }, loaded = { en: english };
  const nodes = [];
  const add = (attr, read, write) => $$(`[${attr}]`).forEach((el) => {
    const key = el.getAttribute(attr);
    english[key] = english[key] ?? read(el);
    nodes.push({ el, key, write });
  });
  add("data-i18n", (el) => (el.tagName === "META" ? el.content : el.textContent), (el, v) => (el.tagName === "META" ? (el.content = v) : (el.textContent = v)));
  add("data-i18n-label", (el) => el.getAttribute("aria-label"), (el, v) => el.setAttribute("aria-label", v));
  add("data-i18n-alt", (el) => el.alt, (el, v) => (el.alt = v));
  let words = english;
  const say = (key) => words[key] ?? english[key];

  async function setLang(lang) {
    if (!LANGS.includes(lang)) lang = "en";
    if (!loaded[lang]) {
      try {
        const r = await fetch(`assets/i18n/${lang}.json`);
        if (!r.ok) throw 0;
        loaded[lang] = await r.json();
      } catch { lang = "en"; }
    }
    words = loaded[lang];
    document.documentElement.lang = lang;
    for (const { el, key, write } of nodes) {
      write(el, say(key));
      if (lang !== "en" && !(key in words) && el.tagName !== "META") el.lang = "en";
      else if (el.tagName !== "META") el.removeAttribute("lang");
    }
    $$(".motion-btn").forEach((b) => b.refresh && b.refresh());
    $("#lang").value = lang;
    try { localStorage.setItem(KEY, lang); } catch {}
  }

  // ── Menu (phones) ───────────────────────────────────────────────────
  const bar = $("#topbar"), menu = $("#menu-btn");
  const openMenu = (on) => { bar.classList.toggle("open", on); menu.setAttribute("aria-expanded", on); };
  menu.addEventListener("click", () => openMenu(!bar.classList.contains("open")));
  $("#nav").addEventListener("click", (e) => e.target.closest("a") && openMenu(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && bar.classList.contains("open")) { openMenu(false); menu.focus(); } });
  document.addEventListener("click", (e) => { if (!bar.contains(e.target)) openMenu(false); });

  // ── Things that move: no sound, a pause button on each, and nothing is
  //    downloaded until it is close to the screen. With "reduce motion" or
  //    data saving on, the still picture stays until someone presses play.
  function pauseButton(btn, isPaused, toggle) {
    btn.refresh = () => {
      const p = isPaused();
      btn.setAttribute("aria-label", say(p ? "motion_play" : "motion_pause"));
      $("use", btn).setAttribute("href", p ? "#i-play" : "#i-pause");
    };
    btn.addEventListener("click", () => { toggle(); btn.refresh(); });
    btn.refresh();
  }

  $$("[data-motion]").forEach((box) => {
    const v = $("video", box);
    let paused = calm.matches || saving, visible = false;
    const start = () => {
      if (!v.src) {
        const base = (small.matches && v.dataset.srcSmall) || v.dataset.src;
        v.src = base + (v.canPlayType('video/webm; codecs="vp9"') ? ".webm" : ".mp4");
        v.addEventListener("playing", () => box.classList.add("playing"));
      }
      v.play().catch((e) => { if (e.name === "NotAllowedError") { paused = true; btn.refresh(); } });
    };
    const update = () => (visible && !paused ? start() : v.src && v.pause());
    const btn = $(".motion-btn", box);
    pauseButton(btn, () => paused, () => { paused = !paused; update(); });
    calm.addEventListener("change", () => { paused = calm.matches; update(); btn.refresh(); });
    near(box, "120px", (on) => { visible = on; update(); });
  });

  // ── Faces and outfits: one picture, a few buttons ───────────────────
  $$("[data-switch]").forEach((box) => {
    const pics = $$("[data-key]", box), buttons = $$("[data-show]", box);
    const fetchPic = (img) => { if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; } return img; };
    const all = () => pics.forEach(fetchPic);
    box.addEventListener("pointerenter", all, { once: true });
    box.addEventListener("focusin", all, { once: true });
    let want = "";
    buttons.forEach((b) => b.addEventListener("click", async () => {
      want = b.dataset.show;
      buttons.forEach((x) => x.setAttribute("aria-pressed", x === b));
      const img = fetchPic(pics.find((p) => p.dataset.key === want));
      try { await img.decode(); } catch {}
      if (want === b.dataset.show) pics.forEach((p) => p.classList.toggle("on", p === img));
    }));
  });

  // ── Trailer ─────────────────────────────────────────────────────────
  $(".trailer-play").addEventListener("click", (e) => {
    e.preventDefault();
    const box = $("#trailer"), f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.video}?autoplay=1&rel=0`;
    f.title = "Ashley, the trailer";
    f.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.allowFullscreen = true;
    box.replaceChildren(f);
    f.focus();
  });

  // ── Her room ────────────────────────────────────────────────────────
  const room = $("#live-room"), roomBtn = $("#room-pause"), NAME = { day: "dia", night: "noche" };
  let live = null, asked = false, stopped = false, inView = false;
  const covered = () => !!$(".room-app.on", room);
  const roomPlay = () => live && live.pause(stopped || !inView || covered());
  const canLive = () => !calm.matches && !saving && !small.matches;
  function wakeRoom() {
    if (asked || !canLive()) return;
    asked = true;
    const s = document.createElement("script");
    s.src = "assets/room/ashley_room.js";
    s.onload = () => {
      live = AshleyRoom.mount($(".room-live", room), { scene: NAME[room.dataset.scene], base: "assets/room/", soft: true, parallax: 1, fps: 30, inicio: 60 });
      roomBtn.hidden = covered();
      roomPlay();
    };
    document.head.append(s);
  }
  pauseButton(roomBtn, () => stopped, () => { stopped = !stopped; roomPlay(); });
  near(room, "300px", (on) => { if (on) wakeRoom(); });
  near(room, "0px", (on) => { inView = on; roomPlay(); });
  calm.addEventListener("change", () => { stopped = calm.matches; roomPlay(); roomBtn.refresh(); });
  // The same picture shows the room (day, night) or the whole app in one of the eight themes
  const looks = $("#looks"), list = $$(".look-list button", looks), apps = $$(".room-app", room);
  const bring = (p) => { if (p.dataset.src) { p.src = p.dataset.src; delete p.dataset.src; } return p.decode().catch(() => {}); };
  let look = "day";
  list.forEach((b) => b.addEventListener("click", async () => {
    const scene = b.dataset.scene, theme = b.dataset.show;
    look = scene || theme;
    list.forEach((x) => x.setAttribute("aria-pressed", x === b));
    if (scene) {
      if (live) live.set(NAME[scene]);
      await Promise.all($$(`img.${scene}`, room).map(bring));
      if (look !== scene) return;
      room.dataset.scene = scene;
    } else {
      await bring(apps.find((p) => p.dataset.key === theme));
      if (look !== theme) return;
    }
    apps.forEach((p) => p.classList.toggle("on", p.dataset.key === theme));
    roomBtn.hidden = !live || !scene;
    roomPlay();
  }));

  // ── Start: always in English the first time; the choice is remembered ─
  $("#lang").addEventListener("change", (e) => setLang(e.target.value));
  let lang = "en";
  try { lang = localStorage.getItem(KEY) || "en"; } catch {}
  if (lang !== "en") setLang(lang);
})();
