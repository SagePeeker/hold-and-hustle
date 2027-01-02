/* Hold & Hustle — adaptive procedural score, ink and paper Foley, streamed voice. */
'use strict';

window.HH_AUDIO = (() => {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let grooveGain, percussionGain, noiseBuffer;
  let mixPresence = null;
  let unlocked = false;
  let prefs = {
    sfx: true, music: true, voice: true, voiceStyle: 'studio',
    sfxVolume: 1, musicVolume: 1, voiceVolume: 1,
    voiceFrequency: 'normal', subtitles: true
  };
  let musicTimer = null;
  let nextStepAt = 0;
  let stepIdx = 0;
  let mood = 'lofi';
  let tension = 0;
  let groove = 0;
  let pressure = 0;
  let isPaused = false;
  let lastVoiceAt = -Infinity;
  let lastQuip = '';
  const recentQuips = new Map();
  let onSubtitle = null;
  let activeSubTimer = null;
  let activeSubtitle = null;
  let voiceEl = null;
  let voiceGain = null;
  let speaking = false;
  let speechId = 0;
  let storySpeech = false;
  let deviceSpeech = false;
  let deviceTimer = null;
  let waitingForVoices = null;
  const unit = n => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));
  const musicLevel = () => (!prefs.music || isPaused) ? 0 :
    prefs.musicVolume * (!speaking ? 0.24 : storySpeech ? 0.09 : 0.11);
  const effectsLevel = () => prefs.sfx ? prefs.sfxVolume * 0.72 : 0;
  const voiceLevel = () => prefs.voice ? prefs.voiceVolume : 0;

  function hasNativeBridge() {
    return typeof window.AndroidBridge === 'object' && window.AndroidBridge !== null;
  }

  function manifest() {
    return window.HH_VOICE_MANIFEST || { byKey: {}, byText: {} };
  }

  function channel(destination, level) {
    const node = ctx.createGain();
    node.gain.value = level;
    node.connect(destination);
    return node;
  }

  function ramp(node, level, fade = 0.04) {
    if (node) node.gain.setTargetAtTime(level, ctx.currentTime, fade);
  }

  function filter(type, hz, q, db) {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = hz;
    node.Q.value = q;
    node.gain.value = db;
    return node;
  }

  // Open a little space for consonants in the score and effects even when
  // WebView plays the mastered dialogue separately via the native media player.
  function balanceSpeech() {
    const fade = speaking ? 0.025 : 0.18;
    ramp(musicGain, musicLevel(), fade);
    ramp(mixPresence, speaking ? -2.6 : 0, fade);
  }

  // Opening the title or loading a save must never open the device audio output.
  function syncOutput() {
    if (!unlocked) return;
    const audible = !document.hidden && (musicLevel() || effectsLevel() || (speaking && voiceLevel()));
    if (!audible) {
      stopMusicLoop();
      if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
      return;
    }
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ctx = new AC(); } catch (_) { return; }
      mixPresence = filter('peaking', 2400, 0.95, 0);
      mixPresence.connect(ctx.destination);
      masterGain = channel(mixPresence, 0.85);
      musicGain = channel(masterGain, musicLevel());
      sfxGain = channel(masterGain, effectsLevel());
      grooveGain = channel(musicGain, groove);
      percussionGain = channel(musicGain, pressure);
    }
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
    if (musicLevel()) startMusicLoop();
    else stopMusicLoop();
  }

  function unlock() {
    unlocked = true;
    syncOutput();
  }

  function setPrefs(next) {
    prefs = { ...prefs, ...next };
    for (const key of ['musicVolume', 'sfxVolume', 'voiceVolume']) prefs[key] = unit(prefs[key]);
    if ((!voiceLevel() && speaking) || (deviceSpeech && prefs.voiceStyle !== 'tts')) cancelPlayback();
    if (prefs.subtitles === false) clearSubtitle();
    if (voiceGain) ramp(voiceGain, voiceLevel());
    else if (voiceEl) voiceEl.volume = voiceLevel();
    ramp(musicGain, musicLevel());
    ramp(sfxGain, effectsLevel());
    syncOutput();
  }

  function setMood(m) {
    if (mood === m) return;
    mood = m || 'lofi';
    stepIdx = 0;
    setTension(0);
  }

  function setTension(t, combo = 0, boss = false) {
    tension = unit(t);
    // Quantize the mix to avoid queuing new Web Audio envelopes every frame.
    const nextGroove = Math.round(16 * unit(Math.max((combo - 1) / 4, tension * 0.75))) / 16;
    const nextPressure = boss ? 1 : Math.round(16 * unit((tension - 0.45) * 1.8)) / 16;
    if (nextGroove !== groove) ramp(grooveGain, nextGroove, 0.18);
    if (nextPressure !== pressure) ramp(percussionGain, nextPressure, 0.14);
    groove = nextGroove;
    pressure = nextPressure;
  }

  function setPaused(p) {
    isPaused = !!p;
    if (isPaused) stopSpeech();
    ramp(musicGain, musicLevel());
    syncOutput();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSpeech();
    syncOutput();
  });

  function setSubtitleListener(fn) { onSubtitle = fn; }

  function clearSubtitle() {
    clearTimeout(activeSubTimer);
    if (activeSubtitle && onSubtitle) onSubtitle('', '');
    activeSubtitle = activeSubTimer = null;
  }

  function scheduleSubtitle(end) {
    const caption = activeSubtitle;
    if (!caption) return;
    caption.end = Math.max(end, caption.end);
    clearTimeout(activeSubTimer);
    activeSubTimer = setTimeout(() => {
      if (caption === activeSubtitle) clearSubtitle();
    }, Math.max(0, caption.end - performance.now()));
  }

  function showSubtitle(text, opts) {
    if (!text || !onSubtitle || opts.subtitle === false || prefs.subtitles === false) {
      clearSubtitle();
      return;
    }
    onSubtitle(text, opts.tag || 'VOICE');
    activeSubtitle = { end: 0 };
    const readingTime = Math.min(6200, Math.max(2200, 750 + text.length * 56));
    scheduleSubtitle(performance.now() + Math.max(opts.duration || 0, readingTime));
  }

  function playTone(freq, endFreq, dur, type, vol, targetGain, delay = 0) {
    const c = ctx;
    if (!c || !targetGain || document.hidden || (targetGain === sfxGain && !effectsLevel())) return;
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
    const c = ctx;
    if (!c || !targetGain || document.hidden || (targetGain === sfxGain && !effectsLevel())) return;
    const t0 = c.currentTime + delay;
    // One reusable 250 ms mono noise bed, independent of the run's random stream.
    if (!noiseBuffer) {
      noiseBuffer = c.createBuffer(1, Math.ceil(c.sampleRate / 4), c.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let seed = 41;
      for (let i = 0; i < data.length; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        data[i] = seed / 2147483648 - 1;
      }
    }
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(targetGain);
    src.start(t0, 0, dur);
  }

  // ---- Adaptive Procedural Music Sequencer ----
  const CHORDS = {
    lofi: [[261.63, 329.63, 392, 493.88], [220, 261.63, 329.63, 392], [174.61, 220, 261.63, 329.63], [196, 246.94, 293.66, 349.23]],
    funk: [[220, 261.63, 329.63, 392], [293.66, 349.23, 440, 523.25], [196, 246.94, 293.66, 349.23], [261.63, 329.63, 392, 493.88]],
    synth: [[196, 233.08, 293.66, 349.23], [155.56, 196, 233.08, 293.66], [174.61, 207.65, 261.63, 311.13], [146.83, 185, 220, 261.63]],
    menu: [[261.63, 329.63, 392, 493.88], [293.66, 349.23, 440, 523.25], [220, 261.63, 329.63, 392], [196, 246.94, 293.66, 392]]
  };

  // All three stems share the audio clock. The timer only queues upcoming beats.
  function queueStep(delay) {
    const bar = Math.floor(stepIdx / 8) % 4;
    const beat = stepIdx % 8;
    const chord = (CHORDS[mood] || CHORDS.lofi)[bar];
    // Base — sustained paper-soft keys, light kick and brushes.
    if (beat === 0 || (mood === 'menu' && beat === 4)) {
      chord.forEach((n, i) => playTone(n, n, 1.05, mood === 'synth' ? 'triangle' : 'sine',
        0.085, musicGain, delay + i * 0.012));
    }
    if (beat % 4 === 0) playTone(116, 46, 0.18, 'sine', 0.37, musicGain, delay);
    if (beat % 4 === 2) playNoise(0.10, 2600, 0.12, musicGain, delay);
    // Groove — syncopated bass and a bright offbeat response on combos.
    if (groove > 0) {
      if (beat === 0 || beat === 3 || beat === 5 || (mood === 'funk' && beat === 7)) {
        const bass = chord[beat === 5 ? 2 : beat === 3 ? 1 : 0] / 2;
        playTone(bass, bass, 0.26, 'triangle', 0.32, grooveGain, delay);
      }
      if (beat === 2 || beat === 6) {
        const note = chord[beat === 2 ? 1 : 3] * 2;
        playTone(note, note, 0.18, 'triangle', 0.10, grooveGain, delay);
      }
      if (beat % 2) playNoise(0.035, 6500, 0.11, grooveGain, delay);
    }
    // Pressure — a second drum line enters on boss floors and at high rush.
    if (pressure > 0) {
      if (beat === 1 || beat === 4 || beat === 7) playTone(210, 78, 0.15, 'sine', 0.32, percussionGain, delay);
      if (beat === 3 || beat === 6) playNoise(0.12, 1400, 0.33, percussionGain, delay);
      if (beat === 7) playNoise(0.06, 3100, 0.22, percussionGain, delay + 0.065);
    }
    stepIdx++;
  }

  function tickMusic() {
    if (ctx.state === 'running') {
      const now = ctx.currentTime;
      nextStepAt = Math.max(now, nextStepAt); // Never replay missed bars after a stall.
      const step = mood === 'menu' ? 0.28 : mood === 'lofi' ? 0.23 : mood === 'funk' ? 0.195 : 0.178;
      while (nextStepAt < now + 0.12) {
        queueStep(nextStepAt - now);
        nextStepAt += step - tension * 0.032;
      }
    }
    musicTimer = setTimeout(tickMusic, 60);
  }

  function startMusicLoop() {
    if (musicTimer !== null) return;
    tickMusic();
  }

  function stopMusicLoop() {
    clearTimeout(musicTimer);
    musicTimer = null;
  }

  // ---- Sound Effects ----
  function sfxClick() {
    playNoise(0.042, 3900, 0.15, sfxGain);
    playTone(520, 740, 0.055, 'triangle', 0.24, sfxGain);
  }
  function sfxParry(chain = 1) {
    const pitch = 760 * Math.pow(2, Math.min(8, Math.max(0, chain - 1)) / 12);
    playTone(165, 45, 0.125, 'sine', 0.52, sfxGain);
    playNoise(0.065, 2900, 0.32, sfxGain);
    playTone(pitch, pitch, 0.24, 'sine', 0.37, sfxGain, 0.012);
    playTone(pitch * 2.06, pitch * 2, 0.16, 'sine', 0.15, sfxGain, 0.02);
  }

  function playEvent(event) {
    if (event === 'draft') {
      // Paper shuffle as the cards land.
      [1050, 2200, 1400].forEach((freq, i) => playNoise(0.14, freq, 0.21, sfxGain, i * 0.064));
      return;
    }
    // Two short nib scratches and the stamp impact.
    playNoise(0.09, 3700, 0.19, sfxGain);
    playNoise(0.06, 2900, 0.17, sfxGain, 0.065);
    playTone(160, 65, 0.14, 'triangle', 0.42, sfxGain, 0.115);
    if (event === 'debt') speak('Diamond hands, baby!', { tag: 'OVERLEVERAGED' });
    if (event === 'duo') speak('Big status energy right there!', { tag: 'DUO DEAL' });
    if (event === 'signature') speak('Respect the aura.', { tag: 'SIGNATURE MOVE' });
    if (event === 'duo' || event === 'signature') sfxUpgrade();
  }
  function sfxCoin(combo = 1) {
    if (!prefs.sfx) return;
    const base = 740 + Math.min(8, combo) * 65;
    playNoise(0.032, 4300, 0.14, sfxGain);
    playTone(base, base * 1.32, 0.11, 'sine', 0.42, sfxGain);
    playTone(base * 1.5, base * 1.5, 0.14, 'triangle', 0.24, sfxGain, 0.045);
    playTone(base * 2.61, base * 2.61, 0.07, 'sine', 0.08, sfxGain, 0.098);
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
    playTone(1270, 1260, 0.24, 'sine', 0.15, sfxGain);
    playTone(3020, 3000, 0.13, 'sine', 0.08, sfxGain, 0.02);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, f * 1.03, 0.14, 'sine', 0.3, sfxGain, i * 0.05));
  }
  function sfxCalmBonus() { if (prefs.sfx) playTone(587.33, 880, 0.12, 'sine', 0.22, sfxGain); }
  function sfxStar() { if (prefs.sfx) playTone(880, 1318.5, 0.16, 'triangle', 0.3, sfxGain); }

  function finishSpeech(id) {
    if (id !== speechId) return;
    clearTimeout(deviceTimer);
    if (waitingForVoices) window.speechSynthesis.removeEventListener('voiceschanged', waitingForVoices);
    waitingForVoices = deviceTimer = null;
    deviceSpeech = false;
    speaking = false;
    storySpeech = false;
    balanceSpeech();
    syncOutput();
  }

  function cancelPlayback() {
    speechId++;
    if (voiceEl) voiceEl.pause();
    finishSpeech(speechId);
    if (hasNativeBridge() && typeof window.AndroidBridge.stopSpeech === 'function') {
      try { window.AndroidBridge.stopSpeech(); } catch (_) {}
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function stopSpeech() {
    clearSubtitle();
    if (unlocked) cancelPlayback();
  }

  function createVoicePlayer() {
    voiceEl = new Audio();
    voiceEl.preload = 'none';
    // file:///android_asset/ can have an opaque origin. Connecting it to a
    // MediaElementAudioSourceNode would silently output zeros on some devices.
    if (!ctx || !/^https?:$/.test(location.protocol) || !ctx.createMediaElementSource) return;
    try {
      // A single, reusable browser speech path. Suppress rumble and soften the
      // sibilant band of the older mono takes. Keep room for expressive peaks.
      const lowCut = filter('highpass', 72, 0.7, 0);
      const clarity = filter('peaking', 2250, 0.85, 0.85);
      const soften = filter('highshelf', 6600, 0.7, -1.4);
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -15;
      compressor.knee.value = 12;
      compressor.ratio.value = 1.65;
      compressor.attack.value = 0.014;
      compressor.release.value = 0.17;
      const trim = channel(ctx.destination, 0.86);
      voiceGain = channel(trim, voiceLevel());
      lowCut.connect(clarity);
      clarity.connect(soften);
      soften.connect(compressor);
      compressor.connect(voiceGain);
      ctx.createMediaElementSource(voiceEl).connect(lowCut);
    } catch (_) {
      // An element already associated with a failed graph cannot be reused.
      voiceGain = null;
      voiceEl = new Audio();
      voiceEl.preload = 'none';
    }
  }

  function playClip(src) {
    const id = speechId;
    try {
      if (!voiceEl) createVoicePlayer();
      if (!voiceGain) voiceEl.volume = voiceLevel();
      voiceEl.onplaying = () => {
        if (id !== speechId || !Number.isFinite(voiceEl.duration)) return;
        const left = Math.max(0, voiceEl.duration - voiceEl.currentTime);
        scheduleSubtitle(performance.now() + left * 1000 + 220);
      };
      const cleanup = () => finishSpeech(id);
      voiceEl.onended = cleanup;
      voiceEl.onerror = cleanup;
      voiceEl.src = src;
      const p = voiceEl.play();
      if (p && typeof p.catch === 'function') p.catch(cleanup);
    } catch (_) {
      finishSpeech(id);
    }
  }

  function findClip(text, key) {
    const m = manifest();
    // Identical lines can belong to different speakers or alternate endings.
    if (key && m.byKey && m.byKey[key]) return m.byKey[key];
    if (key && key.startsWith('story_')) return null;
    if (text && m.byText && m.byText[text]) return m.byText[text];
    if (text && text.startsWith('Trophy unlocked:') && m.byKey && m.byKey.trophy) return m.byKey.trophy;
    if (text && text.includes('unlocked!') && m.byKey && m.byKey.up_1) return m.byKey.up_1;
    if (text && /Recession Dragon defeated|Crash Sovereign defeated|Cosmic Inflation defeated|defeated!/i.test(text) && m.byKey && m.byKey.boss_down) return m.byKey.boss_down;
    return null;
  }

  function getVoiceLabel() {
    const count = new Set(Object.values(manifest().byKey || {})).size;
    return `${count} offline clips` + (prefs.voiceStyle === 'tts' ? ' + device speech' : '');
  }

  // [pitch, speed, preferred index in the device's stable English voice list].
  // A single installed voice still leaves every character a distinct cadence.
  const CAST = {
    narrator: [0.95, 0.92, 0],
    leo: [1.03, 1.03, 1],
    maya: [1.09, 1.06, 2],
    mom: [1.06, 0.93, 3],
    boss: [0.83, 0.89, 4],
    brokely: [1.16, 1.12, 5],
    boss10: [0.85, 1.01, 4], boss20: [0.77, 0.89, 1], boss32: [0.91, 0.82, 0],
    boss36: [1.20, 1.09, 5], boss40: [1.01, 0.93, 4], boss44: [0.72, 0.87, 3],
    boss48: [1.26, 1.03, 2]
  };

  function localEnglishVoices(synth) {
    const english = synth.getVoices().filter(v => v.localService === true && /^en(?:[-_]|$)/i.test(v.lang));
    const us = english.filter(v => /^en[-_]US(?:[-_]|$)/i.test(v.lang));
    const key = v => v.lang + '/' + v.name + '/' + v.voiceURI;
    return (us.length ? us : english).sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
  }

  function speakOnDevice(text, opts) {
    const [pitch, rate, index] = CAST[opts.speaker] || CAST.narrator;
    const id = speechId;
    const duration = Math.max(opts.duration || 0, 650 + text.trim().split(/\s+/).length * 425 / rate);
    deviceSpeech = true;
    if (hasNativeBridge() && typeof window.AndroidBridge.speakAtVolume === 'function') {
      try {
        window.AndroidBridge.speakAtVolume(text, pitch, rate, voiceLevel());
        scheduleSubtitle(performance.now() + duration);
        deviceTimer = setTimeout(() => finishSpeech(id), duration);
      } catch (_) { finishSpeech(id); }
      return;
    }
    const synth = window.speechSynthesis;
    if (!synth || !synth.getVoices) return finishSpeech(id);
    function read() {
      if (id !== speechId || !deviceSpeech) return;
      try {
        const voices = localEnglishVoices(synth);
        if (!voices.length) {
          // Some engines enumerate voices asynchronously. Never fall back to
          // the browser's default, which can require sending text online.
          if (!waitingForVoices && synth.addEventListener) {
            waitingForVoices = read;
            synth.addEventListener('voiceschanged', read);
            deviceTimer = setTimeout(() => finishSpeech(id), 1250);
          } else if (!waitingForVoices) finishSpeech(id);
          return;
        }
        if (waitingForVoices) synth.removeEventListener('voiceschanged', waitingForVoices);
        waitingForVoices = null;
        clearTimeout(deviceTimer);
        const u = new window.SpeechSynthesisUtterance(text);
        u.voice = voices[index % voices.length];
        u.lang = u.voice.lang;
        u.pitch = pitch;
        u.rate = rate;
        u.volume = voiceLevel();
        u.onend = u.onerror = () => finishSpeech(id);
        scheduleSubtitle(performance.now() + duration);
        synth.speak(u);
      } catch (_) { finishSpeech(id); }
    }
    read();
  }

  function speak(text, opts = {}) {
    if ((!text && !opts.voiceKey) || document.hidden) return;
    const now = performance.now();
    const isStory = !!opts.speaker || /^story_/.test(opts.voiceKey || '');
    const force = !!opts.force || isStory;
    const rare = prefs.voiceFrequency === 'rare';
    const minGap = Math.max(rare ? 14000 : 5500, opts.minGap || 0);
    const key = opts.voiceKey || text;
    if (!force && (prefs.voiceFrequency === 'off' || speaking || now - lastVoiceAt < minGap)) return;
    if (key === lastQuip && now - lastVoiceAt < 3000 && /^(end_|boss_)/.test(key)) return;
    const clip = isStory && !opts.voiceKey ? null : findClip(text, opts.voiceKey);
    const transcript = (manifest().transcripts || {})[opts.voiceKey] || text;
    const audible = unlocked && voiceLevel() && (clip || (transcript && prefs.voiceStyle === 'tts'));
    const visible = transcript && onSubtitle && prefs.subtitles !== false && opts.subtitle !== false;
    if (!audible && !visible) {
      if (force) stopSpeech();
      return;
    }
    if (!force) {
      const id = clip || key;
      if (now - recentQuips.get(id) < (rare ? 40000 : 18000)) return;
      for (const [line, at] of recentQuips) if (now - at >= 40000) recentQuips.delete(line);
      recentQuips.set(id, now);
    }
    lastQuip = key;
    lastVoiceAt = now;
    if (speaking) cancelPlayback();
    showSubtitle(transcript, opts);
    if (!audible) return;
    speechId++;
    storySpeech = isStory;
    speaking = true;
    syncOutput();
    balanceSpeech();
    if (clip) playClip(clip);
    else speakOnDevice(transcript, opts);
  }

  function vibrate(pattern) {
    if (prefs.haptics === false) return;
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
    hasClip: (text, key) => !!findClip(text, key),
    sfxClick,
    sfxParry,
    playEvent,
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
