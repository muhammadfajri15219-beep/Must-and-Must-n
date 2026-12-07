let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(type: 'correct' | 'wrong' | 'buzzer' | 'swish' | 'badge', muted = false) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const beep = (freq: number, startOffset: number, duration: number, wave: OscillatorType = 'sine', gainVal = 0.08) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (type === 'correct') {
    beep(523.25, 0, 0.12, 'triangle', 0.09);
    beep(659.25, 0.09, 0.18, 'triangle', 0.09);
  } else if (type === 'wrong') {
    beep(240, 0, 0.14, 'sawtooth', 0.05);
    beep(190, 0.11, 0.2, 'sawtooth', 0.05);
  } else if (type === 'buzzer') {
    beep(440, 0, 0.15, 'square', 0.06);
  } else if (type === 'swish') {
    beep(587.33, 0, 0.1, 'sine', 0.08);
    beep(880, 0.08, 0.22, 'sine', 0.09);
  } else if (type === 'badge') {
    beep(523.25, 0, 0.12, 'triangle', 0.08);
    beep(659.25, 0.1, 0.12, 'triangle', 0.08);
    beep(783.99, 0.2, 0.14, 'triangle', 0.08);
    beep(1046.5, 0.32, 0.28, 'triangle', 0.1);
  }
}
