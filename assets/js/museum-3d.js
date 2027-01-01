/* ==========================================================================
   MuseumBHM — Interactive Three.js WebGL Engine (100 % Local ES Module)
   1. Atrium Orbital Astrolabe & Earth Hero Sculpture
   2. 6 Bespoke Interactive 3D Museum Artifacts (PBR Gold, Bronze, Glass)
   3. Interactive 3D Exhibition Globe with all 136 Raycasted Glowing Pins
   ========================================================================== */

import * as THREE from "../vendor/three.module.min.js";

const REDUCED_MOTION = () =>
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function latLonToVec3(lat, lon, radius) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

/* ---------- 6 Curated 3D Museum Artifacts Metadata ---------- */
export const ARTIFACTS_3D = [
  {
    id: "timbuktu-astrolabe",
    title: "Astrolabium von Timbuktu",
    era: "ca. 1324 · Mali-Reich",
    relatedId: "person:01-mansa-musa",
    relatedLabel: "Zur Geschichte von Mansa Musa →",
    description:
      "Symbol für die Gelehrtenstadt Timbuktu, in der hunderttausende Manuskripte zu Astronomie, Mathematik, Medizin und Recht verfasst wurden.",
    hotspots: [
      { title: "Himmelsringe aus Messing", text: "Konzentrische Ringe zur Vermessung von Sternenbahnen und Handelsrouten durch die Sahara." },
      { title: "Goldener Kern", text: "Steht für das westafrikanische Wissens- und Handelszentrum unter Mansa Musa." },
    ],
  },
  {
    id: "gps-orbital-globe",
    title: "Orbitaler GPS-Globus",
    era: "1960er–1980er · NASA & US Navy",
    relatedId: "person:15-gladys-west",
    relatedLabel: "Zu Dr. Gladys West & Katherine Johnson →",
    description:
      "Würdigt die mathematische Präzision von Dr. Gladys West (Satelliten-Geodäsie für GPS) und Katherine Johnson (NASA-Apollo-Flugbahnen).",
    hotspots: [
      { title: "3 Satelliten-Orbits", text: "Leuchtende Bahnen berechnen jede Position auf der Erde auf den Meter genau." },
      { title: "Geoid-Netzwerk", text: "Dr. Gladys West modellierte die exakte Form der Erde aus Millionen Satellitendaten." },
    ],
  },
  {
    id: "benin-bronze",
    title: "Königliches Medaillon von Benin",
    era: "16.–19. Jh. · Königreich Benin",
    relatedId: "event:koenigreich-benin-und-bronzekunst",
    relatedLabel: "Zum Königreich Benin & Restitution →",
    description:
      "Hommage an die weltweit bewunderte Wachsausschmelz-Bronzekunst der Gilde von Benin-Stadt und die internationale Rückgabe-Debatte.",
    hotspots: [
      { title: "Geschichtetes Bronze-Relief", text: "Die Benin-Bronzen dienten als lebendiges Geschichtsarchiv am königlichen Hof." },
      { title: "Kulturelle Würde & Rückgabe", text: "Heute stehen die Kunstwerke im Zentrum weltweiter Restitutions-Partnerschaften." },
    ],
  },
  {
    id: "freedom-lantern",
    title: "Freiheits-Laterne & Nordstern",
    era: "1849–1863 · Underground Railroad",
    relatedId: "person:03-harriet-tubman",
    relatedLabel: "Zur Geschichte von Harriet Tubman →",
    description:
      "In dunklen Nächten wiesen der Nordstern und geheime Lichtzeichen Geflüchteten den Weg in die Freiheit — Harriet Tubman führte rund 70 Menschen sicher ans Ziel.",
    hotspots: [
      { title: "Warmer Lichtkern", text: "Symbol für Mut, Orientierung und solidarische Fluchthilfe entlang geheimer Routen." },
      { title: "Nordstern-Krone", text: "Der Polarstern diente als verlässlicher Kompass nach Norden." },
    ],
  },
  {
    id: "civil-rights-vinyl",
    title: "Goldene Schallplatte der Freiheit",
    era: "1930er–1970er · Musik & Bürgerrechte",
    relatedId: "person:nina-simone",
    relatedLabel: "Zu Nina Simone & Sister Rosetta Tharpe →",
    description:
      "Von Sister Rosetta Tharpes E-Gitarre bis zu Nina Simones ‚To Be Young, Gifted and Black‘ — Musik trug Hoffnung und Protest um die ganze Welt.",
    hotspots: [
      { title: "Rillen aus Licht & Klang", text: "Schwarze Künstler:innen prägten Jazz, Blues, Gospel, Rock’n’Roll, Soul und Hip-Hop." },
      { title: "Resonanz-Ringe", text: "Musik verband Freiheitsbewegungen von den USA bis nach Südafrika (Miriam Makeba)." },
    ],
  },
  {
    id: "memorial-stele",
    title: "Licht-Stele des Gedenkens",
    era: "FSK 0 · Erinnern heißt Verantwortung",
    relatedId: "memorial:un-gedenktag-und-ark-of-return-mahnmal",
    relatedLabel: "Zum Saal des Gedenkens →",
    description:
      "Eine ruhige architektonische Stele aus dunklem Stein, Glas und warmem Kerzenlicht — gewidmet allen 30 Mahnmalen und Gedenk-Kapiteln der Ausstellung.",
    hotspots: [
      { title: "Ewiges warmes Licht", text: "Steht für würdevolles Erinnern, historische Aufklärung und Zivilcourage heute." },
      { title: "Gläserne Säulen", text: "Transparenz gegen das Vergessen — faktenbasiert und altersgerecht (FSK 0)." },
    ],
  },
];

/* ---------- Procedural High-Craft 3D Artifact Builder ---------- */
function buildArtifactMesh(artifactId) {
  const group = new THREE.Group();

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe2b463,
    metalness: 0.86,
    roughness: 0.24,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x9c6734,
    metalness: 0.78,
    roughness: 0.36,
  });
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x171b28,
    metalness: 0.35,
    roughness: 0.42,
  });
  const holoMat = new THREE.MeshStandardMaterial({
    color: 0x5ed3c6,
    emissive: 0x1e6e68,
    emissiveIntensity: 0.65,
    metalness: 0.25,
    roughness: 0.2,
    transparent: true,
    opacity: 0.88,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffd78a,
    emissive: 0xe2a840,
    emissiveIntensity: 1.1,
    roughness: 0.15,
  });

  if (artifactId === "timbuktu-astrolabe") {
    const outer = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.08, 24, 96), goldMat);
    const mid = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.06, 20, 80), bronzeMat);
    mid.rotation.y = Math.PI / 3;
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.05, 20, 72), holoMat);
    inner.rotation.x = Math.PI / 2.6;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), glowMat);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.3, 16), goldMat);
    bar.rotation.z = Math.PI / 4;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 16, 40), goldMat);
    crown.position.y = 1.78;
    group.add(outer, mid, inner, core, bar, crown);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.06), goldMat);
      tick.position.set(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0);
      tick.rotation.z = a + Math.PI / 2;
      group.add(tick);
    }
    group.userData.animate = (t) => {
      mid.rotation.y = t * 0.45;
      inner.rotation.x = t * 0.65;
      core.rotation.y = -t * 0.9;
    };
  } else if (artifactId === "gps-orbital-globe") {
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1.02, 48, 36), obsidianMat);
    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(1.035, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0x5ed3c6, wireframe: true, transparent: true, opacity: 0.25 })
    );
    group.add(earth, wire);
    const orbits = [];
    const tilts = [
      [0.45, 0.2, 0],
      [-0.55, 0.8, 0.3],
      [1.15, -0.4, 0.5],
    ];
    tilts.forEach((rot, idx) => {
      const oGroup = new THREE.Group();
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.48 + idx * 0.16, 0.018, 12, 96),
        idx === 1 ? goldMat : holoMat
      );
      const sat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.1), glowMat);
      sat.position.set(1.48 + idx * 0.16, 0, 0);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.14), holoMat);
      wingL.position.set(1.48 + idx * 0.16, 0, 0);
      oGroup.add(ring, sat, wingL);
      oGroup.rotation.set(rot[0], rot[1], rot[2]);
      group.add(oGroup);
      orbits.push(oGroup);
    });
    group.userData.animate = (t) => {
      earth.rotation.y = t * 0.25;
      wire.rotation.y = t * 0.25;
      orbits.forEach((o, i) => {
        o.rotation.z = t * (0.55 + i * 0.22);
      });
    };
  } else if (artifactId === "benin-bronze") {
    const plaque = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.52, 0.24, 48), bronzeMat);
    plaque.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.11, 20, 64), goldMat);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 16, 48), goldMat);
    innerRing.position.z = 0.12;
    const crest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), goldMat);
    crest.scale.set(1, 1.15, 0.48);
    crest.position.z = 0.22;
    group.add(plaque, rim, innerRing, crest);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), goldMat);
      bead.position.set(Math.cos(a) * 1.22, Math.sin(a) * 1.22, 0.14);
      group.add(bead);
    }
    group.userData.animate = (t) => {
      group.position.y = Math.sin(t * 1.2) * 0.06;
    };
  } else if (artifactId === "freedom-lantern") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 0.22, 24), bronzeMat);
    base.position.y = -1.05;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.56, 8), goldMat);
    cap.position.y = 0.92;
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 1.55, 8),
      new THREE.MeshPhysicalMaterial({
        color: 0xf7e4ba,
        transparent: true,
        opacity: 0.34,
        roughness: 0.1,
        metalness: 0.1,
      })
    );
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 1), glowMat);
    flame.scale.set(0.8, 1.45, 0.8);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), holoMat);
    star.position.y = 1.58;
    group.add(base, cap, glass, flame, star);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.72, 10), bronzeMat);
      pillar.position.set(Math.cos(a) * 0.68, -0.1, Math.sin(a) * 0.68);
      group.add(pillar);
    }
    group.userData.animate = (t) => {
      flame.scale.y = 1.35 + Math.sin(t * 4.5) * 0.12;
      star.rotation.y = t * 1.1;
    };
  } else if (artifactId === "civil-rights-vinyl") {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, 0.07, 64), obsidianMat);
    disc.rotation.x = Math.PI / 2.2;
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.09, 48), goldMat);
    label.rotation.x = Math.PI / 2.2;
    const groove1 = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.015, 12, 64), goldMat);
    groove1.rotation.x = -Math.PI / 2 + Math.PI / 2.2;
    const groove2 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.015, 12, 64), holoMat);
    groove2.rotation.x = -Math.PI / 2 + Math.PI / 2.2;
    const waveRing = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.024, 12, 96), holoMat);
    waveRing.rotation.x = Math.PI / 3;
    group.add(disc, label, groove1, groove2, waveRing);
    group.userData.animate = (t) => {
      disc.rotation.y = t * 0.9;
      label.rotation.y = t * 0.9;
      waveRing.rotation.z = -t * 0.45;
    };
  } else {
    // memorial-stele
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.24, 1.1), obsidianMat);
    plinth.position.y = -1.2;
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.2, 0.36), obsidianMat);
    leftPillar.position.set(-0.52, 0, 0);
    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.2, 0.36), obsidianMat);
    rightPillar.position.set(0.52, 0, 0);
    const arch = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.42), bronzeMat);
    arch.position.set(0, 1.12, 0);
    const flameCore = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), glowMat);
    flameCore.position.set(0, -0.25, 0);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.022, 16, 64), goldMat);
    halo.position.set(0, -0.25, 0);
    group.add(plinth, leftPillar, rightPillar, arch, flameCore, halo);
    group.userData.animate = (t) => {
      flameCore.position.y = -0.25 + Math.sin(t * 1.8) * 0.05;
      halo.rotation.y = t * 0.45;
    };
  }

  return group;
}

/* ---------- 1. Atrium Hero 3D Orbital Sculpture ---------- */
export function initAtrium3D(canvas, pauseBtn, stations = []) {
  if (!canvas) return null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.4, 5.2);

  scene.add(new THREE.AmbientLight(0xf6f2e9, 0.8));
  const keyLight = new THREE.DirectionalLight(0xffdfb0, 2.2);
  keyLight.position.set(4, 5, 5);
  const rimLight = new THREE.DirectionalLight(0x5ed3c6, 1.4);
  rimLight.position.set(-5, -2, -4);
  scene.add(keyLight, rimLight);

  const root = new THREE.Group();
  scene.add(root);

  // Core Obsidian Globe + Holo Latitude/Longitude Wireframe
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(1.38, 48, 36),
    new THREE.MeshStandardMaterial({ color: 0x131724, metalness: 0.4, roughness: 0.55 })
  );
  const wire = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 26, 18),
    new THREE.MeshBasicMaterial({ color: 0x5ed3c6, wireframe: true, transparent: true, opacity: 0.2 })
  );
  const goldRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.88, 0.025, 16, 120),
    new THREE.MeshStandardMaterial({ color: 0xe2b463, metalness: 0.88, roughness: 0.22 })
  );
  goldRing1.rotation.x = 1.15;
  const goldRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.14, 0.014, 12, 120),
    new THREE.MeshStandardMaterial({ color: 0x5ed3c6, emissive: 0x1a5c56, emissiveIntensity: 0.5, transparent: true, opacity: 0.65 })
  );
  goldRing2.rotation.set(0.5, 0.7, 0.2);

  root.add(globe, wire, goldRing1, goldRing2);

  // Add glowing points for all 136 stations on the Atrium Globe
  const pinGeom = new THREE.SphereGeometry(0.032, 8, 8);
  const personMat = new THREE.MeshBasicMaterial({ color: 0xe2b463 });
  const eventMat = new THREE.MeshBasicMaterial({ color: 0x5ed3c6 });
  const memMat = new THREE.MeshBasicMaterial({ color: 0xd46a5e });

  stations.forEach((st) => {
    const [lat, lon] = st.coords || [0, 0];
    const mat = st.type === "person" ? personMat : st.type === "event" ? eventMat : memMat;
    const dot = new THREE.Mesh(pinGeom, mat);
    dot.position.copy(latLonToVec3(lat, lon, 1.43));
    root.add(dot);
  });

  let paused = REDUCED_MOTION();
  let visible = true;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let targetRotY = 0.4;
  let targetRotX = 0.22;

  const resize = () => {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(100, Math.floor(rect.width));
    const h = Math.max(100, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  new ResizeObserver(resize).observe(canvas.parentElement);

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  io.observe(canvas);

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    targetRotY += (e.clientX - lastX) * 0.008;
    targetRotX = Math.max(-0.9, Math.min(0.9, targetRotX + (e.clientY - lastY) * 0.006));
    lastX = e.clientX;
    lastY = e.clientY;
  });
  const stopDrag = () => {
    dragging = false;
  };
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);

  if (pauseBtn) {
    pauseBtn.textContent = paused ? "Play" : "Pause";
    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      pauseBtn.textContent = paused ? "Play" : "Pause";
    });
  }

  let rafId = 0;
  const clock = new THREE.Clock();
  const loop = () => {
    rafId = requestAnimationFrame(loop);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!paused && !dragging) {
      targetRotY += dt * 0.22;
      goldRing1.rotation.z += dt * 0.14;
      goldRing2.rotation.z -= dt * 0.1;
    }
    root.rotation.y += (targetRotY - root.rotation.y) * 0.08;
    root.rotation.x += (targetRotX - root.rotation.x) * 0.08;
    renderer.render(scene, camera);
  };
  loop();

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      io.disconnect();
      renderer.dispose();
    },
  };
}

/* ---------- 2. Interactive 3D Artifact Studio & 136-Pin Globe ---------- */
export function initStudio3D(canvas, stations, callbacks = {}) {
  if (!canvas) return null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.25, 5.1);

  const ambLight = new THREE.AmbientLight(0xf6f2e9, 0.78);
  const keyLight = new THREE.DirectionalLight(0xffdca3, 2.5);
  keyLight.position.set(4.5, 6, 5);
  const fillLight = new THREE.DirectionalLight(0x5ed3c6, 1.35);
  fillLight.position.set(-5, -2, -4);
  scene.add(ambLight, keyLight, fillLight);

  // Artifact Container
  const artifactStage = new THREE.Group();
  scene.add(artifactStage);
  let currentArtifactMesh = null;

  // Pedestal Glow Ring under Artifact
  const pedestalRing = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.24, 64),
    new THREE.MeshBasicMaterial({ color: 0xe2b463, side: THREE.DoubleSide, transparent: true, opacity: 0.32 })
  );
  pedestalRing.rotation.x = -Math.PI / 2;
  pedestalRing.position.y = -1.68;
  artifactStage.add(pedestalRing);

  // 136-Pin Interactive Globe Container
  const globeStage = new THREE.Group();
  globeStage.visible = false;
  scene.add(globeStage);

  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.65, 56, 40),
    new THREE.MeshStandardMaterial({ color: 0x131a2a, metalness: 0.35, roughness: 0.62 })
  );
  const earthGrid = new THREE.Mesh(
    new THREE.SphereGeometry(1.665, 32, 22),
    new THREE.MeshBasicMaterial({ color: 0x5ed3c6, wireframe: true, transparent: true, opacity: 0.18 })
  );
  const equator = new THREE.Mesh(
    new THREE.TorusGeometry(1.69, 0.009, 10, 128),
    new THREE.MeshBasicMaterial({ color: 0xe2b463, transparent: true, opacity: 0.45 })
  );
  equator.rotation.x = Math.PI / 2;
  globeStage.add(earthMesh, earthGrid, equator);

  const pinMeshes = [];
  const pinGeo = new THREE.SphereGeometry(0.048, 12, 12);
  const matPerson = new THREE.MeshStandardMaterial({ color: 0xe2b463, emissive: 0xb88428, emissiveIntensity: 0.7 });
  const matEvent = new THREE.MeshStandardMaterial({ color: 0x5ed3c6, emissive: 0x208078, emissiveIntensity: 0.7 });
  const matMemorial = new THREE.MeshStandardMaterial({ color: 0xd46a5e, emissive: 0x8c342b, emissiveIntensity: 0.6 });

  stations.forEach((st) => {
    const [lat, lon] = st.coords || [0, 0];
    const mat = st.type === "person" ? matPerson : st.type === "event" ? matEvent : matMemorial;
    const pin = new THREE.Mesh(pinGeo, mat);
    pin.position.copy(latLonToVec3(lat, lon, 1.71));
    pin.userData.station = st;
    globeStage.add(pin);
    pinMeshes.push(pin);
  });

  // State
  let mode = "artifacts"; // 'artifacts' | 'globe'
  let autoRotate = !REDUCED_MOTION();
  let visible = false;
  let dragging = false;
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let lastY = 0;
  let targetRotY = 0.35;
  let targetRotX = 0.16;
  let targetZ = 5.1;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const lightPresets = [
    { name: "Warmgold", key: 0xffdca3, fill: 0x5ed3c6, amb: 0.78 },
    { name: "Tageslicht", key: 0xffffff, fill: 0xdde8f8, amb: 1.15 },
    { name: "Hologramm", key: 0x7ef2e6, fill: 0xe2b463, amb: 0.72 },
  ];
  let lightIdx = 0;

  function loadArtifact(id) {
    if (currentArtifactMesh) {
      artifactStage.remove(currentArtifactMesh);
    }
    currentArtifactMesh = buildArtifactMesh(id);
    artifactStage.add(currentArtifactMesh);
    targetRotY = 0.35;
    targetRotX = 0.16;
    targetZ = 4.9;
  }

  function setMode(nextMode) {
    mode = nextMode;
    artifactStage.visible = mode === "artifacts";
    globeStage.visible = mode === "globe";
    targetZ = mode === "globe" ? 5.2 : 4.9;
  }

  function flyToRegion(region) {
    const targets = {
      all: { rx: 0.25, ry: 0.3, z: 5.2 },
      dach: { rx: 0.72, ry: -1.85, z: 3.7 },
      "west-zentralafrika": { rx: 0.18, ry: -1.52, z: 3.85 },
      "ost-suedafrika": { rx: -0.4, ry: -2.02, z: 3.9 },
      karibik: { rx: 0.3, ry: -0.32, z: 3.8 },
      nordamerika: { rx: 0.62, ry: -0.22, z: 3.75 },
      "europa-uk": { rx: 0.82, ry: -1.58, z: 3.75 },
    };
    const t = targets[region] || targets.all;
    targetRotX = t.rx;
    targetRotY = t.ry;
    targetZ = t.z;
    autoRotate = region === "all" && !REDUCED_MOTION();
  }

  const resize = () => {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(100, Math.floor(rect.width));
    const h = Math.max(100, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  new ResizeObserver(resize).observe(canvas.parentElement);

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? false;
      if (visible) resize();
    },
    { threshold: 0.05 }
  );
  io.observe(canvas);

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    downX = lastX = e.clientX;
    downY = lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (dragging) {
      targetRotY += (e.clientX - lastX) * 0.0085;
      targetRotX = Math.max(-1.25, Math.min(1.25, targetRotX + (e.clientY - lastY) * 0.007));
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (mode === "globe") {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pinMeshes, false);
      canvas.style.cursor = hits.length ? "pointer" : "grab";
    }
  });

  canvas.addEventListener("pointerup", (e) => {
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    dragging = false;
    if (moved < 6 && mode === "globe") {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pinMeshes, false);
      if (hits.length && callbacks.onSelectStation) {
        callbacks.onSelectStation(hits[0].object.userData.station);
      }
    }
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      targetZ = Math.max(2.9, Math.min(7.2, targetZ + e.deltaY * 0.0028));
    },
    { passive: false }
  );

  loadArtifact(ARTIFACTS_3D[0].id);

  const clock = new THREE.Clock();
  const loop = () => {
    requestAnimationFrame(loop);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (autoRotate && !dragging) {
      targetRotY += dt * (mode === "globe" ? 0.16 : 0.34);
    }
    const activeGroup = mode === "globe" ? globeStage : artifactStage;
    activeGroup.rotation.y += (targetRotY - activeGroup.rotation.y) * 0.09;
    activeGroup.rotation.x += (targetRotX - activeGroup.rotation.x) * 0.09;
    camera.position.z += (targetZ - camera.position.z) * 0.1;

    if (mode === "artifacts" && currentArtifactMesh?.userData?.animate && !REDUCED_MOTION()) {
      currentArtifactMesh.userData.animate(t);
    }
    renderer.render(scene, camera);
  };
  loop();

  return {
    loadArtifact,
    setMode,
    flyToRegion,
    resize,
    toggleRotate() {
      autoRotate = !autoRotate;
      return autoRotate;
    },
    cycleLight() {
      lightIdx = (lightIdx + 1) % lightPresets.length;
      const p = lightPresets[lightIdx];
      keyLight.color.setHex(p.key);
      fillLight.color.setHex(p.fill);
      ambLight.intensity = p.amb;
      return p.name;
    },
    zoom(delta) {
      targetZ = Math.max(2.9, Math.min(7.2, targetZ + delta));
    },
    reset() {
      targetRotY = 0.35;
      targetRotX = 0.16;
      targetZ = mode === "globe" ? 5.2 : 4.9;
    },
  };
}
