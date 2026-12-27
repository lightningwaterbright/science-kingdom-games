/* ═══════════════════════════════════════════════════════════════════════════
   CHIP AUDIO — no sample files. Everything is synthesised: square-wave blips
   for the typewriter, noise bursts for hits, and a tiny arpeggio sequencer for
   area and battle themes.
   ═══════════════════════════════════════════════════════════════════════════ */

type Mood = "title" | "field" | "battle" | "boss" | "peace";

class ChipAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private timer: number | null = null;
  private mood: Mood = "field";
  muted = false;

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    try {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.16;
      this.musicGain.connect(this.master);
    } catch {
      this.ctx = null;
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.05);
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain: number, slideTo?: number, dest?: AudioNode) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, gain), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(dest ?? this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private noise(dur: number, gain: number, filterHz: number) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const frames = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, frames, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = filterHz;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  play(name: "blip" | "select" | "confirm" | "cancel" | "hit" | "hurt" | "heal" | "mercy" | "save" | "level" | "text" | "boss") {
    if (!this.ctx) return;
    switch (name) {
      case "text":
        this.tone(440 + Math.random() * 30, 0.028, "square", 0.035);
        break;
      case "blip":
        this.tone(660, 0.05, "square", 0.06);
        break;
      case "select":
        this.tone(880, 0.045, "square", 0.07);
        break;
      case "confirm":
        this.tone(720, 0.06, "square", 0.08);
        setTimeout(() => this.tone(1080, 0.09, "square", 0.07), 55);
        break;
      case "cancel":
        this.tone(320, 0.08, "triangle", 0.07, 200);
        break;
      case "hit":
        this.noise(0.14, 0.32, 2200);
        this.tone(180, 0.12, "sawtooth", 0.1, 90);
        break;
      case "hurt":
        this.tone(300, 0.22, "sawtooth", 0.16, 70);
        this.noise(0.1, 0.2, 900);
        break;
      case "heal":
        this.tone(520, 0.1, "triangle", 0.12);
        setTimeout(() => this.tone(780, 0.14, "triangle", 0.12), 90);
        break;
      case "mercy":
        [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.16, "triangle", 0.1), i * 105));
        break;
      case "save":
        [392, 523, 659].forEach((f, i) => setTimeout(() => this.tone(f, 0.2, "sine", 0.12), i * 130));
        break;
      case "level":
        [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => this.tone(f, 0.14, "square", 0.08), i * 80));
        break;
      case "boss":
        this.tone(90, 0.6, "sawtooth", 0.2, 55);
        this.noise(0.4, 0.25, 400);
        break;
    }
  }

  /* ── music sequencer ───────────────────────────────────────────────────── */
  private patterns: Record<Mood, { notes: number[]; bass: number[]; bpm: number }> = {
    title: { notes: [0, 7, 12, 7, 3, 10, 15, 10], bass: [0, 0, -5, -5], bpm: 92 },
    field: { notes: [0, 4, 7, 11, 12, 7, 4, 2], bass: [0, 0, 5, 3], bpm: 104 },
    battle: { notes: [0, 3, 7, 10, 12, 10, 7, 3], bass: [0, 0, -2, 3], bpm: 132 },
    boss: { notes: [0, 1, 7, 6, 12, 6, 8, 3], bass: [0, -1, 0, -6], bpm: 148 },
    peace: { notes: [0, 4, 7, 12, 7, 4, 0, 4], bass: [0, 5, 3, 5], bpm: 78 },
  };

  startMusic(mood: Mood) {
    if (!this.ctx) return;
    if (this.mood === mood && this.timer !== null) return;
    this.mood = mood;
    this.stopMusic();
    const pat = this.patterns[mood];
    const root = mood === "boss" ? 110 : 196;
    let step = 0;
    const tick = 60000 / pat.bpm / 2;
    this.timer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain) return;
      const p = this.patterns[this.mood];
      const i = step % p.notes.length;
      const semi = p.notes[i];
      const freq = (root / 2) * Math.pow(2, semi / 12);
      this.tone(freq, 0.16, mood === "boss" ? "sawtooth" : "square", 0.09, undefined, this.musicGain);
      if (step % 4 === 0) {
        const bs = p.bass[(step / 4) % p.bass.length];
        this.tone((root / 4) * Math.pow(2, bs / 12), 0.34, "triangle", 0.16, undefined, this.musicGain);
      }
      if (mood === "boss" && step % 8 === 6) this.noise(0.06, 0.06, 3000);
      step++;
    }, tick);
  }

  stopMusic() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const audio = new ChipAudio();
