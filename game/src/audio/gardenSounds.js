// Synthesized garden sounds: soft plucks for planting, a water hush,
// and a small chime when the basket fills. No audio files are loaded.

export class GardenSounds {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.ctx = new AudioCtor();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, seconds, type = 'sine', gain = 0.08) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  }

  plant() {
    this.tone(392, 0.14, 'triangle');
    this.tone(523, 0.18, 'triangle', 0.05);
  }

  water() {
    this.tone(220, 0.25, 'sine', 0.05);
    this.tone(330, 0.3, 'sine', 0.04);
  }

  harvest() {
    this.tone(659, 0.16, 'triangle');
    this.tone(880, 0.22, 'triangle', 0.06);
  }

  coin() {
    this.tone(988, 0.12, 'square', 0.04);
    this.tone(1319, 0.2, 'square', 0.03);
  }

  daybreak() {
    this.tone(440, 0.3, 'sine', 0.05);
    this.tone(554, 0.35, 'sine', 0.04);
  }
}
