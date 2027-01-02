'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
require('../web/data.js');
require('../web/challenges.js');
const {start,score,circuits,record,recent,finishTime} = HH_TRIALS;
test('Boss Rush takes only bosses in order and never credits campaign resources', () => {
  assert.deepEqual(circuits.map(c => c.bosses.length),[3,4,7,2]);
  const state = {cash:11,maxLevelUnlocked:1};
  for(const c of circuits) {
    const race = start(c.id);
    assert.equal(score(race,{levelId:1,won:true},state),null);
    const results = c.bosses.map(b=>score(race,{levelId:b.id,won:true,elapsed:10.2},state));
    assert.equal(results.at(-1).fastest,true);
    assert.equal(results.at(-1).best.clean,c.bosses.length);
    assert.equal(score(race,{levelId:48,won:true},state),null);
    assert.equal(state.bossBest[c.id].wins,1);
  }
  assert.equal(state.cash,11);
  assert.equal(state.maxLevelUnlocked,1);
  assert.equal(finishTime(state.bossBest.all.time),'1:11.4');
  assert.equal(finishTime(59.97),'1:00.0');
});
test('Encore races both rematches without changing seven-boss training or historic bests',()=>{
  const roster = [10,20,32,36,40,44,48];
  assert.deepEqual(HH_TRIALS.bosses.map(b=>b.id),roster);
  assert.deepEqual(start('all').track.bosses.map(b=>b.id),roster);
  const old = {time:73,wins:2,clean:3,cleared:7};
  const state = {bossBest:{all:{...old}}};
  const race = start('encore');
  assert.deepEqual(race.track.bosses.map(b=>b.id),[52,56]);
  assert.equal(score(race,{levelId:56,won:true,elapsed:1},state),null);
  assert.equal(score(race,{levelId:52,won:true,elapsed:12},state).next.id,56);
  const win = score(race,{levelId:56,won:true,elapsed:20,lastHit:{}},state);
  assert.ok(win.complete && win.fastest);
  assert.deepEqual(state.bossBest,{all:old,encore:{time:32,wins:1,clean:1,cleared:2}});
  assert.equal(score(race,{levelId:56,won:true},state),null);
  assert.equal(state.bossBest.encore.wins,1);
});
test('A loss ends a circuit once and cannot erase or improve a clear time',()=>{
  const state = {bossBest:{classic:{time:85,wins:1,cleared:3,clean:2}}};
  const race = start('classic');
  score(race,{won:true,levelId:10,elapsed:9},state);
  const loss = score(race,{won:false,levelId:20,elapsed:4},state);
  assert.equal(loss.complete,false);
  assert.equal(race.cleared,1);
  assert.equal(score(race,{won:true,levelId:20,elapsed:5},state),null);
  assert.deepEqual(state.bossBest.classic,{time:85,wins:1,cleared:3,clean:2});
});
test('The local record book keeps the last twelve results and survives a reload',()=>{
  const state = {recentRuns:[null,'malformed']};
  for (let n=0;n<40;n++) record(state, {total:n,elapsed:n*2,lastHit:{source:'Bull charge',counter:'Dodge.'}},String(n),'Build');
  const rows = recent(JSON.parse(JSON.stringify(state)));
  assert.equal(rows.length,12);
  assert.equal(rows.at(-1).name,'28');
  assert.equal(rows[0].source,'Bull charge');
});
