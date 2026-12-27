/**
 * Gentle Web Audio API music-box lullaby used seamlessly when no local MP3
 * file is supplied yet at /public/music/birthday-song.mp3.
 */
interface Note {
  freq: number;
  duration: number;
  delay: number;
  gain?: number;
}

const MELODY: Note[] = [
  // Gentle music-box phrasing of Happy Birthday in soft F major
  { freq: 349.23, duration: 0.65, delay: 0.0, gain: 0.14 }, // F4
  { freq: 349.23, duration: 0.35, delay: 0.55, gain: 0.11 }, // F4
  { freq: 392.0, duration: 0.9, delay: 0.95, gain: 0.16 }, // G4
  { freq: 349.23, duration: 0.9, delay: 1.85, gain: 0.15 }, // F4
  { freq: 466.16, duration: 0.9, delay: 2.75, gain: 0.17 }, // Bb4
  { freq: 440.0, duration: 1.6, delay: 3.65, gain: 0.15 }, // A4

  { freq: 349.23, duration: 0.65, delay: 5.4, gain: 0.14 }, // F4
  { freq: 349.23, duration: 0.35, delay: 5.95, gain: 0.11 }, // F4
  { freq: 392.0, duration: 0.9, delay: 6.35, gain: 0.16 }, // G4
  { freq: 349.23, duration: 0.9, delay: 7.25, gain: 0.15 }, // F4
  { freq: 523.25, duration: 0.9, delay: 8.15, gain: 0.17 }, // C5
  { freq: 466.16, duration: 1.6, delay: 9.05, gain: 0.15 }, // Bb4

  { freq: 349.23, duration: 0.65, delay: 10.8, gain: 0.14 }, // F4
  { freq: 349.23, duration: 0.35, delay: 11.35, gain: 0.11 }, // F4
  { freq: 698.46, duration: 0.9, delay: 11.75, gain: 0.17 }, // F5
  { freq: 587.33, duration: 0.9, delay: 12.65, gain: 0.16 }, // D5
  { freq: 466.16, duration: 0.9, delay: 13.55, gain: 0.15 }, // Bb4
  { freq: 440.0, duration: 0.85, delay: 14.45, gain: 0.14 }, // A4
  { freq: 392.0, duration: 1.5, delay: 15.35, gain: 0.14 }, // G4

  { freq: 622.25, duration: 0.65, delay: 17.0, gain: 0.15 }, // Eb5
  { freq: 622.25, duration: 0.35, delay: 17.55, gain: 0.12 }, // Eb5
  { freq: 587.33, duration: 0.9, delay: 17.95, gain: 0.16 }, // D5
  { freq: 466.16, duration: 0.9, delay: 18.85, gain: 0.15 }, // Bb4
  { freq: 523.25, duration: 0.9, delay: 19.75, gain: 0.16 }, // C5
  { freq: 466.16, duration: 2.2, delay: 20.65, gain: 0.16 }, // Bb4
];

const HARMONY: Note[] = [
  { freq: 174.61, duration: 3.4, delay: 0.95, gain: 0.05 }, // F3
  { freq: 233.08, duration: 2.6, delay: 2.75, gain: 0.04 }, // Bb3
  { freq: 174.61, duration: 2.4, delay: 3.65, gain: 0.05 }, // F3
  { freq: 196.0, duration: 2.8, delay: 6.35, gain: 0.045 }, // G3
  { freq: 233.08, duration: 2.8, delay: 9.05, gain: 0.05 }, // Bb3
  { freq: 293.66, duration: 2.8, delay: 12.65, gain: 0.045 }, // D4
  { freq: 196.0, duration: 2.5, delay: 15.35, gain: 0.045 }, // G3
  { freq: 233.08, duration: 3.2, delay: 18.85, gain: 0.05 }, // Bb3
  { freq: 174.61, duration: 2.8, delay: 20.65, gain: 0.05 }, // F3
];

const LOOP_LENGTH_MS = 23800;

export class MusicBoxSynth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private playing = false;
  private volume = 0.55;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume * 0.65;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private scheduleNote(note: Note, startTime: number, type: OscillatorType) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(note.freq, startTime + note.delay);

    const peak = note.gain ?? 0.14;
    env.gain.setValueAtTime(0.0001, startTime + note.delay);
    env.gain.exponentialRampToValueAtTime(peak, startTime + note.delay + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + note.delay + note.duration + 0.9);

    osc.connect(env);
    env.connect(this.master);
    osc.start(startTime + note.delay);
    osc.stop(startTime + note.delay + note.duration + 1.0);
  }

  private playPhrase() {
    if (!this.playing || !this.ctx) return;
    const now = this.ctx.currentTime + 0.05;
    for (const n of MELODY) {
      this.scheduleNote(n, now, 'sine');
      this.scheduleNote({ ...n, freq: n.freq * 2, gain: (n.gain ?? 0.14) * 0.18 }, now, 'triangle');
    }
    for (const h of HARMONY) {
      this.scheduleNote(h, now, 'sine');
    }
    this.timer = window.setTimeout(() => {
      if (this.playing) this.playPhrase();
    }, LOOP_LENGTH_MS);
  }

  start(volume = 0.55) {
    this.volume = volume;
    this.ensureContext();
    if (this.playing) return;
    this.playing = true;
    this.setVolume(volume);
    this.playPhrase();
  }

  stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.18);
    }
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume * 0.65, this.ctx.currentTime, 0.08);
    }
  }

  isPlaying() {
    return this.playing;
  }
}
