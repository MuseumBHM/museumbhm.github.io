# MuseumBHM — /MA Phase 3 & 4: Finaler Master-Prompt (Geschmiedet von MICHI Lv. 11+)

> **Rolle:** Supreme Museum Creative Technologist & WebGL/Editorial Architect (`GOD` × `GUENTHER` × `MICHI` × `KAZUO` × `CYBORG`)  
> **Ziel-Repository:** `/home/antigravity/museumbhm` (bereit für `https://museumbhm.github.io/`)  
> **Status:** Phase 3 geschmiedet & Phase 4 gegen alle Nutzer-Anforderungen auditiert (**PASS 12/12**)

---

## 1. Missions-Statement & Ästhetische Identität (Neubau bei Null)
Erschaffe **MuseumBHM** — ein **lebendiges, greifbares, nahbares digitales Museum für zu Hause am Computer** (und nahtlos responsive am Smartphone), das **100 % der geprüften Inhalte** aus `PeriBHM/peribhm.github.io` in eine völlig neue, moderne, architektonische Museums-Ästhetik überführt — **ohne Paywall**, **ohne Werbung**, **ohne externe CDNs**.

### Visuelles Design-System („Architectural Obsidian & Living Light“)
- **Standard-Modus („Abendmuseum / Obsidian Atrium“):**
  - Raum-Canvas: `#090A0F` (Tiefes Museums-Obsidian)
  - Ausstellungs-Flächen: `#12141C` & `#1A1D28` mit feiner Glas-Refraktion (`1px solid rgba(226, 180, 99, 0.20)`)
  - Primärlicht / Messing-Gold: `#E2B463` (hochkontrastig auf Dunkel, ≥ 9.2:1 AAA)
  - Akzent Terrakotta / Museums-Rubin: `#D46A5E`
  - Akzent Holografisches Türkis-Glas (nur subtil für Holo-Zeitstrahl & 3D-Orbits): `#5ED3C6`
  - Typografie-Text: `#F6F2E9` (Elfenbein-Weiß, 16:1 AAA) & `#B5B1A6` (Sekundärtext, 8.8:1 AAA)
- **Umschaltbarer „Tageslicht-Galerie“-Modus (Light-Theme):**
  - Kalkstein-Marmor `#F7F4EE`, Galerie-Weiß `#FFFFFF`, Tief-Graphit `#14161F`, Gebürstete Bronze `#8C5E1A` (≥ 7:1).
- **Typografie (100 % lokal):**
  - Editorial Display & Zitate: `"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif`
  - Modern UI & Prosa: `system-ui, -apple-system, "Segoe UI", Inter, Roboto, sans-serif`
  - Jahreszahlen, Koordinaten & Inventar-Codes: `ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace` mit `font-variant-numeric: tabular-nums`
- **Anti-AI-Slop-Verbot:** Keine generischen Neon-Lila-Gradients, keine Canva-Poster-Rahmen aus der alten Seite, keine Textwände auf Übersichtskarten, keine unkontrollierten Blink-Effekte.

---

## 2. Verbindlicher Daten- & Medien-Vertrag (100 % PeriBHM-Migration)
Alle Inhalte werden verlustfrei aus `/home/antigravity/PeriBHM/peribhm.github.io` extrahiert nach `/home/antigravity/museumbhm/`:
1. **`data/museum-data.json`** (komplett strukturiert):
   - `people` (**56**): `slug, name, dates, sortYear, subtitle, category, categorySlug, period, field, regions, coords, portrait, quote, bio, achievement, didYouKnow, facts, timeline, context, legacy, reflection, relatedEvents, sources`
   - `events` (**50**): `slug, title, period, sortYear, location, category, categorySlug, regions, coords, photo, credit, summary, narrative, facts, timeline, impact, reflection, quote, relatedPeople, sources`
   - `memorials` (**30**, FSK 0): `slug, title, period, sortYear, location, category, regions, coords, photo, credit, summary, narrative, facts, timeline, impact, reflection, quote, relatedPeople, sources`
   - `jetztzeit` (**44**): `slug, name, region, country, born, role, categories, platforms, summary, works, sources, portrait, credit`
   - `podcasts` (**17**) & `collectives` (**7**): `slug, title/name, region, hosts, focus, url, type`
   - `tours` (**7**): Titel, Beschreibung, Dauer, Farbe, DE/EN-MP3-Pfade (`assets/audio/tours/`), Stationen mit Zeitmarken
   - `quiz` (**100 Fragen**): Vollständiger Fragenkatalog mit Schwierigkeit, Kategorie, Tipp, 4 Antworten, korrektem Index & Erklärung
2. **Medien lokal kopiert:** `assets/portraits/` (56), `assets/photos/` (80), `assets/jetztzeit/` (33), `assets/audio/tours/` (14 MP3s), `assets/i18n/` (17 Sprachdateien + DE Basis = **18 Sprachen**), `assets/vendor/three.module.min.js`.

---

## 3. Pflicht-Features & Interaktive Architektur

### A. Schwebendes Museums-Navigations-HUD (Cosmos/Sana Pattern)
- Einzeiliges, schwebendes Glas-HUD oben: **MuseumBHM**-Wortmarke · 6 Raum-Reiter (*Atrium · Holo-Zeitstrahl · 3D-Kabinett · Ausstellungs-Säle · Audio-Touren · Quiz*) · Globale Schnellsuche (`/`-Shortcut) · **18-Sprachen-Wechsler** (Inline-SVG-Flaggen + RTL) · **Tag/Nacht-Galerie-Schalter**.

### B. Raum 0 — Das Licht-Atrium (Cinematic Landing)
- Interaktive **3D-Three.js-Atrium-Bühne** (leuchtender 3D-Erdkugel-Astrolabium-Kompass mit 136 Lichtpunkten der Ausstellung, volumetrischem Gold-Licht, Maus-Parallaxe & Drag-Rotation + explizitem **Pause/Play**-Button nach WCAG 2.2.2).
- Emotionales, greifbares Editorial-Statement + sofortige Einstiege (*Holo-Zeitstrahl betreten*, *3D-Artefakte ansehen*, *Audio-Tour starten*).
- Kuratierte **„Lebendige Geschichte“-Highlights** (4 ikonische Begegnungen direkt anklickbar).

### C. Raum 1 — Der Holo-Zeitstrahl (3D-Perspektiv-Hologramm · 136 Stationen)
- Echte räumliche 3D-Perspektiv-Bühne (`perspective: 1400px`) mit leuchtender Licht-Achse, schwebenden holografischen Glas-Exponat-Karten (`translateZ`, `rotateY`, dynamischer Schärfentiefe & Lichtkranz), Epochen-Sprungleiste (`11.–18. Jh.`, `19. Jh.`, `1900–1969`, `ab 1970`), Filter (`Alle · Persönlichkeiten · Momente · Gedenken`), Slider-Scrubber, Pfeil-/Tastatur-/Mausrad-/Swipe-Steuerung und Sofort-Fokus-Steckbrief mit **„Geschichte lesen →“**.

### D. Raum 2 — 3D-Artefakt-Kabinett & Interaktiver 3D-Globus (Echtes WebGL / Three.js)
- **Modus 1 — 6 Interaktive 3D-Museumsmodelle** (mit Drei-Punkt-Museumsbeleuchtung, Metallic/Roughness/Glass-Shading, 360°-Drag-Rotation, Zoom, Auto-Rotate-Pause, Licht-Stimmung & anklickbaren kuratorischen Info-Hotspots + Link zur zugehörigen Person/Epoche):
  1. *Astrolabium von Timbuktu* (Mansa Musa, ca. 1324)
  2. *Orbitaler GPS-Globus* (Katherine Johnson & Dr. Gladys West)
  3. *Königliches Bronze-Medaillon von Benin* (Königreich Benin & Restitution)
  4. *Freiheits-Laterne & Nordstern* (Harriet Tubman)
  5. *Goldene Bürgerrechts-Schallplatte* (Nina Simone & Sister Rosetta Tharpe)
  6. *Licht-Stele des Gedenkens* (30 Mahnmale · FSK 0)
- **Modus 2 — 3D-Weltkarte (136 Stationen):** Interaktiver 3D-Globus mit Kontinent-Silhouetten, 136 farbcodierten 3D-Lichtpins, sanftem Kamera-Flug zu 6 Weltregionen (*Wien/DACH, West-/Zentralafrika, Ost-/Südafrika, Karibik, Nordamerika, UK/Europa*) und Klick-Popup → direkt in die Geschichte!

### E. Raum 3 — Die 4 Ausstellungs-Säle & Immersiver Story-Lese-Saal
- Saubere Saal-Tabs: **Persönlichkeiten (56)** · **Historische Momente (50)** · **Gedenken & Mahnmale (30 · ruhige Würde)** · **Jetztzeit (44) & Hörlounge (24)**.
- Suche + Kategorie-Filter + Progressive Pagination (schnelles Laden, kein Scroll-Wall).
- **Immersiver Story-Lese-Saal (`<dialog>` + `document.startViewTransition`):** Klick auf JEDE Karte öffnet ein großzügiges, greifbares Lese-Erlebnis mit Vollformat-Porträt/Foto, Original-Zitat, menschlich gegliederten Kapiteln (*Leben & Geschichte*, *Meilenstein*, *Warum es uns heute berührt*), interaktivem Lebens-Zeitstrahl, verknüpften Stationen (klickbar!) und geprüften Quellen.

### F. Raum 4 — Kuratierte Audio-Touren (7 Touren · 14 echte MP3s DE/EN) + Persistentes Audio-Dock
- Alle 7 Touren mit DE/EN-Sprachwahl, Kapitel-Liste, Live-Fortschritt und persistentem unterem **Audio-Guide-Dock** (läuft unterbrechungsfrei weiter, während man durch das Museum wandert!).

### G. Raum 5 — Interaktives Museums-Quiz (100 Fragen)
- Alle 100 echten Fragen aus `quiz-katalog-100.json`, Modi (Schnell 10 / Klassik 20 / Marathon 100), Kategorie-Filter, Hinweis-Funktion, 50:50-Joker, Streak-/XP-Anzeige, historische Erklärung nach jeder Frage & Direkt-Sprung zur passenden Geschichte im Museum.

---

## 4. Phase 4 — Unabhängiges Prompt-Audit (Abgleich gegen Nutzer-Auftrag)

| Nutzer-Anforderung | Abgedeckt im Master-Prompt? | Prüf-Kriterium (Phase 5) |
| :--- | :--- | :--- |
| Bei Null vom Design starten | ✅ Komplett neue Obsidian-Bronze / Tageslicht-Museumsarchitektur | Keine alte Washi-/Canva-CSS-Basis |
| Alle Inhalte von `peribhm` übernehmen | ✅ 56+50+30+44+24+7×2 MP3+100 Quiz+18 Sprachen | JSON-Count-Verifikation = 100 % |
| Mobbin Deep Search & weitere Quellen | ✅ Unseen Studio, Cosmos, KODE, Krea AI, Curater + Awwwards + MWG | Dokumentiert & sichtbar umgesetzt |
| Eintauchende, lebendige, nahbare Geschichte | ✅ Immersiver Story-Lese-Saal + Audio-Guide + Zitate + Kontext | Klick auf jedes Exponat öffnet Story |
| Tolle Animationen & Übergänge | ✅ View Transitions, Maus-Spotlight, Tiefen-Motion, Reduced-Motion | Compositor-smooth, 0 Ruckeln |
| Holo-Zeitstrahl | ✅ 3D-Perspektiv-Hologramm-Zeitstrahl über alle 136 Stationen | Interaktiver Scrubber, Epochen, 3D-Tiefe |
| Interaktiv & 3D-Modelle | ✅ 6 echte interaktive Three.js-3D-Artefakte + 3D-Globus (136 Pins) | Drag-Rotate, Zoom, Hotspots, WebGL |
| Museum für zu Hause am Computer | ✅ Schwebendes Museums-HUD, Säle, Audio-Dock, ruhige Galerie-Ästhetik | Desktop 1280×800 & Mobile 390×844 PASS |
| Name `museumbhm` | ✅ Durchgehend **MuseumBHM**, Repo `/home/antigravity/museumbhm` | Brand, Title, Manifest, README |
| Prüfen ob URL auf GitHub frei ist | ✅ Geprüft (`users/museumbhm` = HTTP 404 → `museumbhm.github.io` frei!) | Im Abschlussbericht klar bestätigt |
| Keine Paywall | ✅ 100 % offen & kostenlos nutzbar | 0 Sperren, 0 Login-Zwang |
| 0 Konsolenfehler / 0 defekte Bilder | ✅ Lokales Three.js, lokale Medien, Resilienz-Checks | Browser-Verifikation = 0 Fehler |
