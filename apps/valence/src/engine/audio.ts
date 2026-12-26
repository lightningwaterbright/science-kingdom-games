/**
 * Lightweight Web Audio API synthesizer — no sample files, all procedural.
 * Every cue is a tiny oscillator/noise recipe inspired by real lab sounds.
 */
export type Cue =
  | "ui"
  | "click"
  | "glass"
  | "bubble"
  | "zap"
  | "geiger"
  | "arc"
  | "success"
  | "triumph"
  | "fail"
  | "boss"
  | "levelup"
  | "drop";

class AudioSynth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  muted = false;
  /** game-feel hook (haptics / particles) — fires even when sound is muted */
  onCue: ((cue: Cue) => void) | null = null;

  private ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor: typeof AudioContext | undefined =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      try {
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.32;
        this.master.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.32;
  }

  unlock() {
    this.ensure();
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType = "sine",
    gain = 0.25,
    slideTo?: number,
    delay = 0,
  ) {
    const ctx = this.ensure();
    if (!ctx || !this.master || this.muted) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  private noise(dur: number, gain = 0.2, filterHz = 1200, delay = 0, q = 1) {
    const ctx = this.ensure();
    if (!ctx || !this.master || this.muted) return;
    const t0 = ctx.currentTime + delay;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterHz;
    filter.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  suspend() {
    void this.ctx?.suspend();
  }

  resume() {
    void this.ctx?.resume();
  }

  play(cue: Cue) {
    this.onCue?.(cue);
    switch (cue) {
      case "ui":
        this.tone(660, 0.05, "triangle", 0.09);
        break;
      case "click":
        this.tone(1200, 0.03, "square", 0.06);
        break;
      case "glass":
        this.tone(1560, 0.5, "sine", 0.16);
        this.tone(2340, 0.32, "sine", 0.07, undefined, 0.01);
        break;
      case "drop":
        this.tone(900, 0.12, "sine", 0.14, 320);
        break;
      case "bubble":
        for (let i = 0; i < 5; i++)
          this.tone(220 + i * 90, 0.09, "sine", 0.07, 400 + i * 60, i * 0.07);
        break;
      case "zap":
        this.noise(0.16, 0.22, 3600, 0, 0.7);
        this.tone(180, 0.18, "sawtooth", 0.12, 1500);
        break;
      case "geiger":
        for (let i = 0; i < 6; i++) this.noise(0.02, 0.16, 5200, i * (0.05 + Math.random() * 0.09), 2);
        break;
      case "arc":
        this.noise(0.5, 0.16, 900, 0, 0.5);
        this.tone(70, 0.5, "sawtooth", 0.1, 130);
        break;
      case "success":
        [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, 0.28, "triangle", 0.16, undefined, i * 0.07));
        break;
      case "triumph":
        [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this.tone(f, 0.7, "triangle", 0.15, undefined, i * 0.1),
        );
        this.noise(0.9, 0.06, 220, 0.05, 0.4);
        break;
      case "levelup":
        [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) =>
          this.tone(f, 0.5, "sine", 0.14, undefined, i * 0.08),
        );
        break;
      case "fail":
        this.tone(220, 0.28, "sawtooth", 0.13, 90);
        this.noise(0.2, 0.08, 400);
        break;
      case "boss":
        this.tone(58, 1.5, "sawtooth", 0.16, 44);
        this.tone(87, 1.3, "square", 0.06, 66, 0.1);
        this.noise(1.2, 0.07, 260, 0, 0.4);
        break;
    }
  }
}

export const audio = new AudioSynth();
