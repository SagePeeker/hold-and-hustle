// Chrome touch test. Accelerate the simulation with ordinary control inputs only.
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
async function run() {
  const browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH || undefined});
  const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors = [];
  page.on('pageerror', e => {console.error(e);errors.push(e.message);});
  page.setDefaultTimeout(6000);
  const tap = id => page.locator('#'+id).tap();
  const save = () => page.evaluate(() => JSON.parse(localStorage.hold_and_hustle_save_v1 || '{}'));
  const shot = async name => {
    if (process.env.SCREENSHOTS) await page.screenshot({path:path.join(process.env.SCREENSHOTS,'v8-'+name+'.png')});
  };
  try {
    await page.goto(pathToFileURL(path.resolve(__dirname,'../web/index.html')).href);
    await page.evaluate(()=>document.fonts.ready);
    await shot('home');
    await tap('btn-settings');
    await page.locator('.guide summary').first().tap();
    for(const id of ['highContrast','reduceMotion','haptics']) await tap(id);
    await page.reload();
    const prefs = (await save()).prefs;
    assert.ok(prefs.highContrast && prefs.reduceMotion && !prefs.haptics);
    await page.addScriptTag({content:require('./routes.cjs').toString()});
    await page.evaluate(()=>{
      const begin = HH_ENGINE.createSession, create = HH_COMBAT.create;
      let host, result;
      HH_COMBAT.create = (def,h) => {host=h;return create(def,h);};
      HH_ENGINE.createSession = (def,state,cb)=>{
        result=null;
        const game = begin(def,state,{ ...cb, onEnd(r) {result=r; cb.onEnd(r);} });
        const route = routes(def);
        const p = host.player, dragon = host.enemies.find(e=>e.type==='dragon');
        const step = game.update;
        game.update = () => {}; // No unscheduled input frames during screenshot capture.
        window.play = (win,n=5400) => {
          for(let i=0;i<n&&!result;i++) {
            const fight = dragon && !dragon.dead && p.y < 405;
            let t=route(p.x,p.y);
            for(let j=0;j<5&&t.next;j++) t=t.next;
            if(fight) t={x:210,y:354};
            const dx=t.x-p.x,dy=t.y-p.y,k=0.75/Math.max(24,Math.hypot(dx,dy));
            if(win && p.flexCharge>=100 && fight) game.triggerFlex();
            step(1/60,{x:dx*k,y:dy*k,hold:!!win&&!!fight&&i%72<40});
          }
          return result;
        };
        return game;
      };
    });
    await tap('btn-boss');
    await shot('rush');
    assert.equal(await page.locator('#boss-select option').count(),7);
    await page.setViewportSize({width:320,height:480});
    const encore = page.locator('[data-track=encore]');
    assert.match(await encore.innerText(),/2 bosses/);
    assert.ok(await encore.evaluate(el=>getComputedStyle(el).backgroundImage.includes('data:image/')));
    await encore.scrollIntoViewIfNeeded();
    assert.ok(await page.locator('#screen-boss .panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await shot('rush-small');
    await page.selectOption('#boss-select','48');
    await tap('train-boss');
    const lost = await page.evaluate(()=>play(false));
    assert.ok(lost && !lost.won && lost.hits.length);
    assert.equal(await page.isVisible('#damage-recap'),true);
    await page.setViewportSize({width:390,height:844});
    await page.locator('#damage-recap summary').tap();
    await shot('lesson');
    await tap('btn-result-boss');
    assert.equal((await save()).recentRuns,undefined);
    await page.locator('[data-track=all]').tap();
    for (const id of [10,20,32,36,40,44,48]) {
      assert.equal(await page.innerText('#hud-lvl-num'),'L'+id);
      const outcome = await page.evaluate(()=>play(true));
      assert.ok(outcome?.won, 'Failed at level '+id);
      if (id!==48) await tap('btn-result-primary');
    }
    await shot('rush-win');
    const final = await save();
    assert.equal(final.bossBest.all.wins,1);
    assert.equal(final.recentRuns.length,1);
    assert.equal(final.cash,0);
    assert.equal(final.maxLevelUnlocked,1);
    assert.deepEqual(final.clearedLevels,[]);
    console.log('Seven bosses cleared through real engine inputs in',final.bossBest.all.time,'simulated seconds. No campaign changes.');
    await tap('btn-result-boss');
    await page.setViewportSize({width:320,height:480});
    await encore.tap();
    for (const id of [52,56]) {
      assert.equal(await page.innerText('#hud-lvl-num'),'L'+id);
      const outcome = await page.evaluate(()=>play(true));
      assert.ok(outcome?.won,'Failed Encore at level '+id);
      if (id===52) await tap('btn-result-primary');
    }
    await shot('encore-win');
    const rematches = await save();
    assert.deepEqual(rematches.bossBest.all,final.bossBest.all);
    assert.equal(rematches.bossBest.encore.wins,1);
    assert.equal(rematches.bossBest.encore.cleared,2);
    assert.equal(rematches.maxLevelUnlocked,1);
    assert.equal(rematches.cash,0);
    assert.deepEqual(rematches.clearedLevels,[]);
    assert.ok(!await page.evaluate(()=>HH_ART.polarCrown),'Rush grants a campaign reward');
    await page.setViewportSize({width:390,height:844});
    await page.reload();
    assert.deepEqual((await save()).bossBest,rematches.bossBest);
    await tap('btn-records');
    await page.locator('#run-log summary').first().tap();
    assert.match(await page.innerText('#run-log'),/Hostile Takeover/);
    assert.match(await page.innerText('#run-log'),/Encore/);
    console.log('Encore cleared at 320×480 with independent times and no campaign unlocks.');
    await shot('records');
    await page.evaluate(()=>HH_ON_BACK());
    await tap('btn-endless');
    const original = (await save()).endlessSave;
    await page.reload();
    await tap('btn-endless');
    await tap('fresh-run');
    assert.deepEqual((await save()).endlessSave,original);
    await tap('fresh-run');
    assert.notEqual((await save()).endlessSave.engine.runSeed,original.engine.runSeed);
    await page.evaluate(()=>{
      const save=JSON.parse(localStorage.hold_and_hustle_save_v1);
      save.endlessSave.build.seed=-5;
      localStorage.hold_and_hustle_save_v1=JSON.stringify(save);
    });
    await page.reload();
    await tap('btn-endless');
    assert.ok(await page.isVisible('#hud'));
    assert.equal((await save()).bossBest.all.wins,1);
    assert.deepEqual(errors,[]);
    console.log('Boss training, damage history, comfort settings, records, checkpoint confirmation and corrupt save recovery OK');
  } catch(e) { await shot('failure');throw e; }
  finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1});
