import { LOG_MAX, LOG_MIN } from '../data/specimens';

const MAX_MASTER_GAIN = 0.11;
const MIN_TICK_INTERVAL_MS = 70;

export class AtlasAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private oscPrimary: OscillatorNode | null = null;
  private oscHarmonic: OscillatorNode | null = null;
  private enabled = false;
  private lastDecade: number | null = null;
  private lastTickMs = 0;

  private ensureContext(): boolean {
    if (this.ctx) return true;
    if (typeof window === 'undefined') return false;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 230;
    lowpass.Q.value = 0.7;

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.35;
    lowpass.connect(droneGain);
    droneGain.connect(master);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 92;
    osc1.connect(lowpass);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 138;
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.18;
    osc2.connect(osc2Gain);
    osc2Gain.connect(lowpass);

    osc1.start();
    osc2.start();

    this.ctx = ctx;
    this.masterGain = master;
    this.droneGain = droneGain;
    this.oscPrimary = osc1;
    this.oscHarmonic = osc2;
    return true;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(MAX_MASTER_GAIN, now, 0.12);
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0, now, 0.08);
    }
  }

  public updateLog(currentLog: number): void {
    if (!this.enabled || !this.ctx || !this.oscPrimary || !this.oscHarmonic) return;

    const norm = Math.max(0, Math.min(1, (currentLog - LOG_MIN) / (LOG_MAX - LOG_MIN)));
    const baseFreq = 110 * Math.pow(46 / 110, norm);
    const now = this.ctx.currentTime;
    this.oscPrimary.frequency.setTargetAtTime(baseFreq, now, 0.06);
    this.oscHarmonic.frequency.setTargetAtTime(baseFreq * 1.5, now, 0.06);

    const decade = Math.floor(currentLog);
    if (this.lastDecade !== null && decade !== this.lastDecade) {
      const perfNow = performance.now();
      if (perfNow - this.lastTickMs >= MIN_TICK_INTERVAL_MS) {
        this.lastTickMs = perfNow;
        this.triggerDecadeTick(now);
      }
    }
    this.lastDecade = decade;
  }

  private triggerDecadeTick(now: number): void {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1250, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.024);

    filter.type = 'bandpass';
    filter.frequency.value = 1100;
    filter.Q.value = 2.2;

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.55, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.032);
  }

  public dispose(): void {
    if (this.oscPrimary) {
      try {
        this.oscPrimary.stop();
      } catch {
        // Ignore already stopped
      }
      this.oscPrimary.disconnect();
    }
    if (this.oscHarmonic) {
      try {
        this.oscHarmonic.stop();
      } catch {
        // Ignore already stopped
      }
      this.oscHarmonic.disconnect();
    }
    if (this.droneGain) this.droneGain.disconnect();
    if (this.masterGain) this.masterGain.disconnect();
    if (this.ctx) {
      void this.ctx.close();
    }
    this.ctx = null;
    this.masterGain = null;
    this.droneGain = null;
    this.oscPrimary = null;
    this.oscHarmonic = null;
  }
}
