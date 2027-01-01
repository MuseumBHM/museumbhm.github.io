/* ==========================================================================
   MuseumBHM 3D Spaces — MetaSteps Spatial App Controller
   Connects the Walkable 3D Engine with ALL Peri_Datenbank / PeriBHM Data:
   56 People · 50 Moments · 30 Memorials · 44 Jetztzeit · 24 Podcasts
   7 DE/EN Audio Tours (14 MP3s) · 100 Quiz Questions · 18 Languages
   ========================================================================== */

import { WalkableMuseumEngine } from "./gallery-engine.js";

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

const EN_SPATIAL_UI = {
  "Persönlichkeiten": "Personalities",
  "Momente": "Moments",
  "Gedenken": "Memorials",
  "Jetztzeit": "Today",
  "3D-Rotunde": "3D Rotunda",
  "Suchen": "Search",
  "Audio": "Audio",
  "Podcasts": "Podcasts",
  "Quiz": "Quiz",
  "Tageslicht": "Daylight",
  "Vernissage": "Evening",
  "Nacht": "Night",
  "3D-Ausstellung betreten": "Enter 3D Exhibition",
  "Geführten Story-Path starten": "Start Guided Story Path",
  "Klick auf Boden": "Click Floor",
  "Hinwandern (Steps)": "Walk There (Steps)",
  "Maus ziehen": "Drag Mouse",
  "360° Umschauen": "Look Around 360°",
  "Frei Gehen": "Walk Freely",
  "Klick auf Bild": "Click Artwork",
  "Story & Details": "Story & Details",
  "Grundriss": "Floorplan",
  "Geprüfte Quellen": "Verified Sources",
  "Die Geschichte": "The Story",
  "Meilensteine": "Milestones",
  "Verknüpfte Stationen": "Connected Exhibits",
};

const SPACE_LABELS_DE = {
  people: "HAUPTGALERIE",
  events: "ZEIT-GALERIE",
  memorials: "GEDENKHALLE · FSK 0",
  jetztzeit: "GEGENWART-PAVILLON",
  rotunda: "3D-ROTUNDE",
};

const SPACE_LABELS_EN = {
  people: "MAIN GALLERY",
  events: "TIME GALLERY",
  memorials: "MEMORIAL HALL · FSK 0",
  jetztzeit: "TODAY PAVILION",
  rotunda: "3D ROTUNDA",
};

function getSpaceLabel(spaceId) {
  return (state.lang === "en" ? SPACE_LABELS_EN : SPACE_LABELS_DE)[spaceId] || "GALERIE";
}

function getLightingLabel(preset) {
  if (state.lang === "en" && EN_SPATIAL_UI[preset.label]) return EN_SPATIAL_UI[preset.label];
  return preset.label;
}

const LIGHTING_ORDER = [
  { id: "daylight", label: "Tageslicht", icon: "☀️" },
  { id: "vernissage", label: "Vernissage", icon: "🕯️" },
  { id: "obsidian", label: "Nacht", icon: "🌙" },
];

const state = {
  data: null,
  engine: null,
  byId: new Map(),
  allStations: [],
  space: "people",
  lightIdx: 0,
  tourLang: "de",
  activeTourId: null,
  // Quiz
  quizPool: [],
  quizPos: 0,
  quizScore: 0,
  quizAnswered: false,
  quizChosen: -1,
  // i18n
  lang: "de",
  i18nCache: new Map(),
  origText: new WeakMap(),
};

function el(tag, attrs = {}, children = []) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2), v);
    else if (v === true) n.setAttribute(k, "");
    else n.setAttribute(k, String(v));
  }
  for (const c of Array.isArray(children) ? children : [children]) {
    if (c === null || c === undefined || c === false) continue;
    n.append(typeof c === "string" ? document.createTextNode(c) : c);
  }
  return n;
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function syncLightingButton() {
  const activeMode = state.engine?.lightingMode || LIGHTING_ORDER[state.lightIdx].id;
  const preset = LIGHTING_ORDER.find((p) => p.id === activeMode) || LIGHTING_ORDER[0];
  const iconEl = document.getElementById("lighting-icon");
  const labelEl = document.getElementById("lighting-label");
  if (iconEl) iconEl.textContent = preset.icon;
  if (labelEl) labelEl.textContent = getLightingLabel(preset);
}

/* ---------- Boot 3D MuseumBHM ---------- */
async function boot() {
  const res = await fetch("data/museum-data.json");
  const data = await res.json();
  state.data = data;

  const all = [...data.people, ...data.events, ...data.memorials, ...data.jetztzeit];
  for (const item of all) state.byId.set(item.id, item);
  state.allStations = [...data.people, ...data.events, ...data.memorials].sort(
    (a, b) => (a.sortYear || 0) - (b.sortYear || 0)
  );

  const hoverPill = document.getElementById("hover-pill");

  state.engine = new WalkableMuseumEngine(
    document.getElementById("museum-webgl"),
    document.getElementById("minimap-canvas"),
    {
      onHoverExhibit: (ex, mx, my) => {
        if (!ex) {
          hoverPill.hidden = true;
          return;
        }
        const hint = state.lang === "en" ? "Click for Story" : "Klicken für Story";
        hoverPill.textContent = `${ex.name || ex.title} · ${hint}`;
        hoverPill.style.left = `${mx}px`;
        hoverPill.style.top = `${my}px`;
        hoverPill.hidden = false;
      },
      onOpenExhibit: (ex) => openCuratorDrawer(ex),
      onStopChange: (idx, total, ex) => {
        const stopWord = state.lang === "en" ? "STOP" : "STOPP";
        document.getElementById("sp-counter").textContent =
          `${stopWord} ${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")} · ${getSpaceLabel(state.space)}`;
        document.getElementById("sp-title").textContent = ex.name || ex.title;
      },
    }
  );

  loadSpace("people");
  initControls();
  initAudioDock();
  initLanguages();
}

function loadSpace(spaceId) {
  state.space = spaceId;
  document.querySelectorAll(".space-tab").forEach((b) => {
    const act = b.dataset.space === spaceId;
    b.classList.toggle("is-active", act);
    b.setAttribute("aria-selected", String(act));
  });
  document.getElementById("minimap-room-label").textContent = getSpaceLabel(spaceId);
  closeCuratorDrawer();

  const items =
    spaceId === "people"
      ? state.data.people
      : spaceId === "events"
      ? state.data.events
      : spaceId === "memorials"
      ? state.data.memorials
      : spaceId === "jetztzeit"
      ? state.data.jetztzeit
      : [];

  state.engine.buildExhibitionSpace(spaceId, items, state.allStations);
  syncLightingButton();
  document.getElementById("sp-play").textContent = "▶";
}

/* ---------- Curator Slide-In Drawer ---------- */
function openCuratorDrawer(item) {
  if (!item) return;
  const drawer = document.getElementById("curator-drawer");
  const body = document.getElementById("drawer-body");
  const kicker = document.getElementById("drawer-kicker");

  const title = item.name || item.title;
  const imgSrc = item.portrait || item.photo || "";
  kicker.textContent = `${(item.category || item.region || "EXPONAT").toUpperCase()} · ${item.dates || item.period || item.country || ""}`;
  body.textContent = "";

  if (imgSrc) {
    body.appendChild(el("img", { class: "drawer-photo", src: imgSrc, alt: title }));
  }

  body.appendChild(el("h3", { id: "drawer-title", class: "drawer-title", text: title }));
  if (item.subtitle || item.role) {
    body.appendChild(el("p", { class: "drawer-sub", text: item.subtitle || item.role }));
  }

  if (item.quote?.text) {
    body.appendChild(
      el("blockquote", { class: "drawer-quote" }, [
        `„${item.quote.text}“`,
        item.quote.source ? el("cite", { text: `— ${item.quote.source}` }) : null,
      ])
    );
  }

  const addSec = (heading, text) => {
    if (!text) return;
    body.appendChild(
      el("section", { class: "drawer-sec" }, [el("h4", { text: heading }), el("p", { text })])
    );
  };

  addSec("Die Geschichte", item.bio || item.narrative || item.summary);
  if (item.leistung && item.leistung !== item.bio) addSec("Durchbruch & Leistung", item.leistung);
  if (item.context) addSec("Historischer Kontext", item.context);
  if (item.legacy || item.impact) addSec("Bedeutung heute", item.legacy || item.impact);
  if (item.reflection) addSec("Impuls zum Nachdenken", item.reflection);

  if (item.timeline?.length) {
    body.appendChild(
      el("section", { class: "drawer-sec" }, [
        el("h4", { text: "Meilensteine" }),
        el(
          "div",
          { class: "drawer-tl" },
          item.timeline.map((t) =>
            el("div", {}, [t.year ? el("strong", { text: t.year }) : null, el("span", { text: t.text })])
          )
        ),
      ])
    );
  }

  if (item.works?.length || item.facts?.length) {
    const arr = item.facts?.length ? item.facts : item.works;
    body.appendChild(
      el("section", { class: "drawer-sec" }, [
        el("h4", { text: item.type === "jetztzeit" ? "Werke & Meilensteine" : "Wichtige Fakten" }),
        el(
          "div",
          { class: "drawer-tl" },
          arr.map((f) => el("div", { text: `• ${f}` }))
        ),
      ])
    );
  }

  // Linked Exhibit Jump (Flies directly to that artwork in 3D!)
  const relIds = [
    ...(item.relatedId ? [item.relatedId] : []),
    ...(item.relatedEvents || []).map((s) => `event:${s}`),
    ...(item.relatedPeople || []).map((s) => `person:${s}`),
  ];
  const relObjs = relIds.map((id) => state.byId.get(id)).filter(Boolean);
  if (relObjs.length) {
    body.appendChild(
      el("section", { class: "drawer-sec" }, [
        el("h4", { text: "Verknüpfte Stationen" }),
        el(
          "div",
          { class: "drawer-links" },
          relObjs.map((r) =>
            el("button", {
              type: "button",
              class: "drawer-chip",
              text: `${r.name || r.title} →`,
              onclick: () => jumpToExhibitIn3D(r),
            })
          )
        ),
      ])
    );
  }

  if (item.sources?.length) {
    body.appendChild(
      el("section", { class: "drawer-sec" }, [
        el("h4", { text: "Geprüfte Quellen" }),
        el(
          "div",
          { class: "drawer-links" },
          item.sources.map((s) =>
            el("a", { class: "drawer-chip", href: s.url, target: "_blank", rel: "noopener noreferrer", text: `${s.label} ↗` })
          )
        ),
      ])
    );
  }

  drawer.hidden = false;
  body.scrollTop = 0;
}

function closeCuratorDrawer() {
  document.getElementById("curator-drawer").hidden = true;
}

function jumpToExhibitIn3D(item) {
  const targetSpace =
    item.type === "person"
      ? "people"
      : item.type === "event"
      ? "events"
      : item.type === "memorial"
      ? "memorials"
      : "jetztzeit";
  if (state.space !== targetSpace) {
    loadSpace(targetSpace);
  }
  state.engine.glideToExhibitId(item.id, true);
}

/* ---------- Top & Bottom HUD Controls ---------- */
function initControls() {
  const curtain = document.getElementById("entry-curtain");
  document.getElementById("enter-free-btn")?.addEventListener("click", () => {
    curtain.classList.add("is-hidden");
  });
  document.getElementById("enter-guided-btn")?.addEventListener("click", () => {
    curtain.classList.add("is-hidden");
    const playing = state.engine.toggleGuidedTour();
    document.getElementById("sp-play").textContent = playing ? "⏸" : "▶";
  });

  document.getElementById("btn-home-reset")?.addEventListener("click", () => loadSpace(state.space));

  document.querySelectorAll(".space-tab").forEach((btn) => {
    btn.addEventListener("click", () => loadSpace(btn.dataset.space));
  });

  // Walk Pad (hold to walk/turn smoothly on mouse & touch!)
  document.querySelectorAll(".walk-btn").forEach((btn) => {
    const dir = btn.dataset.move;
    const start = (e) => { e.preventDefault(); state.engine.padMove = dir; state.engine.targetPos = null; state.engine.guidedPlaying = false; };
    const stop = () => { if (state.engine.padMove === dir) state.engine.padMove = null; };
    btn.addEventListener("pointerdown", start);
    btn.addEventListener("pointerup", stop);
    btn.addEventListener("pointerleave", stop);
    btn.addEventListener("pointercancel", stop);
  });

  // Story Path Bar
  document.getElementById("sp-prev")?.addEventListener("click", () => {
    state.engine.guidedPlaying = false;
    document.getElementById("sp-play").textContent = "▶";
    state.engine.glideToStop(state.engine.currentStopIdx - 1, false);
  });
  document.getElementById("sp-next")?.addEventListener("click", () => {
    state.engine.guidedPlaying = false;
    document.getElementById("sp-play").textContent = "▶";
    state.engine.glideToStop(state.engine.currentStopIdx + 1, false);
  });
  document.getElementById("sp-play")?.addEventListener("click", () => {
    const playing = state.engine.toggleGuidedTour();
    document.getElementById("sp-play").textContent = playing ? "⏸" : "▶";
  });
  document.getElementById("sp-inspect")?.addEventListener("click", () => {
    const st = state.engine.stops[state.engine.currentStopIdx];
    if (st) openCuratorDrawer(st.exhibit);
  });

  // Curator Drawer navigation
  document.getElementById("drawer-close")?.addEventListener("click", closeCuratorDrawer);
  document.getElementById("drawer-prev")?.addEventListener("click", () => {
    state.engine.glideToStop(state.engine.currentStopIdx - 1, true);
  });
  document.getElementById("drawer-next")?.addEventListener("click", () => {
    state.engine.glideToStop(state.engine.currentStopIdx + 1, true);
  });

  // Lighting Environment Switcher (Daylight / Vernissage / Obsidian Night)
  document.getElementById("btn-lighting")?.addEventListener("click", () => {
    state.lightIdx = (state.lightIdx + 1) % LIGHTING_ORDER.length;
    const preset = LIGHTING_ORDER[state.lightIdx];
    state.engine.setLighting(preset.id, true);
    syncLightingButton();
  });

  // Modals: Search, Audio, Podcasts, Quiz, Help
  document.getElementById("btn-search")?.addEventListener("click", openSearchModal);
  document.getElementById("btn-audio-menu")?.addEventListener("click", openAudioModal);
  document.getElementById("btn-podcasts")?.addEventListener("click", openPodcastsModal);
  document.getElementById("btn-quiz")?.addEventListener("click", openQuizModal);
  document.getElementById("btn-help")?.addEventListener("click", () => curtain.classList.remove("is-hidden"));

  const modal = document.getElementById("modal-panel");
  document.getElementById("modal-close")?.addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      openSearchModal();
    }
    if (e.key === "Escape") {
      closeCuratorDrawer();
    }
  });
}

function openModal(title, renderFn) {
  const modal = document.getElementById("modal-panel");
  document.getElementById("modal-heading").textContent = title;
  const content = document.getElementById("modal-content");
  content.textContent = "";
  renderFn(content, modal);
  if (!modal.open) modal.showModal();
}

/* ---------- Modal 1: Search & Fly-To Exhibit in 3D ---------- */
function openSearchModal() {
  openModal("Exponat suchen & in 3D anfliegen", (box, modal) => {
    const inp = el("input", {
      type: "search",
      class: "modal-search-input",
      placeholder: "Suche nach Rosa Parks, Timbuktu, Wien, GPS, Nina Simone …",
    });
    const list = el("div", { class: "modal-list" });

    const pool = [...state.data.people, ...state.data.events, ...state.data.memorials, ...state.data.jetztzeit];
    const render = (q) => {
      list.textContent = "";
      const toks = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const hits = (toks.length
        ? pool.filter((x) => `${x.name || x.title} ${x.subtitle || x.role || ""} ${x.dates || x.period || ""} ${x.location || x.region || ""}`.toLowerCase().includes(toks[0]) && toks.every((t) => `${x.name || x.title} ${x.subtitle || x.role || ""} ${x.dates || x.period || ""} ${x.location || x.region || ""}`.toLowerCase().includes(t)))
        : pool
      ).slice(0, 14);

      hits.forEach((item) => {
        list.appendChild(
          el("button", {
            type: "button",
            class: "modal-row",
            onclick: () => {
              modal.close();
              jumpToExhibitIn3D(item);
            },
          }, [
            el("div", {}, [
              el("strong", { text: item.name || item.title }),
              el("small", { text: item.subtitle || item.role || item.location || "" }),
            ]),
            el("span", { class: "drawer-chip", text: "In 3D hinwandern →" }),
          ])
        );
      });
    };

    inp.addEventListener("input", () => render(inp.value));
    box.append(inp, list);
    render("");
    setTimeout(() => inp.focus(), 40);
  });
}

/* ---------- Modal 2: 7 DE/EN Audio Tours (14 Real MP3s) ---------- */
function openAudioModal() {
  openModal("7 Kuratierte Audio-Touren (DE & EN)", (box, modal) => {
    const langRow = el("div", { class: "drawer-links" }, [
      el("button", {
        type: "button",
        class: "drawer-chip",
        style: state.tourLang === "de" ? "border-color:var(--gold);color:var(--gold);" : "",
        text: "Deutsch (7 Tracks)",
        onclick: () => { state.tourLang = "de"; openAudioModal(); },
      }),
      el("button", {
        type: "button",
        class: "drawer-chip",
        style: state.tourLang === "en" ? "border-color:var(--gold);color:var(--gold);" : "",
        text: "English (7 Tracks)",
        onclick: () => { state.tourLang = "en"; openAudioModal(); },
      }),
    ]);

    const list = el("div", { class: "modal-list" });
    state.data.tours.forEach((t, i) => {
      const dur = state.tourLang === "en" ? t.durationEn : t.durationDe;
      list.appendChild(
        el("button", {
          type: "button",
          class: "modal-row",
          onclick: () => {
            startAudioTour(t.id, state.tourLang);
            modal.close();
          },
        }, [
          el("div", {}, [
            el("strong", { text: `Tour 0${i + 1}: ${t.title}` }),
            el("small", { text: `${t.subtitle} · ${fmtTime(dur)}` }),
          ]),
          el("span", { class: "drawer-chip", text: "▶ Hören" }),
        ])
      );
    });
    box.append(langRow, list);
  });
}

function startAudioTour(tourId, lang = "de") {
  const tour = state.data.tours.find((t) => t.id === tourId);
  if (!tour) return;
  const src = lang === "en" ? tour.audioEn : tour.audioDe;
  if (!src) return;
  state.activeTourId = tourId;
  state.tourLang = lang;

  const pill = document.getElementById("audio-pill");
  const audio = document.getElementById("spatial-audio");
  const dur = lang === "en" ? tour.durationEn : tour.durationDe;
  document.getElementById("ap-title").textContent = `${tour.title} (${lang.toUpperCase()})`;
  document.getElementById("ap-time").textContent = `0:00 / ${fmtTime(dur)}`;
  document.getElementById("ap-chapter").textContent = tour.subtitle || "Audio-Führung läuft …";
  pill.hidden = false;

  if (audio.getAttribute("src") !== src) {
    audio.setAttribute("src", src);
    audio.load();
  }
  audio.play().catch(() => {});
}

function initAudioDock() {
  const pill = document.getElementById("audio-pill");
  const audio = document.getElementById("spatial-audio");
  const playBtn = document.getElementById("ap-play");
  const seek = document.getElementById("ap-seek");
  const timeEl = document.getElementById("ap-time");
  const chapEl = document.getElementById("ap-chapter");

  playBtn?.addEventListener("click", () => {
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  });
  document.getElementById("ap-close")?.addEventListener("click", () => {
    audio.pause();
    pill.hidden = true;
    state.activeTourId = null;
  });
  audio.addEventListener("play", () => { playBtn.textContent = "⏸"; });
  audio.addEventListener("pause", () => { playBtn.textContent = "▶"; });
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
}

/* ---------- Modal 3: 24 Podcasts & DACH Collectives ---------- */
function openPodcastsModal() {
  openModal("Hörlounge · 17 Podcasts & 7 DACH-Kollektive", (box) => {
    const list = el("div", { class: "modal-list" });
    state.data.podcasts.forEach((p) => {
      list.appendChild(
        el("a", {
          class: "modal-row",
          href: p.url || "#",
          target: "_blank",
          rel: "noopener noreferrer",
          style: "text-decoration:none;color:inherit;",
        }, [
          el("div", {}, [
            el("strong", { text: `${p.kind === "collective" ? "🤝" : "🎙️"} ${p.title}` }),
            el("small", { text: `${p.region}${p.hosts ? ` · ${p.hosts}` : ""} — ${p.focus}` }),
          ]),
          el("span", { class: "drawer-chip", text: "Öffnen ↗" }),
        ])
      );
    });
    box.appendChild(list);
  });
}

/* ---------- Modal 4: 100-Question Museum Quiz ---------- */
function openQuizModal() {
  state.quizPool = [...state.data.quiz].sort(() => Math.random() - 0.5).slice(0, 10);
  state.quizPos = 0;
  state.quizScore = 0;
  state.quizAnswered = false;
  state.quizChosen = -1;
  renderQuizModal();
}

function renderQuizModal() {
  openModal("Museums-Quiz (100-Fragen-Katalog)", (box, modal) => {
    const q = state.quizPool[state.quizPos];
    if (!q) {
      box.append(
        el("h3", { class: "drawer-title", text: `Geschafft: ${state.quizScore} von ${state.quizPool.length} richtig!` }),
        el("button", { type: "button", class: "btn-primary", onclick: openQuizModal }, ["Neue 10er-Zufallsrunde →"])
      );
      return;
    }

    box.append(
      el("span", { class: "drawer-kicker", text: `FRAGE ${state.quizPos + 1} / ${state.quizPool.length} · PUNKTE: ${state.quizScore}` }),
      el("h3", { style: "margin:0;font-family:var(--font-serif);font-size:1.25rem;", text: q.question }),
      el(
        "div",
        { class: "modal-list" },
        q.options.map((opt, i) => {
          let cls = "quiz-opt-btn";
          if (state.quizAnswered) {
            if (i === q.correctIndex) cls += " is-correct";
            else if (i === state.quizChosen) cls += " is-wrong";
          }
          return el("button", {
            type: "button",
            class: cls,
            disabled: state.quizAnswered,
            text: opt,
            onclick: () => {
              state.quizAnswered = true;
              state.quizChosen = i;
              if (i === q.correctIndex) state.quizScore++;
              renderQuizModal();
            },
          });
        })
      )
    );

    if (state.quizAnswered) {
      const linked = state.byId.get(`person:${q.slug}`) || state.byId.get(`event:${q.slug}`) || state.byId.get(`memorial:${q.slug}`);
      box.append(
        el("p", { style: "font-size:0.88rem;color:var(--text-soft);", text: q.explanation }),
        el("div", { class: "drawer-links" }, [
          el("button", {
            type: "button",
            class: "btn-primary",
            onclick: () => {
              state.quizPos++;
              state.quizAnswered = false;
              state.quizChosen = -1;
              renderQuizModal();
            },
          }, [state.quizPos + 1 < state.quizPool.length ? "Nächste Frage →" : "Ergebnis →"]),
          linked
            ? el("button", {
                type: "button",
                class: "btn-secondary",
                onclick: () => { modal.close(); jumpToExhibitIn3D(linked); },
              }, [`In 3D ansehen: ${linked.name || linked.title}`])
            : null,
        ])
      );
    }
  });
}

/* ---------- 18-Language Switcher ---------- */
function initLanguages() {
  const trigger = document.getElementById("btn-lang");
  const codeEl = document.getElementById("lang-code");
  const dd = document.getElementById("lang-dropdown");

  LANGUAGES.forEach((l) => {
    dd.appendChild(
      el("button", {
        type: "button",
        class: `lang-opt${l.code === "de" ? " is-active" : ""}`,
        "data-lang": l.code,
        text: `${l.short} · ${l.native}`,
        onclick: () => {
          dd.hidden = true;
          trigger.setAttribute("aria-expanded", "false");
          applyLang(l.code);
        },
      })
    );
  });

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = dd.hidden;
    dd.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => {
    if (!dd.hidden && !document.getElementById("lang-wrap").contains(e.target)) {
      dd.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    }
  });

  async function applyLang(code) {
    const meta = LANGUAGES.find((x) => x.code === code) || LANGUAGES[0];
    state.lang = meta.code;
    codeEl.textContent = meta.short;
    document.documentElement.lang = meta.code === "de" ? "de-AT" : meta.code;
    document.documentElement.dir = meta.dir;
    document.body.classList.toggle("is-rtl", meta.dir === "rtl");

    dd.querySelectorAll(".lang-opt").forEach((b) => b.classList.toggle("is-active", b.dataset.lang === meta.code));

    let dict = meta.code === "en" ? { ...EN_SPATIAL_UI } : null;
    if (meta.code !== "de") {
      if (state.i18nCache.has(meta.code)) {
        dict = { ...(dict || {}), ...state.i18nCache.get(meta.code) };
      } else {
        try {
          const r = await fetch(`assets/i18n/${meta.code}.json`);
          if (r.ok) {
            const loaded = await r.json();
            state.i18nCache.set(meta.code, loaded);
            dict = { ...(dict || {}), ...loaded };
          }
        } catch {}
      }
    }

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
      if (!n.parentElement || ["SCRIPT", "STYLE"].includes(n.parentElement.tagName)) continue;
      if (n.parentElement.closest("#lang-dropdown")) continue;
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
    document.getElementById("minimap-room-label").textContent = getSpaceLabel(state.space);
    syncLightingButton();
    state.engine?.notifyStopChange();
  }
}

boot().catch((err) => console.error("MuseumBHM 3D boot error:", err));
