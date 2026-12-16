// Web Audio API synthesizer for plucked acoustic guitar & chime feedback
// Zero external audio files required — works offline and in any browser/iFrame

class AudioEngine {
  private ctx: AudioContext | null = null;
  public soundEnabled = true;
  public musicEnabled = true;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Convert pitch like 'c/4', 'f#/4', 'bb/4', 'c#5' to frequency in Hz */
  public pitchToFreq(pitch: string): number {
    const clean = pitch.trim().toLowerCase().replace('/', '');
    const match = clean.match(/^([a-g])([#b]?)(-?\d)$/);
    if (!match) return 440;

    const [, letter, accidental, octaveStr] = match;
    const octave = parseInt(octaveStr, 10);

    const baseSemitones: Record<string, number> = {
      c: 0,
      d: 2,
      e: 4,
      f: 5,
      g: 7,
      a: 9,
      b: 11,
    };

    let semitone = baseSemitones[letter] ?? 0;
    if (accidental === '#') semitone += 1;
    if (accidental === 'b') semitone -= 1;

    // MIDI note number (C4 = 60, A4 = 69)
    const midi = (octave + 1) * 12 + semitone;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /** Play a warm acoustic guitar-like plucked note */
  public playNote(pitch: string, durationSec = 0.65, delaySec = 0): void {
    if (!this.musicEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const freq = this.pitchToFreq(pitch);
    const startTime = ctx.currentTime + delaySec;

    // Fundamental + warm harmonic overtones shaped like a plucked guitar string
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 5, 3800), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 320), startTime + durationSec);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(0.28, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.35, startTime);

    osc1.connect(filter);
    osc2.connect(subGain);
    subGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + durationSec + 0.05);
    osc2.stop(startTime + durationSec + 0.05);
  }

  /** Play a sequence of notes with beat durations */
  public playSequence(notes: { pitch: string; durationBeats: number }[], bpm = 100): void {
    if (!this.musicEnabled) return;
    const secPerBeat = 60 / bpm;
    let offset = 0;
    for (const n of notes) {
      const dur = Math.max(0.2, n.durationBeats * secPerBeat);
      if (n.pitch !== 'rest') {
        this.playNote(n.pitch, dur * 0.92, offset);
      }
      offset += dur;
    }
  }

  /** Play a chord (e.g. tonic triad) simultaneously or lightly arpeggiated */
  public playChord(pitches: string[], arpeggiate = true): void {
    if (!this.musicEnabled) return;
    pitches.forEach((p, idx) => {
      this.playNote(p, 1.1, arpeggiate ? idx * 0.09 : 0);
    });
  }

  /** Play cheerful success chime */
  public playSuccess(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = ['c/5', 'e/5', 'g/5', 'c/6'];
    notes.forEach((p, idx) => {
      const start = ctx.currentTime + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.pitchToFreq(p), start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  }

  /** Play gentle wrong-answer feedback tone */
  public playError(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const freqs = [240, 195];
    freqs.forEach((f, idx) => {
      const start = ctx.currentTime + idx * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.15, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  }

  /** Play subtle click / metronome tick */
  public playMetronomeTick(accent = false): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const start = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 1100 : 760, start);
    gain.gain.setValueAtTime(accent ? 0.22 : 0.12, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.07);
  }

  /** Pronounce a musical term using Web Speech API */
  public speakWord(text: string): void {
    if (!this.soundEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.88;
      utterance.pitch = 1.05;
      utterance.lang = 'en-AU';
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on restricted browsers
    }
  }
}

export const audioEngine = new AudioEngine();
