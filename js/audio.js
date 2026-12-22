/* ==========================================================================
   Luna & Milo's Snack Catch — Pure Web Audio API 8-bit Sound Engine
   Zero external mp3 files. Auto-unlocks cleanly on first user gesture.
   ========================================================================== */
(function (global) {
  'use strict';

  // Pentatonic scale: Do - Re - Mi - Sol - La across 2 octaves
  const PENTATONIC = [
    523.25, // C5 (Do)
    587.33, // D5 (Re)
    659.25, // E5 (Mi)
    783.99, // G5 (Sol)
    880.00, // A5 (La)
    1046.50, // C6 (Do)
    1174.66, // D6 (Re)
    1318.51, // E6 (Mi)
    1567.98, // G6 (Sol)
    1760.00  // A6 (La)
  ];

  let audioCtx = null;
  let muted = false;

  function ensureContext() {
    if (audioCtx) return audioCtx;
    const Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch (_e) {
      return null;
    }
    return audioCtx;
  }

  function unlock() {
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
  }

  function isMuted() {
    return muted;
  }

  function tone({ type = 'square', freq = 440, endFreq = null, duration = 0.08, gain = 0.08, delay = 0 }) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
    }

    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.015);
  }

  function noiseBurst({ duration = 0.12, gain = 0.06, delay = 0 }) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const amp = ctx.createGain();
    const start = ctx.currentTime + delay;
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    src.connect(amp);
    amp.connect(ctx.destination);
    src.start(start);
  }

  function playCatch(combo) {
    const idx = Math.min(Math.max(0, combo - 1), PENTATONIC.length - 1);
    const freq = PENTATONIC[idx];
    tone({ type: 'square', freq, endFreq: freq * 1.04, duration: 0.085, gain: 0.065 });
    // Add bright harmonic sparkle during Fever
    if (combo >= 10) {
      tone({ type: 'triangle', freq: freq * 1.5, duration: 0.11, gain: 0.06, delay: 0.03 });
    }
  }

  function playGoldenRush() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.09, gain: 0.06, delay: i * 0.045 });
      tone({ type: 'triangle', freq: f * 2, duration: 0.08, gain: 0.03, delay: i * 0.045 + 0.01 });
    });
  }

  function playFeverEnter() {
    const notes = [659.25, 880.0, 1318.51];
    notes.forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.11, gain: 0.065, delay: i * 0.05 });
    });
  }

  function playHazardHard() {
    tone({ type: 'sawtooth', freq: 210, endFreq: 82, duration: 0.22, gain: 0.08 });
    noiseBurst({ duration: 0.14, gain: 0.055 });
  }

  function playHazardSlow() {
    tone({ type: 'triangle', freq: 330, endFreq: 165, duration: 0.18, gain: 0.085 });
    tone({ type: 'sine', freq: 240, endFreq: 120, duration: 0.2, gain: 0.06, delay: 0.06 });
  }

  function playTick(urgent) {
    tone({
      type: 'square',
      freq: urgent ? 1174.66 : 880.0,
      duration: 0.045,
      gain: urgent ? 0.045 : 0.03
    });
  }

  function playClick() {
    tone({ type: 'square', freq: 740, endFreq: 980, duration: 0.04, gain: 0.045 });
  }

  function playUnlock() {
    const notes = [587.33, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.1, gain: 0.065, delay: i * 0.06 });
    });
  }

  function playGameOver(isNewRecord) {
    if (isNewRecord) {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51];
      fanfare.forEach((f, i) => {
        tone({ type: 'square', freq: f, duration: 0.11, gain: 0.065, delay: i * 0.07 });
      });
    } else {
      const jingle = [783.99, 659.25, 587.33, 523.25];
      jingle.forEach((f, i) => {
        tone({ type: 'triangle', freq: f, duration: 0.13, gain: 0.08, delay: i * 0.085 });
      });
    }
  }

  global.RetroAudio = {
    PENTATONIC,
    unlock,
    setMuted,
    isMuted,
    playCatch,
    playGoldenRush,
    playFeverEnter,
    playHazardHard,
    playHazardSlow,
    playTick,
    playClick,
    playUnlock,
    playGameOver
  };
})(typeof window !== 'undefined' ? window : globalThis);
