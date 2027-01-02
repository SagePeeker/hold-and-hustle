'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function game() {
  const window = { HH_ACCESS: { reduceMotion: false, highContrast: false } };
  const sandbox = vm.createContext({ window });
  for (const script of ['data', 'art', 'bosses']) {
    const source = fs.readFileSync(path.join(__dirname, '../web', script + '.js'), 'utf8');
    vm.runInContext(source, sandbox, { filename: script + '.js' });
  }
  return window;
}

// Capture geometry separately from color so a simple recolor cannot pass.
function trace(draw) {
  const calls = [];
  let depth = 0;
  const gradient = () => ({ addColorStop() {} });
  const ctx = new Proxy({
    createRadialGradient: gradient, createLinearGradient: gradient,
    save() { depth++; }, restore() { assert.ok(depth-- > 0); }
  }, {
    get(target, key) {
      if (key in target) return target[key];
      return (...args) => {
        for (const n of args) if (typeof n === 'number') assert.ok(Number.isFinite(n), key);
        if (key === 'arc' || key === 'ellipse') assert.ok(args[2] >= 0);
        calls.push([key, ...args]);
      };
    }
  });
  draw(ctx);
  assert.equal(depth, 0, 'boss renderer must leave canvas state intact');
  return JSON.stringify(calls);
}

test('three early bosses have distinct silhouettes while retaining their campaign identities', () => {
  const { HH_ART, HH_DATA } = game();
  const geometry = [];
  for (const [level, style] of [[10, 'crimson'], [20, 'obsidian'], [32, 'cosmic']]) {
    const def = HH_DATA.LEVELS[level - 1];
    assert.equal(def.bossStyle, style);
    const e = def.enemies.find(e => e.type === 'dragon');
    assert.equal(e.style, style);
    const draw = (state = {}, time = 0.3) =>
      trace(ctx => HH_ART.drawEnemy(ctx, Object.freeze({ ...e, ...state }), time));
    const idle = draw();
    geometry.push(idle);
    assert.notEqual(idle, draw({}, 1.5), 'idle animation');
    assert.notEqual(idle, draw({ action: { age: -0.1 } }), 'windup');
    assert.notEqual(idle, draw({ enraged: true }), 'rage');
    assert.notEqual(idle, draw({ stun: 0.2 }), 'stun');
    assert.equal(draw({ dead: true }), '[]');
  }
  assert.equal(new Set(geometry).size, 3);
});

test('all seven portraits draw in the requested square with steady poses in reduced motion', () => {
  const { HH_ACCESS, HH_ART, HH_DATA } = game();
  HH_ACCESS.reduceMotion = true;
  const poses = new Set();
  for (const level of [10, 20, 32, 36, 40, 44, 48]) {
    const style = HH_DATA.LEVELS[level - 1].bossStyle;
    const paint = time => trace(ctx => HH_ART.drawBossPreview(ctx, style, 44, 65, 80, time));
    const first = paint(0);
    assert.equal(paint(5.3), first, style);
    assert.deepEqual(JSON.parse(first)[0], ['translate', 44, 65]);
    assert.ok(JSON.parse(first).length > 30);
    poses.add(first);
  }
  assert.equal(poses.size, 7);
});

test('late bosses receive world coordinates before transforms without a second dragon underneath', () => {
  const { HH_BOSSES, HH_ART } = game();
  const boss = Object.freeze({ type: 'dragon', style: 'eclipse', x: 81, y: 203, stun: 0 });
  let receives = 0;
  HH_BOSSES.draw = (ctx, e, time) => {
    assert.equal(e, boss);
    assert.equal(time, 0.33);
    receives++;
    return true;
  };
  assert.equal(trace(ctx => HH_ART.drawEnemy(ctx, boss, 0.33)), '[]');
  assert.equal(receives, 1);
});
