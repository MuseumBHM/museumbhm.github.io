/**
 * MuseumBHM — AAA / UE5-Grade 3D Red Panda Travel Mascot Guide ("Peri")
 * Sculpted PBR fur textures (fox-red, warm cream, espresso-dark) with soft sheen,
 * clearcoat glossy eyes & wet nose catching HDR skylight reflections, fluffy
 * 7-ringed animated tail, knitted golden explorer scarf with tassels, stitched
 * pebbled-leather expedition backpack with rolled travel map & brass canteen,
 * brushed-chrome vintage travel camera, and soft AO contact shadow.
 */

import * as THREE from "../vendor/three.module.min.js";
import {
  getFurTextures,
  getKnitTextures,
  getLeatherTextures,
  getContactShadowTexture,
} from "./pbr-studio.js?v=ue5-pbr-v4";

function makePeriTagTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 256, 96);
  grad.addColorStop(0, "#1A2238");
  grad.addColorStop(1, "#0E1322");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = "#E2B463";
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = "#F5D28B";
  ctx.font = "800 32px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PERI · GUIDE", 128, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class PeriGuide3D {
  constructor() {
    this.group = new THREE.Group();
    this.group.visible = false;

    // Procedural PBR Micro-Textures
    const redFurTex = getFurTextures("#C94C20", "#E86D38", "#8F2D10");
    const deepFurTex = getFurTextures("#9E3714", "#BD4920", "#6B2008");
    const creamFurTex = getFurTextures("#FAF0E0", "#FFFFFF", "#E3D2B8");
    const darkFurTex = getFurTextures("#241815", "#3A2722", "#140D0B");
    const knitTex = getKnitTextures("#E4B662", "#B8842E");
    const leatherTex = getLeatherTextures("#5C3720", "#3B2010");
    const canvasTex = getLeatherTextures("#556E47", "#3D5232");

    // UE5-Inspired Physically Based Materials (Sheen + Clearcoat + IBL Reflections)
    const furRed = new THREE.MeshPhysicalMaterial({
      map: redFurTex.map,
      bumpMap: redFurTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.82,
      metalness: 0.0,
      sheen: 0.65,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0xff9b6a),
    });
    const furRedDeep = new THREE.MeshPhysicalMaterial({
      map: deepFurTex.map,
      bumpMap: deepFurTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.84,
      metalness: 0.0,
      sheen: 0.5,
      sheenColor: new THREE.Color(0xd96b38),
    });
    const furCream = new THREE.MeshPhysicalMaterial({
      map: creamFurTex.map,
      bumpMap: creamFurTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.85,
      metalness: 0.0,
      sheen: 0.55,
      sheenColor: new THREE.Color(0xffffff),
    });
    const furDark = new THREE.MeshPhysicalMaterial({
      map: darkFurTex.map,
      bumpMap: darkFurTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.78,
      metalness: 0.02,
      sheen: 0.4,
      sheenColor: new THREE.Color(0x523c34),
    });
    const noseMat = new THREE.MeshPhysicalMaterial({
      color: 0x161110,
      roughness: 0.16,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const eyeDark = new THREE.MeshPhysicalMaterial({
      color: 0x0d0908,
      roughness: 0.05,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
    });
    const irisWarm = new THREE.MeshStandardMaterial({
      color: 0x5c341a,
      roughness: 0.25,
      metalness: 0.05,
    });
    const eyeGlint = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mouthInner = new THREE.MeshStandardMaterial({ color: 0xd46363, roughness: 0.4 });

    // Travel Explorer Gear Materials ("der von den Reisesachen")
    const scarfGold = new THREE.MeshPhysicalMaterial({
      map: knitTex.map,
      bumpMap: knitTex.bumpMap,
      bumpScale: 0.024,
      roughness: 0.84,
      metalness: 0.0,
      sheen: 0.75,
      sheenColor: new THREE.Color(0xffe19c),
    });
    const packCanvas = new THREE.MeshStandardMaterial({
      map: canvasTex.map,
      bumpMap: canvasTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.82,
      metalness: 0.04,
    });
    const leatherMat = new THREE.MeshStandardMaterial({
      map: leatherTex.map,
      bumpMap: leatherTex.bumpMap,
      bumpScale: 0.02,
      roughness: 0.48,
      metalness: 0.08,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xe6b85c,
      roughness: 0.2,
      metalness: 0.92,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe6ebf2,
      roughness: 0.14,
      metalness: 0.95,
    });
    const mapRollMat = new THREE.MeshStandardMaterial({
      color: 0xf2e6cc,
      roughness: 0.82,
      metalness: 0.02,
    });
    const waxSealMat = new THREE.MeshPhysicalMaterial({
      color: 0xa62626,
      roughness: 0.35,
      clearcoat: 0.6,
    });
    const cameraBodyMat = new THREE.MeshStandardMaterial({
      map: leatherTex.map,
      color: 0x1d2028,
      roughness: 0.44,
      metalness: 0.3,
    });
    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a8f8a,
      emissive: 0x0e3d3a,
      roughness: 0.04,
      metalness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
    });

    // Grounded Soft AO Contact Shadow + Subtle Golden Locator Ring
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.05, 1.05),
      new THREE.MeshBasicMaterial({
        map: getContactShadowTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.012;
    this.group.add(contactShadow);

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.43, 40),
      new THREE.MeshBasicMaterial({
        color: 0xe2b463,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.48,
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.018;
    this.halo = halo;
    this.group.add(halo);

    this.bodyRoot = new THREE.Group();
    this.group.add(this.bodyRoot);

    /* ---------- 1. Sculpted Legs & Padded Red-Panda Paws ---------- */
    const legGeom = new THREE.CapsuleGeometry(0.088, 0.22, 10, 18);
    const pawGeom = new THREE.SphereGeometry(0.098, 18, 14);
    const toeGeom = new THREE.SphereGeometry(0.032, 10, 10);

    const buildLeg = (x) => {
      const leg = new THREE.Group();
      leg.position.set(x, 0.36, 0);
      const upper = new THREE.Mesh(legGeom, furDark);
      upper.position.y = -0.14;
      const paw = new THREE.Mesh(pawGeom, furDark);
      paw.scale.set(1.02, 0.6, 1.38);
      paw.position.set(0, -0.3, 0.04);
      leg.add(upper, paw);
      [-0.042, 0, 0.042].forEach((tx) => {
        const toe = new THREE.Mesh(toeGeom, furDark);
        toe.position.set(tx, -0.32, 0.145);
        leg.add(toe);
      });
      return leg;
    };
    this.leftLeg = buildLeg(-0.125);
    this.rightLeg = buildLeg(0.125);
    this.bodyRoot.add(this.leftLeg, this.rightLeg);

    /* ---------- 2. Plump Sculpted Red Panda Torso + Dark Belly ---------- */
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.245, 0.34, 14, 24), furRed);
    torso.position.y = 0.68;
    torso.scale.set(1.04, 1.0, 0.94);
    this.bodyRoot.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.205, 20, 16), furDark);
    belly.scale.set(0.86, 1.16, 0.46);
    belly.position.set(0, 0.63, 0.165);
    this.bodyRoot.add(belly);

    // Knitted Ribbed Golden Explorer Scarf + Flowing Tasseled Tail
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.058, 16, 32), scarfGold);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.set(0, 0.96, 0.01);
    this.bodyRoot.add(scarfRing);

    this.scarfTail = new THREE.Group();
    this.scarfTail.position.set(0.135, 0.94, 0.2);
    const tailStrip = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.25, 0.032), scarfGold);
    tailStrip.position.set(0.015, -0.12, 0.01);
    tailStrip.rotation.z = -0.15;
    this.scarfTail.add(tailStrip);
    for (let t = -1; t <= 1; t++) {
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.007, 0.055, 8), brassMat);
      tassel.position.set(0.035 + t * 0.026, -0.265, 0.01);
      this.scarfTail.add(tassel);
    }
    this.bodyRoot.add(this.scarfTail);

    // Cross-body Leather Strap + Brushed-Chrome Vintage Travel Camera + PERI Badge
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.018, 10, 32), leatherMat);
    strap.position.set(0, 0.72, 0.01);
    strap.rotation.set(0.12, 0.32, 0.52);
    this.bodyRoot.add(strap);

    const camGroup = new THREE.Group();
    camGroup.position.set(-0.095, 0.67, 0.25);
    camGroup.rotation.z = 0.08;
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.082, 0.055), cameraBodyMat);
    const camTopPlate = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.024, 0.058), chromeMat);
    camTopPlate.position.set(0, 0.044, 0);
    const camDial = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.016, 14), brassMat);
    camDial.position.set(0.04, 0.06, 0);
    const camViewfinder = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.018, 0.015), lensGlassMat);
    camViewfinder.position.set(-0.032, 0.044, 0.028);
    const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.035, 0.042, 20), chromeMat);
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.set(0.008, -0.004, 0.038);
    const lensGlass = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 12), lensGlassMat);
    lensGlass.scale.set(1, 1, 0.35);
    lensGlass.position.set(0.008, -0.004, 0.056);
    camGroup.add(camBody, camTopPlate, camDial, camViewfinder, lensBarrel, lensGlass);
    this.bodyRoot.add(camGroup);

    const badgeFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.072, 0.012), brassMat);
    badgeFrame.position.set(0.095, 0.74, 0.232);
    const badgeFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.168, 0.062),
      new THREE.MeshBasicMaterial({ map: makePeriTagTexture() })
    );
    badgeFace.position.set(0.095, 0.74, 0.239);
    this.bodyRoot.add(badgeFrame, badgeFace);

    /* ---------- 3. Stitched Expedition Travel Backpack + Rolled Map & Canteen ---------- */
    const packGroup = new THREE.Group();
    packGroup.position.set(0, 0.72, -0.255);

    const packMain = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.37, 0.19), packCanvas);
    const packFlap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.205), leatherMat);
    packFlap.position.set(0, 0.13, -0.005);
    const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.065), packCanvas);
    packPocket.position.set(0, -0.07, -0.105);

    // Two vertical leather buckle straps
    [-0.09, 0.09].forEach((bx) => {
      const lStrap = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.24, 0.022), leatherMat);
      lStrap.position.set(bx, 0.03, -0.102);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.045, 0.028), brassMat);
      buckle.position.set(bx, 0.055, -0.106);
      packGroup.add(lStrap, buckle);
    });

    // Side Brass Travel Canteen!
    const canteen = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.13, 16), brassMat);
    canteen.position.set(-0.205, -0.05, -0.02);
    const canteenCap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12), leatherMat);
    canteenCap.position.set(-0.205, 0.03, -0.02);
    packGroup.add(canteen, canteenCap);

    // Rolled Parchment Travel Map with Leather Ties & Red Wax Seal
    const mapRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.4, 18), mapRollMat);
    mapRoll.rotation.z = Math.PI / 2;
    mapRoll.position.set(0, 0.225, -0.01);
    [-0.115, 0.115].forEach((tx) => {
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.011, 10, 20), leatherMat);
      tie.rotation.y = Math.PI / 2;
      tie.position.set(tx, 0.225, -0.01);
      packGroup.add(tie);
    });
    const waxSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 14), waxSealMat);
    waxSeal.rotation.x = Math.PI / 2;
    waxSeal.position.set(0, 0.225, -0.068);
    packGroup.add(packMain, packFlap, packPocket, mapRoll, waxSeal);
    this.bodyRoot.add(packGroup);

    /* ---------- 4. Sculpted Bushy 7-Ringed Red Panda Tail ---------- */
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 0.43, -0.2);

    const tailRings = [
      { z: -0.09, y: -0.02, r: 0.105, mat: furRed },
      { z: -0.2, y: -0.035, r: 0.128, mat: furCream },
      { z: -0.32, y: -0.02, r: 0.142, mat: furRed },
      { z: -0.45, y: 0.01, r: 0.14, mat: furCream },
      { z: -0.57, y: 0.045, r: 0.128, mat: furRedDeep },
      { z: -0.68, y: 0.085, r: 0.108, mat: furCream },
      { z: -0.78, y: 0.12, r: 0.086, mat: furDark },
    ];
    tailRings.forEach((seg) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(seg.r, 18, 14), seg.mat);
      s.scale.set(1.04, 0.96, 1.28);
      s.position.set(0, seg.y, seg.z);
      this.tailGroup.add(s);
    });
    this.bodyRoot.add(this.tailGroup);

    /* ---------- 5. Articulated Forearms & Paws ---------- */
    const armGeom = new THREE.CapsuleGeometry(0.07, 0.24, 10, 16);
    const handGeom = new THREE.SphereGeometry(0.074, 16, 14);

    const buildArm = (x) => {
      const arm = new THREE.Group();
      arm.position.set(x, 0.87, 0.02);
      const aMesh = new THREE.Mesh(armGeom, furDark);
      aMesh.position.y = -0.14;
      const hMesh = new THREE.Mesh(handGeom, furDark);
      hMesh.position.y = -0.285;
      arm.add(aMesh, hMesh);
      return arm;
    };
    this.leftArm = buildArm(-0.275);
    this.rightArm = buildArm(0.275);
    this.bodyRoot.add(this.leftArm, this.rightArm);

    /* ---------- 6. Sculpted Expressive Red Panda Head, Fluffy Cheeks & Clearcoat Eyes ---------- */
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.22, 0.02);

    const headBase = new THREE.Mesh(new THREE.SphereGeometry(0.258, 28, 22), furRed);
    headBase.scale.set(1.13, 0.94, 0.96);
    this.headGroup.add(headBase);

    // Fluffy Layered White Cheeks + Side Cheek Tufts
    const cheekGeom = new THREE.SphereGeometry(0.118, 18, 14);
    const tuftGeom = new THREE.ConeGeometry(0.055, 0.11, 12);
    [-1, 1].forEach((side) => {
      const cheek = new THREE.Mesh(cheekGeom, furCream);
      cheek.scale.set(1.18, 0.78, 0.66);
      cheek.position.set(side * 0.152, -0.062, 0.165);

      const tuft = new THREE.Mesh(tuftGeom, furCream);
      tuft.rotation.z = -side * 1.18;
      tuft.position.set(side * 0.275, -0.065, 0.06);
      this.headGroup.add(cheek, tuft);
    });

    // Soft Cream Snout + Glossy Wet-Look Black Button Nose
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.106, 20, 16), furCream);
    snout.scale.set(1.2, 0.82, 0.96);
    snout.position.set(0, -0.056, 0.218);
    this.headGroup.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.039, 16, 14), noseMat);
    nose.scale.set(1.28, 0.84, 0.92);
    nose.position.set(0, -0.018, 0.308);
    this.headGroup.add(nose);

    // Signature Deep-Rust Teardrop Facial Stripes + Cream Eyebrow Dots
    const stripeGeom = new THREE.CapsuleGeometry(0.018, 0.055, 6, 10);
    const browGeom = new THREE.SphereGeometry(0.038, 14, 12);
    [-1, 1].forEach((side) => {
      const stripe = new THREE.Mesh(stripeGeom, furRedDeep);
      stripe.position.set(side * 0.088, -0.042, 0.238);
      stripe.rotation.z = -side * 0.24;

      const brow = new THREE.Mesh(browGeom, furCream);
      brow.scale.set(1.24, 0.72, 0.52);
      brow.position.set(side * 0.098, 0.098, 0.224);
      this.headGroup.add(stripe, brow);
    });

    // Layered Clearcoat Glossy Eyes (Warm Iris Ring + Dark Pupil + Dual Catchlights!)
    const eyeGeom = new THREE.SphereGeometry(0.044, 18, 16);
    const irisGeom = new THREE.TorusGeometry(0.026, 0.008, 8, 18);
    const glintBig = new THREE.SphereGeometry(0.013, 10, 10);
    const glintSmall = new THREE.SphereGeometry(0.006, 8, 8);

    const buildEye = (x) => {
      const eye = new THREE.Group();
      eye.position.set(x, 0.034, 0.23);
      const ball = new THREE.Mesh(eyeGeom, eyeDark);
      const iris = new THREE.Mesh(irisGeom, irisWarm);
      iris.position.set(0, 0, 0.034);
      const g1 = new THREE.Mesh(glintBig, eyeGlint);
      g1.position.set(0.014, 0.015, 0.037);
      const g2 = new THREE.Mesh(glintSmall, eyeGlint);
      g2.position.set(-0.012, -0.012, 0.039);
      eye.add(ball, iris, g1, g2);
      return eye;
    };
    this.leftEye = buildEye(-0.1);
    this.rightEye = buildEye(0.1);
    this.headGroup.add(this.leftEye, this.rightEye);

    // Animated Speaking Mouth
    this.mouth = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), mouthInner);
    this.mouth.scale.set(1.35, 0.32, 0.55);
    this.mouth.position.set(0, -0.098, 0.288);
    this.headGroup.add(this.mouth);

    // Sculpted Pointed-Rounded Red Panda Ears with White Rim & Inner Tuft
    const buildEar = (side) => {
      const ear = new THREE.Group();
      ear.position.set(side * 0.215, 0.195, 0.02);
      ear.rotation.z = -side * 0.34;
      ear.rotation.x = 0.12;
      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.098, 0.18, 18), furCream);
      const back = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.168, 18), furRedDeep);
      back.position.set(0, -0.005, -0.018);
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.112, 14), furDark);
      inner.position.set(0, -0.015, 0.032);
      ear.add(outer, back, inner);
      return ear;
    };
    this.leftEar = buildEar(-1);
    this.rightEar = buildEar(1);
    this.headGroup.add(this.leftEar, this.rightEar);

    this.bodyRoot.add(this.headGroup);

    // Enable soft shadow casting on Peri's meshes
    this.bodyRoot.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    this.bodyRoot.scale.setScalar(1.02);

    this.targetPos = null;
    this.lookAtPos = null;
    this.isWalking = false;
    this.isSpeaking = false;
    this.walkCycle = 0;
  }

  placeAt(pos) {
    this.group.position.set(pos.x, 0, pos.z);
    this.group.visible = true;
  }

  walkTo(targetPos, lookAtPos = null) {
    this.group.visible = true;
    this.targetPos = targetPos.clone();
    this.targetPos.y = 0;
    this.lookAtPos = lookAtPos ? lookAtPos.clone() : null;
    const dx = this.targetPos.x - this.group.position.x;
    const dz = this.targetPos.z - this.group.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 6.5) {
      const approach = 4.2;
      this.group.position.x = this.targetPos.x - (dx / dist) * approach;
      this.group.position.z = this.targetPos.z - (dz / dist) * approach;
      this.group.position.y = 0;
    }
  }

  hide() {
    this.group.visible = false;
    this.targetPos = null;
    this.isWalking = false;
    this.isSpeaking = false;
  }

  update(dt, elapsed, visitorPos) {
    if (!this.group.visible) return;

    this.isWalking = false;
    if (this.targetPos) {
      const dx = this.targetPos.x - this.group.position.x;
      const dz = this.targetPos.z - this.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.12) {
        this.isWalking = true;
        const step = Math.min(dist, dt * 5.2);
        this.group.position.x += (dx / dist) * step;
        this.group.position.z += (dz / dist) * step;
        this.rotateTowards(Math.atan2(dx, dz), dt * 7);
      } else {
        this.group.position.x = this.targetPos.x;
        this.group.position.z = this.targetPos.z;
        if (visitorPos) {
          const vx = visitorPos.x - this.group.position.x;
          const vz = visitorPos.z - this.group.position.z;
          this.rotateTowards(Math.atan2(vx, vz), dt * 4.5);
        }
      }
    }

    if (this.isWalking) {
      this.walkCycle += dt * 11.0;
      const swing = Math.sin(this.walkCycle) * 0.58;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.72;
      this.rightArm.rotation.x = swing * 0.72;
      this.rightArm.rotation.z = 0;
      this.bodyRoot.position.y = Math.abs(Math.sin(this.walkCycle)) * 0.065;
      this.tailGroup.rotation.y = Math.sin(this.walkCycle) * 0.3;
      this.tailGroup.rotation.x = 0.08 + Math.abs(Math.sin(this.walkCycle)) * 0.06;
    } else {
      this.leftLeg.rotation.x *= 0.85;
      this.rightLeg.rotation.x *= 0.85;
      this.bodyRoot.position.y = Math.sin(elapsed * 2.5) * 0.018;
      this.tailGroup.rotation.y = Math.sin(elapsed * (this.isSpeaking ? 4.4 : 2.1)) * 0.24;
      this.tailGroup.rotation.x = 0.04;

      if (this.isSpeaking) {
        this.rightArm.rotation.x = -0.82 + Math.sin(elapsed * 4.5) * 0.24;
        this.rightArm.rotation.z = 0.24 + Math.cos(elapsed * 3.1) * 0.1;
        this.leftArm.rotation.x = -0.22 + Math.sin(elapsed * 3.4) * 0.12;
        this.headGroup.rotation.z = Math.sin(elapsed * 2.2) * 0.08;
        this.headGroup.rotation.y = Math.sin(elapsed * 1.8) * 0.14;
      } else {
        this.rightArm.rotation.x *= 0.88;
        this.rightArm.rotation.z *= 0.88;
        this.leftArm.rotation.x *= 0.88;
        this.headGroup.rotation.z *= 0.88;
        this.headGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.09;
      }
    }

    // Subtle ear twitch & scarf flutter
    this.leftEar.rotation.z = 0.34 + Math.sin(elapsed * 2.8) * 0.04;
    this.rightEar.rotation.z = -0.34 - Math.sin(elapsed * 2.8 + 0.7) * 0.04;
    this.scarfTail.rotation.x = Math.sin(elapsed * (this.isWalking ? 9 : 2.5)) * 0.12;

    // Natural Eye Blinking
    const blinkPhase = elapsed % 4.1;
    const blinkScale = blinkPhase > 3.94 ? 0.12 : 1.0;
    this.leftEye.scale.y = blinkScale;
    this.rightEye.scale.y = blinkScale;

    // Audio-Synced Speaking Mouth
    if (this.isSpeaking) {
      const talk = 0.45 + Math.abs(Math.sin(elapsed * 14.5)) * 0.95;
      this.mouth.scale.set(1.35 + talk * 0.15, talk, 0.55);
    } else {
      this.mouth.scale.set(1.25, 0.25, 0.55);
    }

    const pulse = 1 + Math.sin(elapsed * 3.8) * 0.07;
    this.halo.scale.set(pulse, pulse, 1);
  }

  rotateTowards(targetYaw, factor) {
    let diff = ((targetYaw - this.group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    this.group.rotation.y += diff * Math.min(1, factor);
  }
}
