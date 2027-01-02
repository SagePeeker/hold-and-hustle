/* Hold & Hustle • Session physics, controls, economy and rendering */
'use strict';

window.HH_ENGINE = (() => {
  const DATA = window.HH_DATA;
  const ART = window.HH_ART;
  const AUDIO = window.HH_AUDIO;
  const WORLD_W = DATA.WORLD_W;

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * clamp(t, 0, 1);

  const WAVE_TWISTS = ['FAST CYCLES', 'DOUBLE WAVE', 'AGGRESSIVE', 'SHARP TURNS', 'MIXED STORM'];
  const reducedMotion = () => !!window.HH_ACCESS?.reduceMotion;

  // Only plain, finite values from the start of a wave can be restored.
  // No active enemy, projectile, pending input or partially collected loot
  // belongs to a wave-start checkpoint.
  const natural = (v, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v >= 0 && v <= max;
  const range = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
  const carry = ['hp','rush','flexCharge','zen','debt','surge','parries','elapsed','facing','movedOnce','invuln','bonusCash'];
  const totals = ['cash','coins','dips','near','panics','bonus','patience'];
  function validCheckpoint(c) {
    if (!c || c.version !== 1 || !natural(c.wave, 1000000) || c.wave < 1 ||
        !natural(c.seed, 0xffffffff) || !natural(c.runSeed, 0xffffffff) || typeof c.daily !== 'boolean') return false;
    const { loadout: l, bank, hero, hits } = c;
    if (!l || !DATA.AVATARS.some(a => a.id === l.avatar) || !natural(l.tier, 9) ||
        !natural(l.stars, DATA.LEVELS.length * 3) || !natural(l.happy) || !l.upgrades ||
        !DATA.LIFE_UPGRADES.every(u => natural(l.upgrades[u.id], 3))) return false;
    if (!hero || !bank || !totals.every(k => natural(bank[k]) && (c.wave !== 1 || !bank[k]))) return false;
    const hpLimit = 3 + l.upgrades.home + (l.avatar === 'rex' ? 2 : 0);
    if (!natural(hero.hp, hpLimit) || hero.hp < 1 || !natural(hero.debt, 1) || !natural(hero.surge, 2) ||
        !natural(hero.parries) || !natural(hero.bonusCash) || ![1,-1].includes(hero.facing) ||
        typeof hero.movedOnce !== 'boolean' || !range(hero.elapsed, 0, Number.MAX_SAFE_INTEGER) ||
        !range(hero.invuln, 0, 2) || !range(c.peekCd, 0, 1.25) ||
        !['rush','zen','flexCharge'].every(k => range(hero[k], 0, 100))) return false;
    return Array.isArray(hits) && hits.length <= 3 && hits.every(h =>
      h && typeof h.source === 'string' && h.source.length > 0 && h.source.length <= 64 &&
      typeof h.attacker === 'string' && h.attacker.length <= 80 &&
      typeof h.counter === 'string' && h.counter.length > 0 && h.counter.length <= 180 &&
      natural(h.wave, c.wave - 1) && h.wave > 0 && range(h.time, 0, hero.elapsed) &&
      natural(h.damage, 2) && h.damage > 0 && natural(h.debt, 1) && natural(h.hp, hpLimit) && h.hp > 0);
  }

  function circleRectResolve(cx, cy, cr, rect) {
    const nearX = clamp(cx, rect.x, rect.x + rect.w);
    const nearY = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - nearX, dy = cy - nearY;
    const d2 = dx * dx + dy * dy;
    if (d2 >= cr * cr) return null;
    const d = Math.sqrt(d2);
    if (d > 0.001) return { x: nearX + (dx / d) * cr, y: nearY + (dy / d) * cr };
    const left = cx - rect.x, right = rect.x + rect.w - cx, top = cy - rect.y, bottom = rect.y + rect.h - cy;
    const m = Math.min(left, right, top, bottom);
    if (m === left) return { x: rect.x - cr, y: cy };
    if (m === right) return { x: rect.x + rect.w + cr, y: cy };
    if (m === top) return { x: cx, y: rect.y - cr };
    return { x: cx, y: rect.y + rect.h + cr };
  }

  function pointToSegDist(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const len2 = vx * vx + vy * vy || 1;
    const t = clamp(((px - x1) * vx + (py - y1) * vy) / len2, 0, 1);
    return dist(px, py, x1 + t * vx, y1 + t * vy);
  }

  function createSession(levelDef, saveState, callbacks) {
    const run = callbacks.run;
    const cp = callbacks.checkpoint;
    if (cp != null && (!validCheckpoint(cp) || !levelDef.isEndless || !run ||
        cp.wave !== levelDef.wave || cp.seed !== levelDef.seed ||
        cp.runSeed !== run.seed || cp.daily !== run.daily)) {
      throw new Error('The saved run does not match this wave.');
    }
    const mods = () => run ? run.mods : {};
    const event = name => { if (run) run.event(name, player); };
    const profile = cp?.loadout;
    const up = {};
    // Endless gives each odd tier's power budget to new draft options.
    for (const { id } of DATA.LIFE_UPGRADES) {
      const level = saveState.upgrades?.[id] || 0;
      up[id] = profile ? profile.upgrades[id] : (levelDef.isEndless ? Math.floor(level / 2) : level);
    }
    const avatarId = profile?.avatar || saveState.avatar || 'leo';
    const tierIdx = profile ? profile.tier : clamp(Math.floor(((saveState.maxLevelUnlocked || 1) - 1) / 3), 0, 9);
    const tier = DATA.STATUS_TIERS[tierIdx];

    // Avatar passive perks
    const avSpeed = avatarId === 'maya' ? 1.12 : 1;
    const avDashCd = avatarId === 'maya' ? 0.8 : 1;
    const avRush = avatarId === 'chai' ? 0.75 : 1;
    const avCash = avatarId === 'leo' ? 1.05 : 1;
    const avBonus = avatarId === 'raja' ? 1.25 : 1;
    const avFlexRate = avatarId === 'nova' ? 1.3 : 1;
    const avHp = avatarId === 'rex' ? 2 : 0;
    const avStun = avatarId === 'rex' ? 0.8 : 0;

    // 14 Live Life Upgrade formulas (rebalanced Flex start so skill matters!)
    const maxHp = 3 + (up.home || 0) + avHp;
    const baseSpeed = (152 + (up.ride || 0) * 14) * avSpeed;
    const rushResist = Math.max(0.24, (1 - (up.food || 0) * 0.11) * avRush);
    const flexPower = 112 + (up.drip || 0) * 20 + (up.aura || 0) * 22 + (tier.level - 1) * 10;
    const flexRateMult = (1 + (up.tech || 0) * 0.18 + ((up.brand || 0) >= 6 ? 0.15 : 0)) * avFlexRate;
    const startFlex = clamp(42 + (up.brand || 0) * 6, 42, 85);
    const coinVal = Math.round(25 * (1 + (up.luck || 0) * 0.25));
    const dipVal = Math.round(65 * avBonus * (1 + (up.luck || 0) * 0.15));
    const calmBonusBase = Math.round((15 + (up.hustle || 0) * 12) * avBonus);
    const nearMissBase = 20 + (up.health || 0) * 14;
    const chillCoolBonus = (up.shoes || 0) * 8;
    const invulnDur = (levelDef.id === 1 ? 1.9 : 1.05) + (up.crew || 0) * 0.22;
    const stunDur = 2.0 + (up.mind || 0) * 0.35 + avStun;
    const zenDrainRate = Math.max(10, 18 - (up.mind || 0) * 1.1);
    const totalStars = profile ? profile.stars : Object.values(saveState.levelStars || {}).reduce((a, b) => a + b, 0);
    const happiness = profile ? profile.happy : saveState.happy || 0;
    const starBonus = Math.floor(totalStars / 3) * 0.05;
    const cashMult = () => (mods().cash || 1) * (1 + (up.social || 0) * 0.32 + happiness * 0.004 + starBonus) * avCash;

    const isEndless = !!levelDef.isEndless;
    let curLevel = levelDef;
    let endlessWave = levelDef.wave || 1;
    let endlessWavesCleared = cp ? cp.wave - 1 : 0;
    let endlessBankedCash = cp ? cp.bank.cash : 0;
    let endlessTotalCoins = cp ? cp.bank.coins : 0;
    let endlessTotalDips = cp ? cp.bank.dips : 0;
    let endlessTotalNear = cp ? cp.bank.near : 0;
    let endlessTotalPanics = cp ? cp.bank.panics : 0;
    let endlessTotalBonus = cp ? cp.bank.bonus : 0;
    let endlessTotalPatience = cp ? cp.bank.patience : 0;
    const hits = cp ? cp.hits.map(h => ({ ...h })) : [];
    let atStart = true;
    let currentTwist = '';
    let waveBannerTimer = isEndless ? 2.5 : 0;
    let waveBannerText = isEndless
      ? (curLevel.isBoss ? `BOSS • WAVE ${endlessWave}` : `ENDLESS • WAVE ${endlessWave}`)
      : '';

    function computeEndlessTwist(wave, isBoss) {
      if (curLevel.twist) return curLevel.twist;
      if (isBoss) return 'BOSS FLOOR';
      if (wave <= 1) return 'WARM-UP';
      return WAVE_TWISTS[(wave - 2) % WAVE_TWISTS.length];
    }

    if (isEndless) {
      currentTwist = computeEndlessTwist(endlessWave, !!curLevel.isBoss);
      waveBannerText = curLevel.isBoss ? `BOSS • WAVE ${endlessWave}` : `WAVE ${endlessWave} • ${currentTwist}`;
    }

    function tierDifficulty() {
      if (isEndless) return Math.min(1, (endlessWave - 1) / 14);
      return Math.min(1, Math.max(0, (curLevel.id - 1) / 28));
    }

    function buildEnemies(def) {
      return (def.enemies || []).map((e, i) => {
        const ph = e.phase || 0;
        let initX = e.x, initY = e.y;
        if (e.type === 'shark') {
          initX = e.cx + Math.cos(ph) * e.rx;
          initY = e.cy + Math.sin(ph) * e.ry;
        } else if (e.type === 'drone' && (initX == null || initY == null)) {
          initX = (e.cx || 210) + Math.cos(ph) * (e.rx || 100);
          initY = (e.cy || 300) + Math.sin(ph) * (e.ry || 24);
        } else if (e.type === 'bull') {
          initX = e.side === 'left' ? 52 : WORLD_W - 52;
        }
        return {
          ...e,
          x: initX, y: initY,
          id: i,
          homeX: initX, homeY: initY,
          patrolIdx: 1,
          facingDir: e.side === 'right' ? -1 : 1,
          timer: ph,
          stun: 0, nearMissCd: 0, alert: false, dead: false,
          maxHp: e.hp || 1, hp: e.hp || 1,
          waveR: 0, waveX: initX, waveY: initY + 10,
          waveR2: 0, waveX2: initX, waveY2: initY + 10, wave2Delay: 0,
          telegraph: false, charging: false, laserOn: false,
          trapHot: false, tollHot: false, puff: 0, spikeBoost: 0,
          spinAngle: ph, spinDir: (e.speed || 1) >= 0 ? 1 : -1, revTimer: 0, revWarn: false,
          meteorProg: 0, impacting: false, prevMeteorPh: 0,
          warping: false, feinting: false,
          crouch: 0, hopPhase: ph, windup: false, pivotPause: 0,
          recoilTimer: 0, parryBlockCd: 0,
          enraged: false, enragedAnnounced: false, recoverTimer: 0
        };
      });
    }

    function buildPickups(def) {
      const healCoords = def.heals
        ? def.heals
        : (def.id >= 3 && (def.chillZones || []).length > 0
          ? [[def.chillZones[0].x, def.chillZones[0].y + 8]] : []);
      return [
        ...(def.coins || []).map(([x, y]) => ({ x, y, kind: 'coin', val: coinVal, collected: false })),
        ...(def.dips || []).map(([x, y]) => ({ x, y, kind: 'dip', val: dipVal, collected: false })),
        ...healCoords.map(([x, y]) => ({ x, y, kind: 'heal', val: 0, collected: false }))
      ];
    }

    let enemies = buildEnemies(curLevel);
    let pickups = buildPickups(curLevel);

    const player = {
      x: WORLD_W / 2, y: curLevel.height - 72,
      vx: 0, vy: 0, prevVx: 0, prevVy: 0,
      r: 15, hp: maxHp, maxHp,
      rush: 0, flexCharge: startFlex,
      debt: 0, chain: 0, surge: 0, inflation: 0, holdAge: 0, chainTime: 0, cancelTime: 0,
      holding: false, prevHolding: false,
      zen: 100, zenBroken: false, zenBreakTimer: 0,
      perfectHoldTimer: 0, perfectHold: false, parryCd: 0,
      isRushing: false, speedNow: 0,
      lean: 0, sx: 1, sy: 1, facing: 1,
      blinkTimer: 2.8, blink: false,
      ghosts: [], ghostSpawnTimer: 0,
      invuln: 0.8, dashTimer: 0, dashCd: 0, dashDx: 0, dashDy: -1,
      panicTimer: 0, inChill: false,
      coinsCollected: 0, dipsCollected: 0, dipsTotal: (curLevel.dips || []).length,
      panics: 0, nearMisses: 0, bonusCash: 0, parries: 0,
      calmStreakTimer: 0, calmTime: 0, elapsed: 0,
      combo: 0, comboTimer: 0, rushWarned: false, movedOnce: false
    };

    const fx = {
      time: 0, shake: 0, hitstop: 0, flashAlpha: 0, flashColor: '#e8b949', dustTimer: 0, snapCam: true,
      camY: clamp(player.y - 360, 0, Math.max(0, curLevel.height - 620)),
      popups: [], particles: [], rings: [], ended: false, tickTimer: 0
    };

    let pendingDash, pendingFlex, peekTime = 0, peekCd = 0, flickWindow = 0, drafting = false;
    function clearInputs() {
      pendingDash = pendingFlex = null;
      peekTime = flickWindow = player.cancelTime = 0;
      player.holding = player.prevHolding = player.perfectHold = false;
      player.holdAge = player.perfectHoldTimer = 0;
    }
    function gainFlex(amount) {
      const gain = amount * (mods().flex || 1) / (1 + player.inflation * 0.12);
      player.flexCharge = clamp(player.flexCharge + gain, 0, 100);
    }
    function director() {
      const random = window.HH_RUNS ? window.HH_RUNS.random(curLevel.seed || curLevel.wave || curLevel.id) : Math.random;
      return window.HH_COMBAT.create(curLevel, {
        player, enemies, pickups, mods: mods(), gain: gainFlex, hurt: hurtPlayer, parry: tryCalmParry,
        popup: addPopup, burst, clamp, seg: pointToSegDist, random, stunDur
      });
    }
    if (cp) {
      for (const key of carry) player[key] = cp.hero[key];
      fx.time = player.elapsed;
      peekCd = cp.peekCd;
    } else event('start');
    let combat = director();

    function checkpoint() {
      if (!isEndless || !run || !atStart || drafting || fx.ended || endlessWavesCleared !== endlessWave - 1) return null;
      const hero = {};
      for (const key of carry) hero[key] = player[key];
      return {
        version: 1, wave: endlessWave, seed: curLevel.seed, runSeed: run.seed, daily: run.daily,
        loadout: { avatar: avatarId, tier: tierIdx, upgrades: { ...up }, stars: totalStars, happy: happiness },
        bank: { cash: endlessBankedCash, coins: endlessTotalCoins, dips: endlessTotalDips,
          near: endlessTotalNear, panics: endlessTotalPanics, bonus: endlessTotalBonus, patience: endlessTotalPatience },
        peekCd: Math.max(0, peekCd), hero, hits: hits.map(h => ({ ...h }))
      };
    }

    AUDIO.setMood(curLevel.bgmMood || 'lofi');
    function bossLine(rage = false) {
      const frequency = saveState.prefs?.voiceFrequency;
      if (frequency === 'off' || (rage && frequency === 'rare')) return;
      const q = window.HH_COMEDY?.battle(curLevel,rage);
      if (q) AUDIO.speak(q.text, { voiceKey:q.voiceKey, force:true, tag:q.tag, duration:1500 });
    }
    if (curLevel.isBoss) bossLine();
    else if (!isEndless) AUDIO.speak(curLevel.subtitle, { force:true, tag:'LVL ' + curLevel.id, duration:2400 });

    function addPopup(x, y, text, color = '#e8b949', size = 14) {
      if (fx.popups.length >= 12) fx.popups.shift();
      // Leave the player's face, parry prompt and debt meter visible even
      // when a static label would otherwise linger over them for a full second.
      const byHero = Math.abs(x - player.x) < 42 && y < player.y && y > player.y - 80;
      let stillY = byHero ? player.y - 66 : y;
      if (byHero) {
        for (const other of fx.popups) {
          if (Math.abs(x - other.x) < 65 && Math.abs(stillY - other.stillY) < 20) stillY -= 20;
        }
      }
      fx.popups.push({ x, y, stillY, text, color, size, vy: -42, life: 1.05, maxLife: 1.05 });
    }
    function burst(x, y, color, count = 12, speed = 110, radius = 0) {
      if (saveState.vfx === 0 || reducedMotion()) return;
      count = Math.min(count, 120 - fx.particles.length);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.4 + Math.random() * 0.7);
        fx.particles.push({
          x: x + radius*Math.cos(a), y: y + radius*Math.sin(a),
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20,
          r: 2.2 + Math.random() * 3.0, color, life: 0.42 + Math.random() * 0.32, maxLife: 0.74
        });
      }
    }

    function rebuildForWave(nextDef, healed) {
      curLevel = nextDef;
      endlessWave = nextDef.wave || (endlessWave + 1);
      enemies = buildEnemies(curLevel);
      pickups = buildPickups(curLevel);
      currentTwist = computeEndlessTwist(endlessWave, !!curLevel.isBoss);
      clearInputs();
      player.parryCd = player.chain = player.inflation = 0;
      player.bubbleTime = player.jetBoost = 0;
      combat = director();

      player.x = WORLD_W / 2;
      player.y = curLevel.height - 72;
      player.vx = 0;
      player.vy = 0;
      player.prevVx = 0;
      player.prevVy = 0;
      player.rush = Math.max(0, player.rush - 45);
      player.zen = Math.min(100, player.zen + 45);
      player.zenBroken = false;
      player.zenBreakTimer = 0;
      player.perfectHoldTimer = 0;
      player.perfectHold = false;
      player.invuln = 1.4;
      player.dashTimer = 0;
      player.dashCd = 0;
      player.panicTimer = 0;
      player.inChill = false;
      player.ghosts = [];
      player.sx = 1; player.sy = 1; player.lean = 0;
      player.coinsCollected = 0;
      player.dipsCollected = 0;
      player.dipsTotal = (curLevel.dips || []).length;
      player.panics = 0;
      player.nearMisses = 0;
      player.bonusCash = 0;
      player.calmStreakTimer = 0;
      player.calmTime = 0;
      player.combo = 0;
      player.comboTimer = 0;
      player.rushWarned = false;
      player.isRushing = false;
      player.speedNow = 0;
      atStart = true;

      fx.rings = [];
      fx.parryStamp = null;
      fx.popups = [];
      fx.particles = [];
      fx.hitstop = 0;
      fx.shake = 0;
      fx.flashAlpha = 0.22;
      fx.flashColor = '#e8b949';
      fx.snapCam = true;
      fx.camY = clamp(player.y - 360, 0, Math.max(0, curLevel.height - 620));

      burst(player.x, player.y, '#e8b949', 20, 155);
      if (healed) {
        burst(player.x, player.y, '#b53324', 14, 120);
        addPopup(player.x, player.y - 36, '+1 HP HEAL!', '#f4b5a4', 15);
      }

      waveBannerTimer = 2.6;
      waveBannerText = curLevel.isBoss ? `BOSS • WAVE ${endlessWave}` : `WAVE ${endlessWave} • ${currentTwist}`;

      AUDIO.setMood(curLevel.bgmMood || 'synth');
      if (curLevel.isBoss) bossLine();
    }

    function tryCalmParry(e, label, dt, hard = false) {
      if (!player.holding) return false;
      if (player.perfectHold && (!e || e.parryBlockCd <= 0)) {
        if (e) e.parryBlockCd = 0.65;
        player.parries++;
        player.chain = player.chainTime > 0 ? player.chain + 1 : 1;
        player.chainTime = 1.4;
        player.cancelTime = 0.24;
        player.parryCd = 0;
        player.perfectHoldTimer = 0.48;
        player.holdAge = 0;
        if (player.debt) addPopup(player.x, player.y - 58, 'DEBT CLEARED!', '#b3d4b8');
        player.debt = 0;
        combat.strike(e, 'parry');
        if (++player.surge === 3) {
          player.surge = 0;
          combat.blast('surge', 160);
          fx.rings.push({ x: player.x, y: player.y, r: 12, maxR: 160, color: '#a7d4d0', life: 0.38, maxLife: 0.38 });
        }
        player.zen = clamp(player.zen + 18, 0, 100);
        gainFlex(22);
        const parryCash = Math.round(calmBonusBase * 1.15);
        player.bonusCash += parryCash;
        player.sx = 1.24; player.sy = 0.8;
        fx.hitstop = Math.max(fx.hitstop, 0.05);
        fx.shake = Math.max(fx.shake, 5);
        fx.flashAlpha = 0.14; fx.flashColor = '#e8b949';
        // Simultaneous counters share one reward stamp and one ink flourish.
        const last = fx.parryStamp;
        const together = last && fx.time-last.time < .2;
        fx.parryStamp = {
          x: player.x, y: player.y, time: fx.time, chain: player.chain,
          surge: player.surge === 0 || (together && last.surge),
          cash: Math.round(parryCash * cashMult()) + (together ? last.cash : 0)
        };
        if (!together) {
          fx.rings.push({ x:player.x, y:player.y, parry:true, life:.34, maxLife:.34, maxR:54 });
          burst(player.x, player.y, '#ffd563', 6, 104, 34);
        }
        event('parry');
        AUDIO.sfxParry(player.chain);
        AUDIO.vibrate([18, 12, 22]);
        return true;
      }
      // A near miss on the early side puts one heart at risk until a parry or the next hit.
      if (player.holdAge >= 0.48 && player.holdAge <= 0.70 && player.invuln <= 0) {
        if (player.debt) return false;
        player.debt = 1;
        player.invuln = 0.7;
        addPopup(player.x, player.y - 52, 'DEBT • PARRY TO CLEAR', '#c7d3de', 12);
        return true;
      }
      if (hard) return false;
      if (player.zen > 0) {
        player.zen = clamp(player.zen - 40 * dt, 0, 100);
        if (player.zen <= 0) {
          player.zenBroken = true;
          player.zenBreakTimer = 1.15;
          player.holding = false;
          addPopup(player.x, player.y - 30, 'ZEN BREAK!', '#f5b3a8', 13);
          return false;
        }
        return true;
      }
      return false;
    }

    function contact(e, label, dt) {
      if (!tryCalmParry(e, label, dt, true)) hurtPlayer(1, label, e.x, e.y, e);
    }

    function hurtPlayer(dmg, label, srcX, srcY, enemy, attack) {
      if (player.invuln > 0 || fx.ended) return;
      const prior = player.hp;
      player.hp = Math.max(0, player.hp - dmg - player.debt);
      hits.push({
        ...window.HH_COMBAT.lesson(enemy, attack),
        wave: isEndless ? endlessWave : 0, time: player.elapsed,
        hp: player.hp, damage: prior - player.hp, debt: Math.max(0, prior - player.hp - dmg)
      });
      if (hits.length > 3) hits.shift();
      player.debt = player.chainTime = player.cancelTime = 0;
      event('hit');
      player.invuln = Math.max(player.invuln, invulnDur);
      player.combo = 0;
      player.rush = clamp(player.rush + 14, 0, 100);
      player.sx = 1.28; player.sy = 0.74;
      // Directional knockback impulse away from hazard source
      if (srcX != null && srcY != null) {
        const dx = player.x - srcX, dy = player.y - srcY;
        const len = Math.hypot(dx, dy) || 1;
        player.vx += (dx / len) * 185;
        player.vy += (dy / len) * 185;
      }
      fx.shake = 10; fx.hitstop = Math.max(fx.hitstop, 0.065);
      fx.flashAlpha = 0.22; fx.flashColor = '#b53324';
      addPopup(player.x, player.y - 26, label || 'OUCH!', '#f5b3a8', 15);
      burst(player.x, player.y, '#b53324', 14, 130);
      AUDIO.sfxHit(); AUDIO.vibrate([45, 30, 55]);
      AUDIO.speak(pick(DATA.VOICE_QUIPS.hit), { minGap: 2400 });
      if (player.hp <= 0) finish(false);
    }

    function triggerDash(inputX, inputY) {
      if (fx.ended || drafting || player.panicTimer > 0) return;
      atStart = false;
      if (fx.hitstop > 0 || (player.dashCd > 0 && player.cancelTime <= 0)) {
        pendingDash = { x: inputX, y: inputY, life: 0.15 };
        return;
      }
      pendingDash = null;
      player.cancelTime = 0;
      const len = Math.hypot(inputX, inputY);
      player.dashDx = len > 0.15 ? inputX / len : (player.facing * 0.2);
      player.dashDy = len > 0.15 ? inputY / len : -1;
      const norm = Math.hypot(player.dashDx, player.dashDy) || 1;
      player.dashDx /= norm; player.dashDy /= norm;
      player.dashTimer = 0.17;
      player.dashCd = Math.max(0.45, (1.05 - (up.ride || 0) * 0.08) * avDashCd);
      player.rush = clamp(player.rush + 24 * rushResist, 0, 100);
      player.invuln = Math.max(player.invuln, 0.2);
      // Expressive directional stretch
      player.sx = Math.abs(player.dashDx) > Math.abs(player.dashDy) ? 1.32 : 0.78;
      player.sy = Math.abs(player.dashDx) > Math.abs(player.dashDy) ? 0.78 : 1.3;
      player.ghostSpawnTimer = 0;
      AUDIO.sfxDash(); AUDIO.vibrate(25);
      burst(player.x, player.y + 8, '#f0cc6c', 8, 85);
      addPopup(player.x, player.y - 22, 'DASH +RUSH', '#e09b5e', 11);
      event('dash');
    }

    function triggerFlex() {
      if (fx.ended || drafting || player.flexCharge < 100) return false;
      atStart = false;
      if (fx.hitstop > 0) { pendingFlex = true; return true; }
      player.flexCharge = 0;
      player.rush = Math.max(0, player.rush - 30);
      player.zen = Math.min(100, player.zen + 30);
      player.invuln = Math.max(player.invuln, 0.42);
      player.sx = 1.24; player.sy = 1.24;
      fx.shake = 12; fx.hitstop = 0.075;
      fx.flashAlpha = 0.26; fx.flashColor = '#e8b949';
      fx.rings.push({ x: player.x, y: player.y, r: 16, maxR: flexPower, color: '#e8b949', life: 0.48, maxLife: 0.48 });
      burst(player.x, player.y, '#e8b949', 22, 175);
      addPopup(player.x, player.y - 32, 'GOLDEN FLEX!', '#f6e2a1', 17);
      AUDIO.sfxFlex(); AUDIO.vibrate([35, 20, 65]);
      AUDIO.speak(pick(DATA.VOICE_QUIPS.flex), { minGap: 1400 });

      for (const e of enemies) {
        if (e.dead) continue;
        if (dist(player.x, player.y, e.x, e.y) <= flexPower + (e.r || 24)) {
          combat.strike(e, 'flex');
          if (e.dead || e.arrival > 0 || e.armor > 0) continue;
          if (e.type === 'dragon') {
            e.hp = Math.max(0, e.hp - 1);
            // Give the next signature time to telegraph between Flex blasts.
            // Encore rivals have this recovery speed from their first phase.
            const secondPhase = e.hp <= Math.ceil(e.maxHp * .55);
            e.stun = (secondPhase || e.rematch) ? Math.min(1.95, stunDur * .85) : stunDur * .85;
            e.wave2Delay = 0;
            AUDIO.sfxBossHit();
            addPopup(e.x, e.y - 44, e.hp > 0 ? `BONK! ${e.hp} LEFT` : 'DEFEATED!!', '#f6e2a1', 18);
            burst(e.x, e.y, '#d99b26', 30, 210);
            // Trigger Phase 2 Enraged state!
            if (e.hp > 0 && secondPhase && !e.enraged) {
              e.enraged = true;
              combat.enrage();
              if (!e.enragedAnnounced) {
                e.enragedAnnounced = true;
                bossLine(true);
                addPopup(e.x, e.y - 68, 'ENRAGED! WATCH OUT!', '#f4a99d', 15);
                fx.shake = 14;
              }
            }
            if (e.hp <= 0) {
              e.dead = true; fx.hitstop = 0.16; fx.flashAlpha = 0.42; fx.flashColor = '#e8b949';
              const bossName = e.name || curLevel.bossLabel || 'Boss';
              if (isEndless) {
                AUDIO.speak('Endless boss crushed! Plus one heart and fat bonus cash!', { force: true, tag: 'BOSS DOWN', voiceKey: 'end_boss_down' });
              } else {
                AUDIO.speak(`${bossName} defeated! Claim your crown!`, { force: true, tag: 'BOSS DOWN', voiceKey: 'boss_down' });
              }
            }
          } else {
            e.stun = Math.max(e.stun, stunDur);
            e.alert = false; e.waveR = 0; e.waveR2 = 0; e.wave2Delay = 0;
            e.laserOn = false; e.trapHot = false; e.tollHot = false; e.impacting = false;
            e.charging = false; e.telegraph = false; e.windup = false; e.revWarn = false; e.feinting = false;
            if (e.type === 'inflation') { e.puff = 0; e.spikeBoost = 0; }
            if (e.type === 'saturation') e.timer = (e.cycle || 4) * 0.75;
            addPopup(e.x, e.y - 26, 'STUNNED!', '#9ec1d6', 12);
          }
        }
      }
      event('flex');
      return true;
    }

    function finish(won) {
      if (fx.ended) return;
      fx.ended = true;
      AUDIO.setTension(0);
      const recap = { hits, lastHit: hits[hits.length - 1] || null };
      const coinCash = player.coinsCollected * coinVal;
      const dipCash = player.dipsCollected * dipVal;
      if (isEndless) {
        const curWaveGross = coinCash + dipCash + player.bonusCash;
        const total = endlessBankedCash + Math.round(curWaveGross * 0.5 * cashMult());
        const coins = endlessTotalCoins + player.coinsCollected;
        const dips = endlessTotalDips + player.dipsCollected;
        const panics = endlessTotalPanics + player.panics;
        const nearMisses = endlessTotalNear + player.nearMisses;
        const bonusCash = endlessTotalBonus + player.bonusCash;
        const patienceBonus = endlessTotalPatience;
        callbacks.onEnd({
          ...recap, won: false, isEndless: true, levelId: 0,
          waveReached: endlessWave, wavesCleared: endlessWavesCleared,
          total, coins, dips, dipsTotal: dips,
          panics, nearMisses, bonusCash, patienceBonus,
          stars: 0, noPanic: endlessTotalPanics === 0 && player.panics === 0,
          allDips: false, elapsed: player.elapsed, mult: cashMult()
        });
        return;
      }
      const patienceBonus = won ? Math.round(Math.min(240, player.calmTime * 12 + (100 - player.rush))) : 0;
      const gross = won
        ? curLevel.reward + coinCash + dipCash + player.bonusCash + patienceBonus
        : Math.round((coinCash + dipCash + player.bonusCash) * 0.5);
      const total = Math.round(gross * cashMult());
      const noPanic = player.panics === 0;
      const allDips = player.dipsTotal > 0 && player.dipsCollected >= player.dipsTotal;
      const stars = won ? 1 + (noPanic ? 1 : 0) + (allDips ? 1 : 0) : 0;
      callbacks.onEnd({
        ...recap, won, levelId: curLevel.id, total, base: won ? curLevel.reward : 0,
        coinCash, dipCash, bonusCash: player.bonusCash, patienceBonus,
        mult: cashMult(), coins: player.coinsCollected, dips: player.dipsCollected,
        dipsTotal: player.dipsTotal, panics: player.panics, nearMisses: player.nearMisses,
        stars, noPanic, allDips, elapsed: player.elapsed
      });
    }

    function update(dt, input) {
      if (fx.ended || drafting) return;
      atStart = false;
      const rawMag = Math.hypot(input.x, input.y);
      if (rawMag < 0.4) flickWindow = 0.12;
      if (player.cancelTime > 0 && flickWindow > 0 && rawMag >= 0.8) {
        triggerDash(input.x, input.y);
        flickWindow = 0;
      }
      // Consume only the frozen slice. Queued actions and directional flicks do not age in hitstop.
      if (fx.hitstop > 0) {
        const frozen = Math.min(dt, fx.hitstop);
        fx.hitstop -= frozen;
        dt -= frozen;
        if (dt <= 0) return;
      }
      if (pendingDash) {
        if (player.cancelTime > 0 || player.dashCd <= 0) triggerDash(pendingDash.x, pendingDash.y);
        else if ((pendingDash.life -= dt) <= 0) pendingDash = null;
      }
      if (pendingFlex) { pendingFlex = false; triggerFlex(); return; }
      peekCd -= dt;
      if (peekTime > 0) {
        peekTime -= dt;
        if (rawMag > 0.15 || input.hold) peekTime = 0;
        else dt *= 0.45;
      }
      flickWindow -= dt;
      player.cancelTime -= dt;
      player.chainTime -= dt;
      fx.time += dt;

      player.elapsed += dt;
      player.invuln = Math.max(0, player.invuln - dt);
      player.dashCd = Math.max(0, player.dashCd - dt);
      player.panicTimer = Math.max(0, player.panicTimer - dt);
      player.zenBreakTimer = Math.max(0, player.zenBreakTimer - dt);
      player.parryCd = Math.max(0, player.parryCd - dt);
      if (player.comboTimer > 0) { player.comboTimer -= dt; if (player.comboTimer <= 0) player.combo = 0; }
      fx.shake = Math.max(0, fx.shake - dt * 28);
      fx.flashAlpha = Math.max(0, fx.flashAlpha - dt * 1.45);
      waveBannerTimer = Math.max(0, waveBannerTimer - dt);

      // Natural blinking timer
      player.blinkTimer -= dt;
      if (player.blinkTimer <= 0) {
        if (player.blink) {
          player.blink = false;
          player.blinkTimer = 2.6 + Math.random() * 2.4;
        } else {
          player.blink = true;
          player.blinkTimer = 0.13;
        }
      }

      player.inChill = false;
      for (const cz of curLevel.chillZones || []) {
        if (Math.abs(player.x - cz.x) <= cz.w / 2 && Math.abs(player.y - cz.y) <= cz.h / 2) player.inChill = true;
      }


      const wantHold = !!input.hold && player.panicTimer <= 0 && !player.zenBroken;
      if (wantHold && !player.prevHolding) {
        // Fresh HOLD press: trigger grounded crouch & Perfect-HOLD parry window!
        player.sx = 1.16; player.sy = 0.84;
        if (player.parryCd <= 0) {
          player.perfectHoldTimer = 0.48;
          player.parryCd = 0.9;
        }
      }
      player.holdAge = wantHold ? player.holdAge + dt : 0;
      player.prevHolding = wantHold;
      player.holding = wantHold;
      if (player.perfectHoldTimer > 0 && player.holding) {
        player.perfectHoldTimer -= dt;
        player.perfectHold = player.perfectHoldTimer >= -1e-9;
      } else {
        player.perfectHold = false;
        if (!player.holding) player.perfectHoldTimer = 0;
      }

      // Snappy acceleration / deceleration movement curve (less robotic!)
      player.prevVx = player.vx;
      player.prevVy = player.vy;
      if (player.dashTimer > 0) {
        player.dashTimer -= dt;
        player.vx = player.dashDx * (baseSpeed * 2.6);
        player.vy = player.dashDy * (baseSpeed * 2.6);
        player.ghostSpawnTimer -= dt;
        if (player.ghostSpawnTimer <= 0 && !reducedMotion()) {
          player.ghostSpawnTimer = 0.032;
          player.ghosts.push({ x: player.x, y: player.y, lean: player.lean, life: 0.22, maxLife: 0.22 });
        }
      } else if (player.panicTimer > 0) {
        player.vx = Math.sin(fx.time * 28) * 38;
        player.vy = 20;
        player.isRushing = false;
      } else if (player.holding) {
        player.vx = lerp(player.vx, input.x * baseSpeed * 0.24, dt * 16);
        player.vy = lerp(player.vy, input.y * baseSpeed * 0.24, dt * 16);
        player.isRushing = false;
      } else {
        const tvx = input.x * baseSpeed;
        const tvy = input.y * baseSpeed;
        const rate = rawMag > 0.08 ? 14 : 18;
        player.vx = lerp(player.vx, tvx, dt * rate);
        player.vy = lerp(player.vy, tvy, dt * rate);
        player.isRushing = Math.min(1, rawMag) > 0.78;
      }

      // Skid dust puff & subtle squash on sharp turn reversal
      if (player.dashTimer <= 0 && Math.hypot(player.prevVx, player.prevVy) > 95 && rawMag > 0.5) {
        const dot = player.prevVx * input.x + player.prevVy * input.y;
        if (dot < -25) {
          player.sx = 1.15; player.sy = 0.87;
          burst(player.x, player.y + 14, '#cfc2a6', 4, 52);
        }
      }

      player.x = clamp(player.x + player.vx * dt, 16 + player.r, WORLD_W - 16 - player.r);
      player.y = clamp(player.y + (player.vy - (player.jetBoost || 0)) * dt, 20 + player.r, curLevel.height - 15 - player.r);
      for (const ob of curLevel.obstacles || []) {
        const res = circleRectResolve(player.x, player.y, player.r, ob);
        if (res) { player.x = res.x; player.y = res.y; }
      }

      // Update dash smear afterimages
      for (let i = player.ghosts.length - 1; i >= 0; i--) {
        player.ghosts[i].life -= dt;
        if (player.ghosts[i].life <= 0) player.ghosts.splice(i, 1);
      }

      // Spring-relax squash/stretch & directional lean
      const targetSx = player.holding ? 1.09 : 1;
      const targetSy = player.holding ? 0.91 : 1;
      player.sx = lerp(player.sx, targetSx, dt * 12);
      player.sy = lerp(player.sy, targetSy, dt * 12);
      player.lean = lerp(player.lean, clamp(player.vx / Math.max(80, baseSpeed), -1, 1) * 0.16, dt * 12);
      if (Math.abs(player.vx) > 10) player.facing = player.vx > 0 ? 1 : -1;

      player.speedNow = Math.hypot(player.vx, player.vy);
      if (player.speedNow > 16) {
        player.movedOnce = true;
        fx.dustTimer -= dt;
        if (fx.dustTimer <= 0 && !reducedMotion()) {
          fx.dustTimer = player.dashTimer > 0 ? 0.032 : player.isRushing ? 0.08 : 0.18;
          fx.particles.push({
            x: player.x + (Math.random() - 0.5) * 8, y: player.y + 15,
            vx: -player.vx * 0.14 + (Math.random() - 0.5) * 16, vy: -player.vy * 0.1 + 6,
            r: player.dashTimer > 0 ? 4.0 : 2.6, color: player.dashTimer > 0 ? '#e8b949' : '#dfd2b6',
            life: 0.34, maxLife: 0.34
          });
        }
      }

      // Zen Focus meter & balanced Flex economy (skill-driven!)
      if (player.inChill) {
        player.zen = clamp(player.zen + 48 * dt, 0, 100);
        if (player.zenBroken && player.zen >= 28) player.zenBroken = false;
      } else if (player.holding) {
        player.zen = clamp(player.zen - zenDrainRate * dt, 0, 100);
        if (player.zen <= 0) {
          player.zenBroken = true;
          player.zenBreakTimer = 1.2;
          player.holding = false;
          addPopup(player.x, player.y - 32, 'ZEN BREAK!', '#f5b3a8', 13);
          burst(player.x, player.y, '#b53324', 8, 90);
        }
      } else {
        const refill = player.isRushing ? 11 : (player.speedNow > 12 ? 22 : 30);
        player.zen = clamp(player.zen + refill * dt, 0, 100);
        if (player.zenBroken && player.zen >= 28 && player.zenBreakTimer <= 0) player.zenBroken = false;
      }

      if (player.holding || player.inChill) {
        const drain = (player.holding ? 38 : 20) + (player.inChill ? 24 + chillCoolBonus : 0);
        player.rush = clamp(player.rush - drain * dt, 0, 100);
        gainFlex((player.inChill ? 26 : 12) * flexRateMult * dt);
        player.calmTime += dt;
        if (player.inChill && Math.random() < dt * 0.22) AUDIO.speak(pick(DATA.VOICE_QUIPS.chill), { minGap: 6000 });
      } else if (player.isRushing) {
        player.rush = clamp(player.rush + 24 * rushResist * dt, 0, 100);
        gainFlex(3 * flexRateMult * dt);
      } else if (player.speedNow > 12) {
        player.rush = clamp(player.rush - 8 * dt, 0, 100);
        gainFlex(11 * flexRateMult * dt);
        player.calmTime += dt * 0.7;
      } else {
        player.rush = clamp(player.rush - 24 * dt, 0, 100);
        gainFlex(6 * flexRateMult * dt);
        player.calmTime += dt;
      }

      if (player.movedOnce && player.rush < 28) {
        player.calmStreakTimer += dt;
        if (player.calmStreakTimer >= 4.0) {
          player.calmStreakTimer = 0; player.bonusCash += calmBonusBase;
          addPopup(player.x, player.y - 44, `CALM +$${Math.round(calmBonusBase * cashMult())}`, '#9ec1d6', 12);
          AUDIO.sfxCalmBonus();
        }
      } else if (player.rush > 45) player.calmStreakTimer = 0;

      AUDIO.setTension(player.rush / 100, player.combo, enemies.some(e => e.type === 'dragon' && !e.dead));
      if (player.rush > 72) {
        fx.tickTimer -= dt;
        if (fx.tickTimer <= 0) { AUDIO.sfxRushTick(); fx.tickTimer = 0.28; }
        if (!player.rushWarned) {
          player.rushWarned = true; addPopup(player.x, player.y - 36, "DON'T RUSH!", '#f5b3a8', 14);
          AUDIO.speak(pick(DATA.VOICE_QUIPS.rushWarn), { minGap: 2600 });
        }
      } else if (player.rush < 45) player.rushWarned = false;

      if (player.rush >= 100 && player.panicTimer <= 0) {
        player.panicTimer = 0.72; player.panics++; player.rush = 52; fx.shake = 11;
        player.sx = 1.25; player.sy = 0.78;
        addPopup(player.x, player.y - 38, 'PANIC BUY!!', '#f5b3a8', 17);
        burst(player.x, player.y, '#b53324', 18, 150);
        AUDIO.sfxPanic(); AUDIO.vibrate([70, 30, 70]);
        AUDIO.speak(pick(DATA.VOICE_QUIPS.panic), { minGap: 2200 });
      }

      for (const c of pickups) {
        if (c.collected || c.heldBy) continue;
        if (dist(player.x, player.y, c.x, c.y) <= player.r + 16) {
          c.collected = true;
          if (c.kind === 'heal') {
            const healed = player.hp < player.maxHp;
            player.hp = Math.min(player.maxHp, player.hp + 1);
            player.rush = Math.max(0, player.rush - 20);
            player.zen = Math.min(100, player.zen + 35);
            addPopup(c.x, c.y - 34, healed ? '+1 HP RAMEN!' : 'FULL HP! +ZEN', '#f4b5a4', 13);
            burst(c.x, c.y, '#b53324', 12, 110);
            AUDIO.sfxHeal(); AUDIO.vibrate(22);
            continue;
          }
          player.combo++; player.comboTimer = 2.6;
          const isCoinSpree = player.combo === 4;
          if (isCoinSpree) {
            AUDIO.speak('Cash combo! Smooth hands printing money!', { minGap: 4500, voiceKey: 'coin_spree', tag: 'COMBO x4' });
          }
          if (c.kind === 'dip') {
            player.dipsCollected++; gainFlex(28);
            player.rush = Math.max(0, player.rush - 15);
            player.sx = 0.88; player.sy = 1.14;
            addPopup(c.x, c.y - 34, `BUY DIP! +$${Math.round(c.val * cashMult())}`, '#b3d4b8', 14);
            burst(c.x, c.y, '#4b7a5a', 14, 120);
            event('dip'); AUDIO.sfxDip(); AUDIO.vibrate(30);
            if (!isCoinSpree) AUDIO.speak(pick(DATA.VOICE_QUIPS.dip), { minGap: 2600 });
          } else {
            player.coinsCollected++;
            addPopup(c.x, c.y - 30, `+$${Math.round(c.val * cashMult())}`, '#f6e2a1', 13);
            burst(c.x, c.y, '#e8b949', 8, 90);
            event('coin'); AUDIO.sfxCoin(player.combo); AUDIO.vibrate(14);
          }
        }
      }

      // Dynamic difficulty scaling flags (gentle on L1–L2, spicy from L3+ & Endless W2+!)
      const diff = tierDifficulty();
      const smartAi = isEndless ? endlessWave >= 2 : curLevel.id >= 3;
      const midAi = isEndless ? endlessWave >= 3 : curLevel.id >= 6;
      const lateAi = isEndless ? endlessWave >= 4 : curLevel.id >= 11;
      const sharp = currentTwist === 'SHARP TURNS';
      const pace = (isEndless && currentTwist === 'FAST CYCLES' ? 1.14 : 1) * (mods().speed || 1);
      combat.tick(dt);
      if (fx.ended) return;
      const aggroMode = (isEndless && currentTwist === 'AGGRESSIVE');

      const dragonAlive = enemies.some((e) => e.type === 'dragon' && !e.dead);
      for (const e of enemies) {
        if (e.dead) continue;
        e.nearMissCd = Math.max(0, (e.nearMissCd || 0) - dt);
        e.parryBlockCd = Math.max(0, (e.parryBlockCd || 0) - dt);
        e.recoilTimer = Math.max(0, (e.recoilTimer || 0) - dt);
        e.crouch = lerp(e.crouch || 0, 0, dt * 8);
        e.spikeBoost = Math.max(0, (e.spikeBoost || 0) - dt * 1.4);
        if (e.stun > 0) { e.stun -= dt; continue; }
        const speedMod = pace * (e.banker ? 1.22 : 1) * (e.elite ? 1.09 : 1);
        e.timer += dt * speedMod;
        const dPlayer = dist(player.x, player.y, e.x, e.y);
        if (combat.special(e, dt, dPlayer, speedMod)) continue;
        const scheduled = combat.act(e, dt, dPlayer, speedMod);
        if (fx.ended) return;
        if (e.stun > 0 || e.dead) continue;
        // Reward skillful near-misses with boosted Flex (+18%)!
        if (!['saturation', 'meteor', 'spinner'].includes(e.type) && e.nearMissCd <= 0 && player.invuln <= 0 && player.rush < 52 && player.speedNow > 14) {
          const hitR = player.r + (e.r || 22);
          if (dPlayer > hitR + 4 && dPlayer < hitR + 30) {
            e.nearMissCd = 3.8; player.nearMisses++; player.bonusCash += nearMissBase;
            gainFlex(18); event('near');
            addPopup(player.x, player.y - 30, `SMOOTH! +$${Math.round(nearMissBase * cashMult())}`, '#b3d4b8', 12);
            burst(player.x, player.y, '#7c9a72', 6, 75); AUDIO.sfxNearMiss();
            if (player.nearMisses % 3 === 0) {
              AUDIO.speak("Too smooth! They couldn't even touch the fit!", { minGap: 5000, voiceKey: 'near_miss_hype', tag: 'SMOOTH!' });
            }
          }
        }

        if (scheduled) {
          if (['dragon','bull','landlord','troll','rugpull'].includes(e.type) &&
              dist(player.x, player.y, e.x, e.y) < player.r + e.r - 4 &&
              !tryCalmParry(e, 'CONTACT', dt, true)) {
            hurtPlayer(1, 'COLLISION!', e.x, e.y, e, e.charging ? 'charge' : null);
          }
          continue;
        }
        if (e.type === 'slime' || e.type === 'gremlin') {
          const pts = e.patrol || [[e.homeX, e.homeY]];
          const target = pts[e.patrolIdx % pts.length];
          const dx = target[0] - e.x, dy = target[1] - e.y, d = Math.hypot(dx, dy);
          if (d < 7) e.patrolIdx = (e.patrolIdx + 1) % pts.length;
          else {
            // Hop-pause-lunge cadence instead of robotic constant sliding!
            let hopMult = 1;
            if (smartAi) {
              e.hopPhase += dt * (e.type === 'gremlin' ? 4.4 : 3.2);
              const s = Math.sin(e.hopPhase);
              if (s < -0.55) { hopMult = 0.24; e.crouch = 0.85; }
              else if (s > 0.35) { hopMult = e.type === 'gremlin' ? 1.55 : 1.38; }
              else hopMult = 0.85;
            }
            const rushBoost = (e.type === 'gremlin' && (player.rush > 45 || aggroMode)) ? 1.28 : 1;
            const steerY = (smartAi && e.type === 'gremlin' && player.rush > 45 && Math.abs(player.y - e.y) < 90)
              ? clamp((player.y - e.y) * 0.45, -24, 24) : 0;
            const step = e.speed * speedMod * hopMult * rushBoost * dt * (sharp && d < 55 ? 1.5 : 1);
            e.x += (dx / d) * step;
            e.y = clamp(e.y + (dy / d) * step + steerY * dt, 108, curLevel.height - 96);
          }
          if (dPlayer < player.r + e.r - 4) contact(e, `${e.name.toUpperCase()}!`, dt);
        } else if (e.type === 'saturation') {
          // Irregular breathe-hold-burst pulse + gentle drift on higher floors
          const raw = (e.timer % e.cycle) / e.cycle;
          const shaped = raw < 0.35
            ? (raw / 0.35) * 0.9
            : raw < 0.52 ? 1.0
              : Math.max(0, 1 - (raw - 0.52) / 0.48);
          const wave = smartAi ? shaped : (Math.sin((e.timer / e.cycle) * Math.PI * 2) + 1) / 2;
          e.phaseDanger = wave; e.currentR = e.minR + (e.maxR - e.minR) * wave;
          if (midAi) {
            e.x = clamp(e.homeX + Math.sin(e.timer * 0.55) * 26, 72, WORLD_W - 72);
          }
          if (wave > 0.62 && dPlayer < e.currentR - 6) {
            if (!tryCalmParry(e, 'SATURATION', dt)) hurtPlayer(1, 'OVERSATURATED!', e.x, e.y, e);
          }
        } else if (e.type === 'inflation') {
          const rushingNear = player.isRushing && dPlayer < 165;
          if (rushingNear) {
            e.timer += dt * (smartAi ? 0.95 : 0.55);
            e.spikeBoost = 0.6;
          }
          const p = clamp((Math.sin((e.timer / e.cycle) * Math.PI * 2) + 1) / 2 + (smartAi && rushingNear ? 0.14 : 0), 0, 1);
          e.puff = p;
          if (dPlayer < e.r * (0.95 + p * 1.15) + player.r - 6) contact(e, 'INFLATION!', dt);
        } else if (e.type === 'imp') {
          const aggroR = aggroMode ? 225 : 195;
          const wantAlert = (player.rush > 34 || dPlayer < 105 || aggroMode && dPlayer < 150) && !player.holding && dPlayer < aggroR;
          if (player.holding && e.alert && dPlayer < 120) e.recoilTimer = 0.45;
          e.alert = wantAlert && e.recoilTimer <= 0;
          const tx = e.recoilTimer > 0 ? e.x + (e.x - player.x) * 0.8 : (e.alert ? (smartAi ? player.x + player.vx * 0.28 : player.x) : e.homeX);
          const ty = e.recoilTimer > 0 ? e.y + (e.y - player.y) * 0.8 : (e.alert ? (smartAi ? player.y + player.vy * 0.28 : player.y) : e.homeY);
          const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
          if (d > 4) {
            const sp = e.recoilTimer > 0 ? e.speed * 0.9 : (e.alert ? e.speed * (1.38 + diff * 0.15) : e.speed * 0.5);
            e.x = clamp(e.x + (dx / d) * sp * speedMod * dt, 34, WORLD_W - 34);
            e.y = clamp(e.y + (dy / d) * sp * speedMod * dt, 96, curLevel.height - 80);
          }
          if (dPlayer < player.r + e.r - 3) contact(e, 'IMPULSE BUY!', dt);
        } else if (e.type === 'banshee') {
          if (dPlayer < player.r + e.r - 4) contact(e, 'STRESSED!', dt);
          if (e.action) continue;
          const pts = e.patrol || [[e.homeX, e.homeY]], target = pts[e.patrolIdx % pts.length];
          const dx = target[0] - e.x, dy = target[1] - e.y, d = Math.hypot(dx, dy);
          if (e.pivotPause > 0) {
            e.pivotPause -= dt;
            e.windup = e.pivotPause > 0.1;
          } else if (d < 6) {
            e.patrolIdx = (e.patrolIdx + 1) % pts.length;
            if (smartAi) e.pivotPause = sharp ? 0.1 : 0.42;
          } else {
            e.windup = false;
            e.x += (dx / d) * e.speed * speedMod * dt;
            e.y += (dy / d) * e.speed * speedMod * dt;
            e.facingDir = dx >= 0 ? 1 : -1;
          }
        } else if (e.type === 'fomo') {
          const wantAlert = (player.rush > 38 || dPlayer < 115 || (aggroMode && dPlayer < 160));
          e.alert = !player.holding && wantAlert;
          const tx = e.alert ? (smartAi ? player.x + player.vx * 0.32 : player.x) : e.homeX;
          const ty = e.alert ? (smartAi ? player.y + player.vy * 0.32 : player.y) : e.homeY;
          const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
          if (d > 4) {
            const sp = e.alert ? e.speed * (1.05 + (player.rush / 100) * 0.45) : e.speed * 0.42;
            e.x = clamp(e.x + (dx / d) * sp * speedMod * dt, 34, WORLD_W - 34);
            e.y = clamp(e.y + (dy / d) * sp * speedMod * dt, 96, curLevel.height - 80);
          }
          if (dPlayer < player.r + e.r - 4) contact(e, 'FOMO!', dt);
        } else if (e.type === 'shark') {
          const ang = e.timer * e.speed + (e.phase || 0);
          e.x = e.cx + Math.cos(ang) * e.rx; e.y = e.cy + Math.sin(ang) * e.ry;
          if (dPlayer < player.r + e.r - 4) contact(e, 'DILUTED!', dt);
        } else if (e.type === 'creep' || e.type === 'siren') {
          const pr = e.pullRadius || 120;
          if (dPlayer < pr && !player.holding) {
            const dx = e.x - player.x, dy = e.y - player.y, d = Math.max(1, Math.hypot(dx, dy));
            const pull = (e.type === 'siren' ? 50 : 38) + diff * 10;
            player.x += (dx / d) * pull * dt; player.y += (dy / d) * pull * dt;
            player.rush = clamp(player.rush + (e.type === 'siren' ? 16 : 12) * dt, 0, 100);
          }
          if (dPlayer < player.r + e.r - 4) contact(e, e.type === 'siren' ? 'BAITED!' : 'LIFESTYLE CREEP!', dt);
        } else if (e.type === 'drone') {
          const spd = (e.speed || 1.8) * (player.isRushing ? 1.42 : 1.05);
          const ang = e.timer * spd + (e.phase || 0);
          e.x = (e.cx || e.homeX) + Math.cos(ang) * (e.rx || 100);
          e.y = (e.cy || e.homeY) + Math.sin(ang) * (e.ry || 24);
          if (dPlayer < player.r + e.r + 3) contact(e, 'DRONE SCAN!', dt);
        } else if (e.type === 'spinner') {
          const len = e.armLen || 80;
          if (lateAi || sharp) {
            e.revTimer += dt * (sharp ? 1.25 : 1);
            e.revWarn = e.revTimer > 3.55 && e.revTimer <= 4.2;
            if (e.revTimer > 4.2) { e.revTimer = 0; e.revWarn = false; e.spinDir *= -1; }
          }
          const spdMag = Math.abs(e.speed || 1.4) * (e.revWarn ? 0.35 : 1) * speedMod;
          e.spinAngle = (e.spinAngle || 0) + spdMag * (e.spinDir || 1) * dt;
          for (let k = 0; k < 2; k++) {
            const a = e.spinAngle + k * Math.PI * 0.5;
            const dArm = pointToSegDist(player.x, player.y, e.x - Math.cos(a) * len, e.y - Math.sin(a) * len, e.x + Math.cos(a) * len, e.y + Math.sin(a) * len);
            if (dArm < player.r + 5) contact(e, 'ROULETTE!', dt);
          }
        } else if (e.type === 'warden') {
          const ph = (e.timer % e.cycle) / e.cycle;
          const toWarp = (0.5 - (ph % 0.5)) * e.cycle / speedMod;
          e.feinting = toWarp < 0.7;
          e.warping = toWarp < 0.16;
          const atB = ph >= 0.5;
          e.x = atB ? e.bx : e.ax; e.y = atB ? e.by : e.ay;
          if (!e.warping && dist(player.x, player.y, e.x, e.y) < player.r + e.r - 2) contact(e, 'AUDITED!', dt);
        }
      }

      if (fx.ended) return;

      if (dist(player.x, player.y, WORLD_W / 2, 74) < 48) {
        if (dragonAlive) {
          if (!fx.popups.some(p => p.text === 'FLEX THE BOSS!')) addPopup(WORLD_W / 2, 128, 'FLEX THE BOSS!', '#f5b3a8', 14);
        }
        else if (isEndless) {
          const waveCoins = player.coinsCollected;
          const waveDips = player.dipsCollected;
          const waveBonus = player.bonusCash;
          const wavePatience = Math.round(Math.min(240, player.calmTime * 12 + (100 - player.rush)));
          const waveCash = Math.round((curLevel.reward + waveCoins * coinVal + waveDips * dipVal + waveBonus + wavePatience) * cashMult());
          endlessBankedCash += waveCash;
          endlessWavesCleared++;
          endlessTotalCoins += waveCoins;
          endlessTotalDips += waveDips;
          endlessTotalNear += player.nearMisses;
          endlessTotalPanics += player.panics;
          endlessTotalBonus += waveBonus;
          endlessTotalPatience += wavePatience;

          const clearedWave = endlessWave;
          const isBossCleared = !!curLevel.isBoss;
          let healed = false;
          if (isBossCleared || endlessWavesCleared % 3 === 0) {
            if (player.hp < player.maxHp) {
              player.hp = Math.min(player.maxHp, player.hp + 1);
              healed = true;
            }
          }

          AUDIO.sfxWin();
          burst(WORLD_W / 2, 74, '#e8b949', 34, 210);
          if (clearedWave === 10) {
            AUDIO.speak('Wave ten?! Market monsters are filing complaints about you!', { force: true, tag: 'WAVE 10', voiceKey: 'end_wave_10' });
          } else if (clearedWave === 5) {
            AUDIO.speak('Wave five boss down! Heal up, legend — it only gets spicier!', { force: true, tag: 'WAVE 5 BOSS', voiceKey: 'end_wave_5' });
          } else if (isBossCleared) {
            AUDIO.speak('Endless boss crushed! Plus one heart and fat bonus cash!', { force: true, tag: 'BOSS DOWN', voiceKey: 'end_boss_down' });
          } else if (clearedWave === 3) {
            AUDIO.speak('Wave three cleared! Warm-up is over, keep breathing!', { force: true, tag: 'WAVE 3', voiceKey: 'end_wave_3' });
          }

          const resume = () => {
            if (endlessWave !== clearedWave) return;
            drafting = false;
            const next = run ? run.wave(clearedWave + 1) : DATA.generateEndlessWave(clearedWave + 1);
            rebuildForWave(next, healed);
          };
          drafting = Boolean(run && callbacks.onWaveClear);
          if (callbacks.onWaveClear) {
            callbacks.onWaveClear({
              waveCleared: clearedWave, nextWave: clearedWave + 1,
              waveCash, totalCash: endlessBankedCash, isBossCleared, healed, player, resume
            });
          }
          if (!drafting) resume();
          return;
        } else {
          burst(WORLD_W / 2, 74, '#e8b949', 34, 210); finish(true);
        }
      }

      for (let i = fx.particles.length - 1; i >= 0; i--) {
        const pt = fx.particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 170 * dt; pt.life -= dt;
        if (pt.life <= 0) fx.particles.splice(i, 1);
      }
      for (let i = fx.rings.length - 1; i >= 0; i--) {
        const rg = fx.rings[i]; rg.life -= dt; rg.r = rg.maxR * (1 - rg.life / rg.maxLife);
        if (rg.life <= 0) fx.rings.splice(i, 1);
      }
      for (let i = fx.popups.length - 1; i >= 0; i--) {
        const pp = fx.popups[i]; pp.y += pp.vy * dt; pp.life -= dt;
        if (pp.life <= 0) fx.popups.splice(i, 1);
      }
    }

    function drawParryStamp(ctx, mark, vfx, top) {
      const age = fx.time-mark.time;
      if (age >= .77) return;
      const label = mark.surge ? 'FLEX SURGE' : mark.chain > 1 ? 'PARRY ×'+mark.chain : 'PARRY!';
      const text = label+'  +$'+mark.cash;
      const accent = mark.surge ? '#70f3ce' : '#ffd563';
      // A quick overshoot, then a steady reward above the HOLD label. If the
      // player is at the vault, keep the stamp below the hero and out of the HUD.
      const t = Math.min(1,age/.23)-1;
      const scale = 1 + vfx*(1.7*t*t*t+1.32*t*t);
      const y = mark.y-92 < top ? mark.y+62 : mark.y-92;
      ctx.save();
      ctx.font = '900 13px sans-serif';
      const half = Math.min(82,ctx.measureText(text).width/2+11);
      ctx.globalAlpha = Math.min(1,(.77-age)*5);
      ctx.translate(clamp(mark.x,half+42,WORLD_W-half-30),y-7*vfx*Math.min(1,age/.4));
      ctx.rotate(-.054*vfx);ctx.scale(scale,scale);ctx.lineJoin='round';
      ctx.fillStyle='#172438';ctx.strokeStyle=accent;ctx.lineWidth=1.7;
      ctx.beginPath();ctx.moveTo(-half,-11);ctx.lineTo(half+7,-12);
      ctx.lineTo(half,0);ctx.lineTo(half+4,9);ctx.lineTo(-half,12);ctx.closePath();
      ctx.fill();ctx.stroke();
      // Pressed gold seal and a hand-cut star.
      ctx.beginPath();ctx.arc(-half-5,0,13,0,2*Math.PI);
      ctx.fillStyle=accent;ctx.fill();ctx.strokeStyle=ART.INK;ctx.lineWidth=2.5;ctx.stroke();
      ctx.beginPath();
      for(let i=0;i<8;i++) {
        const r=i%2?3.4:9, a=i*Math.PI/4;
        ctx.lineTo(-half-5+r*Math.cos(a),r*Math.sin(a));
      }
      ctx.fillStyle=ART.INK;ctx.fill();
      ctx.fillStyle='#fff9da';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(text,4,0,half*2-13);
      ctx.restore();
    }

    function render(ctx, viewW, viewH) {
      const topSafe = 98, botSafe = 164;
      const scale = Math.min(viewW / WORLD_W, 1.38);
      const visibleWorldH = viewH / scale;
      const minCam = -topSafe / scale;
      const maxCam = Math.max(minCam, curLevel.height - (viewH - botSafe) / scale);
      const targetCam = clamp(player.y - visibleWorldH * 0.56, minCam, maxCam);
      if (fx.snapCam || fx.time < 0.05) { fx.camY = targetCam; fx.snapCam = false; }
      else fx.camY += (targetCam - fx.camY) * 0.14;

      ctx.fillStyle = ART.frameColor(curLevel.theme);
      ctx.fillRect(0, 0, viewW, viewH);
      const still = reducedMotion();
      const vfx = still ? 0 : Number.isFinite(saveState.vfx) ? clamp(saveState.vfx, 0, 1) : 1;
      const sx = fx.shake > 0 ? (Math.random() - 0.5) * fx.shake * 1.35 : 0;
      const sy = fx.shake > 0 ? (Math.random() - 0.5) * fx.shake * 1.35 : 0;
      const offX = (viewW - WORLD_W * scale) / 2 + sx * vfx;

      ctx.save(); ctx.translate(offX, -fx.camY * scale + sy * vfx); ctx.scale(scale, scale);
      const dragonAlive = enemies.some((e) => e.type === 'dragon' && !e.dead);
      ART.drawArena(ctx, curLevel, fx.time, WORLD_W, !dragonAlive);
      combat.ground(ctx);
      for (const e of enemies) ART.drawEnemyTelegraphs(ctx, e, WORLD_W);
      for (const rg of fx.rings) {
        if (!vfx) continue;
        ctx.save(); ctx.globalAlpha = vfx * Math.max(0, rg.life / rg.maxLife);
        if (rg.parry) {
          const t=1-rg.life/rg.maxLife;
          ctx.translate(rg.x,rg.y);
          ctx.rotate(t*.72);
          for(let i=0;i<3;i++) {
            ctx.rotate(2*Math.PI/3);
            const r=31+23*(1-(1-t)**3);
            ctx.beginPath();ctx.arc(0,0,r,-.73,.67);ctx.arc(0,0,r-6,.33,-.73,true);ctx.closePath();
            ctx.fillStyle=i===0?'#fff7cf':'#ffcf44';ctx.fill();
            ctx.lineWidth=1.4;ctx.strokeStyle=ART.INK;ctx.stroke();
          }
          ctx.restore(); continue;
        }
        ctx.strokeStyle = rg.color; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      for (const e of enemies) if (e.type === 'saturation') combat.unit(ctx, e);
      for (const c of pickups) if (!c.heldBy) ART.drawPickup(ctx, c, fx.time);
      for (const e of enemies) if (e.type !== 'saturation') combat.unit(ctx, e);
      ART.drawPlayer(ctx, player, tier, fx.time, { showRing: true, scale: 1.16, dripTier: up.drip || 0, avatarId });

      for (const pt of fx.particles) {
        ctx.save(); ctx.globalAlpha = vfx * Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color; ctx.strokeStyle = ART.INK; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      combat.overlay(ctx);
      for (const pp of fx.popups) {
        ctx.save(); ctx.globalAlpha = Math.min(1, pp.life * 2);
        ctx.font = `700 ${pp.size}px Georgia, "Times New Roman", serif`; ctx.textAlign = 'center';
        const y = still ? pp.stillY : pp.y;
        ctx.lineWidth = 3.5; ctx.strokeStyle = ART.INK; ctx.strokeText(pp.text, pp.x, y);
        ctx.fillStyle = pp.color; ctx.fillText(pp.text, pp.x, y); ctx.restore();
      }
      if (fx.parryStamp) drawParryStamp(ctx,fx.parryStamp,vfx,fx.camY+(dragonAlive?152:118)/scale);
      ctx.restore();

      // Right-edge altitude ink gauge
      const barH = Math.min(200, viewH * 0.28), barX = viewW - 14, barY = (viewH - barH) / 2 - 24;
      ctx.save();
      ctx.fillStyle = 'rgba(42,33,27,0.48)'; ART.roundRect(ctx, barX - 4, barY, 8, barH, 4); ctx.fill();
      const prog = clamp(1 - (player.y - 74) / (curLevel.height - 146), 0, 1);
      ctx.fillStyle = '#d99b26'; ART.roundRect(ctx, barX - 3, barY + barH * (1 - prog), 6, barH * prog, 3); ctx.fill();
      ctx.fillStyle = '#f6efe0'; ctx.strokeStyle = ART.INK; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(barX, barY + barH * (1 - prog), 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();

      // The normal level caption already introduces each bonus mechanic.
      // Keep a compact reminder available when captions are switched off.
      const needReminder = (curLevel.isBoss || saveState.prefs?.subtitles === false) && (curLevel.dials || curLevel.tracks);
      if (!isEndless && !player.movedOnce && (curLevel.id === 1 || needReminder)) {
        ctx.save(); ctx.font = '700 11.5px Georgia, "Times New Roman", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const tip = curLevel.dials ? 'HOLD as the clock hand passes for Flex' :
          curLevel.tracks ? 'Touch 2 stars in 5s for a shield and Flex' :
          'Move up to the vault  •  Time HOLD to parry';
        const pw = Math.min(viewW - 24, ctx.measureText(tip).width + 26), tx = viewW / 2;
        // Use the quiet gap below the starting platform, above the thumb buttons.
        const ty = Math.min(viewH - botSafe - 12, (player.y - fx.camY) * scale + 46);
        ART.roundRect(ctx, tx - pw / 2, ty - 12, pw, 24, 8);
        ctx.fillStyle = 'rgba(244,236,218,0.95)'; ctx.fill(); ctx.strokeStyle = ART.INK; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.fillStyle = ART.INK; ctx.fillText(tip, tx, ty + 0.5, pw - 16); ctx.restore();
      }

      const boss = enemies.find((e) => e.type === 'dragon' && !e.dead);
      if (boss) {
        const bw = Math.min(268, viewW - 56), bx = (viewW - bw) / 2, by = 98;
        ctx.save();
        ART.roundRect(ctx, bx, by, bw, 30, 7); ctx.fillStyle = '#142934'; ctx.fill();
        ctx.strokeStyle = '#f5c46c'; ctx.lineWidth = 1.7; ctx.stroke();
        const segment = (bw - 14) / boss.maxHp;
        for (let i = 0; i < boss.maxHp; i++) {
          ctx.fillStyle = i >= boss.hp ? '#455763' : boss.enraged ? '#f05739' : '#ffc763';
          ctx.fillRect(bx + 8 + i * segment, by + 19, segment - 2, 6);
        }
        ctx.fillStyle = '#fff1cb'; ctx.font = '700 11px Georgia, "Times New Roman", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`${curLevel.bossLabel || 'BOSS'}${boss.enraged ? ' · ENRAGED' : ''}  •  ${boss.hp}/${boss.maxHp} FLEX`, viewW / 2, by + 10, bw - 14);
        ctx.restore();
      }

      if (waveBannerTimer > 0 && waveBannerText && !(boss && saveState.prefs?.subtitles !== false && saveState.prefs?.voiceFrequency !== 'off')) {
        const alpha = Math.min(1, waveBannerTimer * 2.2);
        const by = boss ? 148 : 122;
        const isBossWave = !!curLevel.isBoss;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 13.5px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const bw = Math.min(viewW - 36, Math.max(190, ctx.measureText(waveBannerText).width + 38));
        const bh = 34;
        const bx = (viewW - bw) / 2;
        ART.roundRect(ctx, bx + 2, by - bh / 2 + 3, bw, bh, 8);
        ctx.fillStyle = ART.INK; ctx.fill();
        ART.roundRect(ctx, bx, by - bh / 2, bw, bh, 8);
        ctx.fillStyle = isBossWave ? '#8f291e' : '#f4ecda';
        ctx.fill();
        ctx.strokeStyle = isBossWave ? '#e8b949' : '#b53324'; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = isBossWave ? '#f6e2a1' : ART.INK;
        ctx.fillText(waveBannerText, viewW / 2, by + 0.5, bw - 18);
        ctx.restore();
      }

      if (player.rush > 68) {
        const intensity = ((player.rush - 68) / 32) * (still ? 0.21 : 0.26 + Math.sin(fx.time * 12) * 0.08);
        ctx.save(); ctx.strokeStyle = `rgba(181,51,36,${intensity})`; ctx.lineWidth = 24; ctx.strokeRect(0, 0, viewW, viewH); ctx.restore();
      }
      if (fx.flashAlpha > 0 && vfx > 0) {
        const rgb = fx.flashColor === '#b53324' ? '181,51,36' : '232,185,73';
        ctx.save(); ctx.fillStyle = `rgba(${rgb},${fx.flashAlpha * vfx})`; ctx.fillRect(0, 0, viewW, viewH); ctx.restore();
      }
    }

    return {
      update, render, triggerDash, triggerFlex, clearInputs, checkpoint,
      peek() {
        if (!drafting && !fx.ended && peekCd <= 0) { atStart = false; peekTime = 0.2; peekCd = 1.25; }
      },
      getHud: () => {
        const curWaveCash = Math.round((player.coinsCollected * coinVal + player.dipsCollected * dipVal + player.bonusCash) * cashMult());
        return {
          trap: combat.floor, gimmick: combat.gimmick, debt: player.debt, surge: player.surge, parries: player.parries, hitstop: fx.hitstop,
          elapsed: player.elapsed, hp: player.hp, maxHp: player.maxHp, rush: Math.round(player.rush), flex: Math.round(player.flexCharge),
          zen: Math.round(player.zen), zenBroken: player.zenBroken, perfectHold: player.perfectHold,
          dashReady: player.dashCd <= 0 || player.cancelTime > 0,
          coins: isEndless ? (endlessTotalCoins + endlessTotalDips + player.coinsCollected + player.dipsCollected) : (player.coinsCollected + player.dipsCollected),
          runCash: isEndless ? (endlessBankedCash + curWaveCash) : curWaveCash,
          holding: player.holding, inChill: player.inChill,
          levelId: curLevel.id, levelName: curLevel.name, bossFloor:!!curLevel.isBoss,
          wave: endlessWave, isEndless, twist: currentTwist
        };
      }
    };
  }

  return { createSession, validCheckpoint };
})();
