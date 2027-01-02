'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
window.HH_ACCESS = {};
window.HH_AUDIO = new Proxy({}, { get: () => () => {} });
for (const script of ['data','runs','signatures','combat','engine']) require('../web/'+script+'.js');
const styles = ['crimson','obsidian','cosmic','lantern','gale','abyss','eclipse'];
const source = (style,enraged=false) => ({ type:'dragon', style, name:'Test boss', enraged, x:210,y:260,r:46,hp:5,cycle:3.3 });
const target = () => ({ x:210,y:425,vx:0,vy:0 });
const idle = {x:0,y:0}, hold = {...idle,hold:true};
let host;
const original = HH_COMBAT.create;
HH_COMBAT.create = (def,h) => {
  host = h;
  return original(def,h);
};

function duel(style, rage=false, hp=3) {
  let loss;
  const def = { ...HH_DATA.LEVELS[9], enemies:[source(style)], trap:'BOSS',
    obstacles:[], chillZones:[], heals:[], coins:[], dips:[] };
  const game = HH_ENGINE.createSession(def, {vfx:0}, {onEnd:r=>{ loss=r; }});
  const e = host.enemies[0];
  e.enraged=rage;
  e.delay=0;
  Object.assign(host.player,target(),{invuln:0,hp});
  return { game, e, p:host.player, result:() => loss };
}

for(const style of styles) {
  test(style+' · first cast warns, deals named damage and can be parried at 30/60/120 Hz', () => {
    const guide=HH_SIGNATURES.guide(style);
    assert.ok(guide.name && guide.counter && guide.phase2);
    for(const hz of [30,60,120]) {
      const loss=duel(style,false,1);
      let frames=0;
      while(!loss.result() && frames<2*hz) {
        loss.game.update(1/hz,idle);
        if(!frames) {
          assert.equal(loss.e.action.signature.style,style);
          assert.ok(loss.e.action.signature.parts[0].warning);
          assert.equal(loss.e.action.slot,'heavy');
        }
        frames++;
      }
      assert.ok(frames/hz>=.75-1e-6 && frames/hz<1.95, 'windup and impact');
      const {hits,lastHit} = loss.result();
      assert.equal(hits.length,1);
      assert.equal(lastHit.source,guide.name);
      assert.equal(lastHit.counter,guide.counter);
      assert.equal(lastHit.attacker,'Test boss');
      const retry=duel(style);
      for(let i=0;i<=frames;i++) retry.game.update(1/hz,i<frames-hz*.16?idle:hold);
      assert.equal(retry.p.parries,1);
      assert.equal(retry.p.hp,3);
      assert.equal(retry.e.action,null);
      assert.ok(retry.e.stun>0);
    }
  });
}

test('Every first-phase signature has a safe route after the aim is fixed', () => {
  const safe = {
    crimson:[325,425], obsidian:[210,500], cosmic:[350,425], lantern:[257,425],
    gale:[210,480], abyss:[320,425], eclipse:[335,350]
  };
  for(const style of styles) {
    const p=target(), m=HH_SIGNATURES.create(source(style),p,900);
    [p.x,p.y]=safe[style];
    for(let i=-45;i<=72;i++) assert.equal(HH_SIGNATURES.step(m,i/60,p,1/60),null,style);
  }
});

test('A base-speed player can walk clear after seeing the warning without HOLD or a dash', () => {
  // Each plan starts with 150 ms of reaction time, then uses only stick input.
  const stick = {
    crimson:[.95,0,.75], obsidian:[0,.75,.5], cosmic:[0,.92,.98],
    lantern:[.7,0,.45], gale:[0,.78,.6], abyss:[1,0,.8], eclipse:[-1,0,1.1]
  };
  for(const [style,[x,y,seconds]] of Object.entries(stick)) for(const hz of [30,60,120]) {
    const {game,p}=duel(style);
    for(let i=0;i<2*hz;i++) {
      const t=i/hz;
      game.update(1/hz,t>=.15 && t<.15+seconds ? {x,y} : idle);
    }
    assert.equal(p.hp,3,style+' at '+hz+' Hz');
    assert.equal(p.parries,0);
  }
});

test('Enraged follow-ups have live hitboxes, obey warning time and share one damage budget', () => {
  for(const style of styles) {
    const m=HH_SIGNATURES.create(source(style,true),target(),900);
    const second=m.parts.at(-1);
    assert.ok(second.delay>0 && second.delay+second.duration<=1.2,style);
    HH_SIGNATURES.step(m,second.delay-.7,target(),1/60);
    assert.ok(second.warning && !second.live);
    const t=second.delay+second.duration*.55;
    HH_SIGNATURES.step(m,t,target(),1/60);
    const p={...target(),x:second.x,y:second.y};
    if (style==='crimson') {
      p.x+=150*Math.cos(second.aim); p.y+=150*Math.sin(second.aim);
    } else if (style==='cosmic') {
      p.x-=second.r*Math.cos(second.gap); p.y-=second.r*Math.sin(second.gap);
    } else if (style==='eclipse') {
      p.x+=140*Math.cos(second.angle);p.y+=140*Math.sin(second.angle);
    }
    assert.equal(HH_SIGNATURES.step(m,t,p,1/60),second,style);
    const run=duel(style,true);
    for(let i=0;i<121;i++) {
      run.game.update(1/60,idle);
      // Intentionally remove normal invulnerability to check the cast limit.
      run.p.invuln=0;
    }
    assert.equal(run.p.hp,2,style);
  }
});

test('A signature and a standard ring alternate. A new phase immediately gets its upgraded signature', () => {
  for(const style of styles) {
    const {e,game,p}=duel(style);
    const seen=[];
    let action=null;
    for(let frame=0;frame<600 && seen.length<3;frame++) {
      p.invuln=2;
      game.update(1/60,idle);
      if(e.action && e.action!==action) {
        action=e.action;
        seen.push(action.signature?.style || 'ring');
      }
    }
    assert.deepEqual(seen,[style,'ring',style]);
    p.flexCharge=100; p.x=e.x; p.y=e.y;
    assert.ok(game.triggerFlex());
    assert.equal(e.action,null);
    assert.ok(e.stun>0);
    e.enraged=true;
    Object.assign(p,target());
    for(let i=0;i<240 && !e.action;i++) game.update(1/60,idle);
    assert.equal(e.action.signature.rage,true);
  }
});

test('Gravity Well favors an unobstructed escape and HOLD breaks the angler pull', () => {
  const level=HH_DATA.LEVELS[31];
  const p={...target(),y:450};
  const m=HH_SIGNATURES.create(source('cosmic'),p,level.height,level.obstacles);
  const gap=m.parts[0].gap;
  for(let d=0;d<=120;d+=4) {
    const x=p.x+Math.cos(gap)*d,y=p.y+Math.sin(gap)*d;
    assert.ok(!level.obstacles.some(o=>x>o.x-15 && x<o.x+o.w+15 && y>o.y-15 && y<o.y+o.h+15));
    if(d>=16) assert.equal(HH_SIGNATURES.step(m, .64*(1-d/104), {x,y},1/60),null);
  }
  const jaws=HH_SIGNATURES.create(source('abyss'),target(),900);
  for(const holding of [true,false]) {
    const hero={...target(),x:275,holding};
    HH_SIGNATURES.step(jaws,-.2,hero,1/60);
    assert.equal(hero.vx<0,!holding);
    assert.equal(hero.x,275,'wall resolution stays with the engine');
  }
});

test('Warning and impact geometry draw at finite coordinates in both accessibility modes', () => {
  const patterns=new Set();
  for(const enabled of [false,true]) {
    HH_ACCESS.highContrast=HH_ACCESS.reduceMotion=enabled;
    for(const style of styles) {
      const m=HH_SIGNATURES.create(source(style,true),target(),900);
      let depth=0, warnings=0, impacts=0;
      const operations=[];
      const c=new Proxy({
        save() { depth++; },
        restore() { assert.ok(--depth>=0); }
      },{get(obj,key) {
        return obj[key] || ((...args)=>{
          assert.ok(args.every(v=>typeof v!=='number'||Number.isFinite(v)));
          if(key==='arc') assert.ok(args[2]>=0);
          if(key==='setLineDash' && args[0].length) warnings++;
          if(key==='stroke' && m.age>0) impacts++;
          operations.push(key);
        });
      }});
      for(let i=-45;i<72;i+=3) {
        HH_SIGNATURES.step(m,i/60,target(),1/60);
        HH_SIGNATURES.draw(c,m);
        assert.equal(depth,0);
      }
      assert.ok(warnings && impacts,style);
      if(!enabled) patterns.add(operations.join(','));
    }
  }
  assert.equal(patterns.size,7);
  HH_ACCESS.highContrast=HH_ACCESS.reduceMotion=false;
});
