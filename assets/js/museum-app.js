/* ==========================================================================
   MuseumBHM — Interactive Living Digital Museum Application (ES Module)
   Zero External CDNs · 100 % Local Data & Media · View Transitions + WebGL
   ========================================================================== */

import { ARTIFACTS_3D, initAtrium3D, initStudio3D } from "./museum-3d.js";

const LANGUAGES = [
  { code: "de", native: "Deutsch", short: "DE", dir: "ltr" },
  { code: "en", native: "English", short: "EN", dir: "ltr" },
  { code: "tr", native: "Türkçe", short: "TR", dir: "ltr" },
  { code: "uk", native: "Українська", short: "UK", dir: "ltr" },
  { code: "ru", native: "Русский", short: "RU", dir: "ltr" },
  { code: "ce", native: "Нохчийн мотт", short: "CE", dir: "ltr" },
  { code: "fa", native: "فارسی", short: "FA", dir: "rtl" },
  { code: "ar", native: "العربية (سوريا)", short: "AR", dir: "rtl" },
  { code: "zh", native: "中文", short: "ZH", dir: "ltr" },
  { code: "sr", native: "Српски", short: "SR", dir: "ltr" },
  { code: "hr", native: "Hrvatski", short: "HR", dir: "ltr" },
  { code: "bs", native: "Bosanski", short: "BS", dir: "ltr" },
  { code: "pl", native: "Polski", short: "PL", dir: "ltr" },
  { code: "ro", native: "Română", short: "RO", dir: "ltr" },
  { code: "hu", native: "Magyar", short: "HU", dir: "ltr" },
  { code: "sq", native: "Shqip", short: "SQ", dir: "ltr" },
  { code: "fr", native: "Français", short: "FR", dir: "ltr" },
  { code: "es", native: "Español", short: "ES", dir: "ltr" },
];

const REGION_NAMES = {
  nordamerika: "Nordamerika",
  karibik: "Karibik",
  "europa-uk": "UK & Westeuropa",
  dach: "Österreich & DACH",
  "west-zentralafrika": "West- & Zentralafrika",
  "ost-suedafrika": "Ost- & Südafrika",
};

const state = {
  data: null,
  byId: new Map(),
  stations: [],
  activeWing: "atrium",
  // Holo-Timeline
  holoType: "all",
  holoEpoch: "all",
  holoList: [],
  holoIndex: 0,
  // 3D Studio
  studio3d: null,
  studioMode: "artifacts",
  activeArtifactId: ARTIFACTS_3D[0].id,
  // Halls
  activeHall: "people",
  hallCategory: "all",
  hallQuery: "",
  hallLimit: 16,
  // Story Reader
  storyContextList: [],
  storyContextIdx: -1,
  // Audio
  tourLang: "de",
  activeTourId: null,
  // Quiz
  quizMode: 10,
  quizCat: "all",
  quizPool: [],
  quizPos: 0,
  quizScore: 0,
  quizStreak: 0,
  quizAnswered: false,
  quizHintShown: false,
  quizEliminated: new Set(),
  // i18n
  lang: "de",
  i18nCache: new Map(),
  origText: new WeakMap(),
};

/* ---------- Utilities ---------- */
function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
    else if (v === true) node.setAttribute(k, "");
    else node.setAttribute(k, String(v));
  }
  for (const c of Array.isArray(children) ? children : [children]) {
    if (c === null || c === undefined || c === false) continue;
    node.append(typeof c === "string" ? document.createTextNode(c) : c);
  }
  return node;
}

function initials(name) {
  const clean = String(name || "").replace(/\b(Dr\.|Prof\.|Mag\.|MMag\.)\s*/gi, "").trim();
  const parts = clean.split(/[\s-]+/).filter(Boolean);
  return parts.length >= 2 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : clean.slice(0, 2).toUpperCase();
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

function kindLabel(type) {
  if (type === "person") return "Persönlichkeit";
  if (type === "event") return "Historischer Moment";
  if (type === "memorial") return "Gedenken · FSK 0";
  return "Stimme der Jetztzeit";
}

function makeFlagSvg(code) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 16");
  svg.setAttribute("aria-hidden", "true");
  const r = (x, y, w, h, f) => {
    const n = document.createElementNS(ns, "rect");
    n.setAttribute("x", x);
    n.setAttribute("y", y);
    n.setAttribute("width", w);
    n.setAttribute("height", h);
    n.setAttribute("fill", f);
    svg.appendChild(n);
  };
  switch (code) {
    case "de": r(0, 0, 24, 5.4, "#ED2939"); r(0, 5.4, 24, 5.3, "#FFF"); r(0, 10.7, 24, 5.3, "#ED2939"); break;
    case "en": r(0, 0, 24, 16, "#012169"); r(10, 0, 4, 16, "#FFF"); r(0, 6, 24, 4, "#FFF"); r(11, 0, 2, 16, "#C8102E"); r(0, 7, 24, 2, "#C8102E"); break;
    case "tr": r(0, 0, 24, 16, "#E30A17"); break;
    case "uk": r(0, 0, 24, 8, "#005BBB"); r(0, 8, 24, 8, "#FFD500"); break;
    case "ru": r(0, 0, 24, 5.4, "#FFF"); r(0, 5.4, 24, 5.3, "#0039A6"); r(0, 10.7, 24, 5.3, "#D52B1E"); break;
    case "ce": r(0, 0, 24, 9.6, "#2B7338"); r(0, 9.6, 24, 1.8, "#FFF"); r(0, 11.4, 24, 4.6, "#D52B1E"); break;
    case "fa": r(0, 0, 24, 5.4, "#239F40"); r(0, 5.4, 24, 5.3, "#FFF"); r(0, 10.7, 24, 5.3, "#DA0000"); break;
    case "ar": r(0, 0, 24, 5.4, "#007A3D"); r(0, 5.4, 24, 5.3, "#FFF"); r(0, 10.7, 24, 5.3, "#111"); break;
    case "zh": r(0, 0, 24, 16, "#DE2910"); break;
    case "sr": r(0, 0, 24, 5.4, "#C6363C"); r(0, 5.4, 24, 5.3, "#0C4076"); r(0, 10.7, 24, 5.3, "#FFF"); break;
    case "hr": r(0, 0, 24, 5.4, "#FF0000"); r(0, 5.4, 24, 5.3, "#FFF"); r(0, 10.7, 24, 5.3, "#171796"); break;
    case "bs": r(0, 0, 24, 16, "#002395"); r(8, 0, 10, 16, "#FECB00"); break;
    case "pl": r(0, 0, 24, 8, "#FFF"); r(0, 8, 24, 8, "#DC143C"); break;
    case "ro": r(0, 0, 8, 16, "#002B7F"); r(8, 0, 8, 16, "#FCD116"); r(16, 0, 8, 16, "#CE1126"); break;
    case "hu": r(0, 0, 24, 5.4, "#CD2A3E"); r(0, 5.4, 24, 5.3, "#FFF"); r(0, 10.7, 24, 5.3, "#436F4D"); break;
    case "sq": r(0, 0, 24, 16, "#E41E20"); break;
    case "fr": r(0, 0, 8, 16, "#0055A4"); r(8, 0, 8, 16, "#FFF"); r(16, 0, 8, 16, "#EF4135"); break;
    case "es": r(0, 0, 24, 4, "#AA151B"); r(0, 4, 24, 8, "#F1BF00"); r(0, 12, 24, 4, "#AA151B"); break;
    default: r(0, 0, 24, 16, "#E2B463");
  }
  return svg;
}

/* ---------- Boot ---------- */
async function boot() {
  document.addEventListener(
    "error",
    (e) => {
      if (e.target instanceof HTMLImageElement) {
        e.target.classList.add("is-img-error");
      }
    },
    true
  );
  const res = await fetch("data/museum-data.json");
  const data = await res.json();
  state.data = data;

  // Build unified lookup map + chronologically sorted 136 stations
  const allExhibits = [...data.people, ...data.events, ...data.memorials, ...data.jetztzeit];
  for (const item of allExhibits) {
    state.byId.set(item.id, item);
  }
  state.stations = [...data.people, ...data.events, ...data.memorials].sort(
    (a, b) => (a.sortYear || 0) - (b.sortYear || 0)
  );

  initTheme();
  initNavigation();
  initLanguageSwitcher();
  initAtrium();
  initHoloTimeline();
  initStudio3DUI();
  initHalls();
  initAudioGuide();
  initQuiz();
  initStoryReader();
  initQuickSearch();

  // Optional initial hash wing
  const initialHash = window.location.hash.replace(/^#/, "");
  if (["atrium", "holo", "studio3d", "halls", "audio", "quiz"].includes(initialHash)) {
    switchWing(initialHash, false);
  }
}

/* ---------- Theme Toggle (Evening Obsidian / Daylight Gallery) ---------- */
function initTheme() {
  const html = document.documentElement;
  const saved = (() => {
    try { return localStorage.getItem("museumbhm_theme"); } catch { return null; }
  })();
  if (saved === "daylight" || saved === "obsidian") {
    html.setAttribute("data-theme", saved);
  }
  const btn = document.getElementById("theme-toggle");
  btn?.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "daylight" ? "obsidian" : "daylight";
    html.setAttribute("data-theme", next);
    try { localStorage.setItem("museumbhm_theme", next); } catch {}
  });
}

/* ---------- Smooth Wing Navigation (View Transitions API + Focus Routing) ---------- */
function switchWing(wingName, animate = true) {
  if (!["atrium", "holo", "studio3d", "halls", "audio", "quiz"].includes(wingName)) return;
  const apply = () => {
    state.activeWing = wingName;
    document.querySelectorAll(".wing").forEach((sec) => {
      const active = sec.dataset.wing === wingName;
      sec.hidden = !active;
      sec.classList.toggle("is-active", active);
    });
    document.querySelectorAll(".hud-nav__btn").forEach((btn) => {
      const active = btn.dataset.nav === wingName;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    if (wingName === "studio3d" && state.studio3d) {
      requestAnimationFrame(() => state.studio3d.resize());
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  if (animate && document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const vt = document.startViewTransition(apply);
    vt.finished.finally(() => document.getElementById("museum-stage")?.focus({ preventScroll: true }));
  } else {
    apply();
  }
  if (window.history?.replaceState) {
    window.history.replaceState(null, "", wingName === "atrium" ? window.location.pathname : `#${wingName}`);
  }
}

function initNavigation() {
  document.addEventListener("click", (e) => {
    const navBtn = e.target.closest("[data-nav]");
    if (!navBtn) return;
    const targetWing = navBtn.dataset.nav;
    const hallJump = navBtn.dataset.hallJump;
    if (hallJump) {
      state.activeHall = hallJump;
      state.hallCategory = "all";
      state.hallQuery = "";
      state.hallLimit = 16;
      renderHalls();
    }
    switchWing(targetWing, true);
  });
}

/* ---------- Wing 0: Licht-Atrium ---------- */
function initAtrium() {
  initAtrium3D(
    document.getElementById("atrium-canvas"),
    document.getElementById("atrium-pause-btn"),
    state.stations
  );

  document.getElementById("hero-start-audio")?.addEventListener("click", () => {
    const firstTour = state.data.tours[0];
    if (firstTour) playTour(firstTour.id, state.tourLang);
    switchWing("audio", true);
  });

  const featuredSlugs = [
    "person:rosa-parks",
    "person:10-angelo-soliman",
    "person:katherine-johnson",
    "person:01-mansa-musa",
  ];
  const grid = document.getElementById("atrium-featured-grid");
  const featuredItems = featuredSlugs.map((id) => state.byId.get(id)).filter(Boolean);

  featuredItems.forEach((item) => {
    const card = el(
      "button",
      {
        type: "button",
        class: "featured-card",
        onclick: () => openStory(item, featuredItems),
      },
      [
        el("div", { class: "featured-card__img-wrap" }, [
          el("img", { src: item.portrait, alt: `Porträt von ${item.name}`, loading: "eager", decoding: "async" }),
        ]),
        el("div", { class: "featured-card__body" }, [
          el("span", { class: "mono-code", text: item.dates }),
          el("h3", { text: item.name }),
          el("p", { text: item.subtitle }),
        ]),
      ]
    );
    grid.appendChild(card);
  });
}

/* ---------- Wing 1: 3D-Perspective Holo-Zeitstrahl ---------- */
function matchesEpoch(year, epoch) {
  if (epoch === "all") return true;
  if (epoch === "11-18") return year < 1800;
  if (epoch === "19") return year >= 1800 && year < 1900;
  if (epoch === "1900-1969") return year >= 1900 && year < 1970;
  if (epoch === "1970-now") return year >= 1970;
  return true;
}

function updateHoloList() {
  state.holoList = state.stations.filter((st) => {
    const okType = state.holoType === "all" || st.type === state.holoType;
    const okEpoch = matchesEpoch(st.sortYear || 1900, state.holoEpoch);
    return okType && okEpoch;
  });
  if (!state.holoList.length) state.holoList = state.stations;
  state.holoIndex = Math.max(0, Math.min(state.holoIndex, state.holoList.length - 1));
  const scrubber = document.getElementById("holo-scrubber");
  if (scrubber) {
    scrubber.max = String(Math.max(0, state.holoList.length - 1));
    scrubber.value = String(state.holoIndex);
  }
  renderHoloStage();
}

function renderHoloStage() {
  const carousel = document.getElementById("holo-carousel");
  const beacon = document.getElementById("holo-year-beacon");
  const counter = document.getElementById("holo-counter");
  const regionLabel = document.getElementById("holo-region-label");
  const spotlight = document.getElementById("holo-spotlight");
  const scrubber = document.getElementById("holo-scrubber");

  const list = state.holoList;
  const idx = state.holoIndex;
  const active = list[idx];
  if (!active) return;

  beacon.textContent = String(active.sortYear || "—");
  counter.textContent = `${String(idx + 1).padStart(3, "0")} / ${String(list.length).padStart(3, "0")}`;
  const regs = (active.regions || []).map((r) => REGION_NAMES[r] || r).join(" · ") || "Global";
  regionLabel.textContent = regs;
  if (scrubber) scrubber.value = String(idx);

  carousel.textContent = "";
  const spread = window.innerWidth < 680 ? 155 : 225;

  for (let offset = -3; offset <= 3; offset++) {
    const i = idx + offset;
    if (i < 0 || i >= list.length) continue;
    const item = list[i];
    const abs = Math.abs(offset);
    const tx = offset * spread;
    const tz = -abs * 135;
    const ry = -offset * 24;
    const scale = Math.max(0.68, 1 - abs * 0.12);
    const opacity = Math.max(0.18, 1 - abs * 0.26);

    const imgSrc = item.portrait || item.photo || "";
    const title = item.name || item.title;
    const sub = item.subtitle || item.location || item.period || "";

    const card = el(
      "button",
      {
        type: "button",
        class: `holo-card${offset === 0 ? " is-center" : ""}`,
        style: `transform: translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${scale}); opacity: ${opacity}; z-index: ${20 - abs};`,
        onclick: () => {
          if (offset === 0) {
            openStory(item, list);
          } else {
            state.holoIndex = i;
            renderHoloStage();
          }
        },
      },
      [
        el("div", { class: "holo-card__media" }, [
          imgSrc ? el("img", { src: imgSrc, alt: title, loading: "eager", decoding: "async" }) : null,
          el("span", { class: "holo-card__badge", text: String(item.sortYear || "") }),
        ]),
        el("div", { class: "holo-card__body" }, [
          el("span", { class: "holo-card__kind", text: kindLabel(item.type) }),
          el("h3", { text: title }),
          el("p", { text: sub }),
        ]),
      ]
    );
    carousel.appendChild(card);
  }

  // Spotlight readout
  const activeTitle = active.name || active.title;
  const activeText = active.bio || active.summary || active.narrative || active.subtitle || "";
  spotlight.textContent = "";
  spotlight.append(
    el("div", {}, [
      el("span", { class: "mono-code", text: `${active.dates || active.period || active.sortYear} · ${kindLabel(active.type)}` }),
      el("h3", { text: activeTitle }),
      el("p", { text: activeText.length > 260 ? activeText.slice(0, 257).trim() + " …" : activeText }),
    ]),
    el(
      "button",
      {
        type: "button",
        class: "btn-gold",
        onclick: () => openStory(active, list),
      },
      ["Geschichte öffnen →"]
    )
  );
}

function initHoloTimeline() {
  document.querySelectorAll("[data-holo-type]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.holoType = btn.dataset.holoType;
      state.holoIndex = 0;
      document.querySelectorAll("[data-holo-type]").forEach((b) => b.classList.toggle("is-active", b === btn));
      updateHoloList();
    });
  });

  document.querySelectorAll("[data-holo-epoch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.holoEpoch = btn.dataset.holoEpoch;
      state.holoIndex = 0;
      document.querySelectorAll("[data-holo-epoch]").forEach((b) => b.classList.toggle("is-active", b === btn));
      updateHoloList();
    });
  });

  const step = (delta) => {
    const next = Math.max(0, Math.min(state.holoList.length - 1, state.holoIndex + delta));
    if (next !== state.holoIndex) {
      state.holoIndex = next;
      renderHoloStage();
    }
  };

  document.getElementById("holo-prev")?.addEventListener("click", () => step(-1));
  document.getElementById("holo-next")?.addEventListener("click", () => step(1));

  document.getElementById("holo-scrubber")?.addEventListener("input", (e) => {
    state.holoIndex = Number(e.target.value);
    renderHoloStage();
  });

  const stage = document.getElementById("holo-stage");
  stage?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "Enter" && state.holoList[state.holoIndex]) {
      openStory(state.holoList[state.holoIndex], state.holoList);
    }
  });

  let wheelLock = 0;
  stage?.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) + Math.abs(e.deltaY) < 12) return;
      e.preventDefault();
      const now = Date.now();
      if (now - wheelLock < 110) return;
      wheelLock = now;
      step((e.deltaY + e.deltaX) > 0 ? 1 : -1);
    },
    { passive: false }
  );

  // Touch swipe on mobile
  let touchX = null;
  stage?.addEventListener("pointerdown", (e) => { touchX = e.clientX; });
  stage?.addEventListener("pointerup", (e) => {
    if (touchX === null) return;
    const dx = e.clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 42) step(dx < 0 ? 1 : -1);
  });

  updateHoloList();
}

/* ---------- Wing 2: 3D Artifact Studio & 136-Pin World Map ---------- */
function renderArtifactInspector(artId) {
  const art = ARTIFACTS_3D.find((a) => a.id === artId) || ARTIFACTS_3D[0];
  state.activeArtifactId = art.id;
  const idx = ARTIFACTS_3D.indexOf(art) + 1;

  const badge = document.getElementById("studio3d-badge");
  if (badge && state.studioMode === "artifacts") {
    badge.textContent = `ARTEFAKT 0${idx} / 0${ARTIFACTS_3D.length} · WEBGL PBR`;
  }

  document.querySelectorAll(".artifact-btn").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.artId === art.id);
  });

  const box = document.getElementById("artifact-detail");
  box.textContent = "";
  const relItem = state.byId.get(art.relatedId);

  box.append(
    el("span", { class: "mono-code", text: art.era }),
    el("h3", { text: art.title }),
    el("p", { text: art.description }),
    el(
      "div",
      { class: "hotspot-list" },
      art.hotspots.map((h) =>
        el("div", { class: "hotspot-item" }, [el("strong", { text: h.title }), el("span", { text: h.text })])
      )
    ),
    relItem
      ? el(
          "button",
          {
            type: "button",
            class: "btn-gold",
            onclick: () => openStory(relItem, state.stations),
          },
          [art.relatedLabel]
        )
      : null
  );
}

function renderGlobeInspector(station) {
  const box = document.getElementById("globe-detail");
  box.textContent = "";
  if (!station) {
    box.append(
      el("span", { class: "mono-code", text: "INTERAKTIVER 3D-GLOBUS · 136 STATIONEN" }),
      el("h3", { text: "Fliege um die Welt" }),
      el("p", {
        text: "Klicke auf einen der 136 leuchtenden Pins (Gold = Persönlichkeiten · Türkis = Historische Momente · Rubin = Gedenken) oder nutze die Regionen-Kamera oben links.",
      }),
      el(
        "div",
        { class: "hotspot-list" },
        state.stations.slice(0, 4).map((st) =>
          el(
            "button",
            {
              type: "button",
              class: "artifact-btn",
              onclick: () => renderGlobeInspector(st),
            },
            [
              el("strong", { text: st.name || st.title }),
              el("span", { text: `${st.sortYear} · ${kindLabel(st.type)}` }),
            ]
          )
        )
      )
    );
    return;
  }

  const title = station.name || station.title;
  const imgSrc = station.portrait || station.photo || "";
  const summary = station.subtitle || station.summary || station.bio || "";
  box.append(
    el("span", { class: "mono-code", text: `${station.dates || station.period || station.sortYear} · ${kindLabel(station.type)}` }),
    el("h3", { text: title }),
    imgSrc
      ? el("img", {
          src: imgSrc,
          alt: title,
          style: "width:100%; max-height:190px; object-fit:cover; object-position:50% 20%; border-radius:12px;",
        })
      : null,
    el("p", { text: summary.slice(0, 220) }),
    el(
      "button",
      {
        type: "button",
        class: "btn-gold",
        onclick: () => openStory(station, state.stations),
      },
      ["Vollständige Geschichte lesen →"]
    )
  );
}

function initStudio3DUI() {
  state.studio3d = initStudio3D(document.getElementById("studio3d-canvas"), state.stations, {
    onSelectStation: (station) => renderGlobeInspector(station),
  });

  const list = document.getElementById("artifact-selector");
  ARTIFACTS_3D.forEach((art, i) => {
    const btn = el(
      "button",
      {
        type: "button",
        class: `artifact-btn${i === 0 ? " is-active" : ""}`,
        "data-art-id": art.id,
        onclick: () => {
          state.studio3d?.loadArtifact(art.id);
          renderArtifactInspector(art.id);
        },
      },
      [el("strong", { text: art.title }), el("span", { text: art.era })]
    );
    list.appendChild(btn);
  });

  renderArtifactInspector(ARTIFACTS_3D[0].id);
  renderGlobeInspector(null);

  document.querySelectorAll("[data-studio-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = btn.dataset.studioMode;
      state.studioMode = m;
      document.querySelectorAll("[data-studio-mode]").forEach((b) => {
        const act = b === btn;
        b.classList.toggle("is-active", act);
        b.setAttribute("aria-selected", String(act));
      });
      state.studio3d?.setMode(m);
      document.getElementById("globe-flybar").hidden = m !== "globe";
      document.getElementById("artifact-selector").hidden = m !== "artifacts";
      document.getElementById("artifact-detail").hidden = m !== "artifacts";
      document.getElementById("globe-detail").hidden = m !== "globe";
      const badge = document.getElementById("studio3d-badge");
      if (badge) {
        badge.textContent = m === "globe" ? "3D-WELTKARTE · 136 LEUCHTPINS" : "ARTEFAKT · WEBGL PBR";
      }
    });
  });

  document.querySelectorAll("[data-fly]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-fly]").forEach((b) => b.classList.toggle("is-active", b === btn));
      state.studio3d?.flyToRegion(btn.dataset.fly);
    });
  });

  const rotBtn = document.getElementById("studio3d-rotate-btn");
  rotBtn?.addEventListener("click", () => {
    const running = state.studio3d?.toggleRotate();
    rotBtn.textContent = running ? "Pause" : "Play";
  });

  const lightBtn = document.getElementById("studio3d-light-btn");
  lightBtn?.addEventListener("click", () => {
    const name = state.studio3d?.cycleLight();
    if (name) lightBtn.textContent = `Licht: ${name}`;
  });

  document.getElementById("studio3d-reset-btn")?.addEventListener("click", () => state.studio3d?.reset());
  document.getElementById("studio3d-zoom-in")?.addEventListener("click", () => state.studio3d?.zoom(-0.6));
  document.getElementById("studio3d-zoom-out")?.addEventListener("click", () => state.studio3d?.zoom(0.6));
}

/* ---------- Wing 3: Exhibition Halls ---------- */
const HALL_FILTERS = {
  people: [
    ["all", "Alle (56)"],
    ["buergerrechte", "Bürgerrechte & Widerstand"],
    ["wissenschaft", "Wissenschaft & Erfindungen"],
    ["kultur", "Literatur & Kultur"],
    ["globale-geschichte", "Globale Geschichte"],
  ],
  events: [
    ["all", "Alle (50)"],
    ["widerstand", "Widerstand & Befreiung"],
    ["buergerrechte", "Bürgerrechte"],
    ["kultur", "Kultur & Wissen"],
    ["solidaritaet", "Globale Solidarität"],
  ],
  memorials: [["all", "Alle 30 Gedenk-Kapitel (FSK 0)"]],
  contemporary: [
    ["all", "Alle Stimmen (44)"],
    ["at", "Österreich"],
    ["de", "Deutschland"],
    ["ch", "Schweiz"],
    ["international", "International"],
    ["podcasts", "Podcasts & Vereine (24)"],
  ],
};

function renderHalls() {
  const hall = state.activeHall;
  document.querySelectorAll(".hall-tab").forEach((b) => {
    const act = b.dataset.hall === hall;
    b.classList.toggle("is-active", act);
    b.setAttribute("aria-selected", String(act));
  });

  document.getElementById("memorial-dignity-banner").hidden = hall !== "memorials";

  // Render category chips
  const filterWrap = document.getElementById("hall-filters");
  filterWrap.textContent = "";
  (HALL_FILTERS[hall] || []).forEach(([slug, label]) => {
    filterWrap.appendChild(
      el("button", {
        type: "button",
        class: `chip-btn${state.hallCategory === slug ? " is-active" : ""}`,
        text: label,
        onclick: () => {
          state.hallCategory = slug;
          state.hallLimit = 16;
          renderHalls();
        },
      })
    );
  });

  const grid = document.getElementById("hall-grid");
  const statusEl = document.getElementById("hall-status");
  const pagBar = document.getElementById("hall-pagination");
  const pageMeta = document.getElementById("hall-page-meta");
  const loadMoreBtn = document.getElementById("hall-load-more");
  const showAllBtn = document.getElementById("hall-show-all");

  grid.textContent = "";
  const tokens = state.hallQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);

  // Special case: Podcasts & Collectives sub-view inside Hall IV
  if (hall === "contemporary" && state.hallCategory === "podcasts") {
    const pods = state.data.podcasts.filter((p) => {
      const hay = `${p.title} ${p.hosts} ${p.region} ${p.focus}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
    statusEl.textContent = `${pods.length} Podcasts & DACH-Kollektive`;
    pagBar.hidden = true;
    pods.forEach((p) => {
      grid.appendChild(
        el("article", { class: "podcast-card" }, [
          el("div", { class: "podcast-card__head" }, [
            el("span", { class: "podcast-card__icon", "aria-hidden": "true", text: p.kind === "collective" ? "🤝" : "🎙️" }),
            el("div", {}, [
              el("span", { class: "mono-code", text: p.region }),
              el("h3", { text: p.title }),
            ]),
          ]),
          p.hosts ? el("p", { style: "font-weight:600;color:var(--gold);", text: `Hosts: ${p.hosts}` }) : null,
          el("p", { text: p.focus }),
          p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener noreferrer", text: "Zur Website / Infos ↗" }) : null,
        ])
      );
    });
    return;
  }

  const sourceList =
    hall === "people"
      ? state.data.people
      : hall === "events"
      ? state.data.events
      : hall === "memorials"
      ? state.data.memorials
      : state.data.jetztzeit;

  const filtered = sourceList.filter((item) => {
    const okCat = state.hallCategory === "all" || item.categorySlug === state.hallCategory;
    const hay = `${item.name || item.title} ${item.subtitle || item.role || ""} ${item.location || item.region || ""} ${item.dates || item.period || ""} ${item.summary || item.bio || ""}`.toLowerCase();
    const okQ = tokens.every((t) => hay.includes(t));
    return okCat && okQ;
  });

  const limit = tokens.length || state.hallCategory !== "all" ? filtered.length : state.hallLimit;
  const shown = filtered.slice(0, limit);
  statusEl.textContent = `${filtered.length} Einträge gefunden · ${shown.length} angezeigt`;

  shown.forEach((item, idx) => {
    const title = item.name || item.title;
    const imgSrc = item.portrait || item.photo || "";
    const isPortrait = item.type === "person" || item.type === "jetztzeit";
    const dateBadge = item.dates || item.period || item.country || "";
    const desc = item.subtitle || item.summary || item.role || "";

    const media = el("div", { class: "exhibit-card__media" }, [
      imgSrc
        ? el("img", {
            src: imgSrc,
            alt: title,
            loading: idx < 6 ? "eager" : "lazy",
            decoding: "async",
          })
        : el("div", { class: "exhibit-card__monogram", "aria-hidden": "true" }, [
            el("strong", { text: initials(title) }),
            el("span", { text: item.country || "JZ" }),
          ]),
      dateBadge ? el("span", { class: "exhibit-card__date", text: dateBadge }) : null,
    ]);

    const card = el(
      "button",
      {
        type: "button",
        class: `exhibit-card${isPortrait ? " exhibit-card--portrait" : ""}${item.type === "memorial" ? " exhibit-card--memorial" : ""}`,
        onclick: () => openStory(item, filtered),
      },
      [
        media,
        el("div", { class: "exhibit-card__body" }, [
          el("span", { class: "exhibit-card__cat", text: item.category || item.region || kindLabel(item.type) }),
          el("h3", { text: title }),
          el("p", { text: desc }),
          el("div", { class: "exhibit-card__foot" }, [
            el("span", { text: item.type === "memorial" ? "Gedenken & Fakten" : "Geschichte lesen" }),
            el("span", { "aria-hidden": "true", text: "→" }),
          ]),
        ]),
      ]
    );
    grid.appendChild(card);
  });

  if (filtered.length > shown.length) {
    pagBar.hidden = false;
    const rem = filtered.length - shown.length;
    pageMeta.textContent = `${shown.length} von ${filtered.length} sichtbar`;
    loadMoreBtn.textContent = `Weitere ${Math.min(16, rem)} laden`;
    showAllBtn.textContent = `Alle ${filtered.length} anzeigen`;
  } else {
    pagBar.hidden = true;
  }
}

function initHalls() {
  document.querySelectorAll(".hall-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeHall = btn.dataset.hall;
      state.hallCategory = "all";
      state.hallLimit = 16;
      renderHalls();
    });
  });

  const searchInput = document.getElementById("hall-search");
  const clearBtn = document.getElementById("hall-search-clear");
  searchInput?.addEventListener("input", () => {
    state.hallQuery = searchInput.value;
    clearBtn.hidden = !state.hallQuery;
    renderHalls();
  });
  clearBtn?.addEventListener("click", () => {
    searchInput.value = "";
    state.hallQuery = "";
    clearBtn.hidden = true;
    renderHalls();
    searchInput.focus();
  });

  document.getElementById("hall-load-more")?.addEventListener("click", () => {
    state.hallLimit += 16;
    renderHalls();
  });
  document.getElementById("hall-show-all")?.addEventListener("click", () => {
    state.hallLimit = 999;
    renderHalls();
  });

  renderHalls();
}

/* ---------- Immersive Story Reader (<dialog>) ---------- */
function openStory(item, contextList = []) {
  if (!item) return;
  state.storyContextList = contextList.length ? contextList : [item];
  state.storyContextIdx = state.storyContextList.findIndex((x) => x.id === item.id);

  const dialog = document.getElementById("story-dialog");
  const body = document.getElementById("story-body");
  const kicker = document.getElementById("story-kicker");
  const prevBtn = document.getElementById("story-prev-btn");
  const nextBtn = document.getElementById("story-next-btn");

  const title = item.name || item.title;
  const imgSrc = item.portrait || item.photo || "";
  kicker.textContent = `${kindLabel(item.type).toUpperCase()} · ${item.dates || item.period || item.country || ""}`;
  prevBtn.disabled = state.storyContextIdx <= 0;
  nextBtn.disabled = state.storyContextIdx < 0 || state.storyContextIdx >= state.storyContextList.length - 1;

  body.textContent = "";

  // Hero split
  const hero = el("div", { class: "story-hero" }, [
    el("div", { class: "story-hero__media" }, [
      imgSrc
        ? el("img", { src: imgSrc, alt: title })
        : el("div", { class: "exhibit-card__monogram", style: "aspect-ratio:4/5;" }, [
            el("strong", { text: initials(title) }),
            el("span", { text: item.country || "JZ" }),
          ]),
    ]),
    el("div", { class: "story-hero__meta" }, [
      el("span", { class: "mono-pill", text: item.category || item.region || kindLabel(item.type) }),
      el("h2", { id: "story-title", text: title }),
      item.subtitle || item.role ? el("p", { class: "story-subtitle", text: item.subtitle || item.role }) : null,
      item.location || item.born ? el("p", { class: "mono-code", text: item.location || item.born }) : null,
      item.quote?.text
        ? el("blockquote", { class: "story-quote" }, [
            `„${item.quote.text}“`,
            item.quote.source ? el("cite", { text: `— ${item.quote.source}` }) : null,
          ])
        : null,
    ]),
  ]);
  body.appendChild(hero);

  // Story Chapters
  const addSection = (heading, text) => {
    if (!text) return;
    body.appendChild(el("section", { class: "story-section" }, [el("h3", { text: heading }), el("p", { text })]));
  };

  addSection("Die Geschichte", item.bio || item.narrative || item.summary);
  if (item.leistung && item.leistung !== item.bio) addSection("Durchbruch & Leistung", item.leistung);
  if (item.didYouKnow) addSection("Wusstest du schon?", item.didYouKnow);
  if (item.context) addSection("Historischer Kontext", item.context);
  if (item.legacy || item.impact) addSection("Warum es uns heute bewegt", item.legacy || item.impact);
  if (item.reflection) addSection("Impuls zum Nachdenken", item.reflection);

  // Key Facts / Works
  const facts = item.facts?.length ? item.facts : item.works;
  if (facts?.length) {
    body.appendChild(
      el("section", { class: "story-section" }, [
        el("h3", { text: item.type === "jetztzeit" ? "Wichtige Werke & Meilensteine" : "Wichtige Fakten" }),
        el("ul", { class: "story-facts" }, facts.map((f) => el("li", { text: f }))),
      ])
    );
  }

  // Interactive Timeline
  if (item.timeline?.length) {
    body.appendChild(
      el("section", { class: "story-section" }, [
        el("h3", { text: "Meilensteine im Zeitverlauf" }),
        el(
          "div",
          { class: "story-timeline" },
          item.timeline.map((t) =>
            el("div", { class: "story-tl-item" }, [
              t.year ? el("strong", { text: t.year }) : null,
              el("span", { text: t.text }),
            ])
          )
        ),
      ])
    );
  }

  // Clickable Related Exhibits
  const relatedIds = [
    ...(item.relatedEvents || []).map((s) => `event:${s}`),
    ...(item.relatedPeople || []).map((s) => `person:${s}`),
  ];
  const relatedObjs = relatedIds.map((id) => state.byId.get(id)).filter(Boolean);
  if (relatedObjs.length) {
    body.appendChild(
      el("section", { class: "story-section" }, [
        el("h3", { text: "Verknüpfte Stationen im Museum" }),
        el(
          "div",
          { class: "story-related" },
          relatedObjs.map((rel) =>
            el("button", {
              type: "button",
              class: "chip-btn",
              text: `${rel.name || rel.title} →`,
              onclick: () => openStory(rel, relatedObjs),
            })
          )
        ),
      ])
    );
  }

  // Verified Sources & Photo Credit
  if (item.sources?.length) {
    body.appendChild(
      el("section", { class: "story-section" }, [
        el("h3", { text: "Geprüfte Quellen" }),
        el(
          "div",
          { class: "story-sources" },
          item.sources.map((s) =>
            el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", text: `${s.label} ↗` })
          )
        ),
      ])
    );
  }
  if (item.credit?.author) {
    body.appendChild(
      el("p", {
        class: "mono-code",
        text: `Bildnachweis: ${item.credit.author} · ${item.credit.license || "Wikimedia Commons"}`,
      })
    );
  }

  if (!dialog.open) dialog.showModal();
  body.scrollTop = 0;
}

function initStoryReader() {
  const dialog = document.getElementById("story-dialog");
  document.getElementById("story-close-btn")?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  document.getElementById("story-prev-btn")?.addEventListener("click", () => {
    if (state.storyContextIdx > 0) {
      openStory(state.storyContextList[state.storyContextIdx - 1], state.storyContextList);
    }
  });
  document.getElementById("story-next-btn")?.addEventListener("click", () => {
    if (state.storyContextIdx < state.storyContextList.length - 1) {
      openStory(state.storyContextList[state.storyContextIdx + 1], state.storyContextList);
    }
  });
}

/* ---------- Wing 4: Curated Audio Tours & Persistent Dock ---------- */
function renderTours() {
  const grid = document.getElementById("tours-grid");
  grid.textContent = "";
  const lang = state.tourLang;

  state.data.tours.forEach((tour, i) => {
    const dur = lang === "en" ? tour.durationEn : tour.durationDe;
    const isPlayingHere = state.activeTourId === tour.id;
    const card = el("article", { class: `tour-card${isPlayingHere ? " is-playing" : ""}` }, [
      el("div", { class: "tour-card__top" }, [
        el("span", { class: "mono-pill", text: `TOUR 0${i + 1} · ${lang.toUpperCase()}` }),
        el("span", { class: "mono-code", text: `${fmtTime(dur)} · ${(tour.stations || []).length} Stationen` }),
      ]),
      el("h3", { text: tour.title }),
      el("p", { text: tour.subtitle }),
      el(
        "div",
        { class: "tour-avatars" },
        (tour.stations || []).slice(0, 8).map((st) => {
          const full = state.byId.get(st.id);
          return el(
            "button",
            {
              type: "button",
              class: "tour-avatar-btn",
              title: st.name,
              onclick: () => full && openStory(full, state.stations),
            },
            [st.img ? el("img", { src: st.img, alt: st.name, loading: "lazy" }) : el("span", { text: "•" })]
          );
        })
      ),
      el(
        "button",
        {
          type: "button",
          class: isPlayingHere ? "btn-ghost-audio" : "btn-gold",
          onclick: () => playTour(tour.id, lang),
        },
        [isPlayingHere ? "🎧 Läuft im Audio-Dock" : `▶ Audio-Tour starten (${lang.toUpperCase()})`]
      ),
    ]);
    grid.appendChild(card);
  });
}

function playTour(tourId, lang = "de") {
  const tour = state.data.tours.find((t) => t.id === tourId);
  if (!tour) return;
  const src = lang === "en" ? tour.audioEn : tour.audioDe;
  if (!src) return;

  state.activeTourId = tourId;
  state.tourLang = lang;

  const dock = document.getElementById("audio-dock");
  const audio = document.getElementById("museum-audio-el");
  const knownDur = lang === "en" ? tour.durationEn : tour.durationDe;
  document.getElementById("dock-title").textContent = tour.title;
  document.getElementById("dock-lang-badge").textContent = lang.toUpperCase();
  document.getElementById("dock-time").textContent = `0:00 / ${fmtTime(knownDur)}`;
  document.getElementById("dock-chapter").textContent = tour.subtitle || "Audio-Tour geladen";
  dock.hidden = false;
  document.body.classList.add("has-audio-dock");

  if (audio.getAttribute("src") !== src) {
    audio.setAttribute("src", src);
    audio.load();
  }
  audio.play().catch(() => {});
  renderTours();
}

function initAudioGuide() {
  document.querySelectorAll("[data-tour-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tourLang = btn.dataset.tourLang;
      document.querySelectorAll("[data-tour-lang]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderTours();
      if (state.activeTourId) playTour(state.activeTourId, state.tourLang);
    });
  });

  const dock = document.getElementById("audio-dock");
  const audio = document.getElementById("museum-audio-el");
  const playBtn = document.getElementById("dock-play-btn");
  const seek = document.getElementById("dock-seek");
  const timeEl = document.getElementById("dock-time");
  const chapEl = document.getElementById("dock-chapter");

  playBtn?.addEventListener("click", () => {
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  });

  document.getElementById("dock-close-btn")?.addEventListener("click", () => {
    audio.pause();
    dock.hidden = true;
    document.body.classList.remove("has-audio-dock");
    state.activeTourId = null;
    renderTours();
  });

  audio.addEventListener("play", () => {
    playBtn.textContent = "⏸";
    dock.classList.add("is-playing");
  });
  audio.addEventListener("pause", () => {
    playBtn.textContent = "▶";
    dock.classList.remove("is-playing");
  });
  audio.addEventListener("timeupdate", () => {
    const cur = audio.currentTime || 0;
    const tour = state.data.tours.find((t) => t.id === state.activeTourId);
    const knownDur = state.tourLang === "en" ? tour?.durationEn : tour?.durationDe;
    const dur = (audio.duration && Number.isFinite(audio.duration) ? audio.duration : knownDur) || 0;
    timeEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    if (dur > 0) seek.value = String((cur / dur) * 100);
    const segs = state.tourLang === "en" ? tour?.segmentsEn : tour?.segmentsDe;
    if (segs?.length) {
      const seg = segs.find((s) => cur >= s.start && cur <= s.end) || segs[0];
      if (seg) chapEl.textContent = seg.label || seg.title || seg.text || tour.subtitle;
    }
  });

  seek?.addEventListener("input", () => {
    if (audio.duration) audio.currentTime = (Number(seek.value) / 100) * audio.duration;
  });

  renderTours();
}

/* ---------- Wing 5: Interactive 100-Question Museum Quiz ---------- */
function renderQuizStart() {
  const mount = document.getElementById("quiz-mount");
  mount.textContent = "";
  const cats = ["all", ...Array.from(new Set(state.data.quiz.map((q) => q.category).filter(Boolean)))];

  mount.appendChild(
    el("div", { class: "quiz-card" }, [
      el("div", {}, [
        el("span", { class: "mono-pill", text: "100 GEPRÜFTE FRAGEN · FSK 0" }),
        el("h3", { class: "quiz-question", style: "margin-top:10px;", text: "Wähle deine Museums-Expedition" }),
      ]),
      el("div", { class: "chip-group" }, [
        ...[10, 20, 100].map((n) =>
          el("button", {
            type: "button",
            class: `chip-btn${state.quizMode === n ? " is-active" : ""}`,
            text: n === 10 ? "Schnellrunde (10)" : n === 20 ? "Klassik (20)" : "Marathon (100)",
            onclick: () => { state.quizMode = n; renderQuizStart(); },
          })
        ),
      ]),
      el(
        "div",
        { class: "chip-group" },
        cats.map((c) =>
          el("button", {
            type: "button",
            class: `chip-btn${state.quizCat === c ? " is-active" : ""}`,
            text: c === "all" ? "Alle Themen" : c,
            onclick: () => { state.quizCat = c; renderQuizStart(); },
          })
        )
      ),
      el("button", { type: "button", class: "btn-gold", onclick: startQuizRun }, ["Zufallsrunde starten →"]),
    ])
  );
}

function startQuizRun() {
  let pool = state.data.quiz.filter((q) => state.quizCat === "all" || q.category === state.quizCat);
  pool = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(state.quizMode, pool.length));
  state.quizPool = pool;
  state.quizPos = 0;
  state.quizScore = 0;
  state.quizStreak = 0;
  state.quizAnswered = false;
  state.quizHintShown = false;
  state.quizEliminated = new Set();
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const mount = document.getElementById("quiz-mount");
  mount.textContent = "";
  const q = state.quizPool[state.quizPos];

  if (!q) {
    const pct = Math.round((state.quizScore / Math.max(1, state.quizPool.length)) * 100);
    mount.appendChild(
      el("div", { class: "quiz-card" }, [
        el("span", { class: "mono-pill", text: "RUNDE ABGESCHLOSSEN" }),
        el("h3", { class: "quiz-question", text: `${state.quizScore} von ${state.quizPool.length} richtig (${pct} %)` }),
        el("p", { style: "color:var(--text-soft);", text: "Jede Frage verbindet dich direkt mit den Geschichten der Ausstellung — spiel gerne noch eine neue Zufallsrunde!" }),
        el("div", { class: "hero-cta-row" }, [
          el("button", { type: "button", class: "btn-gold", onclick: startQuizRun }, ["Neue Zufallsrunde →"]),
          el("button", { type: "button", class: "btn-glass", onclick: renderQuizStart }, ["Modus wechseln"]),
        ]),
      ])
    );
    return;
  }

  const pct = ((state.quizPos + (state.quizAnswered ? 1 : 0)) / state.quizPool.length) * 100;

  const optsWrap = el(
    "div",
    { class: "quiz-options" },
    q.options.map((opt, i) => {
      let cls = "quiz-opt";
      if (state.quizEliminated.has(i)) cls += " is-eliminated";
      if (state.quizAnswered) {
        if (i === q.correctIndex) cls += " is-correct";
        else if (i === state.quizChosen) cls += " is-wrong";
      }
      return el("button", {
        type: "button",
        class: cls,
        disabled: state.quizAnswered || state.quizEliminated.has(i),
        text: opt,
        onclick: () => {
          state.quizAnswered = true;
          state.quizChosen = i;
          if (i === q.correctIndex) {
            state.quizScore++;
            state.quizStreak++;
          } else {
            state.quizStreak = 0;
          }
          renderQuizQuestion();
        },
      });
    })
  );

  // Try linking to matching museum exhibit
  const linked = state.byId.get(`person:${q.slug}`) || state.byId.get(`event:${q.slug}`) || state.byId.get(`memorial:${q.slug}`);

  mount.appendChild(
    el("div", { class: "quiz-card" }, [
      el("div", { class: "quiz-progress-row" }, [
        el("span", { class: "mono-code", text: `Frage ${state.quizPos + 1} / ${state.quizPool.length} · ${q.category || "BHM"}` }),
        el("span", { class: "mono-pill", text: `Punkte: ${state.quizScore} · Serie: ${state.quizStreak}` }),
      ]),
      el("div", { class: "quiz-bar" }, [el("div", { class: "quiz-bar__fill", style: `width:${pct}%` })]),
      el("h3", { class: "quiz-question", text: q.question }),
      !state.quizAnswered
        ? el("div", { class: "chip-group" }, [
            q.hint && !state.quizHintShown
              ? el("button", {
                  type: "button",
                  class: "mini-hud-btn",
                  text: "💡 Tipp zeigen",
                  onclick: () => { state.quizHintShown = true; renderQuizQuestion(); },
                })
              : null,
            state.quizEliminated.size === 0
              ? el("button", {
                  type: "button",
                  class: "mini-hud-btn",
                  text: "50:50 Joker",
                  onclick: () => {
                    const wrong = q.options.map((_, i) => i).filter((i) => i !== q.correctIndex).sort(() => Math.random() - 0.5).slice(0, 2);
                    wrong.forEach((w) => state.quizEliminated.add(w));
                    renderQuizQuestion();
                  },
                })
              : null,
          ])
        : null,
      state.quizHintShown && q.hint ? el("p", { class: "mono-code", style: "color:var(--holo);", text: `Tipp: ${q.hint}` }) : null,
      optsWrap,
      state.quizAnswered
        ? el("div", { class: "quiz-feedback" }, [
            el("strong", {
              style: `color:${state.quizChosen === q.correctIndex ? "var(--emerald)" : "var(--ruby)"};`,
              text: state.quizChosen === q.correctIndex ? "✓ Richtig!" : "Leider nicht ganz — die Lösung ist grün markiert.",
            }),
            el("p", { text: q.explanation }),
            el("div", { class: "hero-cta-row" }, [
              el("button", {
                type: "button",
                class: "btn-gold",
                onclick: () => {
                  state.quizPos++;
                  state.quizAnswered = false;
                  state.quizHintShown = false;
                  state.quizEliminated = new Set();
                  renderQuizQuestion();
                },
              }, [state.quizPos + 1 < state.quizPool.length ? "Nächste Frage →" : "Ergebnis anzeigen →"]),
              linked
                ? el("button", {
                    type: "button",
                    class: "btn-glass",
                    onclick: () => openStory(linked, state.stations),
                  }, [`Im Museum lesen: ${linked.name || linked.title}`])
                : null,
            ]),
          ])
        : null,
    ])
  );
}

function initQuiz() {
  renderQuizStart();
}

/* ---------- Global Quick Search Modal (Shortcut: /) ---------- */
function initQuickSearch() {
  const dialog = document.getElementById("search-dialog");
  const input = document.getElementById("global-search-input");
  const results = document.getElementById("global-search-results");

  const open = () => {
    dialog.showModal();
    input.value = "";
    renderHits("");
    input.focus();
  };

  const renderHits = (q) => {
    results.textContent = "";
    const toks = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const pool = [...state.stations, ...state.data.jetztzeit];
    const hits = toks.length
      ? pool.filter((item) => {
          const hay = `${item.name || item.title} ${item.subtitle || item.role || ""} ${item.location || item.region || ""} ${item.dates || item.period || ""}`.toLowerCase();
          return toks.every((t) => hay.includes(t));
        }).slice(0, 14)
      : pool.slice(0, 8);

    hits.forEach((item) => {
      results.appendChild(
        el(
          "button",
          {
            type: "button",
            class: "search-hit",
            onclick: () => {
              dialog.close();
              openStory(item, hits);
            },
          },
          [
            el("div", {}, [
              el("strong", { text: item.name || item.title }),
              el("small", { text: item.subtitle || item.role || item.location || "" }),
            ]),
            el("span", { class: "mono-pill", text: kindLabel(item.type) }),
          ]
        )
      );
    });
  };

  document.getElementById("quick-search-open")?.addEventListener("click", open);
  document.getElementById("global-search-close")?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  input?.addEventListener("input", () => renderHits(input.value));
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      open();
    }
  });
}

/* ---------- 18-Language Switcher (Reuses all 18 local PeriBHM dictionaries + RTL) ---------- */
function initLanguageSwitcher() {
  const trigger = document.getElementById("lang-trigger");
  const flagSlot = document.getElementById("lang-flag-slot");
  const codeLabel = document.getElementById("lang-code-label");
  const menu = document.getElementById("lang-menu");

  flagSlot.appendChild(makeFlagSvg("de"));

  LANGUAGES.forEach((l) => {
    const item = el(
      "button",
      {
        type: "button",
        class: `lang-item${l.code === "de" ? " is-active" : ""}`,
        role: "menuitemradio",
        "aria-checked": String(l.code === "de"),
        "data-lang": l.code,
        onclick: () => {
          menu.hidden = true;
          trigger.setAttribute("aria-expanded", "false");
          applyLang(l.code);
        },
      },
      [el("span", { class: "lang-flag-slot" }, [makeFlagSvg(l.code)]), el("span", { text: l.native })]
    );
    menu.appendChild(item);
  });

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = menu.hidden;
    menu.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => {
    if (!menu.hidden && !document.getElementById("lang-box").contains(e.target)) {
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    }
  });

  async function applyLang(code) {
    const meta = LANGUAGES.find((x) => x.code === code) || LANGUAGES[0];
    state.lang = meta.code;
    flagSlot.textContent = "";
    flagSlot.appendChild(makeFlagSvg(meta.code));
    codeLabel.textContent = meta.short;
    document.documentElement.lang = meta.code === "de" ? "de-AT" : meta.code;
    document.documentElement.dir = meta.dir;
    document.body.classList.toggle("is-rtl", meta.dir === "rtl");

    menu.querySelectorAll(".lang-item").forEach((b) => {
      const act = b.dataset.lang === meta.code;
      b.classList.toggle("is-active", act);
      b.setAttribute("aria-checked", String(act));
    });

    const EN_CORE_UI = {
      "Digitales Museum": "Digital Museum",
      "Atrium": "Atrium",
      "Holo-Zeitstrahl": "Holo-Timeline",
      "3D-Kabinett": "3D Cabinet",
      "Säle": "Halls",
      "Audio-Guide": "Audio Guide",
      "Holo-Zeitstrahl betreten": "Enter Holo-Timeline",
      "3D-Artefakte & Globus": "3D Artifacts & Globe",
      "Audio-Guide starten": "Start Audio Guide",
      "Persönlichkeiten": "Personalities",
      "Momente": "Moments",
      "Gedenken": "Memorials",
      "Jetztzeit": "Today",
      "Wähle deinen Rundgang": "Choose Your Exhibition Path",
      "Architektur des Museums": "Museum Architecture",
      "Kuratorische Auswahl": "Curator's Selection",
      "Vier Begegnungen für den Anfang": "Four Encounters to Begin With",
      "Der Holo-Zeitstrahl": "The Holo-Timeline",
      "3D-Modelle & 3D-Weltkarte": "3D Models & 3D World Map",
      "Die Ausstellungs-Säle": "The Exhibition Halls",
      "Dein Museums-Audio-Guide": "Your Museum Audio Guide",
      "Das 100-Fragen-Museums-Quiz": "The 100-Question Museum Quiz",
      "Geprüfte Quellen": "Verified Sources",
      "Geschichte lesen": "Read Story",
      "Geschichte öffnen →": "Open Story →",
    };

    let dict = meta.code === "en" ? { ...EN_CORE_UI } : null;
    if (meta.code !== "de") {
      if (state.i18nCache.has(meta.code)) {
        dict = { ...(dict || {}), ...state.i18nCache.get(meta.code) };
      } else {
        try {
          const r = await fetch(`assets/i18n/${meta.code}.json`);
          if (r.ok) {
            const fetched = await r.json();
            state.i18nCache.set(meta.code, fetched);
            dict = { ...(dict || {}), ...fetched };
          }
        } catch {}
      }
    }

    // Translate matching text nodes safely without touching scripts/inputs
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
      if (!n.parentElement || ["SCRIPT", "STYLE", "CODE"].includes(n.parentElement.tagName)) continue;
      if (n.parentElement.closest("#lang-menu")) continue;
      nodes.push(n);
    }
    for (const tn of nodes) {
      if (!state.origText.has(tn)) state.origText.set(tn, tn.nodeValue);
      const orig = state.origText.get(tn);
      if (!dict) {
        tn.nodeValue = orig;
      } else {
        const trimmed = orig.trim();
        if (trimmed && Object.hasOwn(dict, trimmed)) {
          tn.nodeValue = orig.replace(trimmed, dict[trimmed]);
        }
      }
    }
  }
}

boot().catch((err) => {
  console.error("MuseumBHM boot error:", err);
});
