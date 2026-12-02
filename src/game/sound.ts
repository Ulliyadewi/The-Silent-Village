// Procedural Web Audio sound synthesizer (zero external audio file dependencies)
class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicVol = 0.68;
  private sfxVol = 0.7;
  private isMusicPlaying = false;
  private menuOscillators: OscillatorNode[] = [];
  private menuGain: GainNode | null = null;
  private menuTimer: number | null = null;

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
    if (this.musicAudio) {
      const regionalScale = this.currentRegion === 'minang' ? 0.68 : 1;
      this.musicAudio.volume = this.musicVol * regionalScale;
    }
    if (this.outgoingAudio) {
      this.outgoingAudio.volume = this.musicVol;
    }
    if (this.menuGain && this.ctx) {
      this.menuGain.gain.setTargetAtTime(this.musicVol * 0.34, this.ctx.currentTime, 0.12);
    }
    this.sfxVol = Math.max(0, Math.min(1, sfxVolumePct / 100));
  }

  private musicAudio: HTMLAudioElement | null = null;
  private outgoingAudio: HTMLAudioElement | null = null;
  private currentRegion: 'jawa' | 'minang' | 'bali' = 'jawa';
  private readonly tracks: Partial<Record<'jawa' | 'minang' | 'bali', string>> = {
    minang: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Sampel_Musik_MInang_Sambutan.ogg',
    jawa: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Gundul-Gundul_Pacul.ogg',
    bali: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Don_Dapdape_(Balinese_Folksong).wav',
  };

  public startMenuMusic() {
    if (this.menuGain && this.menuTimer !== null) return;
    this.stopAmbientMusic();
    const ctx=this.ensureContext(); if(!ctx) return;
    const gain=ctx.createGain(); gain.gain.value=0.0001; gain.connect(ctx.destination); gain.gain.linearRampToValueAtTime(this.musicVol*0.34,ctx.currentTime+1.2); this.menuGain=gain;
    // Neutral, gentle title/menu theme; reused by non-gameplay screens and previews.
    const notes=[261.63,329.63,392,329.63,293.66,349.23,392,349.23]; let idx=0;
    const play=()=>{ if(!this.menuGain||!this.ctx)return; const osc=this.ctx.createOscillator();const g=this.ctx.createGain();osc.type='sine';osc.frequency.value=notes[idx++%notes.length];g.gain.setValueAtTime(0.0001,this.ctx.currentTime);g.gain.linearRampToValueAtTime(0.28,this.ctx.currentTime+0.08);g.gain.exponentialRampToValueAtTime(0.0001,this.ctx.currentTime+1.1);osc.connect(g);g.connect(this.menuGain);osc.start();osc.stop(this.ctx.currentTime+1.15);};
    play(); this.menuTimer=window.setInterval(play,720); this.isMusicPlaying=true;
  }

  public startAmbientMusic() {
    if (this.musicAudio || !this.tracks[this.currentRegion]) return;
    this.menuGain?.gain.setTargetAtTime(0.0001,this.ctx?.currentTime ?? 0,0.25); if(this.menuTimer!==null){clearInterval(this.menuTimer);this.menuTimer=null;} this.menuGain=null;
    const audio = new Audio(this.tracks[this.currentRegion]!);
    audio.loop = true; audio.preload = 'auto'; audio.volume = 0;
    if (this.currentRegion === 'minang') audio.playbackRate = 0.86;
    this.musicAudio = audio; this.isMusicPlaying = true;
    audio.play().then(() => this.fadeAudio(audio, this.musicVol, 1.8)).catch(() => { if(this.musicAudio===audio)this.musicAudio=null; this.isMusicPlaying = false; });
  }

  private fadeAudio(audio: HTMLAudioElement, target: number, seconds: number, onDone?: () => void) {
    const start = audio.volume;
    const steps = Math.max(48, Math.round(seconds * 30));
    let step = 0;
    const timer = window.setInterval(() => {
      step++;
      // Smoothstep easing avoids an abrupt perceived volume jump at either end.
      const t = Math.min(1, step / steps);
      const eased = t * t * (3 - 2 * t);
      audio.volume = Math.max(0, Math.min(1, start + (target - start) * eased));
      if (step >= steps) {
        window.clearInterval(timer);
        if (onDone) onDone();
      }
    }, seconds * 1000 / steps);
  }

  public setRegionalMusic(region: 'jawa' | 'minang' | 'bali') {
    if (this.currentRegion === region && this.musicAudio) return;
    this.currentRegion = region;
    const nextUrl = this.tracks[region];
    if(this.menuTimer!==null){clearInterval(this.menuTimer);this.menuTimer=null;} this.menuGain=null;
    if (!nextUrl) {
      if (this.musicAudio) this.fadeAudio(this.musicAudio, 0, 1.8, () => { this.musicAudio?.pause(); this.musicAudio = null; this.isMusicPlaying = false; });
      return;
    }
    const next = new Audio(nextUrl); next.loop = true; next.preload = 'auto'; next.volume = 0;
    // Slower tempo and softer level for the calm Nagari ambience.
    if (region === 'minang') next.playbackRate = 1;
    this.outgoingAudio = this.musicAudio;
    this.musicAudio = next;
    next.addEventListener('error', () => { if(this.musicAudio===next){this.musicAudio=this.outgoingAudio;this.outgoingAudio=null;} }, {once:true});
    next.play().then(() => {
      this.fadeAudio(next, this.musicVol * (region === 'minang' ? 0.68 : 1), region === 'minang' ? 5.5 : 4.0);
      if (this.outgoingAudio) this.fadeAudio(this.outgoingAudio, 0, region === 'minang' ? 5.5 : 4.0, () => { this.outgoingAudio?.pause(); this.outgoingAudio = null; });
      this.isMusicPlaying = true;
    }).catch(() => { if(this.musicAudio===next)this.musicAudio = this.outgoingAudio; this.outgoingAudio = null; this.isMusicPlaying=!!this.musicAudio; });
  }

  public unlockAudio() { this.ensureContext(); if(this.tracks[this.currentRegion]) this.setRegionalMusic(this.currentRegion); else this.startMenuMusic(); }
  public stopAmbientMusic() {
    this.isMusicPlaying = false;
    if(this.menuTimer!==null){clearInterval(this.menuTimer);this.menuTimer=null;}
    if(this.menuGain&&this.ctx){this.menuGain.gain.setTargetAtTime(0.0001,this.ctx.currentTime,0.18);this.menuGain=null;}
    this.musicAudio?.pause(); this.musicAudio = null;
    this.outgoingAudio?.pause(); this.outgoingAudio = null;
    if (this.musicTimer !== null) { clearTimeout(this.musicTimer); this.musicTimer = null; }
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
