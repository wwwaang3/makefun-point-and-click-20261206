// Procedural Web Audio API sound design for "The Salt-Glass Bell".
// Synthesizes gentle coastal surf ambience, footsteps, brass latches, tuning-fork
// resonance, harmonic bell chimes, and beacon ignition with zero external audio assets.

export function createSoundEngine() {
  let ctx = null;
  let masterGain = null;
  let surfGain = null;
  let muted = false;
  let unlocked = false;

  function ensureContext() {
    if (ctx || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.45;
    masterGain.connect(ctx.destination);
    startCoastalSurf();
  }

  function startCoastalSurf() {
    if (!ctx || !masterGain) return;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 1.8;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    surfGain = ctx.createGain();
    surfGain.gain.value = 0.09;

    noise.connect(filter);
    filter.connect(surfGain);
    surfGain.connect(masterGain);

    noise.start();
    lfo.start();
  }

  function unlock() {
    ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    unlocked = true;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.45, ctx.currentTime, 0.04);
    }
  }

  function isMuted() {
    return muted;
  }

  function tone(freq, duration, type = 'sine', volume = 0.14, delay = 0) {
    if (!ctx || !masterGain || muted || !unlocked) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playStep(surface = 'wood') {
    const base = surface === 'stone' ? 140 : 108;
    tone(base + Math.random() * 22, 0.06, 'triangle', 0.05);
  }

  function playClick() {
    tone(520, 0.05, 'triangle', 0.08);
  }

  function playPickup() {
    tone(523.25, 0.14, 'sine', 0.12, 0);
    tone(659.25, 0.18, 'sine', 0.12, 0.07);
    tone(783.99, 0.24, 'sine', 0.1, 0.14);
  }

  function playDialTurn() {
    tone(290, 0.07, 'square', 0.06, 0);
    tone(435, 0.08, 'triangle', 0.08, 0.03);
  }

  function playTuningFork(resonant = true) {
    const base = resonant ? 432 : 210;
    tone(base, resonant ? 1.3 : 0.35, 'sine', 0.16, 0);
    if (resonant) {
      tone(base * 2, 0.9, 'sine', 0.06, 0.01);
      tone(base * 3, 0.5, 'sine', 0.03, 0.02);
    }
  }

  function playBellChord() {
    const notes = [216, 324, 432, 648, 864];
    notes.forEach((n, idx) => {
      tone(n, 2.4 - idx * 0.2, 'sine', 0.14 / (idx * 0.6 + 1), idx * 0.04);
    });
  }

  function playBeaconFinale() {
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((freq, idx) => {
      tone(freq, 2.8, 'triangle', 0.08, idx * 0.12);
    });
  }

  return {
    unlock,
    setMuted,
    isMuted,
    playStep,
    playClick,
    playPickup,
    playDialTurn,
    playTuningFork,
    playBellChord,
    playBeaconFinale,
  };
}
