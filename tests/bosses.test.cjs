'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
window.HH_ACCESS = { highContrast:false, reduceMotion:false };
for (const file of ['data','bosses','art']) require('../web/'+file+'.js');

// Run the immediate-mode vector fallback without a DOM. Compare geometry as
// well as color so a palette swap alone can't pass as a different character.
function recording(draw) {
  const strokes = [], geometry = [];
  let depth = 0;
  const c = {
    save() { depth++; },
    restore() { assert.ok(--depth >= 0); },
    stroke() { strokes.push(this.strokeStyle); },
    beginPath() {}, closePath() {}, fill() {}, clip() {},
    createLinearGradient: gradient, createRadialGradient: gradient
  };
  function gradient(...args) {
    assert.ok(args.every(Number.isFinite));
    return { addColorStop(index) { assert.ok(index >= 0 && index <= 1); } };
  }
  for (const [name, n] of Object.entries({
    moveTo:2, lineTo:2, quadraticCurveTo:4, bezierCurveTo:6, arcTo:5, ellipse:7,
    translate:2, rotate:1, scale:2
  })) c[name] = (...args) => {
    assert.equal(args.length,n,name);
    assert.ok(args.every(Number.isFinite),name);
    if (name === 'ellipse') assert.ok(args[2] > 0 && args[3] > 0);
    geometry.push([name, ...args]);
  };
  draw(c);
  assert.equal(depth,0,'balanced canvas state');
  return { geometry, strokes };
}
const ids = [36,40,44,48];
const boss = id => HH_DATA.LEVELS[id-1].enemies.find(e => e.type === 'dragon');
const preview = (id,time,pose) => recording(c => {
  assert.equal(HH_BOSSES.showcase(c,id,70,70,136,time,pose),true);
});

test('The four final guardians have distinct geometry in the arena and the portrait gallery', () => {
  const outlines = new Set();
  for (const id of ids) {
    const enemy = Object.freeze({ ...boss(id) });
    const portrait = preview(id,.35,'idle');
    const menu = recording(c => HH_ART.drawBossPreview(c, enemy.style, 70, 70, 136, .35));
    assert.deepEqual(menu, portrait);
    const arena = recording(c => HH_ART.drawEnemy(c, enemy, .35));
    assert.deepEqual(arena,recording(c => HH_BOSSES.draw(c, enemy, .35)));
    assert.ok(arena.geometry.length > 80);
    outlines.add(JSON.stringify(arena.geometry));
  }
  assert.equal(outlines.size,4);
  assert.deepEqual(recording(c => {
    for (const id of [10,20,32]) assert.equal(HH_BOSSES.draw(c,boss(id),.3),false);
    assert.equal(HH_BOSSES.showcase(c,0,0,0,100),false);
    assert.equal(HH_BOSSES.draw(c,{...boss(36),type:'bull'}),false);
    assert.equal(HH_BOSSES.draw(c,{...boss(40),dead:true}),true);
  }).geometry,[]);
});

test('Each guardian animates five poses, with static readable versions under reduced motion', t => {
  t.after(() => { HH_ACCESS.reduceMotion = HH_ACCESS.highContrast = false; });
  for (const id of ids) {
    const poses = new Set();
    for (const pose of ['idle','rage','windup','fire','stun']) {
      HH_ACCESS.reduceMotion = HH_ACCESS.highContrast = false;
      const animated = preview(id,.25,pose);
      assert.notDeepEqual(animated.geometry,preview(id,.6,pose).geometry);
      HH_ACCESS.reduceMotion = true;
      const still = preview(id,.25,pose);
      assert.deepEqual(still,preview(id,81.5,pose));
      poses.add(JSON.stringify(still.geometry));
      HH_ACCESS.highContrast = true;
      assert.ok(preview(id,.4,pose).strokes.includes('#fffce4'));
    }
    assert.equal(poses.size,5,'poses remain distinct at level '+id);
  }
});

test('The motifs ride the actual shockwave and echo after the attacker moves', () => {
  for (const id of ids) {
    const action = Object.freeze({ x:210, y:290, age:.65, r:170, r2:92 });
    const enemy = Object.freeze({ ...boss(id), x:102, y:246, enraged:true, action });
    const { geometry } = recording(c => HH_BOSSES.draw(c,enemy,.6));
    const anchors = geometry.filter(row => row[0] === 'translate');
    for (let i=0;i<12;i++) {
      const [,x,y] = anchors[i];
      const distance = Math.hypot(x-action.x,y-action.y);
      assert.ok(Math.abs(distance-(i < 6 ? action.r+4 : action.r2+9)) < 1e-6);
    }
    assert.deepEqual(anchors[12],['translate',enemy.x,enemy.y]);
  }
});
