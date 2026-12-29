/* Hold & Hustle v4.0 — Simulation Engine: 6 Avatars, 14 Upgrades, 20 Enemy AIs, Seamless Endless Mode */
'use strict';

window.HH_ENGINE = (() => {
  const DATA = window.HH_DATA;
  const ART = window.HH_ART;
  const AUDIO = window.HH_AUDIO;
  const WORLD_W = DATA.WORLD_W;

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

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
    const up = saveState.upgrades || {};
    const avatarId = saveState.avatar || 'leo';
    const tierIdx = clamp(Math.floor(((saveState.maxLevelUnlocked || 1) - 1) / 3), 0, 9);
    const tier = DATA.STATUS_TIERS[tierIdx];

    // Avatar passive perks!
    const avSpeed = avatarId === 'maya' ? 1.12 : 1;
    const avDashCd = avatarId === 'maya' ? 0.8 : 1;
    const avRush = avatarId === 'chai' ? 0.75 : 1;
    const avCash = avatarId === 'leo' ? 1.05 : 1;
    const avBonus = avatarId === 'raja' ? 1.25 : 1;
    const avFlexRate = avatarId === 'nova' ? 1.3 : 1;
    const avHp = avatarId === 'rex' ? 2 : 0;
    const avStun = avatarId === 'rex' ? 0.8 : 0;

    // 14 Live Life Upgrade formulas!
    const maxHp = 3 + (up.home || 0) + avHp;
    const baseSpeed = (148 + (up.ride || 0) * 14) * avSpeed;
    const rushResist = Math.max(0.24, (1 - (up.food || 0) * 0.11) * avRush);
    const flexPower = 112 + (up.drip || 0) * 20 + (up.aura || 0) * 22 + (tier.level - 1) * 10;
    const flexRateMult = (1 + (up.tech || 0) * 0.18 + ((up.brand || 0) >= 6 ? 0.15 : 0)) * avFlexRate;
    const startFlex = clamp(65 + (up.brand || 0) * 7, 65, 100);
    const coinVal = Math.round(25 * (1 + (up.luck || 0) * 0.25));
    const dipVal = Math.round(65 * avBonus * (1 + (up.luck || 0) * 0.15));
    const calmBonusBase = Math.round((15 + (up.hustle || 0) * 12) * avBonus);
    const nearMissBase = 20 + (up.health || 0) * 14;
    const chillCoolBonus = (up.shoes || 0) * 8;
    const invulnDur = 1.15 + (up.crew || 0) * 0.25;
    const stunDur = 2.1 + (up.mind || 0) * 0.35 + avStun;
    const totalStars = Object.values(saveState.levelStars || {}).reduce((a, b) => a + b, 0);
    const starBonus = Math.floor(totalStars / 3) * 0.05;
    const cashMult = (1 + (up.social || 0) * 0.32 + (saveState.happy || 0) * 0.004 + starBonus) * avCash;

    const isEndless = !!levelDef.isEndless;
    let curLevel = levelDef;
    let endlessWave = levelDef.wave || 1;
    let endlessWavesCleared = 0;
    let endlessBankedCash = 0;
    let endlessTotalCoins = 0;
    let endlessTotalDips = 0;
    let endlessTotalNear = 0;
    let endlessTotalPanics = 0;
    let endlessTotalBonus = 0;
    let endlessTotalPatience = 0;
    let waveBannerTimer = isEndless ? 2.2 : 0;
    let waveBannerText = isEndless ? (curLevel.isBoss ? 'BOSS • WAVE ' + endlessWave : 'ENDLESS • WAVE ' + endlessWave) : '';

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
          telegraph: false, charging: false, laserOn: false,
          trapHot: false, tollHot: false, puff: 0,
          spinAngle: ph, meteorProg: 0, impacting: false, warping: false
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
      vx: 0, vy: 0, r: 15, hp: maxHp, maxHp,
      rush: 0, flexCharge: startFlex,
      holding: false, isRushing: false, speedNow: 0,
      invuln: 0.8, dashTimer: 0, dashCd: 0, dashDx: 0, dashDy: -1,
      panicTimer: 0, inChill: false,
      coinsCollected: 0, dipsCollected: 0, dipsTotal: (curLevel.dips || []).length,
      panics: 0, nearMisses: 0, bonusCash: 0,
      calmStreakTimer: 0, calmTime: 0, elapsed: 0,
      combo: 0, comboTimer: 0, rushWarned: false, movedOnce: false
    };

    const fx = {
      time: 0, shake: 0, hitstop: 0, flashAlpha: 0, dustTimer: 0, snapCam: true,
      camY: clamp(player.y - 360, 0, Math.max(0, curLevel.height - 620)),
      popups: [], particles: [], rings: [], ended: false, tickTimer: 0
    };

    AUDIO.setMood(curLevel.bgmMood || 'lofi');
    if (!isEndless) {
      AUDIO.speak(curLevel.subtitle, { force: true, tag: `LVL ${curLevel.id}`, duration: 2400 });
    } else if (curLevel.isBoss) {
      AUDIO.speak('Boss floor incoming! Charge that Golden Flex!', { force: true, tag: 'WAVE ' + curLevel.wave + ' BOSS', voiceKey: 'end_boss' });
    }

    function addPopup(x, y, text, color = '#facc15', size = 14) {
      fx.popups.push({ x, y, text, color, size, vy: -38, life: 1.05, maxLife: 1.05 });
    }
    function burst(x, y, color, count = 12, speed = 110) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.4 + Math.random() * 0.7);
        fx.particles.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20,
          r: 2.5 + Math.random() * 3.5, color, life: 0.45 + Math.random() * 0.35, maxLife: 0.75
        });
      }
    }

    function rebuildForWave(nextDef, healed) {
      curLevel = nextDef;
      endlessWave = nextDef.wave || (endlessWave + 1);
      enemies = buildEnemies(curLevel);
      pickups = buildPickups(curLevel);

      player.x = WORLD_W / 2;
      player.y = curLevel.height - 72;
      player.vx = 0;
      player.vy = 0;
      player.rush = Math.max(0, player.rush - 45);
      player.invuln = 1.4;
      player.dashTimer = 0;
      player.dashCd = 0;
      player.panicTimer = 0;
      player.inChill = false;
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

      fx.rings = [];
      fx.popups = [];
      fx.particles = [];
      fx.hitstop = 0;
      fx.shake = 0;
      fx.flashAlpha = 0.24;
      fx.snapCam = true;
      fx.camY = clamp(player.y - 360, 0, Math.max(0, curLevel.height - 620));

      burst(player.x, player.y, '#facc15', 22, 160);
      if (healed) {
        burst(player.x, player.y, '#f43f5e', 14, 120);
        addPopup(player.x, player.y - 36, '+1 HP HEAL!', '#f43f5e', 15);
      }

      waveBannerTimer = 2.4;
      waveBannerText = curLevel.isBoss ? 'BOSS • WAVE ' + endlessWave : 'ENDLESS • WAVE ' + endlessWave;

      AUDIO.setMood(curLevel.bgmMood || 'synth');
      if (curLevel.isBoss) {
        AUDIO.speak('Boss floor incoming! Charge that Golden Flex!', { force: true, tag: 'WAVE ' + curLevel.wave + ' BOSS', voiceKey: 'end_boss' });
      }
    }

    function hurtPlayer(dmg, label) {
      if (player.invuln > 0 || fx.ended) return;
      player.hp = Math.max(0, player.hp - dmg);
      player.invuln = invulnDur;
      player.combo = 0;
      player.rush = clamp(player.rush + 14, 0, 100);
      fx.shake = 10; fx.hitstop = 0.06;
      addPopup(player.x, player.y - 26, label || 'OUCH!', '#ef4444', 15);
      burst(player.x, player.y, '#ef4444', 14, 130);
      AUDIO.sfxHit(); AUDIO.vibrate([45, 30, 55]);
      AUDIO.speak(pick(DATA.VOICE_QUIPS.hit), { minGap: 2400 });
      if (player.hp <= 0) finish(false);
    }

    function triggerDash(inputX, inputY) {
      if (fx.ended || player.dashCd > 0 || player.panicTimer > 0) return;
      const len = Math.hypot(inputX, inputY);
      player.dashDx = len > 0.15 ? inputX / len : 0;
      player.dashDy = len > 0.15 ? inputY / len : -1;
      player.dashTimer = 0.16;
      player.dashCd = Math.max(0.45, (1.05 - (up.ride || 0) * 0.08) * avDashCd);
      player.rush = clamp(player.rush + 24 * rushResist, 0, 100);
      player.invuln = Math.max(player.invuln, 0.22);
      AUDIO.sfxDash(); AUDIO.vibrate(25);
      burst(player.x, player.y + 8, '#fef08a', 8, 80);
      addPopup(player.x, player.y - 20, 'DASH +RUSH', '#fb923c', 11);
    }

    function triggerFlex() {
      if (fx.ended || player.flexCharge < 100) return false;
      player.flexCharge = 0;
      player.rush = Math.max(0, player.rush - 30);
      player.invuln = Math.max(player.invuln, 0.42);
      fx.shake = 12; fx.hitstop = 0.07; fx.flashAlpha = 0.28;
      fx.rings.push({ x: player.x, y: player.y, r: 16, maxR: flexPower, color: '#facc15', life: 0.48, maxLife: 0.48 });
      burst(player.x, player.y, '#facc15', 22, 175);
      addPopup(player.x, player.y - 32, 'GOLDEN FLEX!', '#facc15', 17);
      AUDIO.sfxFlex(); AUDIO.vibrate([35, 20, 65]);
      AUDIO.speak(pick(DATA.VOICE_QUIPS.flex), { minGap: 1400 });

      for (const e of enemies) {
        if (e.dead) continue;
        if (dist(player.x, player.y, e.x, e.y) <= flexPower + (e.r || 24)) {
          if (e.type === 'dragon') {
            e.hp = Math.max(0, e.hp - 1);
            e.stun = stunDur * 0.85;
            AUDIO.sfxBossHit();
            addPopup(e.x, e.y - 44, e.hp > 0 ? `BONK! ${e.hp} LEFT` : 'DEFEATED!!', '#facc15', 18);
            burst(e.x, e.y, '#fbbf24', 32, 220);
            if (e.hp <= 0) {
              e.dead = true; fx.hitstop = 0.16; fx.flashAlpha = 0.44;
              const bossName = e.name || curLevel.bossLabel || 'Boss';
              if (isEndless) {
                AUDIO.speak('Endless boss crushed! Plus one heart and fat bonus cash!', { force: true, tag: 'BOSS DOWN', voiceKey: 'end_boss_down' });
              } else {
                AUDIO.speak(`${bossName} defeated! Claim your crown!`, { force: true, tag: 'BOSS DOWN', voiceKey: 'boss_down' });
              }
            }
          } else {
            e.stun = Math.max(e.stun, stunDur);
            e.alert = false; e.waveR = 0; e.laserOn = false; e.trapHot = false; e.tollHot = false; e.impacting = false;
            e.charging = false; e.telegraph = false;
            if (e.type === 'inflation') e.puff = 0;
            if (e.type === 'saturation') e.timer = (e.cycle || 4) * 0.75;
            addPopup(e.x, e.y - 26, 'STUNNED!', '#38bdf8', 12);
          }
        }
      }
      return true;
    }

    function finish(won) {
      if (fx.ended) return;
      fx.ended = true;
      AUDIO.setTension(0);
      const coinCash = player.coinsCollected * coinVal;
      const dipCash = player.dipsCollected * dipVal;
      if (isEndless) {
        const curWaveGross = coinCash + dipCash + player.bonusCash;
        const total = endlessBankedCash + Math.round(curWaveGross * 0.5 * cashMult);
        const coins = endlessTotalCoins + player.coinsCollected;
        const dips = endlessTotalDips + player.dipsCollected;
        const panics = endlessTotalPanics + player.panics;
        const nearMisses = endlessTotalNear + player.nearMisses;
        const bonusCash = endlessTotalBonus + player.bonusCash;
        const patienceBonus = endlessTotalPatience;
        callbacks.onEnd({
          won: false, isEndless: true, levelId: 0,
          waveReached: endlessWave, wavesCleared: endlessWavesCleared,
          total, coins, dips, dipsTotal: dips,
          panics, nearMisses, bonusCash, patienceBonus,
          stars: 0, noPanic: endlessTotalPanics === 0 && player.panics === 0,
          allDips: false, elapsed: player.elapsed, mult: cashMult
        });
        return;
      }
      const patienceBonus = won ? Math.round(Math.min(240, player.calmTime * 12 + (100 - player.rush))) : 0;
      const gross = won
        ? curLevel.reward + coinCash + dipCash + player.bonusCash + patienceBonus
        : Math.round((coinCash + dipCash + player.bonusCash) * 0.5);
      const total = Math.round(gross * cashMult);
      const noPanic = player.panics === 0;
      const allDips = player.dipsTotal > 0 && player.dipsCollected >= player.dipsTotal;
      const stars = won ? 1 + (noPanic ? 1 : 0) + (allDips ? 1 : 0) : 0;
      callbacks.onEnd({
        won, levelId: curLevel.id, total, base: won ? curLevel.reward : 0,
        coinCash, dipCash, bonusCash: player.bonusCash, patienceBonus,
        mult: cashMult, coins: player.coinsCollected, dips: player.dipsCollected,
        dipsTotal: player.dipsTotal, panics: player.panics, nearMisses: player.nearMisses,
        stars, noPanic, allDips, elapsed: player.elapsed
      });
    }

    function update(dt, input) {
      if (fx.ended) return;
      fx.time += dt;
      if (fx.hitstop > 0) { fx.hitstop -= dt; return; }
      player.elapsed += dt;
      player.invuln = Math.max(0, player.invuln - dt);
      player.dashCd = Math.max(0, player.dashCd - dt);
      player.panicTimer = Math.max(0, player.panicTimer - dt);
      if (player.comboTimer > 0) { player.comboTimer -= dt; if (player.comboTimer <= 0) player.combo = 0; }
      fx.shake = Math.max(0, fx.shake - dt * 28);
      fx.flashAlpha = Math.max(0, fx.flashAlpha - dt * 1.4);
      waveBannerTimer = Math.max(0, waveBannerTimer - dt);

      player.inChill = false;
      for (const cz of curLevel.chillZones || []) {
        if (Math.abs(player.x - cz.x) <= cz.w / 2 && Math.abs(player.y - cz.y) <= cz.h / 2) player.inChill = true;
      }

      const rawMag = Math.hypot(input.x, input.y);
      player.holding = !!input.hold && player.panicTimer <= 0;

      if (player.dashTimer > 0) {
        player.dashTimer -= dt;
        player.vx = player.dashDx * (baseSpeed * 2.55);
        player.vy = player.dashDy * (baseSpeed * 2.55);
      } else if (player.panicTimer > 0) {
        player.vx = Math.sin(fx.time * 28) * 35; player.vy = 20;
      } else if (player.holding) {
        player.vx = input.x * baseSpeed * 0.22; player.vy = input.y * baseSpeed * 0.22;
      } else {
        player.vx = input.x * baseSpeed; player.vy = input.y * baseSpeed;
        player.isRushing = Math.min(1, rawMag) > 0.78;
      }

      player.x = clamp(player.x + player.vx * dt, 14 + player.r, WORLD_W - 14 - player.r);
      player.y = clamp(player.y + player.vy * dt, 18 + player.r, curLevel.height - 14 - player.r);
      for (const ob of curLevel.obstacles || []) {
        const res = circleRectResolve(player.x, player.y, player.r, ob);
        if (res) { player.x = res.x; player.y = res.y; }
      }

      player.speedNow = Math.hypot(player.vx, player.vy);
      if (player.speedNow > 16) {
        player.movedOnce = true;
        fx.dustTimer -= dt;
        if (fx.dustTimer <= 0) {
          fx.dustTimer = player.dashTimer > 0 ? 0.035 : player.isRushing ? 0.08 : 0.16;
          fx.particles.push({
            x: player.x + (Math.random() - 0.5) * 8, y: player.y + 14,
            vx: -player.vx * 0.15 + (Math.random() - 0.5) * 18, vy: -player.vy * 0.1 + 8,
            r: player.dashTimer > 0 ? 4.2 : 2.8, color: player.dashTimer > 0 ? '#fde047' : '#e7e5e4',
            life: 0.34, maxLife: 0.34
          });
        }
      }

      if (player.holding || player.inChill) {
        const drain = (player.holding ? 40 : 20) + (player.inChill ? 24 + chillCoolBonus : 0);
        player.rush = clamp(player.rush - drain * dt, 0, 100);
        player.flexCharge = clamp(player.flexCharge + (player.inChill ? 34 : 26) * flexRateMult * dt, 0, 100);
        player.calmTime += dt;
        if (player.inChill && Math.random() < dt * 0.25) AUDIO.speak(pick(DATA.VOICE_QUIPS.chill), { minGap: 6000 });
      } else if (player.isRushing) {
        player.rush = clamp(player.rush + 23 * rushResist * dt, 0, 100);
        player.flexCharge = clamp(player.flexCharge + 4 * flexRateMult * dt, 0, 100);
      } else if (player.speedNow > 12) {
        player.rush = clamp(player.rush - 8 * dt, 0, 100);
        player.flexCharge = clamp(player.flexCharge + 14 * flexRateMult * dt, 0, 100);
        player.calmTime += dt * 0.7;
      } else {
        player.rush = clamp(player.rush - 26 * dt, 0, 100);
        player.flexCharge = clamp(player.flexCharge + 22 * flexRateMult * dt, 0, 100);
        player.calmTime += dt;
      }

      if (player.movedOnce && player.rush < 28) {
        player.calmStreakTimer += dt;
        if (player.calmStreakTimer >= 4.0) {
          player.calmStreakTimer = 0; player.bonusCash += calmBonusBase;
          addPopup(player.x, player.y - 28, `CALM +$${Math.round(calmBonusBase * cashMult)}`, '#38bdf8', 12);
          AUDIO.sfxCalmBonus();
        }
      } else if (player.rush > 45) player.calmStreakTimer = 0;

      AUDIO.setTension(player.rush / 100);
      if (player.rush > 72) {
        fx.tickTimer -= dt;
        if (fx.tickTimer <= 0) { AUDIO.sfxRushTick(); fx.tickTimer = 0.28; }
        if (!player.rushWarned) {
          player.rushWarned = true; addPopup(player.x, player.y - 30, "DON'T RUSH!", '#ef4444', 14);
          AUDIO.speak(pick(DATA.VOICE_QUIPS.rushWarn), { minGap: 2600 });
        }
      } else if (player.rush < 45) player.rushWarned = false;

      if (player.rush >= 100 && player.panicTimer <= 0) {
        player.panicTimer = 0.72; player.panics++; player.rush = 52; fx.shake = 11;
        addPopup(player.x, player.y - 34, 'PANIC BUY!!', '#dc2626', 17);
        burst(player.x, player.y, '#ef4444', 18, 150);
        AUDIO.sfxPanic(); AUDIO.vibrate([70, 30, 70]);
        AUDIO.speak(pick(DATA.VOICE_QUIPS.panic), { minGap: 2200 });
      }

      for (const c of pickups) {
        if (c.collected) continue;
        if (dist(player.x, player.y, c.x, c.y) <= player.r + 16) {
          c.collected = true;
          if (c.kind === 'heal') {
            const healed = player.hp < player.maxHp;
            player.hp = Math.min(player.maxHp, player.hp + 1);
            player.rush = Math.max(0, player.rush - 20);
            addPopup(c.x, c.y - 18, healed ? '+1 HP RAMEN!' : 'FULL HP! +CALM', '#f43f5e', 13);
            burst(c.x, c.y, '#f43f5e', 12, 110);
            AUDIO.sfxHeal(); AUDIO.vibrate(22);
            continue;
          }
          player.combo++; player.comboTimer = 2.6;
          const isCoinSpree = player.combo === 4;
          if (isCoinSpree) {
            AUDIO.speak('Cash combo! Smooth hands printing money!', { minGap: 4500, voiceKey: 'coin_spree', tag: 'COMBO x4' });
          }
          if (c.kind === 'dip') {
            player.dipsCollected++; player.flexCharge = clamp(player.flexCharge + 28, 0, 100);
            player.rush = Math.max(0, player.rush - 15);
            addPopup(c.x, c.y - 16, `BUY DIP! +$${Math.round(c.val * cashMult)}`, '#10b981', 14);
            burst(c.x, c.y, '#10b981', 14, 120);
            AUDIO.sfxDip(); AUDIO.vibrate(30);
            if (!isCoinSpree) AUDIO.speak(pick(DATA.VOICE_QUIPS.dip), { minGap: 2600 });
          } else {
            player.coinsCollected++;
            addPopup(c.x, c.y - 14, `+$${Math.round(c.val * cashMult)}`, '#facc15', 13);
            burst(c.x, c.y, '#facc15', 8, 90);
            AUDIO.sfxCoin(player.combo); AUDIO.vibrate(14);
          }
        }
      }

      const dragonAlive = enemies.some((e) => e.type === 'dragon' && !e.dead);
      for (const e of enemies) {
        if (e.dead) continue;
        e.nearMissCd = Math.max(0, (e.nearMissCd || 0) - dt);
        if (e.stun > 0) { e.stun -= dt; continue; }
        e.timer += dt;
        const dPlayer = dist(player.x, player.y, e.x, e.y);

        if (!['saturation', 'meteor', 'spinner'].includes(e.type) && e.nearMissCd <= 0 && player.invuln <= 0 && player.rush < 50 && player.speedNow > 14) {
          const hitR = player.r + (e.r || 22);
          if (dPlayer > hitR + 4 && dPlayer < hitR + 30) {
            e.nearMissCd = 4.0; player.nearMisses++; player.bonusCash += nearMissBase;
            player.flexCharge = clamp(player.flexCharge + 14, 0, 100);
            addPopup(player.x, player.y - 30, `SMOOTH! +$${Math.round(nearMissBase * cashMult)}`, '#a7f3d0', 12);
            burst(player.x, player.y, '#6ee7b7', 6, 75); AUDIO.sfxNearMiss();
            if (player.nearMisses % 3 === 0) {
              AUDIO.speak("Too smooth! They couldn't even touch the fit!", { minGap: 5000, voiceKey: 'near_miss_hype', tag: 'SMOOTH!' });
            }
          }
        }

        if (e.type === 'slime' || e.type === 'gremlin') {
          const pts = e.patrol || [[e.homeX, e.homeY]];
          const target = pts[e.patrolIdx % pts.length];
          const dx = target[0] - e.x, dy = target[1] - e.y, d = Math.hypot(dx, dy);
          const rb = e.type === 'gremlin' && player.rush > 55 ? 1.25 : 1;
          if (d < 6) e.patrolIdx = (e.patrolIdx + 1) % pts.length;
          else { e.x += (dx / d) * e.speed * rb * dt; e.y += (dy / d) * e.speed * rb * dt; }
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, `${e.name.toUpperCase()}!`);
        } else if (e.type === 'saturation') {
          const wave = (Math.sin((e.timer / e.cycle) * Math.PI * 2) + 1) / 2;
          e.phaseDanger = wave; e.currentR = e.minR + (e.maxR - e.minR) * wave;
          if (wave > 0.62 && dPlayer < e.currentR - 6 && !player.holding) hurtPlayer(1, 'OVERSATURATED!');
        } else if (e.type === 'inflation') {
          e.timer += dt * (player.isRushing ? 0.55 : 0);
          const p = (Math.sin((e.timer / e.cycle) * Math.PI * 2) + 1) / 2;
          e.puff = p;
          if (dPlayer < e.r * (0.95 + p * 1.15) + player.r - 6) hurtPlayer(1, 'INFLATION!');
        } else if (e.type === 'imp') {
          e.alert = (player.rush > 36 || dPlayer < 95) && !player.holding && dPlayer < 190;
          const tx = e.alert ? player.x : e.homeX, ty = e.alert ? player.y : e.homeY;
          const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
          if (d > 4) { const sp = e.alert ? e.speed * 1.38 : e.speed * 0.5; e.x += (dx / d) * sp * dt; e.y += (dy / d) * sp * dt; }
          if (dPlayer < player.r + e.r - 3) hurtPlayer(1, 'IMPULSE BUY!');
        } else if (e.type === 'landlord') {
          const c = (e.timer % e.cycle) / e.cycle; e.charge = c;
          if (c > 0.9 && e.waveR === 0) { e.waveR = 24; fx.shake = Math.max(fx.shake, 4); }
          if (e.waveR > 0) {
            e.waveR += 155 * dt;
            if (Math.abs(dPlayer - e.waveR) < 12 && !player.holding) hurtPlayer(1, 'RENT DUE!');
            if (e.waveR > 152) e.waveR = 0;
          }
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'EVICTED!');
        } else if (e.type === 'banshee') {
          const pts = e.patrol || [[e.homeX, e.homeY]], target = pts[e.patrolIdx % pts.length];
          const dx = target[0] - e.x, dy = target[1] - e.y, d = Math.hypot(dx, dy);
          if (d < 6) e.patrolIdx = (e.patrolIdx + 1) % pts.length;
          else { e.x += (dx / d) * e.speed * dt; e.y += (dy / d) * e.speed * dt; e.facingDir = dx >= 0 ? 1 : -1; }
          const inX = (player.x - e.x) * e.facingDir, inY = Math.abs(player.y - e.y);
          e.alert = !player.holding && inX > 0 && inX < (e.coneLen || 125) && inY < inX * 0.399;
          if (e.alert) hurtPlayer(1, 'BURNOUT!');
          else if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'STRESSED!');
        } else if (e.type === 'fomo') {
          e.alert = !player.holding && (player.rush > 42 || dPlayer < 105);
          const tx = e.alert ? player.x : e.homeX, ty = e.alert ? player.y : e.homeY;
          const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
          if (d > 4) { const sp = e.alert ? e.speed * (1 + (player.rush / 100) * 0.45) : e.speed * 0.4; e.x += (dx / d) * sp * dt; e.y += (dy / d) * sp * dt; }
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'FOMO!');
        } else if (e.type === 'rugpull') {
          e.trapHot = ((e.timer % e.cycle) / e.cycle) > 0.6;
          if (e.trapHot && dPlayer < 42) hurtPlayer(1, 'RUG PULLED!');
          else if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'SCAMMED!');
        } else if (e.type === 'bull') {
          const ph = (e.timer % e.cycle) / e.cycle;
          const startX = e.side === 'left' ? 52 : WORLD_W - 52, dir = e.side === 'left' ? 1 : -1;
          e.telegraph = ph > 0.38 && ph < 0.62; e.charging = ph >= 0.62 && ph < 0.9;
          e.x = e.charging ? startX + dir * ((ph - 0.62) / 0.28) * (WORLD_W - 104) : startX;
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'GORED!');
        } else if (e.type === 'auditor') {
          const ph = (e.timer % e.cycle) / e.cycle;
          e.telegraph = ph > 0.4 && ph < 0.65; e.laserOn = ph >= 0.65 && ph < 0.88;
          if (e.laserOn && Math.abs(player.y - e.y) < 16 && !player.holding) hurtPlayer(1, 'TAX AUDITED!');
        } else if (e.type === 'shark') {
          const ang = e.timer * e.speed + (e.phase || 0);
          e.x = e.cx + Math.cos(ang) * e.rx; e.y = e.cy + Math.sin(ang) * e.ry;
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'DILUTED!');
        } else if (e.type === 'creep' || e.type === 'siren') {
          const pr = e.pullRadius || 120;
          if (dPlayer < pr && !player.holding) {
            const dx = e.x - player.x, dy = e.y - player.y, d = Math.max(1, Math.hypot(dx, dy));
            const pull = e.type === 'siren' ? 46 : 34;
            player.x += (dx / d) * pull * dt; player.y += (dy / d) * pull * dt;
            player.rush = clamp(player.rush + (e.type === 'siren' ? 16 : 12) * dt, 0, 100);
          }
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, e.type === 'siren' ? 'BAITED!' : 'LIFESTYLE CREEP!');
        // ==== 6 BRAND-NEW ENEMY AIs ====
        } else if (e.type === 'drone') {
          const spd = (e.speed || 1.8) * (player.isRushing ? 1.35 : 1);
          const ang = e.timer * spd + (e.phase || 0);
          e.x = (e.cx || e.homeX) + Math.cos(ang) * (e.rx || 100);
          e.y = (e.cy || e.homeY) + Math.sin(ang) * (e.ry || 24);
          if (dPlayer < player.r + e.r + 3) hurtPlayer(1, 'DRONE SCAN!');
        } else if (e.type === 'troll') {
          e.tollHot = ((e.timer % e.cycle) / e.cycle) > 0.52;
          if (e.tollHot && !player.holding && Math.abs(player.x - e.x) < 54 && Math.abs(player.y - e.y) < 28) {
            hurtPlayer(1, 'TOLL FEE!');
          } else if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'PATENTED!');
        } else if (e.type === 'spinner') {
          const len = e.armLen || 80;
          e.spinAngle = (e.spinAngle || 0) + (e.speed || 1.4) * dt;
          for (let k = 0; k < 2; k++) {
            const a = e.spinAngle + k * Math.PI * 0.5;
            const dArm = pointToSegDist(player.x, player.y, e.x - Math.cos(a) * len, e.y - Math.sin(a) * len, e.x + Math.cos(a) * len, e.y + Math.sin(a) * len);
            if (dArm < player.r + 5) hurtPlayer(1, 'ROULETTE!');
          }
        } else if (e.type === 'meteor') {
          const ph = (e.timer % e.cycle) / e.cycle;
          e.meteorProg = Math.min(1, ph / 0.72);
          e.impacting = ph >= 0.72 && ph < 0.88;
          if (e.impacting && dPlayer < (e.r || 38) - 4 && !player.holding) hurtPlayer(1, 'FLASH CRASH!');
        } else if (e.type === 'warden') {
          const ph = (e.timer % e.cycle) / e.cycle;
          e.warping = (ph > 0.42 && ph < 0.5) || ph > 0.92;
          const atB = ph >= 0.5;
          e.x = atB ? e.bx : e.ax; e.y = atB ? e.by : e.ay;
          if (!e.warping && dPlayer < player.r + e.r - 2) hurtPlayer(1, 'AUDITED!');
        } else if (e.type === 'dragon') {
          e.x = WORLD_W / 2 + Math.sin(e.timer * (e.style === 'cosmic' ? 1.15 : 0.9)) * 108;
          const ph = (e.timer % e.cycle) / e.cycle;
          if (ph > 0.84 && e.waveR === 0) {
            e.waveR = 42;
            e.waveX = e.x;
            e.waveY = e.y + 10;
            const waveCol = e.style === 'cosmic' ? '#a855f7' : e.style === 'obsidian' ? '#38bdf8' : '#ef4444';
            fx.rings.push({ x: e.waveX, y: e.waveY, r: 42, maxR: 235, color: waveCol, life: 0.72, maxLife: 0.72 });
            burst(e.waveX, e.y + 20, waveCol, 14, 150);
          }
          if (e.waveR > 0) {
            e.waveR += 326 * dt;
            if (Math.abs(dist(player.x, player.y, e.waveX, e.waveY) - e.waveR) < 14 && !player.holding) hurtPlayer(1, 'CRASH WAVE!');
            if (e.waveR > 235) e.waveR = 0;
          }
          if (dPlayer < player.r + e.r - 6) hurtPlayer(1, 'RECESSION!');
        }
      }

      if (fx.ended) return;

      if (dist(player.x, player.y, WORLD_W / 2, 74) < 48) {
        if (dragonAlive) addPopup(WORLD_W / 2, 128, 'FLEX THE BOSS!', '#ef4444', 14);
        else if (isEndless) {
          const waveCoins = player.coinsCollected;
          const waveDips = player.dipsCollected;
          const waveBonus = player.bonusCash;
          const wavePatience = Math.round(Math.min(240, player.calmTime * 12 + (100 - player.rush)));
          const waveCash = Math.round((curLevel.reward + waveCoins * coinVal + waveDips * dipVal + waveBonus + wavePatience) * cashMult);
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
          burst(WORLD_W / 2, 74, '#facc15', 34, 210);
          if (clearedWave === 10) {
            AUDIO.speak('Wave ten?! Market monsters are filing complaints about you!', { force: true, tag: 'WAVE 10', voiceKey: 'end_wave_10' });
          } else if (clearedWave === 5) {
            AUDIO.speak('Wave five boss down! Heal up, legend — it only gets spicier!', { force: true, tag: 'WAVE 5 BOSS', voiceKey: 'end_wave_5' });
          } else if (isBossCleared) {
            AUDIO.speak('Endless boss crushed! Plus one heart and fat bonus cash!', { force: true, tag: 'BOSS DOWN', voiceKey: 'end_boss_down' });
          } else if (clearedWave === 3) {
            AUDIO.speak('Wave three cleared! Warm-up is over, keep breathing!', { force: true, tag: 'WAVE 3', voiceKey: 'end_wave_3' });
          }

          if (callbacks.onWaveClear) {
            callbacks.onWaveClear({
              waveCleared: clearedWave, nextWave: clearedWave + 1,
              waveCash, totalCash: endlessBankedCash, isBossCleared, healed
            });
          }
          rebuildForWave(DATA.generateEndlessWave(clearedWave + 1), healed);
          return;
        } else {
          burst(WORLD_W / 2, 74, '#facc15', 34, 210); finish(true);
        }
      }

      for (let i = fx.particles.length - 1; i >= 0; i--) {
        const pt = fx.particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 180 * dt; pt.life -= dt;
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

    function render(ctx, viewW, viewH) {
      const topSafe = 98, botSafe = 164;
      const scale = Math.min(viewW / WORLD_W, 1.38);
      const visibleWorldH = viewH / scale;
      const minCam = -topSafe / scale;
      const maxCam = Math.max(minCam, curLevel.height - (viewH - botSafe) / scale);
      const targetCam = clamp(player.y - visibleWorldH * 0.56, minCam, maxCam);
      if (fx.snapCam || fx.time < 0.05) { fx.camY = targetCam; fx.snapCam = false; }
      else fx.camY += (targetCam - fx.camY) * 0.14;

      ctx.fillStyle = curLevel.theme.trim; ctx.fillRect(0, 0, viewW, viewH);
      const sx = fx.shake > 0 ? (Math.random() - 0.5) * fx.shake * 1.4 : 0;
      const sy = fx.shake > 0 ? (Math.random() - 0.5) * fx.shake * 1.4 : 0;
      const offX = (viewW - WORLD_W * scale) / 2 + sx;

      ctx.save(); ctx.translate(offX, -fx.camY * scale + sy); ctx.scale(scale, scale);
      const dragonAlive = enemies.some((e) => e.type === 'dragon' && !e.dead);
      ART.drawArena(ctx, curLevel, fx.time, WORLD_W, !dragonAlive);
      for (const e of enemies) ART.drawEnemyTelegraphs(ctx, e, WORLD_W);
      for (const rg of fx.rings) {
        ctx.save(); ctx.globalAlpha = Math.max(0, rg.life / rg.maxLife);
        ctx.strokeStyle = rg.color; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      for (const e of enemies) if (e.type === 'saturation') ART.drawEnemy(ctx, e, fx.time);
      for (const c of pickups) ART.drawPickup(ctx, c, fx.time);
      ART.drawPlayer(ctx, player, tier, fx.time, { showRing: true, dripTier: up.drip || 0, avatarId });
      for (const e of enemies) if (e.type !== 'saturation') ART.drawEnemy(ctx, e, fx.time);

      for (const pt of fx.particles) {
        ctx.save(); ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color; ctx.strokeStyle = ART.INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      for (const pp of fx.popups) {
        ctx.save(); ctx.globalAlpha = Math.min(1, pp.life * 2);
        ctx.font = `900 ${pp.size}px system-ui, sans-serif`; ctx.textAlign = 'center';
        ctx.lineWidth = 4; ctx.strokeStyle = ART.INK; ctx.strokeText(pp.text, pp.x, pp.y);
        ctx.fillStyle = pp.color; ctx.fillText(pp.text, pp.x, pp.y); ctx.restore();
      }
      ctx.restore();

      // Right-edge altitude bar
      const barH = Math.min(200, viewH * 0.28), barX = viewW - 14, barY = (viewH - barH) / 2 - 24;
      ctx.save();
      ctx.fillStyle = 'rgba(28,25,23,0.45)'; ART.roundRect(ctx, barX - 4, barY, 8, barH, 4); ctx.fill();
      const prog = clamp(1 - (player.y - 74) / (curLevel.height - 146), 0, 1);
      ctx.fillStyle = '#facc15'; ART.roundRect(ctx, barX - 3, barY + barH * (1 - prog), 6, barH * prog, 3); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = ART.INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(barX, barY + barH * (1 - prog), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();

      if (!isEndless && curLevel.id === 1 && !player.movedOnce) {
        ctx.save(); ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const tip = 'Drag slow • Near-miss & HOLD for FLEX!';
        const pw = Math.min(viewW - 24, ctx.measureText(tip).width + 26), tx = viewW / 2, ty = viewH - 228;
        ART.roundRect(ctx, tx - pw / 2, ty - 16, pw, 32, 12);
        ctx.fillStyle = 'rgba(28,25,23,0.9)'; ctx.fill(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.fillText(tip, tx, ty + 0.5, pw - 16); ctx.restore();
      }

      const boss = enemies.find((e) => e.type === 'dragon' && !e.dead);
      if (boss) {
        const bw = Math.min(268, viewW - 56), bx = (viewW - bw) / 2, by = 98;
        ctx.save();
        ART.roundRect(ctx, bx, by, bw, 22, 8); ctx.fillStyle = 'rgba(28,25,23,0.88)'; ctx.fill();
        ctx.strokeStyle = ART.INK; ctx.lineWidth = 2.5; ctx.stroke();
        ART.roundRect(ctx, bx + 3, by + 3, (bw - 6) * Math.max(0, boss.hp / boss.maxHp), 16, 6);
        ctx.fillStyle = boss.style === 'cosmic' ? '#a855f7' : boss.style === 'obsidian' ? '#0284c7' : '#ef4444'; ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '900 10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`${curLevel.bossLabel || 'BOSS'} • ${boss.hp}/${boss.maxHp} FLEX`, viewW / 2, by + 11.5);
        ctx.restore();
      }

      if (waveBannerTimer > 0 && waveBannerText) {
        const alpha = Math.min(1, waveBannerTimer * 2.2);
        const by = boss ? 148 : 122;
        const isBossWave = !!curLevel.isBoss;
        const accent = isBossWave ? '#f43f5e' : '#facc15';
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '900 14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const bw = Math.min(viewW - 36, Math.max(180, ctx.measureText(waveBannerText).width + 38));
        const bh = 34;
        const bx = (viewW - bw) / 2;
        ART.roundRect(ctx, bx + 2, by - bh / 2 + 3, bw, bh, 12);
        ctx.fillStyle = ART.INK; ctx.fill();
        ART.roundRect(ctx, bx, by - bh / 2, bw, bh, 12);
        ctx.fillStyle = isBossWave ? 'rgba(127,29,29,0.95)' : 'rgba(28,25,23,0.92)';
        ctx.fill();
        ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = isBossWave ? '#fef08a' : '#fff';
        ctx.fillText(waveBannerText, viewW / 2, by + 0.5, bw - 18);
        ctx.restore();
      }

      if (player.rush > 68) {
        const intensity = ((player.rush - 68) / 32) * (0.28 + Math.sin(fx.time * 12) * 0.08);
        ctx.save(); ctx.strokeStyle = `rgba(220,38,38,${intensity})`; ctx.lineWidth = 26; ctx.strokeRect(0, 0, viewW, viewH); ctx.restore();
      }
      if (fx.flashAlpha > 0) {
        ctx.save(); ctx.fillStyle = `rgba(250,204,21,${fx.flashAlpha})`; ctx.fillRect(0, 0, viewW, viewH); ctx.restore();
      }
    }

    return {
      update, render, triggerDash, triggerFlex,
      getHud: () => {
        const curWaveCash = Math.round((player.coinsCollected * coinVal + player.dipsCollected * dipVal + player.bonusCash) * cashMult);
        return {
          hp: player.hp, maxHp: player.maxHp, rush: Math.round(player.rush), flex: Math.round(player.flexCharge),
          dashReady: player.dashCd <= 0,
          coins: isEndless ? (endlessTotalCoins + endlessTotalDips + player.coinsCollected + player.dipsCollected) : (player.coinsCollected + player.dipsCollected),
          runCash: isEndless ? (endlessBankedCash + curWaveCash) : curWaveCash,
          holding: player.holding, inChill: player.inChill,
          levelId: curLevel.id, levelName: curLevel.name,
          wave: endlessWave, isEndless
        };
      }
    };
  }

  return { createSession };
})();
