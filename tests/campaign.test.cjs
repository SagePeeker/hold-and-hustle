'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
window.HH_AUDIO = new Proxy({}, { get: () => () => {} });
for (const file of ['data', 'runs', 'expansion', 'signatures', 'combat', 'engine']) require('../web/' + file + '.js');

const { LEVELS, STORY_CHAPTERS, BONUS_CHAPTERS, LIFE_UPGRADES } = HH_DATA;
const newLevels = LEVELS.slice(32);

test('campaign retains 12 voiced chapters and the L48 ending, then adds two encore maps', () => {
  assert.equal(LEVELS.length, 56);
  assert.equal(STORY_CHAPTERS.length, 13);
  assert.equal(STORY_CHAPTERS.at(-1).unlockLevel, 49);
  assert.deepEqual(BONUS_CHAPTERS.map(c => [c.id,c.unlockLevel,c.bonus]), [[13,49,true],[14,53,true]]);
  const keys = new Set();
  STORY_CHAPTERS.forEach((chapter, i) => {
    assert.equal(chapter.id, i + 1);
    assert.equal(chapter.unlockLevel, i * 4 + 1);
    assert.equal(chapter.scenes.length, 3);
    for (const scene of chapter.scenes) {
      assert.ok(scene.text && scene.voiceKey && !keys.has(scene.voiceKey));
      keys.add(scene.voiceKey);
    }
  });
  LEVELS.forEach((level, i) => {
    assert.equal(level.id, i + 1);
    assert.equal(level.chapter, Math.floor(i / 4) + 1);
  });
  assert.equal(new Set(newLevels.map(l => l.theme.propType)).size, 6);
  assert.equal(new Set(newLevels.filter(l => l.isBoss).map(l => l.bossStyle)).size, 6);
  assert.equal(new Set(newLevels.map(l => HH_COMBAT.trap(l))).size, 10);
  for (const [id,prior,award] of [[52,20,'time_keeper'],[56,32,'polar_star']]) {
    const level = LEVELS[id-1];
    assert.equal(level.bossStyle, LEVELS[prior-1].bossStyle);
    assert.ok(level.enemies.find(e => e.type === 'dragon').rematch);
    assert.ok(HH_DATA.TROPHIES.some(t => t.id === award));
  }
});

const routes = require('./routes.cjs');

// Observe position through the director's real host. Drive the player exclusively
// with stick, HOLD and Flex inputs. Campaign progress permits a full lifestyle kit.
let host;
const create = HH_COMBAT.create;
HH_COMBAT.create = (def, h) => {
  host = h;
  return create(def, h);
};
const upgrades = Object.fromEntries(LIFE_UPGRADES.map(u => [u.id,6]));

test('minute hand banks a HOLD or charges Rush exactly once per sweep, with fresh state on restart', () => {
  const level = LEVELS[48];
  const d = level.dials[0];
  for (const hz of [30,60,120]) {
    for (const mode of ['hold','walk','dash']) {
      HH_ENGINE.createSession(level, { upgrades }, { onEnd(){} });
      const { player: p } = host;
      const floor = HH_EXPANSION.create(level, host);
      const distance = 78;
      p.x = d.x + distance*Math.cos(d.phase);
      p.y = d.y + distance*Math.sin(d.phase);
      p.holding = mode === 'hold';
      p.dashTimer = mode === 'dash' ? .2 : 0;
      p.invuln = 0;
      p.flexCharge = 0;
      p.rush = 50;
      for (let i=0; i<hz*.2; i++) floor.tick(1/hz);
      assert.equal(p.flexCharge, mode === 'hold' ? 42 : 0);
      assert.equal(p.rush, mode === 'hold' ? 15 : mode === 'dash' ? 50 : 82);
    }
  }
});

test('only two distinct moving stars within five seconds grant a shield and Flex', () => {
  const level = LEVELS[52];
  for (const delay of [1, 5.2]) {
    HH_ENGINE.createSession(level, { upgrades }, { onEnd(){} });
    const { player:p } = host;
    const floor = HH_EXPANSION.create(level,host);
    p.invuln = p.flexCharge = 0;
    function step(t, index) {
      const track = level.tracks[index];
      p.x = track ? 210 + track.span * Math.sin(t*track.speed + track.phase) : 210;
      p.y = track ? track.y : 100;
      floor.tick(1/60);
    }
    step(1/60,0);
    step(2/60,null);
    step(3/60,0);
    assert.equal(p.flexCharge,0);
    for (let i=4; i<delay*60; i++) step(i/60,null);
    step(delay,1);
    assert.equal(p.flexCharge,delay < 5 ? 55 : 0);
    assert.equal(p.invuln,delay < 5 ? 3 : 0);
    if (delay < 5) {
      step(delay+1/60,0);
      step(delay+2/60,1);
      assert.equal(p.flexCharge,55, 'a spent pair cannot be farmed immediately');
    }
  }
});

test('moving hands and star tracks have clear space throughout their travel', () => {
  for (const level of LEVELS.slice(48)) {
    for (const o of level.obstacles) {
      for (const d of level.dials || []) {
        const x = Math.min(o.x+o.w,Math.max(o.x,d.x));
        const y = Math.min(o.y+o.h,Math.max(o.y,d.y));
        assert.ok(Math.hypot(d.x-x,d.y-y) > d.r+20, 'clock blocked by ' + o.label);
      }
      for (const s of level.tracks || []) {
        assert.ok(s.y < o.y-22 || s.y > o.y+o.h+22, 'star blocked by ' + o.label);
      }
    }
  }
});

for (const id of [10, 20, 32]) {
  const level = LEVELS.find(l => l.id === id);
  test('L' + id + ' · Boss practice clears ' + level.name + ' at 30, 60 and 120 Hz', () => {
    assert.ok(level.isBoss && level.enemies.some(e => e.type === 'dragon'));
    const route = routes(level);
    for (const hz of [30,60,120]) playThrough(level, route, hz, LEVELS.length);
  });
}
for (const level of newLevels) {
  test('L' + level.id + ' · reachable pickups and playable route through ' + level.name, () => {
    const route = routes(level);
    for (const [x,y] of [[210,level.height-72], ...level.coins, ...level.dips, ...level.heals,
        ...level.chillZones.map(c => [c.x,c.y])]) {
      const cell = route(x,y);
      assert.ok(cell && Math.hypot(cell.x-x,cell.y-y) < 16, 'blocked at ' + [x,y]);
    }
    const dragon = level.enemies.find(e => e.type === 'dragon');
    assert.equal(!!dragon, level.id % 4 === 0);
    if (dragon) assert.equal(dragon.style, level.bossStyle);
    for (const hz of [30,60,120]) playThrough(level, route, hz);
  });
}

function playThrough(level, route, hz, maxLevelUnlocked = level.id) {
  let result;
  const session = HH_ENGINE.createSession(level, { upgrades, maxLevelUnlocked, avatar:'leo' },
    { onEnd: value => { result = value; } });
  const p = host.player;
  const boss = host.enemies.find(e => e.type === 'dragon');
  for (let i = 0; i < 90*hz && !result; i++) {
    const fight = boss && !boss.dead && p.y < 405;
    let target = route(p.x,p.y);
    assert.ok(target, 'stuck at ' + [p.x,p.y]);
    for (let n = 0; n < 5 && target.next; n++) target = target.next;
    if (fight) target = { x:210, y:354 };
    const dx = target.x - p.x, dy = target.y - p.y;
    const k = 0.75 / Math.max(24, Math.hypot(dx,dy));
    if (p.flexCharge >= 100 && (!boss || fight)) session.triggerFlex();
    session.update(1/hz, { x:dx*k, y:dy*k, hold:!!fight && (i*60/hz) % 72 < 40 });
  }
  assert.ok(result && result.won && result.total >= level.reward,
    hz + ' Hz stopped at ' + [p.x,p.y] + ', HP ' + p.hp + ', dragon HP ' + (boss && boss.hp));
  assert.equal(session.getHud().elapsed, result.elapsed);
  if (boss) assert.ok(boss.dead && boss.hp === 0);
}
