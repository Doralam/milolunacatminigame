/* ==========================================================================
   Luna & Milo's Snack Catch — Pure Web Audio API 8-bit Music & SFX Engine (v3)
   Fixes async AudioContext unlock race, adds DynamicsCompressor mastering,
   boosts chiptune BGM/SFX audibility, and exposes getDebugStatus().
   Zero external mp3 files.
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

  // 32-step cheerful Y2K arcade cat theme (MIDI note numbers, 0 = rest)
  const TRACKS = {
    menu: {
      bpm: 114,
      transpose: 0,
      lead: [
        72, 0, 76, 0, 79, 0, 76, 79,
        81, 0, 79, 0, 76, 0, 72, 0,
        74, 0, 77, 0, 79, 0, 77, 74,
        76, 0, 79, 0, 76, 0, 0, 0
      ],
      arp: [
        60, 64, 67, 64, 60, 64, 67, 64,
        65, 69, 72, 69, 60, 64, 67, 64,
        62, 65, 69, 65, 67, 71, 74, 71,
        60, 64, 67, 72, 67, 64, 60, 0
      ],
      bass: [
        48, 0, 0, 0, 55, 0, 0, 0,
        53, 0, 0, 0, 48, 0, 0, 0,
        50, 0, 0, 0, 55, 0, 0, 0,
        48, 0, 55, 0, 48, 0, 0, 0
      ],
      hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
    },
    normal: {
      bpm: 136,
      transpose: 0,
      lead: [
        72, 76, 79, 0, 84, 0, 79, 76,
        74, 77, 81, 0, 79, 77, 76, 0,
        72, 76, 79, 81, 84, 0, 81, 79,
        77, 74, 79, 71, 72, 0, 79, 0
      ],
      arp: [
        60, 64, 67, 72, 60, 64, 67, 72,
        62, 65, 69, 74, 67, 71, 74, 71,
        60, 64, 67, 72, 65, 69, 72, 69,
        62, 65, 67, 71, 60, 64, 67, 64
      ],
      bass: [
        48, 0, 48, 55, 48, 0, 52, 55,
        50, 0, 50, 57, 55, 0, 50, 47,
        48, 0, 48, 52, 53, 0, 53, 57,
        50, 0, 55, 0, 48, 55, 48, 0
      ],
      hat: [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1],
      kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0]
    },
    hype: {
      bpm: 156,
      transpose: 0,
      lead: [
        84, 79, 81, 84, 88, 0, 84, 81,
        86, 81, 84, 86, 83, 79, 77, 79,
        84, 79, 81, 84, 88, 91, 88, 84,
        86, 84, 81, 79, 84, 0, 88, 0
      ],
      arp: [
        72, 76, 79, 84, 72, 76, 79, 84,
        74, 77, 81, 86, 71, 74, 79, 83,
        72, 76, 79, 84, 77, 81, 84, 89,
        74, 77, 79, 83, 72, 76, 79, 84
      ],
      bass: [
        48, 60, 48, 60, 52, 64, 55, 67,
        50, 62, 50, 62, 55, 67, 50, 62,
        48, 60, 52, 64, 53, 65, 53, 65,
        50, 62, 55, 67, 48, 60, 55, 67
      ],
      hat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      kick: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0]
    },
    sprint: {
      bpm: 168,
      transpose: 2,
      lead: [
        84, 79, 81, 84, 88, 0, 84, 81,
        86, 81, 84, 86, 83, 79, 77, 79,
        84, 79, 81, 84, 88, 91, 88, 84,
        86, 84, 81, 79, 84, 86, 88, 0
      ],
      arp: [
        72, 76, 79, 84, 72, 76, 79, 84,
        74, 77, 81, 86, 71, 74, 79, 83,
        72, 76, 79, 84, 77, 81, 84, 89,
        74, 77, 79, 83, 72, 76, 79, 84
      ],
      bass: [
        48, 60, 48, 60, 52, 64, 55, 67,
        50, 62, 50, 62, 55, 67, 50, 62,
        48, 60, 52, 64, 53, 65, 53, 65,
        50, 62, 55, 67, 48, 60, 55, 67
      ],
      hat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      kick: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1]
    }
  };

  function midiToFreq(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  let audioCtx = null;
  let compressor = null;
  let bgmGain = null;
  let sfxGain = null;
  let noiseBuf = null;
  let muted = false;
  let bgmMode = 'off';
  let desiredBgmMode = 'menu';
  let schedulerId = null;
  let nextStepTime = 0;
  let currentStep = 0;
  let stepsScheduled = 0;
  let silentUnlocked = false;

  function ensureContext() {
    if (audioCtx) return audioCtx;
    const Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();

      // Master dynamics compressor so loud chiptune channels stay punchy without clipping
      if (audioCtx.createDynamicsCompressor) {
        compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.knee.value = 18;
        compressor.ratio.value = 6;
        compressor.attack.value = 0.005;
        compressor.release.value = 0.12;
        compressor.connect(audioCtx.destination);
      } else {
        compressor = audioCtx.destination;
      }

      bgmGain = audioCtx.createGain();
      bgmGain.gain.value = muted ? 0.0001 : 0.85;
      bgmGain.connect(compressor);

      sfxGain = audioCtx.createGain();
      sfxGain.gain.value = muted ? 0.0001 : 1.0;
      sfxGain.connect(compressor);

      // Reusable short white-noise buffer for hi-hats & bursts
      const sampleRate = audioCtx.sampleRate || 44100;
      const len = Math.max(1, Math.floor(sampleRate * 0.16));
      noiseBuf = audioCtx.createBuffer(1, len, sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      audioCtx.onstatechange = () => {
        if (audioCtx && audioCtx.state === 'running' && !muted && desiredBgmMode !== 'off') {
          startSequencer(desiredBgmMode);
        }
      };
    } catch (_e) {
      return null;
    }
    return audioCtx;
  }

  function playSilentUnlockBuffer(ctx) {
    if (silentUnlocked) return;
    try {
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      silentUnlocked = true;
    } catch (_e) {}
  }

  function unlock() {
    const ctx = ensureContext();
    if (!ctx) return;
    playSilentUnlockBuffer(ctx);

    if (ctx.state === 'suspended' && ctx.resume) {
      ctx.resume().then(() => {
        if (!muted && desiredBgmMode !== 'off' && audioCtx && audioCtx.state === 'running') {
          startSequencer(desiredBgmMode);
        }
      }).catch(() => {});
    } else if (ctx.state === 'running' && !muted && desiredBgmMode !== 'off') {
      startSequencer(desiredBgmMode);
    }
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (audioCtx) {
      const t = audioCtx.currentTime;
      if (bgmGain) {
        bgmGain.gain.cancelScheduledValues(t);
        bgmGain.gain.setTargetAtTime(muted ? 0.0001 : 0.85, t, 0.02);
      }
      if (sfxGain) {
        sfxGain.gain.cancelScheduledValues(t);
        sfxGain.gain.setTargetAtTime(muted ? 0.0001 : 1.0, t, 0.02);
      }
    }
    if (muted) {
      stopSequencer();
    } else if (desiredBgmMode !== 'off' && audioCtx && audioCtx.state === 'running') {
      startSequencer(desiredBgmMode);
    }
  }

  function isMuted() {
    return muted;
  }

  function scheduleBgmTone(type, freq, startTime, duration, peakGain) {
    if (!audioCtx || !bgmGain || muted) return;
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    amp.gain.setValueAtTime(0.0001, startTime);
    amp.gain.linearRampToValueAtTime(peakGain, startTime + 0.006);
    amp.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(amp);
    amp.connect(bgmGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.015);
  }

  function scheduleKick(startTime, peakGain) {
    if (!audioCtx || !bgmGain || muted) return;
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.095);
    amp.gain.setValueAtTime(peakGain, startTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);
    osc.connect(amp);
    amp.connect(bgmGain);
    osc.start(startTime);
    osc.stop(startTime + 0.12);
  }

  function scheduleHat(startTime, peakGain) {
    if (!audioCtx || !bgmGain || !noiseBuf || muted) return;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuf;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6000;
    const amp = audioCtx.createGain();
    amp.gain.setValueAtTime(peakGain, startTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.036);
    src.connect(filter);
    filter.connect(amp);
    amp.connect(bgmGain);
    src.start(startTime);
    src.stop(startTime + 0.045);
  }

  function scheduleTick() {
    if (muted || !audioCtx || audioCtx.state !== 'running' || bgmMode === 'off') return;
    const track = TRACKS[bgmMode] || TRACKS.normal;
    const stepDur = (60 / track.bpm) / 2;

    if (nextStepTime < audioCtx.currentTime - 0.08) {
      nextStepTime = audioCtx.currentTime + 0.02;
    }

    while (nextStepTime < audioCtx.currentTime + 0.14) {
      const i = currentStep % 32;
      const tr = track.transpose || 0;
      const isMenu = bgmMode === 'menu';
      const isHype = bgmMode === 'hype' || bgmMode === 'sprint';

      const leadNote = track.lead[i];
      if (leadNote > 0) {
        scheduleBgmTone('square', midiToFreq(leadNote + tr), nextStepTime, stepDur * 0.88, isMenu ? 0.085 : 0.115);
      }
      const arpNote = track.arp[i];
      if (arpNote > 0) {
        scheduleBgmTone(isHype ? 'square' : 'triangle', midiToFreq(arpNote + tr), nextStepTime, stepDur * 0.65, isMenu ? 0.045 : 0.062);
      }
      const bassNote = track.bass[i];
      if (bassNote > 0) {
        scheduleBgmTone('triangle', midiToFreq(bassNote + tr), nextStepTime, stepDur * 1.15, isMenu ? 0.11 : 0.15);
      }
      if (track.kick[i]) {
        scheduleKick(nextStepTime, isMenu ? 0.16 : 0.24);
      }
      if (track.hat[i]) {
        scheduleHat(nextStepTime, isMenu ? 0.032 : (isHype ? 0.055 : 0.042));
      }

      nextStepTime += stepDur;
      currentStep = (currentStep + 1) % 32;
      stepsScheduled += 1;
    }
  }

  function startSequencer(mode) {
    // Guard BEFORE modifying bgmMode so suspended AudioContext never locks out future retries
    if (muted || !audioCtx || audioCtx.state !== 'running') return;
    bgmMode = TRACKS[mode] ? mode : 'normal';
    if (!schedulerId) {
      nextStepTime = audioCtx.currentTime + 0.02;
      scheduleTick(); // Immediate 0ms first beat
      schedulerId = setInterval(scheduleTick, 35);
    }
  }

  function stopSequencer() {
    bgmMode = 'off';
    if (schedulerId) {
      clearInterval(schedulerId);
      schedulerId = null;
    }
  }

  function setBgmMode(mode) {
    desiredBgmMode = mode || 'off';
    if (desiredBgmMode === 'off' || muted) {
      stopSequencer();
      return;
    }
    if (!TRACKS[desiredBgmMode]) desiredBgmMode = 'normal';
    if (audioCtx && audioCtx.state === 'running') {
      startSequencer(desiredBgmMode);
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopSequencer();
      } else if (!muted && desiredBgmMode !== 'off' && audioCtx && audioCtx.state === 'running') {
        startSequencer(desiredBgmMode);
      }
    });
  }

  function scheduleSfxTone(ctx, opts) {
    const start = ctx.currentTime + (opts.delay || 0);
    const duration = opts.duration || 0.08;
    const gain = opts.gain || 0.16;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = opts.type || 'square';
    osc.frequency.setValueAtTime(opts.freq || 440, start);
    if (opts.endFreq && opts.endFreq !== opts.freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.endFreq), start + duration);
    }
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp);
    amp.connect(sfxGain || ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function tone(opts) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended' && ctx.resume) {
      ctx.resume().then(() => {
        if (!muted && ctx.state === 'running') scheduleSfxTone(ctx, opts);
      }).catch(() => {});
      return;
    }
    if (ctx.state === 'running') scheduleSfxTone(ctx, opts);
  }

  function noiseBurst({ duration = 0.12, gain = 0.14, delay = 0 }) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const sampleRate = ctx.sampleRate || 44100;
    const bufferSize = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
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
    amp.connect(sfxGain || ctx.destination);
    src.start(start);
  }

  function playCatch(combo) {
    const idx = Math.min(Math.max(0, combo - 1), PENTATONIC.length - 1);
    const freq = PENTATONIC[idx];
    tone({ type: 'square', freq, endFreq: freq * 1.05, duration: 0.095, gain: 0.16 });
    if (combo >= 10) {
      tone({ type: 'triangle', freq: freq * 1.5, duration: 0.12, gain: 0.14, delay: 0.025 });
    }
  }

  function playGoldenRush() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.095, gain: 0.15, delay: i * 0.042 });
      tone({ type: 'triangle', freq: f * 2, duration: 0.085, gain: 0.09, delay: i * 0.042 + 0.01 });
    });
  }

  function playFeverEnter() {
    [659.25, 880.0, 1318.51].forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.11, gain: 0.16, delay: i * 0.045 });
    });
  }

  function playComboMilestone() {
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.12, gain: 0.15, delay: i * 0.035 });
    });
  }

  function playComboBreak() {
    tone({ type: 'triangle', freq: 380, endFreq: 170, duration: 0.19, gain: 0.17 });
  }

  function playTurboReady() {
    tone({ type: 'square', freq: 880, endFreq: 1318.51, duration: 0.1, gain: 0.17 });
    tone({ type: 'square', freq: 1174.66, endFreq: 1760, duration: 0.14, gain: 0.18, delay: 0.09 });
  }

  function playTurboActivate() {
    tone({ type: 'sawtooth', freq: 260, endFreq: 1046.5, duration: 0.22, gain: 0.16 });
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.13, gain: 0.15, delay: 0.05 + i * 0.032 });
    });
  }

  function playZapHazard() {
    tone({ type: 'sawtooth', freq: 920, endFreq: 320, duration: 0.075, gain: 0.14 });
    noiseBurst({ duration: 0.05, gain: 0.09 });
  }

  function playHazardHard() {
    tone({ type: 'sawtooth', freq: 210, endFreq: 78, duration: 0.24, gain: 0.21 });
    noiseBurst({ duration: 0.14, gain: 0.15 });
  }

  function playHazardSlow() {
    tone({ type: 'triangle', freq: 330, endFreq: 155, duration: 0.19, gain: 0.2 });
    tone({ type: 'sine', freq: 240, endFreq: 110, duration: 0.2, gain: 0.16, delay: 0.06 });
  }

  function playTick(urgent) {
    tone({
      type: 'square',
      freq: urgent ? 1174.66 : 880.0,
      duration: 0.045,
      gain: urgent ? 0.14 : 0.095
    });
  }

  function playClick() {
    tone({ type: 'square', freq: 740, endFreq: 980, duration: 0.045, gain: 0.14 });
  }

  function playUnlock() {
    [587.33, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.1, gain: 0.16, delay: i * 0.06 });
    });
  }

  function playGameOver(isNewRecord) {
    if (isNewRecord) {
      [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51].forEach((f, i) => {
        tone({ type: 'square', freq: f, duration: 0.11, gain: 0.16, delay: i * 0.07 });
      });
    } else {
      [783.99, 659.25, 587.33, 523.25].forEach((f, i) => {
        tone({ type: 'triangle', freq: f, duration: 0.13, gain: 0.19, delay: i * 0.085 });
      });
    }
  }

  function getDebugStatus() {
    return {
      hasContext: Boolean(audioCtx),
      state: audioCtx ? audioCtx.state : 'none',
      muted,
      bgmMode,
      desiredBgmMode,
      schedulerRunning: Boolean(schedulerId),
      stepsScheduled
    };
  }

  global.RetroAudio = {
    PENTATONIC,
    unlock,
    setMuted,
    isMuted,
    setBgmMode,
    getBgmMode: () => bgmMode,
    getDebugStatus,
    playCatch,
    playGoldenRush,
    playFeverEnter,
    playComboMilestone,
    playComboBreak,
    playTurboReady,
    playTurboActivate,
    playZapHazard,
    playHazardHard,
    playHazardSlow,
    playTick,
    playClick,
    playUnlock,
    playGameOver
  };
})(typeof window !== 'undefined' ? window : globalThis);
