/* Hold & Hustle v4.0 — Main Controller: 32 Levels, Endless Mode, 8 Chapters + Ending, 6 Avatars, 14 Upgrades & 17 Trophies */
'use strict';

(() => {
  const DATA = window.HH_DATA;
  const ART = window.HH_ART;
  const AUDIO = window.HH_AUDIO;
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
    prefs: { sfx: true, music: true, voice: true, voiceStyle: 'studio' }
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
    try {
      const str = JSON.stringify(state);
      localStorage.setItem(SAVE_KEY, str);
      if (hasNative() && window.AndroidBridge.saveState) window.AndroidBridge.saveState(str);
    } catch (_) {}
  }

  const state = loadSave();
  AUDIO.setPrefs(state.prefs);

  const $ = (id) => document.getElementById(id);
  const gameCanvas = $('game-canvas');
  const gCtx = gameCanvas.getContext('2d');
  const titleCanvas = $('title-canvas');
  const tCtx = titleCanvas.getContext('2d');
  const lifeCanvas = $('life-canvas');
  const lCtx = lifeCanvas.getContext('2d');
  const resCanvas = $('result-canvas');
  const rCtx = resCanvas.getContext('2d');
  const storyCanvas = $('story-canvas');
  const sCtx = storyCanvas.getContext('2d');

  const screens = {
    title: $('screen-title'),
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
  let endlessStartBestWave = 0;
  let endlessRunNewTrophies = [];
  let session = null;
  let lastResult = null;
  let animTime = 0;
  let lastFrameTs = 0;
  let canvasW = 0, canvasH = 0;
  let activeStory = null; // { chapter, sceneIdx, onDone }
  let avatarCanvases = []; // [{ id, ctx, unlocked }]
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
  }

  function refreshPrefsButtons() {
    const map = [
      ['tog-sfx', 'sfx', 'SFX'], ['p-tog-sfx', 'sfx', 'SFX'],
      ['tog-music', 'music', 'MUSIC'], ['p-tog-music', 'music', 'MUSIC'],
      ['tog-voice', 'voice', 'VOICE'], ['p-tog-voice', 'voice', 'VOICE']
    ];
    for (const [id, key, lbl] of map) {
      const b = $(id);
      if (!b) continue;
      b.textContent = `${lbl} ${state.prefs[key] ? 'ON' : 'OFF'}`;
      b.classList.toggle('off', !state.prefs[key]);
    }
    const vs = $('btn-voice-style');
    if (vs) vs.textContent = state.prefs.voiceStyle === 'tts' ? 'STUDIO + TTS' : 'STUDIO ONLY';
    const anyOn = state.prefs.sfx || state.prefs.music;
    $('ico-sound-on').classList.toggle('hidden', !anyOn);
    $('ico-sound-off').classList.toggle('hidden', anyOn);
  }

  function togglePref(key) {
    AUDIO.unlock();
    state.prefs[key] = !state.prefs[key];
    AUDIO.setPrefs(state.prefs);
    persistSave();
    refreshPrefsButtons();
    AUDIO.sfxClick();
    AUDIO.vibrate(12);
  }

  function cycleVoiceStyle() {
    AUDIO.unlock();
    state.prefs.voiceStyle = state.prefs.voiceStyle === 'studio' ? 'tts' : 'studio';
    AUDIO.setPrefs(state.prefs);
    persistSave();
    refreshPrefsButtons();
    AUDIO.sfxClick();
    const vi = $('voice-info');
    if (vi) vi.textContent = AUDIO.getVoiceLabel();
    AUDIO.speak('No more robot voice! Stay calm, take it slow, and stack that cash.', {
      force: true,
      tag: state.prefs.voiceStyle === 'tts' ? 'STUDIO+TTS' : 'STUDIO',
      voiceKey: 'voice_test'
    });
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
    $('title-rank').textContent = `${av.badge || tier.badge} ${av.name} • ${tier.title}`;
    $('title-power').textContent = calcPower();
    $('title-cash').textContent = state.cash.toLocaleString();
    $('title-stars').textContent = `${totalStarsCount()}/${DATA.LEVELS.length * 3}`;
    $('title-happy').textContent = state.happy;
    $('btn-play-lvl').textContent = playLvl;
    const endBestEl = $('btn-endless-best');
    if (endBestEl) {
      endBestEl.textContent = (state.endlessBestWave || 0) > 0 ? `BEST W${state.endlessBestWave}` : 'NEW!';
    }
    $('life-dot').classList.toggle('hidden', !canAffordAnyUpgrade());
    refreshPrefsButtons();
  }

  // ---- Screen Openers ----
  function openTitle() {
    mode = 'title';
    session = null;
    activeStory = null;
    avatarCanvases = [];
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
    avatarCanvases = [];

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
          <canvas width="136" height="96" aria-label="${av.name} preview"></canvas>
        </div>
        <div class="av-perk">${av.perk}</div>
        <div class="av-desc">${av.desc}</div>
        <button class="av-btn${selected ? ' eq' : canBuy ? ' unlock' : ''}" type="button" ${(!unlocked && !canBuy) ? 'disabled' : ''}>
          ${selected ? 'EQUIPPED ✓' : unlocked ? 'SELECT' : `BUY $${av.cost.toLocaleString()} (OR L${av.level})`}
        </button>
      `;

      const cv = card.querySelector('canvas');
      avatarCanvases.push({ id: av.id, ctx: cv.getContext('2d'), unlocked });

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
    AUDIO.unlock();
    AUDIO.sfxClick();
    mode = 'levels';
    avatarCanvases = [];
    $('levels-stars').textContent = `${totalStarsCount()}/${DATA.LEVELS.length * 3}`;
    const grid = $('levels-grid');
    grid.innerHTML = '';
    let lastCh = 0;
    for (const lvl of DATA.LEVELS) {
      if (lvl.chapter !== lastCh) {
        lastCh = lvl.chapter;
        const ch = DATA.STORY_CHAPTERS.find((c) => c.id === lastCh);
        const div = document.createElement('div');
        div.className = 'ch-divider';
        div.textContent = ch ? ch.title.toUpperCase() : `CHAPTER ${lastCh}`;
        grid.appendChild(div);
      }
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
      if (unlocked) card.addEventListener('click', () => maybePlayStoryAndStart(lvl.id));
      grid.appendChild(card);
    }
    showOnly('levels');
  }

  function openChapters() {
    AUDIO.unlock();
    AUDIO.sfxClick();
    mode = 'chapters';
    avatarCanvases = [];
    const list = $('chapter-list');
    list.innerHTML = '';
    for (const ch of DATA.STORY_CHAPTERS) {
      const unlocked = ch.unlockLevel === 33
        ? state.clearedLevels.includes(32)
        : state.maxLevelUnlocked >= ch.unlockLevel;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ch-card${unlocked ? '' : ' locked'}`;
      btn.innerHTML = `
        <div>
          <div class="ch-title">${ch.title}</div>
          <div class="ch-sub">${unlocked ? `${ch.scenes.length} voiced scenes • Tap to watch` : (ch.unlockLevel === 33 ? 'Beat Level 32 to unlock' : `Unlock at Level ${ch.unlockLevel}`)}</div>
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
    avatarCanvases = [];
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
    $('story-ch-tag').textContent = chapter.tag;
    $('story-ch-title').textContent = chapter.title;
    $('story-speaker').textContent = sc.speaker === 'leo' ? currentAvatarDef().name.toUpperCase() : sc.name.toUpperCase();
    $('story-text').textContent = sc.text;
    $('story-dots').innerHTML = chapter.scenes.map((_, i) => `<span class="s-dot${i === sceneIdx ? ' on' : ''}"></span>`).join('');
    $('btn-story-next').textContent = sceneIdx < chapter.scenes.length - 1 ? 'NEXT ▶' : 'LET\'S GO! ▶';
    AUDIO.speak(sc.text, { force: true, subtitle: false, voiceKey: sc.voiceKey });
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
    const ch = DATA.STORY_CHAPTERS.find((c) => c.unlockLevel === levelId);
    if (ch && !state.seenChapters.includes(ch.id)) {
      playStoryChapter(ch, () => startLevel(levelId));
    } else {
      startLevel(levelId);
    }
  }

  function openLifeHub() {
    AUDIO.unlock();
    AUDIO.sfxClick();
    mode = 'life';
    avatarCanvases = [];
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
        state.happy += t.happy;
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

  function startLevel(id) {
    AUDIO.unlock();
    AUDIO.sfxClick();
    avatarCanvases = [];
    const levelDef = DATA.LEVELS.find((l) => l.id === id) || DATA.LEVELS[0];
    isEndlessRun = false;
    endlessRunNewTrophies = [];
    currentLevel = levelDef.id;
    resetInputState();
    session = ENGINE.createSession(levelDef, state, { onEnd: handleLevelEnd });
    mode = 'playing';
    AUDIO.setPaused(false);
    $('hud-lvl-num').textContent = `L${levelDef.id}`;
    $('hud-lvl-name').textContent = levelDef.name;
    showOnly(null);
  }

  function startEndless() {
    AUDIO.unlock();
    AUDIO.sfxClick();
    avatarCanvases = [];
    if (typeof DATA.generateEndlessWave !== 'function') return;
    const wave1 = DATA.generateEndlessWave(1);
    isEndlessRun = true;
    currentLevel = 0;
    endlessStartBestWave = state.endlessBestWave || 0;
    endlessRunNewTrophies = [];
    resetInputState();
    session = ENGINE.createSession(wave1, state, {
      onEnd: handleLevelEnd,
      onWaveClear: handleEndlessWaveClear
    });
    mode = 'playing';
    AUDIO.setPaused(false);
    $('hud-lvl-num').textContent = 'W1';
    $('hud-lvl-name').textContent = `ENDLESS • BEST W${state.endlessBestWave || 0}`;
    showOnly(null);
    AUDIO.speak('Infinite Grind! No finish line, just pure calm domination!', {
      force: true,
      tag: 'ENDLESS',
      voiceKey: 'end_start',
      duration: 2800
    });
  }

  function handleEndlessWaveClear(info) {
    const waveCleared = Math.max(0, Math.floor(Number(info && info.waveCleared) || 0));
    const nextWave = Math.max(waveCleared + 1, Math.floor(Number(info && info.nextWave) || (waveCleared + 1)));
    if (nextWave > (state.endlessBestWave || 0)) state.endlessBestWave = nextWave;
    $('hud-lvl-num').textContent = `W${nextWave}`;
    $('hud-lvl-name').textContent = `ENDLESS • BEST W${Math.max(state.endlessBestWave || 0, waveCleared)}`;
    const trySilent = (tid) => {
      const tr = unlockTrophy(tid, { silent: true });
      if (tr) endlessRunNewTrophies.push(tr.name);
    };
    if (nextWave >= 3) trySilent('end_w3');
    if (info && info.isBossCleared && waveCleared >= 5) trySilent('end_w5');
    if (nextWave >= 10) trySilent('end_w10');
    persistSave();
  }

  function handleLevelEnd(res) {
    mode = 'result';
    const prevTier = currentTier();
    state.cash += res.total;
    state.totalDips = (state.totalDips || 0) + (res.dips || 0);
    let rankedUp = false;
    let newlyUnlockedAvatars = [];
    let pickObj = null;

    if (res.isEndless) {
      state.endlessRuns = (state.endlessRuns || 0) + 1;
      const wavesCleared = Math.max(0, Math.floor(Number(res.wavesCleared) || 0));
      const waveReached = Math.max(1, Math.floor(Number(res.waveReached) || (wavesCleared + 1)));
      const newWaveRec = waveReached > endlessStartBestWave;
      const celebrateRec = newWaveRec && wavesCleared >= 1;
      if (waveReached > (state.endlessBestWave || 0)) state.endlessBestWave = waveReached;
      state.endlessBestCash = Math.max(state.endlessBestCash || 0, res.total || 0);

      const newTrophies = endlessRunNewTrophies.slice();
      endlessRunNewTrophies = [];
      const tryTrophy = (tid) => { const tr = unlockTrophy(tid, { silent: true }); if (tr) newTrophies.push(tr.name); };
      if (waveReached >= 3) tryTrophy('end_w3');
      if (waveReached >= 10) tryTrophy('end_w10');
      if ((res.nearMisses || 0) >= 3) tryTrophy('smooth_op');
      if ((state.totalDips || 0) >= 6) tryTrophy('dip_sniper');

      pickObj = pickFromBag(DATA.LOSS_TITLES, 'lossBag', 'lossCount', 'loss');
      state.lossCount++;
      const titleLine = celebrateRec ? `NEW RECORD! ${pickObj.text}` : pickObj.text;

      if (celebrateRec) {
        AUDIO.sfxWin();
        AUDIO.vibrate([40, 30, 60, 30, 90]);
        AUDIO.speak(
          `New Endless record! Wave ${waveReached} reached with $${(res.total || 0).toLocaleString()} banked!`,
          { force: true, tag: 'NEW RECORD!', duration: 4000, voiceKey: 'end_record' }
        );
      } else {
        AUDIO.sfxLose();
        AUDIO.vibrate([90, 40, 120]);
        AUDIO.speak(
          `Endless run ended on Wave ${waveReached}! Cash banked — run it back!`,
          { force: true, tag: 'ENDLESS OVER', duration: 4000, voiceKey: 'end_gameover' }
        );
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
      badge.textContent = `ENDLESS • WAVE ${waveReached}`;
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
        <div class="r-stat"><span>Best Wave</span><strong>W${state.endlessBestWave || 0}</strong></div>
        <div class="r-stat"><span>Earned</span><strong>+$${(res.total || 0).toLocaleString()}</strong></div>
        <div class="r-stat"><span>Wallet</span><strong>$${state.cash.toLocaleString()}</strong></div>
      `;

      const primary = $('btn-result-primary');
      primary.textContent = '↺ RUN ENDLESS AGAIN';
      primary.onclick = () => startEndless();
      showOnly('result');
      return;
    }

    if (res.won) {
      pickObj = pickFromBag(DATA.WIN_TITLES, 'winBag', 'winCount', 'win');
      state.winCount++;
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
      res._newTrophies = newTrophies;
      AUDIO.sfxWin();
      AUDIO.vibrate([40, 30, 60, 30, 90]);
      AUDIO.speak(pickObj.text, { force: true, tag: 'WIN!', duration: 4000, voiceKey: pickObj.voiceKey });
    } else {
      pickObj = pickFromBag(DATA.LOSS_TITLES, 'lossBag', 'lossCount', 'loss');
      state.lossCount++;
      AUDIO.sfxLose();
      AUDIO.vibrate([90, 40, 120]);
      AUDIO.speak(pickObj.text, { force: true, tag: 'BROKE!', duration: 4000, voiceKey: pickObj.voiceKey });
    }
    persistSave();

    const newTier = currentTier();
    lastResult = { ...res, titleLine: pickObj.text, rankedUp, newTier, prevTier };

    const badge = $('result-badge');
    badge.className = `result-badge ${res.won ? 'win' : 'loss'}`;
    badge.textContent = res.won
      ? (res.levelId === 32 ? 'COSMIC CROWNED!' : `LEVEL ${res.levelId} CLEARED!`)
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
    if (res.won && res.levelId === 32) {
      banners.push(`👑 TRUE ENDING UNLOCKED • ${newTier.title}!`);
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
    if (res.won && res.levelId === 32) {
      primary.textContent = 'WATCH TRUE ENDING ▶';
      primary.onclick = () => {
        const ending = DATA.STORY_CHAPTERS.find((c) => c.id === 9);
        if (ending) playStoryChapter(ending, openTitle);
        else openTitle();
      };
    } else if (res.won && res.levelId < DATA.LEVELS.length) {
      primary.textContent = `NEXT: LEVEL ${res.levelId + 1} ▶`;
      primary.onclick = () => maybePlayStoryAndStart(res.levelId + 1);
    } else {
      primary.textContent = `↺ RETRY LEVEL ${res.levelId}`;
      primary.onclick = () => startLevel(res.levelId);
    }
    showOnly('result');
  }

  function pauseGame() {
    if (mode !== 'playing') return;
    mode = 'paused';
    AUDIO.setPaused(true);
    resetInputState();
    refreshPrefsButtons();
    const vi = $('voice-info');
    if (vi && AUDIO.getVoiceLabel) vi.textContent = AUDIO.getVoiceLabel();
    showOnly('pause');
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

    // Floating stick gently follows if thumb drags far away
    if (state.controls.mode === 'floating' && d > localR * 1.55) {
      const pull = (d - localR * 1.55) * scaleRatio;
      const nxPull = dx / d, nyPull = dy / d;
      const c = clampCtrlCenter('joy', touchJoy.originX + nxPull * pull, touchJoy.originY + nyPull * pull, false);
      touchJoy.originX = c.x;
      touchJoy.originY = c.y;
      positionCtrlAt('joy', c.x, c.y, false);
      dx = (e.clientX - touchJoy.originX) / scaleRatio;
      dy = (e.clientY - touchJoy.originY) / scaleRatio;
      d = Math.hypot(dx, dy);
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
      touchJoy.originX = c.x;
      touchJoy.originY = c.y;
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
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (mode === 'playing') {
      if ((k === ' ' || k === 'e') && !keys[k]) session && session.triggerFlex();
      if ((k === 'f' || k === 'k') && !keys[k]) {
        const inp = readInput();
        session && session.triggerDash(inp.x, inp.y);
      }
      if (k === 'escape' || k === 'p') pauseGame();
    } else if (mode === 'paused' && (k === 'escape' || k === 'p')) {
      resumeGame();
    } else if (mode === 'layout' && k === 'escape') {
      closeLayoutEditor();
    }
    keys[k] = true;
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
  $('btn-endless').addEventListener('click', startEndless);
  $('btn-open-avatars').addEventListener('click', openAvatars);
  $('btn-open-levels').addEventListener('click', openLevels);
  $('btn-open-life').addEventListener('click', openLifeHub);
  $('btn-open-story').addEventListener('click', openChapters);
  $('btn-title-layout').addEventListener('click', () => openLayoutEditor('title'));
  $('btn-edit-controls').addEventListener('click', () => openLayoutEditor('pause'));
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
  $('btn-resume').addEventListener('click', () => { AUDIO.sfxClick(); resumeGame(); });
  $('btn-restart').addEventListener('click', () => (isEndlessRun ? startEndless() : startLevel(currentLevel)));
  $('btn-menu').addEventListener('click', () => { AUDIO.sfxClick(); openTitle(); });
  $('btn-result-life').addEventListener('click', openLifeHub);
  $('btn-result-levels').addEventListener('click', openLevels);
  $('btn-quick-mute').addEventListener('click', () => {
    AUDIO.unlock();
    const anyOn = state.prefs.sfx || state.prefs.music;
    state.prefs.sfx = !anyOn; state.prefs.music = !anyOn;
    AUDIO.setPrefs(state.prefs); persistSave(); refreshPrefsButtons();
    if (state.prefs.sfx) AUDIO.sfxClick();
  });
  $('tog-sfx').addEventListener('click', () => togglePref('sfx'));
  $('p-tog-sfx').addEventListener('click', () => togglePref('sfx'));
  $('tog-music').addEventListener('click', () => togglePref('music'));
  $('p-tog-music').addEventListener('click', () => togglePref('music'));
  $('tog-voice').addEventListener('click', () => togglePref('voice'));
  $('p-tog-voice').addEventListener('click', () => togglePref('voice'));
  $('btn-voice-style').addEventListener('click', cycleVoiceStyle);
  $('btn-test-voice').addEventListener('click', () => {
    AUDIO.unlock(); AUDIO.vibrate(12);
    const vi = $('voice-info');
    if (vi) vi.textContent = AUDIO.getVoiceLabel();
    AUDIO.speak('No more robot voice! Stay calm, take it slow, and stack that cash.', { force: true, tag: 'STUDIO VOICE', voiceKey: 'voice_test' });
  });
  document.querySelectorAll('.btn, .icon-btn').forEach((el) => el.addEventListener('click', () => AUDIO.vibrate(10)));

  // ---- Main Render Loop ----
  function updateHud() {
    if (!session) return;
    const h = session.getHud();
    if (h.isEndless && h.wave) {
      const wLabel = `W${h.wave}`;
      if ($('hud-lvl-num').textContent !== wLabel) $('hud-lvl-num').textContent = wLabel;
    }
    $('hud-cash').textContent = (state.cash + (h.runCash || 0)).toLocaleString();
    $('hud-hp').textContent = '❤️'.repeat(h.hp) + '🖤'.repeat(Math.max(0, h.maxHp - h.hp));
    const rf = $('rush-fill');
    rf.style.width = `${h.rush}%`;
    rf.classList.toggle('warn', h.rush >= 45 && h.rush < 72);
    rf.classList.toggle('danger', h.rush >= 72);
    $('rush-pct').textContent = `${h.rush}%`;
    $('chill-indicator').classList.toggle('hidden', !h.inChill);
    const flexBtn = $('btn-flex');
    const ready = h.flex >= 100;
    flexBtn.classList.toggle('ready', ready);
    $('flex-lbl').textContent = ready ? 'FLEX!' : `${h.flex}%`;
    $('flex-ring-arc').style.strokeDashoffset = String(258 * (1 - h.flex / 100));
    $('btn-dash').classList.toggle('cooling', !h.dashReady);
    const holdBtn = $('btn-hold');
    if (holdBtn) {
      holdBtn.classList.toggle('perfect', !!h.perfectHold);
      holdBtn.classList.toggle('zen-low', (h.zen != null && h.zen < 35) && !h.zenBroken);
      holdBtn.classList.toggle('zen-broken', !!h.zenBroken);
      const hLbl = holdBtn.querySelector('.act-lbl');
      if (hLbl) hLbl.textContent = h.zenBroken ? 'RECH.' : h.perfectHold ? 'PARRY!' : (h.holding && h.zen != null ? `ZEN ${h.zen}` : 'HOLD');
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
    if (mode === 'title') {
      tCtx.clearRect(0, 0, 260, 128);
      const tg = tCtx.createLinearGradient(0, 0, 0, 128);
      tg.addColorStop(0, '#cfc9b5'); tg.addColorStop(0.68, '#ebe0c9'); tg.addColorStop(1, '#c9b796');
      tCtx.fillStyle = tg; tCtx.fillRect(0, 0, 260, 128);
      if (ART.drawDistantFoliage) {
        ART.drawDistantFoliage(tCtx, 38, 76, 0.72, 'rgba(95,111,76,0.45)', 'rgba(124,154,114,0.4)');
        ART.drawDistantFoliage(tCtx, 224, 74, 0.78, 'rgba(95,111,76,0.45)', 'rgba(124,154,114,0.4)');
      }
      tCtx.fillStyle = '#b89f7d'; tCtx.fillRect(0, 96, 260, 32);
      tCtx.strokeStyle = ART.INK; tCtx.lineWidth = 1.8;
      tCtx.beginPath(); tCtx.moveTo(0, 96); tCtx.lineTo(260, 96); tCtx.stroke();
      tCtx.fillStyle = '#e8b949'; tCtx.strokeStyle = ART.INK; tCtx.lineWidth = 2;
      for (const [cx, cy, ph] of [[42, 48, 0], [218, 44, 1.5], [76, 78, 2.3], [186, 80, 0.9]]) {
        const yy = cy + Math.sin(animTime * 2.8 + ph) * 4;
        tCtx.beginPath(); tCtx.arc(cx, yy, 9.2, 0, Math.PI * 2); tCtx.fill(); tCtx.stroke();
        tCtx.fillStyle = '#4a3322'; tCtx.font = '700 10.5px Georgia, serif'; tCtx.textAlign = 'center'; tCtx.textBaseline = 'middle';
        tCtx.fillText('$', cx, yy + 0.8); tCtx.fillStyle = '#e8b949';
      }
      ART.drawPlayer(
        tCtx,
        { x: 130, y: 78, vx: 0, speedNow: 0, holding: false, rush: 0, invuln: 0 },
        tier,
        animTime,
        { scale: 1.48, dripTier: state.upgrades.drip || 0, avatarId, noBlink: true }
      );
      if (ART.applyPaperOverlay) ART.applyPaperOverlay(tCtx, 0, 0, 260, 128, false, 0.72);
    } else if (mode === 'avatars') {
      for (const item of avatarCanvases) {
        const c = item.ctx;
        c.clearRect(0, 0, 136, 96);
        const ag = c.createLinearGradient(0, 0, 0, 96);
        if (item.unlocked) { ag.addColorStop(0, '#f2e8d2'); ag.addColorStop(1, '#dfd0b2'); }
        else { ag.addColorStop(0, '#ded8cc'); ag.addColorStop(1, '#c7bfb0'); }
        c.fillStyle = ag; c.fillRect(0, 0, 136, 96);
        ART.drawPlayer(
          c,
          { x: 68, y: 58, vx: 0, speedNow: state.avatar === item.id ? 36 : 0, holding: false, rush: 0, invuln: 0 },
          tier,
          animTime,
          { scale: 1.24, dripTier: state.upgrades.drip || 0, avatarId: item.id, noBlink: true }
        );
        if (ART.applyPaperOverlay) ART.applyPaperOverlay(c, 0, 0, 136, 96, false, 0.6);
        if (!item.unlocked) {
          c.save();
          c.fillStyle = 'rgba(42, 33, 27, 0.62)';
          c.fillRect(4, 4, 36, 18);
          c.fillStyle = '#f6efe0';
          c.font = '700 9.5px Georgia, serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('LOCK', 22, 13.5);
          c.restore();
        }
      }
    } else if (mode === 'life') {
      ART.drawLifeDiorama(lCtx, 380, 155, state, tier, animTime);
    } else if (mode === 'story' && activeStory) {
      const sc = activeStory.chapter.scenes[activeStory.sceneIdx];
      ART.drawStoryPortrait(sCtx, 320, 170, sc.speaker, sc.mood, tier, animTime, avatarId);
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

  function loop(ts) {
    if (!lastFrameTs) lastFrameTs = ts;
    const dt = Math.min(0.05, (ts - lastFrameTs) / 1000);
    lastFrameTs = ts;
    animTime += dt;
    if (mode === 'playing' && session) {
      session.update(dt, readInput());
      session.render(gCtx, canvasW, canvasH);
      updateHud();
    } else if ((mode === 'paused' || mode === 'layout') && session) {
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
