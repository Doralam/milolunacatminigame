/* ==========================================================================
   Luna & Milo's Snack Catch v5 — Dual-Engine Mobile Audio Engine
   - Engine 1: Preloaded static DOM <audio loop playsinline> elements
     (audio/bgm-menu.wav & audio/bgm-play.wav) — zero blob: URLs!
   - Engine 2: Web Audio API AudioBufferSourceNode BGM failover + embedded
     data:audio/wav silent-switch unmute bridge (for iOS < 17).
   - Loud, crisp Web Audio SFX through DynamicsCompressorNode + masterGain.
   - Safe gesture unlock, watchdog failover, live playbackRate modulation,
     and state subscription for tap-to-sound UI.
   ========================================================================== */
(function (global) {
  'use strict';

  const SILENT_DATA_URI = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';

  // Request media playback session on iOS 17+ so audio bypasses Silent Switch
  function requestPlaybackSession() {
    try {
      if (global.navigator && global.navigator.audioSession) {
        global.navigator.audioSession.type = 'playback';
      }
    } catch (_e) {}
  }
  requestPlaybackSession();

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

  // Synthesize normalized Float32Array samples for a looping chiptune track
  function synthesizeTrackSamples(trackKey, sampleRate) {
    const track = TRACKS[trackKey] || TRACKS.play;
    const isMenu = trackKey === 'menu';
    const sr = Math.max(8000, Math.floor(sampleRate || 22050));
    const stepDur = (60 / track.bpm) / 2; // 8th-note steps
    const totalSteps = 32;
    const totalDur = stepDur * totalSteps;
    const numSamples = Math.floor(sr * totalDur);
    const mix = new Float32Array(numSamples);
    const invSR = 1 / sr;

    const addTone = (type, freq, startSec, durSec, peak) => {
      const startIdx = Math.floor(startSec * sr);
      const len = Math.floor(durSec * sr);
      const attack = Math.max(1, Math.floor(0.005 * sr));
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
      const startIdx = Math.floor(startSec * sr);
      const len = Math.floor(0.11 * sr);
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
      const startIdx = Math.floor(startSec * sr);
      const len = Math.floor(0.036 * sr);
      let prev = 0;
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

    // Soft-clip & normalize peak to 0.82 for punchy mobile speaker loudness
    let maxAbs = 0.001;
    for (let i = 0; i < numSamples; i++) {
      const s = Math.tanh(mix[i] * 1.3);
      mix[i] = s;
      const a = Math.abs(s);
      if (a > maxAbs) maxAbs = a;
    }
    const norm = 0.82 / maxAbs;
    for (let i = 0; i < numSamples; i++) {
      mix[i] = Math.max(-1, Math.min(1, mix[i] * norm));
    }

    return mix;
  }

  // Synthesize a seamless 22050 Hz 16-bit mono PCM WAV ArrayBuffer
  function synthesizeTrackPcmWav(trackKey) {
    const sampleRate = 22050;
    const samples = synthesizeTrackSamples(trackKey, sampleRate);
    const numSamples = samples.length;
    const dataBytes = numSamples * 2;
    const buffer = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buffer);
    writeAscii(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataBytes, true);
    writeAscii(view, 8, 'WAVE');
    writeAscii(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(view, 36, 'data');
    view.setUint32(40, dataBytes, true);

    for (let i = 0; i < numSamples; i++) {
      view.setInt16(44 + i * 2, Math.round(samples[i] * 32767), true);
    }
    return buffer;
  }

  // --- Dual-Engine Runtime State ---
  let muted = false;
  let desiredBgmMode = 'menu';
  let bgmMode = 'off';
  let activeEngine = 'none'; // 'none' | 'html5' | 'webaudio'
  let htmlFailed = false;
  let activeHtmlTrack = null;
  let pendingRate = 1.0;
  let lastError = null;
  let watchdogTimer = null;
  const boundHtmlEls = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  const boundFallbackArr = [];
  const stateListeners = [];

  // Silent-switch unmute bridge (embedded data: URI, only used with Engine 2)
  let silentBridgeEl = null;

  // Web Audio API nodes & buffers
  let audioCtx = null;
  let bgmGain = null;
  let sfxGain = null;
  let compressorNode = null;
  let masterGain = null;
  let webBgmSource = null;
  let webBgmTrack = null;
  let webBuffers = { menu: null, play: null };

  function trackForMode(mode) {
    return mode === 'menu' ? 'menu' : 'play';
  }

  function rateForMode(mode) {
    if (mode === 'sprint') return 1.22;
    if (mode === 'hype') return 1.12;
    return 1.0;
  }

  function notifyState() {
    const snap = getDebugStatus();
    for (let i = 0; i < stateListeners.length; i++) {
      try { stateListeners[i](snap); } catch (_e) {}
    }
  }

  function onStateChange(cb) {
    if (typeof cb === 'function' && stateListeners.indexOf(cb) === -1) {
      stateListeners.push(cb);
    }
    return () => {
      const idx = stateListeners.indexOf(cb);
      if (idx >= 0) stateListeners.splice(idx, 1);
    };
  }

  function clearWatchdog() {
    if (watchdogTimer) {
      clearTimeout(watchdogTimer);
      watchdogTimer = null;
    }
  }

  function hasUsableSrc(el) {
    if (!el) return false;
    if (typeof el.getAttribute === 'function') {
      const attr = el.getAttribute('src');
      return Boolean(attr && String(attr).trim().length > 0);
    }
    return Boolean(el.src && String(el.src).trim().length > 0);
  }

  function getHtmlEl(trackKey) {
    if (typeof document === 'undefined' || !document.getElementById) return null;
    const id = trackKey === 'menu' ? 'bgm-menu-audio' : 'bgm-play-audio';
    const el = document.getElementById(id);
    if (!hasUsableSrc(el)) return null;
    bindHtmlElEvents(el, trackKey);
    return el;
  }

  function isElBound(el) {
    if (boundHtmlEls) return boundHtmlEls.has(el);
    return boundFallbackArr.indexOf(el) !== -1;
  }

  function markElBound(el) {
    if (boundHtmlEls) boundHtmlEls.add(el);
    else boundFallbackArr.push(el);
  }

  function applyHtmlPitchAndRate(el, wantRate) {
    if (!el) return;
    el.preservesPitch = false;
    el.webkitPreservesPitch = false;
    el.mozPreservesPitch = false;
    const ready = typeof el.readyState === 'number' ? el.readyState : 4;
    if (ready >= 2 && Math.abs((el.playbackRate || 1) - wantRate) > 0.01) {
      try { el.playbackRate = wantRate; } catch (_e) {}
    }
  }

  function bindHtmlElEvents(el, trackKey) {
    if (!el || isElBound(el) || typeof el.addEventListener !== 'function') return;
    markElBound(el);

    el.addEventListener('playing', () => {
      if (muted || desiredBgmMode === 'off') {
        try { el.pause(); } catch (_e) {}
        return;
      }
      if (activeHtmlTrack !== trackKey) return;
      clearWatchdog();
      lastError = null;
      activeEngine = 'html5';
      bgmMode = desiredBgmMode;
      // Stop Web Audio BGM so both engines never double-play / echo
      stopWebAudioBgm(true);
      pauseSilentBridge();
      applyHtmlPitchAndRate(el, pendingRate);
      notifyState();
    });

    el.addEventListener('pause', () => {
      if (activeEngine === 'html5' && activeHtmlTrack === trackKey && !webBgmSource) {
        activeEngine = 'none';
        if (muted || desiredBgmMode === 'off') bgmMode = 'off';
        notifyState();
      }
    });

    el.addEventListener('error', () => {
      clearWatchdog();
      const mediaErr = el.error;
      lastError = (mediaErr && (mediaErr.message || `media_error_${mediaErr.code}`)) || 'html5_error';
      htmlFailed = true;
      if (activeEngine === 'html5') activeEngine = 'none';
      if (!muted && desiredBgmMode !== 'off') {
        startWebAudioBgm(trackForMode(desiredBgmMode), rateForMode(desiredBgmMode));
      } else {
        notifyState();
      }
    });
  }

  function pauseAllHtml(resetCurrent) {
    if (typeof document === 'undefined' || !document.getElementById) return;
    ['bgm-menu-audio', 'bgm-play-audio'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        try { el.pause(); } catch (_e) {}
        if (resetCurrent) {
          try { el.currentTime = 0; } catch (_e) {}
        }
      }
    });
  }

  function ensureSilentBridge() {
    if (silentBridgeEl) return silentBridgeEl;
    if (typeof document === 'undefined' || !document.createElement) return null;
    try {
      const a = document.createElement('audio');
      a.loop = true;
      a.preload = 'auto';
      a.src = SILENT_DATA_URI;
      if (typeof a.setAttribute === 'function') {
        a.setAttribute('playsinline', '');
        a.setAttribute('webkit-playsinline', '');
      }
      a.playsInline = true;
      a.volume = 0.01;
      silentBridgeEl = a;
    } catch (_e) {
      return null;
    }
    return silentBridgeEl;
  }

  function playSilentBridge() {
    const a = ensureSilentBridge();
    if (!a || muted) return;
    try {
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_e) {}
  }

  function pauseSilentBridge() {
    if (!silentBridgeEl) return;
    try { silentBridgeEl.pause(); } catch (_e) {}
  }

  function handleHtmlPlayFailure(err, trackKey, wantRate) {
    clearWatchdog();
    const errName = err && (err.name || err.message);
    if (errName === 'AbortError') {
      return;
    }
    lastError = errName || 'html5_play_failed';
    if (errName === 'NotAllowedError') {
      // Blocked only by gesture policy — keep htmlFailed=false so next tap retries Engine 1
      activeEngine = 'none';
      bgmMode = 'off';
      notifyState();
      return;
    }
    // Format/network/blob/decoder error — immediately fail over to Engine 2
    htmlFailed = true;
    activeEngine = 'none';
    if (!muted && desiredBgmMode !== 'off') {
      startWebAudioBgm(trackKey, wantRate);
    } else {
      notifyState();
    }
  }

  function tryPlayHtml(trackKey, wantRate, forcePlay) {
    const el = getHtmlEl(trackKey);
    if (!el) return false;

    const otherKey = trackKey === 'menu' ? 'play' : 'menu';
    const otherEl = getHtmlEl(otherKey);
    if (otherEl && otherEl !== el) {
      try { otherEl.pause(); } catch (_e) {}
      try { otherEl.currentTime = 0; } catch (_e) {}
    }

    const trackChanged = activeHtmlTrack !== trackKey;
    activeHtmlTrack = trackKey;
    pendingRate = wantRate;
    el.volume = 0.78;
    applyHtmlPitchAndRate(el, wantRate);

    if (!trackChanged && !el.paused && !el.error && (!forcePlay || activeEngine === 'html5')) {
      bgmMode = desiredBgmMode;
      return true;
    }

    clearWatchdog();
    try {
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          clearWatchdog();
          watchdogTimer = setTimeout(() => {
            if (muted || desiredBgmMode === 'off' || activeHtmlTrack !== trackKey) return;
            const stalled = Boolean(el.paused || el.error || (el.currentTime || 0) < 0.01);
            if (stalled && activeEngine !== 'webaudio') {
              htmlFailed = true;
              lastError = lastError || 'html5_watchdog_stalled';
              startWebAudioBgm(trackKey, pendingRate);
            }
          }, 700);
        }).catch((err) => {
          handleHtmlPlayFailure(err, trackKey, wantRate);
        });
      }
      return true;
    } catch (err) {
      handleHtmlPlayFailure(err, trackKey, wantRate);
      return true;
    }
  }

  // --- Web Audio API Context + Mastering Chain ---
  function destroyContext() {
    stopWebAudioBgm(true);
    if (audioCtx) {
      try {
        if (typeof audioCtx.close === 'function') audioCtx.close();
      } catch (_e) {}
    }
    audioCtx = null;
    bgmGain = null;
    sfxGain = null;
    compressorNode = null;
    masterGain = null;
    webBuffers = { menu: null, play: null };
  }

  function ensureContext() {
    if (audioCtx) return audioCtx;
    const Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    try {
      const ctx = new Ctx();
      const master = ctx.createGain();
      master.gain.value = muted ? 0.0001 : 1.0;
      master.connect(ctx.destination);

      let busOut = master;
      if (typeof ctx.createDynamicsCompressor === 'function') {
        const comp = ctx.createDynamicsCompressor();
        if (comp.threshold) comp.threshold.value = -14;
        if (comp.knee) comp.knee.value = 18;
        if (comp.ratio) comp.ratio.value = 6;
        comp.connect(master);
        compressorNode = comp;
        busOut = comp;
      }

      const bgm = ctx.createGain();
      bgm.gain.value = 0.58;
      bgm.connect(busOut);

      const sfx = ctx.createGain();
      sfx.gain.value = 1.0;
      sfx.connect(busOut);

      audioCtx = ctx;
      masterGain = master;
      bgmGain = bgm;
      sfxGain = sfx;

      if ('onstatechange' in ctx) {
        ctx.onstatechange = () => {
          if (ctx !== audioCtx) return;
          if (ctx.state === 'running' && webBgmSource && !muted && desiredBgmMode !== 'off' && activeEngine !== 'html5') {
            activeEngine = 'webaudio';
            bgmMode = desiredBgmMode;
            notifyState();
          } else if (ctx.state !== 'running' && activeEngine === 'webaudio') {
            activeEngine = 'none';
            notifyState();
          }
        };
      }
    } catch (_e) {
      return null;
    }
    return audioCtx;
  }

  function resumeContextWithPing(ctx) {
    if (!ctx) return;
    if (ctx.state !== 'running') {
      try {
        const buf = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch (_e) {}
      if (typeof ctx.resume === 'function') {
        try {
          const p = ctx.resume();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              if (ctx === audioCtx && ctx.state === 'running' && webBgmSource && !muted && desiredBgmMode !== 'off' && activeEngine !== 'html5') {
                activeEngine = 'webaudio';
                bgmMode = desiredBgmMode;
                notifyState();
              }
            }).catch((err) => {
              lastError = (err && (err.name || err.message)) || 'ctx_resume_failed';
              notifyState();
            });
          }
        } catch (_e) {}
      }
    }
  }

  function getOrCreateWebBuffer(ctx, trackKey) {
    const key = trackKey === 'menu' ? 'menu' : 'play';
    if (webBuffers[key]) return webBuffers[key];
    try {
      const sr = ctx.sampleRate || 22050;
      const samples = synthesizeTrackSamples(key, sr);
      const buf = ctx.createBuffer(1, samples.length, sr);
      if (typeof buf.copyToChannel === 'function') {
        buf.copyToChannel(samples, 0);
      } else if (typeof buf.getChannelData === 'function') {
        buf.getChannelData(0).set(samples);
      }
      webBuffers[key] = buf;
      return buf;
    } catch (err) {
      lastError = (err && (err.name || err.message)) || 'webaudio_buffer_failed';
      return null;
    }
  }

  function stopWebAudioBgm(silent) {
    if (webBgmSource) {
      try { webBgmSource.stop(0); } catch (_e) {}
      try { webBgmSource.disconnect(); } catch (_e) {}
      webBgmSource = null;
      webBgmTrack = null;
    }
    if (!silent && activeEngine === 'webaudio') {
      activeEngine = 'none';
      if (muted || desiredBgmMode === 'off') bgmMode = 'off';
      notifyState();
    }
  }

  function startWebAudioBgm(trackKey, wantRate) {
    const ctx = ensureContext();
    if (!ctx) {
      notifyState();
      return false;
    }

    resumeContextWithPing(ctx);
    playSilentBridge();

    const key = trackKey === 'menu' ? 'menu' : 'play';
    if (webBgmSource && webBgmTrack === key) {
      try {
        if (webBgmSource.playbackRate) {
          if (typeof webBgmSource.playbackRate.setValueAtTime === 'function') {
            webBgmSource.playbackRate.setValueAtTime(wantRate, ctx.currentTime || 0);
          } else {
            webBgmSource.playbackRate.value = wantRate;
          }
        }
      } catch (_e) {}
      bgmMode = desiredBgmMode;
      activeEngine = ctx.state === 'running' ? 'webaudio' : 'none';
      notifyState();
      return true;
    }

    stopWebAudioBgm(true);
    const buf = getOrCreateWebBuffer(ctx, key);
    if (!buf) {
      notifyState();
      return false;
    }

    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      if (src.playbackRate) src.playbackRate.value = wantRate;
      src.connect(bgmGain || masterGain || ctx.destination);
      src.start(0);
      webBgmSource = src;
      webBgmTrack = key;
      bgmMode = desiredBgmMode;
      activeEngine = ctx.state === 'running' ? 'webaudio' : 'none';
      notifyState();
      return true;
    } catch (err) {
      lastError = (err && (err.name || err.message)) || 'webaudio_start_failed';
      activeEngine = 'none';
      notifyState();
      return false;
    }
  }

  function applyAudioMode(targetMode, forcePlay) {
    if (muted || targetMode === 'off') {
      clearWatchdog();
      bgmMode = 'off';
      activeEngine = 'none';
      pauseAllHtml(false);
      stopWebAudioBgm(true);
      pauseSilentBridge();
      notifyState();
      return;
    }

    const wantTrack = trackForMode(targetMode);
    const wantRate = rateForMode(targetMode);

    if (!htmlFailed && getHtmlEl(wantTrack)) {
      const started = tryPlayHtml(wantTrack, wantRate, forcePlay);
      if (started) return;
    }

    // Engine 2 failover (also used by standalone artifact with no .wav src)
    pauseAllHtml(false);
    startWebAudioBgm(wantTrack, wantRate);
  }

  function unlock(nextMode, opts) {
    if (typeof nextMode === 'string') {
      desiredBgmMode = nextMode;
    }
    requestPlaybackSession();

    if (opts && opts.forceRecover && audioCtx && (audioCtx.state === 'closed' || audioCtx.state === 'interrupted')) {
      destroyContext();
    }

    const ctx = ensureContext();
    if (ctx) {
      if (masterGain && !muted) {
        try { masterGain.gain.value = 1.0; } catch (_e) {}
      }
      resumeContextWithPing(ctx);
    }

    if (!muted && desiredBgmMode !== 'off') {
      applyAudioMode(desiredBgmMode, true);
    } else {
      notifyState();
    }
  }

  function setMuted(nextMuted, opts) {
    muted = Boolean(nextMuted);
    if (audioCtx && masterGain) {
      try {
        if (typeof masterGain.gain.setTargetAtTime === 'function') {
          masterGain.gain.setTargetAtTime(muted ? 0.0001 : 1.0, audioCtx.currentTime || 0, 0.015);
        } else {
          masterGain.gain.value = muted ? 0.0001 : 1.0;
        }
      } catch (_e) {}
    }

    if (muted) {
      clearWatchdog();
      pauseAllHtml(false);
      stopWebAudioBgm(true);
      pauseSilentBridge();
      bgmMode = 'off';
      activeEngine = 'none';
      notifyState();
    } else if (desiredBgmMode !== 'off' && !(opts && opts.deferPlay)) {
      applyAudioMode(desiredBgmMode, true);
    } else {
      notifyState();
    }
  }

  function isMuted() {
    return muted;
  }

  function isPlaying() {
    if (muted || desiredBgmMode === 'off') return false;
    if (activeEngine === 'html5') {
      const el = getHtmlEl(activeHtmlTrack || trackForMode(desiredBgmMode));
      return Boolean(el && !el.paused && !el.error);
    }
    if (activeEngine === 'webaudio') {
      return Boolean(webBgmSource && audioCtx && audioCtx.state === 'running');
    }
    return false;
  }

  function setBgmMode(mode) {
    desiredBgmMode = mode || 'off';
    if (desiredBgmMode === 'off' || muted) {
      clearWatchdog();
      bgmMode = 'off';
      activeEngine = 'none';
      pauseAllHtml(false);
      stopWebAudioBgm(true);
      pauseSilentBridge();
      notifyState();
      return;
    }

    // Only switch/modulate when user has already initiated playback on an engine
    if (activeEngine !== 'none' || activeHtmlTrack || webBgmSource) {
      applyAudioMode(desiredBgmMode, false);
    }
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearWatchdog();
        pauseAllHtml(false);
        pauseSilentBridge();
        if (audioCtx && audioCtx.state === 'running' && typeof audioCtx.suspend === 'function') {
          try { audioCtx.suspend(); } catch (_e) {}
        }
      } else if (!muted && desiredBgmMode !== 'off') {
        requestPlaybackSession();
        if (activeEngine === 'html5' || (!htmlFailed && activeHtmlTrack)) {
          tryPlayHtml(trackForMode(desiredBgmMode), rateForMode(desiredBgmMode), true);
        } else if (webBgmSource || activeEngine === 'webaudio') {
          startWebAudioBgm(trackForMode(desiredBgmMode), rateForMode(desiredBgmMode));
        }
      }
    });
  }

  // --- Loud, Crisp Web Audio SFX ---
  function scheduleSfxTone(ctx, opts) {
    const start = (ctx.currentTime || 0) + (opts.delay || 0);
    const duration = opts.duration || 0.085;
    const gain = opts.gain || 0.24;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = opts.type || 'square';
    osc.frequency.setValueAtTime(opts.freq || 440, start);
    if (opts.endFreq && opts.endFreq !== opts.freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.endFreq), start + duration);
    }
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.006);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp);
    amp.connect(sfxGain || masterGain || ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function tone(opts) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state !== 'running' && typeof ctx.resume === 'function') {
      try {
        ctx.resume().then(() => {
          if (!muted && ctx.state === 'running') scheduleSfxTone(ctx, opts);
        }).catch(() => {});
      } catch (_e) {}
      return;
    }
    if (ctx.state === 'running') scheduleSfxTone(ctx, opts);
  }

  let duckTimer = null;

  function duckBgm(factor, durationMs) {
    if (muted) return;
    const f = Math.max(0.12, Math.min(1, Number(factor) || 0.36));
    const ms = Math.max(120, Math.min(2200, Number(durationMs) || 320));
    const htmlEl = typeof document !== 'undefined' && document.getElementById
      ? document.getElementById(activeHtmlTrack === 'play' ? 'bgm-play-audio' : 'bgm-menu-audio')
      : null;
    if (htmlEl && activeEngine === 'html5') {
      try { htmlEl.volume = 0.78 * f; } catch (_e) {}
    }
    if (audioCtx && bgmGain && bgmGain.gain) {
      try {
        if (typeof bgmGain.gain.setTargetAtTime === 'function') {
          bgmGain.gain.setTargetAtTime(0.58 * f, audioCtx.currentTime || 0, 0.015);
        } else {
          bgmGain.gain.value = 0.58 * f;
        }
      } catch (_e) {}
    }
    if (duckTimer) clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      duckTimer = null;
      if (htmlEl && !muted) {
        try { htmlEl.volume = 0.78; } catch (_e) {}
      }
      if (audioCtx && bgmGain && bgmGain.gain) {
        try {
          if (typeof bgmGain.gain.setTargetAtTime === 'function') {
            bgmGain.gain.setTargetAtTime(0.58, audioCtx.currentTime || 0, 0.04);
          } else {
            bgmGain.gain.value = 0.58;
          }
        } catch (_e) {}
      }
    }, ms);
  }

  function scheduleNoiseBurst(ctx, { duration = 0.12, gain = 0.28, delay = 0 }) {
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
    const st = (ctx.currentTime || 0) + delay;
    amp.gain.setValueAtTime(gain, st);
    amp.gain.exponentialRampToValueAtTime(0.0001, st + duration);
    src.connect(amp);
    amp.connect(sfxGain || masterGain || ctx.destination);
    src.start(st);
  }

  function noiseBurst(opts) {
    if (muted) return;
    const cfg = opts || {};
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state !== 'running' && typeof ctx.resume === 'function') {
      try {
        ctx.resume().then(() => {
          if (!muted && ctx.state === 'running') scheduleNoiseBurst(ctx, cfg);
        }).catch(() => {});
      } catch (_e) {}
      return;
    }
    if (ctx.state === 'running') scheduleNoiseBurst(ctx, cfg);
  }

  function playSoundCheck() {
    [523.25, 659.25, 783.99].forEach((f, i) => {
      tone({ type: 'square', freq: f, endFreq: f * 1.03, duration: 0.09, gain: 0.28, delay: i * 0.065 });
    });
  }

  function playCatch(combo) {
    const idx = Math.min(Math.max(0, combo - 1), PENTATONIC.length - 1);
    const freq = PENTATONIC[idx];
    tone({ type: 'square', freq, endFreq: freq * 1.05, duration: 0.10, gain: 0.28 });
    if (combo >= 10) {
      tone({ type: 'triangle', freq: freq * 1.5, duration: 0.12, gain: 0.22, delay: 0.025 });
    }
  }

  function playGoldenRush() {
    [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.095, gain: 0.24, delay: i * 0.042 });
      tone({ type: 'triangle', freq: f * 2, duration: 0.085, gain: 0.14, delay: i * 0.042 + 0.01 });
    });
  }

  function playFeverEnter() {
    [659.25, 880.0, 1318.51].forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.11, gain: 0.25, delay: i * 0.045 });
    });
  }

  function playComboMilestone() {
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.12, gain: 0.24, delay: i * 0.035 });
    });
  }

  function playComboBreak() {
    tone({ type: 'triangle', freq: 380, endFreq: 170, duration: 0.19, gain: 0.26 });
  }

  function playTurboReady() {
    tone({ type: 'square', freq: 880, endFreq: 1318.51, duration: 0.1, gain: 0.26 });
    tone({ type: 'square', freq: 1174.66, endFreq: 1760, duration: 0.14, gain: 0.28, delay: 0.09 });
  }

  function playTurboActivate() {
    tone({ type: 'sawtooth', freq: 260, endFreq: 1046.5, duration: 0.22, gain: 0.25 });
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.13, gain: 0.24, delay: 0.05 + i * 0.032 });
    });
  }

  function playZapHazard() {
    tone({ type: 'sawtooth', freq: 980, endFreq: 360, duration: 0.08, gain: 0.28 });
    noiseBurst({ duration: 0.055, gain: 0.18 });
  }

  // Loud, phone-speaker punchy trap SFX with BGM ducking!
  function playHazardHard() {
    duckBgm(0.35, 320);
    tone({ type: 'square', freq: 640, endFreq: 180, duration: 0.22, gain: 0.44 });
    tone({ type: 'sawtooth', freq: 320, endFreq: 95, duration: 0.26, gain: 0.38, delay: 0.02 });
    noiseBurst({ duration: 0.18, gain: 0.34 });
  }

  function playHazardSlow() {
    duckBgm(0.38, 300);
    tone({ type: 'square', freq: 580, endFreq: 220, duration: 0.20, gain: 0.40 });
    tone({ type: 'triangle', freq: 420, endFreq: 150, duration: 0.22, gain: 0.34, delay: 0.07 });
    noiseBurst({ duration: 0.10, gain: 0.22 });
  }

  function playBombExplode() {
    duckBgm(0.28, 420);
    tone({ type: 'square', freq: 960, endFreq: 160, duration: 0.20, gain: 0.48 });
    tone({ type: 'sawtooth', freq: 480, endFreq: 90, duration: 0.36, gain: 0.46, delay: 0.02 });
    tone({ type: 'square', freq: 140, endFreq: 42, duration: 0.38, gain: 0.38, delay: 0.04 });
    noiseBurst({ duration: 0.36, gain: 0.42 });
  }

  function playReverseCurse() {
    duckBgm(0.36, 360);
    [820, 520, 740, 380, 620, 260].forEach((f, i) => {
      tone({ type: 'square', freq: f, endFreq: f * 0.85, duration: 0.085, gain: 0.38, delay: i * 0.045 });
    });
    noiseBurst({ duration: 0.09, gain: 0.24 });
  }

  function playTrapHit(type) {
    if (type === 'bomb') { playBombExplode(); return; }
    if (type === 'chocolate') { playReverseCurse(); return; }
    if (type === 'hairball') { playHazardSlow(); return; }
    playHazardHard();
  }

  function playShieldBlock() {
    [880.0, 1318.51, 1760.0].forEach((f, i) => {
      tone({ type: 'triangle', freq: f, endFreq: f * 1.04, duration: 0.11, gain: 0.34, delay: i * 0.04 });
    });
  }

  function playTrapBounce() {
    tone({ type: 'square', freq: 380, endFreq: 760, duration: 0.10, gain: 0.32 });
    tone({ type: 'triangle', freq: 540, endFreq: 980, duration: 0.09, gain: 0.26, delay: 0.03 });
  }

  function playTick(urgent) {
    tone({ type: 'square', freq: urgent ? 1174.66 : 880.0, duration: 0.05, gain: urgent ? 0.22 : 0.15 });
  }

  function playClick() {
    tone({ type: 'square', freq: 740, endFreq: 980, duration: 0.07, gain: 0.26 });
  }

  function playUnlock() {
    [587.33, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      tone({ type: 'square', freq: f, duration: 0.1, gain: 0.26, delay: i * 0.06 });
    });
  }

  function playGameOver(isNewRecord) {
    if (isNewRecord) {
      [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51].forEach((f, i) => {
        tone({ type: 'square', freq: f, duration: 0.11, gain: 0.26, delay: i * 0.07 });
      });
    } else {
      [783.99, 659.25, 587.33, 523.25].forEach((f, i) => {
        tone({ type: 'triangle', freq: f, duration: 0.13, gain: 0.28, delay: i * 0.085 });
      });
    }
  }

  // --- v6 Additive SFX ---
  function playCalmSnap() {
    tone({ type: 'sawtooth', freq: 680, endFreq: 140, duration: 0.28, gain: 0.28 });
    tone({ type: 'triangle', freq: 180, endFreq: 72, duration: 0.34, gain: 0.30, delay: 0.05 });
  }

  function playGachaSpin() {
    [440, 523.25, 659.25, 783.99, 987.77].forEach((f, i) => {
      tone({ type: 'square', freq: f, endFreq: f * 1.08, duration: 0.055, gain: 0.20, delay: i * 0.065 });
    });
  }

  function playGachaReveal(rarity) {
    if (rarity === 'SSR') {
      [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98, 2093.0].forEach((f, i) => {
        tone({ type: 'square', freq: f, duration: 0.13, gain: 0.26, delay: i * 0.055 });
        tone({ type: 'triangle', freq: f * 0.5, duration: 0.16, gain: 0.20, delay: i * 0.055 });
      });
      return;
    }
    if (rarity === 'SR') {
      [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((f, i) => {
        tone({ type: 'square', freq: f, duration: 0.11, gain: 0.25, delay: i * 0.055 });
      });
      return;
    }
    [523.25, 659.25, 783.99].forEach((f, i) => {
      tone({ type: 'triangle', freq: f, duration: 0.10, gain: 0.24, delay: i * 0.06 });
    });
  }

  function playLevelUp() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      tone({ type: 'square', freq: f, endFreq: f * 1.04, duration: 0.095, gain: 0.26, delay: i * 0.048 });
    });
  }

  // --- v23 Additive Home Interaction SFX ---
  function scheduleCatPurr(ctx) {
    const now = ctx.currentTime || 0;
    const dest = sfxGain || masterGain || ctx.destination;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.Q.setValueAtTime(2.0, now);

    const bodyBoost = ctx.createBiquadFilter();
    bodyBoost.type = 'peaking';
    bodyBoost.frequency.setValueAtTime(620, now);
    bodyBoost.Q.setValueAtTime(1.4, now);
    bodyBoost.gain.setValueAtTime(6, now);

    const tremoloGain = ctx.createGain();
    tremoloGain.gain.setValueAtTime(0.62, now);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(25, now);
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(0.38, now);
    lfo.connect(lfoDepth);
    lfoDepth.connect(tremoloGain.gain);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    // Breath 1 (0.00 - 0.68s)
    env.gain.linearRampToValueAtTime(1.05, now + 0.13);
    env.gain.exponentialRampToValueAtTime(0.85, now + 0.50);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
    // Breath 2 (0.74 - 1.50s)
    env.gain.setValueAtTime(0.001, now + 0.74);
    env.gain.linearRampToValueAtTime(1.10, now + 0.88);
    env.gain.exponentialRampToValueAtTime(0.88, now + 1.30);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.50);

    const oscSpecs = [
      { type: 'triangle', freq: 110, gain: 0.65 },
      { type: 'sawtooth', freq: 220, gain: 0.55 },
      { type: 'sawtooth', freq: 330, gain: 0.42 },
      { type: 'triangle', freq: 440, gain: 0.28 }
    ];
    const oscs = oscSpecs.map((spec) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = spec.type;
      o.frequency.setValueAtTime(spec.freq, now);
      g.gain.setValueAtTime(spec.gain, now);
      o.connect(g);
      g.connect(filter);
      return o;
    });

    filter.connect(bodyBoost);
    bodyBoost.connect(tremoloGain);
    tremoloGain.connect(env);
    env.connect(dest);

    lfo.start(now);
    lfo.stop(now + 1.54);
    oscs.forEach((o) => {
      o.start(now);
      o.stop(now + 1.54);
    });

    // Breathy rhythmic purr texture pulsed at the same 25Hz rhythm for phone speaker clarity
    if (typeof ctx.createBuffer === 'function' && typeof ctx.createBufferSource === 'function') {
      const sr = ctx.sampleRate || 44100;
      const noiseDur = 1.52;
      const len = Math.max(1, Math.floor(sr * noiseDur));
      const buf = ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = buf;
      const nFilter = ctx.createBiquadFilter();
      nFilter.type = 'bandpass';
      nFilter.frequency.setValueAtTime(650, now);
      nFilter.Q.setValueAtTime(2.2, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.42, now);
      nSrc.connect(nFilter);
      nFilter.connect(nGain);
      nGain.connect(tremoloGain);
      nSrc.start(now);
      nSrc.stop(now + noiseDur);
    }
  }

  function playCatPurr() {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const triggerPurr = (c) => {
      duckBgm(0.16, 1750);
      scheduleCatPurr(c);
      tone({ type: 'triangle', freq: 540, endFreq: 780, duration: 0.16, gain: 0.36, delay: 1.18 });
      tone({ type: 'sine',     freq: 810, endFreq: 1170, duration: 0.14, gain: 0.20, delay: 1.20 });
    };
    if (ctx.state !== 'running' && typeof ctx.resume === 'function') {
      try {
        ctx.resume().then(() => {
          if (!muted && ctx.state === 'running') {
            triggerPurr(ctx);
          }
        }).catch(() => {});
      } catch (_e) {}
      return;
    }
    if (ctx.state === 'running') {
      triggerPurr(ctx);
    }
  }

  function playCatAngry() {
    duckBgm(0.65, 280);
    tone({ type: 'sawtooth', freq: 680, endFreq: 310, duration: 0.22, gain: 0.28 });
    tone({ type: 'square', freq: 520, endFreq: 240, duration: 0.18, gain: 0.16, delay: 0.04 });
    noiseBurst({ duration: 0.16, gain: 0.20, delay: 0.06 });
  }

  function playFeedFish() {
    [0, 0.09, 0.18].forEach((d, idx) => {
      noiseBurst({ duration: 0.045, gain: 0.16, delay: d });
      tone({ type: 'triangle', freq: 420 + idx * 55, endFreq: 290 + idx * 45, duration: 0.055, gain: 0.18, delay: d });
    });
    [587.33, 783.99, 1046.5].forEach((f, idx) => {
      tone({ type: 'square', freq: f, duration: 0.095, gain: 0.18, delay: 0.26 + idx * 0.07 });
    });
  }

  function getDebugStatus() {
    const htmlEl = typeof document !== 'undefined' && document.getElementById
      ? document.getElementById(activeHtmlTrack === 'play' ? 'bgm-play-audio' : 'bgm-menu-audio')
      : null;
    return {
      version: 7,
      engine: activeEngine,
      muted,
      bgmMode,
      desiredBgmMode,
      htmlPaused: htmlEl ? Boolean(htmlEl.paused) : true,
      htmlCurrentTime: htmlEl ? (htmlEl.currentTime || 0) : 0,
      htmlError: htmlEl && htmlEl.error ? (htmlEl.error.message || String(htmlEl.error.code || 'err')) : null,
      htmlFailed,
      webBgmActive: Boolean(webBgmSource),
      ctxState: audioCtx ? audioCtx.state : 'none',
      lastError
    };
  }

  global.RetroAudio = {
    PENTATONIC,
    synthesizeTrackSamples,
    synthesizeTrackPcmWav,
    unlock,
    setMuted,
    isMuted,
    isPlaying,
    onStateChange,
    setBgmMode,
    getBgmMode: () => bgmMode,
    getDebugStatus,
    duckBgm,
    playSoundCheck,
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
    playTrapHit,
    playShieldBlock,
    playTrapBounce,
    playTick,
    playClick,
    playUnlock,
    playGameOver,
    playCalmSnap,
    playGachaSpin,
    playGachaReveal,
    playLevelUp,
    playCatPurr,
    playCatAngry,
    playFeedFish
  };
})(typeof window !== 'undefined' ? window : globalThis);
