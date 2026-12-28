// @ts-check
/**
 * 纯 Web Audio 五声音阶仙侠合成音效系统（零外部资源依赖，兼容 Node 无头运行）
 */

const PENTATONIC_HZ = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0];

export class AudioSystem {
  constructor() {
    /** @type {AudioContext | null} */
    this.ctx = null;
    /** @type {GainNode | null} */
    this.masterGain = null;
    /** @type {AudioBuffer | null} */
    this.noiseBuffer = null;
    this.muted = false;
    this.masterVolume = 0.5;
    /** @type {number | null} */
    this.ambientTimer = null;
    this.ambientActive = false;
    this.noteIndex = 0;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
        this.masterGain.connect(this.ctx.destination);
        const len = Math.floor(this.ctx.sampleRate * 1.5);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        let s = 1337;
        for (let i = 0; i < len; i++) {
          s = (s * 1664525 + 1013904223) >>> 0;
          data[i] = (s / 0xffffffff) * 2 - 1;
        }
        this.noiseBuffer = buf;
      } catch {
        this.ctx = null;
        return;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  startAmbient() {
    if (typeof window === 'undefined' || this.ambientActive) return;
    this.ambientActive = true;
    const schedule = () => {
      if (!this.ambientActive) return;
      if (this.ctx && this.ctx.state === 'running' && !this.muted) {
        const freq = PENTATONIC_HZ[this.noteIndex % PENTATONIC_HZ.length];
        this.noteIndex = (this.noteIndex + 2 + (this.noteIndex % 3)) % PENTATONIC_HZ.length;
        this.playPluck(freq, 0.04, 2.2);
      }
      this.ambientTimer = window.setTimeout(schedule, 3200);
    };
    this.ambientTimer = window.setTimeout(schedule, 1500);
  }

  stopAmbient() {
    this.ambientActive = false;
    if (this.ambientTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  /** @param {string} sound */
  play(sound) {
    if (typeof window === 'undefined' || this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    switch (sound) {
      case 'sword_slash':
        this.playSweep('sawtooth', 780, 220, 0.14, 0.14);
        this.playNoise(0.11, 2200, 0.09);
        break;
      case 'flying_sword':
        this.playSweep('triangle', 1320, 620, 0.22, 0.13);
        this.playSweep('sine', 1760, 880, 0.18, 0.08);
        break;
      case 'dash':
        this.playNoise(0.18, 1200, 0.16);
        this.playSweep('sine', 440, 880, 0.15, 0.07);
        break;
      case 'gold_seal':
        this.playSweep('sine', 180, 52, 0.34, 0.28);
        this.playPluck(587.33, 0.15, 0.9);
        break;
      case 'shield':
        this.playPluck(440, 0.14, 1.1);
        this.playPluck(659.25, 0.12, 1.2);
        break;
      case 'thunder':
        this.playNoise(0.45, 700, 0.32);
        this.playSweep('sawtooth', 160, 40, 0.42, 0.22);
        break;
      case 'sword_array':
        [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
          setTimeout(() => this.playPluck(f, 0.11, 1.0), i * 55);
        });
        break;
      case 'herb_collect':
        this.playPluck(587.33, 0.12, 0.8);
        setTimeout(() => this.playPluck(880, 0.12, 1.0), 80);
        break;
      case 'green_bottle':
        this.playSweep('sine', 420, 960, 0.36, 0.14);
        this.playPluck(739.99, 0.11, 1.3);
        break;
      case 'hit':
        this.playSweep('triangle', 260, 95, 0.09, 0.16);
        break;
      case 'player_hurt':
        this.playSweep('sawtooth', 190, 75, 0.16, 0.18);
        break;
      case 'breakthrough':
      case 'quest_complete':
        [440, 587.33, 739.99, 880].forEach((f, i) => {
          setTimeout(() => this.playPluck(f, 0.14, 1.5), i * 95);
        });
        break;
      case 'boss_roar':
        this.playSweep('sawtooth', 140, 52, 0.55, 0.26);
        this.playNoise(0.45, 420, 0.2);
        break;
      default:
        if (now > 0) this.playPluck(659.25, 0.07, 0.35);
        break;
    }
  }

  /** @param {OscillatorType} type @param {number} f0 @param {number} f1 @param {number} dur @param {number} vol */
  playSweep(type, f0, f1, dur, vol) {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  /** @param {number} freq @param {number} vol @param {number} dur */
  playPluck(freq, vol, dur) {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  /** @param {number} dur @param {number} cutoff @param {number} vol */
  playNoise(dur, cutoff, vol) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoff, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(t);
    src.stop(t + dur + 0.02);
  }
}
