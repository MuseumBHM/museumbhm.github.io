/**
 * MuseumBHM — UE5-Inspired Procedural PBR & HDR Studio IBL Module
 * Generates a real PMREM Image-Based Lighting environment map + cached micro-detail
 * PBR textures (fur, knit wool, pebbled leather, burled wood, brushed metal, contact AO)
 * so brass, glass, chrome, fur, and lacquer render with AAA specular realism in WebGL.
 */

import * as THREE from "../vendor/three.module.min.js";

const cache = new Map();

/**
 * Generates an HDR-style museum gallery PMREM environment map for real IBL reflections.
 */
export function createMuseumEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x282b34);

  // Warm museum skylights overhead (creates crisp glossy specular reflections on glass/chrome/eyes!)
  const skyMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.05, 2.75) });
  for (let i = -2; i <= 2; i++) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 2.2), skyMat);
    panel.position.set(0, 6.2, i * 4.2);
    panel.rotation.x = Math.PI / 2;
    envScene.add(panel);
  }

  // Soft warm limestone gallery walls (side bounce light)
  const wallWarm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.05, 0.96, 0.85) });
  const leftW = new THREE.Mesh(new THREE.PlaneGeometry(24, 8), wallWarm);
  leftW.position.set(-7, 2.5, 0);
  leftW.rotation.y = Math.PI / 2;
  const rightW = new THREE.Mesh(new THREE.PlaneGeometry(24, 8), wallWarm);
  rightW.position.set(7, 2.5, 0);
  rightW.rotation.y = -Math.PI / 2;
  envScene.add(leftW, rightW);

  // Golden accent track-light strips along gallery edges
  const goldStripMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.85, 1.05) });
  [-5.2, 5.2].forEach((x) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 18), goldStripMat);
    strip.position.set(x, 5.4, 0);
    strip.rotation.x = Math.PI / 2;
    envScene.add(strip);
  });

  // Subtle cool architectural skylight bounce from front/back
  const coolFill = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 1.05, 1.35) });
  const frontW = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), coolFill);
  frontW.position.set(0, 2.5, -10);
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), coolFill);
  backW.position.set(0, 2.5, 10);
  backW.rotation.y = Math.PI;
  envScene.add(frontW, backW);

  // Warm oak floor bounce
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.48, 0.38, 0.28) })
  );
  floorBounce.rotation.x = -Math.PI / 2;
  floorBounce.position.y = -1.5;
  envScene.add(floorBounce);

  const envRT = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return envRT.texture;
}

/**
 * Procedural soft fur color + bump textures for Red Panda Peri.
 */
export function getFurTextures(baseHex = "#C84B20", tipHex = "#E56A36", darkHex = "#8C2F12") {
  const key = `fur:${baseHex}:${tipHex}:${darkHex}`;
  if (cache.has(key)) return cache.get(key);

  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  const b = document.createElement("canvas");
  b.width = 256;
  b.height = 256;
  const btx = b.getContext("2d");

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  btx.fillStyle = "#787878";
  btx.fillRect(0, 0, 256, 256);

  // Deterministic pseudo-random soft fur strands
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 2400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 7 + rand() * 11;
    const dx = (rand() - 0.5) * 2.4;
    const pick = rand();
    ctx.strokeStyle = pick < 0.36 ? darkHex : pick < 0.72 ? baseHex : tipHex;
    ctx.globalAlpha = 0.38 + rand() * 0.42;
    ctx.lineWidth = 1.1 + rand() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx, y + len);
    ctx.stroke();

    const lum = Math.round(90 + rand() * 145);
    btx.strokeStyle = `rgb(${lum},${lum},${lum})`;
    btx.globalAlpha = 0.6;
    btx.lineWidth = 1.2;
    btx.beginPath();
    btx.moveTo(x, y);
    btx.lineTo(x + dx, y + len);
    btx.stroke();
  }
  ctx.globalAlpha = 1;
  btx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  const pair = { map, bumpMap };
  cache.set(key, pair);
  return pair;
}

/**
 * Procedural knitted wool texture for Peri's explorer scarf.
 */
export function getKnitTextures(baseHex = "#E2B463", ribHex = "#C2923E") {
  const key = `knit:${baseHex}:${ribHex}`;
  if (cache.has(key)) return cache.get(key);

  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");

  const b = document.createElement("canvas");
  b.width = 128;
  b.height = 128;
  const btx = b.getContext("2d");

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  btx.fillStyle = "#606060";
  btx.fillRect(0, 0, 128, 128);

  for (let x = 0; x < 128; x += 8) {
    for (let y = 0; y < 128; y += 8) {
      ctx.strokeStyle = ribHex;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 1, y);
      ctx.lineTo(x + 4, y + 6);
      ctx.lineTo(x + 7, y);
      ctx.stroke();

      btx.strokeStyle = "#d8d8d8";
      btx.lineWidth = 2.2;
      btx.beginPath();
      btx.moveTo(x + 1, y);
      btx.lineTo(x + 4, y + 6);
      btx.lineTo(x + 7, y);
      btx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 2);

  const pair = { map, bumpMap };
  cache.set(key, pair);
  return pair;
}

/**
 * Procedural pebbled expedition leather / canvas texture.
 */
export function getLeatherTextures(baseHex = "#5A3822", grainHex = "#3E2414") {
  const key = `leather:${baseHex}:${grainHex}`;
  if (cache.has(key)) return cache.get(key);

  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");

  const b = document.createElement("canvas");
  b.width = 128;
  b.height = 128;
  const btx = b.getContext("2d");

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  btx.fillStyle = "#707070";
  btx.fillRect(0, 0, 128, 128);

  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * 128;
    const y = rand() * 128;
    const r = 1 + rand() * 2.1;
    ctx.fillStyle = rand() > 0.5 ? grainHex : "rgba(255,255,255,0.06)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const g = Math.round(90 + rand() * 120);
    btx.fillStyle = `rgb(${g},${g},${g})`;
    btx.beginPath();
    btx.arc(x, y, r, 0, Math.PI * 2);
    btx.fill();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  const pair = { map, bumpMap };
  cache.set(key, pair);
  return pair;
}

/**
 * Procedural fine wood-grain lacquer texture for walnut plinths, violin, guitar & podium.
 */
export function getWoodTextures(baseHex = "#6B3E20", grainHex = "#3E200E") {
  const key = `wood:${baseHex}:${grainHex}`;
  if (cache.has(key)) return cache.get(key);

  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.14 + (Math.sin(y * 0.17) + 1) * 0.12;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const yy = y + Math.sin(x * 0.04 + y * 0.05) * 3.5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, map);
  return map;
}

/**
 * Soft radial Ambient Occlusion contact shadow decal (grounds objects like UE5 SSAO!).
 */
export function getContactShadowTexture() {
  if (cache.has("aoShadow")) return cache.get("aoShadow");
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, "rgba(10, 12, 18, 0.56)");
  g.addColorStop(0.52, "rgba(10, 12, 18, 0.24)");
  g.addColorStop(1, "rgba(10, 12, 18, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  cache.set("aoShadow", tex);
  return tex;
}
