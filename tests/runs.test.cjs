'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

// Exercise the actual button handlers and game data without a browser dependency.
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.classList = { add() {} }; }
  appendChild(child) { this.children.push(child); this.lastChild = child; child.parent = this; }
  set textContent(text) { this.children.length = 0; this.label = String(text); }
  get textContent() { return (this.label || '') + this.children.map(c => c.textContent).join(''); }
  addEventListener(name, fn) { this[name] = fn; }
  setAttribute(name, value) { this[name] = value; }
  remove() { this.parent.children = this.parent.children.filter(c => c !== this); }
  focus() {}
  all() { return [this, ...this.children.flatMap(c => c.all())]; }
}

function setup(now) {
  const body = new Element('body');
  const document = { body, createElement: tag => new Element(tag) };
  const window = { HH_AUDIO: { playEvent() {} } };
  const context = vm.createContext({ window, document });
  if (now) context.Date = class extends Date { constructor() { super(now); } };
  for (const f of ['data.js', 'combat.js', 'runs.js']) {
    const file = path.join(__dirname, '../web', f);
    vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: f });
  }
  const buttons = () => body.all().filter(n => n.tag === 'button');
  const tap = label => {
    const target = buttons().find(b => b.textContent.includes(label));
    assert.ok(target, 'Missing button: ' + label);
    target.click();
  };
  const p = { hp:2, maxHp:4, bonusCash:0, zen:20, flexCharge:0, rush:0, invuln:0, dashCd:1 };
  let resumes = 0;
  function draft(run, w) {
    run.draft({ waveCleared:w, nextWave:w+1, player:p, waveCash:500 }, () => resumes++);
  }
  return { runs:window.HH_RUNS, data:window.HH_DATA, tap, buttons, p, draft, resumes:() => resumes };
}

test('Mulberry32 uses the UTC seed. Daily arenas and choices survive arbitrary previews and different saves', () => {
  const { runs } = setup();
  assert.equal(runs.random(1)(), 0.6270739405881613);
  const a = runs.start({}, () => {}, true);
  const state = { avatar:'maya', upgrades:{ ride:6 }, stockroom:{ focus:'ride', packed:'star', interest:[true,true,true] } };
  const b = runs.start(state, () => {}, true);
  assert.equal(a.seed, +new Date().toISOString().slice(0,10).replace(/-/g,''));
  assert.equal(state.stockroom.packed, 'star');
  assert.deepEqual(a.mods,b.mods);
  for (let w = 1; w <= 30; w++) {
    a.preview(w + 12);
    assert.deepEqual(a.wave(w), b.wave(w));
    assert.deepEqual(a.offers(w), b.offers(w));
    assert.match(a.preview(w), new RegExp('^W' + w + ' '));
    assert.equal(a.wave(w).isBoss, w % 5 === 0);
  }
});

test('all 84 unlocks are named; choosing an avatar quirk and its supply evolves a rank II perk', () => {
  const { runs, data, tap, p } = setup();
  for (const u of data.LIFE_UPGRADES) {
    for (let i = 1; i <= 6; i++) assert.ok(runs.upgrade(u.id, i));
  }
  const s = { avatar:'leo', upgrades:{ home:6 } };
  runs.stockroom(s, () => {});
  tap('Rent Control');
  tap('Quirk');
  tap('Rent Control');
  tap('Debt');
  tap('Elite payroll');
  tap('Fast money');
  tap('Open market');
  assert.equal(runs.back(),true);
  const run = runs.start(s, () => {});
  assert.match(run.summary(), /Rent Control II/);
  assert.match(run.summary(), /Sunday Dinner/);
  run.event('dip', p);
  run.event('dip', p);
  assert.equal(p.hp,3);
  assert.equal(run.mods.elite,0.2);
  assert.equal(run.mods.cash,1.55);
  assert.equal(run.mods.pressure,1.2);
  assert.equal(run.mods.speed,1.1);
  s.avatar = 'maya';
  assert.match(runs.start(s, () => {}).summary(), /Float I/);
});

test('packed supply lasts one run; deals and signatures persist only as Codex entries', () => {
  const { runs, tap, draft, resumes, p } = setup();
  const s = { avatar:'leo', upgrades:{home:5}, stockroom:{focus:'home'} };
  runs.pack(s, 'mom');
  const run = runs.start(s, () => {});
  assert.equal(s.stockroom.packed, undefined);
  draft(run, 1);
  assert.equal(runs.back(),true);
  assert.equal(runs.busy(),true);
  tap('Overleveraged');
  tap('Rent Control');
  tap('Play wave');
  assert.equal(run.mods.elite, 0.04);
  assert.equal(resumes(),1);
  run.event('parry',p);
  assert.equal(p.bonusCash,73);
  run.event('coin',p);
  assert.equal(p.bonusCash,139);
  draft(run, 2);
  tap('Rent Control II');
  tap('Play wave');
  assert.equal(resumes(),2);
  assert.equal(runs.busy(),false);
  assert.deepEqual(Array.from(s.stockroom.codex),['House Money','Sunday Dinner']);
  assert.equal(runs.start(s, () => {}).summary(),'Float I');
});

test('contracts reward clean, frugal waves; taking damage and spending a treat reset both', () => {
  const { runs, buttons, draft, tap, p } = setup();
  const run = runs.start({ stockroom:{focus:'float'} }, () => {});
  const first = run.offers(1).contract === 0 ? 1 : 3;
  draft(run, first);
  tap('Minimalist');
  draft(run, first+2);
  if ((first+2)%5===0) tap('Overtime');
  tap('No-Touch Streak');
  draft(run, first+3);
  assert.equal(run.mods.cash,3.5);
  buttons().find(b => b.className.includes('treat')).click();
  assert.equal(run.mods.cash,1.5);
  run.event('hit',p);
  assert.equal(run.mods.cash,1);
});

test('each boss requires exactly one of three risks; the next risk replaces the old one', () => {
  const { runs, draft, tap, buttons } = setup();
  const run = runs.start({}, () => {});
  draft(run, 5);
  assert.equal(buttons().length,3);
  tap('Head hunters');
  assert.equal(run.mods.flex,1.3);
  assert.equal(run.mods.elite,0.2);
  buttons().find(b => b.className.includes('treat')).click();
  draft(run, 10);
  tap('Hiring spree');
  assert.equal(run.mods.elite,0);
  assert.equal(run.mods.pressure,1.2);
  assert.equal(run.mods.flex,1.25);
});

const json = value => JSON.parse(JSON.stringify(value));
const cards = ui => ui.buttons().filter(b => b.className.includes('run-card'));
const hand = ui => cards(ui).map(b => b.textContent);

test('rerolls replace the deal without choosing a card or touching future waves, then recharge on bosses', () => {
  const ui = setup();
  const run = ui.runs.start({}, () => {});
  const wave = run.wave(2), nextDeal = run.offers(2);
  ui.draft(run,1);
  const old = hand(ui);
  ui.tap('Reroll · 2');
  assert.equal(hand(ui).length,4);
  assert.ok(hand(ui).every(name => !old.includes(name)));
  ui.tap('Reroll · 1');
  const last = hand(ui);
  assert.equal(ui.buttons().find(b => b.className === 'run-reroll').disabled, true);
  ui.tap('Reroll · 0');
  assert.deepEqual(hand(ui),last);
  assert.equal(ui.resumes(),0);
  assert.deepEqual(run.wave(2), wave);
  assert.deepEqual(run.offers(2), nextDeal);
  ui.tap('TREAT');
  for (const w of [5,10,15]) {
    ui.draft(run,w);
    ui.tap('Overtime');
    assert.equal(run.snapshot().rerolls, Math.min(w / 5,2));
    ui.tap('TREAT');
  }
});

test('banish previews a replacement, keeps earned ranks and leaves four distinct draft options', () => {
  const ui = setup();
  const state = { stockroom:{ focus:'float' } };
  const run = ui.runs.start(state, () => {});
  ui.draft(run,1);
  const old = hand(ui);
  ui.tap('Banish · 1');
  assert.equal(ui.runs.back(), true);
  assert.deepEqual(hand(ui),old);
  ui.tap('Banish · 1');
  assert.match(hand(ui)[0], /Float.*Replace with/);
  cards(ui)[0].click();
  assert.equal(run.snapshot().banished,'float');
  assert.equal(ui.resumes(),0);
  assert.equal(new Set(hand(ui)).size,4);
  assert.equal(hand(ui)[1],old[1]);
  assert.equal(ui.buttons().find(b => b.className === 'run-banish').disabled,true);
  run.event('coin',ui.p);
  assert.equal(ui.p.flexCharge,5);
  // With only three remaining perks, even the third slot must be unique.
  ui.tap('CONTRACT');
  ui.draft(run,2);
  assert.equal(new Set(hand(ui)).size,4);
  ui.tap('Reroll');
  assert.equal(new Set(hand(ui)).size,4);
  for (let w=1; w<=25; w++) {
    const { choices, extra } = run.offers(w);
    assert.equal(new Set([...choices,extra]).size,3);
    assert.ok(![...choices,extra].includes('float'));
  }
  assert.equal(ui.runs.start(state, () => {}).offers(1).choices[0],'float');
});

test('a saved build survives stockroom changes, preserves active powers and consumes no second treat', () => {
  const ui = setup();
  const state = { avatar:'leo', upgrades:{ home:6 },
    stockroom:{focus:'home', quirks:{leo:'home'}, interest:[true,false,true], packed:'grass'} };
  const run = ui.runs.start(state, () => {});
  ui.draft(run,5);
  ui.tap('Overtime');
  ui.tap('Reroll');
  ui.tap('Banish');
  cards(ui)[1].click();
  ui.tap('Overleveraged');
  ui.tap('TREAT');
  const data = json(run.snapshot());
  const changed = { avatar:'maya', upgrades:{ride:4}, stockroom:{ packed:'matcha' } };
  const before = json(changed);
  const loaded = ui.runs.restore(changed, () => assert.fail('unexpected save during restore'), data);
  assert.deepEqual(json(loaded.snapshot()),data);
  assert.deepEqual(changed,before);
  assert.equal(loaded.summary(),run.summary());
  assert.deepEqual(loaded.mods,run.mods);
  assert.deepEqual(loaded.wave(6),run.wave(6));
  assert.deepEqual(loaded.offers(6),run.offers(6));
  const p = {...ui.p,hp:1};
  loaded.event('dip',p);
  loaded.event('dip',p);
  assert.equal(p.hp,2);
  loaded.event('parry',p);
  assert.equal(p.bonusCash,145);
  data.skills.home = 1;
  data.difficulty[0] = false;
  assert.deepEqual(json(loaded.snapshot()),json(run.snapshot()));
});

test('identical Daily choices reproduce across saves; expired dates and malformed checkpoints are refused', () => {
  const date = '2027-01-01T23:59:59Z';
  const a = setup(date), b = setup(date), next = setup('2027-01-02T00:00:00Z');
  function play(ui,state) {
    const run = ui.runs.start(state, () => {}, true);
    ui.draft(run,1);
    ui.tap('Reroll');
    ui.tap('Banish');
    cards(ui)[0].click();
    ui.tap('Reroll');
    const dealt = hand(ui);
    ui.tap('CONTRACT');
    return { dealt, build:json(run.snapshot()) };
  }
  const left = play(a,{});
  const right = play(b,{avatar:'rex',upgrades:{home:6},stockroom:{focus:'home',interest:[true]}});
  assert.deepEqual(left,right);
  const load = data => b.runs.restore({}, () => {}, data);
  assert.ok(load(left.build));
  assert.equal(next.runs.restore({}, () => {}, left.build),null);
  for (const bad of [{ debt:12 },{ skills:{ invalid:2 } },{ levels:{} },{ skills:{} },
    { banished:'unknown' },{ signed:null },{ rerolls:-1 },{ pantry:[-1] },{ version:2 }]) {
    assert.equal(load({...left.build,...bad}),null);
  }
});

// Set HH_STRESS_SEEDS=1000 for the long sweep. Exercise the same DOM callbacks
// on the minimum six-perk deck and the complete 20-perk deck.
test('seed sweep preserves four deals, stable slots and a resumable build through three bosses', () => {
  const count = Number(process.env.HH_STRESS_SEEDS) || 4;
  const ui = setup();
  const save = () => {};
  for (const full of [false,true]) {
    const upgrades = full ? Object.fromEntries(ui.data.LIFE_UPGRADES.map(u => [u.id,6])) : {};
    const state = { upgrades };
    const template = json(ui.runs.start(state,save).snapshot());
    const openers = new Set(), builds = new Set(), perkIds = new Set();
    const startingResumes = ui.resumes();
    let redrawn = 0, repeats = 0, picks = 0;
    for (let seed = 1; seed <= count; seed++) {
      const base = ui.runs.restore(state,save,{ ...template,seed });
      let run = ui.runs.restore(state,save,{ ...template,seed });
      const rand = ui.runs.random(seed);
      const banWave = 1 + seed % 4;
      for (let w = 1; w <= 16; w++) {
        const label = 'pool ' + (full ? 20 : 6) + ', seed ' + seed + ', wave ' + w;
        const offer = run.offers(w);
        if (w === 1) openers.add(offer.choices.join('/'));
        offer.choices.forEach(id => perkIds.add(id));
        const excluded = run.snapshot().banished;
        if (excluded) {
          const expected = base.offers(w);
          const slots = [...offer.choices,offer.extra];
          assert.ok(!slots.includes(excluded) && new Set(slots).size === 3,label);
          [...expected.choices,expected.extra].forEach((id,i) => {
            if (id !== excluded) assert.equal(slots[i],id,label);
          });
        }
        ui.draft(run,w);
        if (w % 5 === 0) cards(ui)[seed % 3].click();
        if (w === banWave) {
          ui.tap('Banish');
          const perks = cards(ui);
          perks[seed % perks.length].click();
          assert.ok(run.snapshot().banished,label);
        }
        if (run.snapshot().rerolls && rand() < 0.55) {
          const old = hand(ui).join('|');
          ui.tap('Reroll');
          if (old === hand(ui).join('|')) repeats++;
          redrawn++;
        }
        const choices = hand(ui);
        assert.equal(choices.length,4,label);
        assert.equal(new Set(choices).size,4,label);
        assert.ok(!choices.join('|').includes('undefined'),label);
        if (rand() < 0.25 && run.snapshot().debt < 11) ui.tap('Overleveraged');
        cards(ui)[Math.floor(rand()*4)].click();
        if (ui.runs.busy()) ui.tap('Play wave');
        assert.equal(ui.resumes() - startingResumes,++picks,label);
        const copy = ui.runs.restore(state,save,json(run.snapshot()));
        assert.ok(copy,label);
        assert.equal(copy.summary(),run.summary(),label);
        assert.deepEqual(copy.mods,run.mods,label);
        run = copy;
      }
      // Different acquisition order alone doesn't make a new perk build.
      builds.add(JSON.stringify(Object.entries(run.snapshot().skills).sort()));
    }
    assert.equal(repeats,0);
    if (process.env.HH_STRESS_SEEDS) console.log({
      pool:full ? 20 : 6, seeds:count, picks, redrawn, repeats,
      openerPairs:openers.size, seenPerks:perkIds.size, distinctPerkSetsAndRanks:builds.size
    });
  }
});

test('Soft Landing and Pocket Change are available on fresh saves and combine into Grace Period',()=>{
  const { runs, p, tap, draft } = setup();
  const state={avatar:'leo'};
  runs.stockroom(state,()=>{});
  tap('Pocket Change');
  tap('Quirk');
  tap('Soft Landing');
  runs.back();
  const run=runs.start(state,()=>{});
  assert.equal(Object.values(run.snapshot().levels).filter(Boolean).length,6);
  run.event('hit',p);
  assert.equal(p.zen,36);
  draft(run,1);
  tap('Pocket Change');
  assert.match(run.summary(),/Grace Period/);
  run.event('dip',p);
  assert.equal(p.dashCd,0.35);
  p.rush=38;
  run.event('flex',p);
  assert.equal(p.rush,14);
  assert.ok(state.stockroom.codex.includes('Grace Period'));
});