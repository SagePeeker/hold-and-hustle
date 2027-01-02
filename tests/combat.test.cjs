'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
window.HH_ACCESS = { reduceMotion:false, highContrast:false };
window.HH_AUDIO = new Proxy({}, { get: () => () => {} });
for (const file of ['data', 'bosses', 'art', 'runs', 'signatures', 'expansion', 'combat', 'engine']) require('../web/' + file + '.js');

// Capture the engine-to-director interface without adding cheat APIs to production sessions.
let host, combat;
const create = HH_COMBAT.create;
HH_COMBAT.create = (def, h) => {
  host = h;
  combat = create(def, h);
  return combat;
};
const simple = { ...HH_DATA.LEVELS[0], height: 820, enemies: [], obstacles: [], coins: [], dips: [] };
const idle = { x: 0, y: 0 }, hold = { ...idle, hold: true };
const foe = (type, x = 210, y = 748) => ({ type, name: type, x, y, r: 18, cycle: 3, speed: 0 });
const level = (enemies = []) => HH_ENGINE.createSession({ ...simple, enemies }, {}, { onEnd() {} });

function testCanvas(overrides = {}) {
  const gradient = () => ({addColorStop(){}});
  const ctx = new Proxy({ measureText: () => ({width: 45}), createLinearGradient: gradient,
    createRadialGradient: gradient, ...overrides },
    { get: (obj, k) => obj[k] || ((...args) => {
      for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), String(k));
    }) });
  global.document = { createElement: () => ({getContext: () => ctx}) };
  return ctx;
}

test('Dorm Debt is clearable directly up with no upgrades or buttons', () => {
  for (const hz of [30, 60, 120]) for (const speed of [0.60, 0.76, 1]) {
    let result;
    const s = HH_ENGINE.createSession(HH_DATA.LEVELS[0], {}, { onEnd: r => { result = r; } });
    for (let i = 0; i < hz * 10 && !result; i++) s.update(1 / hz, { x: 0, y: -speed });
    assert.ok(result.won && result.total > 0, 'Hz ' + hz + ' / speed ' + speed);
  }
});

test('Recap reports recent real HP losses, attack types, debt and an actionable counter', () => {
  let result;
  const s = HH_ENGINE.createSession(simple, {avatar:'rex'}, {onEnd: r => {result = r;}});
  assert.equal(s.checkpoint(), null);
  // Spawn invulnerability and successfully blocked attacks must not enter the recap.
  host.hurt(1, 'IGNORED', 0, 0, foe('spinner'));
  for (const [type,attack] of [['slime'],['troll','summons'],['dragon'],['dragon','echo']]) {
    host.player.invuln = 0;
    if (attack === 'echo') host.player.debt = 1;
    host.hurt(1, 'HIT!', 0, 0, foe(type), attack);
    s.update(.1, idle);
  }
  assert.equal(result.won,false);
  assert.deepEqual(result.hits.map(h => h.source),['Patent summons','Boss contact','Boss echo']);
  assert.deepEqual(result.hits.map(h => h.damage),[1,1,2]);
  assert.deepEqual(result.hits.map(h => h.hp),[3,2,0]);
  assert.ok(result.hits[0].time < result.hits[2].time);
  assert.equal(result.lastHit, result.hits[2]);
  assert.equal(result.lastHit.debt,1);
  assert.equal(result.lastHit.wave,0);
  assert.match(result.lastHit.counter,/second ring/i);
});

test('Flying shots keep their original shooter; environmental deaths identify the trap', () => {
  for (const kind of ['summons','tear','fog']) {
    let result;
    const def = {...simple, enemies: kind === 'summons' ? [foe('troll',210,600)] : []};
    if (kind !== 'summons') def.trap = kind === 'tear' ? 'PAPER TEAR' : 'BEAR FOG';
    const s = HH_ENGINE.createSession(def, {}, {onEnd:r => {result = r;}});
    host.player.hp = 1;
    host.player.invuln = 0;
    if (kind === 'tear') host.player.y = def.height / 2;
    if (kind === 'fog') host.player.x = 34;
    if (kind === 'summons') host.enemies[0].delay = 0;
    for (let frame=0;frame<150 && !result;frame++) {
      s.update(1/60,idle);
      if (kind === 'summons' && frame === 67) host.enemies[0].dead = true;
    }
    const hit = result.lastHit;
    assert.equal(hit.source, {summons:'Patent summons',tear:'Paper Tear',fog:'Bear Fog'}[kind]);
    assert.equal(hit.attacker,kind === 'summons' ? 'troll' : '');
    assert.equal(result.hits.length,1);
  }
});

test('Daily and Endless resume a fresh seeded wave with bank, stats and one heal intact', () => {
  for (const daily of [false,true]) {
    const state = {avatar:'rex',upgrades:{home:4,luck:2,ride:4},levelStars:{1:3},happy:17};
    const run = HH_RUNS.start(state,()=>{},daily);
    let info, expectedCash = 0, expectedCoins = 0;
    const s = HH_ENGINE.createSession(run.wave(1), state, {run,onWaveClear:i=>{info=i;}});
    const first = s.checkpoint();
    assert.ok(HH_ENGINE.validCheckpoint(first));
    assert.equal(first.wave,1);
    for (let w=1;w<=3;w++) {
      const p = host.player;
      p.invuln = 0;
      host.hurt(1,'TEST',p.x,p.y,foe('spinner'));
      p.invuln = 2;
      const coin = host.pickups.find(c => c.kind === 'coin');
      p.x = coin.x; p.y = coin.y;
      s.update(.1,idle);
      assert.equal(coin.collected,true);
      assert.equal(s.checkpoint(),null);
      p.x = 210; p.y = 74;
      s.update(.016,idle);
      assert.equal(info.waveCleared,w);
      assert.equal(s.checkpoint(),null,'no in-draft checkpoint');
      expectedCash += info.waveCash;
      expectedCoins += p.coinsCollected + p.dipsCollected;
      if (w===3) {
        assert.ok(info.healed);
        // A mock post-draft treat and pending debt are already reflected in the saved wave.
        p.hp++; p.flexCharge = 82; p.debt = 1; p.surge = 2;
      }
      info.resume();
      info.resume();
    }
    const cp = JSON.parse(JSON.stringify(s.checkpoint()));
    assert.ok(HH_ENGINE.validCheckpoint(cp));
    assert.equal(cp.wave,4);
    assert.equal(cp.bank.cash,expectedCash);
    assert.equal(cp.hits.length,3);
    assert.equal(cp.hero.hp,6);
    assert.equal(cp.hero.flexCharge,82);
    assert.equal(cp.hero.debt,1);
    assert.equal(cp.hero.surge,2);
    const originalHud = s.getHud();
    const originalArena = JSON.stringify([host.enemies,host.pickups]);
    const otherProfile = {avatar:'leo', upgrades:{home:0,luck:6},happy:100};
    const restoredRun = HH_RUNS.restore(otherProfile,()=>assert.fail('unexpected save'),run.snapshot());
    const event = restoredRun.event;
    restoredRun.event = (type,player) => {assert.notEqual(type,'start');event(type,player);};
    const def = restoredRun.wave(cp.wave);
    let results = [];
    const restored = HH_ENGINE.createSession(def,otherProfile,{
      run:restoredRun, checkpoint:cp, onEnd:r => results.push(r)
    });
    assert.deepEqual(restored.getHud(),originalHud);
    assert.deepEqual(restored.checkpoint(),cp);
    assert.equal(JSON.stringify([host.enemies,host.pickups]),originalArena);
    assert.ok(host.pickups.every(c=>!c.collected));
    assert.equal(restored.getHud().coins,expectedCoins);
    assert.equal(restored.getHud().runCash,expectedCash);
    host.player.hp = 1;
    host.player.invuln = 0;
    host.hurt(1,'TEST',0,0,foe('leech'));
    host.hurt(1,'TEST',0,0,foe('slime'));
    assert.equal(results.length,1);
    assert.equal(results[0].total,expectedCash);
    assert.equal(results[0].lastHit.source,'Inflation Leech');
    assert.equal(results[0].lastHit.debt,0, 'overkill is not counted as additional HP loss');
    assert.equal(results[0].lastHit.wave,4);
    assert.equal(results[0].wavesCleared,3);
    assert.deepEqual(results[0].hits.map(h=>h.wave),[2,3,4]);
    assert.equal(restored.checkpoint(),null);
    for (const bad of [null, {}, {...cp,version:99},{...cp,hero:{...cp.hero,hp:0}},
      {...cp,bank:{...cp.bank,cash:NaN}}, {...cp,hits:[null]}, {...cp,wave:-1}]) {
      assert.equal(HH_ENGINE.validCheckpoint(bad),false);
    }
    assert.throws(()=>HH_ENGINE.createSession(restoredRun.wave(5),otherProfile,{run:restoredRun,checkpoint:cp}));
    assert.throws(()=>HH_ENGINE.createSession(def,otherProfile,{run:restoredRun,checkpoint:{...cp,daily:!daily}}));
  }
});

test('HOLD is timed in seconds and early debt clears or converts on hit', () => {
  for (const hz of [30, 60, 120]) {
    const s = level([foe('slime', 35, 500)]);
    host.player.invuln = 0;
    const frames = Math.floor(0.48 * hz);
    for (let i = 0; i < frames; i++) s.update(1 / hz, hold);
    assert.equal(s.getHud().perfectHold, true);
    host.enemies[0].x = 210; host.enemies[0].y = 748;
    s.update(1 / hz, hold);
    assert.equal(s.getHud().perfectHold, false);
    assert.equal(s.getHud().debt, 1);
    assert.equal(s.getHud().hp, 3);
    host.enemies[0].x = 60;
    for (let i = 0; i < hz; i++) s.update(1 / hz, idle);
    host.enemies[0].x = 210;
    s.update(1 / hz, hold);
    assert.equal(s.getHud().debt, 0);
    assert.equal(s.getHud().hp, 3);
    assert.equal(s.getHud().parries, 1);
    host.player.debt = 1;
    host.hurt(1, 'TEST');
    assert.equal(s.getHud().hp, 1);
    assert.equal(s.getHud().debt, 0);
  }
});

test('Three simultaneous parries trigger one Surge and 50 ms of hitstop, buffering dash', () => {
  const s = level([foe('slime'), foe('slime'), foe('slime')]);
  s.update(0.016, hold);
  assert.equal(s.getHud().hitstop, 0.05);
  assert.equal(s.getHud().parries, 3);
  assert.equal(s.getHud().surge, 0);
  assert.ok(host.enemies.every(e => e.dead));
  s.triggerDash(1, 0);
  s.update(0.032, idle);
  assert.equal(host.player.dashTimer, 0);
  s.update(0.032, idle);
  assert.ok(host.player.dashTimer > 0);
  assert.equal(host.player.dashDx, 1);
  assert.ok(Math.abs(host.player.elapsed - 0.030) < 1e-6);
});

test('Post-parry flick cancels the previous dash cooldown. Pause flushes inputs.', () => {
  for (const pause of [true, false]) {
    const s = level([foe('slime')]);
    host.player.dashCd = 1;
    s.update(0.016, hold);
    s.update(0.016, {x: 0.9, y: 0});
    if (pause) s.clearInputs();
    s.update(0.04, idle);
    assert.equal(host.player.dashTimer > 0, !pause);
  }
});

test('Reservation limits apply from telegraph through active attacks', () => {
  const s = level(['bull', 'bull', 'landlord', 'auditor', 'auditor', 'auditor', 'meteor'].map((t, i) =>
    ({ ...foe(t, 115 + i * 23, 680), side: 'left' })));
  const started = new Map();
  let heavy = 0, ranged = 0;
  for (let i = 0; i < 1200; i++) {
    host.player.invuln = 1;
    s.update(1/60, idle);
    const active = host.enemies.filter(e => e.action);
    heavy = Math.max(heavy, active.filter(e => e.action.slot === 'heavy').length);
    ranged = Math.max(ranged, active.filter(e => e.action.slot === 'ranged').length);
    for (const e of active) {
      if (!started.has(e.action)) started.set(e.action, i);
      if (e.action.age >= 0) assert.ok((i - started.get(e.action)) / 60 >= 0.45);
    }
  }
  assert.equal(heavy, 1);
  assert.equal(ranged, 2);
  assert.ok(started.size >= 10);
});

test('Sniper summons locks and reflects into a nearby armored enemy', () => {
  const s = level([foe('troll', 210, 600), foe('landlord', 305, 650)]);
  const [troll, landlord] = host.enemies;
  troll.delay = 0;
  landlord.delay = 5;
  for (let i = 0; i < 160; i++) s.update(1/60, i >= 75 && i < 105 ? hold : idle);
  assert.equal(s.getHud().parries, 1);
  assert.equal(landlord.dead, true);
  assert.ok(host.player.bonusCash >= 45);
});

test('Tracking becomes a solid locked sight which stays on the shot path at high contrast', t => {
  const s = level([foe('troll',210,600)]);
  const troll = host.enemies[0];
  troll.delay = 0;
  let dash, strokes = [], rings = [];
  const ctx = testCanvas({
    setLineDash(value) { dash = value; },
    stroke() { strokes.push([dash, this.strokeStyle]); },
    arc(x,y,r) { rings.push([x,y,r]); }
  });
  for (let i=0;i<20;i++) s.update(1/60,idle);
  combat.ground(ctx);
  assert.equal(troll.tollHot,false);
  assert.deepEqual(strokes[0][0],[7,5]);
  assert.deepEqual(rings,[]);
  for (let i=0;i<20;i++) s.update(1/60,idle);
  assert.equal(troll.tollHot,true);
  HH_ACCESS.highContrast = true;
  t.after(() => { HH_ACCESS.highContrast = false; });
  strokes = [];
  const lock = [host.player.x,host.player.y,24];
  host.player.x += 90;
  s.update(1/60,idle);
  combat.ground(ctx);
  assert.deepEqual(rings[0],lock);
  assert.deepEqual(strokes.slice(0,3),[[[],'#080c13'],[[],'#ffffff'],[[],'#d70046']]);
  troll.x -= 16;
  combat.ground(ctx);
  assert.deepEqual(rings[1],[lock[0]-16,lock[1],24]);
  for (let i=0;i<90;i++) s.update(1/60,idle);
  assert.equal(s.getHud().hp,3,'a sidestep after lock clears the shot');
});

test('Reduced motion hides camera shake and flashes while keeping the static Flex prompt above HOLD', t => {
  const s = level();
  const player = host.player;
  player.flexCharge = 100;
  const labels = [], frames = [], offsets = [];
  const ctx = testCanvas({
    fillText(text, x, y) { if (text === 'GOLDEN FLEX!') labels.push(y); },
    translate(x,y) { offsets.push([x,y]); },
    fillRect(x,y,w,h) { if (!x && !y && w===320 && h===480) frames.push(this.fillStyle); }
  });
  HH_ACCESS.reduceMotion = true;
  t.after(() => { HH_ACCESS.reduceMotion = false; });
  s.update(1/60,hold);
  assert.ok(s.triggerFlex());
  s.render(ctx,320,480);
  assert.equal(frames.length,1,'background only');
  assert.equal(offsets[0][0],0);
  assert.ok(labels[0] <= player.y - 65);
  s.update(.11,hold);
  s.render(ctx,320,480);
  assert.equal(labels[1],labels[0]);
  assert.equal(frames.length,2);
  HH_ACCESS.reduceMotion = false;
  s.render(ctx,320,480);
  assert.equal(frames.length,4,'regular impact flash still visible');
});

test('Syndicate links, tax refunds, breakable armor and split rules', () => {
  level([foe('syndicate'), foe('leech'), foe('fragment'), foe('fragment'), foe('bull')]);
  const [vc, leech, split, clean, bull] = host.enemies;
  for (const e of [vc, leech, split, clean]) e.extra = true;
  combat.special(vc, 1/60, 150);
  assert.equal(split.banker, vc);
  combat.strike(vc, 'parry');
  assert.ok(split.stun > 0 && !split.banker);
  host.pickups.push({ kind: 'coin', x: 210, y: 748 });
  combat.special(leech, 1/60, 50);
  assert.equal(host.player.inflation, 1);
  combat.strike(leech, 'flex');
  assert.equal(host.player.inflation, 0);
  assert.ok(!host.pickups[0].heldBy);
  combat.strike(split, 'flex');
  combat.strike(clean, 'reflect');
  assert.equal(host.enemies.filter(e => e.type === 'drop').length, 2);
  assert.equal(bull.armor, 1);
  combat.strike(bull, 'parry');
  assert.equal(bull.armor, 0);
});

test('Endless wave waits for draft, applies new modifiers, and resumes once', () => {
  const run = HH_RUNS.start({}, () => {}, true);
  let info;
  const s = HH_ENGINE.createSession(run.wave(1), {}, { run, onWaveClear: i => { info = i; } });
  host.player.y = 74;
  s.update(1/60, idle);
  assert.equal(info.nextWave, 2);
  assert.equal(info.player, host.player);
  for (let i = 0; i < 120; i++) s.update(1/60, idle);
  assert.equal(s.getHud().wave, 1);
  run.mods.elite = 1;
  info.resume();
  info.resume();
  assert.equal(s.getHud().wave, 2);
  assert.equal(s.getHud().trap, HH_COMBAT.trap(run.wave(2)));
  assert.ok(host.enemies.every(e => e.elite));
});

test('Six floor mechanics have gameplay effects independently of VFX opacity', () => {
  function floor(id, enemies = []) {
    HH_ENGINE.createSession({ ...simple, id, enemies }, {vfx: 0}, { onEnd() {} });
    host.player.invuln = 0;
    return host.player;
  }
  function advance(count) {
    for (let i = 0; i < count; i++) combat.tick(1/60);
  }
  let p = floor(5, [foe('slime', 210, 330)]);
  p.y = 490;
  advance(12);
  assert.ok(p.x > 210 && host.enemies[0].x < 210, 'ticker pushes in both directions');
  p = floor(6, [foe('slime', 300, 510)]);
  p.x = 276; p.y = 500; p.dashTimer = 0.15;
  advance(3);
  assert.equal(host.enemies[0].dead, true, 'LLC fragments damage enemies');
  p = floor(7);
  p.y = 410; p.holding = true;
  const initial = p.flexCharge;
  advance(80);
  assert.ok(p.flexCharge > initial, 'holding inside the vault generates Flex');
  p = floor(8, [foe('slime', 210, 410)]);
  p.y = 410;
  advance(30);
  assert.ok(!host.enemies[0].dead && p.hp === 3, 'tear telegraphs before damage');
  advance(30);
  assert.ok(host.enemies[0].dead && p.hp === 2, 'tear catches both sides');
  p = floor(9);
  p.x = 300; p.y = 410; p.holding = true; p.perfectHold = true;
  advance(90);
  assert.equal(p.parries, 1, 'parrying a rotating beam stalls it');
  p = floor(11);
  assert.equal(combat.floor, 'TICKER BELT');
  p = floor(16);
  p.x = 35;
  advance(68);
  assert.equal(p.hp, 2, 'moving spotlight allows brief excursions into the fog');
});

test('Boss reinforcements join phase two and the vault opens only after defeat', () => {
  const run = HH_RUNS.start({}, () => {}, true);
  let info;
  const s = HH_ENGINE.createSession(run.wave(15), {}, { run, onWaveClear: i => { info = i; } });
  const boss = host.enemies.find(e => e.type === 'dragon');
  const p = host.player, initial = host.enemies.length;
  p.y = 74;
  s.update(1/60, idle);
  assert.equal(info, undefined);
  for (let i = 0; i < boss.maxHp; i++) {
    p.x = boss.x; p.y = boss.y; p.flexCharge = 100;
    s.triggerFlex();
    for (let j = 0; j < 12; j++) s.update(1/60, idle);
  }
  assert.ok(boss.dead && boss.enraged);
  assert.ok(host.enemies.length > initial);
  p.x = 210; p.y = 74;
  s.update(1/60, idle);
  assert.equal(info.nextWave, 16);
});

test('Chapter mechanics reward position, honor HOLD and work at zero VFX', () => {
  function load(id) {
    const def = HH_DATA.LEVELS.find(d => d.id === id);
    const session = HH_ENGINE.createSession(def, {vfx:0}, { onEnd(){} });
    assert.equal(session.getHud().gimmick, def.trap);
    return host.player;
  }
  let p = load(33);
  p.zen = 30; p.rush = 65; p.x = 100;
  combat.tick(.2);
  assert.ok(p.zen > 30 && p.rush < 65);
  p = load(37);
  for (let i=0; i<150; i++) combat.tick(1/60);
  assert.ok(p.jetBoost > 0);
  p.holding = true; combat.tick(1/60);
  assert.equal(p.jetBoost, 0);
  p = load(41);
  p.y -= 63;
  combat.tick(1/60);
  assert.ok(p.invuln > 1.5 && p.bubbleTime > 1.5);
  p = load(45);
  p.x += 135; p.y -= 133; p.flexCharge = 0;
  combat.tick(1/60);
  assert.equal(p.flexCharge, 45);
  combat.tick(1/60);
  assert.equal(p.flexCharge, 45, 'signal moves after collection');
  assert.equal(HH_COMBAT.trap(HH_DATA.LEVELS[33]), 'BURNER LLC');
});

test('Final chapter bosses summon a guard during phase two', () => {
  for (const id of [36,40,44,48]) {
    const def = HH_DATA.LEVELS.find(d => d.id === id);
    const session = HH_ENGINE.createSession(def, {}, { onEnd(){} });
    const boss = host.enemies.find(e => e.type === 'dragon');
    const count = host.enemies.length;
    while (!boss.enraged && !boss.dead) {
      host.player.x = boss.x; host.player.y = boss.y; host.player.flexCharge = 100;
      session.triggerFlex();
      for(let i=0; i<12; i++) session.update(1/60, idle);
    }
    assert.equal(boss.enraged,true);
    assert.equal(host.enemies.length,count+1);
  }
});

test('All campaign stages and 40 Daily waves simulate and draw with finite coordinates', () => {
  const run = HH_RUNS.start({}, () => {}, true);
  run.mods.speed = 1.2; run.mods.pressure = 1.4; run.mods.elite = 0.5;
  const ctx = testCanvas();
  const traps = new Set();
  for (const def of [...HH_DATA.LEVELS, ...Array.from({ length: 40 }, (_, i) => run.wave(i + 1))]) {
    const s = HH_ENGINE.createSession(def, { vfx: 0 }, { run: def.isEndless ? run : null, onEnd() {} });
    traps.add(s.getHud().trap);
    for (let i = 0; i < 520; i++) {
      const p = host.player;
      p.invuln = 1;
      p.x = 210 + 120 * Math.sin(i / 45);
      p.y = def.height * (0.5 + 0.27 * Math.sin(i / 60));
      s.update(1/30, i % 60 < 22 ? hold : idle);
      if (i % 60 === 55) s.triggerFlex();
      if (i % 15 === 0) {
        HH_ACCESS.highContrast = i % 30 === 0;
        HH_ACCESS.reduceMotion = i % 60 < 30;
        s.render(ctx, 390, 844);
      }
      assert.ok(host.enemies.filter(e => !e.dead).length <= 10);
      assert.ok(host.enemies.every(e => Number.isFinite(e.x + e.y + e.timer)));
      assert.ok(Number.isFinite(s.getHud().runCash));
    }
  }
  HH_ACCESS.highContrast = HH_ACCESS.reduceMotion = false;
  assert.equal(traps.size,14);
  assert.ok(traps.has('MINUTE HAND') && traps.has('STAR LINK'));
});
