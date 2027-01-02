/* Hold & Hustle — menus, saves, run lifecycle and input */
'use strict';

(() => {
  const DATA = window.HH_DATA;
  const ART = window.HH_ART;
  const AUDIO = window.HH_AUDIO;
  const RUNS = window.HH_RUNS;
  const ENGINE = window.HH_ENGINE;

  const SAVE_KEY = 'hold_and_hustle_save_v1';

  const DEFAULT_CONTROLS = {
    mode: 'floating', // 'floating' (pops wherever thumb is) | 'fixed'
    scale: 1.0,       // 0.85 | 1.0 | 1.15
    pos: {
      joy:  { x: 0.165, y: 0.90  },
      flex: { x: 0.495, y: 0.92  },
      dash: { x: 0.695, y: 0.855 },
      hold: { x: 0.885, y: 0.915 }
    }
  };

  const DEFAULT_SAVE = {
    cash: 0,
    happy: 10,
    maxLevelUnlocked: 1,
    clearedLevels: [],
    levelStars: {},
    seenChapters: [],
    totalDips: 0,
    trophies: [],
    avatar: 'leo',
    unlockedAvatars: ['leo', 'maya', 'chai'],
    winCount: 0,
    lossCount: 0,
    winBag: [],
    lossBag: [],
    endlessBestWave: 0,
    endlessBestCash: 0,
    endlessRuns: 0,
    upgrades: {
      home: 0, food: 0, drip: 0, ride: 0, social: 0,
      mind: 0, hustle: 0, tech: 0, health: 0, crew: 0,
      brand: 0, luck: 0, shoes: 0, aura: 0
    },
    controls: JSON.parse(JSON.stringify(DEFAULT_CONTROLS)),
    vfx: 1,
    peek: true,
    prefs: { haptics: true, highContrast: false, subtitles: true, voiceFrequency: 'normal', musicVolume: 1, sfxVolume: 1, voiceVolume: 1, sfx: true, music: true, voice: true, voiceStyle: 'studio' }
  };

  function hasNative() {
    return typeof window.AndroidBridge === 'object' && window.AndroidBridge !== null;
  }

  function sanitizeControls(rawCtrl) {
    const out = JSON.parse(JSON.stringify(DEFAULT_CONTROLS));
    if (!rawCtrl || typeof rawCtrl !== 'object') return out;
    if (rawCtrl.mode === 'floating' || rawCtrl.mode === 'fixed') out.mode = rawCtrl.mode;
    if (rawCtrl.scale === 0.85 || rawCtrl.scale === 1.0 || rawCtrl.scale === 1.15) out.scale = rawCtrl.scale;
    if (rawCtrl.pos && typeof rawCtrl.pos === 'object') {
      for (const k of ['joy', 'flex', 'hold', 'dash']) {
        const pt = rawCtrl.pos[k];
        if (pt && typeof pt.x === 'number' && typeof pt.y === 'number' && isFinite(pt.x) && isFinite(pt.y)) {
          out.pos[k] = {
            x: Math.max(0.05, Math.min(0.95, pt.x)),
            y: Math.max(0.16, Math.min(0.96, pt.y))
          };
        }
      }
    }
    return out;
  }

  function loadSave() {
    let raw = null;
    try {
      if (hasNative() && window.AndroidBridge.loadState) raw = window.AndroidBridge.loadState();
      if (!raw) raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return JSON.parse(JSON.stringify(DEFAULT_SAVE));
        }
        const prefs = { ...DEFAULT_SAVE.prefs, ...(parsed.prefs && typeof parsed.prefs === 'object' ? parsed.prefs : {}) };
        // Migrate old v1.1 TTS style values cleanly to Studio Neural default!
        if (prefs.voiceStyle !== 'studio' && prefs.voiceStyle !== 'tts') prefs.voiceStyle = 'studio';
        const unlockedSet = new Set([
          ...DEFAULT_SAVE.unlockedAvatars,
          ...(Array.isArray(parsed.unlockedAvatars) ? parsed.unlockedAvatars : [])
        ]);
        const validIds = new Set(DATA.AVATARS.map((a) => a.id));
        const unlockedAvatars = [...unlockedSet].filter((id) => validIds.has(id));
        const maxLvNum = Number(parsed.maxLevelUnlocked);
        const maxLv = Number.isFinite(maxLvNum) ? Math.max(1, Math.min(DATA.LEVELS.length, Math.floor(maxLvNum))) : 1;
        for (const av of DATA.AVATARS) {
          if (av.unlockType === 'free' || (av.level && maxLv >= av.level)) {
            if (!unlockedAvatars.includes(av.id)) unlockedAvatars.push(av.id);
          }
        }
        const avatar = (parsed.avatar && unlockedAvatars.includes(parsed.avatar)) ? parsed.avatar : 'leo';
        const cash = Number.isFinite(Number(parsed.cash)) ? Math.max(0, Math.floor(Number(parsed.cash))) : 0;
        const happy = Number.isFinite(Number(parsed.happy)) ? Math.max(0, Math.floor(Number(parsed.happy))) : 10;
        const endlessBestWave = Number.isFinite(Number(parsed.endlessBestWave)) ? Math.max(0, Math.floor(Number(parsed.endlessBestWave))) : 0;
        const endlessBestCash = Number.isFinite(Number(parsed.endlessBestCash)) ? Math.max(0, Math.floor(Number(parsed.endlessBestCash))) : 0;
        const endlessRuns = Number.isFinite(Number(parsed.endlessRuns)) ? Math.max(0, Math.floor(Number(parsed.endlessRuns))) : 0;
        const levelStars = parsed.levelStars && typeof parsed.levelStars === 'object' && !Array.isArray(parsed.levelStars)
          ? parsed.levelStars : {};
        return {
          ...DEFAULT_SAVE,
          ...parsed,
          cash,
          happy,
          endlessBestWave,
          endlessBestCash,
          endlessRuns,
          maxLevelUnlocked: maxLv,
          clearedLevels: Array.isArray(parsed.clearedLevels) ? parsed.clearedLevels : [],
          seenChapters: Array.isArray(parsed.seenChapters) ? parsed.seenChapters : [],
          trophies: Array.isArray(parsed.trophies) ? parsed.trophies : [],
          winBag: Array.isArray(parsed.winBag) ? parsed.winBag : [],
          lossBag: Array.isArray(parsed.lossBag) ? parsed.lossBag : [],
          levelStars,
          avatar,
          unlockedAvatars,
          upgrades: { ...DEFAULT_SAVE.upgrades, ...(parsed.upgrades && typeof parsed.upgrades === 'object' && !Array.isArray(parsed.upgrades) ? parsed.upgrades : {}) },
          controls: sanitizeControls(parsed.controls),
          prefs
        };
      }
    } catch (_) {}
    return JSON.parse(JSON.stringify(DEFAULT_SAVE));
  }

  function persistSave() {
    const str = JSON.stringify(state);
    let saved = false;
    try { localStorage.setItem(SAVE_KEY, str); saved = true; } catch (_) {}
    try {
      if (hasNative() && window.AndroidBridge.saveState) {
        window.AndroidBridge.saveState(str);
        saved = true;
      }
    } catch (_) {}
    return saved;
  }

  const state = loadSave();
  const finale = DATA.STORY_CHAPTERS[DATA.STORY_CHAPTERS.length - 1];
  const storyGoal = finale.unlockLevel - 1;
  const crownGoal = 56;
  const chapters = DATA.STORY_CHAPTERS.slice(0,-1).concat(DATA.BONUS_CHAPTERS);
  // The v6 credits and the new chapter at 33 share id 9. Allow the new story to play.
  if (state.maxLevelUnlocked === 32 && state.clearedLevels.includes(32)) {
    state.maxLevelUnlocked = 33;
    state.seenChapters = state.seenChapters.filter(id => id !== 9);
    persistSave();
  }
  // A v9 save can reach the story's last floor without beating it. Only
  // completed saves advance to the first bonus level during migration.
  if (state.maxLevelUnlocked === storyGoal && state.clearedLevels.includes(storyGoal)) {
    state.maxLevelUnlocked = DATA.BONUS_CHAPTERS[0].unlockLevel;
    persistSave();
  }
  ART.polarCrown = state.clearedLevels.includes(crownGoal);
  const channels = ['music', 'sfx', 'voice'];
  const unit = n => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 1;
  state.vfx = unit(state.vfx);
  for (const k of channels) state.prefs[k + 'Volume'] = unit(state.prefs[k + 'Volume']);
  let muted = false;
  function applyAudio() {
    AUDIO.setPrefs(muted ? { ...state.prefs, sfx: false, music: false, voice: false } : state.prefs);
  }
  applyAudio();
  HH_ACCESS.apply(state.prefs);

  const $ = (id) => document.getElementById(id);
  const gameCanvas = $('game-canvas');
  const gCtx = gameCanvas.getContext('2d', { alpha: false });
  const lifeCanvas = $('life-canvas');
  const lCtx = lifeCanvas.getContext('2d');
  const resCanvas = $('result-canvas');
  const rCtx = resCanvas.getContext('2d');

  const screens = {
    title: $('screen-title'),
    daily: $('screen-daily'),
    boss: $('screen-boss'),
    records: $('screen-records'),
    continue: $('screen-continue'),
    avatars: $('screen-avatars'),
    levels: $('screen-levels'),
    chapters: $('screen-chapters'),
    story: $('screen-story'),
    life: $('screen-life'),
    result: $('screen-result'),
    pause: $('screen-pause')
  };

  let mode = 'title';
  let currentLevel = 1;
  let isEndlessRun = false;
  let run = null;
  let dailyPreview = null;
  const utcDate = () => new Date().toISOString().slice(0, 10);
  function bestWave() {
    if (!run || !run.daily) return state.endlessBestWave || 0;
    return state.dailyBest && state.dailyBest.seed === run.seed ? state.dailyBest.wave : 0;
  }
  function recordWave(wave, cash = 0) {
    if (run && run.daily) {
      const prev = state.dailyBest && state.dailyBest.seed === run.seed ? state.dailyBest : {};
      state.dailyBest = { seed: run.seed, wave: Math.max(prev.wave || 0, wave), cash: Math.max(prev.cash || 0, cash) };
    } else {
      state.endlessBestWave = Math.max(bestWave(), wave);
      state.endlessBestCash = Math.max(state.endlessBestCash || 0, cash);
    }
  }
  let endlessStartBestWave = 0;
  let endlessRunNewTrophies = [];
  let session = null;
  let lastResult = null;
  let animTime = 0;
  let lastFrameTs = 0;
  let canvasW = 0, canvasH = 0;
  let activeStory = null; // { chapter, sceneIdx, onDone }
  let practice = false;
  let mapChapter = 1;
  const portraits = ['leo','maya','chai','raja','nova','rex','mom','boss','dragon'];
  function portrait(el, speaker) {
    const index = portraits.indexOf(speaker);
    el.classList.toggle('hidden', index < 0);
    if (index < 0) return;
    el.style.backgroundPosition = (index % 3) * 50 + '% ' + Math.floor(index / 3) * 50 + '%';
  }
  let layoutReturnMode = 'title'; // 'title' | 'pause'
  let layoutStartSnapshot = '';
  let activeDrag = null; // { key, el, pointerId, offsetX, offsetY }
  let controlsInitialized = false;

  const keys = {};
  const touchJoy = { active: false, pointerId: null, originX: 0, originY: 0, x: 0, y: 0 };
  let touchHold = false;

  AUDIO.setSubtitleListener((text, tag) => {
    const el = $('subtitle-banner');
    if (!text) { el.classList.add('hidden'); return; }
    $('subtitle-tag').textContent = tag || 'VOICE';
    $('subtitle-text').textContent = text;
    el.classList.remove('hidden');
  });

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasW = window.innerWidth;
    canvasH = window.innerHeight;
    gameCanvas.width = Math.floor(canvasW * dpr);
    gameCanvas.height = Math.floor(canvasH * dpr);
    gameCanvas.style.width = `${canvasW}px`;
    gameCanvas.style.height = `${canvasH}px`;
    gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (controlsInitialized) applyControlsLayout();
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function currentTier() {
    const idx = Math.max(0, Math.min(9, Math.floor(((state.maxLevelUnlocked || 1) - 1) / 3)));
    return DATA.STATUS_TIERS[idx];
  }

  function currentAvatarDef() {
    return DATA.AVATARS.find((a) => a.id === state.avatar) || DATA.AVATARS[0];
  }

  function calcPower() {
    const u = state.upgrades || {};
    return currentTier().power
      + (u.drip || 0) * 10
      + (u.home || 0) * 5
      + (u.tech || 0) * 6
      + (u.health || 0) * 5
      + (u.crew || 0) * 5
      + (u.brand || 0) * 5
      + (u.luck || 0) * 4
      + (u.shoes || 0) * 4
      + (u.aura || 0) * 9;
  }

  function totalStarsCount() {
    return Object.values(state.levelStars || {}).reduce((a, b) => a + b, 0);
  }

  function totalUpgradesBought() {
    return Object.values(state.upgrades || {}).reduce((a, b) => a + (b || 0), 0);
  }

  function canAffordAnyUpgrade() {
    return DATA.LIFE_UPGRADES.some((u) => {
      const lv = state.upgrades[u.id] || 0;
      return lv < u.costs.length - 1 && state.cash >= u.costs[lv + 1];
    });
  }

  function isAvatarUnlocked(av) {
    if (av.unlockType === 'free') return true;
    if (Array.isArray(state.unlockedAvatars) && state.unlockedAvatars.includes(av.id)) return true;
    if (av.level && state.maxLevelUnlocked >= av.level) return true;
    return false;
  }

  function syncLevelUnlockedAvatars(allowAnnounce = true, silent = false) {
    if (!Array.isArray(state.unlockedAvatars)) state.unlockedAvatars = ['leo', 'maya', 'chai'];
    const newlyUnlocked = [];
    for (const av of DATA.AVATARS) {
      if (isAvatarUnlocked(av) && !state.unlockedAvatars.includes(av.id)) {
        state.unlockedAvatars.push(av.id);
        newlyUnlocked.push(av);
      }
    }
    if (allowAnnounce && state.unlockedAvatars.length >= 4) unlockTrophy('avatar_fan', { silent });
    return newlyUnlocked;
  }

  function unlockTrophy(id, opts = {}) {
    if (!Array.isArray(state.trophies)) state.trophies = [];
    if (state.trophies.includes(id)) return false;
    state.trophies.push(id);
    const t = (DATA.TROPHIES || []).find((x) => x.id === id);
    if (t) {
      state.happy += 8;
      AUDIO.sfxStar();
      if (!opts.silent) {
        AUDIO.speak(`Trophy unlocked: ${t.name}!`, { minGap: 900, tag: 'TROPHY', voiceKey: 'trophy' });
      }
      return t;
    }
    return null;
  }

  function showOnly(name) {
    Object.entries(screens).forEach(([k, el]) => el.classList.toggle('hidden', k !== name));
    const inGame = name === null;
    const isLayout = name === 'layout';
    $('hud').classList.toggle('hidden', !inGame);
    $('touch-controls').classList.toggle('hidden', !inGame && !isLayout);
    $('touch-controls').classList.toggle('editing-controls', isLayout);
    $('layout-bar').classList.toggle('hidden', !isLayout);
    $('subtitle-banner').classList.toggle('modal-toast', !inGame);
    if (inGame || isLayout) applyControlsLayout();
    if (name !== 'result') {
      $('joke-replay').onclick = null;
      $('joke-panel').classList.add('hidden');
    }
  }

  // One mixer serves the title and pause screens. Quick mute is session-only.
  for (const [key, label] of [['music','Music'], ['sfx','Effects'], ['voice','Voice'], ['vfx','VFX']]) {
    const visual = key === 'vfx';
    const row = document.createElement('div');
    row.className = 'mix-row';
    row.innerHTML = (visual ? '<label for="mix-vfx">VFX</label>' :
      `<button id="tog-${key}" type="button" aria-label="Toggle ${label}">${label}</button>`) +
      `<input type="range" min="0" max="100" step="1" aria-label="${label} level" id="mix-${key}"><output id="pct-${key}" for="mix-${key}"></output>`;
    $('mixer').appendChild(row);
    const slider = $('mix-' + key);
    slider.addEventListener('input', () => {
      const amount = Number(slider.value) / 100;
      if (visual) state.vfx = amount;
      else {
        state.prefs[key + 'Volume'] = amount;
        if (amount) state.prefs[key] = true;
        muted = false;
        applyAudio();
        AUDIO.unlock();
      }
      refreshPrefsButtons();
    });
    slider.addEventListener('change', persistSave);
    if (!visual) $('tog-' + key).addEventListener('click', () => {
      state.prefs[key] = !state.prefs[key];
      if (state.prefs[key] && !state.prefs[key + 'Volume']) state.prefs[key + 'Volume'] = 1;
      muted = false;
      applyAudio();
      AUDIO.unlock();
      refreshPrefsButtons();
      persistSave();
      AUDIO.sfxClick();
    });
  }
  $('peek').addEventListener('change', () => { state.peek = $('peek').checked; persistSave(); });

  for (const key of ['reduceMotion','highContrast','haptics']) {
    $(key).onchange = () => {
      state.prefs[key] = $(key).checked;
      HH_ACCESS.apply(state.prefs);
      applyAudio();
      persistSave();
    };
  }
  function refreshPrefsButtons() {
    refreshSampler();
    $('reduceMotion').checked = HH_ACCESS.reduceMotion;
    $('highContrast').checked = HH_ACCESS.highContrast;
    $('haptics').checked = state.prefs.haptics !== false;
    for (const key of [...channels, 'vfx']) {
      const volume = Math.round(100 * (key === 'vfx' ? state.vfx : state.prefs[key + 'Volume']));
      const on = key === 'vfx' || (!muted && state.prefs[key]);
      if (key !== 'vfx') $('tog-' + key).setAttribute('aria-pressed', String(on));
      $('mix-' + key).value = volume;
      $('pct-' + key).textContent = on ? volume + '%' : 'Off';
    }
    $('peek').checked = !!state.peek;
    $('captions').checked = state.prefs.subtitles;
    $('voice-frequency').value = state.prefs.voiceFrequency;
    $('btn-voice-style').textContent = state.prefs.voiceStyle === 'tts' ? 'STUDIO + TTS' : 'STUDIO ONLY';
    const anyOn = !muted && channels.some(k => state.prefs[k] && state.prefs[k + 'Volume']);
    $('ico-sound-on').classList.toggle('hidden', !anyOn);
    $('ico-sound-off').classList.toggle('hidden', anyOn);
  }

  for (const [id, key] of [['captions','subtitles'], ['voice-frequency','voiceFrequency']]) {
    $(id).addEventListener('change', () => {
      state.prefs[key] = id === 'captions' ? $(id).checked : $(id).value;
      applyAudio();
      persistSave();
    });
  }
  const previewCast = [
    ...DATA.AVATARS,
    ...chapters.slice(0,3).flatMap(ch => ch.scenes).filter(sc => ['narrator','mom','brokely','boss'].includes(sc.speaker))
  ];
  const previewChoice = $('voice-cast');
  previewChoice.replaceChildren(...previewCast.map(sc => new Option(sc.name, sc.voiceKey)));
  function previewVoice() {
    const sc = previewCast.find(line => line.voiceKey === previewChoice.value);
    AUDIO.unlock();
    AUDIO.speak(sc.text || sc.name, { force: true, tag: sc.name.toUpperCase(), voiceKey: sc.voiceKey });
  }
  function cycleVoiceStyle() {
    AUDIO.unlock();
    state.prefs.voiceStyle = state.prefs.voiceStyle === 'studio' ? 'tts' : 'studio';
    applyAudio();
    persistSave();
    refreshPrefsButtons();
    AUDIO.sfxClick();
    const vi = $('voice-info');
    if (vi) vi.textContent = AUDIO.getVoiceLabel();
    if (state.prefs.voiceStyle === 'tts') {
      const line = chapters[8].scenes[0];
      AUDIO.speak(line.text, { force: true, tag: 'DEVICE VOICE', voiceKey: line.voiceKey, speaker: line.speaker });
    } else {
      previewVoice();
    }
  }

  const comedy = window.HH_COMEDY;
  const demoHistory = { prefs:state.prefs };
  const sampler = $('joke-pick');
  sampler.replaceChildren(...comedy.all.map((q,i) => new Option(
    (i+1) + ' · ' + q.tag + ' · ' + q.text.slice(0,36), i)));
  const speechOn = () => !muted && !!state.prefs.voice && state.prefs.voiceVolume > 0;
  function listen(q) {
    if (!q || !speechOn()) return;
    AUDIO.unlock();
    AUDIO.speak([q.text,q.extra].filter(Boolean).join(' '), {
      voiceKey:q.voiceKey, speaker:q.speaker, tag:q.tag, subtitle:false, force:true
    });
  }
  function refreshSampler() {
    const q = comedy.all[Number(sampler.value)];
    $('joke-text').textContent = [q.text,q.extra].filter(Boolean).join(' ');
    $('test-joke').disabled = !speechOn();
    $('test-joke').textContent = !speechOn() ? 'Voice muted' :
      '▶ Listen to ' + q.tag;
  }
  sampler.onchange = refreshSampler;
  $('test-joke').onclick = () => listen(comedy.all[Number(sampler.value)]);
  function skipJoke(delta) {
    sampler.selectedIndex = (sampler.selectedIndex + delta + comedy.all.length) % comedy.all.length;
    refreshSampler();
    listen(comedy.all[sampler.selectedIndex]);
  }
  $('joke-prev').onclick = () => skipJoke(-1);
  $('joke-next').onclick = () => skipJoke(1);

  function resultComment(res, won, record = false) {
    const boss = !res.isEndless && DATA.LEVELS[res.levelId-1]?.isBoss ? res.levelId : 0;
    const original = () => won
      ? pickFromBag(DATA.WIN_TITLES, 'winBag', 'winCount', 'win')
      : pickFromBag(DATA.LOSS_TITLES, 'lossBag', 'lossCount', 'loss');
    const q = comedy.next(practice ? demoHistory : state, {
      won, boss, record, endless:!!res.isEndless, original:practice ? null : original
    });
    const panel = $('joke-panel');
    panel.classList.toggle('hidden', !q);
    if (!q) return {text:won ? 'Vault secured!' : 'Try again'};
    const replay = $('joke-replay');
    $('joke-tag').textContent = q.tag;
    $('joke-extra').textContent = (practice ? q.text : '') + (q.extra ? ' ' + q.extra : '');
    replay.classList.toggle('hidden', !speechOn());
    replay.textContent = '▶ Replay';
    replay.onclick = () => listen(q);
    if (q.auto) listen(q);
    return q;
  }

  function paintBoss(level) {
    const canvas = $('boss-portrait'), ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ART.drawBossPreview(ctx,level.bossStyle,112,112,209,animTime,!HH_ACCESS.reduceMotion && animTime % 5 > 3.65);
  }
  function bossRoster(list) {
    const row = $('boss-roster');
    const choices = trials.bosses.map(level => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label',level.bossLabel);
      b.title = level.bossLabel;
      const c = document.createElement('canvas');
      c.width = c.height = 110;
      ART.drawBossPreview(c.getContext('2d'), level.bossStyle,55,55,106,0);
      const badge = document.createElement('span');
      badge.textContent = 'L' + level.id;
      b.append(c,badge);
      b.onclick = () => { list.value = String(level.id); list.onchange(); };
      return b;
    });
    row.replaceChildren(...choices);
    list.onchange = () => {
      const level = DATA.LEVELS[Number(list.value)-1];
      const move = window.HH_SIGNATURES.guide(level.bossStyle);
      $('boss-attack').textContent = move.name;
      $('boss-tip').textContent = move.counter + ' ' + move.phase2;
      const hear = $('boss-listen');
      hear.disabled = !speechOn();
      hear.textContent = speechOn() ? '▶ Voice' : 'Muted';
      hear.onclick = () => listen(comedy.battle(level));
      $('boss-portrait').setAttribute('aria-label',level.bossLabel);
      choices.forEach((b,i)=>b.setAttribute('aria-pressed', String(trials.bosses[i] === level)));
      paintBoss(level);
    };
    list.onchange();
  }

  function pickFromBag(list, bagKey, countKey, prefix) {
    if (state[countKey] === 0) return { text: list[0], voiceKey: `${prefix}_0` };
    const byText = (window.HH_VOICE_MANIFEST && window.HH_VOICE_MANIFEST.byText) || {};
    const validPool = [];
    for (let i = 0; i < list.length; i++) {
      if (byText[list[i]]) validPool.push(i);
    }
    if (!Array.isArray(state[bagKey]) || state[bagKey].length === 0 || !state[bagKey].some((idx) => byText[list[idx]])) {
      const pool = validPool.length > 0 ? validPool.slice() : list.map((_, i) => i);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      state[bagKey] = pool;
    }
    let idx = state[bagKey].pop();
    while (validPool.length > 0 && !byText[list[idx]] && state[bagKey].length > 0) {
      idx = state[bagKey].pop();
    }
    const safeIdx = (typeof idx === 'number' && idx >= 0 && idx < list.length) ? idx : 0;
    return { text: list[safeIdx], voiceKey: undefined };
  }

  function refreshTitleUI() {
    const tier = currentTier();
    const av = currentAvatarDef();
    const playLvl = Math.min(state.maxLevelUnlocked, DATA.LEVELS.length);
    portrait($('title-avatar'), av.id);
    $('title-rank').textContent = `${av.name} · ${ART.polarCrown ? 'Polar Crown' : tier.title}`;
    $('title-power').textContent = calcPower();
    $('title-cash').textContent = state.cash.toLocaleString();
    $('title-stars').textContent = `${totalStarsCount()}/${DATA.LEVELS.length * 3}`;
    $('title-happy').textContent = state.happy;
    $('btn-play-lvl').textContent = playLvl;
    $('daily-date').textContent = utcDate().slice(5).replace('-', '/') + ' UTC';
    const endBestEl = $('btn-endless-best');
    if (endBestEl) {
      endBestEl.textContent = (state.endlessBestWave || 0) > 0 ? `BEST W${state.endlessBestWave}` : 'NEW!';
    }
    const saved = readRun(false), today = readRun(true);
    if (saved) endBestEl.textContent = 'RESUME W' + saved.record.engine.wave;
    if (today) $('daily-date').textContent = 'RESUME W' + today.record.engine.wave;
    if (state.bossBest?.all?.time) $('rush-tag').textContent = trials.finishTime(state.bossBest.all.time);
    $('life-dot').classList.toggle('hidden', !canAffordAnyUpgrade());
    refreshPrefsButtons();
  }

  // ---- Screen Openers ----
  function openTitle() {
    mode = 'title';
    race = null;
    training = false;
    session = null;
    practice = false;
    run = dailyPreview = null;
    activeStory = null;
    AUDIO.stopSpeech();
    AUDIO.setMood('menu');
    AUDIO.setTension(0);
    AUDIO.setPaused(false);
    refreshTitleUI();
    showOnly('title');
  }

  function openAvatars() {
    AUDIO.unlock();
    AUDIO.sfxClick();
    mode = 'avatars';
    syncLevelUnlockedAvatars(true);
    renderAvatars();
    showOnly('avatars');
  }

  function renderAvatars() {
    $('av-cash').textContent = state.cash.toLocaleString();
    const grid = $('avatar-grid');
    grid.innerHTML = '';

    for (const av of DATA.AVATARS) {
      const unlocked = isAvatarUnlocked(av);
      const selected = state.avatar === av.id;
      const canBuy = !unlocked && av.cost && state.cash >= av.cost;

      const card = document.createElement('div');
      card.className = `av-card${selected ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
      card.innerHTML = `
        <div class="av-top">
          <span class="av-name">${av.name}</span>
          <span class="av-tag">${av.tag}</span>
        </div>
        <div class="av-canvas-wrap">
          <span class="cast" role="img" aria-label="${av.name} preview"></span>
        </div>
        <div class="av-perk">${av.perk}</div>
        <div class="av-desc">${av.desc}</div>
        <button class="av-btn${selected ? ' eq' : canBuy ? ' unlock' : ''}" type="button" ${(!unlocked && !canBuy) ? 'disabled' : ''}>
          ${selected ? 'EQUIPPED ✓' : unlocked ? 'SELECT' : `BUY $${av.cost.toLocaleString()} (OR L${av.level})`}
        </button>
      `;

      portrait(card.querySelector('.cast'), av.id);

      const btn = card.querySelector('.av-btn');
      btn.addEventListener('click', () => {
        if (selected) {
          AUDIO.speak(`${av.name} — ${av.desc}`, { force: true, tag: av.tag, voiceKey: av.voiceKey });
          return;
        }
        if (unlocked) {
          state.avatar = av.id;
          persistSave();
          AUDIO.sfxClick();
          AUDIO.vibrate(18);
          AUDIO.speak(`${av.name} — ${av.desc}`, { force: true, tag: av.tag, voiceKey: av.voiceKey });
          renderAvatars();
          refreshTitleUI();
        } else if (canBuy) {
          state.cash -= av.cost;
          if (!state.unlockedAvatars.includes(av.id)) state.unlockedAvatars.push(av.id);
          state.avatar = av.id;
          if (state.unlockedAvatars.length >= 4) unlockTrophy('avatar_fan');
          persistSave();
          AUDIO.sfxUpgrade();
          AUDIO.vibrate([25, 20, 40]);
          AUDIO.speak(`${av.name} — ${av.desc}`, { force: true, tag: `${av.name.toUpperCase()} UNLOCKED`, voiceKey: av.voiceKey });
          renderAvatars();
          refreshTitleUI();
        }
      });

      grid.appendChild(card);
    }
  }

  function openLevels() {
    AUDIO.stopSpeech();
    AUDIO.unlock();
    AUDIO.sfxClick();
    mode = 'levels';
    $('levels-stars').textContent = `${totalStarsCount()}/${DATA.LEVELS.length * 3}`;
    $('map-jump').replaceChildren(...chapters.map(ch => new Option(ch.title, ch.id)));
    showChapter(DATA.LEVELS[state.maxLevelUnlocked - 1].chapter);
    showOnly('levels');
    $('levels-grid').closest('.panel').scrollTop = 0;
  }
  function showChapter(id) {
    mapChapter = id;
    const ch = chapters.find(c => c.id === id);
    $('map-jump').value = String(id);
    $('map-prev').disabled = id === 1;
    $('map-next').disabled = id === chapters.length;
    $('map-practice').textContent = id < 9 ? 'TRY THE NEW WORLDS' : 'PRACTICE LEVEL ' + ch.unlockLevel;
    $('practice-note').textContent = id < 9 ? 'Jump to the night market and preview the new worlds.' :
      ch.bonus && state.maxLevelUnlocked < ch.unlockLevel
        ? 'Clear Level ' + (ch.unlockLevel - 1) + ' to unlock. Practice gives no rewards.'
        : 'Practice uses max upgrades. No rewards or progress changes.';
    const grid = $('levels-grid');
    grid.innerHTML = `<div class="map-banner"><img alt=""><span>${ch.tag}</span></div>`;
    grid.querySelector('.map-banner img').src = ch.bonus ? ART.bonusBanner(id) : 'art/scene' + id + '.webp';
    const chapterLevels = DATA.LEVELS.filter(l => l.chapter === id);
    const guardian = chapterLevels.find(l => l.isBoss);
    if (guardian) {
      const c = document.createElement('canvas');
      c.className = 'map-boss';
      c.width = c.height = 204;
      c.setAttribute('aria-label',guardian.bossLabel);
      ART.drawBossPreview(c.getContext('2d'),guardian.bossStyle,102,102,200,0,false,guardian.rematch);
      grid.querySelector('.map-banner').append(c);
    }
    for (const lvl of chapterLevels) {
      const unlocked = lvl.id <= state.maxLevelUnlocked;
      const cleared = state.clearedLevels.includes(lvl.id);
      const stars = (state.levelStars && state.levelStars[lvl.id]) || 0;
      const starHtml = [1, 2, 3].map((i) => `<span class="${i <= stars ? 'on' : 'off'}">★</span>`).join('');
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `lvl-card${unlocked ? '' : ' locked'}${cleared ? ' cleared' : ''}${lvl.isBoss ? ' boss' : ''}`;
      card.innerHTML = `
        <div class="lvl-top">
          <span>LVL ${lvl.id} ${lvl.isBoss ? '• BOSS' : ''}</span>
          <span>${cleared ? `<span class="lvl-stars">${starHtml}</span>` : unlocked ? '▶' : '🔒'}</span>
        </div>
        <div class="lvl-title">${lvl.name}</div>
        <div class="lvl-sub">${lvl.subtitle}</div>
        <div class="lvl-reward">+$${lvl.reward.toLocaleString()} base</div>
      `;
      card.disabled = !unlocked;
      if (unlocked) card.addEventListener('click', () => maybePlayStoryAndStart(lvl.id));
      grid.appendChild(card);
    }
  }
  $('map-prev').onclick = () => showChapter(mapChapter - 1);
  $('map-next').onclick = () => showChapter(mapChapter + 1);
  $('map-jump').onchange = e => showChapter(Number(e.target.value));
  $('map-practice').onclick = () => {
    if (mapChapter < 9) showChapter(9);
    else startLevel(chapters.find(c => c.id === mapChapter).unlockLevel, true);
  };

  function openChapters() {
    AUDIO.unlock();
    AUDIO.sfxClick();
    mode = 'chapters';
    const list = $('chapter-list');
    list.innerHTML = '';
    for (const ch of DATA.STORY_CHAPTERS) {
      const unlocked = ch === finale
        ? state.clearedLevels.includes(storyGoal)
        : state.maxLevelUnlocked >= ch.unlockLevel;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = !unlocked;
      btn.className = `ch-card${unlocked ? '' : ' locked'}`;
      btn.innerHTML = `
        <img loading="lazy" alt="" src="art/scene${ch.id}.webp">
        <div>
          <div class="ch-title">${ch.title}</div>
          <div class="ch-sub">${unlocked ? `${ch.scenes.length} scenes • Tap to watch` : (ch === finale ? `Beat Level ${storyGoal} to unlock` : `Unlock at Level ${ch.unlockLevel}`)}</div>
        </div>
        <strong>${unlocked ? '▶' : '🔒'}</strong>
      `;
      if (unlocked) btn.addEventListener('click', () => playStoryChapter(ch, openChapters));
      list.appendChild(btn);
    }
    showOnly('chapters');
  }

  function playStoryChapter(chapter, onDone) {
    mode = 'story';
    AUDIO.unlock();
    AUDIO.setMood('menu');
    activeStory = { chapter, sceneIdx: 0, onDone };
    if (!state.seenChapters.includes(chapter.id)) {
      state.seenChapters.push(chapter.id);
      if (chapter.id >= 3) unlockTrophy('story_buff');
      persistSave();
    }
    renderStoryScene();
    showOnly('story');
  }

  function renderStoryScene() {
    if (!activeStory) return;
    const { chapter, sceneIdx } = activeStory;
    const sc = chapter.scenes[sceneIdx];
    $('story-image').src = 'art/scene' + chapter.id + '.webp';
    $('story-image').alt = chapter.tag;
    portrait($('story-face'), sc.speaker);
    $('story-ch-tag').textContent = chapter.tag;
    $('story-ch-title').textContent = chapter.title;
    $('story-speaker').textContent = sc.name.toUpperCase();
    $('story-text').textContent = sc.text;
    $('story-dots').innerHTML = chapter.scenes.map((_, i) => `<span class="s-dot${i === sceneIdx ? ' on' : ''}"></span>`).join('');
    $('btn-story-next').textContent = sceneIdx < chapter.scenes.length - 1 ? 'NEXT ▶' : 'LET\'S GO! ▶';
    if (chapter === finale && sceneIdx === chapter.scenes.length - 1) $('btn-story-next').textContent = 'FINISH';
    const hasClip = AUDIO.hasClip(sc.text, sc.voiceKey);
    const replay = $('story-replay');
    const silent = muted || !state.prefs.voice || !state.prefs.voiceVolume;
    replay.classList.toggle('hidden', silent);
    replay.textContent = hasClip ? '↻ Replay line' :
      state.prefs.voiceStyle === 'tts' ? '↻ Replay with device voice' : 'Enable device narration for unrecorded lines';
    const read = () => AUDIO.speak(sc.text, { force: true, subtitle: false, voiceKey: sc.voiceKey, speaker: sc.speaker });
    replay.onclick = () => {
      if (!hasClip && state.prefs.voiceStyle !== 'tts') {
        state.prefs.voiceStyle = 'tts';
        applyAudio();
        persistSave();
        replay.textContent = '↻ Replay with device voice';
      }
      read();
    };
    read();
  }

  function advanceStory() {
    if (!activeStory) return;
    AUDIO.sfxClick();
    activeStory.sceneIdx++;
    if (activeStory.sceneIdx >= activeStory.chapter.scenes.length) {
      const done = activeStory.onDone;
      activeStory = null;
      AUDIO.stopSpeech();
      if (done) done();
      else openTitle();
    } else {
      renderStoryScene();
    }
  }

  function maybePlayStoryAndStart(levelId) {
    const ch = chapters.find(c => !c.bonus && c.unlockLevel === levelId);
    if (ch && !state.seenChapters.includes(ch.id)) {
      playStoryChapter(ch, () => startLevel(levelId));
    } else {
      startLevel(levelId);
    }
  }

  function openLifeHub() {
    AUDIO.stopSpeech();
    AUDIO.unlock();
    AUDIO.sfxClick();
    mode = 'life';
    AUDIO.setMood('menu');
    renderLifeHub();
    showOnly('life');
  }

  function renderLifeHub() {
    const tier = currentTier();
    const avCash = state.avatar === 'leo' ? 1.05 : 1;
    const starBonus = Math.floor(totalStarsCount() / 3) * 0.05;
    const mult = ((1 + (state.upgrades.social || 0) * 0.32 + (state.happy || 0) * 0.004 + starBonus) * avCash).toFixed(2);
    $('life-cash').textContent = state.cash.toLocaleString();
    $('life-rank').textContent = `${tier.badge} ${tier.title} (PWR ${calcPower()})`;
    $('life-mult').textContent = `Cash ×${mult}`;
    $('life-happy').textContent = `Life ${state.happy}`;

    const uList = $('upgrade-list');
    uList.innerHTML = '';
    for (const u of DATA.LIFE_UPGRADES) {
      const lv = state.upgrades[u.id] || 0;
      const maxed = lv >= u.costs.length - 1;
      const nextCost = maxed ? 0 : u.costs[lv + 1];
      const canBuy = !maxed && state.cash >= nextCost;
      const pips = u.costs.map((_, i) => `<span class="up-pip${i <= lv ? ' on' : ''}"></span>`).join('');
      const el = document.createElement('div');
      el.className = 'up-card';
      el.innerHTML = `
        <div class="up-head"><span>${u.icon} ${u.name}</span><span>${lv}/${u.costs.length - 1}</span></div>
        <div class="up-tier">${u.tiers[lv]}</div>
        <div class="up-fx">${u.effect} • ${u.quip[lv]}</div>
        <div class="up-unlock">${maxed ? 'Fully unlocked' : RUNS.upgrade(u.id, lv + 1)}</div>
        <div class="up-pips">${pips}</div>
        <button class="up-btn" type="button" ${canBuy ? '' : 'disabled'}>
          ${maxed ? 'MAXED ★' : `UP $${nextCost.toLocaleString()}`}
        </button>
      `;
      el.querySelector('.up-btn').addEventListener('click', () => {
        if (!canBuy) return;
        state.cash -= nextCost;
        state.upgrades[u.id] = lv + 1;
        state.happy += 10;
        if (u.id === 'home') unlockTrophy('moved_out');
        if (totalUpgradesBought() >= 12) unlockTrophy('up_maniac');
        persistSave();
        AUDIO.sfxUpgrade();
        AUDIO.vibrate([25, 20, 40]);
        const nextLv = lv + 1;
        const isMax = nextLv >= u.costs.length - 1;
        AUDIO.speak(`${u.tiers[nextLv]} unlocked! ${u.quip[nextLv]}`, {
          force: true,
          tag: isMax ? 'MAXED!' : u.name.toUpperCase(),
          voiceKey: isMax ? 'up_max' : `up_${u.id}`
        });
        renderLifeHub();
        refreshTitleUI();
      });
      uList.appendChild(el);
    }

    const packed = DATA.LIFE_TREATS.find(t => state.stockroom && state.stockroom.packed === t.id);
    $('packed').textContent = packed ? 'Packed · ' + packed.name : 'Pack one for your next Endless run';
    const tList = $('treat-list');
    tList.innerHTML = '';
    for (const t of DATA.LIFE_TREATS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'treat-btn';
      btn.disabled = state.cash < t.cost;
      btn.innerHTML = `<span>${t.icon} ${t.name}</span><strong>${t.cost === 0 ? 'FREE' : `$${t.cost.toLocaleString()}`}</strong>`;
      btn.addEventListener('click', () => {
        if (state.cash < t.cost) return;
        state.cash -= t.cost;
        // The free pack stays available for builds. Claim its permanent
        // happiness bonus only once so repeated taps cannot mint cash power.
        if (t.cost || !state.grassBonus) state.happy += t.happy;
        if (!t.cost) state.grassBonus = true;
        RUNS.pack(state, t.id);
        persistSave();
        AUDIO.sfxCoin(4);
        AUDIO.vibrate(22);
        AUDIO.speak(t.quip, { force: true, tag: 'LIVE LIFE', voiceKey: `treat_${t.id}` });
        renderLifeHub();
        refreshTitleUI();
      });
      tList.appendChild(btn);
    }

    const trList = $('trophy-list');
    if (trList) {
      trList.innerHTML = '';
      for (const tr of DATA.TROPHIES || []) {
        const has = (state.trophies || []).includes(tr.id);
        const card = document.createElement('div');
        card.className = `trophy-card${has ? ' unlocked' : ''}`;
        card.innerHTML = `<span class="tr-ico">${has ? tr.icon : '🔒'}</span><div><div class="tr-name">${tr.name}</div><div class="tr-desc">${tr.desc}</div></div>`;
        trList.appendChild(card);
      }
    }
  }

  // Boss Rush has its own times and a fixed loaner kit. No campaign awards.
  const trials = window.HH_TRIALS;
  let race = null;
  let training = false;
  function openBoss() {
    mode = 'boss';
    race = null;
    training = practice = false;
    session = null;
    AUDIO.stopSpeech();
    AUDIO.setMood('menu');
    AUDIO.setTension(0);
    const node = $('circuits');
    node.replaceChildren();

    for (const track of trials.circuits) {
      const best = state.bossBest?.[track.id];
      const button = document.createElement('button');
      button.className = 'circuit';
      button.dataset.track = track.id;
      button.type = 'button';
      const image = track.bonusChapter ? ART.bonusBanner(track.bonusChapter) : 'art/scene' + track.scene + '.webp';
      button.style.backgroundImage = 'linear-gradient(90deg,#101e32f7 5%,#122237db 45%,#1222370f),url("' + image + '")';
      const title = document.createElement('strong');
      title.textContent = track.title;
      const stats = document.createElement('span');
      const n = track.bosses.length;
      stats.textContent = n + ' bosses  ·  ' + (best?.time > 0 ? 'Best ' + trials.finishTime(best.time) :
        best ? 'Best ' + best.cleared + '/' + n : 'No time yet');
      button.append(title,stats);
      button.onclick = () => startRace(track.id);
      node.append(button);
    }
    const list = $('boss-select');
    const old = list.value;
    list.replaceChildren(...trials.bosses.map(l => new Option('L' + l.id + ' · ' + l.bossLabel, l.id)));
    if (old) list.value = old;
    bossRoster(list);
    $('train-boss').onclick = () => {
      training = true;
      startLevel(Number(list.value), true);
    };
    showOnly('boss');
    node.closest('.panel').scrollTop = 0;
  }
  function startRace(id) {
    training = false;
    race = trials.start(id);
    startLevel(race.track.bosses[0].id, true);
  }
  function showRaceResult(res) {
    const score = trials.score(race, res, state);
    const count = race.cleared + '/' + race.track.bosses.length;
    const time = trials.finishTime(race.elapsed);
    $('result-badge').textContent = 'BOSS RUSH  ·  ' + count;
    $('result-title').textContent = score.next ? 'Vault secured!' :
      score.fastest ? 'New best time!' : score.complete ? 'Circuit clear!' : 'Run over';
    const stats = $('result-stats');
    stats.replaceChildren();
    const name = document.createElement('strong');
    name.textContent = race.track.title;
    stats.append(name);
    for (const [label,value] of [['Circuit time', time],['No-hit clears',race.clean]]) {
      const stat = document.createElement('span');
      const number = document.createElement('b');
      number.textContent = value;
      stat.append(number,label);
      stats.append(stat);
    }
    const btn = $('btn-result-primary');
    if (score.next) {
      btn.textContent = 'NEXT · ' + score.next.bossLabel;
      btn.onclick = () => startLevel(score.next.id, true);
    } else {
      trials.record(state, { ...res, total:0, elapsed:race.elapsed }, race.track.title + ' · ' + count,
        'Boss Rush · ' + race.clean + ' fights without taking a hit');
      persistSave();
      btn.textContent = '↻ TRY AGAIN';
      btn.onclick = () => startRace(race.track.id);
    }
  }
  function openRecords() {
    AUDIO.stopSpeech();
    mode = 'records';
    const history = trials.recent(state);
    const entries = $('run-log');
    entries.replaceChildren();
    const summary = $('record-summary');
    const daily = state.dailyBest?.seed === Number(utcDate().replace(/-/g,'')) ? state.dailyBest.wave : 0;
    const wins = trials.circuits.reduce((total,t) => total + (Number(state.bossBest?.[t.id]?.wins) || 0), 0);
    summary.replaceChildren();
    for (const [name,value] of [['Endless','W' + state.endlessBestWave],['Today', 'W' + daily],['Rush wins',wins]]) {
      const span = document.createElement('span');
      const num = document.createElement('strong');
      num.textContent = value;
      span.append(num,name);
      summary.append(span);
    }
    if (!history.length) entries.textContent = 'Finish a level or a run to start your record book.';
    for (const row of history) {
      const details = document.createElement('details');
      const header = document.createElement('summary');
      const text = document.createElement('p');
      const money = row.cash ? ' · +$' + row.cash.toLocaleString() : '';
      header.textContent = (row.won ? '★ ' : '') + row.name + ' · ' + trials.finishTime(row.elapsed) + money;
      text.textContent = row.detail;
      details.append(header,text);
      if (row.source && !row.won) {
        const tip = document.createElement('p');
        tip.textContent = row.source + ' · ' + row.tip;
        details.append(tip);
      }
      entries.append(details);
    }
    showOnly('records');
    entries.closest('.panel').scrollTop = 0;
  }
  function showRecap(res) {
    const node = $('damage-recap');
    const hit = !res.won && res.lastHit;
    node.classList.toggle('hidden', !hit);
    $('result-card').classList.toggle('has-recap', !!hit);
    $('result-card').scrollTop = 0;
    node.replaceChildren();
    if (!hit) return;
    const label = document.createElement('strong');
    label.textContent = hit.source + '  ·  −' + hit.damage + ' ♥' + (hit.debt ? ' including debt' : '');
    const tip = document.createElement('p');
    tip.textContent = hit.counter;
    node.append(label, tip);
    if (res.hits?.length > 1) {
      const details = document.createElement('details');
      const title = document.createElement('summary');
      title.textContent = 'Last ' + res.hits.length + ' hits';
      details.append(title);
      for (const h of res.hits) {
        const line = document.createElement('p');
        line.textContent = (h.wave ? 'W' + h.wave + '  ' : '') + trials.finishTime(h.time) + '  ' + h.source + (h.attacker && h.attacker !== h.source ? ' (' + h.attacker + ')' : '') + '  −' + h.damage + ' ♥' + (h.debt ? ' with debt' : '');
        details.append(line);
      }
      node.append(details);
    }
  }
  // One wave-start snapshot per mode. Never reuse a mismatched Daily or build.
  const slotKey = daily => daily ? 'dailySave' : 'endlessSave';
  function readRun(daily) {
    const record = state[slotKey(daily)];
    if (!record || !ENGINE.validCheckpoint(record.engine)) return null;
    const cp = record.engine;
    if (cp.daily !== daily || record.build?.daily !== daily || cp.runSeed !== record.build.seed) return null;
    const build = RUNS.restore(state, persistSave, record.build);
    if (!build || build.wave(cp.wave).seed !== cp.seed) return null;
    return { record, build };
  }
  let checkpointSaved = true;
  function saveWave() {
    const engine = session.checkpoint();
    if (!ENGINE.validCheckpoint(engine)) {
      checkpointSaved = false;
      return;
    }
    state[slotKey(run.daily)] = {
      engine, build:run.snapshot(), best:endlessStartBestWave, trophies:endlessRunNewTrophies.slice()
    };
    checkpointSaved = persistSave();
  }
  function chooseRun(daily) {
    const saved = readRun(daily);
    if (!saved) return daily ? openDaily() : startEndless(false);
    const {record,build} = saved;
    const cp = record.engine;
    mode = 'continue';
    $('resume-heading').textContent = daily ? 'Daily Run' : 'Endless';
    const av = DATA.AVATARS.find(a => a.id === cp.loadout.avatar);
    $('checkpoint-info').textContent = av.name + ' · ' + cp.hero.hp + ' ♥ · $' + cp.bank.cash.toLocaleString() + ' earned';
    $('checkpoint-build').textContent = build.summary();
    $('checkpoint-next').textContent = build.preview(cp.wave);
    $('continue-run').textContent = 'RESUME WAVE ' + cp.wave;
    $('continue-run').onclick = () => {
      const available = readRun(daily);
      if (!available) return chooseRun(daily);
      startEndless(daily, available);
    };
    const fresh = $('fresh-run');
    fresh.textContent = 'Start a new run';
    $('replace-note').textContent = 'Resume from the start of the wave.' + (daily ? ' Resets at midnight UTC.' : '');
    fresh.onclick = () => {
      $('replace-note').textContent = 'Starting fresh replaces your saved run. Resume to keep it.';
      fresh.textContent = 'Replace saved run';
      fresh.onclick = () => daily ? openDaily() : startEndless(false);
    };
    showOnly('continue');
  }

  function startLevel(id, preview = false) {
    practice = preview;
    if (!preview) { race = null; training = false; }
    AUDIO.unlock();
    AUDIO.sfxClick();
    const levelDef = DATA.LEVELS.find((l) => l.id === id) || DATA.LEVELS[0];
    run = null;
    isEndlessRun = false;
    endlessRunNewTrophies = [];
    currentLevel = levelDef.id;
    resetInputState();
    const loaner = practice ? { ...state, get vfx() { return state.vfx; }, maxLevelUnlocked: DATA.LEVELS.length,
      upgrades: Object.fromEntries(DATA.LIFE_UPGRADES.map(u => [u.id, u.costs.length - 1])) } : state;
    session = ENGINE.createSession(levelDef, loaner, { onEnd: handleLevelEnd });
    mode = 'playing';
    AUDIO.setPaused(false);
    $('hud-lvl-num').textContent = `L${levelDef.id}`;
    $('hud-lvl-name').textContent = race ? (race.cleared + 1) + '/' + race.track.bosses.length + ' · ' + levelDef.bossLabel : (practice ? 'Practice · ' : '') + levelDef.name;
    showOnly(null);
  }

  function openDaily() {
    $('daily-date').textContent = utcDate().slice(5).replace('-', '/') + ' UTC';
    dailyPreview = RUNS.start(state, persistSave, true);
    mode = 'daily';
    $('daily-seed').textContent = utcDate() + '  /  Resets at midnight UTC';
    $('daily-preview').textContent = dailyPreview.preview(1);
    const best = state.dailyBest;
    $('daily-record').textContent = best && best.seed === dailyPreview.seed ?
      `Best today · Wave ${best.wave} · ${best.cash.toLocaleString()}` : 'No run recorded today';
    showOnly('daily');
  }

  function startEndless(daily = false, saved = null) {
    race = null;
    training = practice = false;
    AUDIO.unlock();
    AUDIO.sfxClick();
    if (typeof DATA.generateEndlessWave !== 'function') return;
    run = saved ? saved.build : daily && dailyPreview && dailyPreview.seed === Number(utcDate().replace(/-/g, ''))
      ? dailyPreview : RUNS.start(state, persistSave, daily);
    dailyPreview = null;
    const checkpoint = saved?.record.engine;
    const startWave = checkpoint?.wave || 1;
    const wave1 = run.wave(startWave);
    isEndlessRun = true;
    currentLevel = 0;
    endlessStartBestWave = saved?.record.best ?? bestWave();
    endlessRunNewTrophies = Array.isArray(saved?.record.trophies) ? saved.record.trophies.slice() : [];
    resetInputState();
    session = ENGINE.createSession(wave1, state, {
      onEnd: handleLevelEnd,
      run, checkpoint, onWaveClear: handleEndlessWaveClear
    });
    saveWave();
    mode = 'playing';
    AUDIO.setPaused(false);
    $('hud-lvl-num').textContent = 'W' + startWave;
    $('hud-lvl-name').textContent = `${run.daily ? 'DAILY' : 'ENDLESS'} • BEST W${bestWave()}`;
    showOnly(null);
    if (saved) return;
    if (daily) AUDIO.playEvent('draft');
    else AUDIO.speak('Infinite Grind! No finish line, just pure calm domination!', {
      force: true,
      tag: 'ENDLESS',
      voiceKey: 'end_start',
      duration: 2800
    });
  }

  function handleEndlessWaveClear(info) {
    const waveCleared = Math.max(0, Math.floor(Number(info && info.waveCleared) || 0));
    const nextWave = Math.max(waveCleared + 1, Math.floor(Number(info && info.nextWave) || (waveCleared + 1)));
    recordWave(nextWave);
    $('hud-lvl-num').textContent = `W${nextWave}`;
    $('hud-lvl-name').textContent = `${run.daily ? 'DAILY' : 'ENDLESS'} • BEST W${bestWave()}`;
    const trySilent = (tid) => {
      const tr = unlockTrophy(tid, { silent: true });
      if (tr) endlessRunNewTrophies.push(tr.name);
    };
    if (nextWave >= 3) trySilent('end_w3');
    if (info && info.isBossCleared && waveCleared >= 5) trySilent('end_w5');
    if (nextWave >= 10) trySilent('end_w10');
    persistSave();
    mode = 'draft';
    resetInputState();
    session.clearInputs();
    showOnly('draft');
    run.draft(info, () => {
      info.resume();
      saveWave();
      resetInputState();
      mode = 'playing';
      showOnly(null);
      if (document.hidden) pauseGame();
    });
  }

  function handleLevelEnd(res) {
    mode = 'result';
    showRecap(res);
    $('btn-result-boss').classList.toggle('hidden', !race && !training);
    $('result-actions').classList.toggle('hidden', !!race || training);
    $('result-stats').classList.toggle('practice-summary',practice);
    $('result-stats').classList.toggle('race-summary',!!race);
    if (practice) {
      AUDIO.stopSpeech();
      const tier = currentTier();
      lastResult = { ...res, newTier: tier, prevTier: tier };
      const badge = $('result-badge');
      badge.className = 'result-badge ' + (res.won ? 'win' : 'loss');
      badge.textContent = 'PRACTICE • LEVEL ' + res.levelId;
      $('result-title').textContent = res.won ? 'Vault reached!' : 'Give it another shot';
      $('result-stars').classList.add('hidden');
      $('result-rankup').classList.add('hidden');
      $('result-stats').textContent = 'Practice · ' + trials.finishTime(res.elapsed || 0) + ' · Cash and stars unchanged';
      const next = res.won && res.levelId < DATA.LEVELS.length ? res.levelId + 1 : res.levelId;
      $('btn-result-primary').textContent = 'PRACTICE LEVEL ' + next;
      $('btn-result-primary').onclick = () => startLevel(next, true);
      if (training) {
        $('btn-result-primary').textContent = '↻ PRACTICE AGAIN';
        $('btn-result-primary').onclick = () => startLevel(res.levelId, true);
      }
      if (race) showRaceResult(res);
      resultComment(res, res.won);
      if (res.won) AUDIO.sfxWin(); else AUDIO.sfxLose();
      showOnly('result');
      return;
    }
    const prevTier = currentTier();
    if (res.isEndless) {
      delete state[slotKey(run.daily)];
      trials.record(state, res, (run.daily ? 'Daily' : 'Endless') + ' · W' + res.waveReached, run.summary());
    } else {
      const detail = (res.stars || 0) + '/3 stars · ' + res.dips + '/' + res.dipsTotal + ' DIPs · ' + res.nearMisses + ' near misses';
      trials.record(state, res, 'L' + res.levelId + ' · ' + DATA.LEVELS[res.levelId - 1].name, detail);
    }
    state.cash += res.total;
    state.totalDips = (state.totalDips || 0) + (res.dips || 0);
    let rankedUp = false;
    let newlyUnlockedAvatars = [];
    let pickObj = null;

    if (res.isEndless) {
      if (!run.daily) state.endlessRuns = (state.endlessRuns || 0) + 1;
      const wavesCleared = Math.max(0, Math.floor(Number(res.wavesCleared) || 0));
      const waveReached = Math.max(1, Math.floor(Number(res.waveReached) || (wavesCleared + 1)));
      const newWaveRec = waveReached > endlessStartBestWave;
      const celebrateRec = newWaveRec && wavesCleared >= 1;
      recordWave(waveReached, res.total);

      const newTrophies = endlessRunNewTrophies.slice();
      endlessRunNewTrophies = [];
      const tryTrophy = (tid) => { const tr = unlockTrophy(tid, { silent: true }); if (tr) newTrophies.push(tr.name); };
      if (waveReached >= 3) tryTrophy('end_w3');
      if (waveReached >= 10) tryTrophy('end_w10');
      if ((res.nearMisses || 0) >= 3) tryTrophy('smooth_op');
      if ((state.totalDips || 0) >= 6) tryTrophy('dip_sniper');

      AUDIO.stopSpeech();
      pickObj = resultComment(res, celebrateRec, celebrateRec);
      state.lossCount++;
      const titleLine = celebrateRec ? 'NEW RECORD! ' + pickObj.text : pickObj.text;
      if (celebrateRec) {
        AUDIO.sfxWin();
        AUDIO.vibrate([40, 30, 60, 30, 90]);
      } else {
        AUDIO.sfxLose();
        AUDIO.vibrate([90, 40, 120]);
      }
      persistSave();

      const newTier = currentTier();
      lastResult = {
        ...res,
        isEndless: true,
        waveReached,
        wavesCleared,
        newWaveRec: celebrateRec,
        titleLine,
        rankedUp: false,
        newTier,
        prevTier
      };

      const badge = $('result-badge');
      badge.className = 'result-badge endless';
      badge.textContent = `${run.daily ? 'DAILY' : 'ENDLESS'} • WAVE ${waveReached}`;
      $('result-title').textContent = titleLine;
      $('result-stars').classList.add('hidden');

      const ru = $('result-rankup');
      const banners = [];
      if (celebrateRec) banners.push(`🔥 NEW BEST WAVE: W${waveReached} (prev W${endlessStartBestWave})`);
      if (newTrophies.length > 0) banners.push(`🏆 TROPHY: ${newTrophies.join(', ')}`);
      if (banners.length > 0) {
        ru.classList.remove('hidden');
        ru.textContent = banners.join(' • ');
      } else {
        ru.classList.add('hidden');
      }

      $('result-stats').innerHTML = `
        <div class="r-stat"><span>Waves Cleared</span><strong>${wavesCleared}</strong></div>
        <div class="r-stat"><span>Best Wave</span><strong>W${bestWave()}</strong></div>
        <div class="r-stat"><span>Earned</span><strong>+$${(res.total || 0).toLocaleString()}</strong></div>
        <div class="r-stat"><span>Wallet</span><strong>$${state.cash.toLocaleString()}</strong></div>
      `;

      const primary = $('btn-result-primary');
      primary.textContent = run.daily ? '↺ RETRY DAILY' : '↺ RUN ENDLESS AGAIN';
      primary.onclick = () => startEndless(run.daily);
      showOnly('result');
      return;
    }

    if (res.won) {

      if (!state.clearedLevels.includes(res.levelId)) state.clearedLevels.push(res.levelId);
      if (!state.levelStars) state.levelStars = {};
      if ((res.stars || 0) > (state.levelStars[res.levelId] || 0)) state.levelStars[res.levelId] = res.stars;
      if (res.levelId >= state.maxLevelUnlocked && res.levelId < DATA.LEVELS.length) {
        state.maxLevelUnlocked = res.levelId + 1;
        rankedUp = currentTier().level > prevTier.level;
        newlyUnlockedAvatars = syncLevelUnlockedAvatars(true, true);
      }
      const newTrophies = [];
      const tryTrophy = (tid) => { const tr = unlockTrophy(tid, { silent: true }); if (tr) newTrophies.push(tr.name); };
      if (res.levelId >= 1) tryTrophy('first_win');
      if (res.noPanic) tryTrophy('zen_win');
      if ((res.nearMisses || 0) >= 3) tryTrophy('smooth_op');
      if ((state.totalDips || 0) >= 6) tryTrophy('dip_sniper');
      if (res.levelId === 10) tryTrophy('mogul');
      if (res.levelId === 16) tryTrophy('global_hero');
      if (res.levelId === 20) tryTrophy('sovereign');
      if (res.levelId === 24) tryTrophy('rocket_ready');
      if (res.levelId === 28) tryTrophy('moonwalker');
      if (res.levelId === 32) tryTrophy('cosmic_god');
      if (res.levelId === 36) tryTrophy('night_shift');
      if (res.levelId === 40) tryTrophy('cloud_nine');
      if (res.levelId === 44) tryTrophy('deep_diver');
      if (res.levelId === storyGoal) tryTrophy('debt_free');
      if (res.levelId === 52) tryTrophy('time_keeper');
      if (res.levelId === crownGoal) {
        ART.polarCrown = true;
        tryTrophy('polar_star');
      }
      res._newTrophies = newTrophies;
      AUDIO.sfxWin();
      AUDIO.vibrate([40, 30, 60, 30, 90]);
      AUDIO.stopSpeech();
      pickObj = resultComment(res, true);
      state.winCount++;
    } else {

      AUDIO.sfxLose();
      AUDIO.vibrate([90, 40, 120]);
      AUDIO.stopSpeech();
      pickObj = resultComment(res, false);
      state.lossCount++;
    }
    persistSave();

    const newTier = currentTier();
    lastResult = { ...res, titleLine: pickObj.text, rankedUp, newTier, prevTier };

    const badge = $('result-badge');
    badge.className = `result-badge ${res.won ? 'win' : 'loss'}`;
    badge.textContent = res.won
      ? (res.levelId === storyGoal ? 'DEBT FREE!' : res.levelId === crownGoal ? 'ENCORE COMPLETE!' : `LEVEL ${res.levelId} CLEARED!`)
      : `WIPED ON LEVEL ${res.levelId}`;
    $('result-title').textContent = pickObj.text;

    const rs = $('result-stars');
    if (res.won) {
      rs.classList.remove('hidden');
      rs.innerHTML = [1, 2, 3].map((i) => `<span class="${i <= (res.stars || 0) ? 's-on' : 's-off'}">★</span>`).join('');
    } else {
      rs.classList.add('hidden');
    }

    const ru = $('result-rankup');
    const banners = [];
    if (res.won && res.levelId === storyGoal) {
      banners.push('TRUE ENDING • CLOCKTOWER UNLOCKED');
    } else if (res.won && res.levelId === 52) {
      banners.push('AURORA UNLOCKED');
    } else if (res.won && res.levelId === crownGoal) {
      banners.push('👑 CROWN EQUIPPED ON ALL AVATARS');
    } else if (rankedUp) {
      banners.push(`⬆ STATUS UP: ${newTier.title} (PWR ${prevTier.power} → ${newTier.power})!`);
    }
    if (newlyUnlockedAvatars.length > 0) {
      banners.push(`🎭 AVATAR UNLOCKED: ${newlyUnlockedAvatars.map((a) => a.name).join(', ')}!`);
    }
    if (Array.isArray(res._newTrophies) && res._newTrophies.length > 0) {
      banners.push(`🏆 TROPHY: ${res._newTrophies.join(', ')}`);
    }
    if (banners.length > 0) {
      ru.classList.remove('hidden');
      ru.textContent = banners.join(' • ');
    } else {
      ru.classList.add('hidden');
    }

    $('result-stats').innerHTML = `
      <div class="r-stat"><span>Earned</span><strong>+$${res.total.toLocaleString()}</strong></div>
      <div class="r-stat"><span>Wallet</span><strong>$${state.cash.toLocaleString()}</strong></div>
      <div class="r-stat"><span>DIPs / Near</span><strong>${res.dips}/${res.dipsTotal || 0} • ${res.nearMisses || 0}</strong></div>
      <div class="r-stat"><span>Calm Bonus</span><strong>+$${(res.patienceBonus || 0) + (res.bonusCash || 0)}</strong></div>
    `;

    const primary = $('btn-result-primary');
    if (res.won && res.levelId === storyGoal) {
      primary.textContent = 'WATCH TRUE ENDING ▶';
      primary.onclick = () => playStoryChapter(finale, openTitle);
    } else if (res.won && res.levelId === crownGoal) {
      primary.textContent = '↻ REPLAY LEVEL ' + crownGoal;
      primary.onclick = () => startLevel(crownGoal);
    } else if (res.won && res.levelId < DATA.LEVELS.length) {
      primary.textContent = `NEXT: LEVEL ${res.levelId + 1} ▶`;
      primary.onclick = () => maybePlayStoryAndStart(res.levelId + 1);
    } else {
      primary.textContent = `↺ RETRY LEVEL ${res.levelId}`;
      primary.onclick = () => startLevel(res.levelId);
    }
    showOnly('result');
  }

  const trapTips = {
    'MINUTE HAND': 'HOLD as a hand passes to cool Rush and earn Flex. Walking into it adds 32 Rush.',
    'STAR LINK': 'Touch two different stars within 5 seconds for a 3-second shield and Flex.',
    'LANTERN LANE': 'Follow the lanterns to restore Zen.',
    'JET STREAM': 'Ride the gusts down the center for a boost.',
    'AIR BUBBLE': 'Collect air bubbles to gain a shield.',
    'SATELLITE': 'Catch the moving beacon for Flex.',
    'PAPER TEAR': 'Bait foes onto the torn strip. Stay clear of the perforations.',
    'TICKER BELT': 'Ride the current or lure pursuers upstream.',
    'AUDIT LASER': 'Parry the rotating beam to stall it.',
    'BURNER LLC': 'Hide behind a cabinet to block summons.',
    'TRUST VAULT': 'HOLD in the gold ring for Flex and tax relief.',
    'BEAR FOG': 'Follow the moving spotlight to stay safe.',
    'BOSS': 'Watch for reinforcements in phase two.'
  };
  function showSettings(paused) {
    $('prefs-heading').textContent = paused ? 'Chill Break' : 'Settings';
    $('pause-actions').classList.toggle('hidden', !paused);
    $('btn-resume').textContent = paused ? 'RESUME' : 'DONE';
    $('btn-restart').textContent = 'RESTART';
    const saved = paused && isEndlessRun && run;
    $('pause-checkpoint').classList.toggle('hidden', !saved && !(paused && race));
    $('pause-checkpoint').textContent = race ? 'Restart resets the whole circuit.' : checkpointSaved
      ? 'Continue from the start of this wave. Restart replaces your save.' : 'Could not save this wave. Stay here to keep playing.';
    $('btn-menu').textContent = saved && checkpointSaved ? 'SAVE & EXIT' : 'MENU';
    const hud = paused ? session.getHud() : {};
    const tip = trapTips[hud.trap];
    const status = [paused && run && run.summary(), hud.gimmick !== hud.trap && trapTips[hud.gimmick], tip && hud.trap + ' · ' + tip].filter(Boolean);
    $('run-status').textContent = status.join(' • ');
    $('run-status').classList.toggle('hidden', !status.length);
    refreshPrefsButtons();
    $('voice-info').textContent = AUDIO.getVoiceLabel();
    showOnly('pause');
    document.querySelector('.pause-card').scrollTop = 0;
  }
  function closeSettings() {
    persistSave();
    if (mode === 'paused') resumeGame();
    else openTitle();
  }

  function pauseGame() {
    if (mode !== 'playing') return;
    mode = 'paused';
    AUDIO.setPaused(true);
    resetInputState();
    session.clearInputs();
    showSettings(true);
  }

  function resumeGame() {
    if (mode !== 'paused') return;
    mode = 'playing';
    AUDIO.setPaused(false);
    showOnly(null);
  }

  function openLayoutEditor(returnTo) {
    AUDIO.unlock();
    AUDIO.sfxClick();
    resetInputState();
    layoutReturnMode = returnTo || 'title';
    layoutStartSnapshot = JSON.stringify(state.controls);
    mode = 'layout';
    refreshLayoutBar();
    showOnly('layout');
  }

  function closeLayoutEditor() {
    AUDIO.sfxClick();
    activeDrag = null;
    document.querySelectorAll('.dragging').forEach((el) => el.classList.remove('dragging'));
    const changed = layoutStartSnapshot !== '' && JSON.stringify(state.controls) !== layoutStartSnapshot;
    layoutStartSnapshot = '';
    persistSave();
    if (layoutReturnMode === 'pause' && session) {
      mode = 'paused';
      refreshPrefsButtons();
      showOnly('pause');
    } else {
      openTitle();
    }
    if (changed) {
      AUDIO.speak('Controls locked in! Ready to hustle.', {
        force: true,
        tag: 'CONTROLS',
        voiceKey: 'controls_saved',
        minGap: 300
      });
    }
  }

  window.HH_ON_BACK = () => {
    if (RUNS.back() || mode === 'draft') return true;
    if (['settings','daily','boss','continue','records'].includes(mode)) { openTitle(); return true; }
    if (mode === 'layout') { closeLayoutEditor(); return true; }
    if (mode === 'playing') { pauseGame(); return true; }
    if (mode === 'paused') { resumeGame(); return true; }
    if (mode === 'story') {
      const done = activeStory && activeStory.onDone;
      activeStory = null; AUDIO.stopSpeech();
      if (done) done(); else openChapters();
      return true;
    }
    if (mode === 'avatars' || mode === 'levels' || mode === 'chapters' || mode === 'life' || mode === 'result') {
      openTitle(); return true;
    }
    return false;
  };
  window.HH_ON_APP_PAUSE = () => {
    AUDIO.stopSpeech();
    if (mode === 'playing') pauseGame();
    else AUDIO.setPaused(true);
  };
  window.HH_ON_APP_RESUME = () => {
    const stayPaused = mode === 'paused' || (mode === 'layout' && layoutReturnMode === 'pause');
    if (!stayPaused) AUDIO.setPaused(false);
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.HH_ON_APP_PAUSE();
      ART.releaseArena();
    } else {
      window.HH_ON_APP_RESUME();
      if (mode === 'title') refreshTitleUI();
      if (mode === 'daily') openDaily();
    }
  });

  // ---- Movable Controls & Floating Thumb Joystick ----
  const joyZone = $('joy-zone');
  const joyBase = $('joy-base');
  const joyKnob = $('joy-knob');
  const btnHold = $('btn-hold');
  const btnFlex = $('btn-flex');
  const btnDash = $('btn-dash');
  const CTRL_ELS = { joy: joyBase, flex: btnFlex, hold: btnHold, dash: btnDash };
  let holdPointerId = null;
  controlsInitialized = true;

  function getCtrlDims(key) {
    const el = CTRL_ELS[key];
    const compact = window.innerWidth <= 400;
    const fallbacks = {
      joy: compact ? 100 : 114,
      flex: compact ? 68 : 78,
      hold: compact ? 66 : 74,
      dash: compact ? 56 : 62
    };
    const base = (el && el.offsetWidth) || fallbacks[key];
    return { el, base, half: (base * (state.controls.scale || 1)) / 2 };
  }

  function clampCtrlCenter(key, cx, cy, editing) {
    const vw = canvasW || window.innerWidth;
    const vh = canvasH || window.innerHeight;
    const { half } = getCtrlDims(key);
    let topClear = 104;
    if (editing) {
      const lb = $('layout-bar');
      const lbRect = lb && !lb.classList.contains('hidden') ? lb.getBoundingClientRect() : null;
      topClear = lbRect && lbRect.bottom > 0 ? lbRect.bottom + 18 : 176;
    }
    const minY = topClear + half;
    const maxY = vh - half - (key === 'joy' ? 24 : 10);
    return {
      x: Math.max(half + 8, Math.min(vw - half - 8, cx)),
      y: Math.max(minY, Math.min(maxY, cy))
    };
  }

  function positionCtrlAt(key, cx, cy, editing) {
    const { el, base } = getCtrlDims(key);
    if (!el) return;
    el.style.left = `${cx - base / 2}px`;
    el.style.top = `${cy - base / 2}px`;
    el.style.bottom = 'auto';
    el.style.right = 'auto';
    el.style.setProperty('--ctrl-scale', String(state.controls.scale || 1));
    if (key === 'joy') el.dataset.cx = String(cx);
  }

  function applyControlsLayout() {
    if (!state.controls) state.controls = JSON.parse(JSON.stringify(DEFAULT_CONTROLS));
    const vw = canvasW || window.innerWidth;
    const vh = canvasH || window.innerHeight;
    const editing = mode === 'layout';
    for (const key of ['joy', 'flex', 'hold', 'dash']) {
      const p = state.controls.pos[key] || DEFAULT_CONTROLS.pos[key];
      const c = clampCtrlCenter(key, p.x * vw, p.y * vh, editing);
      positionCtrlAt(key, c.x, c.y, editing);
    }
    const joyOnRight = (state.controls.pos.joy.x || 0.165) > 0.5;
    joyZone.classList.toggle('right-side', joyOnRight);
    const isFloat = state.controls.mode === 'floating';
    joyBase.classList.toggle('floating-idle', isFloat && !touchJoy.active && !editing);
    joyBase.classList.toggle('floating-active', isFloat && touchJoy.active && !editing);
  }

  function refreshLayoutBar() {
    const isFloat = state.controls.mode === 'floating';
    $('btn-ctrl-mode').textContent = isFloat ? 'JOY: FLOAT' : 'JOY: FIXED';
    $('layout-mode-note').textContent = isFloat
      ? 'Floating: joystick pops up right under your thumb!'
      : 'Fixed: joystick stays locked where you drag it.';
    $('btn-ctrl-size').textContent = `SIZE: ${Math.round((state.controls.scale || 1) * 100)}%`;
  }

  function setJoyVisualState(mag) {
    const jh = $('joy-hint');
    joyBase.classList.toggle('rush-hot', mag >= 0.78);
    joyBase.classList.toggle('rush-warn', mag >= 0.55 && mag < 0.78);
    jh.classList.toggle('rush-hot', mag >= 0.78);
    jh.classList.toggle('rush-warn', mag >= 0.55 && mag < 0.78);
    jh.textContent = mag >= 0.78 ? 'RUSHING!' : mag >= 0.55 ? 'FAST WALK' : 'CALM WALK';
  }

  function resetInputState() {
    touchJoy.active = false;
    touchJoy.pointerId = null;
    touchJoy.x = 0; touchJoy.y = 0;
    touchHold = false;
    holdPointerId = null;
    joyKnob.style.transform = 'translate(0px, 0px)';
    setJoyVisualState(0);
    btnHold.classList.remove('active');
    applyControlsLayout();
    for (const k in keys) delete keys[k];
  }

  function updateJoyFromPointer(e) {
    const rect = joyBase.getBoundingClientRect();
    const { base } = getCtrlDims('joy');
    const localR = base * 0.44;
    const scaleRatio = rect.width / base || 1;
    let dx = (e.clientX - touchJoy.originX) / scaleRatio;
    let dy = (e.clientY - touchJoy.originY) / scaleRatio;
    let d = Math.hypot(dx, dy);

    // Keep the input origin under the thumb even near screen edges. Only
    // the displayed base is inset, so an edge tap doesn't start a sprint.
    if (state.controls.mode === 'floating' && d > localR) {
      const excess = (d - localR) * scaleRatio / d;
      touchJoy.originX += dx * excess;
      touchJoy.originY += dy * excess;
      const c = clampCtrlCenter('joy', touchJoy.originX, touchJoy.originY, false);
      positionCtrlAt('joy', c.x, c.y, false);
    }

    const clamped = Math.min(localR, d);
    const nx = d > 1 ? dx / d : 0;
    const ny = d > 1 ? dy / d : 0;
    touchJoy.x = (nx * clamped) / localR;
    touchJoy.y = (ny * clamped) / localR;
    joyKnob.style.transform = `translate(${nx * clamped}px, ${ny * clamped}px)`;
    setJoyVisualState(Math.hypot(touchJoy.x, touchJoy.y));
  }

  joyZone.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing' || touchJoy.active) return;
    e.preventDefault();
    AUDIO.unlock();
    touchJoy.active = true;
    touchJoy.pointerId = e.pointerId;
    try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
    if (state.controls.mode === 'floating') {
      const c = clampCtrlCenter('joy', e.clientX, e.clientY, false);
      touchJoy.originX = e.clientX;
      touchJoy.originY = e.clientY;
      positionCtrlAt('joy', c.x, c.y, false);
      joyBase.classList.remove('floating-idle');
      joyBase.classList.add('floating-active');
    } else {
      const rect = joyBase.getBoundingClientRect();
      touchJoy.originX = rect.left + rect.width / 2;
      touchJoy.originY = rect.top + rect.height / 2;
    }
    updateJoyFromPointer(e);
  });
  joyZone.addEventListener('pointermove', (e) => {
    if (!touchJoy.active || e.pointerId !== touchJoy.pointerId) return;
    updateJoyFromPointer(e);
  });
  function releaseJoy(e) {
    if (e.pointerId !== touchJoy.pointerId) return;
    if (mode === 'playing' && session && state.peek && Math.hypot(touchJoy.x, touchJoy.y) > 0.2) session.peek();
    touchJoy.active = false;
    touchJoy.pointerId = null;
    touchJoy.x = 0; touchJoy.y = 0;
    joyKnob.style.transform = 'translate(0px, 0px)';
    setJoyVisualState(0);
    applyControlsLayout();
  }
  joyZone.addEventListener('pointerup', releaseJoy);
  joyZone.addEventListener('pointercancel', releaseJoy);
  joyZone.addEventListener('lostpointercapture', releaseJoy);

  // Drag-to-move handlers for all 4 controls when mode === 'layout'
  for (const [key, el] of Object.entries(CTRL_ELS)) {
    el.addEventListener('pointerdown', (e) => {
      if (mode !== 'layout' || activeDrag) return;
      e.preventDefault();
      e.stopPropagation();
      const rect = el.getBoundingClientRect();
      activeDrag = {
        key,
        el,
        pointerId: e.pointerId,
        offsetX: rect.left + rect.width / 2 - e.clientX,
        offsetY: rect.top + rect.height / 2 - e.clientY
      };
      el.classList.add('dragging');
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      AUDIO.vibrate(10);
    });
    el.addEventListener('pointermove', (e) => {
      if (!activeDrag || activeDrag.key !== key || e.pointerId !== activeDrag.pointerId) return;
      e.preventDefault();
      const vw = canvasW || window.innerWidth;
      const vh = canvasH || window.innerHeight;
      const c = clampCtrlCenter(key, e.clientX + activeDrag.offsetX, e.clientY + activeDrag.offsetY, true);
      state.controls.pos[key] = { x: c.x / vw, y: c.y / vh };
      positionCtrlAt(key, c.x, c.y, true);
      if (key === 'joy') joyZone.classList.toggle('right-side', state.controls.pos.joy.x > 0.5);
    });
    const endDrag = (e) => {
      if (!activeDrag || activeDrag.key !== key || e.pointerId !== activeDrag.pointerId) return;
      el.classList.remove('dragging');
      activeDrag = null;
      persistSave();
    };
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
    el.addEventListener('lostpointercapture', endDrag);
  }

  btnHold.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing') return;
    e.preventDefault(); AUDIO.unlock();
    holdPointerId = e.pointerId;
    try { btnHold.setPointerCapture(e.pointerId); } catch (_) {}
    touchHold = true; btnHold.classList.add('active'); AUDIO.vibrate(10);
  });
  const endHold = (e) => {
    if (holdPointerId !== null && e.pointerId !== holdPointerId) return;
    holdPointerId = null;
    touchHold = false;
    btnHold.classList.remove('active');
  };
  btnHold.addEventListener('pointerup', endHold);
  btnHold.addEventListener('pointercancel', endHold);
  btnHold.addEventListener('lostpointercapture', endHold);

  btnFlex.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing') return;
    e.preventDefault(); AUDIO.unlock();
    if (session) session.triggerFlex();
  });
  btnDash.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing') return;
    e.preventDefault(); AUDIO.unlock();
    if (session) {
      const inp = readInput();
      session.triggerDash(inp.x, inp.y);
    }
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (RUNS.busy()) {
      if (k === 'escape') RUNS.back();
      return;
    }
    if (mode !== 'playing') {
      if (k === 'escape' || (k === 'p' && mode === 'paused')) window.HH_ON_BACK();
      return;
    }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (mode === 'playing') {
      if ((k === ' ' || k === 'e') && !keys[k]) session && session.triggerFlex();
      if ((k === 'f' || k === 'k') && !keys[k]) {
        const inp = readInput();
        session && session.triggerDash(inp.x, inp.y);
      }
      if (k === 'escape' || k === 'p') pauseGame();
    }
    if (mode === 'playing') keys[k] = true;
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  function readInput() {
    let x = touchJoy.x, y = touchJoy.y;
    if (keys['arrowleft'] || keys['a']) x -= 1;
    if (keys['arrowright'] || keys['d']) x += 1;
    if (keys['arrowup'] || keys['w']) y -= 1;
    if (keys['arrowdown'] || keys['s']) y += 1;
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y, hold: touchHold || !!keys['shift'] };
  }

  // ---- Wire UI Buttons ----
  $('btn-play').addEventListener('click', () => maybePlayStoryAndStart(Math.min(state.maxLevelUnlocked, DATA.LEVELS.length)));
  $('btn-endless').addEventListener('click', () => chooseRun(false));
  $('btn-daily').addEventListener('click', () => chooseRun(true));
  $('btn-boss').addEventListener('click',openBoss);
  $('btn-result-boss').addEventListener('click',openBoss);
  $('btn-records').addEventListener('click',openRecords);
  $('btn-close-daily').addEventListener('click', openTitle);
  $('btn-start-daily').addEventListener('click', () => startEndless(true));
  $('btn-settings').addEventListener('click', () => { mode = 'settings'; showSettings(false); });
  $('btn-close-prefs').addEventListener('click', closeSettings);
  document.querySelectorAll('[data-room]').forEach(button => button.addEventListener('click', () => {
    AUDIO.unlock();
    RUNS.stockroom(state, persistSave, button.dataset.room, () => {
      if (mode === 'life') renderLifeHub();
      refreshTitleUI();
    });
  }));
  $('btn-open-avatars').addEventListener('click', openAvatars);
  $('btn-open-levels').addEventListener('click', openLevels);
  $('btn-open-life').addEventListener('click', openLifeHub);
  $('btn-open-story').addEventListener('click', openChapters);
  $('btn-title-layout').addEventListener('click', () => openLayoutEditor('title'));
  $('btn-edit-controls').addEventListener('click', () => openLayoutEditor(mode === 'paused' ? 'pause' : 'title'));
  $('btn-ctrl-mode').addEventListener('click', () => {
    state.controls.mode = state.controls.mode === 'floating' ? 'fixed' : 'floating';
    persistSave(); AUDIO.sfxClick(); refreshLayoutBar(); applyControlsLayout();
  });
  $('btn-ctrl-size').addEventListener('click', () => {
    const order = [0.85, 1.0, 1.15];
    const next = order[(order.indexOf(state.controls.scale) + 1) % order.length];
    state.controls.scale = next;
    persistSave(); AUDIO.sfxClick(); refreshLayoutBar(); applyControlsLayout();
  });
  $('btn-ctrl-swap').addEventListener('click', () => {
    for (const k of ['joy', 'flex', 'hold', 'dash']) {
      state.controls.pos[k] = { x: 1 - state.controls.pos[k].x, y: state.controls.pos[k].y };
    }
    persistSave(); AUDIO.sfxClick(); applyControlsLayout();
  });
  $('btn-ctrl-reset').addEventListener('click', () => {
    state.controls = JSON.parse(JSON.stringify(DEFAULT_CONTROLS));
    persistSave(); AUDIO.sfxClick(); refreshLayoutBar(); applyControlsLayout();
  });
  $('btn-ctrl-done').addEventListener('click', closeLayoutEditor);
  $('btn-story-next').addEventListener('click', advanceStory);
  $('btn-story-skip').addEventListener('click', () => {
    const done = activeStory && activeStory.onDone;
    activeStory = null; AUDIO.stopSpeech();
    if (done) done(); else openTitle();
  });
  document.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', () => { AUDIO.sfxClick(); openTitle(); }));
  $('btn-pause').addEventListener('click', () => { AUDIO.sfxClick(); pauseGame(); });
  $('btn-resume').addEventListener('click', () => { AUDIO.sfxClick(); closeSettings(); });
  $('btn-restart').addEventListener('click', () => {
    if ((isEndlessRun || race) && $('btn-restart').textContent === 'RESTART') {
      $('btn-restart').textContent = 'CONFIRM RESTART';
      return;
    }
    if (race) startRace(race.track.id);
    else if (isEndlessRun) startEndless(run.daily);
    else startLevel(currentLevel, practice);
  });
  $('btn-menu').addEventListener('click', () => { AUDIO.sfxClick(); openTitle(); });
  $('btn-result-life').addEventListener('click', openLifeHub);
  $('btn-result-levels').addEventListener('click', openLevels);
  $('btn-quick-mute').addEventListener('click', () => {
    if (!channels.some(k => state.prefs[k] && state.prefs[k + 'Volume'])) {
      pauseGame();
      return;
    }
    muted = !muted;
    applyAudio();
    if (!muted) AUDIO.unlock();
    refreshPrefsButtons();
  });
  $('btn-voice-style').addEventListener('click', cycleVoiceStyle);
  $('btn-test-voice').addEventListener('click', previewVoice);
  document.querySelectorAll('.btn, .icon-btn').forEach((el) => el.addEventListener('click', () => AUDIO.vibrate(10)));

  // ---- Main Render Loop ----
  function updateHud() {
    if (!session) return;
    const h = session.getHud();
    $('subtitle-banner').classList.toggle('over-boss',h.bossFloor);
    if (h.isEndless && h.wave) {
      const wLabel = `W${h.wave}`;
      if ($('hud-lvl-num').textContent !== wLabel) $('hud-lvl-num').textContent = wLabel;
    }
    const total = state.cash + (h.runCash || 0);
    const wallet = $('hud-cash');
    const clock = practice ? trials.finishTime((race?.elapsed || 0) + h.elapsed) : null;
    const value = clock || String(total);
    if (wallet.dataset.amount !== value) {
      wallet.dataset.amount = value;
      $('counter-prefix').textContent = clock ? '' : '$';
      wallet.textContent = clock || (total >= 1e6 ? (total / 1e6).toFixed(1) + 'M' : total.toLocaleString());
    }
    const hp = Math.max(0, h.hp);
    const hearts = hp > 5 || h.maxHp > 5 ? `♥ ${hp}/${h.maxHp}${h.debt ? ' 🩶' : ''}` :
      '♥'.repeat(Math.max(0, hp - (h.debt || 0))) + (h.debt ? '🩶' : '') + '♡'.repeat(Math.max(0, h.maxHp - hp));
    if ($('hud-hp').textContent !== hearts) $('hud-hp').textContent = hearts;
    const surge = $('hud-surge');
    if (surge.dataset.count !== String(h.surge)) {
      surge.dataset.count = h.surge;
      surge.querySelectorAll('i').forEach((dot, i) => dot.classList.toggle('lit', i < h.surge));
    }
    const rf = $('rush-fill');
    rf.style.width = `${h.rush}%`;
    rf.classList.toggle('warn', h.rush >= 45 && h.rush < 72);
    rf.classList.toggle('danger', h.rush >= 72);
    if ($('rush-pct').textContent !== h.rush + '%') $('rush-pct').textContent = h.rush + '%';
    $('chill-indicator').classList.toggle('hidden', !h.inChill);
    const flexBtn = $('btn-flex');
    const ready = h.flex >= 100;
    flexBtn.classList.toggle('ready', ready);
    const charge = ready ? 'FLEX!' : h.flex + '%';
    if ($('flex-lbl').textContent !== charge) $('flex-lbl').textContent = charge;
    $('flex-ring-arc').style.strokeDashoffset = String(258 * (1 - h.flex / 100));
    $('btn-dash').classList.toggle('cooling', !h.dashReady);
    const holdBtn = $('btn-hold');
    if (holdBtn) {
      holdBtn.classList.toggle('perfect', !!h.perfectHold);
      holdBtn.classList.toggle('zen-low', (h.zen != null && h.zen < 35) && !h.zenBroken);
      holdBtn.classList.toggle('zen-broken', !!h.zenBroken);
      const hLbl = holdBtn.querySelector('.act-lbl');
      const holdLabel = h.zenBroken ? 'RECH.' : h.perfectHold ? 'PARRY!' : (h.holding && h.zen != null ? `ZEN ${h.zen}` : 'HOLD');
      if (hLbl && hLbl.textContent !== holdLabel) hLbl.textContent = holdLabel;
    }
  }

  function renderBackgroundPreview() {
    const bgLevel = DATA.LEVELS[Math.min(state.maxLevelUnlocked - 1, DATA.LEVELS.length - 1)];
    gCtx.save();
    gCtx.fillStyle = '#362b22';
    gCtx.fillRect(0, 0, canvasW, canvasH);
    const scale = Math.min(canvasW / DATA.WORLD_W, 1.38);
    const offX = (canvasW - DATA.WORLD_W * scale) / 2;
    gCtx.translate(offX, -((Math.sin(animTime * 0.25) * 0.5 + 0.5) * Math.max(0, bgLevel.height - canvasH / scale)) * scale);
    gCtx.scale(scale, scale);
    ART.drawArena(gCtx, bgLevel, animTime, DATA.WORLD_W, true);
    gCtx.restore();
  }

  function renderSubCanvases() {
    const tier = currentTier();
    const avatarId = state.avatar || 'leo';
    if (mode === 'boss' && !HH_ACCESS.reduceMotion) {
      paintBoss(DATA.LEVELS[Number($('boss-select').value)-1]);
    } else if (mode === 'life') {
      ART.drawLifeDiorama(lCtx, 380, 155, state, tier, animTime);
    } else if (mode === 'result' && lastResult) {
      const celebrate = lastResult.won || (lastResult.isEndless && lastResult.newWaveRec);
      rCtx.clearRect(0, 0, 220, 126);
      const rg = rCtx.createLinearGradient(0, 0, 0, 126);
      if (lastResult.isEndless && lastResult.newWaveRec) { rg.addColorStop(0, '#e6dce8'); rg.addColorStop(1, '#cfc0d4'); }
      else if (lastResult.won) { rg.addColorStop(0, '#dce6d5'); rg.addColorStop(1, '#c3d1b8'); }
      else { rg.addColorStop(0, '#ead8d2'); rg.addColorStop(1, '#d6b6ad'); }
      rCtx.fillStyle = rg; rCtx.fillRect(0, 0, 220, 126);
      if (celebrate) {
        const cols = lastResult.isEndless
          ? ['#e8b949', '#6b4e78', '#b53324', '#d9822b', '#4b7a5a']
          : ['#e8b949', '#4b7a5a', '#4b6b7a', '#a85d40', '#d99b26'];
        for (let i = 0; i < 16; i++) {
          rCtx.fillStyle = cols[i % cols.length];
          rCtx.fillRect(((i * 37) % 210) + 5, ((i * 29 + animTime * (40 + (i % 4) * 12)) % 126), 6, 6);
        }
      }
      ART.drawPlayer(
        rCtx,
        { x: 110, y: 78, vx: 0, speedNow: celebrate ? 40 : 0, holding: false, rush: 0, invuln: 0 },
        celebrate ? lastResult.newTier : currentTier(),
        animTime,
        { scale: 1.55, cardboard: !celebrate, dripTier: state.upgrades.drip || 0, avatarId, noBlink: true }
      );
      if (ART.applyPaperOverlay) ART.applyPaperOverlay(rCtx, 0, 0, 220, 126, false, 0.7);
    }
  }

  let lastMenuFrame = 0;
  function loop(ts) {
    if (!lastFrameTs) lastFrameTs = ts;
    const dt = Math.min(0.05, (ts - lastFrameTs) / 1000);
    lastFrameTs = ts;
    if (!HH_ACCESS.reduceMotion) animTime += dt;
    if (mode !== 'playing') {
      // Leave the display refresh rate for combat. Limit work behind overlays.
      if (ts - lastMenuFrame < 1000 / 24 || document.hidden) {
        requestAnimationFrame(loop);
        return;
      }
      lastMenuFrame = ts;
    }
    if (mode === 'playing' && session) {
      session.update(dt, readInput());
      session.render(gCtx, canvasW, canvasH);
      updateHud();
    } else if ((mode === 'paused' || mode === 'draft' || mode === 'layout') && session) {
      session.render(gCtx, canvasW, canvasH);
    } else {
      renderBackgroundPreview();
      renderSubCanvases();
    }
    requestAnimationFrame(loop);
  }

  syncLevelUnlockedAvatars(false);
  refreshTitleUI();
  showOnly('title');
  requestAnimationFrame(loop);
})();
