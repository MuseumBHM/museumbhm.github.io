/* ==========================================================================
   MuseumBHM 3D — Unified 4-Hall Museum + 3D Peri Mascot Guide Controller
   ========================================================================== */

import { WalkableMuseumEngine } from "./gallery-engine.js?v=peri-panda-v3";
import { VITRINE_EXHIBITS } from "./museum-vitrines.js?v=peri-panda-v3";
import { MuseumSoundscape } from "./museum-sound.js?v=peri-panda-v3";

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
  "Frei durch alle 4 Säle gehen": "Walk Freely Through All 4 Halls",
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

const TOUR_ICONS = ["🚦", "🚌", "🎻", "🧭", "🎙️", "🎸", "🚀"];

const LIGHTING_ORDER = [
  { id: "daylight", label: "Tageslicht", icon: "☀️" },
  { id: "vernissage", label: "Vernissage", icon: "🕯️" },
  { id: "obsidian", label: "Nacht", icon: "🌙" },
];

const state = {
  data: null,
  periTours: [],
  engine: null,
  sound: new MuseumSoundscape(),
  byId: new Map(),
  space: "people",
  lightIdx: 0,
  // Peri Audio Guide State
  activeTourId: null,
  followGuide: true,
  lastTargetId: null,
  currentAudioItem: null,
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
  return (state.lang === "en" ? SPACE_LABELS_EN : SPACE_LABELS_DE)[spaceId] || "MUSEUM";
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
  state.toastTimer = setTimeout(() => { t.hidden = true; }, durationMs);
}

function syncLightingButton() {
  const activeMode = state.engine?.lightingMode || LIGHTING_ORDER[state.lightIdx].id;
  const preset = LIGHTING_ORDER.find((p) => p.id === activeMode) || LIGHTING_ORDER[0];
  const iconEl = document.getElementById("lighting-icon");
  const labelEl = document.getElementById("lighting-label");
  if (iconEl) iconEl.textContent = preset.icon;
  if (labelEl) labelEl.textContent = getLightingLabel(preset);
}

function syncActiveHallUI(hallId) {
  state.space = hallId;
  document.querySelectorAll(".space-tab").forEach((b) => {
    const act = b.dataset.space === hallId;
    b.classList.toggle("is-active", act);
    b.setAttribute("aria-selected", String(act));
  });
  const ml = document.getElementById("minimap-room-label");
  if (ml) ml.textContent = getSpaceLabel(hallId);
}

/* ---------- Boot Unified 4-Hall 3D Museum ---------- */
async function boot() {
  const [resData, resTours] = await Promise.all([
    fetch("data/museum-data.json"),
    fetch("data/peri-tours.json"),
  ]);
  const data = await resData.json();
  const periTours = resTours.ok ? await resTours.json() : [];
  state.data = data;
  state.periTours = periTours;

  const all = [...data.people, ...data.events, ...data.memorials, ...data.jetztzeit, ...VITRINE_EXHIBITS];
  for (const item of all) {
    state.byId.set(item.id, item);
  }

  const hoverPill = document.getElementById("hover-pill");

  state.engine = new WalkableMuseumEngine(
    document.getElementById("museum-webgl"),
    document.getElementById("minimap-canvas"),
    {
      onHoverExhibit: (ex, hitKind, mx, my) => {
        if (!ex) { hoverPill.hidden = true; return; }
        const name = ex.name || ex.title;
        if (hitKind === "plaque") {
          hoverPill.textContent = state.lang === "en" ? `ℹ Open Info Plaque: ${name}` : `ℹ Infotafel öffnen: ${name}`;
        } else {
          hoverPill.textContent = state.lang === "en" ? `Step in front of: ${name}` : `Vortreten zu: ${name}`;
        }
        hoverPill.style.left = `${mx}px`;
        hoverPill.style.top = `${my}px`;
        hoverPill.hidden = false;
      },
      onStepToExhibit: (ex) => {
        const name = ex.name || ex.title;
        const msg = state.lang === "en"
          ? `Standing before ${name} — click the Info Plaque for the full story & sources.`
          : `Du stehst vor ${name} — klicke auf die Infotafel für die vollständige Geschichte & Quellen.`;
        showVisitorToast(msg);
      },
      onOpenExhibit: (ex) => openExhibitOverlay(ex),
      onHallChange: (hallId) => {
        syncActiveHallUI(hallId);
        showVisitorToast(`Du betrittst ${getSpaceLabel(hallId)}`, 2800);
      },
      onStopChange: (idx, total, ex) => {
        const stopWord = state.lang === "en" ? "STOP" : "STOPP";
        document.getElementById("sp-counter").textContent =
          `${stopWord} ${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")} · ${getSpaceLabel(state.space)}`;
        document.getElementById("sp-title").textContent = ex.name || ex.title;
      },
      onWalkStep: (dist, floorStyle) => state.sound.onWalkDistance(dist, floorStyle),
    }
  );

  // Build ALL 4 connected halls + 7 live 3D Glass Vitrines in one unified walkable museum!
  state.engine.buildUnifiedMuseum(data);
  syncActiveHallUI("people");
  syncLightingButton();

  renderEntryTourGrid();
  initControls();
  initAudioDock();
  initLanguages();
}

/* ---------- Start Screen: Direct Peri Guided Tour Picker ---------- */
function renderEntryTourGrid() {
  const grid = document.getElementById("entry-tour-grid");
  const curtain = document.getElementById("entry-curtain");
  if (!grid) return;
  grid.textContent = "";

  state.periTours.forEach((tour, idx) => {
    const icon = TOUR_ICONS[idx] || "🎧";
    grid.appendChild(
      el("button", {
        type: "button",
        class: "entry-tour-btn",
        onclick: () => {
          curtain.classList.add("is-hidden");
          startPeriTour(tour.id);
        },
      }, [
        el("strong", { text: `${icon} Tour ${tour.num}: ${tour.title}` }),
        el("small", { text: `${tour.subtitle} · ${fmtTime(tour.duration)}` }),
      ])
    );
  });
}

/* ---------- SPLIT-SCREEN MUSEUM EXHIBIT OVERLAY ---------- */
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

  mediaWrap.textContent = "";
  if (imgSrc) {
    mediaWrap.appendChild(el("img", { id: "ov-photo", class: "exhibit-photo", src: imgSrc, alt: title }));
  } else {
    const badgeTxt = item.type === "vitrine" ? "3D" : String(title).slice(0, 2).toUpperCase();
    mediaWrap.appendChild(
      el("div", { class: "exhibit-mono-fallback" }, [
        el("div", { class: "exhibit-mono-circle", text: badgeTxt }),
        el("strong", { text: title, style: "font-family:var(--font-serif);font-size:1.2rem;" }),
        el("span", { text: dates, style: "font-family:var(--font-mono);font-size:0.78rem;color:var(--gold);" }),
      ])
    );
  }

  body.textContent = "";
  body.appendChild(el("h2", { id: "ov-title", class: "drawer-title", text: title }));
  if (item.subtitle || item.role) body.appendChild(el("p", { class: "drawer-sub", text: item.subtitle || item.role }));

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
    body.appendChild(el("section", { class: "drawer-sec" }, [el("h4", { text: heading }), el("p", { text })]));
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
        el("div", { class: "drawer-tl" }, item.timeline.map((t) =>
          el("div", {}, [t.year ? el("strong", { text: t.year }) : null, el("span", { text: t.text })])
        )),
      ])
    );
  }

  if (item.works?.length || item.facts?.length) {
    const arr = item.facts?.length ? item.facts : item.works;
    body.appendChild(
      el("section", { class: "drawer-sec" }, [
        el("h4", { text: item.type === "jetztzeit" ? "Werke & Meilensteine" : "Wichtige Fakten" }),
        el("div", { class: "drawer-tl" }, arr.map((f) => el("div", { text: `• ${f}` }))),
      ])
    );
  }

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
        el("div", { class: "drawer-links" }, relObjs.map((r) =>
          el("button", {
            type: "button",
            class: "drawer-chip",
            text: `${r.name || r.title} →`,
            onclick: () => { closeExhibitOverlay(); jumpToExhibitIn3D(r, false); },
          })
        )),
      ])
    );
  }

  if (item.sources?.length) {
    body.appendChild(
      el("section", { class: "drawer-sec" }, [
        el("h4", { text: "Geprüfte Quellen" }),
        el("div", { class: "drawer-links" }, item.sources.map((s) =>
          el("a", { class: "drawer-chip", href: s.url, target: "_blank", rel: "noopener noreferrer", text: `${s.label} ↗` })
        )),
      ])
    );
  }

  overlay.hidden = false;
  body.scrollTop = 0;
  const card = overlay.querySelector(".exhibit-card");
  if (card) card.scrollTop = 0;
}

function closeExhibitOverlay() {
  const ov = document.getElementById("exhibit-overlay");
  if (ov) ov.hidden = true;
}

function jumpToExhibitIn3D(item, openOverlay = false) {
  if (!item) return;
  state.engine.glideToExhibitId(item.id, openOverlay);
  if (!openOverlay) {
    showVisitorToast(`Du stehst vor ${item.name || item.title} — klicke auf die Infotafel für die volle Geschichte.`);
  }
}

/* ---------- HUD Controls ---------- */
function initControls() {
  const curtain = document.getElementById("entry-curtain");
  document.getElementById("enter-free-btn")?.addEventListener("click", () => {
    curtain.classList.add("is-hidden");
  });

  document.getElementById("btn-home-reset")?.addEventListener("click", () => {
    state.engine.walkToHall("people");
  });

  // Smoothly walk straight into any of the 4 connected halls!
  document.querySelectorAll(".space-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      syncActiveHallUI(btn.dataset.space);
      state.engine.walkToHall(btn.dataset.space);
    });
  });

  document.querySelectorAll(".walk-btn").forEach((btn) => {
    const dir = btn.dataset.move;
    const start = (e) => { e.preventDefault(); state.engine.padMove = dir; state.engine.targetPos = null; state.engine.guidedPlaying = false; };
    const stop = () => { if (state.engine.padMove === dir) state.engine.padMove = null; };
    btn.addEventListener("pointerdown", start);
    btn.addEventListener("pointerup", stop);
    btn.addEventListener("pointerleave", stop);
    btn.addEventListener("pointercancel", stop);
  });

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

  const overlay = document.getElementById("exhibit-overlay");
  document.getElementById("ov-close")?.addEventListener("click", closeExhibitOverlay);
  overlay?.addEventListener("click", (e) => { if (e.target === overlay) closeExhibitOverlay(); });
  document.getElementById("ov-prev")?.addEventListener("click", () => state.engine.glideToStop(state.engine.currentStopIdx - 1, true));
  document.getElementById("ov-next")?.addEventListener("click", () => state.engine.glideToStop(state.engine.currentStopIdx + 1, true));

  document.getElementById("btn-lighting")?.addEventListener("click", () => {
    state.lightIdx = (state.lightIdx + 1) % LIGHTING_ORDER.length;
    const preset = LIGHTING_ORDER[state.lightIdx];
    state.engine.setLighting(preset.id, true);
    syncLightingButton();
  });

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
    if (e.key === "Escape") closeExhibitOverlay();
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

/* ---------- Modal 1: Search & Walk-To Exhibit or 3D Vitrine ---------- */
function openSearchModal() {
  openModal("Exponat oder 3D-Vitrine suchen", (box, modal) => {
    const inp = el("input", {
      type: "search",
      class: "modal-search-input",
      placeholder: "Suche nach Bus 2857, Rosa Parks, Space Shuttle, Wien, Ampel …",
    });
    const list = el("div", { class: "modal-list" });
    const pool = [...VITRINE_EXHIBITS, ...state.data.people, ...state.data.events, ...state.data.memorials, ...state.data.jetztzeit];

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
          el("button", {
            type: "button",
            class: "modal-row",
            onclick: () => { modal.close(); jumpToExhibitIn3D(item, false); },
          }, [
            el("div", {}, [
              el("strong", { text: item.name || item.title }),
              el("small", { text: item.subtitle || item.role || item.location || "" }),
            ]),
            el("span", { class: "drawer-chip", text: "Hingehen →" }),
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

/* ---------- Modal 2: 7 New Peri-Guided Audio Tours with 3D Vitrines ---------- */
function openAudioModal() {
  openModal("Geführte 3D-Touren mit Guide Peri", (box, modal) => {
    box.appendChild(
      el("p", {
        style: "margin:0;font-size:0.86rem;color:var(--text-soft);line-height:1.55;",
        text: "Unser 3D-Maskottchen Peri geht persönlich mit dir durch alle verbundenen Säle, erklärt dir die Bilder und zeigt dir live die passende 3D-Glasvitrine jeder Tour!",
      })
    );

    const optRow = el("div", { class: "drawer-links" }, [
      el("button", {
        type: "button",
        class: "drawer-chip",
        style: state.sound.enabled ? "border-color:var(--cyan);color:var(--cyan);" : "",
        text: state.sound.enabled ? "🏛️ Museums-Raumklang: AN" : "🏛️ Museums-Raumklang: AUS",
        onclick: () => { state.sound.toggle(); syncAmbienceButton(); openAudioModal(); },
      }),
    ]);

    const list = el("div", { class: "modal-list" });
    state.periTours.forEach((t, i) => {
      const icon = TOUR_ICONS[i] || "🎧";
      const stopNames = t.segments.map((s) => s.label).join(" → ");
      list.appendChild(
        el("button", {
          type: "button",
          class: "modal-row",
          onclick: () => { startPeriTour(t.id); modal.close(); },
        }, [
          el("div", {}, [
            el("strong", { text: `${icon} Tour ${t.num}: ${t.title}` }),
            el("small", { text: `${t.segments.length} Stationen · ${fmtTime(t.duration)} — ${stopNames}` }),
          ]),
          el("span", { class: "drawer-chip", text: "Mit Peri starten" }),
        ])
      );
    });
    box.append(optRow, list);
  });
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
  btn.textContent = state.followGuide ? "🚶 Mit Peri gehen: AN" : "🚶 Mit Peri gehen: AUS";
}

function renderPeriTourStations(tour, activeTargetId = null) {
  const bar = document.getElementById("ap-stations");
  if (!bar) return;
  const audio = document.getElementById("spatial-audio");

  // Reuse existing buttons when showing the same tour so clicks never hit detached DOM nodes
  if (bar.dataset.tourId === tour.id && bar.children.length === tour.segments.length) {
    Array.from(bar.children).forEach((btn, idx) => {
      const seg = tour.segments[idx];
      btn.classList.toggle("is-active", seg.targetId === activeTargetId);
    });
    return;
  }

  bar.dataset.tourId = tour.id;
  bar.textContent = "";

  tour.segments.forEach((seg, idx) => {
    const isAct = seg.targetId === activeTargetId;
    bar.appendChild(
      el("button", {
        type: "button",
        class: `ap-stop-chip${isAct ? " is-active" : ""}`,
        text: `${idx + 1}. ${seg.label}`,
        onclick: () => {
          state.manualJumpTarget = seg.targetId;
          state.manualJumpExpectedStart = seg.start || 0;
          if (audio) {
            const targetTime = Math.max(0, (seg.start || 0) + 0.05);
            try {
              if (audio.seekable && audio.seekable.length > 0 && audio.seekable.end(0) >= targetTime) {
                audio.currentTime = targetTime;
              }
            } catch {
              /* ignore if media not seekable yet */
            }
            if (audio.paused) audio.play().catch(() => {});
          }
          walkPeriToTarget(seg.targetId, seg.label, idx + 1, tour.segments.length, true);
        },
      })
    );
  });
}

function walkPeriToTarget(targetId, label, stepNum, totalSteps, forceWalk = false) {
  if (!targetId) return;
  const item = state.byId.get(targetId);
  if (!item) return;

  state.currentAudioItem = item;
  state.lastTargetId = targetId;

  const chEl = document.getElementById("ap-chapter");
  if (chEl) chEl.textContent = `Station ${stepNum}/${totalSteps}: ${label}`;

  const tour = state.periTours.find((t) => t.id === state.activeTourId);
  if (tour) renderPeriTourStations(tour, targetId);

  const shouldWalk = forceWalk || state.followGuide;
  state.engine.setPeriTargetByExhibitId(targetId, shouldWalk);
  state.sound.playStationChime();
  showVisitorToast(`🎧 Peri führt dich zu Station ${stepNum}/${totalSteps}: ${label}`, 4000);
}

function startPeriTour(tourId) {
  const tour = state.periTours.find((t) => t.id === tourId);
  if (!tour) return;

  state.activeTourId = tourId;
  state.lastTargetId = null;
  state.currentAudioItem = null;
  state.manualJumpTarget = null;
  state.manualJumpExpectedStart = 0;

  const pill = document.getElementById("audio-pill");
  const audio = document.getElementById("spatial-audio");

  document.getElementById("ap-title").textContent = `Peri · Tour ${tour.num}: ${tour.title}`;
  document.getElementById("ap-time").textContent = `0:00 / ${fmtTime(tour.duration)}`;
  document.getElementById("ap-chapter").textContent = `Peri führt dich zu: ${tour.segments[0]?.label || ""}`;
  pill.hidden = false;
  syncFollowButton();
  syncAmbienceButton();

  // Immediately walk Peri & camera to Station 1!
  const first = tour.segments[0];
  if (first) {
    walkPeriToTarget(first.targetId, first.label, 1, tour.segments.length, state.followGuide);
  }

  if (audio.getAttribute("src") !== tour.audio) {
    audio.setAttribute("src", tour.audio);
    audio.load();
  }
  audio.currentTime = 0;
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
    state.lastTargetId = null;
    state.currentAudioItem = null;
    state.manualJumpTarget = null;
    state.engine.setPeriSpeaking(false);
    state.engine.clearGuideCompanion();
  });

  document.getElementById("ap-follow-btn")?.addEventListener("click", () => {
    state.followGuide = !state.followGuide;
    syncFollowButton();
    if (state.followGuide && state.lastTargetId) {
      state.engine.setPeriTargetByExhibitId(state.lastTargetId, true);
    }
  });

  document.getElementById("ap-ambience-btn")?.addEventListener("click", () => {
    state.sound.toggle();
    syncAmbienceButton();
  });

  document.getElementById("ap-open-plaque")?.addEventListener("click", () => {
    if (state.currentAudioItem) openExhibitOverlay(state.currentAudioItem);
    else {
      const st = state.engine.stops[state.engine.currentStopIdx];
      if (st) openExhibitOverlay(st.exhibit);
    }
  });

  audio.addEventListener("play", () => {
    playBtn.textContent = "⏸";
    state.engine.setPeriSpeaking(true);
  });
  audio.addEventListener("pause", () => {
    playBtn.textContent = "▶";
    state.engine.setPeriSpeaking(false);
  });
  audio.addEventListener("ended", () => {
    playBtn.textContent = "▶";
    state.engine.setPeriSpeaking(false);
  });

  audio.addEventListener("timeupdate", () => {
    const cur = audio.currentTime || 0;
    const tour = state.periTours.find((t) => t.id === state.activeTourId);
    if (!tour) return;
    const dur = (audio.duration && Number.isFinite(audio.duration) ? audio.duration : tour.duration) || 0;
    timeEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    if (dur > 0) seek.value = String((cur / dur) * 100);

    // If user manually clicked a later station, don't let unseeked audio at 0:00 snap Peri back!
    if (state.manualJumpTarget) {
      if (cur >= (state.manualJumpExpectedStart || 0) - 0.5) {
        state.manualJumpTarget = null;
      } else {
        return;
      }
    }

    const seg = tour.segments.find((s) => cur >= s.start && cur <= s.end) || tour.segments[0];
    if (seg) {
      const idx = tour.segments.indexOf(seg) + 1;
      chapEl.textContent = `Station ${idx}/${tour.segments.length}: ${seg.label}`;
      if (seg.targetId !== state.lastTargetId) {
        walkPeriToTarget(seg.targetId, seg.label, idx, tour.segments.length, false);
      }
    }
  });

  seek?.addEventListener("input", () => {
    const tour = state.periTours.find((t) => t.id === state.activeTourId);
    const dur = (audio.duration && Number.isFinite(audio.duration) ? audio.duration : tour?.duration) || 0;
    if (dur > 0) audio.currentTime = (Number(seek.value) / 100) * dur;
  });
}

/* ---------- Modal 3: Podcasts & Collectives ---------- */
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
        el("button", {
          type: "button",
          class: "btn-primary",
          onclick: () => { startQuizRound(); openQuizModal(); },
        }, ["Neue 10 Fragen starten →"])
      );
      return;
    }

    const q = state.quizPool[state.quizPos];
    box.append(
      el("div", { style: "display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.76rem;color:var(--gold);" }, [
        el("span", { text: `FRAGE ${state.quizPos + 1} / ${state.quizPool.length}` }),
        el("span", { text: `PUNKTE: ${state.quizScore}` }),
      ]),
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
        el("p", { style: "margin:0;padding:12px 14px;border-radius:12px;background:rgba(226,180,99,0.1);border:1px solid var(--hud-border-gold);font-size:0.86rem;color:var(--text-soft);", text: q.explanation || "" }),
        el("div", { class: "drawer-links" }, [
          el("button", {
            type: "button",
            class: "btn-primary",
            onclick: () => { state.quizPos++; state.quizAnswered = false; state.quizChosen = -1; openQuizModal(); },
          }, [state.quizPos + 1 < state.quizPool.length ? "Nächste Frage →" : "Ergebnis anzeigen →"]),
          linked ? el("button", {
            type: "button",
            class: "btn-secondary",
            onclick: () => { modal.close(); jumpToExhibitIn3D(linked, false); },
          }, [`Im Museum ansehen: ${linked.name || linked.title}`]) : null,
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
      if (!dict) tn.nodeValue = orig;
      else {
        const trimmed = orig.trim();
        if (trimmed && Object.hasOwn(dict, trimmed)) tn.nodeValue = orig.replace(trimmed, dict[trimmed]);
      }
    }
    syncActiveHallUI(state.space);
    syncLightingButton();
    state.engine?.notifyStopChange();
  }
}

boot().catch((err) => console.error("MuseumBHM 3D boot error:", err));
