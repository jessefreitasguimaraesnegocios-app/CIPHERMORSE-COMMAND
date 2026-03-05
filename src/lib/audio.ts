export class MorsePlayer {
  private audioCtx: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private dotDuration = 0.1; // seconds
  private frequency = 600; // Hz

  private init() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.oscillator = this.audioCtx.createOscillator();
      this.gainNode = this.audioCtx.createGain();
      
      this.oscillator.type = 'sine';
      this.oscillator.frequency.setValueAtTime(this.frequency, this.audioCtx.currentTime);
      
      this.gainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
      
      this.oscillator.connect(this.gainNode);
      this.gainNode.connect(this.audioCtx.destination);
      this.oscillator.start();
    }
  }

  async play(morse: string) {
    this.init();
    if (!this.audioCtx || !this.gainNode) return;

    const startTime = this.audioCtx.currentTime;
    let currentTime = startTime;

    for (const char of morse) {
      if (char === '.') {
        this.gainNode.gain.setValueAtTime(1, currentTime);
        currentTime += this.dotDuration;
        this.gainNode.gain.setValueAtTime(0, currentTime);
        currentTime += this.dotDuration; // space between parts
      } else if (char === '-') {
        this.gainNode.gain.setValueAtTime(1, currentTime);
        currentTime += this.dotDuration * 3;
        this.gainNode.gain.setValueAtTime(0, currentTime);
        currentTime += this.dotDuration; // space between parts
      } else if (char === ' ') {
        // Space between letters is 3 units, but we already added 1 unit after the last part
        currentTime += this.dotDuration * 2;
      } else if (char === '/') {
        // Space between words is 7 units
        currentTime += this.dotDuration * 4;
      }
    }
  }
  
  stop() {
    if (this.gainNode && this.audioCtx) {
        this.gainNode.gain.cancelScheduledValues(this.audioCtx.currentTime);
        this.gainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
    }
  }
}

export const morsePlayer = new MorsePlayer();
