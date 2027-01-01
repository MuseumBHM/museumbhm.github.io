/* ==========================================================================
   MuseumBHM 3D Spaces — Walkable MetaSteps-Grade Three.js Gallery Engine
   Real 3D Architecture · Hung Framed Exhibits · Floor Footstep Navigation
   WASD + Mouse Look + Story Path Autopilot + 3D Sculptures + Live Mini-Map
   ========================================================================== */

import * as THREE from "../vendor/three.module.min.js";

/* ---------- Procedural Architectural Textures (Zero External Files) ---------- */
function makeFloorTexture(style = "oak") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  if (style === "slate") {
    ctx.fillStyle = "#262B36";
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        const shade = 36 + ((x * 7 + y * 13) % 10);
        ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 12})`;
        ctx.fillRect(x + 2, y + 2, 124, 124);
      }
    }
  } else if (style === "marble") {
    ctx.fillStyle = "#DDD7CC";
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        const v = 224 + ((x + y) % 12);
        ctx.fillStyle = `rgb(${v}, ${v - 4}, ${v - 11})`;
        ctx.fillRect(x + 2, y + 2, 124, 124);
      }
    }
    ctx.strokeStyle = "rgba(150, 140, 125, 0.22)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 32);
      ctx.bezierCurveTo(170, i * 32 + 24, 340, i * 32 - 20, 512, i * 32 + 8);
      ctx.stroke();
    }
  } else {
    // Warm museum herringbone/plank oak
    ctx.fillStyle = "#9C7B56";
    ctx.fillRect(0, 0, 512, 512);
    const plankH = 32;
    for (let row = 0; row < 16; row++) {
      const y = row * plankH;
      const off = (row % 2) * 128;
      for (let x = -128; x < 512; x += 256) {
        const delta = ((row * 17 + x) % 18) - 9;
        ctx.fillStyle = `rgb(${158 + delta}, ${124 + delta}, ${86 + delta})`;
        ctx.fillRect(x + off + 1, y + 1, 254, plankH - 2);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWallBannerTexture(kicker, title, subtitle, dark = false) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext("2d");

  ctx.fillStyle = dark ? "#141824" : "#F7F4EC";
  ctx.fillRect(0, 0, 1024, 384);
  ctx.strokeStyle = "#C99A45";
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 988, 348);

  ctx.fillStyle = "#C99A45";
  ctx.font = "700 24px ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.fillText(kicker.toUpperCase(), 512, 108);

  ctx.fillStyle = dark ? "#F7F4EC" : "#161925";
  ctx.font = "700 58px Georgia, serif";
  ctx.fillText(title, 512, 194);

  ctx.fillStyle = dark ? "#B8B2A6" : "#4E5365";
  ctx.font = "500 26px system-ui, sans-serif";
  ctx.fillText(subtitle, 512, 268);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTypographyArtTexture(title, sub, badge, accent = "#C99A45") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 512, 640);
  grad.addColorStop(0, "#1B2030");
  grad.addColorStop(1, "#0E111A");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 640);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, 460, 588);

  ctx.beginPath();
  ctx.arc(256, 230, 88, 0, Math.PI * 2);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.stroke();

  const words = String(title || "BM").replace(/\b(Dr\.|Prof\.|Mag\.)\s*/gi, "").trim().split(/[\s-]+/);
  const init = words.length >= 2 ? (words[0][0] + words[words.length - 1][0]).toUpperCase() : title.slice(0, 2).toUpperCase();

  ctx.fillStyle = "#F7F4EC";
  ctx.font = "700 66px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(init, 256, 252);

  ctx.fillStyle = accent;
  ctx.font = "700 22px ui-monospace, monospace";
  ctx.fillText(String(badge || "").slice(0, 24), 256, 370);

  ctx.fillStyle = "#F7F4EC";
  ctx.font = "700 28px Georgia, serif";
  wrapCanvasText(ctx, title, 256, 424, 380, 34, 3);

  ctx.fillStyle = "#B8B2A6";
  ctx.font = "500 19px system-ui, sans-serif";
  wrapCanvasText(ctx, sub, 256, 536, 380, 26, 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePlaqueTexture(title, dateStr) {
  const c = document.createElement("canvas");
  c.width = 384;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#F5F2EA";
  ctx.fillRect(0, 0, 384, 128);
  ctx.strokeStyle = "#BFA26A";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 376, 120);
  ctx.fillStyle = "#161925";
  ctx.font = "700 24px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(String(title || "").slice(0, 26), 18, 52);
  ctx.fillStyle = "#6F5321";
  ctx.font = "700 18px ui-monospace, monospace";
  ctx.fillText(String(dateStr || "").slice(0, 30), 18, 92);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapCanvasText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  let line = "";
  let lineNum = 0;
  const clipFit = (str) => {
    let s = str;
    while (s.length > 4 && ctx.measureText(s + "…").width > maxW) {
      s = s.slice(0, -1).trimEnd();
    }
    return s + "…";
  };
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lineNum * lineH);
      line = words[i];
      lineNum++;
      if (lineNum >= maxLines - 1) {
        const rest = [line, ...words.slice(i + 1)].join(" ");
        ctx.fillText(ctx.measureText(rest).width > maxW ? clipFit(rest) : rest, x, y + lineNum * lineH);
        return;
      }
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(ctx.measureText(line).width > maxW ? clipFit(line) : line, x, y + lineNum * lineH);
  }
}

/* ---------- 6 Procedural PBR 3D Sculptures on Museum Pedestals ---------- */
export const SCULPTURE_EXHIBITS = [
  {
    id: "sculpture:astrolabe",
    type: "sculpture",
    title: "Astrolabium von Timbuktu",
    subtitle: "3D-Skulptur · Mansa Musa & Gelehrsamkeit (ca. 1324)",
    dates: "ca. 1324",
    bio: "Symbol für die berühmte Gelehrtenstadt Timbuktu im westafrikanischen Mali-Reich, in der Hunderttausende Manuskripte zu Astronomie, Recht, Medizin und Mathematik entstanden.",
    relatedId: "person:01-mansa-musa",
  },
  {
    id: "sculpture:gps",
    type: "sculpture",
    title: "Orbitaler GPS-Globus",
    subtitle: "3D-Skulptur · Dr. Gladys West & Katherine Johnson",
    dates: "1960er–1980er",
    bio: "Würdigt die Satelliten-Geodäsie von Dr. Gladys West (Grundlage moderner GPS-Navigation) und die NASA-Apollo-Flugbahnberechnungen von Katherine Johnson.",
    relatedId: "person:15-gladys-west",
  },
  {
    id: "sculpture:benin",
    type: "sculpture",
    title: "Bronze-Medaillon von Benin",
    subtitle: "3D-Skulptur · Königreich Benin & Restitution",
    dates: "16.–19. Jh.",
    bio: "Hommage an die meisterhafte Wachsausschmelz-Bronzekunst der königlichen Gilden von Benin-Stadt und die internationale Rückgabe-Bewegung.",
    relatedId: "event:koenigreich-benin-und-bronzekunst",
  },
  {
    id: "sculpture:lantern",
    type: "sculpture",
    title: "Freiheits-Laterne & Nordstern",
    subtitle: "3D-Skulptur · Harriet Tubman & Underground Railroad",
    dates: "1849–1863",
    bio: "In dunklen Nächten führten der Nordstern und geheime Lichtzeichen versklavte Menschen entlang der Underground Railroad in die Freiheit.",
    relatedId: "person:03-harriet-tubman",
  },
  {
    id: "sculpture:vinyl",
    type: "sculpture",
    title: "Goldene Schallplatte der Freiheit",
    subtitle: "3D-Skulptur · Nina Simone & Sister Rosetta Tharpe",
    dates: "20. Jahrhundert",
    bio: "Musik als Kraft der Befreiung: Von Sister Rosetta Tharpes E-Gitarre bis zu Nina Simones und Miriam Makebas Liedern für Menschenrechte.",
    relatedId: "person:nina-simone",
  },
  {
    id: "sculpture:memorial",
    type: "sculpture",
    title: "Licht-Stele des Gedenkens",
    subtitle: "3D-Skulptur · 30 Mahnmale & Gedenk-Kapitel (FSK 0)",
    dates: "Erinnern heißt Verantwortung",
    bio: "Ein ruhiger Ort des würdevollen Erinnerns an die 30 Gedenk-Kapitel der Ausstellung — faktenbasiert, respektvoll und altersgerecht (FSK 0).",
    relatedId: "memorial:un-gedenktag-und-ark-of-return-mahnmal",
  },
];

function createSculptureModel(id) {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a74e, metalness: 0.85, roughness: 0.24 });
  const bronze = new THREE.MeshStandardMaterial({ color: 0x8f5b2d, metalness: 0.78, roughness: 0.34 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b2030, metalness: 0.35, roughness: 0.42 });
  const holo = new THREE.MeshStandardMaterial({ color: 0x5ed3c6, emissive: 0x1c6962, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 });
  const glow = new THREE.MeshStandardMaterial({ color: 0xffe09c, emissive: 0xe2a83c, emissiveIntensity: 1.0 });

  if (id === "sculpture:astrolabe") {
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 16, 64), gold);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.024, 14, 48), bronze);
    r2.rotation.y = 1.0;
    const r3 = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.02, 12, 48), holo);
    r3.rotation.x = 1.2;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), glow);
    g.add(r1, r2, r3, core);
    g.userData.spin = (t) => {
      r2.rotation.y = t * 0.6;
      r3.rotation.x = t * 0.8;
      core.rotation.y = -t;
    };
  } else if (id === "sculpture:gps") {
    const sph = new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 24), dark);
    const wire = new THREE.Mesh(new THREE.SphereGeometry(0.39, 18, 14), new THREE.MeshBasicMaterial({ color: 0x5ed3c6, wireframe: true, transparent: true, opacity: 0.35 }));
    const o1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.014, 10, 64), gold);
    o1.rotation.set(0.6, 0.2, 0);
    const o2 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.012, 10, 64), holo);
    o2.rotation.set(-0.7, 0.9, 0.2);
    g.add(sph, wire, o1, o2);
    g.userData.spin = (t) => {
      sph.rotation.y = t * 0.4;
      wire.rotation.y = t * 0.4;
      o1.rotation.z = t * 0.7;
      o2.rotation.z = -t * 0.55;
    };
  } else if (id === "sculpture:benin") {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.54, 0.1, 40), bronze);
    disc.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 14, 48), gold);
    const crest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), gold);
    crest.scale.set(1, 1.15, 0.45);
    crest.position.z = 0.08;
    g.add(disc, rim, crest);
    g.userData.spin = (t) => { g.rotation.y = t * 0.45; };
  } else if (id === "sculpture:lantern") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.1, 16), bronze);
    base.position.y = -0.4;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 8), gold);
    cap.position.y = 0.36;
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), glow);
    flame.scale.set(0.8, 1.4, 0.8);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), holo);
    star.position.y = 0.62;
    g.add(base, cap, flame, star);
    g.userData.spin = (t) => { g.rotation.y = t * 0.4; star.rotation.y = t * 1.3; };
  } else if (id === "sculpture:vinyl") {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.03, 48), dark);
    disc.rotation.x = Math.PI / 2.2;
    const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 32), gold);
    lbl.rotation.x = Math.PI / 2.2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.015, 10, 64), holo);
    ring.rotation.x = Math.PI / 3;
    g.add(disc, lbl, ring);
    g.userData.spin = (t) => { disc.rotation.y = t * 0.9; ring.rotation.z = -t * 0.5; };
  } else {
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.14), dark);
    pL.position.x = -0.22;
    const pR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.14), dark);
    pR.position.x = 0.22;
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.18), bronze);
    top.position.y = 0.46;
    const light = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 18), glow);
    g.add(pL, pR, top, light);
    g.userData.spin = (t) => { light.position.y = Math.sin(t * 2) * 0.05; g.rotation.y = t * 0.32; };
  }
  return g;
}

function latLonToVec3(lat, lon, r) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

/* ==========================================================================
   MAIN WALKABLE 3D GALLERY ENGINE CLASS
   ========================================================================== */
export class WalkableMuseumEngine {
  constructor(canvas, minimapCanvas, callbacks = {}) {
    this.canvas = canvas;
    this.minimapCanvas = minimapCanvas;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 140);
    this.eyeY = 1.68;

    this.textureLoader = new THREE.TextureLoader();
    this.textureCache = new Map();
    this.textureQueue = [];

    // Lighting rig (dynamically tuned per lighting preset)
    this.hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x7c7162, 1.05);
    this.dirLight = new THREE.DirectionalLight(0xfff4df, 1.0);
    this.dirLight.position.set(12, 22, 14);
    this.fillLight = new THREE.DirectionalLight(0xd9e8ff, 0.45);
    this.fillLight.position.set(-14, 12, -16);
    this.scene.add(this.hemiLight, this.dirLight, this.fillLight);

    this.spaceGroup = new THREE.Group();
    this.scene.add(this.spaceGroup);

    // Glowing MetaSteps Floor Footstep Target Ring
    this.stepRing = new THREE.Group();
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.36, 32),
      new THREE.MeshBasicMaterial({ color: 0xe2b463, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    outerRing.rotation.x = -Math.PI / 2;
    const innerDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.08, 20),
      new THREE.MeshBasicMaterial({ color: 0x5ed3c6, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    innerDot.rotation.x = -Math.PI / 2;
    this.stepRing.add(outerRing, innerDot);
    this.stepRing.position.y = 0.025;
    this.stepRing.visible = false;
    this.scene.add(this.stepRing);

    // Walkable Player Camera State
    this.pos = new THREE.Vector3(0, this.eyeY, 10);
    this.yaw = 0;
    this.pitch = 0;
    this.targetPos = null;
    this.targetYaw = null;
    this.targetPitch = null;
    this.bounds = { minX: -12, maxX: 12, minZ: -20, maxZ: 20 };
    this.wallRects = []; // For minimap drawing & soft obstacle hints

    // Interactive Scene Lists
    this.floorMesh = null;
    this.clickableMeshes = [];
    this.stops = []; // Ordered MetaSteps Story Path stops
    this.animatedObjects = [];
    this.currentStopIdx = 0;
    this.guidedPlaying = false;
    this.guidedTimer = 0;
    this.lightingMode = "daylight"; // active room lighting: 'daylight' | 'vernissage' | 'obsidian'
    this.userLightingMode = "daylight"; // user's explicit lighting preference
    this.spaceId = "people";

    // Input State
    this.keys = new Set();
    this.padMove = null;
    this.dragging = false;
    this.downX = 0;
    this.downY = 0;
    this.lastX = 0;
    this.lastY = 0;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.initEvents();
    this.resize();
    this.clock = new THREE.Clock();
    this.loop();
  }

  setLighting(mode, isUserOverride = false) {
    this.lightingMode = mode;
    if (isUserOverride) this.userLightingMode = mode;
    if (mode === "daylight") {
      this.scene.background = new THREE.Color(0xdce5f0);
      this.scene.fog = new THREE.Fog(0xdce5f0, 32, 84);
      this.hemiLight.color.setHex(0xffffff);
      this.hemiLight.groundColor.setHex(0x8c7b68);
      this.hemiLight.intensity = 1.2;
      this.dirLight.color.setHex(0xfff5e4);
      this.dirLight.intensity = 1.05;
      this.fillLight.color.setHex(0xd9e8ff);
      this.fillLight.intensity = 0.52;
      this.renderer.toneMappingExposure = 1.1;
    } else if (mode === "vernissage") {
      this.scene.background = new THREE.Color(0x1f1b17);
      this.scene.fog = new THREE.Fog(0x1f1b17, 26, 72);
      this.hemiLight.color.setHex(0xffe1b0);
      this.hemiLight.groundColor.setHex(0x3a2d21);
      this.hemiLight.intensity = 0.85;
      this.dirLight.color.setHex(0xffc97a);
      this.dirLight.intensity = 1.15;
      this.fillLight.color.setHex(0xffd2a0);
      this.fillLight.intensity = 0.42;
      this.renderer.toneMappingExposure = 1.04;
    } else {
      // obsidian night museum
      this.scene.background = new THREE.Color(0x090b12);
      this.scene.fog = new THREE.Fog(0x090b12, 22, 66);
      this.hemiLight.color.setHex(0xb8d4f0);
      this.hemiLight.groundColor.setHex(0x121622);
      this.hemiLight.intensity = 0.68;
      this.dirLight.color.setHex(0xffdfaa);
      this.dirLight.intensity = 0.95;
      this.fillLight.color.setHex(0x5ed3c6);
      this.fillLight.intensity = 0.4;
      this.renderer.toneMappingExposure = 1.0;
    }
  }

  clearSpace() {
    this.textureQueue = [];
    this.clickableMeshes = [];
    this.stops = [];
    this.animatedObjects = [];
    this.wallRects = [];
    this.floorMesh = null;
    while (this.spaceGroup.children.length) {
      const obj = this.spaceGroup.children[0];
      this.spaceGroup.remove(obj);
    }
  }

  /* ---------- Build Walkable 3D Exhibition Space ---------- */
  buildExhibitionSpace(spaceId, items, allStations = []) {
    this.clearSpace();
    this.spaceId = spaceId;
    this.currentStopIdx = 0;
    this.guidedPlaying = false;

    const isMemorial = spaceId === "memorials";
    const isRotunda = spaceId === "rotunda";

    // Default lighting tailored to the room's dignity without overwriting user's gallery preference
    if (isRotunda) this.setLighting("obsidian", false);
    else if (isMemorial) this.setLighting(this.userLightingMode === "obsidian" ? "obsidian" : "vernissage", false);
    else this.setLighting(this.userLightingMode, false);

    if (isRotunda) {
      this.buildRotundaSpace(allStations);
      return;
    }

    // Compute spacious architectural gallery hall dimensions from exhibit count
    // Outer left wall + outer right wall + central double-sided partition islands
    const count = items.length;
    const spacing = 3.15;
    const baysCount = Math.max(2, Math.ceil(count / 16));
    const hallHalfW = 10.5; // 21m wide museum hall
    const hallLen = Math.max(24, Math.ceil(count / 4) * spacing + 9);
    const hallHalfL = hallLen / 2;
    const wallH = 5.4;

    this.bounds = {
      minX: -hallHalfW + 1.15,
      maxX: hallHalfW - 1.15,
      minZ: -hallHalfL + 1.35,
      maxZ: hallHalfL - 1.35,
    };

    const wallColor = isMemorial ? 0x2a2e38 : spaceId === "events" ? 0xebe6dd : 0xf4f0e8;
    const floorStyle = isMemorial ? "slate" : spaceId === "jetztzeit" ? "marble" : "oak";

    // 1. Floor
    const floorTex = makeFloorTexture(floorStyle);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: floorStyle === "marble" ? 0.32 : 0.56,
      metalness: 0.06,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(hallHalfW * 2, hallLen), floorMat);
    floor.rotation.x = -Math.PI / 2;
    this.spaceGroup.add(floor);
    this.floorMesh = floor;

    // 2. Architectural Ceiling + Frosted Skylight Panels
    const ceilMat = new THREE.MeshStandardMaterial({ color: isMemorial ? 0x1b1f29 : 0xe9e4da, roughness: 0.9 });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(hallHalfW * 2, hallLen), ceilMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = wallH;
    this.spaceGroup.add(ceiling);

    const skylightMat = new THREE.MeshBasicMaterial({
      color: isMemorial ? 0x454f66 : 0xfffdf5,
    });
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x2b2f3c, metalness: 0.5, roughness: 0.4 });
    for (let z = -hallHalfL + 4; z <= hallHalfL - 4; z += 6.5) {
      const sky = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 2.8), skylightMat);
      sky.rotation.x = Math.PI / 2;
      sky.position.set(0, wallH - 0.03, z);
      this.spaceGroup.add(sky);

      const beam = new THREE.Mesh(new THREE.BoxGeometry(hallHalfW * 2, 0.24, 0.22), beamMat);
      beam.position.set(0, wallH - 0.12, z + 3.25);
      this.spaceGroup.add(beam);
    }

    // 3. Perimeter Walls + Baseboards
    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.86, metalness: 0.02 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x1d202b, roughness: 0.5, metalness: 0.3 });

    const addWall = (w, h, d, x, y, z, trackMinimap = true) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      mesh.position.set(x, y, z);
      this.spaceGroup.add(mesh);
      const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.18, d + 0.04), trimMat);
      base.position.set(x, 0.09, z);
      this.spaceGroup.add(base);
      if (trackMinimap) {
        this.wallRects.push({ x, z, w, d });
      }
    };

    // North (back), South (entrance), West (left), East (right)
    addWall(hallHalfW * 2, wallH, 0.35, 0, wallH / 2, -hallHalfL);
    addWall(hallHalfW * 2, wallH, 0.35, 0, wallH / 2, hallHalfL);
    addWall(0.35, wallH, hallLen, -hallHalfW, wallH / 2, 0);
    addWall(0.35, wallH, hallLen, hallHalfW, wallH / 2, 0);

    // Entrance Title Banner on the far North focal wall
    const spaceTitles = {
      people: ["HAUPTGALERIE · SAAL I", "56 Persönlichkeiten", "Porträts, Biografien & Zeitstrahlen der Schwarzen Geschichte"],
      events: ["ZEIT-GALERIE · SAAL II", "50 Historische Momente", "Meilensteine von 1235 bis heute im chronologischen Rundgang"],
      memorials: ["HALLE DES GEDENKENS · FSK 0", "30 Mahnmale & Gedenken", "Würdevolles, faktenbasiertes Erinnern ohne reißerische Bilder"],
      jetztzeit: ["GEGENWART-PAVILLON · SAAL IV", "44 Stimmen der Jetztzeit", "Zeitgenössische Perspektiven aus DACH & der Welt"],
    };
    const [kicker, mainT, subT] = spaceTitles[spaceId] || spaceTitles.people;
    const bannerTex = makeWallBannerTexture(kicker, mainT, subT, isMemorial);
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(6.6, 1.55),
      new THREE.MeshBasicMaterial({ map: bannerTex })
    );
    banner.position.set(0, 4.48, -hallHalfL + 0.24);
    this.spaceGroup.add(banner);

    // 4. Generate Wall Hanging Slots: Left Outer Wall + Right Outer Wall + Central Double-Sided Partition Walls
    const slots = [];
    const usableStartZ = hallHalfL - 4.4;
    const usableEndZ = -hallHalfL + 4.4;
    const usableLen = usableStartZ - usableEndZ;

    // Distribute ~half of exhibits on West/East outer walls, ~half on central gallery partition walls
    const outerSideCount = Math.ceil(count * 0.28);
    const leftCount = outerSideCount;
    const rightCount = Math.min(outerSideCount, Math.max(0, count - leftCount));
    const centerRem = Math.max(0, count - leftCount - rightCount);
    const centerLeftCount = Math.ceil(centerRem / 2);
    const centerRightCount = centerRem - centerLeftCount;

    // West outer wall (facing +X, walking from South entrance toward North)
    for (let i = 0; i < leftCount; i++) {
      const t = leftCount === 1 ? 0.5 : i / (leftCount - 1);
      const z = usableStartZ - t * usableLen;
      slots.push({
        pos: new THREE.Vector3(-hallHalfW + 0.24, 1.92, z),
        normal: new THREE.Vector3(1, 0, 0),
        rotY: Math.PI / 2,
      });
    }

    // Central island partition walls (split into architectural bays with walk-through passages!)
    if (centerRem > 0) {
      const bayCount = Math.max(2, Math.min(4, baysCount));
      const passageGap = 3.2;
      const totalBaySpan = usableLen - (bayCount - 1) * passageGap;
      const bayLen = Math.max(4.5, totalBaySpan / bayCount);
      const perBayLeft = Math.ceil(centerLeftCount / bayCount);
      const perBayRight = Math.ceil(centerRightCount / bayCount);

      let placedCL = 0;
      let placedCR = 0;

      for (let b = 0; b < bayCount; b++) {
        const bayCenterZ = usableStartZ - b * (bayLen + passageGap) - bayLen / 2;
        addWall(0.42, 3.85, bayLen, 0, 1.925, bayCenterZ);

        // West face of central partition (facing -X)
        const nL = Math.min(perBayLeft, centerLeftCount - placedCL);
        for (let k = 0; k < nL; k++) {
          const frac = nL === 1 ? 0.5 : (k + 0.5) / nL;
          const z = bayCenterZ + bayLen / 2 - frac * bayLen;
          slots.push({
            pos: new THREE.Vector3(-0.27, 1.92, z),
            normal: new THREE.Vector3(-1, 0, 0),
            rotY: -Math.PI / 2,
          });
          placedCL++;
        }

        // East face of central partition (facing +X)
        const nR = Math.min(perBayRight, centerRightCount - placedCR);
        for (let k = 0; k < nR; k++) {
          const frac = nR === 1 ? 0.5 : (k + 0.5) / nR;
          const z = bayCenterZ - bayLen / 2 + frac * bayLen;
          slots.push({
            pos: new THREE.Vector3(0.27, 1.92, z),
            normal: new THREE.Vector3(1, 0, 0),
            rotY: Math.PI / 2,
          });
          placedCR++;
        }
      }
    }

    // East outer wall (facing -X, walking back South)
    for (let i = 0; i < rightCount; i++) {
      const t = rightCount === 1 ? 0.5 : i / (rightCount - 1);
      const z = usableEndZ + t * usableLen;
      slots.push({
        pos: new THREE.Vector3(hallHalfW - 0.24, 1.92, z),
        normal: new THREE.Vector3(-1, 0, 0),
        rotY: -Math.PI / 2,
      });
    }

    // 5. Hang EVERY Exhibit as a 3D Framed Museum Artwork with Brass Frame, Plaque & Gallery Light
    const frameMat = new THREE.MeshStandardMaterial({
      color: isMemorial ? 0x6b5c48 : 0x201d1a,
      metalness: isMemorial ? 0.55 : 0.45,
      roughness: 0.36,
    });
    const innerGoldMat = new THREE.MeshStandardMaterial({
      color: 0xd4a44d,
      metalness: 0.82,
      roughness: 0.28,
    });
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x1a1d26, metalness: 0.6, roughness: 0.3 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0cc });

    const isPortraitGallery = spaceId === "people" || spaceId === "jetztzeit";
    const artW = isPortraitGallery ? 1.32 : 1.72;
    const artH = isPortraitGallery ? 1.68 : 1.24;

    const frameGeom = new THREE.BoxGeometry(artW + 0.14, artH + 0.14, 0.07);
    const matTrimGeom = new THREE.BoxGeometry(artW + 0.05, artH + 0.05, 0.08);
    const canvasGeom = new THREE.PlaneGeometry(artW, artH);
    const plaqueGeom = new THREE.PlaneGeometry(0.68, 0.22);
    const lampBarGeom = new THREE.BoxGeometry(0.56, 0.05, 0.16);

    items.forEach((item, idx) => {
      const slot = slots[idx];
      if (!slot) return;

      const artGroup = new THREE.Group();
      artGroup.position.copy(slot.pos);
      artGroup.rotation.y = slot.rotY;

      const frame = new THREE.Mesh(frameGeom, frameMat);
      const inner = new THREE.Mesh(matTrimGeom, innerGoldMat);
      artGroup.add(frame, inner);

      // Artwork surface (loads real local portrait/photo progressively, or crisp typography canvas)
      const imgUrl = item.portrait || item.photo || "";
      const title = item.name || item.title;
      const dateStr = item.dates || item.period || item.country || "";

      const placeholderTex = makeTypographyArtTexture(
        title,
        item.subtitle || item.role || item.location || "",
        dateStr,
        isMemorial ? "#8D99B5" : "#D4A44D"
      );
      const artMat = new THREE.MeshStandardMaterial({
        map: placeholderTex,
        roughness: 0.42,
        metalness: 0.04,
      });

      const artMesh = new THREE.Mesh(canvasGeom, artMat);
      artMesh.position.z = 0.046;
      artMesh.userData.exhibit = item;
      artMesh.userData.stopIndex = this.stops.length;
      artGroup.add(artMesh);
      this.clickableMeshes.push(artMesh);

      if (imgUrl) {
        this.enqueueTexture(imgUrl, artMat, idx < 16);
      }

      // Museum Wall Plaque directly beneath artwork
      const plaqueTex = makePlaqueTexture(title, dateStr);
      const plaque = new THREE.Mesh(plaqueGeom, new THREE.MeshBasicMaterial({ map: plaqueTex }));
      plaque.position.set(0, -(artH / 2 + 0.24), 0.02);
      artGroup.add(plaque);

      // Overhead Picture Light Bar
      const lamp = new THREE.Mesh(lampBarGeom, lampMat);
      lamp.position.set(0, artH / 2 + 0.26, 0.14);
      const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.035), bulbMat);
      bulb.rotation.x = Math.PI / 2;
      bulb.position.set(0, artH / 2 + 0.23, 0.16);
      artGroup.add(lamp, bulb);

      this.spaceGroup.add(artGroup);

      // Compute exact eye-level camera stand position 2.45m in front of the artwork
      const viewPos = slot.pos.clone().addScaledVector(slot.normal, 2.45);
      viewPos.y = this.eyeY;
      const viewYaw = Math.atan2(slot.pos.x - viewPos.x, slot.pos.z - viewPos.z) + Math.PI;

      this.stops.push({
        exhibit: item,
        artPos: slot.pos.clone(),
        viewPos,
        viewYaw,
        viewPitch: 0.03,
      });
    });

    // 6. Add Curated Museum Benches & 2 Central Illuminated 3D Sculpture Pedestals!
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x222633, roughness: 0.48, metalness: 0.2 });
    const legMat = new THREE.MeshStandardMaterial({ color: 0xc99a45, metalness: 0.8, roughness: 0.3 });
    const benchPositions = [
      [-5.2, 0],
      [5.2, 0],
      [-5.2, -hallHalfL * 0.45],
      [5.2, hallHalfL * 0.45],
    ];
    benchPositions.forEach(([bx, bz]) => {
      const bench = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 2.4), benchMat);
      seat.position.y = 0.48;
      const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.12), legMat);
      leg1.position.set(0, 0.21, -0.9);
      const leg2 = leg1.clone();
      leg2.position.z = 0.9;
      bench.add(seat, leg1, leg2);
      bench.position.set(bx, 0, bz);
      this.spaceGroup.add(bench);
    });

    // Place 2 signature 3D sculptures on museum pedestals at South & North focal points
    const pedSculptures =
      spaceId === "people"
        ? [SCULPTURE_EXHIBITS[0], SCULPTURE_EXHIBITS[1]]
        : spaceId === "events"
        ? [SCULPTURE_EXHIBITS[2], SCULPTURE_EXHIBITS[4]]
        : spaceId === "memorials"
        ? [SCULPTURE_EXHIBITS[5]]
        : [SCULPTURE_EXHIBITS[3]];

    pedSculptures.forEach((sc, i) => {
      const pz = i === 0 ? hallHalfL - 4.2 : -hallHalfL + 4.4;
      this.addPedestalSculpture(sc, 0, pz);
    });

    // Place visitor at the grand South gallery entrance looking into the sunlit hall
    this.pos.set(-4.6, this.eyeY, hallHalfL - 2.2);
    this.yaw = -0.18;
    this.pitch = 0;
    this.targetPos = null;
    this.targetYaw = null;
    this.targetPitch = null;
    this.camera.position.copy(this.pos);
    this.notifyStopChange();
  }

  /* ---------- Space 5: Walkable 3D Rotunda + Giant 136-Pin Globe + 6 Sculptures ---------- */
  buildRotundaSpace(allStations) {
    const radius = 14.5;
    this.bounds = { minX: -12.2, maxX: 12.2, minZ: -12.2, maxZ: 12.2 };

    // Circular polished floor
    const floorTex = makeFloorTexture("slate");
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 64),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.34, metalness: 0.22 })
    );
    floor.rotation.x = -Math.PI / 2;
    this.spaceGroup.add(floor);
    this.floorMesh = floor;

    // Architectural Circular Rotunda Wall + Glowing Dome Ring
    const rotWall = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 6.2, 48, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x131724, side: THREE.BackSide, roughness: 0.82 })
    );
    rotWall.position.y = 3.1;
    this.spaceGroup.add(rotWall);

    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius - 0.3, 0.08, 14, 96),
      new THREE.MeshBasicMaterial({ color: 0xe2b463 })
    );
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.y = 5.6;
    this.spaceGroup.add(haloRing);

    // Giant Central Walkable 3D Exhibition Globe (136 Glowing Clickable Pins!)
    const globeGroup = new THREE.Group();
    globeGroup.position.set(0, 2.55, 0);

    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 48, 36),
      new THREE.MeshStandardMaterial({ color: 0x151e34, metalness: 0.4, roughness: 0.52 })
    );
    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(2.12, 28, 20),
      new THREE.MeshBasicMaterial({ color: 0x5ed3c6, wireframe: true, transparent: true, opacity: 0.24 })
    );
    const eq = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.025, 14, 96),
      new THREE.MeshStandardMaterial({ color: 0xe2b463, metalness: 0.85, roughness: 0.2 })
    );
    eq.rotation.x = 1.2;
    globeGroup.add(earth, wire, eq);

    const pinGeo = new THREE.SphereGeometry(0.068, 10, 10);
    const mP = new THREE.MeshStandardMaterial({ color: 0xe2b463, emissive: 0xc28a26, emissiveIntensity: 0.8 });
    const mE = new THREE.MeshStandardMaterial({ color: 0x5ed3c6, emissive: 0x1d7a72, emissiveIntensity: 0.8 });
    const mM = new THREE.MeshStandardMaterial({ color: 0xd86a5e, emissive: 0x8f342c, emissiveIntensity: 0.7 });

    allStations.forEach((st) => {
      const [lat, lon] = st.coords || [0, 0];
      const mat = st.type === "person" ? mP : st.type === "event" ? mE : mM;
      const pin = new THREE.Mesh(pinGeo, mat);
      pin.position.copy(latLonToVec3(lat, lon, 2.16));
      pin.userData.exhibit = st;
      globeGroup.add(pin);
      this.clickableMeshes.push(pin);
    });

    this.spaceGroup.add(globeGroup);
    this.animatedObjects.push((t) => {
      globeGroup.rotation.y = t * 0.14;
      eq.rotation.z = t * 0.22;
    });

    // Place ALL 6 Interactive 3D Sculptures in a Majestic Circle around the Globe (open central sightline from entrance!)
    SCULPTURE_EXHIBITS.forEach((sc, i) => {
      const angle = (i / SCULPTURE_EXHIBITS.length) * Math.PI * 2 + Math.PI / 6;
      const sx = Math.sin(angle) * 7.6;
      const sz = Math.cos(angle) * 7.6;
      this.addPedestalSculpture(sc, sx, sz);
    });

    this.pos.set(0, this.eyeY, 11.2);
    this.yaw = 0;
    this.pitch = 0.06;
    this.targetPos = null;
    this.targetYaw = null;
    this.targetPitch = null;
    this.notifyStopChange();
  }

  addPedestalSculpture(sc, x, z) {
    const pedGroup = new THREE.Group();
    pedGroup.position.set(x, 0, z);

    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 1.05, 1.15),
      new THREE.MeshStandardMaterial({ color: 0x1a1e2a, roughness: 0.4, metalness: 0.25 })
    );
    plinth.position.y = 0.525;
    const goldTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.05, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xd9a74e, metalness: 0.85, roughness: 0.25 })
    );
    goldTop.position.y = 1.07;

    const model = createSculptureModel(sc.id);
    model.position.y = 1.78;

    // Invisible click hitbox around sculpture for effortless clicking
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.5, 1.3),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 1.78;
    hit.userData.exhibit = sc;
    hit.userData.stopIndex = this.stops.length;

    const plaqueTex = makePlaqueTexture(sc.title, sc.dates);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.24),
      new THREE.MeshBasicMaterial({ map: plaqueTex })
    );
    plaque.position.set(0, 0.72, 0.59);

    pedGroup.add(plinth, goldTop, model, hit, plaque);
    this.spaceGroup.add(pedGroup);
    this.clickableMeshes.push(hit);

    if (model.userData.spin) {
      this.animatedObjects.push(model.userData.spin);
    }

    const viewPos = new THREE.Vector3(x, this.eyeY, z + 2.75);
    const viewYaw = 0;
    this.stops.push({
      exhibit: sc,
      artPos: new THREE.Vector3(x, 1.75, z),
      viewPos,
      viewYaw,
      viewPitch: 0.02,
    });
  }

  /* ---------- Progressive Texture Streaming (Instant Load + 60 FPS) ---------- */
  enqueueTexture(url, material, priority = false) {
    if (this.textureCache.has(url)) {
      material.map = this.textureCache.get(url);
      material.needsUpdate = true;
      return;
    }
    const job = { url, material };
    if (priority) this.textureQueue.unshift(job);
    else this.textureQueue.push(job);
  }

  processTextureQueue() {
    let budget = 2;
    while (budget > 0 && this.textureQueue.length > 0) {
      const job = this.textureQueue.shift();
      if (this.textureCache.has(job.url)) {
        job.material.map = this.textureCache.get(job.url);
        job.material.needsUpdate = true;
        continue;
      }
      budget--;
      this.textureLoader.load(
        job.url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
          this.textureCache.set(job.url, tex);
          job.material.map = tex;
          job.material.needsUpdate = true;
        },
        undefined,
        () => {}
      );
    }
  }

  /* ---------- Story Path & Smooth Teleport / Glide ---------- */
  glideToStop(index, openDrawer = false) {
    if (!this.stops.length) return;
    const i = ((index % this.stops.length) + this.stops.length) % this.stops.length;
    this.currentStopIdx = i;
    const stop = this.stops[i];
    this.targetPos = stop.viewPos.clone();
    this.targetYaw = stop.viewYaw;
    this.targetPitch = stop.viewPitch;
    this.notifyStopChange();
    if (openDrawer && this.callbacks.onOpenExhibit) {
      this.callbacks.onOpenExhibit(stop.exhibit, i);
    }
  }

  glideToExhibitId(id, openDrawer = true) {
    const idx = this.stops.findIndex((s) => s.exhibit.id === id);
    if (idx >= 0) {
      this.glideToStop(idx, openDrawer);
      return true;
    }
    return false;
  }

  toggleGuidedTour() {
    this.guidedPlaying = !this.guidedPlaying;
    this.guidedTimer = 0;
    if (this.guidedPlaying) {
      this.glideToStop(this.currentStopIdx, false);
    }
    return this.guidedPlaying;
  }

  notifyStopChange() {
    if (this.callbacks.onStopChange && this.stops[this.currentStopIdx]) {
      this.callbacks.onStopChange(this.currentStopIdx, this.stops.length, this.stops[this.currentStopIdx].exhibit);
    }
  }

  /* ---------- Input: Mouse Drag Look · Click Floor to Walk · Click Artwork · WASD ---------- */
  initEvents() {
    const vp = this.canvas.parentElement;

    this.canvas.addEventListener("pointerdown", (e) => {
      this.dragging = true;
      this.downX = this.lastX = e.clientX;
      this.downY = this.lastY = e.clientY;
      vp.classList.add("is-dragging");
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener("pointermove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.dragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        if (Math.hypot(e.clientX - this.downX, e.clientY - this.downY) > 4) {
          this.targetYaw = null;
          this.targetPitch = null;
          this.guidedPlaying = false;
        }
        this.yaw += dx * 0.0042;
        this.pitch = Math.max(-0.55, Math.min(0.55, this.pitch + dy * 0.0032));
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        return;
      }

      // Hover raycast: highlight artworks or show glowing MetaSteps floor step-ring!
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const artHits = this.raycaster.intersectObjects(this.clickableMeshes, false);
      if (artHits.length && artHits[0].distance < 26) {
        const ex = artHits[0].object.userData.exhibit;
        vp.classList.add("is-hover-art");
        this.stepRing.visible = false;
        if (this.callbacks.onHoverExhibit) {
          this.callbacks.onHoverExhibit(ex, e.clientX, e.clientY);
        }
        return;
      }

      vp.classList.remove("is-hover-art");
      if (this.callbacks.onHoverExhibit) this.callbacks.onHoverExhibit(null);

      if (this.floorMesh) {
        const floorHits = this.raycaster.intersectObject(this.floorMesh, false);
        if (floorHits.length && floorHits[0].distance < 28) {
          const pt = floorHits[0].point;
          this.stepRing.position.set(
            Math.max(this.bounds.minX, Math.min(this.bounds.maxX, pt.x)),
            0.025,
            Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, pt.z))
          );
          this.stepRing.visible = true;
        } else {
          this.stepRing.visible = false;
        }
      }
    });

    this.canvas.addEventListener("pointerup", (e) => {
      const moved = Math.hypot(e.clientX - this.downX, e.clientY - this.downY);
      this.dragging = false;
      vp.classList.remove("is-dragging");
      if (moved > 8) return;

      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      // 1. Clicked an artwork or 3D sculpture? Glide directly in front & open Curator Drawer!
      const artHits = this.raycaster.intersectObjects(this.clickableMeshes, false);
      if (artHits.length && artHits[0].distance < 32) {
        const obj = artHits[0].object;
        this.guidedPlaying = false;
        if (typeof obj.userData.stopIndex === "number") {
          this.glideToStop(obj.userData.stopIndex, true);
        } else if (obj.userData.exhibit && this.callbacks.onOpenExhibit) {
          this.callbacks.onOpenExhibit(obj.userData.exhibit, this.currentStopIdx);
        }
        return;
      }

      // 2. Clicked the gallery floor? Walk smoothly to that MetaSteps waypoint!
      if (this.floorMesh) {
        const floorHits = this.raycaster.intersectObject(this.floorMesh, false);
        if (floorHits.length && floorHits[0].distance < 35) {
          const pt = floorHits[0].point;
          this.guidedPlaying = false;
          this.targetPos = new THREE.Vector3(
            Math.max(this.bounds.minX, Math.min(this.bounds.maxX, pt.x)),
            this.eyeY,
            Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, pt.z))
          );
          this.targetYaw = null;
          this.targetPitch = null;
        }
      }
    });

    // Keyboard WASD / Arrow walking
    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        this.keys.add(e.code);
        this.targetPos = null;
        this.targetYaw = null;
        this.guidedPlaying = false;
      }
    });
    window.addEventListener("keyup", (e) => this.keys.delete(e.code));

    // Mini-Map Click to Teleport/Walk
    this.minimapCanvas?.addEventListener("click", (e) => {
      const rect = this.minimapCanvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const nz = (e.clientY - rect.top) / rect.height;
      const wx = this.bounds.minX + nx * (this.bounds.maxX - this.bounds.minX);
      const wz = this.bounds.minZ + nz * (this.bounds.maxZ - this.bounds.minZ);
      this.guidedPlaying = false;
      this.targetPos = new THREE.Vector3(wx, this.eyeY, wz);
      this.targetYaw = null;
    });

    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    const w = Math.max(100, window.innerWidth);
    const h = Math.max(100, window.innerHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /* ---------- Live 2D Floorplan Mini-Map Renderer ---------- */
  drawMinimap() {
    const c = this.minimapCanvas;
    if (!c) return;
    const ctx = c.getContext("2d");
    const w = c.width;
    const h = c.height;
    ctx.clearRect(0, 0, w, h);

    const spanX = Math.max(1, this.bounds.maxX - this.bounds.minX + 2.4);
    const spanZ = Math.max(1, this.bounds.maxZ - this.bounds.minZ + 2.6);
    const mapX = (wx) => ((wx - (this.bounds.minX - 1.2)) / spanX) * (w - 16) + 8;
    const mapZ = (wz) => ((wz - (this.bounds.minZ - 1.3)) / spanZ) * (h - 16) + 8;

    // Room floor outline
    ctx.strokeStyle = "rgba(226, 180, 99, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Central partition walls
    ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
    for (const wr of this.wallRects) {
      if (Math.abs(wr.x) < 1 && wr.w < 2) {
        const px = mapX(wr.x - wr.w / 2);
        const pz = mapZ(wr.z - wr.d / 2);
        const pw = Math.max(2, (wr.w / spanX) * (w - 16));
        const pd = Math.max(4, (wr.d / spanZ) * (h - 16));
        ctx.fillRect(px, pz, pw, pd);
      }
    }

    // All artwork stop dots
    this.stops.forEach((st, idx) => {
      ctx.fillStyle = idx === this.currentStopIdx ? "#5ED3C6" : "rgba(226, 180, 99, 0.65)";
      ctx.beginPath();
      ctx.arc(mapX(st.artPos.x), mapZ(st.artPos.z), idx === this.currentStopIdx ? 3.2 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    });

    // Player live viewing cone + glowing dot
    const px = mapX(this.pos.x);
    const pz = mapZ(this.pos.z);
    const dirX = -Math.sin(this.yaw);
    const dirZ = -Math.cos(this.yaw);

    ctx.fillStyle = "rgba(94, 211, 198, 0.26)";
    ctx.beginPath();
    ctx.moveTo(px, pz);
    const ang = Math.atan2(dirZ, dirX);
    ctx.arc(px, pz, 18, ang - 0.5, ang + 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#5ED3C6";
    ctx.beginPath();
    ctx.arc(px, pz, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---------- Main 60 FPS Render & Movement Loop ---------- */
  loop() {
    requestAnimationFrame(() => this.loop());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.processTextureQueue();

    // Free Walking (WASD / Arrows / On-Screen Walk Pad)
    const speed = 5.2 * dt;
    const rotSpeed = 1.9 * dt;
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    if (this.keys.has("KeyW") || this.keys.has("ArrowUp") || this.padMove === "forward") {
      this.pos.x += fwdX * speed;
      this.pos.z += fwdZ * speed;
    }
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown") || this.padMove === "backward") {
      this.pos.x -= fwdX * speed;
      this.pos.z -= fwdZ * speed;
    }
    if (this.keys.has("KeyA")) {
      this.pos.x -= rightX * speed;
      this.pos.z -= rightZ * speed;
    }
    if (this.keys.has("KeyD")) {
      this.pos.x += rightX * speed;
      this.pos.z += rightZ * speed;
    }
    if (this.keys.has("ArrowLeft") || this.padMove === "left") {
      this.yaw += rotSpeed;
    }
    if (this.keys.has("ArrowRight") || this.padMove === "right") {
      this.yaw -= rotSpeed;
    }

    // Guided Story Path Autopilot
    if (this.guidedPlaying && this.stops.length > 1) {
      this.guidedTimer += dt;
      if (this.guidedTimer > 5.5) {
        this.guidedTimer = 0;
        this.glideToStop(this.currentStopIdx + 1, false);
      }
    }

    // Smooth Glide toward clicked floor waypoint or artwork view position
    if (this.targetPos) {
      this.pos.lerp(this.targetPos, Math.min(1, dt * 4.5));
      if (this.pos.distanceTo(this.targetPos) < 0.04) {
        this.pos.copy(this.targetPos);
        this.targetPos = null;
      }
    }
    if (this.targetYaw !== null) {
      let diff = this.targetYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 5.2);
      if (Math.abs(diff) < 0.008) {
        this.yaw = this.targetYaw;
        this.targetYaw = null;
      }
    }
    if (this.targetPitch !== null) {
      this.pitch += (this.targetPitch - this.pitch) * Math.min(1, dt * 5.2);
      if (Math.abs(this.targetPitch - this.pitch) < 0.005) {
        this.pitch = this.targetPitch;
        this.targetPitch = null;
      }
    }

    // Clamp player inside architectural bounds
    this.pos.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.pos.x));
    this.pos.z = Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, this.pos.z));
    this.pos.y = this.eyeY;

    // Apply camera transform
    this.camera.position.copy(this.pos);
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;

    // Animate 3D sculptures & central globe
    for (const fn of this.animatedObjects) {
      fn(elapsed);
    }

    this.renderer.render(this.scene, this.camera);
    this.drawMinimap();
  }
}
