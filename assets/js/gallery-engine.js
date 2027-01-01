/* ==========================================================================
   MuseumBHM 3D — Grand Unified 4-Hall Walkable Virtual Museum Engine
   - ALL 4 Halls physically connected by walkable architectural archways!
   - 180+ Framed Artworks with rich side-mounted Info-Tafeln
   - 7 Live 3D Glass Display Vitrines (Bus 2857, Traffic Light, Shuttle, etc.)
   - 3D Animated PERI Mascot Guide (walks, turns, gestures, speaks!)
   - Responsive Centered Camera Framing across Phone, Tablet & Desktop
   ========================================================================== */

import * as THREE from "../vendor/three.module.min.js";
import { VITRINE_EXHIBITS, createVitrineShowcase } from "./museum-vitrines.js?v=ue5-pbr-v4";
import { PeriGuide3D } from "./peri-guide.js?v=ue5-pbr-v4";
import { createMuseumEnvMap } from "./pbr-studio.js?v=ue5-pbr-v4";

/* ---------- Procedural High-Detail Architectural Textures ---------- */
function makeFloorTexture(style = "oak", repeatY = 14) {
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
        ctx.fillStyle = "rgba(75, 48, 22, 0.08)";
        ctx.fillRect(x + 6, y + 8, plankW - 14, 1.5);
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
        ctx.bezierCurveTo(col * 128 + 54, r * 128 + 62, col * 128 + 78, r * 128 + 38, col * 128 + 112, r * 128 + 104);
        ctx.stroke();
      }
    }
  } else {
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
  tex.repeat.set(7, repeatY);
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
  for (let i = 0; i < 1400; i++) {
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
  grad.addColorStop(0, "rgba(255, 240, 206, 0.34)");
  grad.addColorStop(0.55, "rgba(255, 232, 188, 0.11)");
  grad.addColorStop(1, "rgba(255, 232, 188, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePortalSignTexture(kicker, title, dark = false) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext("2d");
  ctx.fillStyle = dark ? "#141822" : "#181C28";
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = "#E2B463";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 1004, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = "#5ED3C6";
  ctx.font = "700 22px ui-monospace, monospace";
  ctx.fillText(kicker.toUpperCase(), 512, 64);

  ctx.fillStyle = "#F7F4EC";
  ctx.font = "700 48px Georgia, serif";
  ctx.fillText(title, 512, 136);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWelcomeLecternTexture() {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 420;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#FAF7F0";
  ctx.fillRect(0, 0, 640, 420);
  ctx.fillStyle = "#C99A45";
  ctx.fillRect(0, 0, 640, 10);
  ctx.strokeStyle = "rgba(198, 154, 69, 0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 22, 612, 384);

  ctx.textAlign = "left";
  ctx.fillStyle = "#B58532";
  ctx.font = "700 20px ui-monospace, monospace";
  ctx.fillText("MUSEUMBHM · 4 VERBUNDENE SÄLE", 36, 68);

  ctx.fillStyle = "#161925";
  ctx.font = "700 36px Georgia, serif";
  ctx.fillText("Willkommen im 3D-Museum", 36, 120);

  ctx.fillStyle = "#4E5365";
  ctx.font = "600 21px system-ui, sans-serif";
  ctx.fillText("180+ Exponate · 7 3D-Vitrinen · Guide Peri", 36, 158);

  ctx.fillStyle = "rgba(22,25,37,0.08)";
  ctx.fillRect(36, 184, 568, 2);

  const tips = [
    "1. Alle 4 Säle sind durch Bögen begehbar verbunden",
    "2. Klick auf Bild / Vitrine → Du trittst direkt davor",
    "3. Klick auf Infotafel → Vollständige Story & Quellen",
    "4. Geführte Tour → Peri geht mit dir durch die Säle!",
  ];
  ctx.fillStyle = "#222634";
  ctx.font = "500 21px system-ui, sans-serif";
  tips.forEach((line, idx) => ctx.fillText(line, 36, 232 + idx * 38));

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

  const words = String(title || "BM").replace(/\b(Dr\.|Prof\.|Mag\.)\s*/gi, "").trim().split(/[\s-]+/);
  const init = words.length >= 2 ? (words[0][0] + words[words.length - 1][0]).toUpperCase() : String(title || "BM").slice(0, 2).toUpperCase();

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

export function makeRichPlaqueTexture(item, dark = false) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 420;
  const ctx = c.getContext("2d");

  ctx.fillStyle = dark ? "#1A1E2A" : "#FAF7F0";
  ctx.fillRect(0, 0, 640, 420);

  ctx.fillStyle = "#C99A45";
  ctx.fillRect(0, 0, 12, 420);
  ctx.strokeStyle = dark ? "rgba(226, 180, 99, 0.55)" : "rgba(176, 134, 58, 0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 636, 416);

  const title = item.name || item.title || "";
  const kicker = `${item.category || item.region || "EXPONAT"} · ${item.dates || item.period || item.country || ""}`.trim();
  const preview = item.subtitle || item.role || item.bio || item.narrative || item.summary || "";
  const shortBio = item.bio || item.narrative || item.summary || "";
  const teaser = preview && shortBio && preview !== shortBio ? `${preview} — ${shortBio}` : preview || shortBio;

  ctx.textAlign = "left";
  ctx.fillStyle = dark ? "#E2B463" : "#8A611C";
  ctx.font = "700 20px ui-monospace, monospace";
  ctx.fillText(kicker.toUpperCase().slice(0, 38), 32, 46);

  ctx.fillStyle = dark ? "#F7F4EC" : "#151824";
  ctx.font = "700 34px Georgia, serif";
  const titleLines = wrapCanvasTextLeft(ctx, title, 32, 92, 576, 40, 2);

  const divY = 92 + titleLines * 40 + 6;
  ctx.fillStyle = dark ? "rgba(226, 180, 99, 0.3)" : "rgba(21, 24, 36, 0.14)";
  ctx.fillRect(32, divY, 576, 2);

  ctx.fillStyle = dark ? "#D5D0C5" : "#34394A";
  ctx.font = "500 22px system-ui, sans-serif";
  wrapCanvasTextLeft(ctx, teaser, 32, divY + 36, 576, 30, 4);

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
    while (s.length > 4 && ctx.measureText(s + "…").width > maxW) s = s.slice(0, -1).trimEnd();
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
    } else line = test;
  }
  if (line) ctx.fillText(ctx.measureText(line).width > maxW ? clipFit(line) : line, x, y + lineNum * lineH);
}

function wrapCanvasTextLeft(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  let line = "";
  let lineNum = 0;
  const clipFit = (str) => {
    let s = str;
    while (s.length > 4 && ctx.measureText(s + "…").width > maxW) s = s.slice(0, -1).trimEnd();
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
    } else line = test;
  }
  if (line) {
    ctx.fillText(ctx.measureText(line).width > maxW ? clipFit(line) : line, x, y + lineNum * lineH);
    return lineNum + 1;
  }
  return 1;
}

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
   GRAND UNIFIED WALKABLE 4-HALL MUSEUM ENGINE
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
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.environment = createMuseumEnvMap(this.renderer);
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 180);
    this.eyeY = 1.66;

    this.textureCache = new Map();
    this.textureQueue = [];
    this.spotlightWashTex = makeSpotlightWashTexture();

    // UE5-Inspired Gallery Lighting Rig + Soft Dynamic Shadows
    this.hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x7c7162, 0.95);
    this.dirLight = new THREE.DirectionalLight(0xfff2dc, 1.15);
    this.dirLight.position.set(10, 18, 12);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 48;
    this.dirLight.shadow.camera.left = -16;
    this.dirLight.shadow.camera.right = 16;
    this.dirLight.shadow.camera.top = 16;
    this.dirLight.shadow.camera.bottom = -16;
    this.dirLight.shadow.bias = -0.0005;
    this.dirLightTarget = new THREE.Object3D();
    this.scene.add(this.dirLightTarget);
    this.dirLight.target = this.dirLightTarget;

    this.fillLight = new THREE.DirectionalLight(0xd9e8ff, 0.45);
    this.fillLight.position.set(-14, 14, -20);
    this.scene.add(this.hemiLight, this.dirLight, this.fillLight);

    this.museumGroup = new THREE.Group();
    this.scene.add(this.museumGroup);

    // Glowing Floor Footstep Target Ring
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

    // 3D PERI MASCOT MUSEUM GUIDE!
    this.peri = new PeriGuide3D();
    this.scene.add(this.peri.group);

    // Floor Step Trail Dots connecting visitor -> Peri
    this.guideTrailDots = [];
    const trailMat = new THREE.MeshBasicMaterial({ color: 0xe2b463, side: THREE.DoubleSide, transparent: true, opacity: 0.65 });
    for (let i = 0; i < 6; i++) {
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), trailMat);
      dot.rotation.x = -Math.PI / 2;
      dot.position.y = 0.022;
      dot.visible = false;
      this.scene.add(dot);
      this.guideTrailDots.push(dot);
    }

    // State
    this.pos = new THREE.Vector3(-5.2, this.eyeY, 10);
    this.yaw = -0.1;
    this.pitch = 0;
    this.targetPos = null;
    this.targetYaw = null;
    this.targetPitch = null;
    this.bounds = { minX: -10, maxX: 10, minZ: -200, maxZ: 20 };
    this.hallZones = []; // { id, label, minZ, maxZ, entryPos, floorStyle }
    this.activeHallId = "people";
    this.wallRects = [];
    this.floorMeshes = [];
    this.clickableMeshes = [];
    this.stops = [];
    this.animatedObjects = [];
    this.currentStopIdx = 0;
    this.guidedPlaying = false;
    this.guidedTimer = 0;
    this.lightingMode = "daylight";
    this.userLightingMode = "daylight";

    // Input
    this.keys = new Set();
    this.padMove = null;
    this.dragging = false;
    this.downX = 0;
    this.downY = 0;
    this.lastX = 0;
    this.lastY = 0;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.setLighting("daylight", true);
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
      this.scene.fog = new THREE.Fog(0xdce5f0, 46, 130);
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
      this.scene.fog = new THREE.Fog(0x1f1b17, 36, 110);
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
      this.scene.fog = new THREE.Fog(0x0b0e16, 30, 96);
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

  /* ---------- Build Props ---------- */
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
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.05, 0.72, 8),
      new THREE.MeshStandardMaterial({ color: 0x4b3826, roughness: 0.85 })
    );
    stem.position.y = 0.92;
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x2f5a3c, roughness: 0.68 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x3c6f4a, roughness: 0.62 });
    [
      [0, 1.48, 0, 0.34],
      [-0.22, 1.32, 0.14, 0.26],
      [0.24, 1.36, -0.1, 0.27],
      [0.08, 1.24, 0.24, 0.23],
    ].forEach(([lx, ly, lz, r], idx) => {
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), idx % 2 === 0 ? leafMat1 : leafMat2);
      leaf.position.set(lx, ly, lz);
      group.add(leaf);
    });
    group.add(pot, rim, stem);
    this.museumGroup.add(group);
  }

  addMuseumBench(x, z) {
    const bench = new THREE.Group();
    bench.position.set(x, 0, z);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1d, roughness: 0.52, metalness: 0.12 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x242731, roughness: 0.44, metalness: 0.08 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc99a45, metalness: 0.82, roughness: 0.28 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 2.4), woodMat);
    frame.position.y = 0.42;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.11, 2.32), leatherMat);
    cushion.position.y = 0.51;
    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.38, 0.08), brassMat);
    leg1.position.set(0, 0.19, -0.92);
    const leg2 = leg1.clone();
    leg2.position.z = 0.92;
    bench.add(frame, cushion, leg1, leg2);
    this.museumGroup.add(bench);
  }

  addWelcomeLectern(x, z) {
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
      new THREE.MeshBasicMaterial({ map: makeWelcomeLecternTexture() })
    );
    boardFace.position.set(0, 1.12, 0.03);
    boardFace.rotation.x = -0.42;
    group.add(foot, pillar, boardFrame, boardFace);
    this.museumGroup.add(group);
  }

  /* ---------- Build Grand Archway Portal between Two Adjacent Halls ---------- */
  addHallPortalWall(z, hallHalfW, wallH, wallMat, trimMat, northKicker, northTitle, southKicker, southTitle) {
    const portalW = 7.6; // Wide walkable museum archway!
    const portalH = 4.2;
    const sideW = (hallHalfW * 2 - portalW) / 2;

    const addSeg = (w, h, x, y) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.55), wallMat);
      m.position.set(x, y, z);
      this.museumGroup.add(m);
    };
    // Left & right portal piers + overhead lintel
    addSeg(sideW, wallH, -(portalW / 2 + sideW / 2), wallH / 2);
    addSeg(sideW, wallH, portalW / 2 + sideW / 2, wallH / 2);
    addSeg(portalW, wallH - portalH, 0, portalH + (wallH - portalH) / 2);

    // Golden brass portal framing trim
    const brass = new THREE.MeshStandardMaterial({ color: 0xd4a44d, metalness: 0.8, roughness: 0.25 });
    const lPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, portalH, 0.62), brass);
    lPost.position.set(-portalW / 2, portalH / 2, z);
    const rPost = lPost.clone();
    rPost.position.x = portalW / 2;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(portalW + 0.14, 0.14, 0.62), brass);
    topBar.position.set(0, portalH, z);
    this.museumGroup.add(lPost, rPost, topBar);

    // Overhead Directional Sign facing South (entering North hall)
    const signNorth = new THREE.Mesh(
      new THREE.PlaneGeometry(6.2, 1.15),
      new THREE.MeshBasicMaterial({ map: makePortalSignTexture(northKicker, northTitle) })
    );
    signNorth.position.set(0, portalH + 0.72, z + 0.31);
    this.museumGroup.add(signNorth);

    // Overhead Directional Sign facing North (returning to South hall)
    const signSouth = new THREE.Mesh(
      new THREE.PlaneGeometry(6.2, 1.15),
      new THREE.MeshBasicMaterial({ map: makePortalSignTexture(southKicker, southTitle) })
    );
    signSouth.rotation.y = Math.PI;
    signSouth.position.set(0, portalH + 0.72, z - 0.31);
    this.museumGroup.add(signSouth);

    this.wallRects.push({ x: -(portalW / 2 + sideW / 2), z, w: sideW, d: 0.6 });
    this.wallRects.push({ x: portalW / 2 + sideW / 2, z, w: sideW, d: 0.6 });
  }

  /* ---------- Build ALL 4 Connected Halls + 7 Live 3D Vitrines in ONE Unified World ---------- */
  buildUnifiedMuseum(data) {
    this.textureQueue = [];
    this.clickableMeshes = [];
    this.stops = [];
    this.animatedObjects = [];
    this.wallRects = [];
    this.floorMeshes = [];
    this.hallZones = [];
    while (this.museumGroup.children.length) {
      this.museumGroup.remove(this.museumGroup.children[0]);
    }

    const hallHalfW = 11.4;
    const wallH = 5.6;

    const hallsConfig = [
      {
        id: "people",
        kicker: "SAAL I · HAUPTGALERIE",
        title: "56 Persönlichkeiten",
        items: data.people || [],
        floorStyle: "oak",
        wallHex: "#F4EFE6",
        isMemorial: false,
        isPortrait: true,
        vitrines: VITRINE_EXHIBITS.filter((v) => v.hall === "people"),
      },
      {
        id: "events",
        kicker: "SAAL II · ZEIT-GALERIE",
        title: "50 Historische Momente",
        items: data.events || [],
        floorStyle: "oak",
        wallHex: "#EDE7DD",
        isMemorial: false,
        isPortrait: false,
        vitrines: VITRINE_EXHIBITS.filter((v) => v.hall === "events"),
      },
      {
        id: "memorials",
        kicker: "SAAL III · GEDENKHALLE (FSK 0)",
        title: "30 Mahnmale & Gedenken",
        items: data.memorials || [],
        floorStyle: "slate",
        wallHex: "#282D37",
        isMemorial: true,
        isPortrait: false,
        vitrines: VITRINE_EXHIBITS.filter((v) => v.hall === "memorials"),
      },
      {
        id: "jetztzeit",
        kicker: "SAAL IV · GEGENWART-PAVILLON",
        title: "44 Stimmen der Jetztzeit",
        items: data.jetztzeit || [],
        floorStyle: "marble",
        wallHex: "#EEF0EB",
        isMemorial: false,
        isPortrait: true,
        vitrines: VITRINE_EXHIBITS.filter((v) => v.hall === "jetztzeit"),
      },
    ];

    this.hallGroups = [];
    this.hydrateList = [];
    this._frameCount = 0;

    const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e202a, roughness: 0.45, metalness: 0.28 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x161820, metalness: 0.65, roughness: 0.3 });
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x242834, metalness: 0.52, roughness: 0.38 });
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x181b24, metalness: 0.65, roughness: 0.3 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0cc });
    const innerGoldMat = new THREE.MeshStandardMaterial({ color: 0xd4a44d, metalness: 0.82, roughness: 0.26 });
    const plaqueBackingMat = new THREE.MeshStandardMaterial({ color: 0x1e222e, metalness: 0.3, roughness: 0.45 });
    const sharedPlaceholderArtMat = new THREE.MeshStandardMaterial({ color: 0x1d2332, roughness: 0.45, metalness: 0.05 });
    const sharedPlaceholderPlaqueMat = new THREE.MeshBasicMaterial({ color: 0xf1ece2 });
    const sharedPlaceholderPlaqueDarkMat = new THREE.MeshBasicMaterial({ color: 0x1d2230 });

    // Start building from South (z = 0) northward into negative Z!
    let cursorSouthZ = 0;

    hallsConfig.forEach((cfg, hIdx) => {
      const hallGroup = new THREE.Group();
      this.museumGroup.add(hallGroup);

      const count = cfg.items.length;
      const unitSpacing = 3.55;
      const outerSideCount = Math.ceil(count * 0.28);
      const leftCount = outerSideCount;
      const rightCount = Math.min(outerSideCount, Math.max(0, count - leftCount));
      const centerRem = Math.max(0, count - leftCount - rightCount);
      const centerLeftCount = Math.ceil(centerRem / 2);
      const centerRightCount = centerRem - centerLeftCount;

      const maxPerWall = Math.max(leftCount, rightCount, centerLeftCount + 1);
      const hallLen = Math.max(28, maxPerWall * unitSpacing + 12);
      const zSouth = cursorSouthZ;
      const zNorth = cursorSouthZ - hallLen;
      const zMid = (zSouth + zNorth) / 2;

      this.hallGroups.push({
        id: cfg.id,
        group: hallGroup,
        minZ: zNorth,
        maxZ: zSouth,
      });

      this.hallZones.push({
        id: cfg.id,
        title: cfg.title,
        minZ: zNorth,
        maxZ: zSouth,
        floorStyle: cfg.floorStyle,
        entryPos: new THREE.Vector3(-5.2, this.eyeY, zSouth - 3.2),
      });

      const wallTex = makeWallTexture(cfg.wallHex, cfg.isMemorial);
      const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.88, metalness: 0.02 });

      // Floor
      const floorTex = makeFloorTexture(cfg.floorStyle, Math.max(8, Math.round(hallLen / 4)));
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(hallHalfW * 2, hallLen),
        new THREE.MeshStandardMaterial({
          map: floorTex,
          roughness: cfg.floorStyle === "marble" ? 0.28 : 0.52,
          metalness: 0.08,
        })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, 0, zMid);
      floor.receiveShadow = true;
      hallGroup.add(floor);
      this.floorMeshes.push(floor);

      // Ceiling + Skylights + Track Lighting Rails
      const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(hallHalfW * 2, hallLen),
        new THREE.MeshStandardMaterial({ color: cfg.isMemorial ? 0x1a1e28 : 0xebe6dc, roughness: 0.88 })
      );
      ceiling.rotation.x = Math.PI / 2;
      ceiling.position.set(0, wallH, zMid);
      hallGroup.add(ceiling);

      const skylightMat = new THREE.MeshBasicMaterial({ color: cfg.isMemorial ? 0x3b4459 : 0xfffef7 });
      const skyGeom = new THREE.PlaneGeometry(12.2, 2.9);
      const beamGeom = new THREE.BoxGeometry(hallHalfW * 2, 0.28, 0.26);
      for (let z = zNorth + 4.5; z <= zSouth - 4.5; z += 7.5) {
        const sky = new THREE.Mesh(skyGeom, skylightMat);
        sky.rotation.x = Math.PI / 2;
        sky.position.set(0, wallH - 0.03, z);
        hallGroup.add(sky);

        const beam = new THREE.Mesh(beamGeom, beamMat);
        beam.position.set(0, wallH - 0.14, z + 3.6);
        hallGroup.add(beam);
      }

      const railGeom = new THREE.BoxGeometry(0.08, 0.07, hallLen - 3);
      [-hallHalfW + 1.55, -1.75, 1.75, hallHalfW - 1.55].forEach((rx) => {
        const rail = new THREE.Mesh(railGeom, railMat);
        rail.position.set(rx, wallH - 0.45, zMid);
        hallGroup.add(rail);
      });

      const addWall = (w, h, d, x, y, z, trackMinimap = true) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
        mesh.position.set(x, y, z);
        hallGroup.add(mesh);
        const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.22, d + 0.05), trimMat);
        base.position.set(x, 0.11, z);
        hallGroup.add(base);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.08, d + 0.06), trimMat);
        cap.position.set(x, h - 0.04, z);
        hallGroup.add(cap);
        if (trackMinimap) this.wallRects.push({ x, z, w, d });
      };

      // West & East Outer Walls
      addWall(0.4, wallH, hallLen, -hallHalfW, wallH / 2, zMid, false);
      addWall(0.4, wallH, hallLen, hallHalfW, wallH / 2, zMid, false);

      // South Entrance Wall for Saal I only
      if (hIdx === 0) {
        addWall(hallHalfW * 2, wallH, 0.4, 0, wallH / 2, zSouth, false);
      }
      // North End Wall for Saal IV only, otherwise open Archway Portal into Next Hall!
      if (hIdx === hallsConfig.length - 1) {
        addWall(hallHalfW * 2, wallH, 0.4, 0, wallH / 2, zNorth, false);
        const endSign = new THREE.Mesh(
          new THREE.PlaneGeometry(7.0, 1.3),
          new THREE.MeshBasicMaterial({ map: makePortalSignTexture(cfg.kicker, cfg.title, cfg.isMemorial) })
        );
        endSign.position.set(0, 4.4, zNorth + 0.26);
        hallGroup.add(endSign);
      } else {
        const nextCfg = hallsConfig[hIdx + 1];
        this.addHallPortalWall(
          zNorth,
          hallHalfW,
          wallH,
          wallMat,
          trimMat,
          `WEITER IN ${nextCfg.kicker} ↑`,
          nextCfg.title,
          `ZURÜCK IN ${cfg.kicker} ↑`,
          cfg.title
        );
      }

      // Generate Artwork Wall Slots
      const slots = [];
      const usableStartZ = zSouth - 5.6;
      const usableEndZ = zNorth + 5.6;
      const usableLen = usableStartZ - usableEndZ;

      for (let i = 0; i < leftCount; i++) {
        const t = leftCount === 1 ? 0.5 : i / (leftCount - 1);
        slots.push({
          pos: new THREE.Vector3(-hallHalfW + 0.26, 1.92, usableStartZ - t * usableLen),
          normal: new THREE.Vector3(1, 0, 0),
          rotY: Math.PI / 2,
        });
      }

      // Central Island Partition Bays (leaving generous center passages for Vitrines!)
      const vitrinePositions = [];
      if (centerRem > 0) {
        const bayCount = Math.max(2, Math.min(4, Math.ceil(centerLeftCount / 4)));
        const passageGap = 4.4;
        const totalBaySpan = usableLen - (bayCount - 1) * passageGap;
        const bayLen = Math.max(5.5, totalBaySpan / bayCount);
        const perBayLeft = Math.ceil(centerLeftCount / bayCount);
        const perBayRight = Math.ceil(centerRightCount / bayCount);

        let placedCL = 0;
        let placedCR = 0;

        for (let b = 0; b < bayCount; b++) {
          const bayCenterZ = usableStartZ - b * (bayLen + passageGap) - bayLen / 2;
          addWall(0.46, 3.85, bayLen, 0, 1.925, bayCenterZ, true);

          if (b < bayCount - 1) {
            vitrinePositions.push(bayCenterZ - bayLen / 2 - passageGap / 2);
          }

          const nL = Math.min(perBayLeft, centerLeftCount - placedCL);
          for (let k = 0; k < nL; k++) {
            const frac = nL === 1 ? 0.5 : (k + 0.5) / nL;
            slots.push({
              pos: new THREE.Vector3(-0.28, 1.92, bayCenterZ + bayLen / 2 - frac * bayLen),
              normal: new THREE.Vector3(-1, 0, 0),
              rotY: -Math.PI / 2,
            });
            placedCL++;
          }
          const nR = Math.min(perBayRight, centerRightCount - placedCR);
          for (let k = 0; k < nR; k++) {
            const frac = nR === 1 ? 0.5 : (k + 0.5) / nR;
            slots.push({
              pos: new THREE.Vector3(0.28, 1.92, bayCenterZ - bayLen / 2 + frac * bayLen),
              normal: new THREE.Vector3(1, 0, 0),
              rotY: Math.PI / 2,
            });
            placedCR++;
          }
        }
      }

      for (let i = 0; i < rightCount; i++) {
        const t = rightCount === 1 ? 0.5 : i / (rightCount - 1);
        slots.push({
          pos: new THREE.Vector3(hallHalfW - 0.26, 1.92, usableEndZ + t * usableLen),
          normal: new THREE.Vector3(-1, 0, 0),
          rotY: -Math.PI / 2,
        });
      }

      // Hang Artworks + Side Info-Tafeln (feather-light placeholders, hydrated on proximity!)
      const frameMat = new THREE.MeshStandardMaterial({
        color: cfg.isMemorial ? 0x5c4d3c : 0x261e18,
        metalness: 0.35,
        roughness: 0.38,
      });
      const matBoardMat = new THREE.MeshStandardMaterial({
        color: cfg.isMemorial ? 0xd9d3c7 : 0xf7f4ec,
        roughness: 0.9,
      });
      const washMat = new THREE.MeshBasicMaterial({
        map: this.spotlightWashTex,
        transparent: true,
        depthWrite: false,
        opacity: cfg.isMemorial ? 0.5 : 0.32,
      });

      const artW = cfg.isPortrait ? 1.24 : 1.56;
      const artH = cfg.isPortrait ? 1.58 : 1.14;
      const matPad = 0.14;
      const plaqueW = 0.86;
      const plaqueH = 0.56;

      const outerFrameGeom = new THREE.BoxGeometry(artW + matPad * 2 + 0.14, artH + matPad * 2 + 0.14, 0.075);
      const matBoardGeom = new THREE.BoxGeometry(artW + matPad * 2, artH + matPad * 2, 0.082);
      const innerGoldGeom = new THREE.BoxGeometry(artW + 0.045, artH + 0.045, 0.088);
      const canvasGeom = new THREE.PlaneGeometry(artW, artH);
      const plaqueBackingGeom = new THREE.BoxGeometry(plaqueW + 0.04, plaqueH + 0.04, 0.028);
      const plaqueFaceGeom = new THREE.PlaneGeometry(plaqueW, plaqueH);
      const lampBarGeom = new THREE.BoxGeometry(0.62, 0.055, 0.16);
      const bulbGeom = new THREE.PlaneGeometry(0.5, 0.036);
      const washGeom = new THREE.PlaneGeometry(artW + 1.4, artH + 1.1);

      cfg.items.forEach((item, idx) => {
        const slot = slots[idx];
        if (!slot) return;

        const artGroup = new THREE.Group();
        artGroup.position.copy(slot.pos);
        artGroup.rotation.y = slot.rotY;

        const wash = new THREE.Mesh(washGeom, washMat);
        wash.position.set(0.28, 0.18, 0.006);
        artGroup.add(wash);

        const artOffsetX = -0.34;
        const frame = new THREE.Mesh(outerFrameGeom, frameMat);
        frame.position.x = artOffsetX;
        const matBoard = new THREE.Mesh(matBoardGeom, matBoardMat);
        matBoard.position.x = artOffsetX;
        const innerGold = new THREE.Mesh(innerGoldGeom, innerGoldMat);
        innerGold.position.x = artOffsetX;
        artGroup.add(frame, matBoard, innerGold);

        const imgUrl = item.portrait || item.photo || "";
        const stopIndex = this.stops.length;

        const artMesh = new THREE.Mesh(canvasGeom, sharedPlaceholderArtMat);
        artMesh.position.set(artOffsetX, 0, 0.049);
        artMesh.userData.exhibit = item;
        artMesh.userData.stopIndex = stopIndex;
        artMesh.userData.hitKind = "art";
        artGroup.add(artMesh);
        this.clickableMeshes.push(artMesh);

        const lamp = new THREE.Mesh(lampBarGeom, lampMat);
        lamp.position.set(artOffsetX, artH / 2 + matPad + 0.25, 0.16);
        const bulb = new THREE.Mesh(bulbGeom, bulbMat);
        bulb.rotation.x = Math.PI / 2;
        bulb.position.set(artOffsetX, artH / 2 + matPad + 0.22, 0.17);
        artGroup.add(lamp, bulb);

        const plaqueX = artOffsetX + artW / 2 + matPad + 0.54;
        const plaqueY = -0.18;
        const plaqueBack = new THREE.Mesh(plaqueBackingGeom, plaqueBackingMat);
        plaqueBack.position.set(plaqueX, plaqueY, 0.014);

        const plaqueMesh = new THREE.Mesh(
          plaqueFaceGeom,
          cfg.isMemorial ? sharedPlaceholderPlaqueDarkMat : sharedPlaceholderPlaqueMat
        );
        plaqueMesh.position.set(plaqueX, plaqueY, 0.032);
        plaqueMesh.userData.exhibit = item;
        plaqueMesh.userData.stopIndex = stopIndex;
        plaqueMesh.userData.hitKind = "plaque";
        artGroup.add(plaqueBack, plaqueMesh);
        this.clickableMeshes.push(plaqueMesh);

        hallGroup.add(artGroup);

        // Register for fast proximity-based lazy hydration
        this.hydrateList.push({
          artMesh,
          plaqueMesh,
          item,
          imgUrl,
          artW,
          artH,
          isMemorial: cfg.isMemorial,
          x: slot.pos.x,
          z: slot.pos.z,
          hydrated: false,
        });

        const leftEdge = artOffsetX - (artW / 2 + matPad + 0.07);
        const rightEdge = plaqueX + plaqueW / 2 + 0.02;
        const unitCenterOffset = (leftEdge + rightEdge) / 2;
        const unitWidth = rightEdge - leftEdge;

        const rightAxis = new THREE.Vector3(Math.cos(slot.rotY), 0, -Math.sin(slot.rotY));
        const unitCenter = slot.pos.clone().addScaledVector(rightAxis, unitCenterOffset);
        const viewPos = unitCenter.clone().addScaledVector(slot.normal, 2.35);
        viewPos.y = this.eyeY;
        const viewYaw = Math.atan2(unitCenter.x - viewPos.x, unitCenter.z - viewPos.z) + Math.PI;

        // Peri stands clearly inside camera view beside the Info-Tafel!
        const guidePos = slot.pos
          .clone()
          .addScaledVector(rightAxis, plaqueX + 0.16)
          .addScaledVector(slot.normal, 1.02);
        guidePos.y = 0;

        this.stops.push({
          exhibit: item,
          hallId: cfg.id,
          artPos: unitCenter,
          normal: slot.normal.clone(),
          unitWidth,
          viewPos,
          viewYaw,
          viewPitch: 0.015,
          guidePos,
        });
      });

      // Place this Hall's Live 3D Glass Vitrines in the spacious center passages!
      cfg.vitrines.forEach((vit, vIdx) => {
        const vz =
          vitrinePositions[vIdx] !== undefined
            ? vitrinePositions[vIdx]
            : zSouth - 4.4 - vIdx * 10;
        const vx = 0;
        const showcase = createVitrineShowcase(vit, vx, vz, makeRichPlaqueTexture(vit, cfg.isMemorial));
        const stopIndex = this.stops.length;
        showcase.hitMesh.userData.stopIndex = stopIndex;
        showcase.plaqueMesh.userData.stopIndex = stopIndex;
        hallGroup.add(showcase.group);
        this.clickableMeshes.push(showcase.hitMesh, showcase.plaqueMesh);
        if (showcase.animate) this.animatedObjects.push(showcase.animate);

        const artPos = new THREE.Vector3(vx, 1.35, vz);
        const normal = new THREE.Vector3(0, 0, 1);
        const viewPos = new THREE.Vector3(vx, this.eyeY, vz + 3.05);
        const guidePos = new THREE.Vector3(vx + 0.92, 0, vz + 0.92);

        this.stops.push({
          exhibit: vit,
          hallId: cfg.id,
          artPos,
          normal,
          unitWidth: 2.3,
          viewPos,
          viewYaw: 0,
          viewPitch: -0.08,
          guidePos,
        });
      });

      // Benches & Plants in each Hall
      this.addMuseumBench(-5.8, zMid);
      this.addMuseumBench(5.8, zMid);
      this.addMuseumPlant(-hallHalfW + 1.2, zSouth - 1.4);
      this.addMuseumPlant(hallHalfW - 1.2, zSouth - 1.4);

      if (hIdx === 0) {
        this.addWelcomeLectern(-2.8, zSouth - 4.0);
      }

      cursorSouthZ = zNorth;
    });

    // Global connected bounds across ALL 4 Halls!
    this.bounds = {
      minX: -hallHalfW + 1.25,
      maxX: hallHalfW - 1.25,
      minZ: cursorSouthZ + 1.5,
      maxZ: -1.5,
    };

    // Place visitor at the grand South Foyer of Saal I
    this.pos.set(-5.2, this.eyeY, -2.5);
    this.yaw = -0.14;
    this.pitch = 0;
    this.targetPos = null;
    this.targetYaw = null;
    this.targetPitch = null;
    this.camera.position.copy(this.pos);
    this.updateHallVisibility();
    this.hydrateNearbyExhibits(6);
    this.notifyStopChange();
  }

  /* ---------- Walk smoothly into any of the 4 Connected Halls ---------- */
  walkToHall(hallId) {
    const zone = this.hallZones.find((z) => z.id === hallId);
    if (!zone) return;
    this.guidedPlaying = false;
    this.targetPos = zone.entryPos.clone();
    this.targetYaw = -0.12;
    this.targetPitch = 0;
    this.updateHallVisibility();
    this.hydrateNearbyExhibits(4);
  }

  /* ---------- Distance-Based Hall Culling & Lazy Exhibit Hydration ---------- */
  updateHallVisibility() {
    if (!this.hallGroups || !this.hallGroups.length) return;
    const z1 = this.pos.z;
    const z2 = this.targetPos ? this.targetPos.z : z1;
    for (let i = 0; i < this.hallGroups.length; i++) {
      const hg = this.hallGroups[i];
      const d1 = z1 > hg.maxZ ? z1 - hg.maxZ : z1 < hg.minZ ? hg.minZ - z1 : 0;
      const d2 = z2 > hg.maxZ ? z2 - hg.maxZ : z2 < hg.minZ ? hg.minZ - z2 : 0;
      hg.group.visible = Math.min(d1, d2) < 65;
    }
  }

  hydrateNearbyExhibits(budget = 2) {
    if (!this.hydrateList || !this.hydrateList.length) return;
    const px = this.pos.x;
    const pz = this.pos.z;
    const tx = this.targetPos ? this.targetPos.x : px;
    const tz = this.targetPos ? this.targetPos.z : pz;
    let count = 0;
    for (let i = 0; i < this.hydrateList.length && count < budget; i++) {
      const rec = this.hydrateList[i];
      if (rec.hydrated) continue;
      const d1 = Math.hypot(rec.x - px, rec.z - pz);
      const d2 = Math.hypot(rec.x - tx, rec.z - tz);
      if (Math.min(d1, d2) > 26) continue;

      rec.hydrated = true;
      count++;

      // Hydrate side Info-Tafel
      rec.plaqueMesh.material = new THREE.MeshBasicMaterial({
        map: makeRichPlaqueTexture(rec.item, rec.isMemorial),
      });

      // Hydrate framed artwork
      const title = rec.item.name || rec.item.title;
      const dateStr = rec.item.dates || rec.item.period || rec.item.country || "";
      const artMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.36,
        metalness: 0.04,
      });
      if (rec.imgUrl) {
        artMat.color.setHex(0x283044);
        this.enqueueTexture(rec.imgUrl, artMat, rec.artW, rec.artH, true, () => {
          artMat.color.setHex(0xffffff);
          artMat.map = makeTypographyArtTexture(title, rec.item.subtitle || rec.item.role || rec.item.location || "", dateStr, "#D4A44D");
          artMat.needsUpdate = true;
        });
      } else {
        artMat.map = makeTypographyArtTexture(title, rec.item.subtitle || rec.item.role || rec.item.location || "", dateStr, "#D4A44D");
      }
      rec.artMesh.material = artMat;
    }
  }

  /* ---------- Progressive Aspect-Preserving Texture Streaming ---------- */
  enqueueTexture(url, material, artW, artH, priority = false, onFallback = null) {
    const cacheKey = `${url}|${artW}x${artH}`;
    if (this.textureCache.has(cacheKey)) {
      material.color.setHex(0xffffff);
      material.map = this.textureCache.get(cacheKey);
      material.needsUpdate = true;
      return;
    }
    const job = { url, cacheKey, material, artW, artH, onFallback };
    if (priority) this.textureQueue.unshift(job);
    else this.textureQueue.push(job);
  }

  processTextureQueue() {
    let budget = 2;
    while (budget > 0 && this.textureQueue.length > 0) {
      const job = this.textureQueue.shift();
      if (this.textureCache.has(job.cacheKey)) {
        job.material.color.setHex(0xffffff);
        job.material.map = this.textureCache.get(job.cacheKey);
        job.material.needsUpdate = true;
        continue;
      }
      budget--;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        const tex = makeCoverImageTexture(img, job.artW, job.artH);
        tex.anisotropy = Math.min(2, this.renderer.capabilities.getMaxAnisotropy());
        this.textureCache.set(job.cacheKey, tex);
        job.material.color.setHex(0xffffff);
        job.material.map = tex;
        job.material.needsUpdate = true;
      };
      img.onerror = () => {
        if (job.onFallback) job.onFallback();
      };
      img.src = job.url;
    }
  }

  /* ---------- 3D PERI MASCOT GUIDE CONTROL ---------- */
  setPeriTargetByExhibitId(id, walkVisitorThere = true) {
    const idx = this.stops.findIndex((s) => s.exhibit.id === id);
    if (idx < 0) return false;
    const stop = this.stops[idx];
    if (!this.peri.group.visible) {
      // Spawn Peri right in front of the visitor so you see Peri start walking!
      const spawn = this.pos.clone().add(new THREE.Vector3(-Math.sin(this.yaw) * 2.2, 0, -Math.cos(this.yaw) * 2.2));
      spawn.y = 0;
      this.peri.placeAt(spawn);
    }
    this.peri.walkTo(stop.guidePos, stop.artPos);
    if (walkVisitorThere) {
      this.glideToStop(idx, false);
    }
    return true;
  }

  setPeriSpeaking(isSpeaking) {
    this.peri.isSpeaking = Boolean(isSpeaking);
  }

  clearGuideCompanion() {
    this.peri.hide();
    this.guideTrailDots.forEach((d) => { d.visible = false; });
  }

  getIdealStandDistance(unitWidth = 2.6) {
    const vHalf = THREE.MathUtils.degToRad(this.camera.fov / 2);
    const hTan = Math.tan(vHalf) * Math.max(0.42, this.camera.aspect);
    const needed = (unitWidth * 0.58) / hTan;
    return Math.max(2.4, Math.min(4.85, needed));
  }

  /* ---------- Story Path & Smooth Responsive Camera Glide ---------- */
  glideToStop(index, openOverlay = false) {
    if (!this.stops.length) return;
    const i = ((index % this.stops.length) + this.stops.length) % this.stops.length;
    this.currentStopIdx = i;
    const stop = this.stops[i];
    if (stop.normal) {
      const dist = this.getIdealStandDistance(stop.unitWidth || 2.6);
      const pos = stop.artPos.clone().addScaledVector(stop.normal, dist);
      pos.y = this.eyeY;
      pos.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, pos.x));
      pos.z = Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, pos.z));
      this.targetPos = pos;
    } else {
      this.targetPos = stop.viewPos.clone();
    }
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
    if (this.guidedPlaying) this.glideToStop(this.currentStopIdx, false);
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

  /* ---------- Input Handling ---------- */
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

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const artHits = this.raycaster.intersectObjects(this.clickableMeshes, false);
      if (artHits.length > 0 && artHits[0].distance < 24) {
        const hitObj = artHits[0].object;
        vp.classList.add("is-hover-art");
        this.stepRing.visible = false;
        if (this.callbacks.onHoverExhibit) {
          this.callbacks.onHoverExhibit(hitObj.userData.exhibit, hitObj.userData.hitKind || "art", e.clientX, e.clientY);
        }
        return;
      }

      vp.classList.remove("is-hover-art");
      if (this.callbacks.onHoverExhibit) this.callbacks.onHoverExhibit(null);

      if (this.floorMeshes.length) {
        const fHits = this.raycaster.intersectObjects(this.floorMeshes, false);
        if (fHits.length > 0 && fHits[0].distance < 38) {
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
      try { this.canvas.releasePointerCapture(e.pointerId); } catch {}
      if (Math.hypot(e.clientX - this.downX, e.clientY - this.downY) < 7) {
        this.handleSceneClick(e.clientX, e.clientY);
      }
    };
    this.canvas.addEventListener("pointerup", endDrag);
    this.canvas.addEventListener("pointercancel", endDrag);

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
    if (artHits.length > 0 && artHits[0].distance < 28) {
      const hitObj = artHits[0].object;
      const ex = hitObj.userData.exhibit;
      const stopIdx = hitObj.userData.stopIndex;
      const hitKind = hitObj.userData.hitKind || "art";
      this.guidedPlaying = false;

      if (hitKind === "plaque") {
        if (typeof stopIdx === "number") this.glideToStop(stopIdx, true);
        else if (this.callbacks.onOpenExhibit) this.callbacks.onOpenExhibit(ex);
      } else if (typeof stopIdx === "number") {
        this.glideToStop(stopIdx, false);
        if (this.callbacks.onStepToExhibit) this.callbacks.onStepToExhibit(ex, stopIdx);
      }
      return;
    }

    if (this.floorMeshes.length) {
      const fHits = this.raycaster.intersectObjects(this.floorMeshes, false);
      if (fHits.length > 0 && fHits[0].distance < 46) {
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
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 0.72 ? 68 : aspect < 1.05 ? 64 : 60;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  /* ---------- Live 2D Connected 4-Hall Floorplan Mini-Map ---------- */
  drawMinimap() {
    if (!this.minimapCanvas) return;
    const ctx = this.minimapCanvas.getContext("2d");
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const b = this.bounds;
    const spanX = Math.max(1, b.maxX - b.minX);
    const spanZ = Math.max(1, b.maxZ - b.minZ);
    const pad = 8;
    const toMX = (wx) => pad + ((wx - b.minX) / spanX) * (w - pad * 2);
    const toMY = (wz) => pad + ((wz - b.minZ) / spanZ) * (h - pad * 2);

    ctx.strokeStyle = "rgba(226, 180, 99, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    // Draw hall divider archway lines
    ctx.strokeStyle = "rgba(94, 211, 198, 0.4)";
    this.hallZones.forEach((hz, i) => {
      if (i > 0) {
        const y = toMY(hz.maxZ);
        ctx.beginPath();
        ctx.moveTo(pad, y);
        ctx.lineTo(w * 0.36, y);
        ctx.moveTo(w * 0.64, y);
        ctx.lineTo(w - pad, y);
        ctx.stroke();
      }
    });

    // Vitrines (cyan diamonds)
    this.stops.forEach((st, idx) => {
      if (st.exhibit.type === "vitrine") {
        ctx.fillStyle = "#5ED3C6";
        ctx.fillRect(toMX(st.artPos.x) - 2.5, toMY(st.artPos.z) - 2.5, 5, 5);
      } else if (idx === this.currentStopIdx) {
        ctx.fillStyle = "#E2B463";
        ctx.beginPath();
        ctx.arc(toMX(st.artPos.x), toMY(st.artPos.z), 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Peri Guide Dot on Minimap
    if (this.peri.group.visible) {
      ctx.fillStyle = "#E2B463";
      ctx.beginPath();
      ctx.arc(toMX(this.peri.group.position.x), toMY(this.peri.group.position.z), 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Live Visitor + Viewing Cone
    const px = toMX(this.pos.x);
    const py = toMY(this.pos.z);
    const ang = Math.atan2(-Math.cos(this.yaw), -Math.sin(this.yaw));

    ctx.fillStyle = "rgba(94, 211, 198, 0.3)";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, 14, ang - 0.45, ang + 0.45);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---------- 60 FPS Walkable Animation Loop ---------- */
  loop() {
    requestAnimationFrame(() => this.loop());
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;
    const prevX = this.pos.x;
    const prevZ = this.pos.z;

    this._frameCount = (this._frameCount || 0) + 1;
    if (this._frameCount % 6 === 0) {
      this.updateHallVisibility();
      this.hydrateNearbyExhibits(2);
      if (this.dirLightTarget) {
        this.dirLightTarget.position.set(this.pos.x, 0, this.pos.z - 2);
        this.dirLight.position.set(this.pos.x + 8, 16, this.pos.z + 9);
      }
    }
    this.processTextureQueue();

    // Animate all 7 live 3D Showcase Vitrine models!
    for (let i = 0; i < this.animatedObjects.length; i++) {
      this.animatedObjects[i](elapsed);
    }

    // 1. Keyboard + On-Screen Walk Pad
    const speed = 6.2 * dt;
    const turnSpeed = 1.9 * dt;
    const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    if (this.keys.has("w") || this.keys.has("arrowup") || this.padMove === "fwd") this.pos.addScaledVector(fwd, speed);
    if (this.keys.has("s") || this.keys.has("arrowdown") || this.padMove === "back") this.pos.addScaledVector(fwd, -speed);
    if (this.keys.has("a")) this.pos.addScaledVector(right, -speed * 0.85);
    if (this.keys.has("d")) this.pos.addScaledVector(right, speed * 0.85);
    if (this.keys.has("arrowleft") || this.padMove === "left") this.yaw += turnSpeed;
    if (this.keys.has("arrowright") || this.padMove === "right") this.yaw -= turnSpeed;

    // 2. Smooth Walk / Camera Flight
    if (this.targetPos) {
      this.pos.lerp(this.targetPos, Math.min(1, dt * 3.8));
      if (this.pos.distanceTo(this.targetPos) < 0.06) {
        this.pos.copy(this.targetPos);
        this.targetPos = null;
      }
    }
    if (this.targetYaw !== null) {
      let diff = ((this.targetYaw - this.yaw + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 5.0);
      if (Math.abs(diff) < 0.01) {
        this.yaw = this.targetYaw;
        this.targetYaw = null;
      }
    }
    if (this.targetPitch !== null) {
      this.pitch += (this.targetPitch - this.pitch) * Math.min(1, dt * 5.0);
      if (Math.abs(this.targetPitch - this.pitch) < 0.005) {
        this.pitch = this.targetPitch;
        this.targetPitch = null;
      }
    }

    this.pos.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.pos.x));
    this.pos.z = Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, this.pos.z));
    this.pos.y = this.eyeY;

    // Auto-detect which connected hall the visitor is currently standing in!
    const currentZone = this.hallZones.find((z) => this.pos.z <= z.maxZ && this.pos.z >= z.minZ);
    if (currentZone && currentZone.id !== this.activeHallId) {
      this.activeHallId = currentZone.id;
      if (this.callbacks.onHallChange) this.callbacks.onHallChange(currentZone.id);
    }

    const movedDist = Math.hypot(this.pos.x - prevX, this.pos.z - prevZ);
    if (movedDist > 0.003 && this.callbacks.onWalkStep) {
      this.callbacks.onWalkStep(movedDist, currentZone?.floorStyle || "oak");
    }

    // 3. Auto-Story-Path
    if (this.guidedPlaying && this.stops.length > 0) {
      this.guidedTimer += dt;
      if (this.guidedTimer >= 6.5) {
        this.guidedTimer = 0;
        this.glideToStop(this.currentStopIdx + 1, false);
      }
    }

    // 4. Update 3D Peri Mascot Guide + Floor Step Trail
    this.peri.update(dt, elapsed, this.pos);
    if (this.peri.group.visible) {
      const pPos = this.peri.group.position;
      const dist = Math.hypot(pPos.x - this.pos.x, pPos.z - this.pos.z);
      this.guideTrailDots.forEach((dot, i) => {
        if (dist < 3.4) dot.visible = false;
        else {
          const frac = (i + 1) / (this.guideTrailDots.length + 1);
          dot.position.set(this.pos.x + (pPos.x - this.pos.x) * frac, 0.022, this.pos.z + (pPos.z - this.pos.z) * frac);
          dot.visible = true;
        }
      });
    }

    if (this.stepRing.visible) {
      const s = 1 + Math.sin(elapsed * 5) * 0.08;
      this.stepRing.scale.set(s, 1, s);
    }

    this.camera.position.copy(this.pos);
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;

    this.renderer.render(this.scene, this.camera);
    if (this._frameCount % 3 === 0) {
      this.drawMinimap();
    }
  }
}
