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
    if (this.musicAudio) this.musicAudio.volume = this.musicVol;
    this.sfxVol = Math.max(0, Math.min(1, sfxVolumePct / 100));
  }

  private musicAudio: HTMLAudioElement | null = null;

  public startAmbientMusic() {
    if (this.isMusicPlaying) return;
    const vocalTracks: Partial<Record<'jawa' | 'minang' | 'bali', string>> = {
      jawa: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Jawa_Tengah_-_Cublak-Cublak_Suweng.wav',
      bali: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Bali_-_Janger.wav',
    };
    const source = vocalTracks[this.currentRegion];
    this.isMusicPlaying = true;
    if (!source) return; // No mismatched instrumental substitute for Minangkabau.
    this.musicAudio = new Audio(source);
    this.musicAudio.loop = true;
    this.musicAudio.preload = 'none';
    this.musicAudio.volume = this.musicVol;
    this.musicAudio.play().catch(() => { this.isMusicPlaying = false; });
  }

  private currentRegion: 'jawa' | 'minang' | 'bali' = 'jawa';

  public setRegionalMusic(region: 'jawa' | 'minang' | 'bali') {
    if (this.currentRegion === region) return;
    this.currentRegion = region;
    if (this.isMusicPlaying) {
      if (this.musicAudio) { this.musicAudio.pause(); this.musicAudio.src = ''; this.musicAudio = null; }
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
    if (this.musicAudio) { this.musicAudio.pause(); this.musicAudio.src = ''; this.musicAudio = null; }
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
