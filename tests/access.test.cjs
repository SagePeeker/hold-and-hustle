'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function canvasLog() {
  const calls = [];
  const gradient = () => ({ addColorStop() {} });
  const context = new Proxy({
    createRadialGradient: gradient, createLinearGradient: gradient,
    measureText: text => ({ width: text.length * 6 })
  }, {
    get(target, name) {
      if (name in target) return target[name];
      return (...args) => calls.push([name, ...args]);
    },
    set(target, name, value) {
      if (typeof value !== 'object') calls.push([name, value]);
      target[name] = value;
      return true;
    }
  });
  return { calls, context };
}

function setup(reduced = false) {
  const classes = new Set(), canvases = [];
  const window = { matchMedia: query => ({ matches: reduced && query === '(prefers-reduced-motion: reduce)' }) };
  const document = {
    documentElement: { classList: { toggle(name, on) { if (on) classes.add(name); else classes.delete(name); } } },
    createElement() {
      const { context } = canvasLog();
      const canvas = { getContext: () => context };
      canvases.push(canvas);
      return canvas;
    }
  };
  const sandbox = vm.createContext({ document, window });
  for (const file of ['access.js', 'art.js', 'data.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../web', file), 'utf8'), sandbox, { filename: file });
  }
  return { classes, canvases, access: window.HH_ACCESS, art: window.HH_ART, data: window.HH_DATA };
}

test('first launch follows system motion settings, saved choices override independently', () => {
  const { access, classes } = setup(true);
  assert.ok(access.reduceMotion && classes.has('hh-still'));
  access.apply({ reduceMotion: false, highContrast: true });
  assert.equal(access.reduceMotion, false);
  assert.deepEqual([...classes], ['hh-contrast']);
  access.apply({ reduceMotion: true, highContrast: false });
  assert.deepEqual([...classes], ['hh-still']);
  assert.equal(access.highContrast, false);
});

test('reduced motion removes idle movement, flicker and ghost trails while preserving parry timing', () => {
  const { access, art, data } = setup();
  const p = Object.freeze({
    x: 80, y: 120, invuln: 1, speedNow: 32, holding: true,
    perfectHold: true, ghosts: [{life: 0.5, maxLife: 1, x: 12, y: 111}]
  });
  function frame(time, timer = 0.46) {
    const { context, calls } = canvasLog();
    art.drawPlayer(context, { ...p, perfectHoldTimer: timer }, data.STATUS_TIERS[9], time);
    art.drawEnemy(context, { type: 'dragon', x: 100, y: 2, stun: 1 }, time);
    art.drawPickup(context, { x: 2, y: 50, kind: 'coin' }, time);
    return calls;
  }
  assert.notDeepEqual(frame(0), frame(0.2));
  access.apply({ reduceMotion: true });
  assert.deepEqual(frame(0), frame(0.2));
  assert.ok(!frame(0).some(([op, x, y]) => op === 'translate' && x === 12 && y === 111));
  assert.ok(frame(0).some(([op, text]) => op === 'fillText' && text === 'PARRY!'));
  assert.notDeepEqual(frame(0), frame(0, 0.08));
});

test('contrast changes rebuild and release the active map once, with no moving ambient dust', () => {
  const { art, data, access, canvases } = setup();
  const level = data.LEVELS[0];
  function paint(t) {
    const { context, calls } = canvasLog();
    art.drawArena(context, level, t, data.WORLD_W);
    return calls;
  }
  paint(0);
  const first = canvases[0], count = canvases.length;
  assert.ok(first.width > 0);
  access.apply({ reduceMotion: true });
  assert.deepEqual(paint(1), paint(5));
  assert.equal(canvases.length, count);
  access.apply({ highContrast: true, reduceMotion: true });
  paint(1);
  paint(2);
  assert.equal(first.width + first.height, 0);
  assert.equal(canvases.length, count + 1);
  art.releaseArena();
  assert.equal(canvases.at(-1).width, 0);
});

test('high contrast shows alert state by text and dash pattern even with all motion reduced', () => {
  const { art, access } = setup();
  access.apply({ highContrast: true, reduceMotion: true });
  for (const [enemy, label, dotted] of [
    [{ type: 'auditor', telegraph: true }, 'AUDIT', true],
    [{ type: 'auditor', laserOn: true }, 'LASER!', false],
    [{ type: 'bull', telegraph: true }, 'CHARGE!', true],
    [{ type: 'warden', ax: 50, ay: 20, bx: 300, by: 100, feinting: true }, 'WARP!', true],
    [{ type: 'saturation', currentR: 50, maxR: 100, phaseDanger: 0.62 }, 'PASS', true],
    [{ type: 'saturation', currentR: 50, maxR: 100, phaseDanger: 0.63 }, 'WAIT!', false],
    [{ type: 'meteor', impacting: true }, 'CRASH!', false]
  ]) {
    const { calls, context } = canvasLog();
    const e = Object.freeze({ x: 50, y: 20, ...enemy });
    if (e.type === 'saturation' || e.type === 'meteor') art.drawEnemy(context, e, 2);
    else art.drawEnemyTelegraphs(context, e, 420);
    assert.ok(calls.some(([op, text]) => op === 'fillText' && text === label), label);
    assert.ok(calls.some(([op, pattern]) => op === 'setLineDash' && !!pattern.length === dotted), label);
    assert.equal(calls.filter(([op]) => op === 'save').length, calls.filter(([op]) => op === 'restore').length);
  }
});
