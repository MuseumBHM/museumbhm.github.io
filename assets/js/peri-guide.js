/* ==========================================================================
   MuseumBHM 3D — PERI The 3D Museum Mascot Guide
   Walks through connected museum halls, turns smoothly, gestures to exhibits
   and 3D vitrines, and animates speaking in real-time sync with audio!
   ========================================================================== */

import * as THREE from "../vendor/three.module.min.js";

function makePeriBadgeTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#141824";
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = "#E2B463";
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = "#E2B463";
  ctx.font = "700 26px ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.fillText("PERI · GUIDE", 128, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class PeriGuide3D {
  constructor() {
    this.group = new THREE.Group();
    this.group.visible = false;

    const navyMat = new THREE.MeshStandardMaterial({ color: 0x1b243b, roughness: 0.45, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe2b463, metalness: 0.82, roughness: 0.25 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x22293d, roughness: 0.35, metalness: 0.25 });
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x0d111a, roughness: 0.18, metalness: 0.65 });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x5ed3c6 });
    const goldGlow = new THREE.MeshBasicMaterial({ color: 0xffe08a });

    // Soft glowing floor guide halo under Peri
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.36, 0.46, 32),
      new THREE.MeshBasicMaterial({ color: 0xe2b463, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.03;
    this.halo = halo;
    this.group.add(halo);

    // Articulated body container (for walk bounce & leaning)
    this.bodyRoot = new THREE.Group();
    this.group.add(this.bodyRoot);

    // Legs (animated stride!)
    const legGeo = new THREE.CapsuleGeometry(0.075, 0.26, 8, 12);
    this.leftLeg = new THREE.Mesh(legGeo, navyMat);
    this.leftLeg.position.set(-0.11, 0.24, 0);
    this.rightLeg = new THREE.Mesh(legGeo, navyMat);
    this.rightLeg.position.set(0.11, 0.24, 0);

    // Torso (tailored museum curator jacket + golden bowtie)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.32, 10, 16), navyMat);
    torso.position.y = 0.72;
    const bowtieL = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 6), goldMat);
    bowtieL.rotation.z = -Math.PI / 2;
    bowtieL.position.set(-0.045, 0.96, 0.2);
    const bowtieR = bowtieL.clone();
    bowtieR.rotation.z = Math.PI / 2;
    bowtieR.position.x = 0.045;

    // Floating Name Badge above/on chest
    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.13),
      new THREE.MeshBasicMaterial({ map: makePeriBadgeTexture() })
    );
    badge.position.set(0, 0.76, 0.235);

    // Arms (animated walk swing + pointing gesture when explaining!)
    const armGeo = new THREE.CapsuleGeometry(0.058, 0.28, 8, 12);
    this.leftArm = new THREE.Mesh(armGeo, navyMat);
    this.leftArm.position.set(-0.29, 0.74, 0);
    this.rightArm = new THREE.Mesh(armGeo, navyMat);
    this.rightArm.position.set(0.29, 0.74, 0);

    // Head Group (stylized Peri Mascot with museum beret & expressive face visor!)
    this.headGroup = new THREE.Group();
    this.headGroup.position.y = 1.24;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), skinMat);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.08), visorMat);
    visor.position.set(0, 0.01, 0.2);

    // Expressive glowing cyan eyes (blink!)
    const eyeGeo = new THREE.SphereGeometry(0.036, 12, 12);
    this.eyeL = new THREE.Mesh(eyeGeo, cyanGlow);
    this.eyeL.position.set(-0.08, 0.035, 0.242);
    this.eyeR = new THREE.Mesh(eyeGeo, cyanGlow);
    this.eyeR.position.set(0.08, 0.035, 0.242);

    // Animated speaking mouth bar (pulses when audio speaks!)
    this.mouthBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.02), goldGlow);
    this.mouthBar.position.set(0, -0.042, 0.244);

    // Museum Curator Beret / Cap with gold emblem
    const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.085, 20), goldMat);
    beret.position.set(0, 0.22, -0.01);
    beret.rotation.z = 0.12;

    this.headGroup.add(head, visor, this.eyeL, this.eyeR, this.mouthBar, beret);
    this.bodyRoot.add(this.leftLeg, this.rightLeg, torso, bowtieL, bowtieR, badge, this.leftArm, this.rightArm, this.headGroup);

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

    // 1. Move smoothly toward target stop (walking speed ~4.6 m/s)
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
        // Turn gently toward visitor when standing and explaining!
        if (visitorPos) {
          const vx = visitorPos.x - this.group.position.x;
          const vz = visitorPos.z - this.group.position.z;
          this.rotateTowards(Math.atan2(vx, vz), dt * 4.5);
        }
      }
    }

    // 2. Walking vs Explaining Arm/Leg/Head Animation
    if (this.isWalking) {
      this.walkCycle += dt * 10.5;
      const swing = Math.sin(this.walkCycle) * 0.55;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.7;
      this.rightArm.rotation.x = swing * 0.7;
      this.rightArm.rotation.z = 0;
      this.bodyRoot.position.y = Math.abs(Math.sin(this.walkCycle)) * 0.055;
    } else {
      this.leftLeg.rotation.x *= 0.85;
      this.rightLeg.rotation.x *= 0.85;
      this.bodyRoot.position.y = Math.sin(elapsed * 2.4) * 0.02;
      if (this.isSpeaking) {
        // Expressive museum guide explaining gesture!
        this.rightArm.rotation.x = -0.65 + Math.sin(elapsed * 4.5) * 0.22;
        this.rightArm.rotation.z = -0.25;
        this.leftArm.rotation.x = -0.22 + Math.cos(elapsed * 3.2) * 0.14;
        this.headGroup.rotation.y = Math.sin(elapsed * 2.1) * 0.14;
      } else {
        this.rightArm.rotation.x *= 0.85;
        this.rightArm.rotation.z *= 0.85;
        this.leftArm.rotation.x *= 0.85;
        this.headGroup.rotation.y *= 0.9;
      }
    }

    // 3. Speaking Mouth Pulse & Natural Eye Blink
    if (this.isSpeaking) {
      const talk = 1.0 + Math.abs(Math.sin(elapsed * 16.0)) * 2.1 + Math.abs(Math.cos(elapsed * 9.3)) * 0.9;
      this.mouthBar.scale.set(1.0 + Math.sin(elapsed * 12) * 0.2, talk, 1);
    } else {
      this.mouthBar.scale.set(1, 0.7, 1);
    }

    const blink = (elapsed % 4.2) > 4.05 ? 0.15 : 1.0;
    this.eyeL.scale.y = blink;
    this.eyeR.scale.y = blink;

    const hs = 1 + Math.sin(elapsed * 3.6) * 0.08;
    this.halo.scale.set(hs, hs, 1);
  }

  rotateTowards(targetYaw, rate) {
    let diff = ((targetYaw - this.group.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    this.group.rotation.y += diff * Math.min(1, rate);
  }
}
