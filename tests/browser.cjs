// Optional integration suite. Requires Playwright and Chrome or its bundled Chromium.
'use strict';
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../web');
const types = {'.webp':'image/webp', '.ttf':'font/ttf', '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.mp3':'audio/mpeg', '.wav':'audio/wav', '.ogg':'audio/ogg', '.png':'image/png', '.webmanifest':'application/manifest+json'};
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + (req.url === '/' ? '/index.html' : req.url));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
  res.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
async function serve() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return 'http://127.0.0.1:' + server.address().port + '/';
}
async function test() {
  const url = await serve();
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on('pageerror', err => { console.error(err); errors.push(String(err)); });
    page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
    const shot = async name => {
      if (process.env.SCREENSHOTS) await page.screenshot({path:path.join(process.env.SCREENSHOTS, name + '.png')});
    };
    const tap = id => page.locator('#' + id).tap();
    const save = () => page.evaluate(() => JSON.parse(localStorage.hold_and_hustle_save_v1));
    const back = () => page.evaluate(() => window.HH_ON_BACK());
    await page.goto(url);

    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30000 });
    await page.evaluate(() => {
      localStorage.hold_and_hustle_save_v1 = JSON.stringify({ cash: 1111, prefs: {voice: false}, upgrades: { food: 1 } });
    });
    await context.setOffline(true);
    await page.reload();
    assert.equal(await page.evaluate(async () => {
      const clip = await fetch('voice/voice_test.mp3', { headers: { Range: 'bytes=1-20' } });
      return [clip.status, (await clip.arrayBuffer()).byteLength].join('/');
    }), '206/20');
    console.log('Offline game and voice byte ranges OK');
    await shot('title');
    await tap('btn-settings');
    assert.equal(await page.locator('#pct-voice').innerText(), 'Off');
    await tap('tog-voice');
    await page.locator('#mix-music').focus();
    await page.keyboard.press('Home');
    await page.locator('#mix-vfx').focus();
    await page.keyboard.press('ArrowLeft');
    await shot('settings');
    await tap('btn-resume');
    const migrated = await save();
    assert.equal(migrated.prefs.musicVolume, 0);
    assert.equal(migrated.vfx, 0.99);
    assert.equal(migrated.upgrades.food, 1);
    assert.equal(migrated.cash, 1111);
    await tap('btn-open-life');
    assert.equal(await page.locator('.up-unlock').count(),14);
    await shot('life');
    const home = await page.locator('#life-canvas').boundingBox();
    await page.touchscreen.tap(home.x + home.width / 8, home.y + home.height * 0.55);
    assert.match(await page.locator('.run-list').innerText(), /Synergy Codex/);
    assert.ok(await page.isVisible('.run-overlay'));
    await back();
    await back();
    await page.setViewportSize({width:320,height:568});
    await shot('small');
    await page.setViewportSize({width:390,height:844});
    console.log('Settings, old save, life, codex and Back OK');
    await tap('btn-play');
    if (await page.isVisible('#screen-story')) await tap('btn-story-skip');
    await page.waitForSelector('#hud');
    await page.mouse.move(48,710);
    await page.mouse.down();
    await page.mouse.move(155,620,{steps:5});
    const origin = await page.locator('#joy-base').boundingBox();
    assert.ok(origin.x + origin.width / 2 > 100, 'floating stick follows drag');
    await page.mouse.up();
    await tap('btn-quick-mute');
    assert.ok(await page.isVisible('#ico-sound-off'));
    await tap('btn-quick-mute');
    await back();
    assert.ok(await page.isVisible('#btn-restart'));
    await tap('btn-restart');
    await page.keyboard.down('w');
    await page.waitForSelector('#screen-result',{timeout:15000});
    await page.keyboard.up('w');
    assert.ok((await save()).clearedLevels.includes(1));
    await back();
    console.log('Joystick, mute, pause, restart, campaign victory OK');
    // A fixed UTC date makes the first daily course repeatable. Read the
    // avatar location at render time and navigate using ordinary key events.
    await page.clock.setFixedTime(new Date('2027-01-01T12:00:00Z'));
    await page.evaluate(() => {
      const draw = HH_ART.drawPlayer;
      HH_ART.drawPlayer = function(ctx,p,...args) {
        if (ctx.canvas.id === 'game-canvas') window.position = {x:p.x,y:p.y};
        return draw(ctx,p,...args);
      };
    });
    await tap('btn-daily');
    await tap('btn-start-daily');
    await shot('daily');
    const travel = async (key, axis, target, sign) => {
      await page.keyboard.down(key);
      await page.waitForFunction(([axis,target,sign]) => window.position && (position[axis] - target) * sign >= 0, [axis,target,sign]);
      await page.keyboard.up(key);
    };
    await travel('a','x',108,-1);
    await travel('w','y',92,-1);
    await page.keyboard.down('d');
    await page.waitForSelector('.run-overlay');
    await page.keyboard.up('d');
    await shot('wave');
    assert.equal((await save()).dailyBest.wave,2);
    assert.equal((await save()).endlessBestWave,0);
    assert.ok(await back());
    await page.locator('.run-reroll').tap();
    await page.locator('.run-banish').tap();
    await page.locator('button.run-card').first().tap();
    assert.ok(await page.locator('.run-banish').isDisabled());
    await shot('v8-deal');
    await page.locator('button.run-card').first().tap();
    if (await page.isVisible('.run-next')) await page.locator('.run-next').tap();
    await page.waitForFunction(() => document.getElementById('hud-lvl-num').textContent === 'W2' && !HH_RUNS.busy());
    await page.waitForTimeout(350);
    await shot('wave2');
    await back();
    await tap('btn-menu');
    await tap('btn-endless');
    assert.match(await page.locator('#hud-lvl-name').innerText(), /ENDLESS/);
    await page.evaluate(() => HH_ON_APP_PAUSE());
    await page.evaluate(() => HH_ON_APP_RESUME());
    assert.ok(await page.isVisible('#screen-pause'));
    await tap('btn-menu');
    await page.reload();
    assert.equal((await save()).dailyBest.wave,2);
    const checkpoint = (await save()).dailySave;
    assert.equal(checkpoint.engine.wave,2);
    assert.ok(checkpoint.build.banished);
    assert.equal(checkpoint.build.rerolls,1);
    const endless = (await save()).endlessSave;
    assert.equal(endless.engine.wave,1);
    await tap('btn-daily');
    await shot('v8-resume');
    await tap('continue-run');
    assert.equal(await page.innerText('#hud-lvl-num'),'W2');
    assert.deepEqual((await save()).dailySave,checkpoint);
    await back();
    await tap('btn-menu');
    await tap('btn-endless');
    await tap('continue-run');
    assert.deepEqual((await save()).endlessSave,endless);
    await back();
    await tap('btn-menu');
    console.log('Reroll, banish, offline restart and independent W2 Daily + W1 Endless snapshots OK');
    await page.evaluate(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 390; canvas.height = 844;
      const ctx = canvas.getContext('2d', { alpha:false });
      const run = HH_RUNS.start({}, () => {}, true);
      const levels = [...HH_DATA.LEVELS, ...Array.from({ length: 40 }, (_, i) => run.wave(i + 1))];
      for (const level of levels) {
        const session = HH_ENGINE.createSession(level, {vfx:0}, {run:level.isEndless ? run : null, onEnd() {}});
        for (let i=0; i<112; i++) session.update(1 / 30, { x: 0, y: -0.76, hold: i % 40 < 10 });
        session.render(ctx, 390, 844);
        // Yield between floors so snapshots can resolve and release old backing stores.
        await new Promise(requestAnimationFrame);
        session.render(ctx, 390, 844);
      }
      HH_ART.releaseArena();
      canvas.width = canvas.height = 0;
    });
    console.log('Chrome canvas smoke:',await page.evaluate(()=>HH_DATA.LEVELS.length),'levels and 40 Daily floors rendered');
    assert.deepEqual(errors,[]);
    console.log('Daily vault → draft → W2, independent records, Endless and background pause OK');
  } catch (err) {
    const page = browser.contexts()[0].pages()[0];
    console.error(await page.evaluate(() => [window.position, document.body.innerText.slice(0,450)]));
    if (process.env.SCREENSHOTS) await page.screenshot({path:path.join(process.env.SCREENSHOTS,'failure.png')});
    throw err;
  } finally { await browser.close(); }
}
if (require.main === module) test().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => server.close());
module.exports = {serve,server};
