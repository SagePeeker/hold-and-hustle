// Chrome integration, using the PWA with its origin shut down after installation.
// Set SCREENSHOTS to an existing folder for touch, attack and bonus stage captures.
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { serve,server } = require('./browser.cjs');

const bosses = [10,20,32,36,40,44,48];
const save = page => page.evaluate(()=>JSON.parse(localStorage.hold_and_hustle_save_v1));
const tap = (page,id) => page.locator('#'+id).tap();
const shot = async (page,name) => {
  if (!process.env.SCREENSHOTS) return;
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  await page.screenshot({path:path.join(process.env.SCREENSHOTS,'v10-'+name+'.png')});
};

// Observe PCM reaching Web Audio from the real HTMLAudioElement. The analyser
// does not connect to the speakers or replace the game's own output chain.
function observeAudio() {
  const create = AudioContext.prototype.createMediaElementSource;
  AudioContext.prototype.createMediaElementSource = function(media) {
    const source = create.call(this,media);
    const meter = this.createAnalyser();
    const samples = new Float32Array(meter.fftSize);
    source.connect(meter);
    window.playing = file=>{
      if (!media.currentSrc.endsWith(file) || media.muted || media.volume<=0 ||
          media.paused || media.currentTime<.09 || this.state!=='running') return false;
      meter.getFloatTimeDomainData(samples);
      return samples.some(v=>Math.abs(v)>.005);
    };
    window.lastVoice = ()=>[media.currentSrc,media.currentTime,media.error?.message,this.state];
    return source;
  };
}

async function expectVoice(page,file) {
  try {
    await page.waitForFunction(file=>window.playing?.(file),file,{timeout:4500});
  } catch (error) {
    const observed = await page.evaluate(()=>window.lastVoice?.());
    throw Error('Expected audible '+file+' but observed '+JSON.stringify(observed),{cause:error});
  }
}

async function recordings() {
  const decoder = new OfflineAudioContext(1,1,24000);
  const clips = [];
  for (const q of HH_COMEDY.all) {
    const file = HH_VOICE_MANIFEST.byKey[q.voiceKey];
    if (!file) throw Error('No studio recording for '+q.text);
    const response = await fetch(file);
    if (!response.ok) throw Error('Offline fetch failed for '+file);
    const audio = await decoder.decodeAudioData(await response.arrayBuffer());
    const pcm = audio.getChannelData(0);
    let power = 0, signature = 0;
    for (const v of pcm) {
      power += v*v;
      signature = Math.imul(signature,31) + Math.round(v*32767) | 0;
    }
    if (audio.duration<.3 || Math.sqrt(power/pcm.length)<.005) throw Error('Silent/short clip '+file);
    clips.push({key:q.voiceKey,text:q.text,file,signature,seconds:audio.duration});
  }
  return clips;
}

async function sampler(page,clips) {
  await tap(page,'btn-settings');
  const section = page.locator('.guide').filter({has:page.locator('#joke-pick')});
  if (!await section.evaluate(el=>el.open)) await section.locator('summary').tap();
  assert.equal(await page.locator('#joke-pick option').count(),clips.length);
  for (const [i,q] of clips.entries()) {
    await page.selectOption('#joke-pick',String(i));
    assert.ok((await page.textContent('#joke-text')).includes(q.text),'Mismatch for '+q.file);
    await tap(page,'test-joke');
    await expectVoice(page,q.file);
  }
  await shot(page,'sampler');
  for (const [control,i] of [['joke-next',0],['joke-prev',clips.length-1]]) {
    await tap(page,control);
    assert.equal(await page.inputValue('#joke-pick'),String(i));
    await expectVoice(page,clips[i].file);
  }
  await tap(page,'btn-close-prefs');
  console.log('All '+clips.length+' sampler options produced non-silent Web Audio offline.');
}

async function touchVictory(page) {
  await tap(page,'btn-play');
  if (await page.isVisible('#screen-story')) await tap(page,'btn-story-skip');
  await page.waitForSelector('#hud');
  for (const [width,height] of [[320,480],[412,915],[390,844]]) {
    await page.setViewportSize({width,height});
    await page.waitForFunction(()=>['btn-hold','btn-dash','btn-flex','joy-zone','btn-pause'].every(id=>{
      const control = document.getElementById(id);
      const r = control.getBoundingClientRect();
      return r.width>=40 && r.height>=40 && r.left>=0 && r.right<=innerWidth+1 &&
        r.top>=0 && r.bottom<=innerHeight+1 &&
        control.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    }));
    await shot(page,'hud-'+width+'x'+height);
  }
  const cdp = await page.context().newCDPSession(page);
  const input = (type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const stick = {x:88,y:700,id:1};
  const move = {...stick,y:640};
  const hold = await page.locator('#btn-hold').boundingBox();
  const press = {x:hold.x+hold.width/2,y:hold.y+hold.height/2,id:2};
  try {
    await input('touchStart',stick);
    await input('touchMove',move);
    await input('touchStart',move,press);
    await page.waitForSelector('#btn-hold.active');
    await page.waitForSelector('#joy-base.floating-active');
    await shot(page,'touch');
    await input('touchEnd');
    await input('touchStart',stick);
    await input('touchMove',move);
    await page.waitForSelector('#screen-result',{timeout:20000});
  } finally {
    await input('touchEnd');
    await cdp.detach();
  }
  assert.ok((await save(page)).clearedLevels.includes(1));
  assert.equal((await page.textContent('#result-title')).trim(),'No spy is taking this!');
  const file = await page.evaluate(()=>{
    const title = document.getElementById('result-title').textContent.trim();
    const line = HH_COMEDY.all.find(q=>q.text===title);
    return HH_VOICE_MANIFEST.byKey[line?.voiceKey];
  });
  assert.ok(file,'The first campaign win is missing a studio recording');
  await expectVoice(page,file);
  await shot(page,'first-win');
  await page.evaluate(()=>HH_ON_BACK());
  console.log('First victory via multi-touch joystick and HOLD, with recorded spy line.');
}

// Advance only through stick, HOLD and Flex. No damage, score, callback or
// position injection. Stop the clock at interesting points for screenshots.
async function installDriver(page) {
  await page.addScriptTag({content:require('./routes.cjs').toString()});
  await page.evaluate(()=>{
    const begin = HH_ENGINE.createSession, create = HH_COMBAT.create;
    const draw = HH_SIGNATURES.draw;
    window.attacks = new Set();
    HH_SIGNATURES.draw = (ctx,move)=>{
      draw(ctx,move);
      if (ctx.canvas.id!=='game-canvas') return;
      if (move.parts.some(a=>a.warning)) attacks.add(move.name+' warning');
      if (move.parts.some(a=>a.live)) attacks.add(move.name+' active');
    };
    let host;
    HH_COMBAT.create = (def,h)=>{host=h;return create(def,h);};
    HH_ENGINE.createSession = (def,state,cb)=>{
      let result,frame=0;
      const game = begin(def,state,{...cb,onEnd(r){result=r;cb.onEnd(r);}});
      const step = game.update;
      game.update = ()=>{};
      const route = routes(def), p = host.player;
      const boss = host.enemies.find(e=>e.type==='dragon');
      let warning,active;
      window.advance = (win,stop='end')=>{
        for (;frame<5400&&!result;) {
          const fight = boss && !boss.dead && p.y<405;
          let t = route(p.x,p.y);
          if (!t) throw Error('No route from '+[p.x,p.y]+' in L'+def.id);
          for (let j=0;j<5&&t.next;j++) t=t.next;
          if (fight) t={x:210,y:win?354:295};
          const dx=t.x-p.x, dy=t.y-p.y, k=.75/Math.max(24,Math.hypot(dx,dy));
          if (win && p.flexCharge>=100 && (!boss||fight)) game.triggerFlex();
          step(1/60,{x:dx*k,y:dy*k,hold:!!win&&!!fight&&frame%72<40});
          frame++;
          const action = boss?.action;
          if (action?.signature) {
            const parts = action.signature.parts;
            if (parts.some(a=>a.warning && a.progress>=.4)) warning=action.signature.name;
            if (parts.some(a=>a.live && a.f>=.25)) active=action.signature.name;
          }
          if (stop==='warn' && warning || stop==='active' && active ||
              stop==='start' && frame>=60 || stop==='rage' && boss?.enraged) break;
        }
        return {id:def.id,warning,active,enraged:boss?.enraged,won:result?.won,hp:p.hp,position:[p.x,p.y],
          floor:HH_COMBAT.trap(def),style:def.bossStyle,hits:result?.hits};
      };
      return game;
    };
  });
}

const cues = (page,id) => page.evaluate(id=>HH_COMEDY.cues[id].map(q=>HH_VOICE_MANIFEST.byKey[q.voiceKey]),id);

async function practice(page,clips) {
  await installDriver(page);
  await tap(page,'btn-boss');
  const moves = new Set(), intro = new Set(), replies = new Set();
  for (const id of bosses) {
    await page.selectOption('#boss-select',String(id));
    await tap(page,'train-boss');
    const [opening,rage] = await cues(page,id);
    await expectVoice(page,opening);
    intro.add(opening);
    const warning = await page.evaluate(()=>advance(false,'warn'));
    const guide = await page.evaluate(style=>HH_SIGNATURES.guide(style),warning.style);
    assert.equal(warning.warning,guide.name,'No telegraph for '+id);
    assert.ok(guide.counter && guide.phase2);
    assert.equal(await page.textContent('#boss-attack'),guide.name);
    assert.equal(await page.textContent('#boss-tip'),guide.counter+' '+guide.phase2);
    await page.waitForFunction(name=>attacks.has(name+' warning'),guide.name);
    const banner = page.locator('#subtitle-banner');
    if (await banner.isVisible()) {
      assert.ok((await banner.boundingBox()).y >= 130,'Boss caption covers the health bar');
    }
    await shot(page,'warn-'+id);
    const active = await page.evaluate(()=>advance(false,'active'));
    assert.equal(active.active,guide.name,'No active attack for '+id);
    await page.waitForFunction(name=>attacks.has(name+' active'),guide.name);
    moves.add(guide.name);
    await shot(page,'attack-'+id);
    const loss = await page.evaluate(()=>advance(false));
    assert.ok(loss.won===false && loss.hits?.length,'No training defeat at L'+id);
    const reaction = await page.innerText('#joke-extra');
    const clip = clips.find(q=>q.key.startsWith('vo_boss'+id+'_') && reaction.includes(q.text));
    assert.ok(clip,'Wrong boss voice for '+id+' / '+reaction);
    await expectVoice(page,clip.file);
    replies.add(clip.file);
    await shot(page,'training-'+id);
    await tap(page,'btn-result-primary');
    const second = await page.evaluate(()=>advance(true,'rage'));
    assert.ok(second.enraged,'No second phase at L'+id);
    await expectVoice(page,rage);
    const win = await page.evaluate(()=>advance(true));
    assert.ok(win.won,'Cannot defeat L'+id+' after a training loss');
    await tap(page,'btn-result-boss');
  }
  assert.equal(moves.size,7);
  assert.equal(intro.size,7);
  assert.equal(replies.size,7);
  for (const id of bosses) {
    await page.selectOption('#boss-select',String(id));
    await tap(page,'boss-listen');
    const [opening] = await cues(page,id);
    await expectVoice(page,opening);
  }
  await shot(page,'boss-preview');
  assert.deepEqual((await save(page)).clearedLevels,[1]);
  console.log('Seven boss introductions, warnings, active attacks, defeat responses, second-phase lines and wins.');
}

async function bonusStages(page) {
  // Model an existing, finished v9 campaign. Individual postgame results and
  // unlocks are earned exclusively through the live engine and its normal UI.
  await page.evaluate(()=>{
    const previous = JSON.parse(localStorage.hold_and_hustle_save_v1);
    const clearedLevels = Array.from({length:47},(_,i)=>i+1);
    localStorage.hold_and_hustle_save_v1 = JSON.stringify({...previous,
      maxLevelUnlocked:48, clearedLevels,
      levelStars:Object.fromEntries(clearedLevels.map(n=>[n,2])),
      seenChapters:HH_DATA.STORY_CHAPTERS.map(ch=>ch.id),
      upgrades:Object.fromEntries(HH_DATA.LIFE_UPGRADES.map(u=>[u.id,6]))});
  });
  await page.reload();
  assert.equal((await save(page)).maxLevelUnlocked,48,'Reaching L48 must not unlock overtime');
  await page.evaluate(()=>{
    const previous = JSON.parse(localStorage.hold_and_hustle_save_v1);
    previous.clearedLevels.push(48);
    previous.levelStars[48]=2;
    localStorage.hold_and_hustle_save_v1=JSON.stringify(previous);
  });
  await page.reload();
  assert.equal((await save(page)).maxLevelUnlocked,49,'V9 campaign completion should open overtime');
  assert.ok(!await page.evaluate(()=>HH_ART.polarCrown),'Crown granted before L56');
  await installDriver(page);
  await tap(page,'btn-play');
  for (let id=49;id<=56;id++) {
    if (await page.isVisible('#screen-story')) await tap(page,'btn-story-skip');
    assert.equal(await page.innerText('#hud-lvl-num'),'L'+id);
    const stage = await page.evaluate(()=>advance(true,'start'));
    assert.equal(stage.floor,id<=52?'MINUTE HAND':'STAR LINK');
    await shot(page,'level-'+id);
    if (id===52 || id===56) {
      const [opening,rage] = await cues(page,id);
      await expectVoice(page,opening);
      const phase = await page.evaluate(()=>advance(true,'rage'));
      assert.ok(phase.enraged,'No second phase at L'+id);
      await expectVoice(page,rage);
    }
    const end = await page.evaluate(()=>advance(true));
    assert.ok(end.won,'L'+id+' did not finish '+JSON.stringify(end));
    const s = await save(page);
    assert.ok(s.clearedLevels.includes(id) && s.levelStars[id]>0);
    assert.equal(s.maxLevelUnlocked,Math.min(56,id+1));
    if (id===52) assert.ok(s.trophies.includes('time_keeper'));
    if (id===56) assert.ok(s.trophies.includes('polar_star'));
    if (id!==56) await tap(page,'btn-result-primary');
  }
  await shot(page,'bonus-win');
  await page.reload();
  const final = await save(page);
  assert.equal(final.maxLevelUnlocked,56);
  assert.equal(final.clearedLevels.length,56);
  assert.ok(await page.evaluate(()=>HH_ART.polarCrown),'Crown missing after reload');
  assert.match(await page.innerText('#title-rank'),/Polar Crown/i);
  console.log('Finished save unlocked L49. All eight bonus stages earned stars, trophies and a persistent crown.');
}

async function run() {
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH || undefined});
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{ if (msg.type()==='error') errors.push(msg.text()); });
  page.on('response',r=>{ if (r.status()>=400) errors.push(r.status()+' '+r.url()); });
  page.setDefaultTimeout(8000);
  try {
    await page.addInitScript(observeAudio);
    await page.goto(await serve());
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:45000});
    await context.setOffline(true);
    server.close();
    server.closeAllConnections();
    const response = await page.reload();
    assert.ok(response.fromServiceWorker(),'Offline reload did not use the local cache');
    await touchVictory(page);
    const clips = await page.evaluate(recordings);
    assert.ok(clips.length>=88,'Missing v10 recordings in the sampler');
    assert.equal(new Set(clips.map(c=>c.file)).size,clips.length,'Reused recording path');
    assert.equal(new Set(clips.map(c=>c.signature)).size,clips.length,'Repeated recording waveform');
    const seconds = clips.reduce((t,c)=>t+c.seconds,0);
    console.log('Decoded '+clips.length+' distinct recordings offline, '+seconds.toFixed(1)+' seconds of speech.');
    await practice(page,clips);
    await bonusStages(page);
    await sampler(page,clips);
    assert.deepEqual(errors,[]);
  } catch(error) {
    await shot(page,'failure');
    console.error(errors,await page.evaluate(()=>[document.body.innerText.slice(0,450),window.lastVoice?.()]));
    throw error;
  } finally {
    if (server.listening) server.close();
    await browser.close();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
