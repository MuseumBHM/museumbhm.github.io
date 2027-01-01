/* ==========================================================================
   MuseumBHM 3D — Authentic Walkable Museum Controller
   4 Exhibition Halls · 2-Step Painting -> Info-Tafel -> Split Overlay
   Walkable 3D Audio-Guide Companion + Museum Soundscape · 18 Languages
   ========================================================================== */

import { WalkableMuseumEngine } from "./gallery-engine.js";
import { MuseumSoundscape } from "./museum-sound.js";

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
  "Suchen": "Search",
  "Audio-Guide": "Audio Guide",
  "Podcasts": "Podcasts",
  "Quiz": "Quiz",
  "Tageslicht": "Daylight",
  "Vernissage": "Evening",
  "Nacht": "Night",
  "Infotafel": "Info Plaque",
  "3D-Museum betreten": "Enter 3D Museum",
  "Mit Audio-Guide starten": "Start Guided Audio Tour",
  "1. Klick auf Bild": "1. Click Artwork",
  "Direkt davor treten": "Step Right Up",
  "2. Klick auf Infotafel": "2. Click Info Plaque",
  "Overlay mit Text & Quellen": "Overlay with Story & Sources",
  "Klick auf Boden": "Click Floor",
  "Frei durch den Saal gehen": "Walk Freely in the Hall",
  "Mit Guide zu jeder Person": "Guide Walks You to Each Person",
  "Grundriss": "Floorplan",
  "Geprüfte Quellen": "Verified Sources",
  "Die Geschichte": "The Story",
  "Meilensteine": "Milestones",
  "Verknüpfte Stationen": "Connected Exhibits",
};

const SPACE_LABELS_DE = {
  people: "SAAL I · HAUPTGALERIE",
  events: "SAAL II · ZEIT-GALERIE",
  memorials: "SAAL III · GEDENKHALLE (FSK 0)",
  jetztzeit: "SAAL IV · GEGENWART-PAVILLON",
};

const SPACE_LABELS_EN = {
  people: "HALL I · MAIN GALLERY",
  events: "HALL II · TIME GALLERY",
  memorials: "HALL III · MEMORIAL HALL (FSK 0)",
  jetztzeit: "HALL IV · TODAY PAVILION",
};

const LIGHTING_ORDER = [
  { id: "daylight", label: "Tageslicht", icon: "☀️" },
  { id: "vernissage", label: "Vernissage", icon: "🕯️" },
  { id: "obsidian", label: "Nacht", icon: "🌙" },
];

const state = {
  data: null,
  engine: null,
  sound: new MuseumSoundscape(),
  byId: new Map(),
  bySlug: new Map(),
  space: "people",
  lightIdx: 0,
  // Audio Guide Walkthrough State
  tourLang: "de",
  activeTourId: null,
  followGuide: true,
  lastGuideSlug: null,
  currentAudioItem: null,
  // Toast timer
  toastTimer: null,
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

function getSpaceLabel(spaceId) {
  return (state.lang === "en" ? SPACE_LABELS_EN : SPACE_LABELS_DE)[spaceId] || "GALERIE";
}

function getLightingLabel(preset) {
  if (state.lang === "en" && EN_SPATIAL_UI[preset.label]) return EN_SPATIAL_UI[preset.label];
  return preset.label;
}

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

function showVisitorToast(msg, durationMs = 4200) {
  const t = document.getElementById("visitor-toast");
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  if (state.toastTimer) clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    t.hidden = true;
  }, durationMs);
}

function syncLightingButton() {
  const activeMode = state.engine?.lightingMode || LIGHTING_ORDER[state.lightIdx].id;
  const preset = LIGHTING_ORDER.find((p) => p.id === activeMode) || LIGHTING_ORDER[0];
  const iconEl = document.getElementById("lighting-icon");
  const labelEl = document.getElementById("lighting-label");
  if (iconEl) iconEl.textContent = preset.icon;
  if (labelEl) labelEl.textContent = getLightingLabel(preset);
}

function spaceForItem(item) {
  if (!item) return "people";
  if (item.type === "person") return "people";
  if (item.type === "event") return "events";
  if (item.type === "memorial") return "memorials";
  return "jetztzeit";
}

/* ---------- Boot 3D MuseumBHM ---------- */
async function boot() {
  const res = await fetch("data/museum-data.json");
  const data = await res.json();
  state.data = data;

  const all = [...data.people, ...data.events, ...data.memorials, ...data.jetztzeit];
  for (const item of all) {
    state.byId.set(item.id, item);
    const slug = item.id.includes(":") ? item.id.split(":", 2)[1] : item.id;
    state.bySlug.set(slug, item);
  }

  const hoverPill = document.getElementById("hover-pill");

  state.engine = new WalkableMuseumEngine(
    document.getElementById("museum-webgl"),
    document.getElementById("minimap-canvas"),
    {
      onHoverExhibit: (ex, hitKind, mx, my) => {
        if (!ex) {
          hoverPill.hidden = true;
          return;
        }
        const name = ex.name || ex.title;
        if (hitKind === "plaque") {
          hoverPill.textContent =
            state.lang === "en" ? `ℹ Open Info Plaque: ${name}` : `ℹ Infotafel öffnen: ${name}`;
        } else {
          hoverPill.textContent =
            state.lang === "en" ? `Step in front of: ${name}` : `Vortreten zu: ${name}`;
        }
        hoverPill.style.left = `${mx}px`;
        hoverPill.style.top = `${my}px`;
        hoverPill.hidden = false;
      },
      onStepToExhibit: (ex) => {
        const name = ex.name || ex.title;
        const msg =
          state.lang === "en"
            ? `Standing before ${name} — click the Info Plaque on the right for the full story & sources.`
            : `Du stehst vor ${name} — klicke rechts auf die Infotafel für die vollständige Geschichte & Quellen.`;
        showVisitorToast(msg);
      },
      onOpenExhibit: (ex) => openExhibitOverlay(ex),
      onStopChange: (idx, total, ex) => {
        const stopWord = state.lang === "en" ? "STOP" : "STOPP";
        document.getElementById("sp-counter").textContent =
          `${stopWord} ${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")} · ${getSpaceLabel(state.space)}`;
        document.getElementById("sp-title").textContent = ex.name || ex.title;
      },
      onWalkStep: (dist, floorStyle) => {
        state.sound.onWalkDistance(dist, floorStyle);
      },
    }
  );

  loadSpace("people");
  initControls();
  initAudioDock();
  initLanguages();
}

function loadSpace(spaceId, keepOverlay = false) {
  state.space = spaceId;
  document.querySelectorAll(".space-tab").forEach((b) => {
    const act = b.dataset.space === spaceId;
    b.classList.toggle("is-active", act);
    b.setAttribute("aria-selected", String(act));
  });
  document.getElementById("minimap-room-label").textContent = getSpaceLabel(spaceId);
  if (!keepOverlay) closeExhibitOverlay();

  const items =
    spaceId === "people"
      ? state.data.people
      : spaceId === "events"
      ? state.data.events
      : spaceId === "memorials"
      ? state.data.memorials
      : state.data.jetztzeit;

  state.engine.buildExhibitionSpace(spaceId, items);
  syncLightingButton();
  document.getElementById("sp-play").textContent = "▶";
}

/* ---------- SPLIT-SCREEN MUSEUM EXHIBIT OVERLAY (Image Left · Curated Info Right) ---------- */
function openExhibitOverlay(item) {
  if (!item) return;
  const overlay = document.getElementById("exhibit-overlay");
  const mediaWrap = document.getElementById("ov-media-wrap");
  const kicker = document.getElementById("ov-kicker");
  const caption = document.getElementById("ov-caption");
  const body = document.getElementById("ov-body");

  const title = item.name || item.title;
  const imgSrc = item.portrait || item.photo || "";
  const dates = item.dates || item.period || item.country || "";
  kicker.textContent = `${(item.category || item.region || "EXPONAT").toUpperCase()}${dates ? ` · ${dates}` : ""}`;
  caption.textContent = item.subtitle || item.role || item.location || title;

  // Left Framed Artwork Panel
  mediaWrap.textContent = "";
  if (imgSrc) {
    mediaWrap.appendChild(el("img", { id: "ov-photo", class: "exhibit-photo", src: imgSrc, alt: title }));
  } else {
    const words = String(title).replace(/\b(Dr\.|Prof\.|Mag\.)\s*/gi, "").trim().split(/[\s-]+/);
    const init = words.length >= 2 ? (words[0][0] + words[words.length - 1][0]).toUpperCase() : title.slice(0, 2).toUpperCase();
    mediaWrap.appendChild(
      el("div", { class: "exhibit-mono-fallback" }, [
        el("div", { class: "exhibit-mono-circle", text: init }),
        el("strong", { text: title, style: "font-family:var(--font-serif);font-size:1.25rem;" }),
        el("span", { text: dates, style: "font-family:var(--font-mono);font-size:0.78rem;color:var(--gold);" }),
      ])
    );
  }

  // Right Curated Museum Info Panel
  body.textContent = "";
  body.appendChild(el("h2", { id: "ov-title", class: "drawer-title", text: title }));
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

  // Linked Exhibit Jump (walks visitor directly to that artwork in 3D!)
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
              onclick: () => {
                closeExhibitOverlay();
                jumpToExhibitIn3D(r, false);
              },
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
            el("a", {
              class: "drawer-chip",
              href: s.url,
              target: "_blank",
              rel: "noopener noreferrer",
              text: `${s.label} ↗`,
            })
          )
        ),
      ])
    );
  }

  overlay.hidden = false;
  body.scrollTop = 0;
}

function closeExhibitOverlay() {
  const ov = document.getElementById("exhibit-overlay");
  if (ov) ov.hidden = true;
}

function jumpToExhibitIn3D(item, openOverlay = false) {
  if (!item) return;
  const targetSpace = spaceForItem(item);
  if (state.space !== targetSpace) {
    loadSpace(targetSpace, openOverlay);
  }
  state.engine.glideToExhibitId(item.id, openOverlay);
  if (!openOverlay) {
    showVisitorToast(
      `Du stehst vor ${item.name || item.title} — klicke rechts auf die Infotafel für die volle Geschichte.`
    );
  }
}

/* ---------- Top & Bottom HUD Controls ---------- */
function initControls() {
  const curtain = document.getElementById("entry-curtain");
  document.getElementById("enter-free-btn")?.addEventListener("click", () => {
    curtain.classList.add("is-hidden");
  });
  document.getElementById("enter-audio-btn")?.addEventListener("click", () => {
    curtain.classList.add("is-hidden");
    openAudioModal();
  });

  document.getElementById("btn-home-reset")?.addEventListener("click", () => loadSpace(state.space));

  document.querySelectorAll(".space-tab").forEach((btn) => {
    btn.addEventListener("click", () => loadSpace(btn.dataset.space));
  });

  // Walk Pad (hold to walk/turn smoothly on mouse & touch)
  document.querySelectorAll(".walk-btn").forEach((btn) => {
    const dir = btn.dataset.move;
    const start = (e) => {
      e.preventDefault();
      state.engine.padMove = dir;
      state.engine.targetPos = null;
      state.engine.guidedPlaying = false;
    };
    const stop = () => {
      if (state.engine.padMove === dir) state.engine.padMove = null;
    };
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
    if (st) openExhibitOverlay(st.exhibit);
  });

  // Split-Screen Exhibit Overlay Controls
  const overlay = document.getElementById("exhibit-overlay");
  document.getElementById("ov-close")?.addEventListener("click", closeExhibitOverlay);
  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) closeExhibitOverlay();
  });
  document.getElementById("ov-prev")?.addEventListener("click", () => {
    state.engine.glideToStop(state.engine.currentStopIdx - 1, true);
  });
  document.getElementById("ov-next")?.addEventListener("click", () => {
    state.engine.glideToStop(state.engine.currentStopIdx + 1, true);
  });

  // Lighting Environment Switcher (Daylight / Vernissage / Obsidian Night)
  document.getElementById("btn-lighting")?.addEventListener("click", () => {
    state.lightIdx = (state.lightIdx + 1) % LIGHTING_ORDER.length;
    const preset = LIGHTING_ORDER[state.lightIdx];
    state.engine.setLighting(preset.id, true);
    syncLightingButton();
  });

  // Modals: Search, Audio Guide, Podcasts, Quiz, Help
  document.getElementById("btn-search")?.addEventListener("click", openSearchModal);
  document.getElementById("btn-audio-menu")?.addEventListener("click", openAudioModal);
  document.getElementById("btn-podcasts")?.addEventListener("click", openPodcastsModal);
  document.getElementById("btn-quiz")?.addEventListener("click", openQuizModal);
  document.getElementById("btn-help")?.addEventListener("click", () => curtain.classList.remove("is-hidden"));

  const modal = document.getElementById("modal-panel");
  document.getElementById("modal-close")?.addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      openSearchModal();
    }
    if (e.key === "Escape") {
      closeExhibitOverlay();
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

/* ---------- Modal 1: Search & Walk-To Exhibit in 3D ---------- */
function openSearchModal() {
  openModal("Exponat suchen & im Museum hingehen", (box, modal) => {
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
        ? pool.filter((x) => {
            const hay = `${x.name || x.title} ${x.subtitle || x.role || ""} ${x.dates || x.period || ""} ${x.location || x.region || ""}`.toLowerCase();
            return toks.every((t) => hay.includes(t));
          })
        : pool
      ).slice(0, 14);

      hits.forEach((item) => {
        list.appendChild(
          el(
            "button",
            {
              type: "button",
              class: "modal-row",
              onclick: () => {
                modal.close();
                jumpToExhibitIn3D(item, false);
              },
            },
            [
              el("div", {}, [
                el("strong", { text: item.name || item.title }),
                el("small", { text: item.subtitle || item.role || item.location || "" }),
              ]),
              el("span", { class: "drawer-chip", text: "Hingehen →" }),
            ]
          )
        );
      });
    };

    inp.addEventListener("input", () => render(inp.value));
    box.append(inp, list);
    render("");
    setTimeout(() => inp.focus(), 40);
  });
}

/* ---------- Modal 2: Expanded Walkable Museum Audio Guide (7 DE/EN Tours) ---------- */
function openAudioModal() {
  openModal("Museums-Audio-Guide · Geführter Rundgang", (box, modal) => {
    box.appendChild(
      el("p", {
        style: "margin:0;font-size:0.86rem;color:var(--text-soft);line-height:1.55;",
        text: "Wähle eine Audio-Führung: Dein persönlicher 3D-Guide geht mit dir durch die Ausstellungssäle direkt vor jedes besprochene Bild und wechselt bei Bedarf automatisch den Saal.",
      })
    );

    const langRow = el("div", { class: "drawer-links" }, [
      el("button", {
        type: "button",
        class: "drawer-chip",
        style: state.tourLang === "de" ? "border-color:var(--gold);color:var(--gold);" : "",
        text: "Deutsch (7 Führungen)",
        onclick: () => {
          state.tourLang = "de";
          openAudioModal();
        },
      }),
      el("button", {
        type: "button",
        class: "drawer-chip",
        style: state.tourLang === "en" ? "border-color:var(--gold);color:var(--gold);" : "",
        text: "English (7 Tours)",
        onclick: () => {
          state.tourLang = "en";
          openAudioModal();
        },
      }),
      el("button", {
        type: "button",
        class: "drawer-chip",
        style: state.sound.enabled ? "border-color:var(--cyan);color:var(--cyan);" : "",
        text: state.sound.enabled ? "🏛️ Museums-Raumklang: AN" : "🏛️ Museums-Raumklang: AUS",
        onclick: () => {
          state.sound.toggle();
          syncAmbienceButton();
          openAudioModal();
        },
      }),
    ]);

    const list = el("div", { class: "modal-list" });
    state.data.tours.forEach((t, i) => {
      const dur = state.tourLang === "en" ? t.durationEn : t.durationDe;
      const segs = (state.tourLang === "en" ? t.segmentsEn : t.segmentsDe) || [];
      const stopLabels = segs
        .filter((s) => s.stationSlug)
        .slice(0, 4)
        .map((s) => s.label)
        .join(" → ");
      const stopCount = segs.filter((s) => s.stationSlug).length;

      list.appendChild(
        el(
          "button",
          {
            type: "button",
            class: "modal-row",
            onclick: () => {
              startAudioTour(t.id, state.tourLang);
              modal.close();
            },
          },
          [
            el("div", {}, [
              el("strong", { text: `Führung 0${i + 1}: ${t.title}` }),
              el("small", {
                text: `${stopCount} Stationen im Museum · ${fmtTime(dur)} — ${stopLabels}${stopCount > 4 ? " …" : ""}`,
              }),
            ]),
            el("span", { class: "drawer-chip", text: "🎧 Mit Guide starten" }),
          ]
        )
      );
    });
    box.append(langRow, list);
  });
}

function getTourSegments(tour, lang) {
  if (!tour) return [];
  return (lang === "en" ? tour.segmentsEn : tour.segmentsDe) || tour.segmentsDe || [];
}

function syncAmbienceButton() {
  const btn = document.getElementById("ap-ambience-btn");
  if (!btn) return;
  btn.classList.toggle("is-on", state.sound.enabled);
  btn.textContent = state.sound.enabled ? "🏛️ Raumklang: AN" : "🏛️ Raumklang: AUS";
}

function syncFollowButton() {
  const btn = document.getElementById("ap-follow-btn");
  if (!btn) return;
  btn.classList.toggle("is-on", state.followGuide);
  btn.textContent = state.followGuide ? "🚶 Mitgehen: AN" : "🚶 Mitgehen: AUS";
}

function renderAudioTourStations(tour, activeSlug = null) {
  const bar = document.getElementById("ap-stations");
  if (!bar) return;
  bar.textContent = "";
  const segs = getTourSegments(tour, state.tourLang).filter((s) => s.stationSlug);
  const audio = document.getElementById("spatial-audio");

  segs.forEach((seg, idx) => {
    const isAct = seg.stationSlug === activeSlug;
    bar.appendChild(
      el("button", {
        type: "button",
        class: `ap-stop-chip${isAct ? " is-active" : ""}`,
        text: `${idx + 1}. ${seg.label}`,
        onclick: () => {
          if (audio) {
            audio.currentTime = Math.max(0, (seg.start || 0) + 0.05);
            if (audio.paused) audio.play().catch(() => {});
          }
          walkGuideToSlug(seg.stationSlug, seg.label, idx + 1, segs.length, true);
        },
      })
    );
  });
}

function walkGuideToSlug(slug, label, stepNum, totalSteps, forceWalk = false) {
  if (!slug) return;
  const item = state.bySlug.get(slug);
  if (!item) return;

  state.currentAudioItem = item;
  state.lastGuideSlug = slug;

  const tour = state.data.tours.find((t) => t.id === state.activeTourId);
  if (tour) renderAudioTourStations(tour, slug);

  const shouldWalk = forceWalk || state.followGuide;
  if (shouldWalk) {
    const targetSpace = spaceForItem(item);
    if (state.space !== targetSpace) {
      loadSpace(targetSpace, false);
    }
    state.engine.setGuideTargetByExhibitId(item.id, true);
    state.sound.playStationChime();
    showVisitorToast(
      `🎧 Guide führt dich zu Station ${stepNum}/${totalSteps}: ${item.name || item.title} (${getSpaceLabel(targetSpace)})`,
      4200
    );
  }
}

function startAudioTour(tourId, lang = "de") {
  const tour = state.data.tours.find((t) => t.id === tourId);
  if (!tour) return;
  const src = lang === "en" ? tour.audioEn : tour.audioDe;
  if (!src) return;

  state.activeTourId = tourId;
  state.tourLang = lang;
  state.lastGuideSlug = null;
  state.currentAudioItem = null;

  const pill = document.getElementById("audio-pill");
  const audio = document.getElementById("spatial-audio");
  const dur = lang === "en" ? tour.durationEn : tour.durationDe;

  document.getElementById("ap-title").textContent = `${tour.title} (${lang.toUpperCase()})`;
  document.getElementById("ap-time").textContent = `0:00 / ${fmtTime(dur)}`;
  document.getElementById("ap-chapter").textContent = "Intro · Dein Guide begrüßt dich im Museum …";
  pill.hidden = false;
  syncFollowButton();
  syncAmbienceButton();
  renderAudioTourStations(tour, null);

  // Pre-position guide at the very first station of this tour so the visitor sees the tour starting immediately!
  const firstStop = getTourSegments(tour, lang).find((s) => s.stationSlug);
  if (firstStop) {
    walkGuideToSlug(
      firstStop.stationSlug,
      firstStop.label,
      1,
      getTourSegments(tour, lang).filter((s) => s.stationSlug).length,
      state.followGuide
    );
  }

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
    state.lastGuideSlug = null;
    state.currentAudioItem = null;
    state.engine.clearGuideCompanion();
  });

  document.getElementById("ap-follow-btn")?.addEventListener("click", () => {
    state.followGuide = !state.followGuide;
    syncFollowButton();
    if (state.followGuide && state.currentAudioItem) {
      walkGuideToSlug(
        state.lastGuideSlug,
        state.currentAudioItem.name || state.currentAudioItem.title,
        1,
        1,
        true
      );
    }
  });

  document.getElementById("ap-ambience-btn")?.addEventListener("click", () => {
    state.sound.toggle();
    syncAmbienceButton();
  });

  document.getElementById("ap-open-plaque")?.addEventListener("click", () => {
    if (state.currentAudioItem) {
      openExhibitOverlay(state.currentAudioItem);
    } else {
      const st = state.engine.stops[state.engine.currentStopIdx];
      if (st) openExhibitOverlay(st.exhibit);
    }
  });

  audio.addEventListener("play", () => {
    playBtn.textContent = "⏸";
  });
  audio.addEventListener("pause", () => {
    playBtn.textContent = "▶";
  });

  audio.addEventListener("timeupdate", () => {
    const cur = audio.currentTime || 0;
    const tour = state.data.tours.find((t) => t.id === state.activeTourId);
    if (!tour) return;
    const knownDur = state.tourLang === "en" ? tour.durationEn : tour.durationDe;
    const dur = (audio.duration && Number.isFinite(audio.duration) ? audio.duration : knownDur) || 0;
    timeEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    if (dur > 0) seek.value = String((cur / dur) * 100);

    const segs = getTourSegments(tour, state.tourLang);
    if (segs.length) {
      const seg = segs.find((s) => cur >= s.start && cur <= s.end) || segs[0];
      if (seg) {
        const stationSegs = segs.filter((s) => s.stationSlug);
        const stepIdx = seg.stationSlug
          ? stationSegs.findIndex((s) => s.stationSlug === seg.stationSlug) + 1
          : 0;
        chapEl.textContent = seg.stationSlug
          ? `Station ${stepIdx}/${stationSegs.length}: ${seg.label} (${seg.year || ""})`
          : `${seg.label || "Intro"} · ${tour.subtitle}`;

        // Walk the visitor with the 3D Guide whenever the narrator moves to a new exhibit!
        if (seg.stationSlug && seg.stationSlug !== state.lastGuideSlug) {
          walkGuideToSlug(seg.stationSlug, seg.label, stepIdx, stationSegs.length, false);
        }
      }
    }
  });

  seek?.addEventListener("input", () => {
    const tour = state.data.tours.find((t) => t.id === state.activeTourId);
    const knownDur = state.tourLang === "en" ? tour?.durationEn : tour?.durationDe;
    const dur = (audio.duration && Number.isFinite(audio.duration) ? audio.duration : knownDur) || 0;
    if (dur > 0) audio.currentTime = (Number(seek.value) / 100) * dur;
  });
}

/* ---------- Modal 3: 24 Podcasts & DACH Collectives ---------- */
function openPodcastsModal() {
  openModal("Hörlounge · 17 Podcasts & 7 DACH-Kollektive", (box) => {
    const list = el("div", { class: "modal-list" });
    state.data.podcasts.forEach((p) => {
      list.appendChild(
        el(
          "a",
          {
            class: "modal-row",
            href: p.url || "#",
            target: "_blank",
            rel: "noopener noreferrer",
            style: "text-decoration:none;color:inherit;",
          },
          [
            el("div", {}, [
              el("strong", { text: `${p.kind === "collective" ? "🤝" : "🎙️"} ${p.title}` }),
              el("small", { text: `${p.region}${p.hosts ? ` · ${p.hosts}` : ""} — ${p.focus}` }),
            ]),
            el("span", { class: "drawer-chip", text: "Öffnen ↗" }),
          ]
        )
      );
    });
    box.appendChild(list);
  });
}

/* ---------- Modal 4: 100-Question Museum Quiz ---------- */
function startQuizRound() {
  const pool = [...state.data.quiz];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  state.quizPool = pool.slice(0, 10);
  state.quizPos = 0;
  state.quizScore = 0;
  state.quizAnswered = false;
  state.quizChosen = -1;
}

function openQuizModal() {
  if (!state.quizPool.length) startQuizRound();
  openModal("Museums-Quiz · 100 Fragen aus der Peri-Datenbank", (box, modal) => {
    if (state.quizPos >= state.quizPool.length) {
      box.append(
        el("h3", { text: `Runde abgeschlossen: ${state.quizScore} / ${state.quizPool.length} richtig!` }),
        el("p", {
          style: "color:var(--text-soft);",
          text: "Alle 100 Fragen stammen direkt aus den Exponaten dieser 3D-Ausstellung.",
        }),
        el(
          "button",
          {
            type: "button",
            class: "btn-primary",
            onclick: () => {
              startQuizRound();
              openQuizModal();
            },
          },
          ["Neue 10 Fragen starten →"]
        )
      );
      return;
    }

    const q = state.quizPool[state.quizPos];
    box.append(
      el(
        "div",
        {
          style:
            "display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.76rem;color:var(--gold);",
        },
        [
          el("span", { text: `FRAGE ${state.quizPos + 1} / ${state.quizPool.length}` }),
          el("span", { text: `PUNKTE: ${state.quizScore}` }),
        ]
      ),
      el("h3", { style: "margin:0;font-family:var(--font-serif);font-size:1.25rem;", text: q.question })
    );

    const opts = el("div", { class: "modal-list" });
    (q.options || []).forEach((opt, idx) => {
      let cls = "quiz-opt-btn";
      if (state.quizAnswered) {
        if (idx === q.answer) cls += " is-correct";
        else if (idx === state.quizChosen) cls += " is-wrong";
      }
      opts.appendChild(
        el("button", {
          type: "button",
          class: cls,
          disabled: state.quizAnswered,
          text: `${String.fromCharCode(65 + idx)}) ${opt}`,
          onclick: () => {
            if (state.quizAnswered) return;
            state.quizAnswered = true;
            state.quizChosen = idx;
            if (idx === q.answer) state.quizScore++;
            openQuizModal();
          },
        })
      );
    });
    box.appendChild(opts);

    if (state.quizAnswered) {
      const linked = q.relatedId ? state.byId.get(q.relatedId) : null;
      box.append(
        el("p", {
          style:
            "margin:0;padding:12px 14px;border-radius:12px;background:rgba(226,180,99,0.1);border:1px solid var(--hud-border-gold);font-size:0.86rem;color:var(--text-soft);",
          text: q.explanation || "",
        }),
        el("div", { class: "drawer-links" }, [
          el(
            "button",
            {
              type: "button",
              class: "btn-primary",
              onclick: () => {
                state.quizPos++;
                state.quizAnswered = false;
                state.quizChosen = -1;
                openQuizModal();
              },
            },
            [state.quizPos + 1 < state.quizPool.length ? "Nächste Frage →" : "Ergebnis anzeigen →"]
          ),
          linked
            ? el(
                "button",
                {
                  type: "button",
                  class: "btn-secondary",
                  onclick: () => {
                    modal.close();
                    jumpToExhibitIn3D(linked, false);
                  },
                },
                [`Im Museum ansehen: ${linked.name || linked.title}`]
              )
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
