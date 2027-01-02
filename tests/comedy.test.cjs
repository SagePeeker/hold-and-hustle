'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
global.self = global.window = global;
for (const module of ['data','voice_manifest','comedy']) require('../web/'+module+'.js');
const {next,all} = HH_COMEDY;
const state = () => ({winCount:100, prefs:{voiceFrequency:'normal',voiceStyle:'tts'}});

test('All 88 lines use unique offline MP3s and match their transcripts',()=>{
  assert.equal(all.length,88);
  assert.equal(new Set(all.map(q => q.text)).size,88);
  assert.equal(new Set(all.map(q => HH_VOICE_MANIFEST.byKey[q.voiceKey])).size,88);
  assert.equal(all.filter(q=>q.voiceKey.startsWith('quip_')).length,12);
  for (const q of all) {
    const file=HH_VOICE_MANIFEST.byKey[q.voiceKey];
    assert.match(file,/^voice\/[a-z0-9_]+\.mp3$/);
    assert.ok(fs.statSync(path.resolve(__dirname,'../web',file)).size>3000,file);
    assert.equal([q.text,q.extra].filter(Boolean).join(' '),HH_VOICE_MANIFEST.transcripts[q.voiceKey]);
    assert.ok(q.tag && q.text);
  }
});
test('All regular lines rotate without requiring device narration',()=>{
  for (const won of [true,false]) {
    const s=state(),seen=new Set();
    s.prefs.voiceStyle='studio';
    for (let n=0;n<120;n++) seen.add(next(s,{won}).voiceKey);
    assert.ok(seen.has(won?'vo_leo_11':'vo_leo_12'));
    assert.equal(seen.size,won?25:24);
  }
});
test('Seven voices introduce nine fights and announce their new second phases',()=>{
  const cues=new Set(),roles=new Set();
  for(const level of HH_DATA.LEVELS.filter(l=>l.isBoss)) {
    const first=HH_COMEDY.battle(level), second=HH_COMEDY.battle(level,true);
    assert.equal(first.speaker,'boss'+level.id);
    assert.equal(first.tag.toUpperCase(),level.bossLabel);
    assert.equal(first.speaker,second.speaker);
    roles.add(first.voiceKey.split('_')[1]);
    cues.add(first.voiceKey);
    cues.add(second.voiceKey);
  }
  assert.equal(cues.size,18);
  assert.equal(roles.size,7);
  assert.equal(HH_COMEDY.battle(HH_DATA.LEVELS[0]),null);
});
test('The first ordinary win after upgrade has the chip joke even with an old win count',()=>{
  const s=state();
  s.comedy={spy:true}; // Already read the text in v9
  s.prefs.voiceFrequency='off';
  assert.equal(next(s,{won:true}),null);
  s.prefs.voiceFrequency='normal';
  next(s,{won:false});
  next(s,{won:true,boss:20});
  const line=next(s,{won:true});
  assert.equal(line.text,'No spy is taking this!');
  assert.match(line.extra,/graphics card/);
  const loaded=JSON.parse(JSON.stringify(s));
  for(let i=0;i<80;i++) assert.notEqual(next(loaded,{won:true}).text,line.text);
});
test('Rare spaces out results, Off leaves the sequence alone, and all boss taunts rotate on retries',()=>{
  const s=state();
  s.prefs.voiceFrequency='rare';
  const reactions=new Set();
  for(const {id} of HH_DATA.LEVELS.filter(l=>l.isBoss)) {
    const line = next(s,{won:false,boss:id});
    assert.ok(line.auto);
    assert.equal(line.speaker,'boss'+id);
    reactions.add(line.text);
    const retry=next(s,{won:false,boss:id});
    assert.equal(retry.auto,false);
    assert.ok(retry.voiceKey.startsWith('quip_loss_'));
  }
  assert.equal(reactions.size,9);
});
test('Seven named waves cycle through the roster with the matching campaign art',()=>{
  const roster=HH_DATA.LEVELS.filter(l=>l.isBoss&&!l.rematch);
  for (let i=0;i<14;i++) {
    const w=HH_DATA.generateEndlessWave((i+1)*5,333);
    const boss=roster[i%7];
    assert.equal(w.bossStyle,boss.bossStyle);
    assert.equal(HH_COMEDY.battle(w),HH_COMEDY.battle(boss));
    assert.equal(w.enemies[0].style,boss.bossStyle);
    assert.equal(w.bossLabel,boss.bossLabel);
    assert.ok(w.theme && w.chillZones[0].label && w.obstacles[0].label);
    assert.ok(!/Dragon/i.test(w.bossLabel)||boss.id===10);
  }
});
