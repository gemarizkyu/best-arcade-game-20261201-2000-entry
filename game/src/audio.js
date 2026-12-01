// Synthesised sound for Glowmoth Garden — no audio files, no network.
// One clear job: tiny WebAudio bleeps for collect, dash, hit and fanfares.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freqStart, freqEnd, duration, type, volume, delay) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqStart, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume || 0.12, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    collect(combo) {
      // The pitch climbs with the combo, so a long chain sounds like one.
      const base = 520 + Math.min(combo, 12) * 45;
      tone(base, base * 1.6, 0.14, 'sine', 0.14);
      tone(base * 2, base * 2.4, 0.1, 'triangle', 0.05);
    },
    golden() {
      tone(660, 990, 0.16, 'sine', 0.16);
      tone(990, 1320, 0.2, 'sine', 0.14, 0.07);
    },
    dash() { tone(300, 90, 0.18, 'sawtooth', 0.05); },
    hit() {
      tone(180, 55, 0.28, 'square', 0.16);
      tone(90, 40, 0.3, 'triangle', 0.12, 0.02);
    },
    waveClear() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.12, i * 0.09));
    },
    gameOver() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.94, 0.3, 'triangle', 0.12, i * 0.16));
    },
    click() { tone(700, 900, 0.06, 'sine', 0.08); },
  };
}
