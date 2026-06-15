// Tiny Web Audio synth for game SFX — no asset files, generated on the fly.

type Voice = {
  freqs: number[];
  type: OscillatorType;
  duration: number;
  gain: number;
  sweep?: number; // target freq multiplier for a glide
};

const VOICES: Record<string, Voice> = {
  click: { freqs: [520], type: "sine", duration: 0.05, gain: 0.12 },
  select: { freqs: [660], type: "triangle", duration: 0.06, gain: 0.14 },
  correct: { freqs: [659.25, 987.77], type: "triangle", duration: 0.16, gain: 0.18 },
  streak: { freqs: [659.25, 880, 1318.5], type: "triangle", duration: 0.2, gain: 0.18 },
  wrong: { freqs: [180, 140], type: "sawtooth", duration: 0.28, gain: 0.16, sweep: 0.6 },
  timeout: { freqs: [220, 165], type: "square", duration: 0.3, gain: 0.13, sweep: 0.7 },
  levelup: { freqs: [523.25, 659.25, 783.99, 1046.5], type: "triangle", duration: 0.5, gain: 0.2 },
  gameover: { freqs: [392, 329.63, 261.63], type: "triangle", duration: 0.5, gain: 0.18 },
  tickdown: { freqs: [880], type: "sine", duration: 0.04, gain: 0.08 },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(m: boolean) {
    this.muted = m;
  }

  private ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  /** Call once after a user gesture to unlock audio on mobile/Safari. */
  unlock() {
    this.ensure();
  }

  play(name: keyof typeof VOICES) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const voice = VOICES[name];
    if (!voice) return;

    const now = ctx.currentTime;
    const noteGap = 0.07;
    voice.freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = voice.type;
      const start =
        now + (voice.freqs.length > 1 && name !== "wrong" && name !== "timeout"
          ? i * noteGap
          : 0);
      osc.frequency.setValueAtTime(freq, start);
      if (voice.sweep) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(40, freq * voice.sweep),
          start + voice.duration,
        );
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(voice.gain, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + voice.duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + voice.duration + 0.02);
    });
  }
}

export const sfx = new SoundEngine();
