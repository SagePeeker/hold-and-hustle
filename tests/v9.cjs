// Run with Playwright and Chrome. Set CHROME_PATH for a system browser.
// Check the packaged file:// build with real controls and studio playback.
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const entry = pathToFileURL(path.resolve(__dirname,'../web/index.html')).href;
const sizes = [{width:320,height:480},{width:390,height:844},{width:412,height:915}];
const output = process.env.SCREENSHOTS;
const spy = 'No spy is taking this!';

function observeVoices() {
  const trace = window.traces = {media:[]};
  const original = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function() {
    trace.media.push(this.src);
    trace.lastAudio = this;
    return original.call(this);
  };
}

// All seven characters face the same camera at the same timestamp. Test both
// the preview and the in-game renderer. Compare opaque silhouettes, ignoring RGB,
// so swapping an identical character's palette cannot pass the regression.
function compareBosses() {
  const levels = HH_DATA.LEVELS.filter(l => l.isBoss && l.id <= 48);
  const size = 244;
  const gallery = document.createElement('canvas');
  gallery.width = size * levels.length;
  gallery.height = size * 2;
  const sheet = gallery.getContext('2d');
  sheet.fillStyle = '#e8dcc2';
  sheet.fillRect(0,0,gallery.width,gallery.height);
  const reports = [];
  for (const row of [0,1]) {
    const masks = levels.map((level,i) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d',{willReadFrequently:true});
      const mid = size/2;
      if (row === 0) HH_ART.drawBossPreview(ctx, level.bossStyle, mid,mid,174,0.7);
      else {
        const raw = level.enemies.find(e => e.style === level.bossStyle);
        if (!raw) throw Error('Missing boss enemy in L'+level.id);
        HH_ART.drawEnemy(ctx,{...raw,x:mid,y:mid,stun:0,enraged:false},0.7);
      }
      sheet.drawImage(canvas,i*size,row*size);
      const rgba = ctx.getImageData(0,0,size,size).data;
      const mask = new Uint8Array(size*size);
      let pixels = 0;
      for (let p=0; p<mask.length; p++) {
        if (rgba[p*4+3] >= 240) { mask[p]=1; pixels++; }
      }
      if (pixels < 1800 || pixels > size*size*.75) throw Error('Invalid raster for '+level.name+': '+pixels);
      return mask;
    });
    let minDifference = 1, comparisons = 0, pair;
    for (let i=0; i<masks.length; i++) for (let j=0; j<i; j++) {
      let xor = 0, union = 0;
      for (let p=0;p<masks[i].length;p++) {
        xor += masks[i][p] ^ masks[j][p];
        union += masks[i][p] | masks[j][p];
      }
      comparisons++;
      if (xor/union < minDifference) {
        minDifference = xor/union;
        pair = [levels[i].name,levels[j].name];
      }
    }
    reports.push({comparisons,minDifference,pair});
  }
  return { reports, gallery:gallery.toDataURL(), ids:levels.map(l=>l.id) };
}

async function checkBosses(page,shot) {
  const {reports,gallery,ids} = await page.evaluate(compareBosses);
  if (output) fs.writeFileSync(path.join(output,'v9-bosses.png'),Buffer.from(gallery.split(',')[1],'base64'));
  assert.deepEqual(ids,[10,20,32,36,40,44,48]);
  for (const [i,r] of reports.entries()) {
    assert.equal(r.comparisons,21);
    assert.ok(r.minDifference > 0.08, 'Silhouettes too similar: '+JSON.stringify(r));
    console.log(i ? 'In-game' : 'Preview', 'closest pair', r.pair, (100*r.minDifference).toFixed(1)+'% silhouette difference');
  }
  // Exercise both attack phases with the real renderer before any title
  // interaction. Reload to discard temporary in-memory observers and subtitles.
  await page.addScriptTag({content:require('./routes.cjs').toString()});
  const wins = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 390;
    canvas.height = 844;
    const ctx = canvas.getContext('2d');
    const create = HH_COMBAT.create;
    let host;
    HH_COMBAT.create = (def,h) => { host = h; return create(def,h); };
    const upgrades = Object.fromEntries(HH_DATA.LIFE_UPGRADES.map(u=>[u.id,6]));
    return HH_DATA.LEVELS.filter(l=>l.isBoss && l.id<=48).map(def=>{
      let result, rendered = false, enraged = false;
      const game = HH_ENGINE.createSession(def,{upgrades,maxLevelUnlocked:48},{onEnd:r=>result=r});
      const route = routes(def);
      const p = host.player, boss = host.enemies.find(e=>e.style===def.bossStyle);
      for (let i=0;i<5400 && !result;i++) {
        const fight = !boss.dead && p.y<405;
        let t = route(p.x,p.y);
        for(let j=0;j<5 && t.next;j++) t=t.next;
        if(fight) t={x:210,y:354};
        const dx=t.x-p.x, dy=t.y-p.y, k=.75/Math.max(24,Math.hypot(dx,dy));
        if(fight && p.flexCharge>=100) game.triggerFlex();
        game.update(1/60,{x:dx*k,y:dy*k,hold:fight && i%72<40});
        if(!boss.dead && p.y<500 && i%30===0) {
          game.render(ctx,390,844);
          if(boss.enraged) enraged=true;
          else rendered=true;
        }
      }
      return result?.won && rendered && enraged ? def.id : null;
    });
  });
  assert.deepEqual(wins,ids,'All seven fights must render both phases and finish');
  await page.reload();
  await page.locator('#btn-boss').tap();
  const roster = page.locator('#boss-roster button');
  assert.equal(await roster.count(),7);
  for(let i=0; i<ids.length; i++) {
    await roster.nth(i).tap();
    assert.equal(await page.inputValue('#boss-select'),String(ids[i]));
    assert.equal(await roster.nth(i).getAttribute('aria-pressed'),'true');
    assert.equal(await page.getAttribute('#boss-portrait','aria-label'), await roster.nth(i).getAttribute('aria-label'));
    await page.waitForFunction(() => {
      const c = document.getElementById('boss-portrait');
      const px = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      return px.some((v,n) => n%4 === 3 && v > 200);
    });
  }
  for(const size of sizes) {
    await page.setViewportSize(size);
    await page.selectOption('#boss-select','20');
    await checkControls(page,['#boss-select','#train-boss','#boss-roster','#boss-portrait','.trial-hero p']);
    const panel = page.locator('#screen-boss .panel');
    assert.ok(await panel.evaluate(el => el.scrollWidth<=el.clientWidth+1),'Boss Rush scrolls horizontally');
    await panel.evaluate(el=>{el.scrollTop=0;});
    await shot('boss-'+size.width);
  }
  await page.locator('[data-close=boss]').tap();
}

async function checkControls(page,selectors) {
  for(const selector of selectors) {
    const node = page.locator(selector);
    await node.scrollIntoViewIfNeeded();
    const ok = await node.evaluate(el => {
      const r = el.getBoundingClientRect();
      const mid = document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return r.width > 0 && r.height > 0 && r.left >= -1 && r.right <= innerWidth+1 &&
        el.scrollWidth <= el.clientWidth + 2 && !!mid &&
        (el.contains(mid) || getComputedStyle(el).pointerEvents === 'none');
    });
    assert.ok(ok,'Clipped or obscured control '+selector+' at '+page.viewportSize().width);
  }
}

async function run() {
  const browser = await chromium.launch({ headless:true, executablePath:process.env.CHROME_PATH || undefined });
  const page = await browser.newPage({viewport:sizes[1],isMobile:true,hasTouch:true});
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  const tap = id => page.locator('#'+id).tap();
  const shot = async name => {
    if(output) await page.screenshot({path:path.join(output,'v9-'+name+'.png')});
  };
  const save = () => page.evaluate(() => JSON.parse(localStorage.hold_and_hustle_save_v1));
  const source = title => page.evaluate(text=>{
    const q = HH_COMEDY.all.find(line=>line.text===text);
    if (!q || !HH_VOICE_MANIFEST.byKey[q.voiceKey]) throw Error('Missing recording for '+text);
    return HH_VOICE_MANIFEST.byKey[q.voiceKey];
  },title);
  const expectClip = (src,after=0) => page.waitForFunction(({src,after})=>{
    const audio = traces.lastAudio;
    return traces.media.length>after && audio?.currentSrc.endsWith(src) &&
      audio.currentTime>.1 && !audio.muted && audio.volume>0;
  },{src,after});
  async function settings(value,preview) {
    await tap('btn-settings');
    const section = page.locator('.guide').filter({has:page.locator('#voice-frequency')});
    if (!await section.evaluate(el=>el.open)) await section.locator('summary').tap();
    await page.selectOption('#voice-frequency',value);
    await checkControls(page,['#voice-frequency','#btn-voice-style','#btn-test-voice','#joke-pick','#test-joke']);
    assert.equal(await page.locator('#joke-pick option').count(),await page.evaluate(()=>HH_COMEDY.all.length));
    await shot('settings-'+page.viewportSize().width);
    if(preview) {
      await page.selectOption('#voice-cast','av_chai');
      await tap('btn-test-voice');
      await page.waitForFunction(()=>traces.lastAudio?.currentTime > .1);
      assert.match(await page.evaluate(()=>traces.lastAudio.currentSrc), /av_chai\.mp3$/);
    }
    assert.equal((await save()).prefs.voiceFrequency,value);
    await tap('btn-close-prefs');
  }
  async function victory(n) {
    if (n === 1) {
      await tap('btn-play');
      if(await page.isVisible('#screen-story')) await tap('btn-story-skip');
    } else {
      await tap('btn-open-levels');
      await page.locator('.lvl-card').first().tap();
    }
    await page.waitForSelector('#hud');
    assert.equal(await page.innerText('#hud-lvl-num'),'L1');
    await page.keyboard.down('w');
    try { await page.waitForSelector('#screen-result',{timeout:20000}); }
    finally { await page.keyboard.up('w'); }
    assert.equal((await save()).winCount,n);
    assert.ok((await save()).clearedLevels.includes(1));
    await checkControls(page,['#result-title','#btn-result-primary']);
    return (await page.textContent('#result-title')).trim();
  }
  try {
    await page.addInitScript(observeVoices);
    await page.goto(entry);
    await page.evaluate(()=>document.fonts.ready);
    for(const size of sizes) {
      await page.setViewportSize(size);
      await checkControls(page,['#btn-play','#btn-settings','#btn-boss','#btn-endless','#btn-daily']);
      await shot('home-'+size.width);
    }
    await checkBosses(page,shot);
    await page.setViewportSize(sizes[1]);
    await settings('rare', true);
    assert.equal(await victory(1),spy);
    assert.match(await page.innerText('#joke-extra'),/graphics card/);
    const intro = await source(spy);
    await expectClip(intro);
    await checkControls(page,['#joke-replay']);
    const first = await page.evaluate(()=>traces.media.length);
    await tap('joke-replay');
    await expectClip(intro,first);
    await shot('win');
    await page.evaluate(()=>HH_ON_BACK());
    await page.setViewportSize(sizes[0]);
    const second = await victory(2);
    assert.notEqual(second,spy);
    await page.waitForTimeout(350);
    const clip = await source(second);
    assert.ok(!await page.evaluate(src=>traces.media.some(s=>s.endsWith(src)),clip),'Rare automatically played a studio cut');
    await checkControls(page,['#joke-replay']);
    await tap('joke-replay');
    await expectClip(clip);
    await shot('rare-small');
    await page.evaluate(()=>HH_ON_BACK());
    await page.setViewportSize(sizes[2]);
    await settings('off',false);
    const third = await victory(3);
    assert.ok(!await page.isVisible('#joke-replay'));
    assert.ok(!await page.isVisible('#joke-panel'));
    assert.equal(third,'Vault secured!');
    assert.equal((await save()).comedy.plays,2);
    await shot('off');
    await page.reload();
    assert.equal((await save()).prefs.voiceFrequency,'off');
    // An explicit preview should still work with automatic quips off,
    // while the master voice switch must prevent it.
    await page.setViewportSize(sizes[0]);
    await tap('btn-settings');
    const section = page.locator('.guide').filter({has:page.locator('#voice-frequency')});
    if (!await section.evaluate(el=>el.open)) await section.locator('summary').tap();
    await page.selectOption('#joke-pick','0');
    await checkControls(page,['#voice-frequency','#joke-pick','#test-joke']);
    await tap('test-joke');
    await expectClip(intro);
    await shot('settings-small');
    await tap('tog-voice');
    assert.ok(await page.isDisabled('#test-joke'));
    await tap('tog-voice');
    assert.ok(await page.isEnabled('#test-joke'));
    assert.deepEqual(errors,[]);
    console.log('Three campaign wins, studio playback, replay, Rare and Off passed.');
  } catch(e) {
    await shot('failure');
    console.error(errors,await page.evaluate(()=>[document.body.innerText.slice(0,380),traces?.media]));
    throw e;
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
