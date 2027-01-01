/* ==========================================================================
   MuseumBHM 3D Spaces — Realistic Walkable Virtual Museum Engine (Three.js r170)
   100% Local · Authentic Gallery Architecture · Rich Side Info-Tafeln
   2-Step Interaction (Artwork -> Stand in Front · Info-Tafel -> Split Overlay)
   Walkable 3D Audio-Guide Companion & Floor Trail
   ========================================================================== */

import * as THREE from "../vendor/three.module.min.js";

/* ---------- Procedural High-Detail Architectural Textures ---------- */
function makeFloorTexture(style = "oak") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  if (style === "oak") {
    ctx.fillStyle = "#B68F62";
    ctx.fillRect(0, 0, 512, 512);
    const plankH = 32;
    const plankW = 128;
    for (let row = 0; row < 16; row++) {
      const offset = (row % 2) * 64;
      for (let col = -1; col < 5; col++) {
        const x = col * plankW + offset;
        const y = row * plankH;
        const shade = ((row * 17 + col * 31) & 15) - 7;
        ctx.fillStyle = `rgb(${176 + shade}, ${137 + shade}, ${94 + shade})`;
        ctx.fillRect(x, y, plankW - 2, plankH - 1.5);
        // Subtle natural wood grain
        ctx.fillStyle = "rgba(75, 48, 22, 0.08)";
        ctx.fillRect(x + 6, y + 8, plankW - 14, 1.5);
        ctx.fillRect(x + 12, y + 19, plankW - 24, 1.5);
        ctx.strokeStyle = "rgba(62, 40, 18, 0.24)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, plankW, plankH);
      }
    }
  } else if (style === "marble") {
    ctx.fillStyle = "#E6E3DC";
    ctx.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const s = ((r + col) % 2) * 6;
        ctx.fillStyle = `rgb(${228 - s}, ${225 - s}, ${218 - s})`;
        ctx.fillRect(col * 128 + 1, r * 128 + 1, 126, 126);
        ctx.strokeStyle = "rgba(155, 148, 136, 0.28)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(col * 128 + 14, r * 128 + 24);
        ctx.bezierCurveTo(
          col * 128 + 54,
          r * 128 + 62,
          col * 128 + 78,
          r * 128 + 38,
          col * 128 + 112,
          r * 128 + 104
        );
        ctx.stroke();
      }
    }
  } else {
    // Calm dark museum slate for Gedenkhalle (FSK 0)
    ctx.fillStyle = "#262B35";
    ctx.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const s = ((r * 5 + col * 3) % 3) * 4;
        ctx.fillStyle = `rgb(${37 + s}, ${42 + s}, ${52 + s})`;
        ctx.fillRect(col * 128 + 2, r * 128 + 2, 124, 124);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWallTexture(baseHex = "#F4F0E8", dark = false) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle architectural gallery plaster micro-grain
  for (let i = 0; i < 1600; i++) {
    const x = (i * 97) % 256;
    const y = (i * 53) % 256;
    ctx.fillStyle = dark
      ? (i % 2 === 0 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.04)")
      : (i % 2 === 0 ? "rgba(255,255,255,0.16)" : "rgba(110,98,82,0.035)");
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSpotlightWashTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(128, 36, 10, 128, 128, 130);
  grad.addColorStop(0, "rgba(255, 240, 206, 0.36)");
  grad.addColorStop(0.55, "rgba(255, 232, 188, 0.12)");
  grad.addColorStop(1, "rgba(255, 232, 188, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWallBannerTexture(kicker, title, subtitle, dark = false) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 280;
  const ctx = c.getContext("2d");

  ctx.fillStyle = dark ? "#171B24" : "#F8F5EE";
  ctx.fillRect(0, 0, 1024, 280);
  ctx.strokeStyle = "#C99A45";
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, 996, 252);

  ctx.fillStyle = "#B88735";
  ctx.font = "700 22px ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.fillText(kicker.toUpperCase(), 512, 76);

  ctx.fillStyle = dark ? "#F7F4EC" : "#161925";
  ctx.font = "700 54px Georgia, serif";
  ctx.fillText(title, 512, 152);

  ctx.fillStyle = dark ? "#C4BEB2" : "#4E5365";
  ctx.font = "500 24px system-ui, sans-serif";
  ctx.fillText(subtitle, 512, 214);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWelcomeLecternTexture(roomName, countText, dark = false) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 420;
  const ctx = c.getContext("2d");

  ctx.fillStyle = dark ? "#151923" : "#FAF7F0";
  ctx.fillRect(0, 0, 640, 420);
  ctx.fillStyle = "#C99A45";
  ctx.fillRect(0, 0, 640, 10);
  ctx.strokeStyle = "rgba(198, 154, 69, 0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 22, 612, 384);

  ctx.textAlign = "left";
  ctx.fillStyle = "#B58532";
  ctx.font = "700 20px ui-monospace, monospace";
  ctx.fillText("MUSEUMBHM · BESUCHER-ORIENTIERUNG", 36, 68);

  ctx.fillStyle = dark ? "#F7F4EC" : "#161925";
  ctx.font = "700 38px Georgia, serif";
  ctx.fillText(roomName, 36, 122);

  ctx.fillStyle = dark ? "#B8B2A6" : "#4E5365";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillText(countText, 36, 162);

  ctx.fillStyle = dark ? "rgba(255,255,255,0.08)" : "rgba(22,25,37,0.06)";
  ctx.fillRect(36, 190, 568, 2);

  const tips = [
    "1. Klick auf ein Bild → Du trittst direkt davor",
    "2. Klick auf die Infotafel rechts → Ganze Geschichte & Quellen",
    "3. Klick auf den Boden → Frei durch den Saal wandern",
    "4. Audio-Tour starten → Dein Guide führt dich zu jedem Werk",
  ];
  ctx.fillStyle = dark ? "#E8E3D9" : "#222634";
  ctx.font = "500 21px system-ui, sans-serif";
  tips.forEach((line, idx) => {
    ctx.fillText(line, 36, 236 + idx * 38);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloorSignTexture(text, dark = false) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = dark ? "rgba(226, 180, 99, 0.28)" : "rgba(22, 25, 37, 0.28)";
  ctx.font = "700 24px ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.fillText(text, 256, 74);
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
  ctx.arc(256, 224, 84, 0, Math.PI * 2);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.stroke();

  const words = String(title || "BM")
    .replace(/\b(Dr\.|Prof\.|Mag\.)\s*/gi, "")
    .trim()
    .split(/[\s-]+/);
  const init =
    words.length >= 2
      ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
      : String(title || "BM").slice(0, 2).toUpperCase();

  ctx.fillStyle = "#F7F4EC";
  ctx.font = "700 62px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(init, 256, 246);

  ctx.fillStyle = accent;
  ctx.font = "700 21px ui-monospace, monospace";
  ctx.fillText(String(badge || "").slice(0, 26), 256, 362);

  ctx.fillStyle = "#F7F4EC";
  ctx.font = "700 28px Georgia, serif";
  wrapCanvasText(ctx, title, 256, 418, 380, 34, 3);

  ctx.fillStyle = "#B8B2A6";
  ctx.font = "500 19px system-ui, sans-serif";
  wrapCanvasText(ctx, sub, 256, 536, 380, 26, 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------- Rich High-Res Museum Wall Info-Tafel (with preview text & click hint!) ---------- */
function makeRichPlaqueTexture(item, dark = false) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 420;
  const ctx = c.getContext("2d");

  // Warm museum card background
  ctx.fillStyle = dark ? "#1A1E2A" : "#FAF7F0";
  ctx.fillRect(0, 0, 640, 420);

  // Left vertical gold accent bar & crisp museum border
  ctx.fillStyle = "#C99A45";
  ctx.fillRect(0, 0, 12, 420);
  ctx.strokeStyle = dark ? "rgba(226, 180, 99, 0.55)" : "rgba(176, 134, 58, 0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 636, 416);

  const title = item.name || item.title || "";
  const kicker = `${item.category || item.region || "EXPONAT"} · ${item.dates || item.period || item.country || ""}`.trim();
  const preview =
    item.subtitle ||
    item.role ||
    item.bio ||
    item.narrative ||
    item.summary ||
    "";
  const shortBio = item.bio || item.narrative || item.summary || "";
  const teaser =
    preview && shortBio && preview !== shortBio
      ? `${preview} — ${shortBio}`
      : preview || shortBio;

  ctx.textAlign = "left";
  ctx.fillStyle = dark ? "#E2B463" : "#8A611C";
  ctx.font = "700 20px ui-monospace, monospace";
  ctx.fillText(kicker.toUpperCase().slice(0, 38), 32, 46);

  ctx.fillStyle = dark ? "#F7F4EC" : "#151824";
  ctx.font = "700 34px Georgia, serif";
  const titleLines = wrapCanvasTextLeft(ctx, title, 32, 92, 576, 40, 2);

  // Divider line
  const divY = 92 + titleLines * 40 + 6;
  ctx.fillStyle = dark ? "rgba(226, 180, 99, 0.3)" : "rgba(21, 24, 36, 0.14)";
  ctx.fillRect(32, divY, 576, 2);

  // Teaser info right on the museum plaque ("wo schon bissi infos sind")
  ctx.fillStyle = dark ? "#D5D0C5" : "#34394A";
  ctx.font = "500 22px system-ui, sans-serif";
  wrapCanvasTextLeft(ctx, teaser, 32, divY + 36, 576, 30, 4);

  // Bottom visitor action hint bar
  ctx.fillStyle = dark ? "rgba(226, 180, 99, 0.18)" : "rgba(201, 154, 69, 0.16)";
  ctx.fillRect(28, 344, 584, 52);
  ctx.strokeStyle = "rgba(201, 154, 69, 0.65)";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 344, 584, 52);

  ctx.textAlign = "center";
  ctx.fillStyle = dark ? "#F5D084" : "#6B4910";
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillText("ℹ  Infotafel klicken · Ganze Geschichte & Quellen →", 320, 376);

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

function wrapCanvasTextLeft(ctx, text, x, y, maxW, lineH, maxLines) {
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
        return lineNum + 1;
      }
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(ctx.measureText(line).width > maxW ? clipFit(line) : line, x, y + lineNum * lineH);
    return lineNum + 1;
  }
  return 1;
}

/* ---------- Aspect-Preserving Cover Crop Texture Helper (No Squished Portraits!) ---------- */
function makeCoverImageTexture(img, targetW, targetH) {
  const cw = targetW >= targetH ? 640 : 512;
  const ch = Math.round(cw * (targetH / targetW));
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext("2d");

  const iw = img.naturalWidth || img.width || cw;
  const ih = img.naturalHeight || img.height || ch;
  const targetRatio = cw / ch;
  const imgRatio = iw / ih;

  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (imgRatio > targetRatio) {
    sw = ih * targetRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / targetRatio;
    // Keep faces nicely framed in the upper third for portraits!
    sy = (ih - sh) * 0.2;
  }

  ctx.fillStyle = "#181B24";
  ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 160);
    this.eyeY = 1.66;

    this.textureCache = new Map();
    this.textureQueue = [];
    this.spotlightWashTex = makeSpotlightWashTexture();

    // Museum Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x7c7162, 1.15);
    this.dirLight = new THREE.DirectionalLight(0xfff4df, 1.02);
    this.dirLight.position.set(14, 24, 16);
    this.fillLight = new THREE.DirectionalLight(0xd9e8ff, 0.48);
    this.fillLight.position.set(-14, 14, -18);
    this.scene.add(this.hemiLight, this.dirLight, this.fillLight);

    this.spaceGroup = new THREE.Group();
    this.scene.add(this.spaceGroup);

    // Glowing Floor Footstep Target Ring (when clicking floor to walk)
    this.stepRing = new THREE.Group();
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(0.26, 0.34, 32),
      new THREE.MeshBasicMaterial({ color: 0xe2b463, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    outerRing.rotation.x = -Math.PI / 2;
    const innerDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.075, 20),
      new THREE.MeshBasicMaterial({ color: 0x5ed3c6, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    innerDot.rotation.x = -Math.PI / 2;
    this.stepRing.add(outerRing, innerDot);
    this.stepRing.position.y = 0.025;
    this.stepRing.visible = false;
    this.scene.add(this.stepRing);

    // 3D Museum Audio-Guide Companion (warm brass/light beacon + floor guide trail)
    this.guideGroup = new THREE.Group();
    const guideHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.42, 32),
      new THREE.MeshBasicMaterial({ color: 0xe2b463, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    guideHalo.rotation.x = -Math.PI / 2;
    guideHalo.position.y = 0.03;

    const guideCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 1),
      new THREE.MeshStandardMaterial({
        color: 0xffe29e,
        emissive: 0xd99b32,
        emissiveIntensity: 0.85,
        metalness: 0.6,
        roughness: 0.2,
      })
    );
    guideCore.position.y = 1.48;

    const guideRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.016, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0xd9a74e, metalness: 0.85, roughness: 0.25 })
    );
    guideRing.position.y = 1.48;

    this.guideCore = guideCore;
    this.guideRing = guideRing;
    this.guideHalo = guideHalo;
    this.guideGroup.add(guideHalo, guideCore, guideRing);
    this.guideGroup.visible = false;
    this.scene.add(this.guideGroup);

    // Floor Step Trail Dots for Audio Guide Walkthrough
    this.guideTrailDots = [];
    const trailMat = new THREE.MeshBasicMaterial({
      color: 0xe2b463,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.62,
    });
    for (let i = 0; i < 6; i++) {
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), trailMat);
      dot.rotation.x = -Math.PI / 2;
      dot.position.y = 0.022;
      dot.visible = false;
      this.scene.add(dot);
      this.guideTrailDots.push(dot);
    }
    this.guideTargetPos = null;

    // Walkable Player Camera State
    this.pos = new THREE.Vector3(0, this.eyeY, 10);
    this.yaw = 0;
    this.pitch = 0;
    this.targetPos = null;
    this.targetYaw = null;
    this.targetPitch = null;
    this.bounds = { minX: -12, maxX: 12, minZ: -20, maxZ: 20 };
    this.wallRects = [];
    this.floorStyle = "oak";

    // Interactive Scene Lists
    this.floorMesh = null;
    this.clickableMeshes = [];
    this.stops = [];
    this.animatedObjects = [];
    this.currentStopIdx = 0;
    this.guidedPlaying = false;
    this.guidedTimer = 0;
    this.lightingMode = "daylight";
    this.userLightingMode = "daylight";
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
      this.scene.fog = new THREE.Fog(0xdce5f0, 38, 105);
      this.hemiLight.color.setHex(0xffffff);
      this.hemiLight.groundColor.setHex(0x8c7b68);
      this.hemiLight.intensity = 1.22;
      this.dirLight.color.setHex(0xfff5e4);
      this.dirLight.intensity = 1.05;
      this.fillLight.color.setHex(0xd9e8ff);
      this.fillLight.intensity = 0.52;
      this.renderer.toneMappingExposure = 1.1;
    } else if (mode === "vernissage") {
      this.scene.background = new THREE.Color(0x1f1b17);
      this.scene.fog = new THREE.Fog(0x1f1b17, 30, 88);
      this.hemiLight.color.setHex(0xffe1b0);
      this.hemiLight.groundColor.setHex(0x3a2d21);
      this.hemiLight.intensity = 0.88;
      this.dirLight.color.setHex(0xffc97a);
      this.dirLight.intensity = 1.15;
      this.fillLight.color.setHex(0xffd2a0);
      this.fillLight.intensity = 0.44;
      this.renderer.toneMappingExposure = 1.05;
    } else {
      this.scene.background = new THREE.Color(0x0b0e16);
      this.scene.fog = new THREE.Fog(0x0b0e16, 26, 80);
      this.hemiLight.color.setHex(0xb8d4f0);
      this.hemiLight.groundColor.setHex(0x141926);
      this.hemiLight.intensity = 0.72;
      this.dirLight.color.setHex(0xffdfaa);
      this.dirLight.intensity = 0.96;
      this.fillLight.color.setHex(0x9ec5e6);
      this.fillLight.intensity = 0.36;
      this.renderer.toneMappingExposure = 1.02;
    }
  }

  clearSpace() {
    this.textureQueue = [];
    this.clickableMeshes = [];
    this.stops = [];
    this.animatedObjects = [];
    this.wallRects = [];
    this.floorMesh = null;
    this.clearGuideCompanion();
    while (this.spaceGroup.children.length) {
      const obj = this.spaceGroup.children[0];
      this.spaceGroup.remove(obj);
    }
  }

  /* ---------- Architectural Museum Props (Plants, Benches, Stanchions, Lectern) ---------- */
  addMuseumPlant(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.28, 0.62, 16),
      new THREE.MeshStandardMaterial({ color: 0x3b3835, roughness: 0.72, metalness: 0.08 })
    );
    pot.position.y = 0.31;

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.025, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0xc99a45, metalness: 0.78, roughness: 0.3 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.62;

    const soil = new THREE.Mesh(
      new THREE.CircleGeometry(0.33, 14),
      new THREE.MeshStandardMaterial({ color: 0x2b221a, roughness: 0.95 })
    );
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = 0.59;

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.05, 0.72, 8),
      new THREE.MeshStandardMaterial({ color: 0x4b3826, roughness: 0.85 })
    );
    stem.position.y = 0.92;

    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x2f5a3c, roughness: 0.68 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x3c6f4a, roughness: 0.62 });
    const crownPositions = [
      [0, 1.48, 0, 0.34],
      [-0.22, 1.32, 0.14, 0.26],
      [0.24, 1.36, -0.1, 0.27],
      [0.08, 1.24, 0.24, 0.23],
      [-0.16, 1.28, -0.2, 0.24],
    ];
    crownPositions.forEach(([lx, ly, lz, r], idx) => {
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), idx % 2 === 0 ? leafMat1 : leafMat2);
      leaf.position.set(lx, ly, lz);
      leaf.scale.set(1, 0.86, 1);
      group.add(leaf);
    });

    group.add(pot, rim, soil, stem);
    this.spaceGroup.add(group);
  }

  addMuseumBench(x, z, rotY = 0) {
    const bench = new THREE.Group();
    bench.position.set(x, 0, z);
    bench.rotation.y = rotY;

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1d, roughness: 0.52, metalness: 0.12 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x242731, roughness: 0.44, metalness: 0.08 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc99a45, metalness: 0.82, roughness: 0.28 });

    // Walnut plinth frame + tufted leather cushion
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 2.5), woodMat);
    frame.position.y = 0.42;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.11, 2.42), leatherMat);
    cushion.position.y = 0.51;

    // Subtle cushion seams
    [-0.6, 0, 0.6].forEach((sz) => {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.012, 0.018), woodMat);
      seam.position.set(0, 0.568, sz);
      bench.add(seam);
    });

    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.38, 0.08), brassMat);
    leg1.position.set(0, 0.19, -0.96);
    const leg2 = leg1.clone();
    leg2.position.z = 0.96;

    bench.add(frame, cushion, leg1, leg2);
    this.spaceGroup.add(bench);
  }

  addVelvetStanchionPair(x1, z1, x2, z2) {
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a44d, metalness: 0.85, roughness: 0.24 });
    const cordMat = new THREE.MeshStandardMaterial({ color: 0x7c1f24, roughness: 0.65 });

    [
      [x1, z1],
      [x2, z2],
    ].forEach(([px, pz]) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 16), brassMat);
      base.position.set(px, 0.02, pz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.88, 12), brassMat);
      pole.position.set(px, 0.46, pz);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), brassMat);
      knob.position.set(px, 0.92, pz);
      this.spaceGroup.add(base, pole, knob);
    });

    const p1 = new THREE.Vector3(x1, 0.82, z1);
    const p2 = new THREE.Vector3(x2, 0.82, z2);
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    mid.y -= 0.18;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.018, 8, false), cordMat);
    this.spaceGroup.add(rope);
  }

  addWelcomeLectern(x, z, roomName, countText, dark = false) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const standMat = new THREE.MeshStandardMaterial({ color: 0x20232e, roughness: 0.45, metalness: 0.35 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc99a45, metalness: 0.82, roughness: 0.25 });

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.54), standMat);
    foot.position.y = 0.03;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.02, 0.14), standMat);
    pillar.position.y = 0.54;

    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.78, 0.05), brassMat);
    boardFrame.position.set(0, 1.12, 0);
    boardFrame.rotation.x = -0.42;

    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.12, 0.73),
      new THREE.MeshBasicMaterial({ map: makeWelcomeLecternTexture(roomName, countText, dark) })
    );
    boardFace.position.set(0, 1.12, 0.03);
    boardFace.rotation.x = -0.42;

    group.add(foot, pillar, boardFrame, boardFace);
    this.spaceGroup.add(group);
  }

  /* ---------- Build Realistic Walkable 3D Exhibition Hall ---------- */
  buildExhibitionSpace(spaceId, items) {
    this.clearSpace();
    this.spaceId = spaceId;
    this.currentStopIdx = 0;
    this.guidedPlaying = false;

    const isMemorial = spaceId === "memorials";
    this.floorStyle = isMemorial ? "slate" : spaceId === "jetztzeit" ? "marble" : "oak";

    // Respect user lighting preference, with calm Vernissage default in Gedenkhalle
    if (isMemorial) {
      this.setLighting(this.userLightingMode === "obsidian" ? "obsidian" : "vernissage", false);
    } else {
      this.setLighting(this.userLightingMode, false);
    }

    // Generous architectural dimensions so every Painting + Side Info-Tafel has zero overlap!
    const count = items.length;
    const unitSpacing = 3.65;
    const outerSideCount = Math.ceil(count * 0.28);
    const leftCount = outerSideCount;
    const rightCount = Math.min(outerSideCount, Math.max(0, count - leftCount));
    const centerRem = Math.max(0, count - leftCount - rightCount);
    const centerLeftCount = Math.ceil(centerRem / 2);
    const centerRightCount = centerRem - centerLeftCount;

    const maxPerLongWall = Math.max(leftCount, rightCount, centerLeftCount + 2);
    const hallHalfW = 11.2; // 22.4m wide grand museum hall
    const hallLen = Math.max(30, maxPerLongWall * unitSpacing + 11);
    const hallHalfL = hallLen / 2;
    const wallH = 5.6;

    this.bounds = {
      minX: -hallHalfW + 1.25,
      maxX: hallHalfW - 1.25,
      minZ: -hallHalfL + 1.45,
      maxZ: hallHalfL - 1.45,
    };

    const wallBaseHex = isMemorial ? "#282D37" : spaceId === "events" ? "#EDE7DD" : spaceId === "jetztzeit" ? "#EEF0EB" : "#F4EFE6";

    // 1. Floor
    const floorTex = makeFloorTexture(this.floorStyle);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: this.floorStyle === "marble" ? 0.28 : 0.52,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(hallHalfW * 2, hallLen), floorMat);
    floor.rotation.x = -Math.PI / 2;
    this.spaceGroup.add(floor);
    this.floorMesh = floor;

    // Subtle floor wayfinding inlay near entrance
    const floorSign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 1.05),
      new THREE.MeshBasicMaterial({
        map: makeFloorSignTexture("← GALERIE-RUNDGANG →", isMemorial),
        transparent: true,
      })
    );
    floorSign.rotation.x = -Math.PI / 2;
    floorSign.position.set(0, 0.012, hallHalfL - 3.3);
    this.spaceGroup.add(floorSign);

    // 2. Coffered Architectural Ceiling + Skylight Glass + Museum Track-Lighting Rails
    const ceilMat = new THREE.MeshStandardMaterial({ color: isMemorial ? 0x1a1e28 : 0xebe6dc, roughness: 0.88 });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(hallHalfW * 2, hallLen), ceilMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = wallH;
    this.spaceGroup.add(ceiling);

    const skylightMat = new THREE.MeshBasicMaterial({
      color: isMemorial ? 0x3b4459 : 0xfffef7,
    });
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x242834, metalness: 0.52, roughness: 0.38 });
    for (let z = -hallHalfL + 4.5; z <= hallHalfL - 4.5; z += 7.0) {
      const sky = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 3.0), skylightMat);
      sky.rotation.x = Math.PI / 2;
      sky.position.set(0, wallH - 0.03, z);
      this.spaceGroup.add(sky);

      const beam = new THREE.Mesh(new THREE.BoxGeometry(hallHalfW * 2, 0.28, 0.26), beamMat);
      beam.position.set(0, wallH - 0.14, z + 3.5);
      this.spaceGroup.add(beam);
    }

    // Black aluminum museum track-lighting rails parallel to outer & central walls
    const railMat = new THREE.MeshStandardMaterial({ color: 0x161820, metalness: 0.65, roughness: 0.3 });
    [-hallHalfW + 1.55, -1.75, 1.75, hallHalfW - 1.55].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, hallLen - 4), railMat);
      rail.position.set(rx, wallH - 0.45, 0);
      this.spaceGroup.add(rail);
    });

    // 3. Textured Plaster Walls + Baseboards + Crown Molding + Fluted Architectural Pilasters
    const wallTex = makeWallTexture(wallBaseHex, isMemorial);
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.88, metalness: 0.02 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e202a, roughness: 0.45, metalness: 0.28 });
    const pilasterMat = new THREE.MeshStandardMaterial({
      color: isMemorial ? 0x333947 : 0xe3dcd0,
      roughness: 0.72,
      metalness: 0.05,
    });

    const addWall = (w, h, d, x, y, z, trackMinimap = true) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      mesh.position.set(x, y, z);
      this.spaceGroup.add(mesh);

      const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.22, d + 0.05), trimMat);
      base.position.set(x, 0.11, z);
      this.spaceGroup.add(base);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.08, d + 0.06), trimMat);
      cap.position.set(x, h - 0.04, z);
      this.spaceGroup.add(cap);

      if (trackMinimap) {
        this.wallRects.push({ x, z, w, d });
      }
    };

    // Perimeter Walls
    addWall(hallHalfW * 2, wallH, 0.4, 0, wallH / 2, -hallHalfL);
    addWall(hallHalfW * 2, wallH, 0.4, 0, wallH / 2, hallHalfL);
    addWall(0.4, wallH, hallLen, -hallHalfW, wallH / 2, 0);
    addWall(0.4, wallH, hallLen, hallHalfW, wallH / 2, 0);

    // Architectural corner & entrance pilasters (strictly outside artwork hanging zone — zero overlap!)
    [-hallHalfL + 1.6, hallHalfL - 1.6].forEach((z) => {
      [-hallHalfW + 0.28, hallHalfW - 0.28].forEach((px) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, wallH, 0.56), pilasterMat);
        col.position.set(px, wallH / 2, z);
        this.spaceGroup.add(col);
      });
    });

    // High Architectural Frieze Banner on far North wall
    const spaceTitles = {
      people: ["SAAL I · HAUPTGALERIE", "56 Persönlichkeiten", "Porträts, Biografien & Zeitstrahlen der Schwarzen Geschichte"],
      events: ["SAAL II · ZEIT-GALERIE", "50 Historische Momente", "Meilensteine von 1235 bis heute im chronologischen Rundgang"],
      memorials: ["SAAL III · HALLE DES GEDENKENS · FSK 0", "30 Mahnmale & Gedenken", "Würdevolles, faktenbasiertes Erinnern ohne reißerische Bilder"],
      jetztzeit: ["SAAL IV · GEGENWART-PAVILLON", "44 Stimmen der Jetztzeit", "Zeitgenössische Perspektiven aus DACH & der Welt"],
    };
    const [kicker, mainT, subT] = spaceTitles[spaceId] || spaceTitles.people;
    const bannerTex = makeWallBannerTexture(kicker, mainT, subT, isMemorial);
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(7.0, 1.6),
      new THREE.MeshBasicMaterial({ map: bannerTex })
    );
    banner.position.set(0, 4.55, -hallHalfL + 0.26);
    this.spaceGroup.add(banner);

    // 4. Generate Spacious Wall Hanging Slots (Outer West, Central Partition Bays, Outer East)
    const slots = [];
    const usableStartZ = hallHalfL - 5.4;
    const usableEndZ = -hallHalfL + 5.0;
    const usableLen = usableStartZ - usableEndZ;

    // West outer wall (facing +X)
    for (let i = 0; i < leftCount; i++) {
      const t = leftCount === 1 ? 0.5 : i / (leftCount - 1);
      const z = usableStartZ - t * usableLen;
      slots.push({
        pos: new THREE.Vector3(-hallHalfW + 0.26, 1.92, z),
        normal: new THREE.Vector3(1, 0, 0),
        rotY: Math.PI / 2,
      });
    }

    // Central island partition walls with walk-through passages
    if (centerRem > 0) {
      const bayCount = Math.max(2, Math.min(4, Math.ceil(centerLeftCount / 4)));
      const passageGap = 3.4;
      const totalBaySpan = usableLen - (bayCount - 1) * passageGap;
      const bayLen = Math.max(5.5, totalBaySpan / bayCount);
      const perBayLeft = Math.ceil(centerLeftCount / bayCount);
      const perBayRight = Math.ceil(centerRightCount / bayCount);

      let placedCL = 0;
      let placedCR = 0;

      for (let b = 0; b < bayCount; b++) {
        const bayCenterZ = usableStartZ - b * (bayLen + passageGap) - bayLen / 2;
        addWall(0.46, 3.85, bayLen, 0, 1.925, bayCenterZ);

        // West face of central partition (facing -X)
        const nL = Math.min(perBayLeft, centerLeftCount - placedCL);
        for (let k = 0; k < nL; k++) {
          const frac = nL === 1 ? 0.5 : (k + 0.5) / nL;
          const z = bayCenterZ + bayLen / 2 - frac * bayLen;
          slots.push({
            pos: new THREE.Vector3(-0.28, 1.92, z),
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
            pos: new THREE.Vector3(0.28, 1.92, z),
            normal: new THREE.Vector3(1, 0, 0),
            rotY: Math.PI / 2,
          });
          placedCR++;
        }
      }
    }

    // East outer wall (facing -X)
    for (let i = 0; i < rightCount; i++) {
      const t = rightCount === 1 ? 0.5 : i / (rightCount - 1);
      const z = usableEndZ + t * usableLen;
      slots.push({
        pos: new THREE.Vector3(hallHalfW - 0.26, 1.92, z),
        normal: new THREE.Vector3(-1, 0, 0),
        rotY: -Math.PI / 2,
      });
    }

    // 5. Hang EVERY Exhibit: Multi-Layer Museum Frame + Passe-Partout + Spotlight + Rich Side Info-Tafel!
    const frameMat = new THREE.MeshStandardMaterial({
      color: isMemorial ? 0x5c4d3c : 0x261e18,
      metalness: 0.35,
      roughness: 0.38,
    });
    const matBoardMat = new THREE.MeshStandardMaterial({
      color: isMemorial ? 0xd9d3c7 : 0xf7f4ec,
      roughness: 0.9,
      metalness: 0.0,
    });
    const innerGoldMat = new THREE.MeshStandardMaterial({
      color: 0xd4a44d,
      metalness: 0.82,
      roughness: 0.26,
    });
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x181b24, metalness: 0.65, roughness: 0.3 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0cc });
    const plaqueBackingMat = new THREE.MeshStandardMaterial({ color: 0x1e222e, metalness: 0.3, roughness: 0.45 });
    const washMat = new THREE.MeshBasicMaterial({
      map: this.spotlightWashTex,
      transparent: true,
      depthWrite: false,
      opacity: isMemorial ? 0.52 : 0.34,
    });

    const isPortraitGallery = spaceId === "people" || spaceId === "jetztzeit";
    const artW = isPortraitGallery ? 1.24 : 1.56;
    const artH = isPortraitGallery ? 1.58 : 1.14;
    const matPad = 0.14;

    const outerFrameGeom = new THREE.BoxGeometry(artW + matPad * 2 + 0.14, artH + matPad * 2 + 0.14, 0.075);
    const matBoardGeom = new THREE.BoxGeometry(artW + matPad * 2, artH + matPad * 2, 0.082);
    const innerGoldGeom = new THREE.BoxGeometry(artW + 0.045, artH + 0.045, 0.088);
    const canvasGeom = new THREE.PlaneGeometry(artW, artH);

    // Larger, super-readable side-mounted Museum Info-Tafel (0.86m x 0.56m)
    const plaqueW = 0.86;
    const plaqueH = 0.56;
    const plaqueBackingGeom = new THREE.BoxGeometry(plaqueW + 0.04, plaqueH + 0.04, 0.028);
    const plaqueFaceGeom = new THREE.PlaneGeometry(plaqueW, plaqueH);

    const lampBarGeom = new THREE.BoxGeometry(0.62, 0.055, 0.16);
    const washGeom = new THREE.PlaneGeometry(artW + 1.4, artH + 1.1);

    items.forEach((item, idx) => {
      const slot = slots[idx];
      if (!slot) return;

      const artGroup = new THREE.Group();
      artGroup.position.copy(slot.pos);
      artGroup.rotation.y = slot.rotY;

      // Subtle warm gallery spotlight wash on the wall behind/above artwork
      const wash = new THREE.Mesh(washGeom, washMat);
      wash.position.set(0.28, 0.18, 0.006);
      artGroup.add(wash);

      // Shift artwork slightly left (-0.34) so artwork + side Info-Tafel (+0.82) form a balanced museum unit!
      const artOffsetX = -0.34;
      const frame = new THREE.Mesh(outerFrameGeom, frameMat);
      frame.position.x = artOffsetX;
      const matBoard = new THREE.Mesh(matBoardGeom, matBoardMat);
      matBoard.position.x = artOffsetX;
      const innerGold = new THREE.Mesh(innerGoldGeom, innerGoldMat);
      innerGold.position.x = artOffsetX;
      artGroup.add(frame, matBoard, innerGold);

      const imgUrl = item.portrait || item.photo || "";
      const title = item.name || item.title;
      const dateStr = item.dates || item.period || item.country || "";

      const placeholderTex = makeTypographyArtTexture(
        title,
        item.subtitle || item.role || item.location || "",
        dateStr,
        isMemorial ? "#C99A45" : "#D4A44D"
      );
      const artMat = new THREE.MeshStandardMaterial({
        map: placeholderTex,
        roughness: 0.36,
        metalness: 0.04,
      });

      const stopIndex = this.stops.length;

      // Clickable Artwork Mesh -> Steps visitor in front of painting!
      const artMesh = new THREE.Mesh(canvasGeom, artMat);
      artMesh.position.set(artOffsetX, 0, 0.049);
      artMesh.userData.exhibit = item;
      artMesh.userData.stopIndex = stopIndex;
      artMesh.userData.hitKind = "art";
      artGroup.add(artMesh);
      this.clickableMeshes.push(artMesh);

      if (imgUrl) {
        this.enqueueTexture(imgUrl, artMat, artW, artH, idx < 14);
      }

      // Overhead Picture Light Bar
      const lamp = new THREE.Mesh(lampBarGeom, lampMat);
      lamp.position.set(artOffsetX, artH / 2 + matPad + 0.25, 0.16);
      const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.036), bulbMat);
      bulb.rotation.x = Math.PI / 2;
      bulb.position.set(artOffsetX, artH / 2 + matPad + 0.22, 0.17);
      artGroup.add(lamp, bulb);

      // Rich Side-Mounted Museum Info-Tafel -> Click to open full Split Overlay!
      const plaqueX = artOffsetX + artW / 2 + matPad + 0.54;
      const plaqueY = -0.18; // comfortable eye-level reading height (1.74m)
      const plaqueBack = new THREE.Mesh(plaqueBackingGeom, plaqueBackingMat);
      plaqueBack.position.set(plaqueX, plaqueY, 0.014);

      const plaqueTex = makeRichPlaqueTexture(item, isMemorial);
      const plaqueMesh = new THREE.Mesh(
        plaqueFaceGeom,
        new THREE.MeshBasicMaterial({ map: plaqueTex })
      );
      plaqueMesh.position.set(plaqueX, plaqueY, 0.032);
      plaqueMesh.userData.exhibit = item;
      plaqueMesh.userData.stopIndex = stopIndex;
      plaqueMesh.userData.hitKind = "plaque";
      artGroup.add(plaqueBack, plaqueMesh);
      this.clickableMeshes.push(plaqueMesh);

      this.spaceGroup.add(artGroup);

      // Camera stand position 2.35m in front of the balanced Artwork + Info-Tafel unit
      const rightAxis = new THREE.Vector3(Math.cos(slot.rotY), 0, -Math.sin(slot.rotY));
      const unitCenter = slot.pos.clone().addScaledVector(rightAxis, 0.16);
      const viewPos = unitCenter.clone().addScaledVector(slot.normal, 2.35);
      viewPos.y = this.eyeY;
      const viewYaw = Math.atan2(unitCenter.x - viewPos.x, unitCenter.z - viewPos.z) + Math.PI;

      // Guide companion floats gracefully beside the Info-Tafel
      const guidePos = slot.pos
        .clone()
        .addScaledVector(rightAxis, plaqueX + 0.55)
        .addScaledVector(slot.normal, 0.85);
      guidePos.y = 0;

      this.stops.push({
        exhibit: item,
        artPos: unitCenter,
        viewPos,
        viewYaw,
        viewPitch: 0.015,
        guidePos,
      });
    });

    // 6. Authentic Museum Furniture: Benches, Potted Plants, Velvet Stanchions & Entrance Orientation Lectern
    const benchPositions = [
      [-5.6, 0],
      [5.6, 0],
      [-5.6, -hallHalfL * 0.45],
      [5.6, hallHalfL * 0.45],
      [-5.6, hallHalfL * 0.45],
      [5.6, -hallHalfL * 0.45],
    ];
    benchPositions.forEach(([bx, bz]) => this.addMuseumBench(bx, bz));

    // Potted botanical museum plants in corners & foyer
    [
      [-hallHalfW + 1.2, hallHalfL - 1.3],
      [hallHalfW - 1.2, hallHalfL - 1.3],
      [-hallHalfW + 1.2, -hallHalfL + 1.3],
      [hallHalfW - 1.2, -hallHalfL + 1.3],
    ].forEach(([px, pz]) => this.addMuseumPlant(px, pz));

    // Visitor-friendly Foyer Orientation Lectern + Brass Stanchions near entrance doorway
    this.addWelcomeLectern(
      -2.8,
      hallHalfL - 4.3,
      mainT,
      `${items.length} kuratierte Exponate · FSK 0 · Frei zugänglich`,
      isMemorial
    );
    this.addVelvetStanchionPair(-3.6, hallHalfL - 1.25, -1.4, hallHalfL - 1.25);
    this.addVelvetStanchionPair(1.4, hallHalfL - 1.25, 3.6, hallHalfL - 1.25);

    // Place visitor at the grand South museum entrance looking into the gallery
    this.pos.set(-5.4, this.eyeY, hallHalfL - 2.3);
    this.yaw = -0.14;
    this.pitch = 0;
    this.targetPos = null;
    this.targetYaw = null;
    this.targetPitch = null;
    this.camera.position.copy(this.pos);
    this.notifyStopChange();
  }

  /* ---------- Progressive Aspect-Preserving Texture Streaming ---------- */
  enqueueTexture(url, material, artW, artH, priority = false) {
    const cacheKey = `${url}|${artW}x${artH}`;
    if (this.textureCache.has(cacheKey)) {
      material.map = this.textureCache.get(cacheKey);
      material.needsUpdate = true;
      return;
    }
    const job = { url, cacheKey, material, artW, artH };
    if (priority) this.textureQueue.unshift(job);
    else this.textureQueue.push(job);
  }

  processTextureQueue() {
    let budget = 2;
    while (budget > 0 && this.textureQueue.length > 0) {
      const job = this.textureQueue.shift();
      if (this.textureCache.has(job.cacheKey)) {
        job.material.map = this.textureCache.get(job.cacheKey);
        job.material.needsUpdate = true;
        continue;
      }
      budget--;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        const tex = makeCoverImageTexture(img, job.artW, job.artH);
        tex.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
        this.textureCache.set(job.cacheKey, tex);
        job.material.map = tex;
        job.material.needsUpdate = true;
      };
      img.src = job.url;
    }
  }

  /* ---------- 3D Audio-Guide Companion & Floor Trail ---------- */
  setGuideTargetByExhibitId(id, walkVisitorThere = true) {
    const idx = this.stops.findIndex((s) => s.exhibit.id === id);
    if (idx < 0) return false;
    const stop = this.stops[idx];
    this.guideGroup.visible = true;
    this.guideTargetPos = stop.guidePos.clone();
    if (!this.guideGroup.position.lengthSq()) {
      this.guideGroup.position.copy(this.guideTargetPos);
    }
    if (walkVisitorThere) {
      this.glideToStop(idx, false);
    }
    return true;
  }

  clearGuideCompanion() {
    this.guideGroup.visible = false;
    this.guideTargetPos = null;
    this.guideTrailDots.forEach((d) => { d.visible = false; });
  }

  /* ---------- Story Path & Smooth Walk / Glide ---------- */
  glideToStop(index, openOverlay = false) {
    if (!this.stops.length) return;
    const i = ((index % this.stops.length) + this.stops.length) % this.stops.length;
    this.currentStopIdx = i;
    const stop = this.stops[i];
    this.targetPos = stop.viewPos.clone();
    this.targetYaw = stop.viewYaw;
    this.targetPitch = stop.viewPitch;
    this.notifyStopChange();
    if (openOverlay && this.callbacks.onOpenExhibit) {
      this.callbacks.onOpenExhibit(stop.exhibit, i);
    }
  }

  glideToExhibitId(id, openOverlay = false) {
    const idx = this.stops.findIndex((s) => s.exhibit.id === id);
    if (idx >= 0) {
      this.glideToStop(idx, openOverlay);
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
      this.callbacks.onStopChange(
        this.currentStopIdx,
        this.stops.length,
        this.stops[this.currentStopIdx].exhibit
      );
    }
  }

  /* ---------- Input: Drag 360° · Click Floor -> Walk · Click Art -> Stand In Front · Click Plaque -> Overlay ---------- */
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
        this.yaw -= dx * 0.0042;
        this.pitch = Math.max(-0.55, Math.min(0.55, this.pitch - dy * 0.0032));
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        return;
      }

      // Hover raycast on Artworks, Info-Tafeln, and Floor
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const artHits = this.raycaster.intersectObjects(this.clickableMeshes, false);
      if (artHits.length > 0 && artHits[0].distance < 22) {
        const hitObj = artHits[0].object;
        const ex = hitObj.userData.exhibit;
        const hitKind = hitObj.userData.hitKind || "art";
        vp.classList.add("is-hover-art");
        this.stepRing.visible = false;
        if (this.callbacks.onHoverExhibit) {
          this.callbacks.onHoverExhibit(ex, hitKind, e.clientX, e.clientY);
        }
        return;
      }

      vp.classList.remove("is-hover-art");
      if (this.callbacks.onHoverExhibit) this.callbacks.onHoverExhibit(null);

      if (this.floorMesh) {
        const fHits = this.raycaster.intersectObject(this.floorMesh, false);
        if (fHits.length > 0 && fHits[0].distance < 34) {
          const p = fHits[0].point;
          this.stepRing.position.set(
            Math.max(this.bounds.minX, Math.min(this.bounds.maxX, p.x)),
            0.025,
            Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, p.z))
          );
          this.stepRing.visible = true;
        } else {
          this.stepRing.visible = false;
        }
      }
    });

    const endDrag = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      vp.classList.remove("is-dragging");
      try {
        this.canvas.releasePointerCapture(e.pointerId);
      } catch {}

      const moved = Math.hypot(e.clientX - this.downX, e.clientY - this.downY);
      if (moved < 7) {
        this.handleSceneClick(e.clientX, e.clientY);
      }
    };
    this.canvas.addEventListener("pointerup", endDrag);
    this.canvas.addEventListener("pointercancel", endDrag);

    // Click on live 2D Floorplan Mini-Map to walk directly there!
    this.minimapCanvas?.addEventListener("click", (e) => {
      const r = this.minimapCanvas.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      const wx = this.bounds.minX + nx * (this.bounds.maxX - this.bounds.minX);
      const wz = this.bounds.minZ + ny * (this.bounds.maxZ - this.bounds.minZ);
      this.guidedPlaying = false;
      this.targetPos = new THREE.Vector3(wx, this.eyeY, wz);
      this.targetYaw = null;
    });

    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      this.keys.add(e.key.toLowerCase());
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(e.key.toLowerCase())) {
        this.targetPos = null;
        this.guidedPlaying = false;
      }
    });
    window.addEventListener("keyup", (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener("resize", () => this.resize());
  }

  handleSceneClick(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const artHits = this.raycaster.intersectObjects(this.clickableMeshes, false);
    if (artHits.length > 0 && artHits[0].distance < 26) {
      const hitObj = artHits[0].object;
      const ex = hitObj.userData.exhibit;
      const stopIdx = hitObj.userData.stopIndex;
      const hitKind = hitObj.userData.hitKind || "art";
      this.guidedPlaying = false;

      if (hitKind === "plaque") {
        // STEP 2: Clicking the Info-Tafel opens the full Split-Screen Museum Overlay!
        if (typeof stopIdx === "number") {
          this.glideToStop(stopIdx, true);
        } else if (this.callbacks.onOpenExhibit) {
          this.callbacks.onOpenExhibit(ex);
        }
      } else {
        // STEP 1: Clicking the Painting smoothly walks visitor directly in front WITHOUT opening overlay!
        if (typeof stopIdx === "number") {
          this.glideToStop(stopIdx, false);
          if (this.callbacks.onStepToExhibit) {
            this.callbacks.onStepToExhibit(ex, stopIdx);
          }
        }
      }
      return;
    }

    // Click on museum floor -> smooth walk to footstep target
    if (this.floorMesh) {
      const fHits = this.raycaster.intersectObject(this.floorMesh, false);
      if (fHits.length > 0 && fHits[0].distance < 42) {
        const p = fHits[0].point;
        this.guidedPlaying = false;
        this.targetPos = new THREE.Vector3(
          Math.max(this.bounds.minX, Math.min(this.bounds.maxX, p.x)),
          this.eyeY,
          Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, p.z))
        );
        this.targetYaw = null;
        this.targetPitch = 0;
      }
    }
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  /* ---------- Live 2D Floorplan Mini-Map Renderer ---------- */
  drawMinimap() {
    if (!this.minimapCanvas) return;
    const ctx = this.minimapCanvas.getContext("2d");
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const b = this.bounds;
    const spanX = Math.max(1, b.maxX - b.minX);
    const spanZ = Math.max(1, b.maxZ - b.minZ);
    const pad = 10;
    const toMX = (wx) => pad + ((wx - b.minX) / spanX) * (w - pad * 2);
    const toMY = (wz) => pad + ((wz - b.minZ) / spanZ) * (h - pad * 2);

    ctx.strokeStyle = "rgba(226, 180, 99, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    // Central partition walls
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    this.wallRects.forEach((r) => {
      if (Math.abs(r.x) < 1 && r.d < spanZ) {
        const mx = toMX(r.x - r.w / 2);
        const my = toMY(r.z - r.d / 2);
        const mw = Math.max(3, (r.w / spanX) * (w - pad * 2));
        const mh = Math.max(4, (r.d / spanZ) * (h - pad * 2));
        ctx.fillRect(mx, my, mw, mh);
      }
    });

    // Exhibit dots
    this.stops.forEach((st, idx) => {
      ctx.fillStyle = idx === this.currentStopIdx ? "#5ED3C6" : "rgba(226, 180, 99, 0.65)";
      ctx.beginPath();
      ctx.arc(toMX(st.artPos.x), toMY(st.artPos.z), idx === this.currentStopIdx ? 3 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    });

    // Audio Guide Beacon on Minimap
    if (this.guideGroup.visible && this.guideTargetPos) {
      ctx.strokeStyle = "#E2B463";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(toMX(this.guideTargetPos.x), toMY(this.guideTargetPos.z), 5.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Live Visitor Position + Viewing Cone
    const px = toMX(this.pos.x);
    const py = toMY(this.pos.z);
    const dirX = -Math.sin(this.yaw);
    const dirZ = -Math.cos(this.yaw);
    const ang = Math.atan2(dirZ, dirX);

    ctx.fillStyle = "rgba(94, 211, 198, 0.28)";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, 16, ang - 0.45, ang + 0.45);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(px, py, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---------- 60 FPS Walkable Animation Loop ---------- */
  loop() {
    requestAnimationFrame(() => this.loop());
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;
    const prevX = this.pos.x;
    const prevZ = this.pos.z;

    this.processTextureQueue();

    // 1. Keyboard + On-Screen Walk Pad Movement
    const speed = 5.4 * dt;
    const turnSpeed = 1.9 * dt;
    const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    if (this.keys.has("w") || this.keys.has("arrowup") || this.padMove === "fwd") {
      this.pos.addScaledVector(fwd, speed);
    }
    if (this.keys.has("s") || this.keys.has("arrowdown") || this.padMove === "back") {
      this.pos.addScaledVector(fwd, -speed);
    }
    if (this.keys.has("a")) this.pos.addScaledVector(right, -speed * 0.85);
    if (this.keys.has("d")) this.pos.addScaledVector(right, speed * 0.85);
    if (this.keys.has("arrowleft") || this.padMove === "left") this.yaw += turnSpeed;
    if (this.keys.has("arrowright") || this.padMove === "right") this.yaw -= turnSpeed;

    // 2. Smooth Click-to-Walk / Story Path / Audio Guide Glide
    if (this.targetPos) {
      this.pos.lerp(this.targetPos, Math.min(1, dt * 4.2));
      if (this.pos.distanceTo(this.targetPos) < 0.06) {
        this.pos.copy(this.targetPos);
        this.targetPos = null;
      }
    }
    if (this.targetYaw !== null) {
      let diff = ((this.targetYaw - this.yaw + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 5.2);
      if (Math.abs(diff) < 0.01) {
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

    // Clamp to museum hall bounds
    this.pos.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.pos.x));
    this.pos.z = Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, this.pos.z));
    this.pos.y = this.eyeY;

    // Notify subtle footstep acoustics on movement
    const movedDist = Math.hypot(this.pos.x - prevX, this.pos.z - prevZ);
    if (movedDist > 0.003 && this.callbacks.onWalkStep) {
      this.callbacks.onWalkStep(movedDist, this.floorStyle);
    }

    // 3. Guided Story Path Auto-Advance (every 6.5s)
    if (this.guidedPlaying && this.stops.length > 0) {
      this.guidedTimer += dt;
      if (this.guidedTimer >= 6.5) {
        this.guidedTimer = 0;
        this.glideToStop(this.currentStopIdx + 1, false);
      }
    }

    // 4. Animate 3D Audio Guide Companion & Floor Step Trail
    if (this.guideGroup.visible && this.guideTargetPos) {
      this.guideGroup.position.lerp(this.guideTargetPos, Math.min(1, dt * 3.8));
      this.guideCore.position.y = 1.48 + Math.sin(elapsed * 2.8) * 0.06;
      this.guideCore.rotation.y = elapsed * 1.1;
      this.guideRing.rotation.x = Math.PI / 3 + Math.sin(elapsed * 1.6) * 0.25;
      this.guideRing.rotation.y = -elapsed * 0.9;
      const haloScale = 1 + Math.sin(elapsed * 3.4) * 0.1;
      this.guideHalo.scale.set(haloScale, haloScale, 1);

      // Update glowing floor step trail between visitor and guide target
      const distToGuide = Math.hypot(
        this.guideTargetPos.x - this.pos.x,
        this.guideTargetPos.z - this.pos.z
      );
      this.guideTrailDots.forEach((dot, i) => {
        if (distToGuide < 3.1) {
          dot.visible = false;
        } else {
          const frac = (i + 1) / (this.guideTrailDots.length + 1);
          dot.position.set(
            this.pos.x + (this.guideTargetPos.x - this.pos.x) * frac,
            0.022,
            this.pos.z + (this.guideTargetPos.z - this.pos.z) * frac
          );
          dot.visible = true;
        }
      });
    }

    // Pulse floor footstep ring
    if (this.stepRing.visible) {
      const s = 1 + Math.sin(elapsed * 5) * 0.08;
      this.stepRing.scale.set(s, 1, s);
    }

    // Update Camera
    this.camera.position.copy(this.pos);
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;

    this.renderer.render(this.scene, this.camera);
    this.drawMinimap();
  }
}
