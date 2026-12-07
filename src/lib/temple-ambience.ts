"use client";

/**
 * Pure Web Audio API Tanpura drone + temple bell + singing bowl synthesizer.
 * Creates a warm, calming atmosphere with zero external audio dependencies.
 */
class TempleAmbienceEngine {
  private ctx: AudioContext | null = null;
  private tanpuraGain: GainNode | null = null;
  private tanpuraOscs: OscillatorNode[] = [];
  private lfoOsc: OscillatorNode | null = null;
  private isTanpuraPlaying = false;
  private baseVolume = 0.08;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public startTanpura(ducked = false): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.isTanpuraPlaying) {
      this.setDucked(ducked);
      return true;
    }

    const masterGain = ctx.createGain();
    const targetGain = ducked ? this.baseVolume * 0.45 : this.baseVolume;
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(targetGain, ctx.currentTime + 1.8);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(620, ctx.currentTime);
    lowpass.Q.setValueAtTime(0.7, ctx.currentTime);

    lowpass.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Classic Tanpura tuning in C#3 / D3 peaceful meditation pitch (Pa - Sa - Sa - Sa_low)
    // Frequencies: Sa3 = 138.59 Hz, Pa3 = 207.65 Hz, Sa4 = 277.18 Hz
    const voices: Array<{ freq: number; type: OscillatorType; gain: number; detune: number }> = [
      { freq: 138.59, type: "sine", gain: 0.42, detune: 0 },
      { freq: 207.65, type: "triangle", gain: 0.16, detune: 2 },
      { freq: 277.18, type: "sine", gain: 0.24, detune: -2 },
      { freq: 415.3, type: "sine", gain: 0.06, detune: 4 },
    ];

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.18, ctx.currentTime);
    lfoGain.gain.setValueAtTime(0.015, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(masterGain.gain);
    lfo.start();

    const oscs: OscillatorNode[] = [];
    for (const v of voices) {
      const osc = ctx.createOscillator();
      const vGain = ctx.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq, ctx.currentTime);
      osc.detune.setValueAtTime(v.detune, ctx.currentTime);
      vGain.gain.setValueAtTime(v.gain, ctx.currentTime);
      osc.connect(vGain);
      vGain.connect(lowpass);
      osc.start();
      oscs.push(osc);
    }

    this.tanpuraGain = masterGain;
    this.tanpuraOscs = oscs;
    this.lfoOsc = lfo;
    this.isTanpuraPlaying = true;
    return true;
  }

  public setDucked(ducked: boolean): void {
    if (!this.ctx || !this.tanpuraGain || !this.isTanpuraPlaying) return;
    const target = ducked ? this.baseVolume * 0.42 : this.baseVolume;
    this.tanpuraGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.35);
  }

  public stopTanpura(): void {
    if (!this.ctx || !this.isTanpuraPlaying) return;
    const ctx = this.ctx;
    const gain = this.tanpuraGain;
    const oscs = [...this.tanpuraOscs];
    const lfo = this.lfoOsc;

    if (gain) {
      gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
    }

    setTimeout(() => {
      for (const osc of oscs) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore already stopped
        }
      }
      if (lfo) {
        try {
          lfo.stop();
          lfo.disconnect();
        } catch {
          // ignore
        }
      }
      if (gain) {
        try {
          gain.disconnect();
        } catch {
          // ignore
        }
      }
    }, 650);

    this.tanpuraOscs = [];
    this.lfoOsc = null;
    this.tanpuraGain = null;
    this.isTanpuraPlaying = false;
  }

  public playTempleBell(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const partials = [
      { freq: 528, amp: 0.14, decay: 2.8 },
      { freq: 1056, amp: 0.08, decay: 2.1 },
      { freq: 1588, amp: 0.05, decay: 1.5 },
      { freq: 2112, amp: 0.025, decay: 1.0 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(p.freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.amp, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    }
  }

  public playSoftChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(432, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.45);
  }
}

export const templeAmbience = new TempleAmbienceEngine();
