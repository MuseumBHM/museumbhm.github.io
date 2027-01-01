/* ==========================================================================
   MuseumBHM — Local Web Audio Museum Atmosphere & Footsteps Synthesizer
   100% Local, Zero External Audio Files, Respectful & Subtle Gallery Acoustics
   ========================================================================== */

export class MuseumSoundscape {
  constructor() {
    this.ctx = null;
    this.ambienceGain = null;
    this.ambienceSource = null;
    this.enabled = false;
    this.stepAccum = 0;
    this.stepParity = 0;
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    return this.ctx;
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    if (this.enabled) {
      this.startAmbience();
    } else {
      this.stopAmbience();
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  startAmbience() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    if (this.ambienceSource) return;

    // Gentle warm gallery room air (softly band-limited pink noise — feels like a quiet grand hall)
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.025;
      b6 = white * 0.115926;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 340;

    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 55;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 1.2);

    src.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.ambienceSource = src;
    this.ambienceGain = gain;
  }

  stopAmbience() {
    if (!this.ambienceSource || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      this.ambienceGain.gain.cancelScheduledValues(now);
      this.ambienceGain.gain.setValueAtTime(Math.max(0.0001, this.ambienceGain.gain.value), now);
      this.ambienceGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      const src = this.ambienceSource;
      setTimeout(() => { try { src.stop(); src.disconnect(); } catch {} }, 400);
    } catch {}
    this.ambienceSource = null;
    this.ambienceGain = null;
  }

  onWalkDistance(meters, floorStyle = "oak") {
    if (!this.enabled || meters <= 0.002) return;
    this.stepAccum += meters;
    if (this.stepAccum < 0.88) return;
    this.stepAccum = 0;
    this.playFootstep(floorStyle);
  }

  playFootstep(floorStyle = "oak") {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== "running") return;

    this.stepParity = 1 - this.stepParity;
    const now = ctx.currentTime;

    // Short filtered noise burst + subtle resonant body for realistic parquet or marble step
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = floorStyle === "marble" ? 175 : floorStyle === "slate" ? 145 : 118;
    osc.type = "triangle";
    osc.frequency.setValueAtTime(baseFreq + this.stepParity * 12, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.065);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.036, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  playStationChime() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    // Soft, dignified warm museum chime (two harmonic sine tones)
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
      gain.gain.linearRampToValueAtTime(0.04, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.7);
    });
  }
}
