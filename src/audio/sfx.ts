const MUTE_KEY = 'pixelruins_mute';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      // ignore storage failure
    }
    return this.muted;
  }

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'square',
    gainVal = 0.06,
    delay = 0
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    }
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }

  click() {
    this.tone(520, 380, 0.045, 'square', 0.035);
  }

  hit() {
    this.tone(190, 75, 0.07, 'sawtooth', 0.05);
  }

  arrow() {
    this.tone(720, 260, 0.08, 'triangle', 0.04);
  }

  skill() {
    this.tone(320, 880, 0.14, 'square', 0.06);
    this.tone(640, 240, 0.18, 'sawtooth', 0.05, 0.07);
  }

  heal() {
    this.tone(440, 554, 0.1, 'triangle', 0.05, 0);
    this.tone(554, 659, 0.12, 'triangle', 0.05, 0.08);
    this.tone(659, 880, 0.16, 'triangle', 0.05, 0.16);
  }

  chest() {
    this.tone(523, 523, 0.08, 'square', 0.05, 0);
    this.tone(659, 659, 0.08, 'square', 0.05, 0.08);
    this.tone(784, 1046, 0.18, 'square', 0.05, 0.16);
  }

  recruit() {
    this.tone(294, 392, 0.09, 'square', 0.05, 0);
    this.tone(392, 587, 0.14, 'square', 0.05, 0.09);
  }

  levelUp() {
    [440, 554, 659, 880].forEach((f, i) => this.tone(f, f, 0.11, 'square', 0.055, i * 0.085));
  }

  rankUp() {
    [392, 494, 587, 784, 988].forEach((f, i) => this.tone(f, f, 0.13, 'square', 0.06, i * 0.09));
  }

  defeat() {
    [330, 294, 247, 196].forEach((f, i) => this.tone(f, f * 0.9, 0.16, 'sawtooth', 0.05, i * 0.12));
  }
}

export const sfx = new SoundEngine();
