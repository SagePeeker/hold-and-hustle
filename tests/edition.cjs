// UI regressions for save upgrades and progression. Use the normal game engine
// and inject end-of-level events only for testing the controller's reward paths.
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
async function run() {
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROME_PATH || undefined});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(6000);
    const tap = id => page.locator('#' + id).tap();
    const save = () => page.evaluate(() => JSON.parse(localStorage.hold_and_hustle_save_v1 || 'null'));
    const shot = async name => {
      await page.evaluate(() => Promise.all([...document.images].filter(el => el.src && el.offsetWidth).map(el => el.decode())));
      if (process.env.SCREENSHOTS) await page.screenshot({path:path.join(process.env.SCREENSHOTS,name+'.png')});
    };
    const observe = () => page.evaluate(() => {
      const begin = HH_ENGINE.createSession;
      HH_ENGINE.createSession = (level,state,cb) => {
        window.win = () => cb.onEnd({won:true, levelId:level.id,total:400,stars:3,nearMisses:1,noPanic:true,dips:1,dipsTotal:1});
        return begin(level,state,cb);
      };
    });
    await page.goto(pathToFileURL(path.resolve(__dirname,'../web/index.html')).href);
    await page.evaluate(() => document.fonts.ready);
    await shot('v7-cover');
    await tap('btn-open-avatars');
    assert.equal(await page.locator('.av-card .cast').count(),6);
    await shot('v7-avatars');
    await page.locator('[data-close=avatars]').tap();
    await tap('btn-open-levels');
    assert.equal(await page.locator('#map-jump option').count(),14);
    await tap('map-practice');
    await shot('v7-map');
    const before = await save();
    await observe();
    for(const id of [9,10,11,12,13,14]) {
      await page.selectOption('#map-jump',String(id));
      assert.equal(await page.locator('.lvl-card:disabled').count(),4);
      await tap('map-practice');
      await page.waitForSelector('#hud');
      await page.waitForTimeout(350);
      await shot('v7-world-'+id);
      await tap('btn-pause');
      await tap('btn-restart');
      assert.match(await page.innerText('#hud-lvl-name'), /Practice/);
      await page.evaluate(() => win());
      assert.match(await page.innerText('#result-badge'), /PRACTICE/);
      await tap('btn-result-levels');
    }
    assert.deepEqual(await save(),before);
    console.log('Four story and two bonus practice worlds and restart preserve campaign state');
    await page.evaluate(() => {
      localStorage.hold_and_hustle_save_v1=JSON.stringify({cash:7000,avatar:'maya',levelStars:{32:3},maxLevelUnlocked:32,clearedLevels:[32],seenChapters:[1,9]});
    });
    await page.reload();
    assert.equal((await save()).cash,7000);
    assert.equal((await save()).maxLevelUnlocked,33);
    assert.equal((await save()).avatar,'maya');
    assert.deepEqual((await save()).seenChapters,[1]);
    await observe();
    await tap('btn-play');
    await shot('v7-story');
    assert.match(await page.innerText('#story-ch-title'), /Token/);
    await tap('btn-story-next');
    await shot('v7-mom');
    await tap('btn-story-next');
    assert.equal(await page.innerText('#story-speaker'),'LEO');
    await tap('btn-story-skip');
    for (let level=33;level<=48;level++) {
      if (await page.isVisible('#screen-story')) await tap('btn-story-skip');
      assert.equal(await page.innerText('#hud-lvl-num'),'L'+level);
      await page.evaluate(() => win());
      assert.equal((await save()).maxLevelUnlocked,level+1);
      await tap('btn-result-primary');
    }
    const end = await save();
    assert.equal(end.levelStars[48],3);
    for (const t of ['night_shift','cloud_nine','deep_diver','debt_free']) assert.ok(end.trophies.includes(t));
    assert.match(await page.innerText('#story-ch-title'),/Keep the Change/);
    await shot('v7-ending');
    await tap('btn-story-skip');
    await tap('btn-open-story');
    assert.equal(await page.locator('.ch-card:not(:disabled)').count(),13);
    await page.locator('.ch-card').first().tap();
    await tap('btn-story-next');
    await shot('v7-ramen');
    await page.evaluate(() => HH_ON_BACK());
    await page.evaluate(() => HH_ON_BACK());
    await tap('btn-settings');
    await page.locator('.guide summary').last().tap();
    await page.selectOption('#voice-frequency','rare');
    await tap('captions');
    assert.equal((await save()).prefs.subtitles,false);
    assert.equal((await save()).prefs.voiceFrequency,'rare');
    assert.ok(await page.locator('#voice-cast option').count()>=10);
    await page.selectOption('#voice-cast','av_chai');
    // file: media requests may be absent from Resource Timing. Observe actual playback.
    await page.evaluate(() => {
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function() {
        window.preview = this;
        return play.call(this);
      };
    });
    await tap('btn-test-voice');
    await page.waitForFunction(() => window.preview && preview.currentTime > 0);
    assert.match(await page.evaluate(() => preview.currentSrc), /av_chai\.mp3$/);
    await shot('v7-mixer');
    assert.deepEqual(errors,[]);
    console.log('Migrated v6, unlocked 33–48, four trophies, finale, archive, voice settings OK');
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1});
