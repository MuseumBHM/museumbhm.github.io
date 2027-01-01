# MuseumBHM — /MA Phase 2: Kritisches Konzept-Audit (v2 Audited)

> **Audit-Jury:** `VIKTOR` (Anti-AI-Slop & Design-Kohärenz), `AUGE` (3D-FPS, Performance, Mobile & A11y), `VERITAS` (100 % Inhalts-Migration, Quellen & FSK-0-Würde)

---

## Gefundene Schwachstellen in v1 & verbindliche Korrekturen

| # | Risiko / Lücke in v1 | Urteil | Verbindliche Lösung in v2 |
| :--- | :--- | :--- | :--- |
| 1 | **Externe CDN-Abhängigkeit für Three.js / Fonts** könnte unter strikter CSP oder offline scheitern | P0 | **Three.js lokal bündeln** (`assets/vendor/three.module.min.js`) via `npm` + lokale System-/Editorial-Schriftstacks (`Iowan Old Style / Georgia` für Museums-Display-Serif + `Inter / system-ui` für UI + `ui-monospace` für Jahreszahlen/Koordinaten). **0 externe CDNs!** |
| 2 | **Mehrere gleichzeitige WebGL-Kontexte** (Hero + 3D-Artefakte + 3D-Globus) überfordern Browser-GPUs (WebGL-Context-Limit & Lüfter) | P0 | **Maximal 1 aktiver WebGL-Renderer pro sichtbarem Bereich** mit `IntersectionObserver`-Auto-Pause, wenn Off-Screen, `DPR <= 2`, + expliziter **„Animation pausieren“**-Button (WCAG 2.2.2) + eleganter 2D-Canvas/SVG-Fallback, falls WebGL nicht verfügbar ist. |
| 3 | **180+ Exponate + 169 Fotos gleichzeitig im DOM** würden den Erststart verlangsamen | P1 | **Einheitliche, komprimierte Datenbasis (`data/museum-data.json`)** + intelligentes Lazy-Rendering (Progressive Pagination / virtuelle Sichtbarkeit) + `loading="lazy"` + `decoding="async"` für Bilder außerhalb des Viewports. |
| 4 | **Überladene „Sci-Fi-Neon“-Optik** beim Wort „Holo-Zeitstrahl“ würde wie billiges Cyberpunk-AI-Slop statt wie ein würdevolles Museum wirken | P0 | **„Architectural Light-Hologramm“-Ästhetik:** Warmes Museums-Obsidian (`#0B0C10`), geschliffenes Bronze-Gold (`#E2B463`), sanftes Elfenbein-Licht (`#F5F1E8`), feine Glas-Refraktionen (`1px solid rgba(226,180,99,0.28)`), echte Tiefenperspektive — **null Neon-Lila/Cyberpunk-Slop!** |
| 5 | **FSK-0-Würde im Saal „Gedenken (30)“** darf nicht spielerisch oder grell wirken | P0 | Eigene ruhige Farbtemperatur im Gedenk-Saal (gedämpftes Schiefer-Anthrazit + sanftes warmes Kerzenlicht-Bernstein, reduzierte Bewegungsgeschwindigkeit, respektvolle Lese-Typografie). |
| 6 | **Nahbare, greifende Geschichte statt trockener Datenbank-Karten** | P1 | Jedes Exponat öffnet einen **Immersiven Story-Lese-Saal** (Dialog/Overlay mit `startViewTransition`): Vollformat-Porträt, hervorgehobenes Original-Zitat, menschlich strukturierte Kapitel (*Leben · Durchbruch · Vermächtnis · Nachdenken*), klickbarer Lebens-Zeitstrahl, verknüpfte Momente/Personen und direkte Audio-Tour-Verknüpfung! |
| 7 | **Vollständige 18-Sprachen-Unterstützung & Mobile-Bedienbarkeit** | P1 | Alle 18 Sprachpakete (`assets/i18n/*.json`) inkl. Flaggen-SVGs & RTL (`ar`, `fa`) aus `PeriBHM` übernehmen und über das schwebende Top-HUD zugänglich machen. Auf Mobile (`390px`): touch-optimierter Holo-Zeitstrahl (Horizontal-Swipe), Drag-Rotation per Touch-Events auf 3D-Modellen & kompakte Bottom-Nav. |

---

## Audit-Ergebnis (Phase 2 Freigabe)
- Alle 7 P0/P1-Risiken sind architektonisch gelöst.
- Das Konzept **v2 Audited** ist bereit für **Phase 3 (Master-Prompt-Schmiede durch `/michi`)**.
