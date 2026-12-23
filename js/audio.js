/* ==========================================================================
   Luna & Milo's Snack Catch v4 — Mobile-Bulletproof Audio Engine
   - Synthesizes real 16-bit PCM WAV chiptune loops in memory (zero mp3 404s)
   - Plays BGM via ONE blessed HTML5 <audio loop playsinline> element so iOS
     Safari / IG / Threads WebViews play music even with physical silent mode
     or strict ambient-session restrictions, using navigator.audioSession when
     supported.
   - Modulates tempo + pitch live via playbackRate (preservesPitch = false)
     during Fever / Rush / Turbo / Final Sprint without breaking unlock!
   - Keeps Web Audio API for crisp low-latency SFX (handling suspended AND
     iOS 'interrupted' states).
   ========================================================================== */
(function (global) {
  'use strict';

  // Request media playback session on iOS 17+ so audio bypasses Silent Switch
  try {
    if (global.navigator && global.navigator.audioSession) {
      global.navigator.audioSession.type = 'playback';
    }
  } catch (_e) {}

  // Pentatonic scale: Do - Re - Mi - Sol - La across 2 octaves
  const PENTATONIC = [
    523.25, 587.33, 659.25, 783.99, 880.00,
    1046.50, 1174.66, 1318.51, 1567.98, 1760.00
  ];

  // 32-step Y2K arcade cat theme (MIDI note numbers, 0 = rest)
  const TRACKS = {
    menu: {
      bpm: 114,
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
      hat:  [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
      kick: [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0, 1,0,0,0]
    },
    play: {
      bpm: 136,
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
      hat:  [1,1,1,0, 1,1,1,0, 1,1,1,0, 1,1,1,1, 1,1,1,0, 1,1,1,0, 1,1,1,0, 1,1,1,1],
      kick: [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0, 1,0,0,0, 1,0,0,0, 1,0,1,0, 1,0,1,0]
    }
  };

  function midiToFreq(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  function writeAscii(view, offset, str) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  // Synthesize a seamless 22050 Hz 16-bit mono PCM WAV ArrayBuffer for a track
  function synthesizeTrackPcmWav(trackKey) {
    const track = TRACKS[trackKey] || TRACKS.play;
    const isMenu = trackKey === 'menu';
    const sampleRate = 22050;
    const stepDur = (60 / track.bpm) / 2; // 8th-note steps
    const totalSteps = 32;
    const totalDur = stepDur * totalSteps;
    const numSamples = Math.floor(sampleRate * totalDur);
    const mix = new Float32Array(numSamples);

    const addTone = (type, freq, startSec, durSec, peak) => {
      const startIdx = Math.floor(startSec * sampleRate);
      const len = Math.floor(durSec * sampleRate);
      const attack = Math.max(1, Math.floor(0.005 * sampleRate));
      const invSR = 1 / sampleRate;
      let phase = 0;
      for (let n = 0; n < len; n++) {
        const idx = startIdx + n;
        if (idx >= numSamples) break;
        const env = n < attack
          ? (n / attack)
          : Math.pow(1 - (n - attack) / Math.max(1, len - attack), 1.6);
        phase += freq * invSR;
        const frac = phase - Math.floor(phase);
        let w = 0;
        if (type === 'square') {
          w = frac < 0.5 ? 1 : -1;
        } else if (type === 'triangle') {
          w = 1 - 4 * Math.abs(Math.round(frac - 0.25) - (frac - 0.25));
        } else {
          w = Math.sin(frac * Math.PI * 2);
        }
        mix[idx] += w * peak * env;
      }
    };

    const addKick = (startSec, peak) => {
      const startIdx = Math.floor(startSec * sampleRate);
      const len = Math.floor(0.11 * sampleRate);
      const invSR = 1 / sampleRate;
      let phase = 0;
      for (let n = 0; n < len; n++) {
        const idx = startIdx + n;
        if (idx >= numSamples) break;
        const t = n / len;
        const freq = 150 * Math.pow(42 / 150, t);
        phase += freq * invSR;
        const env = Math.pow(1 - t, 1.8);
        mix[idx] += Math.sin(phase * Math.PI * 2) * peak * env;
      }
    };

    const addHat = (startSec, peak) => {
      const startIdx = Math.floor(startSec * sampleRate);
      const len = Math.floor(0.036 * sampleRate);
      let prev = 0;
      // Deterministic PRNG so WAV output is identical and reproducible
      let seed = 1337 + startIdx;
      for (let n = 0; n < len; n++) {
        const idx = startIdx + n;
        if (idx >= numSamples) break;
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const white = (seed / 2147483648) - 1;
        const hp = white - prev;
        prev = white * 0.6;
        const env = Math.pow(1 - n / len, 2.2);
        mix[idx] += hp * peak * env;
      }
    };

    for (let i = 0; i < totalSteps; i++) {
      const st = i * stepDur;
      if (track.lead[i] > 0) {
        addTone('square', midiToFreq(track.lead[i]), st, stepDur * 0.85, isMenu ? 0.24 : 0.30);
      }
      if (track.arp[i] > 0) {
        addTone(isMenu ? 'triangle' : 'square', midiToFreq(track.arp[i]), st, stepDur * 0.62, isMenu ? 0.14 : 0.15);
      }
      if (track.bass[i] > 0) {
        addTone('triangle', midiToFreq(track.bass[i]), st, stepDur * 1.12, isMenu ? 0.30 : 0.36);
      }
      if (track.kick[i]) {
        addKick(st, isMenu ? 0.32 : 0.44);
      }
      if (track.hat[i]) {
        addHat(st, isMenu ? 0.08 : 0.12);
      }
    }

    // Soft-clip & normalize peak to ~76% full scale for loud, warm mobile sound
    let maxAbs = 0.001;
    for (let i = 0; i < numSamples; i++) {
      const s = Math.tanh(mix[i] * 1.25);
      mix[i] = s;
      const a = Math.abs(s);
      if (a > maxAbs) maxAbs = a;
    }
    const norm = 0.76 / maxAbs;

    const dataBytes = numSamples * 2;
    const buffer = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buffer);
    writeAscii(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataBytes, true);
    writeAscii(view, 8, 'WAVE');
    writeAscii(view, 12, 'fmt ');
    view.setUint32(16, 16, true); // PCM chunk size
    view.setUint16(20, 1, true);  // AudioFormat = PCM
    view.setUint16(22, 1, true);  // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true); // ByteRate
    view.setUint16(32, 2, true);  // BlockAlign
    view.setUint16(34, 16, true); // BitsPerSample
    writeAscii(view, 36, 'data');
    view.setUint32(40, dataBytes, true);

    for (let i = 0; i < numSamples; i++) {
      const val = Math.max(-1, Math.min(1, mix[i] * norm));
      view.setInt16(44 + i * 2, Math.round(val * 32767), true);
    }

    return buffer;
  }

  // Runtime state
  let muted = false;
  let desiredBgmMode = 'menu';
  let bgmMode = 'off';
  let bgmAudio = null;
  let currentTrackKey = null;
  const wavUrls = { menu: null, play: null };

  // Web Audio API (for ultra-responsive SFX)
  let audioCtx = null;
  let sfxGain = null;
  let silentUnlocked = false;

  function arrayBufferToBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    if (typeof btoa === 'function') return btoa(bin);
    if (typeof Buffer !== 'undefined') return Buffer.from(buf).toString('base64');
    return '';
  }

  function ensureWavUrl(trackKey) {
    const key = trackKey === 'menu' ? 'menu' : 'play';
    if (wavUrls[key]) return wavUrls[key];
    try {
      const buf = synthesizeTrackPcmWav(key);
      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
        wavUrls[key] = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
      } else {
        const b64 = arrayBufferToBase64(buf);
        if (b64) wavUrls[key] = `data:audio/wav;base64,${b64}`;
      }
    } catch (_e) {
      try {
        const buf = synthesizeTrackPcmWav(key);
        const b64 = arrayBufferToBase64(buf);
        if (b64) wavUrls[key] = `data:audio/wav;base64,${b64}`;
      } catch (_err) {
        return null;
      }
    }
    return wavUrls[key];
  }

  function ensureBgmAudio() {
    if (bgmAudio) return bgmAudio;
    if (typeof document === 'undefined' || !document.createElement) return null;
    try {
      const a = document.createElement('audio');
      a.loop = true;
      a.preload = 'auto';
      a.setAttribute('playsinline', '');
      a.setAttribute('webkit-playsinline', '');
      a.playsInline = true;
      a.volume = muted ? 0 : 0.72;
      a.preservesPitch = false;
      a.webkitPreservesPitch = false;
      a.mozPreservesPitch = false;
      bgmAudio = a;
    } catch (_e) {
      return null;
    }
    return bgmAudio;
  }

  function applyAudioMode(targetMode, forcePlay) {
    if (muted || targetMode === 'off') {
      bgmMode = 'off';
      if (bgmAudio) {
        try { bgmAudio.pause(); } catch (_e) {}
      }
      return;
    }

    const a = ensureBgmAudio();
    if (!a) return;

    const wantTrack = targetMode === 'menu' ? 'menu' : 'play';
    const wantRate = targetMode === 'sprint' ? 1.26 : (targetMode === 'hype' ? 1.14 : 1.0);
    const trackChanged = currentTrackKey !== wantTrack;

    if (trackChanged) {
      const url = ensureWavUrl(wantTrack);
      if (url) {
        currentTrackKey = wantTrack;
        a.src = url;
      }
    }

    a.volume = 0.72;
    a.preservesPitch = false;
    a.webkitPreservesPitch = false;
    a.mozPreservesPitch = false;
    if (Math.abs((a.playbackRate || 1) - wantRate) > 0.01) {
      try { a.playbackRate = wantRate; } catch (_e) {}
    }

    bgmMode = targetMode;
    if (a.paused || trackChanged || (forcePlay && !currentTrackKey)) {
      try {
        const p = a.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_e) {}
    }
  }

  function ensureContext() {
    if (audioCtx) return audioCtx;
    const Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
      sfxGain = audioCtx.createGain();
      sfxGain.gain.value = muted ? 0.0001 : 0.95;
      sfxGain.connect(audioCtx.destination);
    } catch (_e) {
      return null;
    }
    return audioCtx;
  }

  function unlock(nextMode) {
    if (typeof nextMode === 'string') {
      desiredBgmMode = nextMode;
    }
    try {
      if (global.navigator && global.navigator.audioSession) {
        global.navigator.audioSession.type = 'playback';
      }
    } catch (_e) {}

    // 1. Unlock Web Audio SFX (handling both 'suspended' and iOS 'interrupted')
    const ctx = ensureContext();
    if (ctx) {
      if (!silentUnlocked) {
        try {
          const buf = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(0);
          silentUnlocked = true;
        } catch (_e) {}
      }
      if (ctx.state !== 'running' && ctx.resume) {
        try { ctx.resume().catch(() => {}); } catch (_e) {}
      }
    }

    // 2. Synchronously play blessed HTML5 <audio> inside the user gesture!
    if (!muted && desiredBgmMode !== 'off') {
      applyAudioMode(desiredBgmMode, true);
    }
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (bgmAudio) {
      bgmAudio.volume = muted ? 0 : 0.72;
      if (muted) {
        try { bgmAudio.pause(); } catch (_e) {}
        bgmMode = 'off';
      }
    }
    if (audioCtx && sfxGain) {
      try {
        sfxGain.gain.setTargetAtTime(muted ? 0.0001 : 0.95, audioCtx.currentTime, 0.02);
      } catch (_e) {}
    }
    if (!muted && desiredBgmMode !== 'off') {
      applyAudioMode(desiredBgmMode, true);
    }
  }

  function isMuted() {
    return muted;
  }

  function setBgmMode(mode) {
    desiredBgmMode = mode || 'off';
    if (desiredBgmMode === 'off' || muted) {
      bgmMode = 'off';
      if (bgmAudio) {
        try { bgmAudio.pause(); } catch (_e) {}
      }
      return;
    }
    // Only auto-invoke play if the blessed element already has started or during transitions
    if (bgmAudio && currentTrackKey) {
      applyAudioMode(desiredBgmMode, false);
    }
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (bgmAudio) {
          try { bgmAudio.pause(); } catch (_e) {}
        }
      } else if (!muted && desiredBgmMode !== 'off' && bgmAudio && currentTrackKey) {
        try {
          const p = bgmAudio.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_e) {}
      }
    });
  }

  // --- Low-latency Web Audio SFX ---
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
    if (ctx.state !== 'running' && ctx.resume) {
      ctx.resume().then(() => {
        if (!muted && ctx.state === 'running') scheduleSfxTone(ctx, opts);
      }).catch(() => {});
      return;
    }
    if (ctx.state === 'running') scheduleSfxTone(ctx, opts);
  }

  function noiseBurst({ duration = 0.12, gain = 0.16, delay = 0 }) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const sr = ctx.sampleRate || 44100;
    const len = Math.max(1, Math.floor(sr * duration));
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const amp = ctx.createGain();
    const st = ctx.currentTime + delay;
    amp.gain.setValueAtTime(gain, st);
    amp.gain.exponentialRampToValueAtTime(0.0001, st + duration);
    src.connect(amp);
    amp.connect(sfxGain || ctx.destination);
    src.start(st);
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
    [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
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

  function playBombExplode() {
    tone({ type: 'sawtooth', freq: 140, endFreq: 38, duration: 0.42, gain: 0.26 });
    tone({ type: 'square', freq: 95, endFreq: 32, duration: 0.35, gain: 0.22, delay: 0.03 });
    noiseBurst({ duration: 0.34, gain: 0.24 });
  }

  function playReverseCurse() {
    [620, 460, 580, 320, 420, 210].forEach((f, i) => {
      tone({ type: 'triangle', freq: f, endFreq: f * 0.85, duration: 0.08, gain: 0.18, delay: i * 0.045 });
    });
  }

  function playTick(urgent) {
    tone({ type: 'square', freq: urgent ? 1174.66 : 880.0, duration: 0.045, gain: urgent ? 0.14 : 0.095 });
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
      wavMenuReady: Boolean(wavUrls.menu),
      wavPlayReady: Boolean(wavUrls.play),
      bgmPaused: bgmAudio ? bgmAudio.paused : true,
      bgmPlaybackRate: bgmAudio ? bgmAudio.playbackRate : 1,
      bgmMode,
      desiredBgmMode,
      muted,
      ctxState: audioCtx ? audioCtx.state : 'none'
    };
  }

  global.RetroAudio = {
    PENTATONIC,
    synthesizeTrackPcmWav,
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
    playBombExplode,
    playReverseCurse,
    playTick,
    playClick,
    playUnlock,
    playGameOver
  };
})(typeof window !== 'undefined' ? window : globalThis);
