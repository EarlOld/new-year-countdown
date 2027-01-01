import { SHCHEDRYK } from './shchedryk';

const SONG_PAUSE_MS = 2500;

/** Увесь звук синтезується в браузері, без аудіофайлів. */
export class Sound {
  enabled = false;
  private context?: AudioContext;
  /** Спільний вихід: щоб обірвати вже заплановані ноти, його замінюють. */
  private output?: GainNode;
  private songTimer?: number;

  /** Повертає false, якщо браузер не дав створити аудіо. */
  setEnabled(on: boolean): boolean {
    if (on) {
      try {
        this.context ??= new AudioContext();
        void this.context.resume();
      } catch {
        return false;
      }
    }
    this.enabled = on;
    this.silence();
    return true;
  }

  silence(): void {
    clearTimeout(this.songTimer);
    if (!this.context) return;
    this.output?.disconnect();
    this.output = this.context.createGain();
    this.output.connect(this.context.destination);
  }

  tone(
    frequency: number,
    delay: number,
    length: number,
    volume: number,
    type: OscillatorType = 'triangle',
  ): void {
    if (!this.enabled || !this.context || !this.output) return;
    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    oscillator.connect(gain).connect(this.output);
    oscillator.start(start);
    oscillator.stop(start + length);
  }

  /** Вибух салюту: затухаючий шум крізь фільтр низьких частот. */
  boom(): void {
    if (!this.enabled || !this.context || !this.output) return;
    const { sampleRate } = this.context;
    const buffer = this.context.createBuffer(1, sampleRate * 0.9, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    }
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    source.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.value = 300 + Math.random() * 600;
    gain.gain.value = 0.35;
    source.connect(filter).connect(gain).connect(this.output);
    source.start();
  }

  /** Грає «Щедрика» по колу, доки не викличуть silence(). */
  playSong(): void {
    clearTimeout(this.songTimer);
    if (!this.enabled) return;
    const { beat, motif, bars } = SHCHEDRYK;
    let time = 0;
    for (let bar = 0; bar < bars; bar++) {
      for (const [frequency, beats] of motif) {
        const length = beat * beats * 1.3;
        this.tone(frequency, time, length, 0.14);
        // друга половина звучить з нижньою октавою
        if (bar >= bars / 2) this.tone(frequency / 2, time, length, 0.07, 'sine');
        time += beat * beats;
      }
    }
    this.songTimer = window.setTimeout(() => this.playSong(), time * 1000 + SONG_PAUSE_MS);
  }
}
