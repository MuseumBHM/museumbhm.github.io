# MuseumBHM — /MA Phase 1: Erst-Konzept (v1)

- **Projektname:** **MuseumBHM** (*„Das lebendige Museum für zu Hause“*)
- **Ziel-URL (GitHub Pages):** `https://museumbhm.github.io/` (verifiziert: GitHub-Name `museumbhm` ist am 01.01.2027 **frei / HTTP 404**!)
- **Design-Grundsatz:** **100 % Neubau bei Null** — Abkehr von der alten Canva-Poster-/Washi-Papier-Optik hin zu einer **cinematischen, zeitgenössischen Museums-Architektur für den Computer & mobile Geräte** (*Obsidian-Bronze Atrium* & *Tageslicht-Kalkstein-Galerie*, 100 % ohne Paywall).
- **Inhaltsbasis:** Vollständige Migration **aller Inhalte** aus `PeriBHM/peribhm.github.io`:
  - **56 Persönlichkeiten** (inkl. 56 Porträts, Biografien, Zitate, Zeitstrahlen, Fakten, Quellen)
  - **50 Historische Momente** (Archivfotos, Zeiträume, Orte, Erzählungen, Quellen)
  - **30 Mahnmale & Gedenken** (würdevoll, FSK 0, Fotos, Quellen)
  - **44 Stimmen der Jetztzeit** (33 CC-Porträts + 11 Editorial-Profile, Werke, Quellen)
  - **17 Podcasts & 7 DACH-Kollektive (24 Einträge)**
  - **7 kuratierte Audio-Touren DE/EN (14 echte MP3s)**
  - **100-Fragen-Ausstellungs-Quiz**
  - **18 Sprachen** (inkl. RTL für Arabisch & Persisch)

---

## 1. Design-Quellen & Benchmarks
1. **Mobbin Deep Search:**
   - **Unseen Studio** (`immersive dark hero` + dezenter 3D-Globus im Zentrum + Audio-Einladung)
   - **Cosmos** (`floating glass dock` + cinematischer Einstieg *„You are now entering...“* + ruhiges kuratiertes Galerie-Raster)
   - **KODE Immersive** (mutige Editorial-Typografie, emotionales Storytelling)
   - **Krea AI 3D Viewer** (sauberes, schwebendes HUD für 3D-Objektinspektion mit Kamera-/Licht-/Reset-Steuerung)
   - **Curater** (bildstarke, ruhige Archivkarten ohne Textwände)
2. **Awwwards / Three.js Digital Museum Best Practices (2025–2027):**
   - Semantisches HTML bleibt vollständig über/neben dem WebGL-Canvas (Barrierefreiheit & SEO).
   - DPR-Cap (`Math.min(window.devicePixelRatio, 2)`) + Pause-Button für alle 3D-Szenen (WCAG 2.2.2).
   - Bewusste, sanfte Kameraführung (Ease-Faktor ~0.08) statt hektischer Effekte.
3. **Modern Web Guidance:**
   - `document.startViewTransition()` für sanfte Übergänge zwischen Museumssälen und Story-Ansichten (mit Focus-Routing & `prefers-reduced-motion`).
   - Compositor-only Animationen (`transform`, `opacity`), `@starting-style`, `content-visibility: auto`.

---

## 2. Erlebnis-Architektur: Die 6 Räume von MuseumBHM

### Raum 0 — Das Licht-Atrium (Einstieg)
- Großzügige Museums-Eingangshalle im **Architectural Obsidian & Warm Burnished Gold** (`#0B0C10` / `#14161D` / `#E2B463` / `#F5F1E8`) + optional umschaltbar auf **Tageslicht-Galerie** (heller Travertin/Marmor).
- Interaktive **3D-Atrium-Skulptur / Globus (WebGL / Three.js)** direkt im Hero, reagiert sanft auf Mausbewegung & Drag-Rotation, mit Pause-Schalter.
- Direkteinstieg in **Holo-Zeitstrahl**, **3D-Artefakte**, **Audio-Guide starten** oder die Ausstellungs-Säle.

### Raum 1 — Der Holo-Zeitstrahl (Signatur-Feature · 136 Stationen · 11. Jh. bis heute)
- Holografischer 3D-Perspektiv-Zeitstrahl mit leuchtender Lichtschiene, schwebenden Glas-Karten (`rotateY`, Tiefenstaffelung, aktivem Zentral-Fokus), Epochen-Sprungmarken (`11.–18. Jh.`, `19. Jh.`, `1900–1969`, `ab 1970`), Typ-Filter (`Alle · Persönlichkeiten · Momente · Gedenken`), Mausrad-/Pfeil-/Tastatur-Steuerung und Sofort-Vorschau mit Direkt-Sprung in den Story-Modus.

### Raum 2 — 3D-Artefakt-Kabinett & Interaktiver 3D-Globus (WebGL / Three.js)
- **A) 6 interaktive, frei drehbare 3D-Museumsmodelle (prozedurale High-Craft Three.js-Skulpturen mit PBR-Metall/Gold/Glas-Materialien, Museums-Spotlight & kuratorischen Hotspots):**
  1. **Astrolabium von Timbuktu** (*Mansa Musa & Mali-Reich, ca. 1324*) — drehbare Messing-/Gold-Ringe mit Himmelskoordinaten.
  2. **Orbitaler GPS-Globus** (*Katherine Johnson & Dr. Gladys West*) — leuchtende Erde mit Satellitenbahnen & Vektor-Gitter.
  3. **Königliche Benin-Plakette / Medaillon** (*Königreich Benin & Restitution*) — mehrschichtige Bronze-Relief-Skulptur.
  4. **Freiheits-Laterne & Nordstern** (*Harriet Tubman & Underground Railroad*) — leuchtende Glas-/Messing-Laterne mit warmem Lichtkern.
  5. **Goldene Bürgerrechts-Schallplatte** (*Nina Simone, Sister Rosetta Tharpe & Harlem Renaissance*) — rotierendes Vinyl-/Gold-Objekt mit Klangwellenringen.
  6. **Licht-Mahnmal des Gedenkens** (*30 Gedenk-Kapitel, FSK 0*) — ruhige architektonische Glas-und-Bronze-Stele mit sanfter Flamme.
- **B) Interaktive 3D-Weltkarte (136 leuchtende Pins):** Frei drehbarer 3D-Globus, Regionen-Flugkamera (*Wien/DACH, Afrika, Karibik, Nordamerika, Europa*), Klick auf jeden Pin öffnet das zugehörige Exponat.

### Raum 3 — Die Ausstellungs-Säle (Lebendige, nahbare Geschichte)
- **Saal I: Persönlichkeiten (56)** — Moderne, ruhige Galerie-Karten mit Porträt-Fokus, Hover-Lichtschein und **Immersivem Story-Reader** (großes Porträt, Zitat im Editorial-Serif, lebendige Kapitel, interaktiver Lebens-Zeitstrahl, verknüpfte historische Momente, Quellen).
- **Saal II: Historische Momente (50)** — Bildgewaltige Archivwand mit Epochen- und Kategoriefiltern.
- **Saal III: Gedenken & Mahnmale (30)** — Eigene, bewusst ruhigere, würdevolle Lichtstimmung (*FSK 0*, respektvolle Typografie, keine grellen Effekte).
- **Saal IV: Jetztzeit (44) & Hörlounge (24 Podcasts & Kollektive)** — Zeitgenössische DACH- & internationale Stimmen + kuratierte Hörlounge.

### Raum 4 — Immersiver Audio-Guide (7 Touren · 14 echte MP3s DE/EN)
- Persistentes, schwebendes **Museum-Audio-Dock** am unteren Rand: Besucher:innen können während des gesamten Museumsrundgangs einer kuratierten Tour lauschen (mit DE/EN-Umschaltung, Live-Kapitel-Markierung, Fortschrittsbalken & Echtzeit-Audio-Wellenform).

### Raum 5 — Interaktives Museums-Quiz (100 Fragen)
- Vollständige Integration des 100-Fragen-Katalogs mit Schnellrunde (10), Klassik (20) & Marathon (100), Kategorie-Auswahl, Hinweis, 50:50-Joker, sofortiger historischer Erklärung und direktem Link zum passenden Exponat im Museum.
