// Procedural Web Audio sound synthesizer (zero external audio file dependencies)
class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicVol = 0.45;
  private sfxVol = 0.7;
  private isMusicPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolumes(musicVolumePct: number, sfxVolumePct: number) {
    this.musicVol = Math.max(0, Math.min(1, musicVolumePct / 100));
    this.sfxVol = Math.max(0, Math.min(1, sfxVolumePct / 100));
  }

  public startAmbientMusic() {
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    // Original regional motifs: pentatonic colors inspired by, not copied from, local traditions.
    const motifs = {
      jawa: { scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25], pattern: [0, 2, 3, 2, 4, 3, 1, 2], wave: 'sine' as OscillatorType, interval: 880 },
      minang: { scale: [293.66, 349.23, 392.0, 440.0, 523.25, 587.33], pattern: [0, 2, 4, 3, 5, 4, 2, 1], wave: 'triangle' as OscillatorType, interval: 760 },
      bali: { scale: [246.94, 293.66, 369.99, 440.0, 493.88, 587.33], pattern: [0, 3, 4, 2, 5, 3, 1, 4], wave: 'sine' as OscillatorType, interval: 690 },
    };
    const motif = motifs[this.currentRegion];
    const scale = motif.scale;
    const pattern = motif.pattern;

    const playNote = () => {
      if (!this.isMusicPlaying) return;
      if (this.musicVol > 0.01 && this.ctx && this.ctx.state === 'running') {
        const freq = scale[pattern[this.musicStep % pattern.length]];
        this.playTone(freq, 1.4, motif.wave, this.musicVol * 0.06, 0.08);
        if (this.musicStep % 4 === 0) {
          this.playTone(freq * 0.5, 2.2, 'triangle', this.musicVol * 0.04, 0.15);
        }
        this.musicStep++;
      }
      this.musicTimer = window.setTimeout(playNote, motif.interval);
    };

    this.musicTimer = window.setTimeout(playNote, 600);
  }

  private currentRegion: 'jawa' | 'minang' | 'bali' = 'jawa';

  public setRegionalMusic(region: 'jawa' | 'minang' | 'bali') {
    if (this.currentRegion === region) return;
    this.currentRegion = region;
    if (this.isMusicPlaying) {
      if (this.musicTimer !== null) clearTimeout(this.musicTimer);
      this.musicTimer = null;
      this.musicStep = 0;
      this.isMusicPlaying = false;
      this.startAmbientMusic();
    }
  }

  public unlockAudio() {
    this.ensureContext();
    this.startAmbientMusic();
  }

  public stopAmbientMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    attack = 0.01,
  ) {
    const ctx = this.ensureContext();
    if (!ctx || volume <= 0.001) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(580, 0.08, 'triangle', this.sfxVol * 0.14);
  }

  public playXpGain() {
    const v = this.sfxVol * 0.18;
    this.playTone(523.25, 0.14, 'sine', v);
    window.setTimeout(() => this.playTone(659.25, 0.16, 'sine', v), 70);
    window.setTimeout(() => this.playTone(783.99, 0.25, 'sine', v), 140);
  }

  public playPurchase() {
    const v = this.sfxVol * 0.2;
    this.playTone(440, 0.12, 'triangle', v);
    window.setTimeout(() => this.playTone(554.37, 0.15, 'triangle', v), 80);
    window.setTimeout(() => this.playTone(659.25, 0.28, 'sine', v), 160);
  }

  public playError() {
    const v = this.sfxVol * 0.18;
    this.playTone(220, 0.18, 'sawtooth', v * 0.6);
    window.setTimeout(() => this.playTone(175, 0.25, 'sawtooth', v * 0.6), 110);
  }

  public playSuccess() {
    const v = this.sfxVol * 0.2;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      window.setTimeout(() => this.playTone(f, 0.35, 'sine', v), idx * 85);
    });
  }

  public playJump() {
    const ctx = this.ensureContext();
    if (!ctx || this.sfxVol <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.14);
    gain.gain.setValueAtTime(this.sfxVol * 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }
}

export const soundEngine = new SoundEngine();
