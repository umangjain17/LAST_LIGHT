// Tiny Web Audio beeps
let context, muted = false;
export function beep(freq, length = 0.15) {
  if (muted) return;
  context ??= new AudioContext();
  const osc = context.createOscillator(), gain = context.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.15, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + length);
  osc.connect(gain).connect(context.destination);
  osc.start();
  osc.stop(context.currentTime + length);
}
export const toggleMute = () => (muted = !muted);
