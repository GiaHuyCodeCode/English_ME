import { IS_ENGLISH, LANGUAGE } from './language';
import { killed } from '../components/exercises/vocabulary-blocks/perf-flags';
type Element = import('../components/exercises/vocabulary-blocks/pixel-fx-catalog').Element;
const DEFAULT_HIT_TINT = { noise: 2600, wave: 'square' as OscillatorType, ping: 0 };
const ELEMENT_HIT_TINT: Partial<Record<Element, { noise: number; wave: OscillatorType; ping: number }>> = {
  fire: { noise: 1200, wave: 'sawtooth', ping: 0 },
  earth: { noise: 600, wave: 'square', ping: 0 },
  shadow: { noise: 900, wave: 'sawtooth', ping: 0 },
  water: { noise: 1600, wave: 'sine', ping: 0 },
  ice: { noise: 3800, wave: 'triangle', ping: 1760 },
  holy: { noise: 3000, wave: 'triangle', ping: 1318.5 },
  lightning: { noise: 5200, wave: 'square', ping: 2093 },
};

type Ring = readonly [from: number, to: number, at: number, dur: number, wave: OscillatorType, gain: number];
/** What a finishing blow sounds like in each element: its noise sweep (from, to, seconds) and the notes that ring on. */
const FINISHER_MATERIAL: Record<Element, readonly [noise: readonly [number, number, number], ring: readonly Ring[]]> = {
  // A whoosh that keeps burning.
  fire: [[900, 2600, 0.32], [[130, 65, 0.05, 0.3, 'sawtooth', 0.035]]],
  // A heavy slap, then drops.
  water: [[2400, 260, 0.3], [[520, 1040, 0.08, 0.07, 'sine', 0.04], [700, 1400, 0.17, 0.06, 'sine', 0.03]]],
  // Air torn open.
  wind: [[700, 4200, 0.28], [[880, 1760, 0.02, 0.12, 'triangle', 0.025]]],
  // Hollow, falling away.
  shadow: [[700, 90, 0.34], [[98, 41, 0.04, 0.34, 'square', 0.03]]],
  arcane: [[1800, 160, 0.24], [[1046.5, 1567.98, 0.02, 0.12, 'triangle', 0.035]]],
  // Stone on stone, twice.
  earth: [[420, 80, 0.3], [[82, 36, 0, 0.32, 'square', 0.05], [70, 34, 0.12, 0.2, 'square', 0.03]]],
  // Glass breaking.
  ice: [[5200, 2600, 0.16], [[2637, 2489, 0.02, 0.22, 'triangle', 0.035], [3520, 3322, 0.07, 0.18, 'triangle', 0.025]]],
  // Metal.
  tech: [[3200, 900, 0.14], [[740, 730, 0, 0.26, 'square', 0.022], [1108, 1100, 0, 0.2, 'square', 0.016]]],
  // A bell.
  holy: [[3000, 1200, 0.14], [[1318.5, 1318.5, 0.02, 0.34, 'triangle', 0.04], [1975.5, 1975.5, 0.02, 0.26, 'triangle', 0.02]]],
  // Wood and leaves.
  nature: [[1500, 3400, 0.2], [[330, 247, 0, 0.09, 'triangle', 0.05], [392, 294, 0.07, 0.09, 'triangle', 0.035]]],
  // A crack, then a buzz.
  lightning: [[6800, 900, 0.18], [[2093, 120, 0, 0.09, 'square', 0.035], [120, 118, 0.06, 0.16, 'sawtooth', 0.03]]],
};

class AudioManager {
  private currentTimer: NodeJS.Timeout | null = null;
  private utterance: SpeechSynthesisUtterance | null = null;
  private pitchSteps = 0;
  private sharedCtx: AudioContext | null = null;
  private music: { ctx: AudioContext; timer: ReturnType<typeof setInterval>; next: number; beat: number; bpm: number } | null = null;

  private musicBus: GainNode | null = null;
  private musicMood = { lowHp: false, hype: false, final: false };

  public static readonly BATTLE_BPM = [104, 120, 136];

  /** Silence before a great blow: the battle music drops out for a moment and comes back with the hit. */
  public hush(ms: number) {
    const bus = this.musicBus;
    if (!bus) return;
    try {
      const now = bus.context.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setTargetAtTime(0.0001, now, 0.012);
      bus.gain.setTargetAtTime(1, now + ms / 1000, 0.03);
    } catch { }
  }

  /** The battle music's own volume, so it can be hushed without touching the blows. */
  private getMusicBus(ctx: AudioContext): AudioNode {
    if (this.musicBus?.context !== ctx) {
      this.musicBus = ctx.createGain();
      this.musicBus.connect(ctx.destination);
    }
    return this.musicBus;
  }

  /** Battle music follows the fight: faster at low HP, slower on the final word, an extra melody on a hot streak. */
  public setMusicMood(mood: { lowHp: boolean; hype: boolean; final?: boolean }) {
    this.musicMood = { lowHp: Boolean(mood.lowHp), hype: Boolean(mood.hype), final: Boolean(mood.final) };
  }

  private isMuted(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage?.getItem('et_sfx_muted') === 'true';
    } catch {
      return false;
    }
  }

  private getSharedContext(): AudioContext | null {
    if (typeof window === 'undefined' || killed('sfx')) return null;
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.sharedCtx || this.sharedCtx.state === 'closed') {
        this.sharedCtx = new AudioCtx();
      }
      if (this.sharedCtx.state !== 'running') perfNote(`ctx state ${this.sharedCtx.state}`);
      if (this.sharedCtx.state === 'suspended') {
        void this.sharedCtx.resume?.()?.catch?.(() => { });
      }
      return this.sharedCtx;
    } catch {
      return null;
    }
  }

  private getSpeechDuck(): number {
    return typeof window !== 'undefined' && window.speechSynthesis?.speaking ? 0.35 : 1;
  }

  /** Pitch escalation: consecutive correct answers raise playSuccess by one semitone (capped at +12). */
  public setStreak(streak: number) {
    this.pitchSteps = Math.min(12, Math.max(0, Math.floor(Number.isFinite(streak) ? streak : 0)));
  }

  public resetPitch() {
    this.pitchSteps = 0;
  }

  public startBattleMusic(stageIndex: number) {
    if (typeof window === 'undefined' || killed('music')) return;
    const ctx = this.getSharedContext();
    if (!ctx) return;
    const index = Number.isFinite(stageIndex) ? Math.min(AudioManager.BATTLE_BPM.length - 1, Math.max(0, Math.trunc(stageIndex))) : 0;
    const bpm = AudioManager.BATTLE_BPM[index];
    if (this.music) {
      this.music.bpm = bpm; // tempo change without restarting the context
      return;
    }
    try {
      const music = {
        ctx,
        bpm,
        beat: 0,
        next: ctx.currentTime + 0.05,
        timer: undefined as unknown as ReturnType<typeof setInterval>,
      };
      music.timer = setInterval(() => this.scheduleMusic(), 25);
      this.music = music;
    } catch {
      this.stopBattleMusic();
    }
  }

  private scheduleMusic() {
    const m = this.music;
    if (!m) return;
    try {
      // The boss's final word slows the music down for the last blow.
      const spb = 60 / (m.bpm * (this.musicMood.final ? 0.8 : this.musicMood.lowHp ? 1.15 : 1));
      if (m.next < m.ctx.currentTime) m.next = m.ctx.currentTime; // resync after a stalled tab
      while (m.next < m.ctx.currentTime + 0.2) {
        // Never compete with speechSynthesis or mute toggle: skip pulse while speaking or muted.
        if (!this.isMuted() && !window.speechSynthesis?.speaking) {
          const bass = m.beat % 4 === 0 ? 55 : m.beat % 4 === 2 ? 65.41 : 49;
          const t = m.next;
          this.musicTone(m.ctx, bass, t, spb * 0.45, 'triangle', 0.018);
          this.musicTone(m.ctx, bass * 4, t + spb / 2, spb * 0.12, 'square', 0.004);
          if (this.musicMood.hype) {
            const melody = [523.25, 659.25, 783.99, 659.25];
            this.musicTone(m.ctx, melody[m.beat % melody.length], t + spb / 4, spb * 0.2, 'square', 0.005);
          }
          if (this.musicMood.lowHp && m.beat % 2 === 1) {
            this.musicTone(m.ctx, 880, t, spb * 0.08, 'square', 0.004);
          }
        }
        m.next += spb;
        m.beat++;
      }
    } catch {
      this.stopBattleMusic();
    }
  }

  private musicTone(ctx: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, volume: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(this.getMusicBus(ctx));
    osc.start(start);
    osc.stop(start + dur);
  }

  public stopBattleMusic() {
    const m = this.music;
    this.music = null;
    if (!m) return;
    clearInterval(m.timer);
  }

  public speak(
    text: string,
    rate: number = 1.0,
    audioUrl?: string, // Giữ lại tham số để không lỗi code cũ nhưng bỏ qua nó
    startTime?: number,
    endTime?: number,
    onStart?: () => void,
    onEnd?: () => void
  ) {
    if (typeof window === 'undefined') return;

    // 1. Dọn dẹp tiến trình cũ
    this.stop();
    if (killed('tts')) {
      onEnd?.();
      return;
    }

    // 2. Logic Default: Sử dụng 100% Text-to-Speech (Mặc định)
    if (!window.speechSynthesis) {
      if (onEnd) onEnd();
      return;
    }

    const utt = new SpeechSynthesisUtterance(text);
    // Keep a reference: Safari may garbage-collect the utterance and then never fire its end event.
    this.utterance = utt;
    const bestVoice = getBestVoice();
    if (bestVoice) {
      utt.voice = bestVoice;
    }

    // Cấu hình để giọng đọc tự nhiên nhất có thể
    utt.lang = LANGUAGE.locale;
    utt.rate = rate;
    utt.pitch = 1.0; // Giọng tự nhiên

    if (onStart) utt.onstart = onStart;
    if (onEnd) {
      utt.onend = onEnd;
      utt.onerror = onEnd;
    }

    // iOS Safari requires a tick between cancel() and speak() — without it, the new
    // utterance silently fails or plays back choppy/distorted audio
    if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
      // Stored so stop() can drop a word that has not started yet.
      this.currentTimer = setTimeout(() => window.speechSynthesis.speak(utt), 50);
    } else {
      window.speechSynthesis.speak(utt);
    }
  }

  public stop() {
    if (typeof window === 'undefined') return;

    // cancel() blocks Safari's main thread even when idle: the word change as the hero lands calls this.
    const synth = window.speechSynthesis;
    if (synth?.speaking || synth?.pending) synth.cancel();

    if (this.currentTimer) {
      clearTimeout(this.currentTimer);
      this.currentTimer = null;
    }
  }

  public playSuccess() {
    if (this.isMuted()) return;
    const ctx = this.getSharedContext();
    if (!ctx) return;
    try {
      const duck = this.getSpeechDuck();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const shift = Math.pow(2, this.pitchSteps / 12);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25 * shift, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(659.25 * shift, ctx.currentTime + 0.08);
      osc.frequency.exponentialRampToValueAtTime(783.99 * shift, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.12 * duck, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.25);
    } catch { }
  }

  public playError() {
    this.resetPitch();
    if (this.isMuted()) return;
    const ctx = this.getSharedContext();
    if (!ctx) return;
    try {
      const duck = this.getSpeechDuck();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(146.83, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.1 * duck, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } catch { }
  }

  public playCombo() {
    if (this.isMuted()) return;
    const ctx = this.getSharedContext();
    if (!ctx) return;
    try {
      const duck = this.getSpeechDuck();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + idx * 0.07;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.15 * duck, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.18);
      });
    } catch { }
  }

  private playBattleEffect(render: (ctx: AudioContext, duck: number) => void) {
    if (this.isMuted()) return;
    // iOS Safari freezes the whole page for ~0.3s when Web Audio starts a new sound while speech is being read out
    // (the two fight over the audio session), so battle sounds stay silent for the few seconds a word is spoken.
    if (typeof window !== 'undefined' && (window.speechSynthesis?.speaking || window.speechSynthesis?.pending)) return;
    const ctx = this.getSharedContext();
    if (!ctx) return;
    const duck = this.getSpeechDuck();
    const t0 = Date.now();
    const state = ctx.state;
    try {
      render(ctx, duck);
    } catch { }
    perfNote(`sfx ctx=${state}→${ctx.state} render ${Date.now() - t0}ms`);
  }

  private battleTone(
    ctx: AudioContext,
    frequency: number,
    endFrequency: number,
    offset: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.045,
    duck = 1
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + offset;
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
    gain.gain.setValueAtTime(Math.max(0.0005, volume * duck), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
    return osc;
  }

  private battleNoise(
    ctx: AudioContext,
    frequency: number,
    endFrequency: number,
    duration: number,
    volume = 0.1,
    offset = 0,
    duck = 1
  ) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const start = ctx.currentTime + offset;
    noise.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(frequency, start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
    gain.gain.setValueAtTime(Math.max(0.0005, volume * duck), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(start);
    noise.stop(start + duration);
    return noise;
  }

  public playDashSlash() {
    this.playBattleEffect((ctx, duck) => {
      this.battleNoise(ctx, 1200, 400, 0.09, 0.1, 0, duck);
    });
  }

  public playBusterLaser(chargeLevel = 1) {
    this.playBattleEffect((ctx, duck) => {
      if (chargeLevel >= 2) this.battleTone(ctx, 150, 70, 0, 0.2, 'triangle', 0.06, duck);
      this.battleTone(ctx, 880, 220, 0, 0.24, 'square', 0.045, duck);
    });
  }

  public playRankCrack() {
    this.playBattleEffect((ctx, duck) => {
      this.battleTone(ctx, 2349, 780, 0, 0.11, 'square', 0.025, duck);
      this.battleTone(ctx, 3136, 1200, 0.025, 0.12, 'triangle', 0.04, duck);
      this.battleNoise(ctx, 4800, 1600, 0.18, 0.1, 0, duck);
    });
  }

  public playBossWarning() {
    this.playBattleEffect((ctx, duck) => {
      this.battleTone(ctx, 440, 660, 0, 0.12, 'square', 0.035, duck);
      this.battleTone(ctx, 440, 660, 0.2, 0.12, 'square', 0.035, duck);
    });
  }

  /** A short rising sting under an ultimate's cut-away. */
  public playCinematicStinger() {
    this.playBattleEffect((ctx, duck) => {
      this.battleTone(ctx, 262, 524, 0, 0.5, 'triangle', 0.045, duck);
      this.battleTone(ctx, 393, 786, 0.12, 0.45, 'square', 0.025, duck);
      this.battleNoise(ctx, 1200, 3200, 0.5, 0.05, 0, duck);
    });
  }

  public playArmorUp() {
    this.playBattleEffect((ctx, duck) => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((note, i) => this.battleTone(ctx, note, note, i * 0.07, 0.14, 'square', 0.045, duck));
    });
  }

  public playSkillSlash() {
    this.playBattleEffect((ctx, duck) => {
      this.battleNoise(ctx, 1600, 480, 0.09, 0.09, 0, duck);
      this.battleTone(ctx, 740, 320, 0.03, 0.13, 'square', 0.05, duck);
    });
  }

  public playSkillBlitz() {
    this.playBattleEffect((ctx, duck) => {
      const bursts = [660, 784, 987.77];
      bursts.forEach((freq, i) => {
        this.battleTone(ctx, freq, freq * 1.4, i * 0.055, 0.06, 'square', 0.045, duck);
      });
      this.battleNoise(ctx, 2800, 1200, 0.08, 0.06, 0.12, duck);
    });
  }

  public playSkillDragon() {
    this.playBattleEffect((ctx, duck) => {
      this.battleTone(ctx, 196, 73.42, 0, 0.2, 'sawtooth', 0.06, duck);
      this.battleTone(ctx, 392, 783.99, 0.05, 0.15, 'square', 0.045, duck);
      this.battleNoise(ctx, 900, 280, 0.17, 0.08, 0.04, duck);
    });
  }

  public playSkillCosmic() {
    this.playBattleEffect((ctx, duck) => {
      this.battleTone(ctx, 783.99, 1567.98, 0, 0.14, 'triangle', 0.06, duck);
      this.battleTone(ctx, 1046.5, 2093, 0.05, 0.16, 'square', 0.04, duck);
      this.battleTone(ctx, 523.25, 1567.98, 0.07, 0.18, 'triangle', 0.05, duck);
      this.battleNoise(ctx, 4200, 1400, 0.14, 0.07, 0.08, duck);
    });
  }

  public playBossSmash() {
    this.playBattleEffect((ctx, duck) => {
      this.battleTone(ctx, 140, 48, 0, 0.21, 'sawtooth', 0.065, duck);
      this.battleNoise(ctx, 760, 180, 0.16, 0.09, 0.03, duck);
    });
  }

  public playBossFreeze() {
    this.playBattleEffect((ctx, duck) => {
      this.battleTone(ctx, 1320, 660, 0, 0.11, 'square', 0.04, duck);
      this.battleTone(ctx, 1760, 2349.32, 0.08, 0.12, 'triangle', 0.05, duck);
      this.battleNoise(ctx, 3600, 2200, 0.12, 0.06, 0.05, duck);
    });
  }

  /** A villain's "HA-ha-ha-ha-ha", played just after the boss's blow lands on a wrong answer. */
  public playBossLaugh(delay = 0.45) {
    this.playBattleEffect((ctx, duck) => {
      const syllables = 5;
      for (let i = 0; i < syllables; i++) {
        const at = delay + i * 0.14;
        const pitch = 260 * Math.pow(0.9, i);
        // Breathy "h" then a short voiced "a" that drops in pitch, like a mocking chuckle.
        this.battleNoise(ctx, 1500, 900, 0.05, 0.05, at, duck);
        this.battleTone(ctx, pitch * 1.25, pitch, at + 0.02, 0.1, 'sawtooth', i === 0 ? 0.05 : 0.04, duck);
        this.battleTone(ctx, pitch * 2.5, pitch * 2, at + 0.02, 0.09, 'triangle', 0.02, duck);
      }
    });
  }

  public playTransform() {
    this.playBattleEffect((ctx, duck) => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        this.battleTone(ctx, freq, freq * 1.04, i * 0.055, 0.09, 'square', 0.045, duck);
      });
      this.battleTone(ctx, 1567.98, 2093, 0.16, 0.09, 'triangle', 0.04, duck);
    });
  }

  public playStageClear() {
    this.playBattleEffect((ctx, duck) => {
      const triad = [523.25, 659.25, 783.99];
      triad.forEach((freq, i) => {
        this.battleTone(ctx, freq, freq, i * 0.055, 0.1, 'triangle', 0.055, duck);
      });
      this.battleTone(ctx, 783.99, 783.99, 0.16, 0.1, 'triangle', 0.05, duck);
      this.battleTone(ctx, 1046.5, 1046.5, 0.16, 0.1, 'square', 0.045, duck);
    });
  }

  /** One impact inside a melee combo: pitch climbs with each hit, the finisher lands low and heavy. The
   *  hero's element tints ordinary hits: its own noise band and wave, plus a ping for bright elements. */
  public playComboHit(index: number, finisher = false, element?: Element) {
    this.playBattleEffect((ctx, duck) => {
      if (finisher) {
        // The weight is the same for everyone; what it is made of (steel, stone, water...) is the hero's.
        this.battleTone(ctx, 220, 55, 0, 0.26, 'sawtooth', 0.06, duck);
        const [noise, ring] = FINISHER_MATERIAL[element ?? 'arcane'];
        this.battleNoise(ctx, noise[0], noise[1], noise[2], 0.12, 0, duck);
        for (const [from, to, at, dur, wave, gain] of ring) this.battleTone(ctx, from, to, at, dur, wave, gain, duck);
        return;
      }
      const step = Math.min(12, Math.max(0, index) + Math.min(3, this.pitchSteps / 4));
      const tint = (element && ELEMENT_HIT_TINT[element]) || DEFAULT_HIT_TINT;
      this.battleNoise(ctx, tint.noise + step * 180, 700, 0.07, 0.08, 0, duck);
      this.battleTone(ctx, 330 * 2 ** (step / 12), 140, 0, 0.08, tint.wave, 0.035, duck);
      if (tint.ping) this.battleTone(ctx, tint.ping * 2 ** (step / 24), tint.ping, 0.01, 0.07, 'triangle', 0.02, duck);
    });
  }

  /** Short accents share the mute, speech ducking and AudioContext used by ordinary hits. */
  public playBattleCue(kind: 'parry' | 'revive' | 'mastered' | 'overtake' | 'finish' | 'gather' | 'clash' | 'lock' | 'slam' | 'counter' | 'break' | 'rise' | 'notch1' | 'notch2') {
    this.playBattleEffect((ctx, duck) => {
      if (kind === 'finish') {
        this.battleNoise(ctx, 2200, 160, 0.28, 0.075, 0, duck);
        this.battleTone(ctx, 120, 45, 0, 0.24, 'triangle', 0.045, duck);
      } else if (kind === 'gather') {
        // Three swishes of the turning weapon under a rising hum.
        for (const at of [0.3, 0.62, 0.9]) this.battleNoise(ctx, 900, 2600, 0.16, 0.03, at, duck);
        this.battleTone(ctx, 110, 330, 0.2, 1.1, 'triangle', 0.03, duck);
      } else if (kind === 'parry') {
        this.battleNoise(ctx, 4200, 1800, 0.1, 0.05, 0, duck);
        this.battleTone(ctx, 1568, 784, 0, 0.16, 'triangle', 0.04, duck);
      } else if (kind === 'clash') {
        // The background fight stays well under the real blows.
        this.battleNoise(ctx, 3600, 1500, 0.06, 0.02, 0, duck);
        this.battleTone(ctx, 1180, 890, 0, 0.07, 'triangle', 0.014, duck);
      } else if (kind === 'lock') {
        this.battleNoise(ctx, 2600, 900, 0.16, 0.018, 0, duck);
      } else if (kind === 'slam') {
        this.battleNoise(ctx, 700, 90, 0.35, 0.09, 0, duck);
        this.battleTone(ctx, 90, 38, 0, 0.32, 'triangle', 0.06, duck);
      } else if (kind === 'counter') {
        // Light and quick, going up.
        this.battleTone(ctx, 587, 880, 0, 0.09, 'sine', 0.03, duck);
        this.battleNoise(ctx, 1400, 4200, 0.14, 0.035, 0.05, duck);
      } else if (kind === 'break') {
        // Something thick that cracks.
        this.battleTone(ctx, 196, 131, 0, 0.18, 'square', 0.022, duck);
        this.battleNoise(ctx, 5200, 900, 0.16, 0.045, 0.06, duck);
      } else if (kind === 'rise') {
        this.battleTone(ctx, 262, 784, 0, 0.26, 'triangle', 0.035, duck);
      } else if (kind === 'notch1' || kind === 'notch2') {
        // Two steps of one rising chord; the third is the gathering spin.
        const base = kind === 'notch1' ? 392 : 494;
        this.battleTone(ctx, base, base, 0, 0.14, 'triangle', 0.024, duck);
        this.battleTone(ctx, base * 1.5, base * 1.5, 0.06, 0.16, 'sine', 0.018, duck);
      } else {
        const base = kind === 'revive' ? 392 : kind === 'mastered' ? 659 : 880;
        this.battleTone(ctx, base, base * 1.5, 0, 0.12, 'triangle', 0.035, duck);
        this.battleTone(ctx, base * 1.5, base * 2, 0.08, 0.14, 'sine', 0.03, duck);
      }
    });
  }

  public playHeroSkill(skillId: string) {
    switch (skillId) {
      case 'cyberThrust':
      case 'rapidBarrage':
      case 'dualCrescent':
      case 'lunarCrossSlash':
      case 'starFlurry':
        this.playSkillBlitz();
        break;
      case 'dragonTail':
      case 'dragonImpact':
      case 'blazingFist':
      case 'titanSmash':
      case 'triadSaber':
        this.playSkillDragon();
        break;
      case 'cosmicNova':
      case 'crescentWave':
      case 'xCrossFinish':
      case 'gigaBuster':
      case 'thunderRain':
      case 'meteorStorm':
        this.playSkillCosmic();
        break;
      case 'slash':
      case 'palmStrike':
      case 'octaTempest':
      default:
        this.playSkillSlash();
        break;
    }
  }

  /** Which boss a move or ultimate belongs to, for its sound family. */
  private static readonly BOSS_SOUND_FAMILY: Record<string, string> = {
    soulReap: 'lich', azurePhantomBolt: 'lich', necroticNova: 'lich', deathKnell: 'lich',
    magmaClaw: 'magma', infernoManeRoar: 'magma', volcanicEruption: 'magma', meteorVolcano: 'magma',
    shieldRam: 'titan', runeGauntletSmash: 'titan', crimsonOverdrive: 'titan', titanFall: 'titan',
    shadowLegion: 'shadow', shadowExchange: 'shadow', rulerAuthority: 'shadow', ariseLegion: 'shadow',
    curseCleave: 'curse', dismantleGrid: 'curse', flameArrow: 'curse', malevolentShrine: 'curse',
    moonCrescent: 'moon', moonDragonTail: 'moon', crescentFlurry: 'moon', moonbowCascade: 'moon',
    antRush: 'ant', clawFrenzy: 'ant', royalRoar: 'ant', swarmApocalypse: 'ant',
    dragonThunder: 'storm', thunderBagua: 'storm', dragonTwister: 'storm', boroBreath: 'storm',
    graspHeart: 'lich', summonUndead: 'lich', meigoHound: 'magma', magmaKick: 'magma',
    quakeStomp: 'titan', hardenCounter: 'titan', twinFangs: 'shadow', shadowClaws: 'shadow',
    spiderWeb: 'curse', fourArmRush: 'curse', catastropheMoon: 'moon', drawSlash: 'moon',
    shockWave: 'ant', venomClaw: 'ant', boroBlast: 'storm', clubSweep: 'storm',
  };

  /**
   * Each boss sounds like itself: a tolling bell, roaring lava, clanging armor, a shadow whoosh, razor
   * slices, a ringing blade, chittering insects, rolling thunder. `big` is the longer ultimate version.
   */
  public playBossMove(id: string, big = false) {
    const family = AudioManager.BOSS_SOUND_FAMILY[id];
    if (!family) {
      this.playBossSkill(id);
      return;
    }
    const v = big ? 1.4 : 1;
    this.playBattleEffect((ctx, duck) => {
      switch (family) {
        case 'lich':
          this.battleTone(ctx, 880, 860, 0, big ? 1.6 : 0.7, 'triangle', 0.05 * v, duck);
          this.battleTone(ctx, 1320, 1300, 0, big ? 1.2 : 0.5, 'sine', 0.03 * v, duck);
          this.battleTone(ctx, 220, 110, 0.05, big ? 1.4 : 0.6, 'sine', 0.06 * v, duck);
          if (big) for (let i = 1; i < 4; i++) this.battleTone(ctx, 880, 860, i * 0.32, 0.6, 'triangle', 0.035, duck);
          break;
        case 'magma':
          this.battleNoise(ctx, 300, 80, big ? 1.4 : 0.6, 0.14 * v, 0, duck);
          this.battleTone(ctx, 110, 45, 0, big ? 1.2 : 0.5, 'sawtooth', 0.04 * v, duck);
          this.battleNoise(ctx, 2200, 600, 0.25, 0.06, 0.1, duck);
          break;
        case 'titan':
          this.battleTone(ctx, 196, 180, 0, 0.35, 'square', 0.05 * v, duck);
          this.battleNoise(ctx, 3200, 1400, 0.12, 0.09 * v, 0, duck);
          this.battleTone(ctx, 70, 40, 0.02, big ? 0.9 : 0.4, 'sine', 0.09 * v, duck);
          if (big) this.battleNoise(ctx, 5000, 200, 0.5, 0.12, 0, duck);
          break;
        case 'shadow':
          this.battleNoise(ctx, 700, 160, big ? 1.1 : 0.45, 0.12 * v, 0, duck);
          this.battleTone(ctx, 110, 55, 0, big ? 1.2 : 0.5, 'sine', 0.06 * v, duck);
          if (big) this.battleTone(ctx, 55, 52, 0.2, 1.2, 'triangle', 0.05, duck);
          break;
        case 'curse':
          for (let i = 0; i < (big ? 8 : 3); i++) this.battleNoise(ctx, 6000, 2500, 0.06, 0.08, i * (big ? 0.09 : 0.11), duck);
          this.battleTone(ctx, 98, 92, 0, big ? 1.4 : 0.5, 'sawtooth', 0.025 * v, duck);
          break;
        case 'moon':
          this.battleTone(ctx, 1568, 1480, 0, big ? 1.2 : 0.5, 'triangle', 0.04 * v, duck);
          this.battleTone(ctx, 2093, 2000, 0.02, big ? 0.9 : 0.35, 'sine', 0.025 * v, duck);
          this.battleNoise(ctx, 4000, 1200, 0.18, 0.07, 0, duck);
          break;
        case 'ant':
          for (let i = 0; i < (big ? 14 : 6); i++) this.battleTone(ctx, 1200 + (i % 3) * 300, 900, i * 0.045, 0.03, 'square', 0.025, duck);
          this.battleNoise(ctx, 500, 150, big ? 0.9 : 0.35, 0.08 * v, 0, duck);
          break;
        case 'storm':
          this.battleNoise(ctx, 4500, 1500, 0.08, 0.12 * v, 0, duck);
          this.battleNoise(ctx, 220, 50, big ? 1.6 : 0.8, 0.16 * v, 0.05, duck);
          this.battleTone(ctx, 60, 35, 0.05, big ? 1.2 : 0.6, 'sine', 0.07 * v, duck);
          break;
      }
    });
  }

  /** Perfect dodge: a quick whoosh and a bright chime. */
  public playDodge() {
    this.playBattleEffect((ctx, duck) => {
      this.battleNoise(ctx, 2600, 700, 0.16, 0.08, 0, duck);
      this.battleTone(ctx, 1046, 1568, 0.05, 0.18, 'triangle', 0.045, duck);
    });
  }

  /**
   * Calls an ultimate's name out loud, only with a Vietnamese voice (an English voice would mangle it) and
   * never over the word being read out.
   */
  public speakCallout(text: string) {
    if (typeof window === 'undefined' || this.isMuted() || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) return;
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('vi'));
    if (!voice) return;
    try {
      const utterance = new SpeechSynthesisUtterance(text.toLowerCase());
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 1.15;
      utterance.pitch = 0.7;
      utterance.volume = 0.9;
      synth.speak(utterance);
    } catch { }
  }

  public playBossSkill(skillId: string) {
    switch (skillId) {
      case 'soulReap':
      case 'azurePhantomBolt':
      case 'necroticNova':
      case 'crimsonOverdrive':
      case 'shadowLegion':
      case 'moonCrescent':
      case 'dragonThunder':
      case 'rulerAuthority':
      case 'dismantleGrid':
      case 'moonDragonTail':
      case 'dragonTwister':
        this.playBossFreeze();
        break;
      case 'magmaClaw':
      case 'infernoManeRoar':
      case 'volcanicEruption':
      case 'shieldRam':
      case 'runeGauntletSmash':
      default:
        this.playBossSmash();
        break;
    }
  }
}

/** Tells the ?perf=1 probe about an audio event (nothing listens otherwise). */
function perfNote(text: string) {
  try {
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') window.dispatchEvent(new CustomEvent('me-perf', { detail: text }));
  } catch { }
}

/**
 * A device voice for Chinese or Japanese, or null: a voice of another language would read the text wrongly, so
 * it is better to leave the choice to the browser through `utterance.lang`. Cantonese voices are left out.
 */
export function pickVoice<V extends { name: string; lang: string }>(voices: V[], locale: string): V | null {
  const tag = (v: V) => v.lang.replace('_', '-').toLowerCase().replace(/^cmn/, 'zh');
  const exact = voices.filter((v) => tag(v) === locale.toLowerCase());
  const pool = exact.length ? exact : voices.filter((v) => tag(v).startsWith(locale.slice(0, 2)) && !/-(hk|mo)$/.test(tag(v)));
  return pool.find((v) => /natural|enhanced|premium|google/i.test(v.name)) ?? pool[0] ?? null;
}

export function getBestVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  if (!IS_ENGLISH) return pickVoice(voices, LANGUAGE.locale);

  const preferredNames = [
    'Microsoft Aria Online (Natural) - English (United States)',
    'Microsoft Guy Online (Natural) - English (United States)',
    'Google US English',
    'Samantha (Enhanced)',
    'Samantha',
    'Alex',
    'Daniel',
    'Karen',
    'Microsoft Zira - English (United States)',
    'Moira',
    'Victoria',
    'Fred',
  ];
  for (const name of preferredNames) {
    const voice = voices.find((v) => v.name.includes(name));
    if (voice) return voice;
  }
  return voices.find((v) => v.lang.startsWith('en')) || voices[0];
}

// Pre-load voices for mobile browsers to avoid empty voices list on first call
if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

// Singleton instance dùng chung cho toàn app
export const audioManager = new AudioManager();
