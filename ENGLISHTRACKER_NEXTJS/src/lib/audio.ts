class AudioManager {
  private currentTimer: NodeJS.Timeout | null = null;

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

    // 2. Logic Default: Sử dụng 100% Text-to-Speech (Mặc định)
    if (!window.speechSynthesis) {
       if (onEnd) onEnd();
       return;
    }
    
    // Đảm bảo không bị kẹt TTS cũ trên Safari/Chrome
    window.speechSynthesis.cancel();

    const utt = new SpeechSynthesisUtterance(text);
    const bestVoice = getBestEnglishVoice();
    if (bestVoice) {
      utt.voice = bestVoice;
    }
    
    // Cấu hình để giọng đọc tự nhiên nhất có thể
    utt.lang = 'en-US';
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
      setTimeout(() => window.speechSynthesis.speak(utt), 50);
    } else {
      window.speechSynthesis.speak(utt);
    }
  }

  public stop() {
    if (typeof window === 'undefined') return;
    
    window.speechSynthesis.cancel();

    if (this.currentTimer) {
      clearTimeout(this.currentTimer);
      this.currentTimer = null;
    }
  }

  public playSuccess() {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.08);
      osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {}
  }

  public playError() {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(146.83, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  }

  public playCombo() {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.07);
        gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.07 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.07);
        osc.stop(ctx.currentTime + idx * 0.07 + 0.18);
      });
    } catch (e) {}
  }
}

export function getBestEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  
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
    'Fred'
  ];
  for (const name of preferredNames) {
    const voice = voices.find(v => v.name.includes(name));
    if (voice) return voice;
  }
  return voices.find(v => v.lang.startsWith('en')) || voices[0];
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
