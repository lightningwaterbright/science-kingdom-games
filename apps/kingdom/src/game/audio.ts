import { SONGS, type Mood, type Song, type Wave } from "./songs";

/* ═══════════════════════════════════════════════════════════════════════════
   CHIP ENGINE — a small tracker, not a jukebox.
   Note strings become pulse/triangle/sine voices through a lookahead scheduler,
   with noise-channel drums, per-track looping, a tension layer that follows the
   battle, and crossfades between area cues. No audio files anywhere.
   ═══════════════════════════════════════════════════════════════════════════ */

type Cell = { kind: "rest" } | { kind: "tie" } | { kind: "note"; midi: number } | { kind: "drum"; drum: "k" | "s" | "h" };

const NOTE_RE = /^([A-G])([#b]?)(-?\d)$/;
const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function midiOf(token: string): number | null {
  const match = NOTE_RE.exec(token);
  if (!match) return null;
  const accident = match[2] === "#" ? 1 : match[2] === "b" ? -1 : 0;
  return (Number(match[3]) + 1) * 12 + SEMITONES[match[1]] + accident;
}

function parseSteps(steps: string): Cell[] {
  const cells: Cell[] = [];
  for (const token of steps.split(/\s+/)) {
    if (!token || token === "|") continue;
    if (token === ".") {
      cells.push({ kind: "rest" });
      continue;
    }
    if (token === "-") {
      cells.push({ kind: "tie" });
      continue;
    }
    if (token === "k" || token === "s" || token === "h") {
      cells.push({ kind: "drum", drum: token });
      continue;
    }
    const midi = midiOf(token);
    if (midi !== null) cells.push({ kind: "note", midi });
  }
  return cells;
}

interface ParsedTrack {
  wave: Wave;
  gain: number;
  detune: number;
  transpose: number;
  tension: boolean;
  cells: Cell[];
}

interface ParsedSong {
  bpm: number;
  swing: number;
  tracks: ParsedTrack[];
}

const parseSong = (song: Song): ParsedSong => ({
  bpm: song.bpm,
  swing: song.swing ?? 0,
  tracks: song.tracks
    .map((track) => ({
      wave: track.wave,
      gain: track.gain,
      detune: track.detune ?? 0,
      transpose: track.transpose ?? 0,
      tension: track.tension ?? false,
      cells: parseSteps(track.steps),
    }))
    .filter((track) => track.cells.length > 0),
});

/** Number of steps in a song's longest track — handy for tests and the codex. */
export function songLength(mood: Mood): number {
  const parsed = parseSong(SONGS[mood]);
  return Math.max(...parsed.tracks.map((t) => t.cells.length));
}

class ChipAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private pulseWaves = new Map<number, PeriodicWave>();

  private timer: number | null = null;
  private switchTimer: number | null = null;
  private song: ParsedSong | null = null;
  private step = 0;
  private nextStepTime = 0;
  private current: Mood | null = null;
  private desired: Mood = "title";

  private volume = 0.65;
  muted = false;
  private intensity = 0;

  /* ── lifecycle ─────────────────────────────────────────────────────────── */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    try {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.34;
      this.musicBus.connect(this.master);
    } catch {
      this.ctx = null;
    }
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    this.applyMaster();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.applyMaster();
  }

  private applyMaster() {
    if (!this.master || !this.ctx) return;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.06);
  }

  /** 0 = calm, 1 = the fight is going badly. Feeds the `tension` tracks. */
  setIntensity(value: number) {
    this.intensity = Math.max(0, Math.min(1, value));
  }

  /* ── voices ────────────────────────────────────────────────────────────── */
  private pulseWave(duty: number): PeriodicWave {
    const cached = this.pulseWaves.get(duty);
    if (cached) return cached;
    const harmonics = 32;
    const real = new Float32Array(harmonics);
    const imag = new Float32Array(harmonics);
    for (let n = 1; n < harmonics; n++) {
      imag[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
    }
    const wave = this.ctx!.createPeriodicWave(real, imag);
    this.pulseWaves.set(duty, wave);
    return wave;
  }

  private noise(): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buffer;
    return buffer;
  }

  private note(wave: Wave, midi: number, time: number, duration: number, gain: number, detuneCents: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const osc = ctx.createOscillator();
    if (wave === "pulse12") osc.setPeriodicWave(this.pulseWave(0.125));
    else if (wave === "pulse25") osc.setPeriodicWave(this.pulseWave(0.25));
    else if (wave === "pulse50") osc.setPeriodicWave(this.pulseWave(0.5));
    else if (wave === "triangle") osc.type = "triangle";
    else if (wave === "saw") osc.type = "sawtooth";
    else osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);
    osc.detune.setValueAtTime(detuneCents, time);

    const env = ctx.createGain();
    const peak = Math.max(0.0008, gain);
    const attack = 0.008;
    const decay = Math.min(0.14, duration * 0.35);
    const sustain = peak * 0.6;
    const release = Math.min(0.16, Math.max(0.04, duration * 0.4));
    const holdEnd = Math.max(time + attack + decay, time + duration - release);
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(peak, time + attack);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0004, sustain), time + attack + decay);
    env.gain.setValueAtTime(Math.max(0.0004, sustain), holdEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(env);
    env.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.03);
  }

  private drum(kind: "k" | "s" | "h", time: number, gain: number, dest: AudioNode) {
    const ctx = this.ctx!;
    if (kind === "k") {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(140, time);
      osc.frequency.exponentialRampToValueAtTime(46, time + 0.11);
      env.gain.setValueAtTime(Math.max(0.0008, gain * 1.5), time);
      env.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);
      osc.connect(env);
      env.connect(dest);
      osc.start(time);
      osc.stop(time + 0.18);
      return;
    }
    const source = ctx.createBufferSource();
    source.buffer = this.noise();
    const filter = ctx.createBiquadFilter();
    filter.type = kind === "s" ? "bandpass" : "highpass";
    filter.frequency.setValueAtTime(kind === "s" ? 1700 : 7200, time);
    filter.Q.setValueAtTime(kind === "s" ? 0.9 : 0.6, time);
    const env = ctx.createGain();
    const peak = Math.max(0.0008, kind === "s" ? gain * 1.1 : gain * 0.8);
    env.gain.setValueAtTime(peak, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + (kind === "s" ? 0.14 : 0.05));
    source.connect(filter);
    filter.connect(env);
    env.connect(dest);
    source.start(time);
    source.stop(time + (kind === "s" ? 0.16 : 0.07));
  }

  /* ── transport ─────────────────────────────────────────────────────────── */
  private stepDuration(): number {
    return 60 / (this.song?.bpm ?? 120) / 4;
  }

  private scheduleStep(index: number, time: number, stepDur: number) {
    const song = this.song;
    if (!song || !this.musicBus) return;
    for (const track of song.tracks) {
      const length = track.cells.length;
      const cell = track.cells[index % length];
      if (!cell || cell.kind === "rest") continue;
      const gain = track.tension ? track.gain * this.intensity : track.gain;
      if (gain <= 0.0005) continue;
      if (cell.kind === "drum") {
        this.drum(cell.drum, time, gain, this.musicBus);
        continue;
      }
      if (cell.kind !== "note") continue;
      let duration = 1;
      while (duration < 16 && track.cells[(index + duration) % length]?.kind === "tie") duration += 1;
      this.note(track.wave, cell.midi + track.transpose, time, duration * stepDur * 0.96, gain, track.detune, this.musicBus);
    }
  }

  private tick() {
    const ctx = this.ctx;
    const song = this.song;
    if (!ctx || !song || !this.musicBus) return;
    const stepDur = this.stepDuration();
    // a backgrounded tab throttles setInterval; never schedule a burst of catch-up notes
    if (this.nextStepTime < ctx.currentTime - 0.4) this.nextStepTime = ctx.currentTime + 0.05;
    const lookahead = ctx.currentTime + 0.14;
    while (this.nextStepTime < lookahead) {
      // swing lengthens the on-beat 16th and shortens the off-beat one
      const isOff = this.step % 2 === 1;
      const stretch = isOff ? 1 - song.swing : 1 + song.swing;
      this.scheduleStep(this.step, this.nextStepTime, stepDur * stretch);
      this.nextStepTime += stepDur * stretch;
      this.step += 1;
    }
  }

  private startScheduler(mood: Mood) {
    if (!this.ctx) return;
    this.stopScheduler();
    const parsed = parseSong(SONGS[mood]);
    this.song = parsed;
    this.current = mood;
    this.step = 0;
    this.nextStepTime = this.ctx.currentTime + 0.1;
    if (this.musicBus) this.musicBus.gain.setTargetAtTime(0.34, this.ctx.currentTime, 0.12);
    this.timer = window.setInterval(() => this.tick(), 25);
  }

  private stopScheduler() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.song = null;
    this.current = null;
  }

  /** Switch cue with a short fade so scenes never cut the music dead. */
  startMusic(mood: Mood) {
    this.desired = mood;
    if (!this.ctx) return; // started by unlock() once the page has a gesture
    if (this.current === mood && this.timer !== null) return;
    const ctx = this.ctx;
    if (this.switchTimer !== null) window.clearTimeout(this.switchTimer);
    if (this.musicBus) this.musicBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
    this.stopScheduler();
    this.switchTimer = window.setTimeout(() => {
      this.switchTimer = null;
      this.startScheduler(this.desired);
    }, 200);
  }

  stopMusic() {
    if (this.switchTimer !== null) {
      window.clearTimeout(this.switchTimer);
      this.switchTimer = null;
    }
    if (this.ctx && this.musicBus) this.musicBus.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.06);
    this.stopScheduler();
  }

  /** Resume the cue that the current scene wants (used after an audio unlock). */
  resumeDesired() {
    if (!this.ctx) return;
    this.startMusic(this.desired);
  }

  /* ── sound effects ─────────────────────────────────────────────────────── */
  private sfx(freq: number, dur: number, type: OscillatorType, gain: number, slideTo?: number) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(Math.max(0.001, gain), t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(env);
    env.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private burst(gain: number, cutoff: number) {
    if (!this.ctx || !this.master) return;
    const source = this.ctx.createBufferSource();
    source.buffer = this.noise();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    const env = this.ctx.createGain();
    env.gain.value = gain;
    source.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    source.start(this.ctx.currentTime);
  }

  play(
    name:
      | "blip"
      | "select"
      | "confirm"
      | "cancel"
      | "hit"
      | "hurt"
      | "heal"
      | "mercy"
      | "save"
      | "level"
      | "text"
      | "lowhp"
      | "boss",
  ) {
    if (!this.ctx) return;
    switch (name) {
      case "text":
        this.sfx(440 + Math.random() * 30, 0.028, "square", 0.03);
        break;
      case "blip":
        this.sfx(660, 0.05, "square", 0.055);
        break;
      case "select":
        this.sfx(880, 0.045, "square", 0.06);
        break;
      case "confirm":
        this.sfx(720, 0.06, "square", 0.07);
        setTimeout(() => this.sfx(1080, 0.09, "square", 0.06), 55);
        break;
      case "cancel":
        this.sfx(320, 0.08, "triangle", 0.06, 200);
        break;
      case "hit":
        this.burst(0.3, 2200);
        this.sfx(180, 0.12, "sawtooth", 0.09, 90);
        break;
      case "hurt":
        this.sfx(300, 0.22, "sawtooth", 0.14, 70);
        this.burst(0.18, 900);
        break;
      case "heal":
        this.sfx(520, 0.1, "triangle", 0.11);
        setTimeout(() => this.sfx(780, 0.14, "triangle", 0.11), 90);
        break;
      case "mercy":
        [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.sfx(f, 0.16, "triangle", 0.09), i * 105));
        break;
      case "save":
        [392, 523, 659].forEach((f, i) => setTimeout(() => this.sfx(f, 0.2, "sine", 0.11), i * 130));
        break;
      case "level":
        [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => this.sfx(f, 0.14, "square", 0.07), i * 80));
        break;
      case "lowhp":
        // a heartbeat you feel more than hear
        this.sfx(72, 0.16, "sine", 0.12, 48);
        setTimeout(() => this.sfx(64, 0.2, "sine", 0.09, 42), 190);
        break;
      case "boss":
        this.sfx(90, 0.6, "sawtooth", 0.18, 55);
        this.burst(0.22, 400);
        break;
    }
  }
}

export const audio = new ChipAudio();
export type { Mood };
