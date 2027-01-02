'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Verify timing and mixer decisions without opening an audio device or requiring a browser.
function setup(protocol = 'file:') {
  const state = {
    now: 0, timers: new Set(), gains: [], notes: [], voices: [], plays: [], buffers: 0,
    filters: [], compressors: [], media: []
  };
  const param = () => ({
    value: 0, setValueAtTime(n) { this.value = n; }, setTargetAtTime(n) { this.value = n; },
    exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}
  });
  const node = () => ({ connect() {}, stop() {}, start() {}, frequency: param() });
  class AudioContext {
    constructor() { this.state = 'running'; this.sampleRate = 48000; state.ctx = this; }
    get currentTime() { return state.now / 1000; }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
    resume() { this.state = 'running'; return Promise.resolve(); }
    createGain() { const gain = param(); state.gains.push(gain); return { ...node(), gain }; }
    createBuffer(channels, length) {
      state.buffers++;
      return { getChannelData: () => new Float32Array(length) };
    }
    createOscillator() {
      return { ...node(), start() { state.notes.push(this.frequency.value); } };
    }
    createBufferSource() { return node(); }
    createBiquadFilter() {
      const filter = { ...node(), Q: param(), gain: param() };
      state.filters.push(filter);
      return filter;
    }
    createDynamicsCompressor() {
      const compressor = { ...node(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() };
      state.compressors.push(compressor);
      return compressor;
    }
    createMediaElementSource(element) { state.media.push(element); return node(); }
  }
  class Audio {
    constructor() { state.voices.push(this); }
    play() { this.paused = false; state.plays.push(this.src); return Promise.resolve(); }
    pause() { this.paused = true; }
  }
  const context = vm.createContext({
    Audio, window: { AudioContext }, location: { protocol }, performance: { now: () => state.now },
    document: { hidden: false, addEventListener(event, handler) { this[event] = handler; } },
    setTimeout(fn, ms) { fn.delay = ms; state.timers.add(fn); return fn; }, clearTimeout(fn) { state.timers.delete(fn); }
  });
  context.self = context.window;
  for (const file of ['voice_manifest.js', 'audio.js']) {
    const source = fs.readFileSync(path.join(__dirname, '../web', file), 'utf8');
    vm.runInContext(source, context, { filename: file });
  }
  return Object.assign(state, {
    audio: context.window.HH_AUDIO, document: context.document,
    manifest: context.window.HH_VOICE_MANIFEST, window: context.window
  });
}

test('opening title and starting muted leave device audio idle', () => {
  const s = setup();
  s.audio.setPrefs({ musicVolume: 0.5 });
  s.audio.setMood('menu');
  s.audio.setPaused(false);
  s.audio.stopSpeech();
  s.audio.sfxCoin();
  s.audio.speak('Respect the aura.', { force: true });
  s.audio.setPrefs({ music: false, sfx: false, voice: false });
  s.audio.unlock();
  assert.equal(s.ctx, undefined);
  assert.equal(s.voices.length, 0);
  assert.equal(s.timers.size, 0);
});

test('mix is independent and ducking restores the selected level', () => {
  const s = setup();
  s.audio.setPrefs({ musicVolume: 0.5, sfxVolume: 0.25, voiceVolume: 0.8 });
  s.audio.unlock();
  const [, music, effects] = s.gains;
  assert.equal(music.value, 0.12);
  assert.equal(effects.value, 0.18);
  s.audio.playEvent('duo');
  assert.equal(s.voices[0].volume, 0.8);
  assert.equal(music.value, 0.055);
  s.audio.setPrefs({ voiceVolume: 0.2, sfx: false });
  assert.equal(s.voices[0].volume, 0.2);
  assert.equal(effects.value, 0);
  s.audio.setPrefs({ voice: false });
  assert.equal(s.voices[0].paused, true);
  assert.equal(music.value, 0.12);
  s.audio.setPaused(true);
  s.audio.setPrefs({ musicVolume: 1 });
  assert.equal(music.value, 0);
  assert.equal(s.timers.size, 0);
  s.audio.setPaused(false);
  assert.equal(music.value, 0.24);
  assert.equal(s.timers.size, 1);
});

test('voice preview works when paused without restarting music', () => {
  const s = setup();
  s.audio.unlock();
  s.audio.setPaused(true);
  s.audio.speak('Listen!', { force: true, voiceKey: 'voice_test' });
  assert.deepEqual(s.plays, ['voice/voice_test.mp3']);
  assert.equal(s.voices[0].paused, false);
  assert.equal(s.gains[1].value, 0);
  s.voices[0].onended();
  assert.equal(s.gains[1].value, 0);
  assert.equal(s.timers.size, 0);
});

test('streamed reactions observe cooldown, stale callbacks and mute', () => {
  const s = setup('https:');
  s.audio.unlock();
  s.audio.playEvent('debt');
  const oldEnd = s.voices[0].onended;
  s.now = 5800;
  s.audio.playEvent('duo'); // playback is still active
  oldEnd();
  s.audio.playEvent('debt'); // repeat guard
  s.audio.playEvent('signature');
  oldEnd(); // late completion of older clip
  s.now = 6200;
  s.audio.speak('Big status energy right there!', { minGap: 1 });
  assert.deepEqual(s.plays, ['voice/dip_2.mp3', 'voice/flex_4.mp3']);
  assert.equal(s.voices.length, 1);
  assert.equal(s.gains[1].value, 0.11);
  s.audio.setPrefs({ voiceVolume: 0 });
  assert.equal(s.voices[0].paused, true);
  assert.equal(s.gains[1].value, 0.24);
});

test('combos, boss, parry pitch and reused noise bed respond without timer leaks', () => {
  const s = setup();
  s.audio.unlock();
  s.audio.unlock();
  const groove = s.gains[3], pressure = s.gains[4];
  assert.equal(groove.value, 0);
  assert.equal(pressure.value, 0);
  s.audio.setTension(0, 5, true);
  assert.equal(groove.value, 1);
  assert.equal(pressure.value, 1);
  for (let i = 0; i < 100; i++) {
    s.now += 60;
    assert.equal(s.timers.size, 1);
    [...s.timers][0]();
  }
  s.audio.sfxParry(1);
  const pitch = s.notes.at(-2);
  s.audio.sfxParry(2);
  assert.ok(s.notes.at(-2) > pitch);
  s.audio.sfxDash();
  assert.equal(s.buffers, 1);
  s.document.hidden = true;
  s.document.visibilitychange();
  assert.equal(s.ctx.state, 'suspended');
  assert.equal(s.timers.size, 0);
});

test('Android assets stay native, while web dialogue uses one reusable EQ and compressor', () => {
  for (const protocol of ['file:', 'https:']) {
    const s = setup(protocol);
    s.audio.unlock();
    for (const voiceKey of ['story_1_1', 'story_1_2', 'story_1_3']) {
      s.audio.speak('Story', { voiceKey });
      assert.equal(s.gains[1].value, 0.09);
      assert.ok(s.filters[0].gain.value < 0);
    }
    const web = protocol === 'https:';
    assert.equal(s.plays.length, 3);
    assert.equal(s.voices.length, 1);
    assert.equal(s.media.length, web ? 1 : 0);
    assert.equal(s.compressors.length, web ? 1 : 0);
    if (web) {
      assert.ok(s.compressors[0].ratio.value > 1 && s.compressors[0].ratio.value < 2);
      assert.ok(s.filters.some(f => f.type === 'highshelf' && f.gain.value < 0));
    }
    s.voices[0].onended();
    assert.equal(s.filters[0].gain.value, 0);
    assert.equal(s.gains[1].value, 0.24);
  }
});

test('a missing browser DSP implementation falls back to ordinary media playback', () => {
  const s = setup('https:');
  s.audio.unlock();
  s.ctx.createMediaElementSource = () => { throw new Error('Unavailable'); };
  s.audio.setPrefs({ voiceVolume: 0.6 });
  s.audio.speak('Voice test', { voiceKey: 'voice_test' });
  assert.equal(s.voices.at(-1).volume, 0.6);
  assert.deepEqual(s.plays, ['voice/voice_test.mp3']);
});

test('rare and off limit quips while story speaker keys override duplicate dialogue', () => {
  const s = setup();
  s.audio.unlock();
  s.audio.setPrefs({ voiceFrequency: 'rare' });
  s.audio.speak('Respect the aura.');
  s.voices[0].onended();
  s.now = 13999;
  s.audio.speak('Diamond hands, baby!');
  assert.equal(s.plays.length, 1);
  s.now = 14000;
  s.audio.speak('Diamond hands, baby!');
  s.voices[0].onended();
  s.now = 30000;
  s.audio.speak('Respect the aura.');
  assert.equal(s.plays.length, 2); // repeats tracked across intervening quips
  s.audio.setPrefs({ voiceFrequency: 'off' });
  s.now = 90000;
  s.audio.playEvent('duo');
  assert.equal(s.plays.length, 2);
  for (const chapter of ['9b', '10', '11', '12', '13']) {
    const key = 'story_' + chapter + '_2';
    const path = 'voice/' + key + '.mp3';
    s.manifest.byKey[key] = path;
    s.audio.speak('Respect the aura.', { voiceKey: key, subtitle: false });
    assert.equal(s.plays.at(-1), path);
  }
  s.audio.speak('Respect the aura.', { voiceKey: 'story_missing' });
  assert.equal(s.plays.length, 7);
});

test('captions follow media duration, survive mute and clear on preference changes or navigation', () => {
  const s = setup();
  s.audio.setPrefs({ music: false });
  s.audio.unlock();
  const captions = [];
  s.audio.setSubtitleListener(text => captions.push(text));
  s.manifest.transcripts = { voice_test: 'Exact recorded line' };
  s.audio.speak('Button label', { voiceKey: 'voice_test', force: true });
  assert.equal(captions.at(-1), 'Exact recorded line');
  const oldTimer = [...s.timers][0];
  Object.assign(s.voices[0], { currentTime: 0, duration: 6 });
  s.voices[0].onplaying();
  assert.equal(s.timers.size, 1);
  assert.ok([...s.timers][0].delay >= 6000);
  s.audio.setPrefs({ voice: false });
  assert.equal(captions.at(-1), 'Exact recorded line');
  s.audio.speak('Muted line', { force: true });
  oldTimer();
  assert.equal(captions.at(-1), 'Muted line');
  s.audio.setPrefs({ subtitles: false });
  assert.equal(captions.at(-1), '');
  s.audio.speak('Suppressed', { force: true });
  assert.equal(captions.at(-1), '');
  s.audio.setPrefs({ subtitles: true });
  s.audio.speak('Leaving', { force: true });
  s.audio.stopSpeech();
  assert.equal(captions.at(-1), '');
  assert.equal(s.timers.size, 0);
});

test('missing studio scenes stay text-only until the offline fallback is enabled', () => {
  const s = setup();
  const calls = [];
  s.window.AndroidBridge = { speakAtVolume(...args) { calls.push(args); }, stopSpeech() {} };
  s.audio.unlock();
  s.audio.speak('Intro', { voiceKey: 'story_1_1' });
  assert.equal(s.audio.hasClip('Intro', 'story_1_1'), true);
  const voiceKey = 'story_unrecorded';
  assert.equal(s.audio.hasClip('Respect the aura.', voiceKey), false);
  s.audio.speak('Respect the aura.', { voiceKey, speaker: 'leo', subtitle: false });
  assert.equal(s.voices[0].paused, true);
  assert.equal(calls.length, 0);
  s.audio.setPrefs({ voiceStyle: 'tts', voiceVolume: 0.45 });
  for (const speaker of ['narrator', 'leo', 'maya', 'mom', 'boss', 'brokely']) {
    s.audio.speak('A new line', { voiceKey, speaker, subtitle: false });
  }
  assert.equal(new Set(calls.map(c => c[1])).size, 6);
  assert.equal(new Set(calls.map(c => c[2])).size, 6);
  assert.ok(calls.every(c => c[3] === 0.45));
  s.audio.speak('Intro', { voiceKey: 'story_1_1' });
  assert.equal(s.plays.length, 2);
  assert.equal(calls.length, 6);
});

test('browser TTS picks deterministic local English voices and cancels delayed enumeration', () => {
  const s = setup('https:');
  const spoken = [];
  const voices = [
    { lang: 'en-US', name: 'Cloud', localService: false },
    { lang: 'fr-FR', name: 'French', localService: true }
  ];
  let changed;
  s.window.speechSynthesis = {
    getVoices: () => voices, speak(u) { spoken.push(u); }, cancel() {},
    addEventListener(_, fn) { changed = fn; }, removeEventListener() { changed = null; }
  };
  s.window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  s.audio.unlock();
  s.audio.setPrefs({ voiceStyle: 'tts', voiceFrequency: 'off' });
  const opts = { voiceKey: 'story_unrecorded', speaker: 'leo' };
  s.audio.speak('No English local voice', opts);
  assert.equal(spoken.length, 0);
  const lateCallback = changed;
  s.audio.stopSpeech();
  assert.equal(changed, null);
  s.audio.speak('Second page', opts);
  voices.push({ name: 'Barbara', lang: 'en-US', localService: true },
    { name: 'Albert', lang: 'en-US', localService: true },
    { name: 'Alice', lang: 'en-GB', localService: true });
  lateCallback();
  assert.equal(spoken.length, 0);
  changed();
  assert.equal(spoken[0].text, 'Second page');
  assert.equal(spoken[0].voice.name, 'Barbara');
  voices.reverse();
  s.audio.speak('Next', opts);
  assert.equal(spoken[1].voice.name, 'Barbara');
  s.audio.speak('A new speaker', { ...opts, speaker: 'narrator' });
  assert.equal(spoken[2].voice.name, 'Albert');
  assert.equal(spoken[2].lang, 'en-US');
  s.audio.setPrefs({ voiceStyle: 'studio' });
  assert.equal(s.gains[1].value, 0.24);
});

test('all campaign scenes use their matching take or the exact scene text and speaker', () => {
  const s = setup();
  const context = vm.createContext({ window: {} });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../web/data.js'), 'utf8'), context);
  const speech = [];
  s.window.AndroidBridge = { speakAtVolume(...args) { speech.push(args); }, stopSpeech() {} };
  s.audio.setPrefs({ voiceStyle: 'tts' });
  s.audio.unlock();
  const chapters = context.window.HH_DATA.STORY_CHAPTERS;
  assert.ok(chapters.some(c => c.id === 13));
  const voices = new Map();
  for (const chapter of chapters) {
    for (const { voiceKey, text, speaker } of chapter.scenes) {
      const calls = speech.length + s.plays.length;
      s.audio.speak(text, { speaker, voiceKey, subtitle: false });
      assert.equal(speech.length + s.plays.length, calls + 1);
      if (s.manifest.byKey[voiceKey]) {
        assert.equal(s.plays.at(-1), s.manifest.byKey[voiceKey]);
        assert.ok(fs.existsSync(path.join(__dirname, '../web', s.plays.at(-1))));
      } else {
        assert.ok(chapter.id >= 9, 'the first eight chapters have studio recordings');
        const [line, pitch, rate] = speech.at(-1);
        assert.equal(line, text);
        if (voices.has(speaker)) assert.deepEqual(voices.get(speaker), [pitch, rate]);
        voices.set(speaker, [pitch, rate]);
      }
    }
  }
});

test('vibration has a switch independent of voice and music', () => {
  const s = setup();
  const patterns = [];
  s.window.AndroidBridge = { vibrate:value => patterns.push(value) };
  s.audio.setPrefs({ haptics:false });
  s.audio.vibrate(12);
  s.audio.setPrefs({ haptics:true, voice:false, music:false });
  s.audio.vibrate([20,40,60]);
  assert.deepEqual(patterns,['20,40,60']);
});
