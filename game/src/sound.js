// Generated WebAudio chimes: no audio files, nothing to download.

let audioContext = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(frequency, startOffset, duration, type = 'sine', volume = 0.12) {
  if (muted) return;
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    const start = audioContext.currentTime + startOffset;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  } catch {
    // Sound is decoration; a blocked AudioContext must never break play.
  }
}

export function foundChime(streak) {
  const base = 660 + Math.min(streak, 6) * 60;
  tone(base, 0, 0.16);
  tone(base * 1.5, 0.07, 0.22);
}

export function missThud() { tone(140, 0, 0.18, 'triangle', 0.1); }
export function hintSparkle() { tone(1180, 0, 0.12); tone(1560, 0.08, 0.16); }
export function sceneFanfare() {
  [523, 659, 784, 1046].forEach((note, index) => tone(note, index * 0.11, 0.3));
}
