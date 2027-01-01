/**
 * MuseumBHM — 3D Red Panda Travel Mascot Guide ("Peri")
 * Cute stylized Red Panda with iconic ringed bushy tail, cream cheek/ear/eyebrow
 * markings, explorer travel backpack with rolled map, golden scarf, vintage travel
 * camera, blinking eyes, audio-synced speaking mouth, and walking/pointing animations.
 */

import * as THREE from "../vendor/three.module.min.js";

function makePeriTagTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#1B243B";
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = "#E2B463";
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = "#E2B463";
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

    // Red Panda & Travel Explorer Materials
    const furRed = new THREE.MeshStandardMaterial({ color: 0xcc5224, roughness: 0.72, metalness: 0.02 });
    const furRedDeep = new THREE.MeshStandardMaterial({ color: 0xa83e18, roughness: 0.76, metalness: 0.02 });
    const furCream = new THREE.MeshStandardMaterial({ color: 0xfaf0df, roughness: 0.78, metalness: 0.01 });
    const furDark = new THREE.MeshStandardMaterial({ color: 0x241916, roughness: 0.7, metalness: 0.04 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0x151110, roughness: 0.28, metalness: 0.12 });
    const eyeDark = new THREE.MeshStandardMaterial({ color: 0x120d0c, roughness: 0.12, metalness: 0.2 });
    const eyeGlint = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mouthInner = new THREE.MeshBasicMaterial({ color: 0xd96b6b });

    // Travel Gear Materials ("der von den Reisesachen")
    const scarfGold = new THREE.MeshStandardMaterial({ color: 0xe2b463, roughness: 0.55, metalness: 0.08 });
    const packCanvas = new THREE.MeshStandardMaterial({ color: 0x5c734c, roughness: 0.78, metalness: 0.04 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x593720, roughness: 0.52, metalness: 0.08 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xe2b463, roughness: 0.26, metalness: 0.82 });
    const mapRollMat = new THREE.MeshStandardMaterial({ color: 0xf0e4cb, roughness: 0.82, metalness: 0.02 });
    const cameraBodyMat = new THREE.MeshStandardMaterial({ color: 0x222630, roughness: 0.35, metalness: 0.45 });
    const lensMat = new THREE.MeshStandardMaterial({ color: 0x5ed3c6, emissive: 0x1c6b66, roughness: 0.15, metalness: 0.7 });

    // Soft glowing floor locator halo under Peri's paws
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.44, 36),
      new THREE.MeshBasicMaterial({
        color: 0xe2b463,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.52,
      })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.02;
    this.halo = halo;
    this.group.add(halo);

    this.bodyRoot = new THREE.Group();
    this.group.add(this.bodyRoot);

    /* ---------- 1. Legs & Dark Red-Panda Paws ---------- */
    const legGeom = new THREE.CapsuleGeometry(0.085, 0.22, 8, 12);
    const pawGeom = new THREE.SphereGeometry(0.095, 14, 12);

    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.12, 0.36, 0);
    const lLegMesh = new THREE.Mesh(legGeom, furDark);
    lLegMesh.position.y = -0.14;
    const lPaw = new THREE.Mesh(pawGeom, furDark);
    lPaw.scale.set(1.0, 0.62, 1.35);
    lPaw.position.set(0, -0.3, 0.04);
    this.leftLeg.add(lLegMesh, lPaw);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.12, 0.36, 0);
    const rLegMesh = new THREE.Mesh(legGeom, furDark);
    rLegMesh.position.y = -0.14;
    const rPaw = new THREE.Mesh(pawGeom, furDark);
    rPaw.scale.set(1.0, 0.62, 1.35);
    rPaw.position.set(0, -0.3, 0.04);
    this.rightLeg.add(rLegMesh, rPaw);
    this.bodyRoot.add(this.leftLeg, this.rightLeg);

    /* ---------- 2. Cozy Plump Red Panda Torso + Dark Belly ---------- */
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.34, 12, 18), furRed);
    torso.position.y = 0.68;
    torso.scale.set(1.02, 1.0, 0.92);
    this.bodyRoot.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 14), furDark);
    belly.scale.set(0.86, 1.15, 0.45);
    belly.position.set(0, 0.64, 0.16);
    this.bodyRoot.add(belly);

    // Explorer Golden Scarf wrapped around neck + fluttering scarf tail
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.055, 12, 24), scarfGold);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.set(0, 0.96, 0.01);
    this.bodyRoot.add(scarfRing);

    this.scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.03), scarfGold);
    this.scarfTail.position.set(0.13, 0.84, 0.21);
    this.scarfTail.rotation.z = -0.18;
    this.bodyRoot.add(this.scarfTail);

    // Cross-body leather strap + Vintage Travel Camera + PERI Guide Badge
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.018, 8, 28), leatherMat);
    strap.position.set(0, 0.72, 0.01);
    strap.rotation.set(0.12, 0.32, 0.52);
    this.bodyRoot.add(strap);

    const camGroup = new THREE.Group();
    camGroup.position.set(-0.09, 0.67, 0.245);
    camGroup.rotation.z = 0.08;
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.085, 0.055), cameraBodyMat);
    const camTop = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.025, 0.04), brassMat);
    camTop.position.set(-0.02, 0.05, 0);
    const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.045, 14), lensMat);
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(0.01, 0, 0.038);
    camGroup.add(camBody, camTop, camLens);
    this.bodyRoot.add(camGroup);

    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.17, 0.065),
      new THREE.MeshBasicMaterial({ map: makePeriTagTexture() })
    );
    badge.position.set(0.09, 0.74, 0.232);
    this.bodyRoot.add(badge);

    /* ---------- 3. Explorer Travel Backpack + Rolled Map ("Reisesachen") ---------- */
    const packGroup = new THREE.Group();
    packGroup.position.set(0, 0.72, -0.25);

    const packMain = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.18), packCanvas);
    const packFlap = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.11, 0.195), leatherMat);
    packFlap.position.set(0, 0.13, -0.005);
    const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), packCanvas);
    packPocket.position.set(0, -0.07, -0.1);
    const buckleL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.02), brassMat);
    buckleL.position.set(-0.09, 0.06, -0.1);
    const buckleR = buckleL.clone();
    buckleR.position.x = 0.09;

    // Rolled Travel Map / Bedroll strapped to top of backpack
    const mapRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.38, 14), mapRollMat);
    mapRoll.rotation.z = Math.PI / 2;
    mapRoll.position.set(0, 0.22, -0.01);
    const tieL = new THREE.Mesh(new THREE.TorusGeometry(0.057, 0.01, 8, 16), leatherMat);
    tieL.rotation.y = Math.PI / 2;
    tieL.position.set(-0.11, 0.22, -0.01);
    const tieR = tieL.clone();
    tieR.position.x = 0.11;

    packGroup.add(packMain, packFlap, packPocket, buckleL, buckleR, mapRoll, tieL, tieR);
    this.bodyRoot.add(packGroup);

    /* ---------- 4. Iconic Fluffy Ringed Red Panda Tail! ---------- */
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 0.44, -0.2);

    const tailRings = [
      { z: -0.1, y: -0.02, r: 0.105, mat: furRed },
      { z: -0.22, y: -0.03, r: 0.125, mat: furCream },
      { z: -0.35, y: -0.01, r: 0.135, mat: furRed },
      { z: -0.48, y: 0.02, r: 0.13, mat: furCream },
      { z: -0.6, y: 0.06, r: 0.115, mat: furRedDeep },
      { z: -0.71, y: 0.1, r: 0.09, mat: furDark },
    ];
    tailRings.forEach((seg) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(seg.r, 14, 12), seg.mat);
      s.scale.set(1.0, 0.96, 1.25);
      s.position.set(0, seg.y, seg.z);
      this.tailGroup.add(s);
    });
    this.bodyRoot.add(this.tailGroup);

    /* ---------- 5. Articulated Arms (Dark Red-Panda Forelegs) ---------- */
    const armGeom = new THREE.CapsuleGeometry(0.068, 0.24, 8, 12);
    const handGeom = new THREE.SphereGeometry(0.072, 12, 12);

    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.27, 0.87, 0.02);
    const lArmMesh = new THREE.Mesh(armGeom, furDark);
    lArmMesh.position.y = -0.14;
    const lHand = new THREE.Mesh(handGeom, furDark);
    lHand.position.y = -0.28;
    this.leftArm.add(lArmMesh, lHand);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.27, 0.87, 0.02);
    const rArmMesh = new THREE.Mesh(armGeom, furDark);
    rArmMesh.position.y = -0.14;
    const rHand = new THREE.Mesh(handGeom, furDark);
    rHand.position.y = -0.28;
    this.rightArm.add(rArmMesh, rHand);
    this.bodyRoot.add(this.leftArm, this.rightArm);

    /* ---------- 6. Expressive Red Panda Head, Ears, Cheek Markings & Speaking Mouth ---------- */
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.22, 0.02);

    // Main Fox-Red Fluffy Head (slightly wider cheeks like a real Red Panda!)
    const headBase = new THREE.Mesh(new THREE.SphereGeometry(0.255, 22, 18), furRed);
    headBase.scale.set(1.12, 0.94, 0.96);
    this.headGroup.add(headBase);

    // Iconic Creamy-White Cheeks
    const cheekGeom = new THREE.SphereGeometry(0.115, 14, 12);
    const cheekL = new THREE.Mesh(cheekGeom, furCream);
    cheekL.scale.set(1.15, 0.78, 0.65);
    cheekL.position.set(-0.15, -0.06, 0.165);
    const cheekR = cheekL.clone();
    cheekR.position.x = 0.15;
    this.headGroup.add(cheekL, cheekR);

    // White Snout / Muzzle + Glossy Black Button Nose
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), furCream);
    snout.scale.set(1.18, 0.82, 0.95);
    snout.position.set(0, -0.055, 0.215);
    this.headGroup.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), noseMat);
    nose.scale.set(1.25, 0.85, 0.9);
    nose.position.set(0, -0.02, 0.305);
    this.headGroup.add(nose);

    // Cute Dark Teardrop Stripes beneath eyes (signature Red Panda facial mark!)
    const stripeGeom = new THREE.BoxGeometry(0.034, 0.085, 0.02);
    const stripeL = new THREE.Mesh(stripeGeom, furRedDeep);
    stripeL.position.set(-0.085, -0.04, 0.235);
    stripeL.rotation.z = 0.22;
    const stripeR = new THREE.Mesh(stripeGeom, furRedDeep);
    stripeR.position.set(0.085, -0.04, 0.235);
    stripeR.rotation.z = -0.22;
    this.headGroup.add(stripeL, stripeR);

    // Cute White Eyebrow Dots
    const browGeom = new THREE.SphereGeometry(0.036, 10, 10);
    const browL = new THREE.Mesh(browGeom, furCream);
    browL.scale.set(1.2, 0.72, 0.5);
    browL.position.set(-0.095, 0.095, 0.22);
    const browR = browL.clone();
    browR.position.x = 0.095;
    this.headGroup.add(browL, browR);

    // Big Glossy Red Panda Eyes + Sparkle Catchlights (Blinking!)
    const eyeGeom = new THREE.SphereGeometry(0.042, 14, 12);
    const glintGeom = new THREE.SphereGeometry(0.014, 8, 8);

    this.leftEye = new THREE.Group();
    this.leftEye.position.set(-0.098, 0.032, 0.228);
    const lEyeBall = new THREE.Mesh(eyeGeom, eyeDark);
    const lGlint = new THREE.Mesh(glintGeom, eyeGlint);
    lGlint.position.set(0.013, 0.014, 0.034);
    this.leftEye.add(lEyeBall, lGlint);

    this.rightEye = new THREE.Group();
    this.rightEye.position.set(0.098, 0.032, 0.228);
    const rEyeBall = new THREE.Mesh(eyeGeom, eyeDark);
    const rGlint = new THREE.Mesh(glintGeom, eyeGlint);
    rGlint.position.set(0.013, 0.014, 0.034);
    this.rightEye.add(rEyeBall, rGlint);
    this.headGroup.add(this.leftEye, this.rightEye);

    // Animated Speaking Mouth (opens gently while narrating audio tour!)
    this.mouth = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), mouthInner);
    this.mouth.scale.set(1.35, 0.35, 0.55);
    this.mouth.position.set(0, -0.098, 0.285);
    this.headGroup.add(this.mouth);

    // Signature Pointed-Rounded Red Panda Ears with White Rim!
    const buildEar = (side) => {
      const ear = new THREE.Group();
      ear.position.set(side * 0.21, 0.19, 0.02);
      ear.rotation.z = -side * 0.34;
      ear.rotation.x = 0.12;
      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.175, 14), furCream);
      const back = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.165, 14), furRedDeep);
      back.position.set(0, -0.005, -0.018);
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.11, 12), furDark);
      inner.position.set(0, -0.015, 0.03);
      ear.add(outer, back, inner);
      return ear;
    };
    this.leftEar = buildEar(-1);
    this.rightEar = buildEar(1);
    this.headGroup.add(this.leftEar, this.rightEar);

    this.bodyRoot.add(this.headGroup);

    // Scale Peri to a charming, clearly visible museum-guide height (~1.48m)
    this.bodyRoot.scale.setScalar(1.02);

    // Navigation & animation state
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
      // Smoothly bring Peri into nearby corridor so visitor watches Peri walk up into frame!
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

    // 1. Move smoothly toward target stop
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
        const desiredYaw = Math.atan2(dx, dz);
        this.rotateTowards(desiredYaw, dt * 7);
      } else {
        this.group.position.x = this.targetPos.x;
        this.group.position.z = this.targetPos.z;
        // Turn warmly toward visitor when standing and explaining!
        if (visitorPos) {
          const vx = visitorPos.x - this.group.position.x;
          const vz = visitorPos.z - this.group.position.z;
          this.rotateTowards(Math.atan2(vx, vz), dt * 4.5);
        }
      }
    }

    // 2. Walking vs Explaining Arm/Leg/Tail/Ear Animation
    if (this.isWalking) {
      this.walkCycle += dt * 11.0;
      const swing = Math.sin(this.walkCycle) * 0.58;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.72;
      this.rightArm.rotation.x = swing * 0.72;
      this.rightArm.rotation.z = 0;
      this.bodyRoot.position.y = Math.abs(Math.sin(this.walkCycle)) * 0.065;
      this.tailGroup.rotation.y = Math.sin(this.walkCycle) * 0.28;
      this.tailGroup.rotation.x = 0.08 + Math.abs(Math.sin(this.walkCycle)) * 0.06;
    } else {
      this.leftLeg.rotation.x *= 0.85;
      this.rightLeg.rotation.x *= 0.85;
      this.bodyRoot.position.y = Math.sin(elapsed * 2.6) * 0.02;
      // Happy red panda tail wag!
      this.tailGroup.rotation.y = Math.sin(elapsed * (this.isSpeaking ? 4.4 : 2.1)) * 0.22;
      this.tailGroup.rotation.x = 0.04;

      if (this.isSpeaking) {
        // Expressive explaining paw gesture toward the exhibit!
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

    // 3. Natural Eye Blinking
    const blinkPhase = elapsed % 4.1;
    const blinkScale = blinkPhase > 3.94 ? 0.12 : 1.0;
    this.leftEye.scale.y = blinkScale;
    this.rightEye.scale.y = blinkScale;

    // 4. Audio-Synced Speaking Mouth Animation
    if (this.isSpeaking) {
      const talk = 0.45 + Math.abs(Math.sin(elapsed * 14.5)) * 0.95;
      this.mouth.scale.set(1.35 + talk * 0.15, talk, 0.55);
    } else {
      this.mouth.scale.set(1.25, 0.25, 0.55);
    }

    // 5. Floor Halo Pulse
    const pulse = 1 + Math.sin(elapsed * 3.8) * 0.07;
    this.halo.scale.set(pulse, pulse, 1);
  }

  rotateTowards(targetYaw, factor) {
    let diff = ((targetYaw - this.group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    this.group.rotation.y += diff * Math.min(1, factor);
  }
}
