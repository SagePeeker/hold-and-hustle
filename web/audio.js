/* Hold & Hustle v2.0 — Procedural SFX, Adaptive Music & Studio Neural MP3 Voice Engine */
'use strict';

window.HH_AUDIO = (() => {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  // Default: real bundled Studio Neural MP3 voice acting (ZERO robotic TTS!)
  let prefs = { sfx: true, music: true, voice: true, voiceStyle: 'studio' }; // 'studio' | 'tts'
  let musicTimer = null;
  let stepIdx = 0;
  let mood = 'lofi';
  let tension = 0;
  let isPaused = false;
  let lastVoiceAt = 0;
  let onSubtitle = null;
  let activeSubTimer = null;
  let activeAudioEl = null;
  const audioCache = new Map();

  function hasNativeBridge() {
    return typeof window.AndroidBridge === 'object' && window.AndroidBridge !== null;
  }

  function manifest() {
    return window.HH_VOICE_MANIFEST || { byKey: {}, byText: {} };
  }

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.85;
      masterGain.connect(ctx.destination);

      musicGain = ctx.createGain();
      musicGain.gain.value = prefs.music ? 0.24 : 0;
      musicGain.connect(masterGain);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = prefs.sfx ? 0.72 : 0;
      sfxGain.connect(masterGain);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    ensureContext();
    startMusicLoop();
  }

  function setPrefs(next) {
    prefs = { ...prefs, ...next };
    if (musicGain && ctx) musicGain.gain.setTargetAtTime(prefs.music ? 0.24 : 0, ctx.currentTime, 0.05);
    if (sfxGain && ctx) sfxGain.gain.setTargetAtTime(prefs.sfx ? 0.72 : 0, ctx.currentTime, 0.05);
    if (!prefs.voice) stopSpeech();
  }

  function setMood(m) { mood = m || 'lofi'; }
  function setTension(t) { tension = Math.max(0, Math.min(1, t || 0)); }

  function setPaused(p) {
    isPaused = !!p;
    if (p && ctx && ctx.state === 'running') {
      musicGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    } else if (!p && ctx && prefs.music) {
      musicGain.gain.setTargetAtTime(0.24, ctx.currentTime, 0.08);
    }
  }

  function setSubtitleListener(fn) { onSubtitle = fn; }

  function playTone(freq, endFreq, dur, type, vol, targetGain, delay = 0) {
    const c = ensureContext();
    if (!c || !targetGain) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(Math.max(40, freq), t0);
    if (endFreq && endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.015, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(targetGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function playNoise(dur, filterFreq, vol, targetGain, delay = 0) {
    const c = ensureContext();
    if (!c || !targetGain) return;
    const t0 = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(targetGain);
    src.start(t0);
  }

  // ---- Adaptive Procedural Music Sequencer ----
  const CHORDS = {
    lofi: [[261.63, 329.63, 392, 493.88], [220, 261.63, 329.63, 392], [174.61, 220, 261.63, 329.63], [196, 246.94, 293.66, 349.23]],
    funk: [[220, 261.63, 329.63, 392], [293.66, 349.23, 440, 523.25], [196, 246.94, 293.66, 349.23], [261.63, 329.63, 392, 493.88]],
    synth: [[196, 233.08, 293.66, 349.23], [155.56, 196, 233.08, 293.66], [174.61, 207.65, 261.63, 311.13], [146.83, 185, 220, 261.63]],
    menu: [[261.63, 329.63, 392, 493.88], [293.66, 349.23, 440, 523.25], [220, 261.63, 329.63, 392], [196, 246.94, 293.66, 392]]
  };

  function tickMusic() {
    if (!ctx || isPaused || !prefs.music || ctx.state !== 'running') {
      musicTimer = setTimeout(tickMusic, 240);
      return;
    }
    const bar = Math.floor(stepIdx / 8) % 4;
    const beat = stepIdx % 8;
    const chord = (CHORDS[mood] || CHORDS.lofi)[bar];

    if (beat === 0 || beat === 4 || (mood === 'funk' && beat === 6) || (tension > 0.6 && beat === 3)) {
      playTone(125, 42, 0.14, 'sine', 0.48, musicGain);
    }
    if (beat === 2 || beat === 6) playNoise(0.08, 1900 + tension * 800, 0.18, musicGain);
    if (beat % 2 === 1 || tension > 0.5) playNoise(0.035, 6500, 0.08 + tension * 0.04, musicGain);
    if (beat === 0 || beat === 3 || beat === 5 || (mood === 'funk' && beat === 7)) {
      const root = chord[0] / 2;
      const mul = beat === 5 ? 1.5 : beat === 3 ? 1.25 : 1;
      playTone(root * mul, root * mul, 0.22, mood === 'synth' ? 'sawtooth' : 'triangle', 0.22, musicGain);
    }
    if (beat === 0 || (mood === 'menu' && beat === 4)) {
      for (const n of chord) playTone(n, n, 0.65, mood === 'synth' ? 'triangle' : 'sine', 0.075, musicGain);
    }
    if (beat % 2 === 0 && mood !== 'menu' && (stepIdx % 16 === 2 || stepIdx % 16 === 6 || stepIdx % 16 === 10 || stepIdx % 16 === 14)) {
      const note = chord[(stepIdx / 2) % chord.length] * 2;
      playTone(note, note, 0.14, 'square', 0.035 + tension * 0.025, musicGain);
    }
    stepIdx++;
    const baseMs = mood === 'menu' ? 280 : mood === 'lofi' ? 230 : mood === 'funk' ? 195 : 178;
    musicTimer = setTimeout(tickMusic, Math.max(125, baseMs - tension * 52));
  }

  function startMusicLoop() {
    if (musicTimer) return;
    tickMusic();
  }

  // ---- Sound Effects ----
  function sfxClick() { if (prefs.sfx) playTone(520, 740, 0.055, 'triangle', 0.34, sfxGain); }
  function sfxCoin(combo = 1) {
    if (!prefs.sfx) return;
    const base = 740 + Math.min(8, combo) * 65;
    playTone(base, base * 1.32, 0.11, 'sine', 0.42, sfxGain);
    playTone(base * 1.5, base * 1.5, 0.14, 'triangle', 0.24, sfxGain, 0.045);
  }
  function sfxDip() {
    if (!prefs.sfx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => playTone(n, n, 0.18, 'triangle', 0.36, sfxGain, i * 0.055));
  }
  function sfxDash() {
    if (!prefs.sfx) return;
    playNoise(0.14, 1400, 0.32, sfxGain);
    playTone(260, 520, 0.11, 'sine', 0.28, sfxGain);
  }
  function sfxFlex() {
    if (!prefs.sfx) return;
    playTone(180, 55, 0.38, 'sine', 0.65, sfxGain);
    [440, 554.37, 659.25, 880].forEach((f, i) => playTone(f, f, 0.48, i === 3 ? 'sine' : 'triangle', 0.25, sfxGain, 0.03 + i * 0.02));
  }
  function sfxHit() {
    if (!prefs.sfx) return;
    playTone(190, 62, 0.22, 'sawtooth', 0.5, sfxGain);
    playNoise(0.16, 800, 0.38, sfxGain);
  }
  function sfxPanic() {
    if (!prefs.sfx) return;
    playTone(420, 290, 0.16, 'sawtooth', 0.36, sfxGain);
    playTone(420, 260, 0.18, 'sawtooth', 0.36, sfxGain, 0.17);
  }
  function sfxRushTick() { if (prefs.sfx) playTone(110, 72, 0.06, 'sine', 0.22, sfxGain); }
  function sfxUpgrade() {
    if (!prefs.sfx) return;
    playNoise(0.08, 3600, 0.22, sfxGain);
    playTone(1046.5, 1046.5, 0.28, 'sine', 0.42, sfxGain, 0.05);
    playTone(1318.5, 1318.5, 0.36, 'sine', 0.42, sfxGain, 0.11);
  }
  function sfxWin() {
    if (!prefs.sfx) return;
    [[523.25, 0, 0.14], [659.25, 0.12, 0.14], [783.99, 0.24, 0.14], [1046.5, 0.36, 0.42], [783.99, 0.52, 0.12], [1046.5, 0.64, 0.55]]
      .forEach(([f, d, dur]) => { playTone(f, f, dur, 'triangle', 0.38, sfxGain, d); playTone(f / 2, f / 2, dur, 'sine', 0.18, sfxGain, d); });
  }
  function sfxLose() {
    if (!prefs.sfx) return;
    playTone(293.66, 277.18, 0.3, 'sawtooth', 0.24, sfxGain, 0);
    playTone(277.18, 261.63, 0.3, 'sawtooth', 0.24, sfxGain, 0.32);
    playTone(261.63, 246.94, 0.32, 'sawtooth', 0.24, sfxGain, 0.64);
    playTone(246.94, 212.0, 0.78, 'sawtooth', 0.26, sfxGain, 0.98);
  }
  function sfxBossHit() {
    if (!prefs.sfx) return;
    playTone(220, 65, 0.4, 'sawtooth', 0.5, sfxGain);
    playTone(880, 440, 0.35, 'triangle', 0.3, sfxGain, 0.08);
  }
  function sfxNearMiss() {
    if (!prefs.sfx) return;
    playTone(660, 990, 0.1, 'sine', 0.28, sfxGain);
    playTone(1320, 1480, 0.12, 'triangle', 0.2, sfxGain, 0.05);
  }
  function sfxHeal() {
    if (!prefs.sfx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, f * 1.03, 0.14, 'sine', 0.3, sfxGain, i * 0.05));
  }
  function sfxCalmBonus() { if (prefs.sfx) playTone(587.33, 880, 0.12, 'sine', 0.22, sfxGain); }
  function sfxStar() { if (prefs.sfx) playTone(880, 1318.5, 0.16, 'triangle', 0.3, sfxGain); }

  function restoreMusicGain() {
    if (musicGain && ctx && prefs.music && !isPaused) {
      musicGain.gain.setTargetAtTime(0.24, ctx.currentTime, 0.12);
    }
  }

  function stopSpeech() {
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (_) {}
      activeAudioEl = null;
    }
    restoreMusicGain();
    if (hasNativeBridge() && typeof window.AndroidBridge.stopSpeech === 'function') {
      try { window.AndroidBridge.stopSpeech(); } catch (_) {}
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function playClip(src) {
    try {
      stopSpeech();
      let el = audioCache.get(src);
      if (!el) {
        el = new Audio(src);
        el.preload = 'auto';
        audioCache.set(src, el);
      }
      el.currentTime = 0;
      el.volume = 1.0;
      activeAudioEl = el;
      // Gently duck music while studio voice speaks!
      if (musicGain && ctx && prefs.music && !isPaused) {
        musicGain.gain.setTargetAtTime(0.11, ctx.currentTime, 0.05);
      }
      const cleanup = () => {
        if (activeAudioEl === el) activeAudioEl = null;
        restoreMusicGain();
      };
      el.onended = cleanup;
      el.onerror = cleanup;
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(cleanup);
      return true;
    } catch (_) {
      restoreMusicGain();
      return false;
    }
  }

  function findClip(text, key) {
    const m = manifest();
    // Always prefer exact text match first so displayed copy and spoken MP3 never disagree!
    if (text && m.byText && m.byText[text]) return m.byText[text];
    if (key && m.byKey && m.byKey[key]) return m.byKey[key];
    if (text && text.startsWith('Trophy unlocked:') && m.byKey && m.byKey.trophy) return m.byKey.trophy;
    if (text && text.includes('unlocked!') && m.byKey && m.byKey.up_1) return m.byKey.up_1;
    if (text && /Recession Dragon defeated|Crash Sovereign defeated|Cosmic Inflation defeated|defeated!/i.test(text) && m.byKey && m.byKey.boss_down) return m.byKey.boss_down;
    return null;
  }

  function getVoiceLabel() {
    const cnt = Object.keys(manifest().byKey || {}).length;
    if (prefs.voiceStyle === 'tts') return `Studio (${cnt} clips) + Device TTS`;
    return `Studio Neural Cast (${cnt} clips • Zero TTS!)`;
  }

  function speak(text, opts = {}) {
    if (!text && !opts.voiceKey) return;
    const now = Date.now();
    const force = !!opts.force;
    const minGap = opts.minGap || 1900;
    if (!force && now - lastVoiceAt < minGap) return;
    lastVoiceAt = now;

    if (text && onSubtitle && opts.subtitle !== false) {
      clearTimeout(activeSubTimer);
      onSubtitle(text, opts.tag || 'VOICE');
      activeSubTimer = setTimeout(() => onSubtitle('', ''), opts.duration || 2800);
    }

    if (!prefs.voice) return;

    // 1. Always prefer real pre-recorded Studio Neural MP3 clips!
    const clip = findClip(text, opts.voiceKey);
    if (clip) {
      playClip(clip);
      return;
    }

    // 2. By default (voiceStyle === 'studio'), NEVER fall back to robotic TTS!
    if (prefs.voiceStyle !== 'tts') return;

    // Optional device TTS only if player explicitly switches to 'STUDIO+TTS'
    if (hasNativeBridge() && typeof window.AndroidBridge.speak === 'function') {
      try {
        window.AndroidBridge.speak(text, 0.98, 0.96);
        return;
      } catch (_) {}
    }
    if ('speechSynthesis' in window) {
      try {
        if (force) window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.pitch = 0.98; u.rate = 0.96; u.volume = 0.9;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }
  }

  function vibrate(pattern) {
    if (hasNativeBridge() && typeof window.AndroidBridge.vibrate === 'function') {
      try {
        window.AndroidBridge.vibrate(Array.isArray(pattern) ? pattern.join(',') : String(pattern));
        return;
      } catch (_) {}
    }
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (_) {}
    }
  }

  return {
    unlock,
    setPrefs,
    setMood,
    setTension,
    setPaused,
    setSubtitleListener,
    getVoiceLabel,
    sfxClick,
    sfxCoin,
    sfxDip,
    sfxDash,
    sfxFlex,
    sfxHit,
    sfxPanic,
    sfxRushTick,
    sfxUpgrade,
    sfxWin,
    sfxLose,
    sfxBossHit,
    sfxNearMiss,
    sfxHeal,
    sfxCalmBonus,
    sfxStar,
    speak,
    stopSpeech,
    vibrate
  };
})();
