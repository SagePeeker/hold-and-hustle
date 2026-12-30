/* Hold & Hustle v5.0 — Editorial Movement Feel, Zen Focus Shield, Perfect-HOLD Parry & Multi-Pattern Enemy AI */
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
    const invulnDur = 1.05 + (up.crew || 0) * 0.22;
    const stunDur = 2.0 + (up.mind || 0) * 0.35 + avStun;
    const zenDrainRate = Math.max(10, 18 - (up.mind || 0) * 1.1);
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
    let currentTwist = '';
    let waveBannerTimer = isEndless ? 2.5 : 0;
    let waveBannerText = isEndless
      ? (curLevel.isBoss ? `BOSS • WAVE ${endlessWave}` : `ENDLESS • WAVE ${endlessWave}`)
      : '';

    function computeEndlessTwist(wave, isBoss) {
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

    AUDIO.setMood(curLevel.bgmMood || 'lofi');
    if (!isEndless) {
      AUDIO.speak(curLevel.subtitle, { force: true, tag: `LVL ${curLevel.id}`, duration: 2400 });
    } else if (curLevel.isBoss) {
      AUDIO.speak('Boss floor incoming! Charge that Golden Flex!', { force: true, tag: `WAVE ${curLevel.wave} BOSS`, voiceKey: 'end_boss' });
    }

    function addPopup(x, y, text, color = '#e8b949', size = 14) {
      fx.popups.push({ x, y, text, color, size, vy: -42, life: 1.05, maxLife: 1.05 });
    }
    function burst(x, y, color, count = 12, speed = 110) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.4 + Math.random() * 0.7);
        fx.particles.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20,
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

      fx.rings = [];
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
      if (curLevel.isBoss) {
        AUDIO.speak('Boss floor incoming! Charge that Golden Flex!', { force: true, tag: `WAVE ${curLevel.wave} BOSS`, voiceKey: 'end_boss' });
      }
    }

    function tryCalmParry(e, label, dt = 0.016) {
      if (!player.holding) return false;
      if (player.perfectHold && (!e || e.parryBlockCd <= 0)) {
        if (e) e.parryBlockCd = 0.65;
        player.parries++;
        player.zen = clamp(player.zen + 18, 0, 100);
        player.flexCharge = clamp(player.flexCharge + 22, 0, 100);
        const parryCash = Math.round(calmBonusBase * 1.15);
        player.bonusCash += parryCash;
        player.sx = 1.24; player.sy = 0.8;
        fx.hitstop = 0.045;
        fx.shake = Math.max(fx.shake, 5);
        fx.flashAlpha = 0.14; fx.flashColor = '#e8b949';
        fx.rings.push({ x: player.x, y: player.y, r: 10, maxR: 54, color: '#e8b949', life: 0.34, maxLife: 0.34 });
        burst(player.x, player.y, '#e8b949', 10, 130);
        addPopup(player.x, player.y - 34, `PARRY! +$${Math.round(parryCash * cashMult)}`, '#f6e2a1', 14);
        AUDIO.sfxNearMiss();
        AUDIO.vibrate([18, 12, 22]);
        return true;
      }
      // Normal non-parry HOLD block drains extra Zen focus smoothly (framerate-independent)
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

    function hurtPlayer(dmg, label, srcX, srcY) {
      if (player.invuln > 0 || fx.ended) return;
      player.hp = Math.max(0, player.hp - dmg);
      player.invuln = invulnDur;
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
      fx.shake = 10; fx.hitstop = 0.065;
      fx.flashAlpha = 0.22; fx.flashColor = '#b53324';
      addPopup(player.x, player.y - 26, label || 'OUCH!', '#f5b3a8', 15);
      burst(player.x, player.y, '#b53324', 14, 130);
      AUDIO.sfxHit(); AUDIO.vibrate([45, 30, 55]);
      AUDIO.speak(pick(DATA.VOICE_QUIPS.hit), { minGap: 2400 });
      if (player.hp <= 0) finish(false);
    }

    function triggerDash(inputX, inputY) {
      if (fx.ended || player.dashCd > 0 || player.panicTimer > 0) return;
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
    }

    function triggerFlex() {
      if (fx.ended || player.flexCharge < 100) return false;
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
          if (e.type === 'dragon') {
            e.hp = Math.max(0, e.hp - 1);
            e.stun = stunDur * 0.85;
            e.wave2Delay = 0;
            AUDIO.sfxBossHit();
            addPopup(e.x, e.y - 44, e.hp > 0 ? `BONK! ${e.hp} LEFT` : 'DEFEATED!!', '#f6e2a1', 18);
            burst(e.x, e.y, '#d99b26', 30, 210);
            // Trigger Phase 2 Enraged state!
            if (e.hp > 0 && e.hp <= Math.ceil(e.maxHp * 0.55) && !e.enraged) {
              e.enraged = true;
              if (!e.enragedAnnounced) {
                e.enragedAnnounced = true;
                addPopup(e.x, e.y - 68, 'ENRAGED! DOUBLE WAVE!', '#f4a99d', 15);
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

      const rawMag = Math.hypot(input.x, input.y);
      const wantHold = !!input.hold && player.panicTimer <= 0 && !player.zenBroken;
      if (wantHold && !player.prevHolding) {
        // Fresh HOLD press: trigger grounded crouch & Perfect-HOLD parry window!
        player.sx = 1.16; player.sy = 0.84;
        if (player.parryCd <= 0) {
          player.perfectHoldTimer = 0.48;
          player.parryCd = 0.9;
        }
      }
      player.prevHolding = wantHold;
      player.holding = wantHold;
      if (player.perfectHoldTimer > 0 && player.holding) {
        player.perfectHoldTimer -= dt;
        player.perfectHold = true;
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
        if (player.ghostSpawnTimer <= 0) {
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
      player.y = clamp(player.y + player.vy * dt, 20 + player.r, curLevel.height - 15 - player.r);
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
        if (fx.dustTimer <= 0) {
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
        player.flexCharge = clamp(player.flexCharge + (player.inChill ? 26 : 12) * flexRateMult * dt, 0, 100);
        player.calmTime += dt;
        if (player.inChill && Math.random() < dt * 0.22) AUDIO.speak(pick(DATA.VOICE_QUIPS.chill), { minGap: 6000 });
      } else if (player.isRushing) {
        player.rush = clamp(player.rush + 24 * rushResist * dt, 0, 100);
        player.flexCharge = clamp(player.flexCharge + 3 * flexRateMult * dt, 0, 100);
      } else if (player.speedNow > 12) {
        player.rush = clamp(player.rush - 8 * dt, 0, 100);
        player.flexCharge = clamp(player.flexCharge + 11 * flexRateMult * dt, 0, 100);
        player.calmTime += dt * 0.7;
      } else {
        player.rush = clamp(player.rush - 24 * dt, 0, 100);
        player.flexCharge = clamp(player.flexCharge + 6 * flexRateMult * dt, 0, 100);
        player.calmTime += dt;
      }

      if (player.movedOnce && player.rush < 28) {
        player.calmStreakTimer += dt;
        if (player.calmStreakTimer >= 4.0) {
          player.calmStreakTimer = 0; player.bonusCash += calmBonusBase;
          addPopup(player.x, player.y - 44, `CALM +$${Math.round(calmBonusBase * cashMult)}`, '#9ec1d6', 12);
          AUDIO.sfxCalmBonus();
        }
      } else if (player.rush > 45) player.calmStreakTimer = 0;

      AUDIO.setTension(player.rush / 100);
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
        if (c.collected) continue;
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
            player.dipsCollected++; player.flexCharge = clamp(player.flexCharge + 28, 0, 100);
            player.rush = Math.max(0, player.rush - 15);
            player.sx = 0.88; player.sy = 1.14;
            addPopup(c.x, c.y - 34, `BUY DIP! +$${Math.round(c.val * cashMult)}`, '#b3d4b8', 14);
            burst(c.x, c.y, '#4b7a5a', 14, 120);
            AUDIO.sfxDip(); AUDIO.vibrate(30);
            if (!isCoinSpree) AUDIO.speak(pick(DATA.VOICE_QUIPS.dip), { minGap: 2600 });
          } else {
            player.coinsCollected++;
            addPopup(c.x, c.y - 30, `+$${Math.round(c.val * cashMult)}`, '#f6e2a1', 13);
            burst(c.x, c.y, '#e8b949', 8, 90);
            AUDIO.sfxCoin(player.combo); AUDIO.vibrate(14);
          }
        }
      }

      // Dynamic difficulty scaling flags (gentle on L1–L2, spicy from L3+ & Endless W2+!)
      const diff = tierDifficulty();
      const smartAi = isEndless ? endlessWave >= 2 : curLevel.id >= 3;
      const midAi = isEndless ? endlessWave >= 3 : curLevel.id >= 6;
      const lateAi = isEndless ? endlessWave >= 4 : curLevel.id >= 11;
      const speedMod = (isEndless && currentTwist === 'FAST CYCLES') ? 1.14 : 1;
      const doubleWaveMode = (isEndless && currentTwist === 'DOUBLE WAVE') || lateAi;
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
        e.timer += dt * speedMod;
        const dPlayer = dist(player.x, player.y, e.x, e.y);

        // Reward skillful near-misses with boosted Flex (+18%)!
        if (!['saturation', 'meteor', 'spinner'].includes(e.type) && e.nearMissCd <= 0 && player.invuln <= 0 && player.rush < 52 && player.speedNow > 14) {
          const hitR = player.r + (e.r || 22);
          if (dPlayer > hitR + 4 && dPlayer < hitR + 30) {
            e.nearMissCd = 3.8; player.nearMisses++; player.bonusCash += nearMissBase;
            player.flexCharge = clamp(player.flexCharge + 18, 0, 100);
            addPopup(player.x, player.y - 30, `SMOOTH! +$${Math.round(nearMissBase * cashMult)}`, '#b3d4b8', 12);
            burst(player.x, player.y, '#7c9a72', 6, 75); AUDIO.sfxNearMiss();
            if (player.nearMisses % 3 === 0) {
              AUDIO.speak("Too smooth! They couldn't even touch the fit!", { minGap: 5000, voiceKey: 'near_miss_hype', tag: 'SMOOTH!' });
            }
          }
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
            const step = e.speed * speedMod * hopMult * rushBoost * dt;
            e.x += (dx / d) * step;
            e.y = clamp(e.y + (dy / d) * step + steerY * dt, 108, curLevel.height - 96);
          }
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, `${e.name.toUpperCase()}!`, e.x, e.y);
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
            if (!tryCalmParry(e, 'SATURATION', dt)) hurtPlayer(1, 'OVERSATURATED!', e.x, e.y);
          }
        } else if (e.type === 'inflation') {
          const rushingNear = player.isRushing && dPlayer < 165;
          if (rushingNear) {
            e.timer += dt * (smartAi ? 0.95 : 0.55);
            e.spikeBoost = 0.6;
          }
          const p = clamp((Math.sin((e.timer / e.cycle) * Math.PI * 2) + 1) / 2 + (smartAi && rushingNear ? 0.14 : 0), 0, 1);
          e.puff = p;
          if (dPlayer < e.r * (0.95 + p * 1.15) + player.r - 6) hurtPlayer(1, 'INFLATION!', e.x, e.y);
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
            e.x = clamp(e.x + (dx / d) * sp * dt, 34, WORLD_W - 34);
            e.y = clamp(e.y + (dy / d) * sp * dt, 96, curLevel.height - 80);
          }
          if (dPlayer < player.r + e.r - 3) hurtPlayer(1, 'IMPULSE BUY!', e.x, e.y);
        } else if (e.type === 'landlord') {
          const c = (e.timer % e.cycle) / e.cycle; e.charge = c;
          if (c > 0.68 && c <= 0.89) e.crouch = (c - 0.68) * 2.2;
          if (c > 0.9 && e.waveR === 0) {
            e.waveR = 24;
            e.waveX = e.x; e.waveY = e.y;
            fx.shake = Math.max(fx.shake, 4.5);
            if (doubleWaveMode) e.wave2Delay = 0.34;
          }
          if (e.wave2Delay > 0) {
            e.wave2Delay -= dt;
            if (e.wave2Delay <= 0) { e.waveR2 = 20; e.waveX2 = e.x; e.waveY2 = e.y; }
          }
          if (e.waveR > 0) {
            e.waveR += (160 + diff * 28) * dt;
            if (Math.abs(dist(player.x, player.y, e.waveX, e.waveY) - e.waveR) < 12) {
              if (!tryCalmParry(e, 'RENT DUE', dt)) hurtPlayer(1, 'RENT DUE!', e.waveX, e.waveY);
            }
            if (e.waveR > 154) e.waveR = 0;
          }
          if (e.waveR2 > 0) {
            e.waveR2 += (145 + diff * 24) * dt;
            if (Math.abs(dist(player.x, player.y, e.waveX2, e.waveY2) - e.waveR2) < 11) {
              if (!tryCalmParry(e, 'LATE FEE', dt)) hurtPlayer(1, 'LATE FEE!', e.waveX2, e.waveY2);
            }
            if (e.waveR2 > 154) e.waveR2 = 0;
          }
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'EVICTED!', e.x, e.y);
        } else if (e.type === 'banshee') {
          const pts = e.patrol || [[e.homeX, e.homeY]], target = pts[e.patrolIdx % pts.length];
          const dx = target[0] - e.x, dy = target[1] - e.y, d = Math.hypot(dx, dy);
          if (e.pivotPause > 0) {
            e.pivotPause -= dt;
            e.windup = e.pivotPause > 0.1;
          } else if (d < 6) {
            e.patrolIdx = (e.patrolIdx + 1) % pts.length;
            if (smartAi) e.pivotPause = 0.42;
          } else {
            e.windup = false;
            e.x += (dx / d) * e.speed * speedMod * dt;
            e.y += (dy / d) * e.speed * speedMod * dt;
            e.facingDir = dx >= 0 ? 1 : -1;
          }
          const inX = (player.x - e.x) * e.facingDir, inY = Math.abs(player.y - e.y);
          e.alert = !e.windup && inX > 0 && inX < (e.coneLen || 125) && inY < inX * 0.399;
          if (e.alert) {
            if (!tryCalmParry(e, 'BURNOUT', dt)) hurtPlayer(1, 'BURNOUT!', e.x, e.y);
          } else if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'STRESSED!', e.x, e.y);
        } else if (e.type === 'fomo') {
          const wantAlert = (player.rush > 38 || dPlayer < 115 || (aggroMode && dPlayer < 160));
          e.alert = !player.holding && wantAlert;
          const tx = e.alert ? (smartAi ? player.x + player.vx * 0.32 : player.x) : e.homeX;
          const ty = e.alert ? (smartAi ? player.y + player.vy * 0.32 : player.y) : e.homeY;
          const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
          if (d > 4) {
            const sp = e.alert ? e.speed * (1.05 + (player.rush / 100) * 0.45) : e.speed * 0.42;
            e.x = clamp(e.x + (dx / d) * sp * dt, 34, WORLD_W - 34);
            e.y = clamp(e.y + (dy / d) * sp * dt, 96, curLevel.height - 80);
          }
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'FOMO!', e.x, e.y);
        } else if (e.type === 'rugpull') {
          e.trapHot = ((e.timer % e.cycle) / e.cycle) > 0.56;
          if (e.trapHot && dPlayer < 42) hurtPlayer(1, 'RUG PULLED!', e.x, e.y);
          else if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'SCAMMED!', e.x, e.y);
        } else if (e.type === 'bull') {
          const ph = (e.timer % e.cycle) / e.cycle;
          const startX = e.side === 'left' ? 52 : WORLD_W - 52, dir = e.side === 'left' ? 1 : -1;
          e.telegraph = ph > 0.36 && ph < 0.62;
          e.charging = ph >= 0.62 && ph < 0.84;
          if (e.telegraph) e.crouch = 0.65;
          const prevX = e.x;
          if (e.charging) {
            e.x = startX + dir * ((ph - 0.62) / 0.22) * (WORLD_W - 104);
            if (Math.random() < dt * 16) fx.particles.push({ x: prevX - dir * 16, y: e.y + 14, vx: -dir * 32, vy: -8, r: 3.0, color: '#dfd2b6', life: 0.28, maxLife: 0.28 });
          } else e.x = startX;
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'GORED!', e.x, e.y);
        } else if (e.type === 'auditor') {
          const ph = (e.timer % e.cycle) / e.cycle;
          e.telegraph = ph > 0.38 && ph < 0.64;
          e.laserOn = ph >= 0.64 && ph < 0.88;
          if (lateAi && e.laserOn) {
            e.y = clamp(e.homeY + Math.sin(e.timer * 3.1) * 16, 110, curLevel.height - 100);
          } else {
            e.y = lerp(e.y, e.homeY, dt * 8);
          }
          if (e.laserOn && Math.abs(player.y - e.y) < 16) {
            if (!tryCalmParry(e, 'AUDIT', dt)) hurtPlayer(1, 'TAX AUDITED!', e.x, e.y);
          }
        } else if (e.type === 'shark') {
          const ang = e.timer * e.speed + (e.phase || 0);
          e.x = e.cx + Math.cos(ang) * e.rx; e.y = e.cy + Math.sin(ang) * e.ry;
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'DILUTED!', e.x, e.y);
        } else if (e.type === 'creep' || e.type === 'siren') {
          const pr = e.pullRadius || 120;
          if (dPlayer < pr && !player.holding) {
            const dx = e.x - player.x, dy = e.y - player.y, d = Math.max(1, Math.hypot(dx, dy));
            const pull = (e.type === 'siren' ? 50 : 38) + diff * 10;
            player.x += (dx / d) * pull * dt; player.y += (dy / d) * pull * dt;
            player.rush = clamp(player.rush + (e.type === 'siren' ? 16 : 12) * dt, 0, 100);
          }
          if (dPlayer < player.r + e.r - 4) hurtPlayer(1, e.type === 'siren' ? 'BAITED!' : 'LIFESTYLE CREEP!', e.x, e.y);
        } else if (e.type === 'drone') {
          const spd = (e.speed || 1.8) * (player.isRushing ? 1.42 : 1.05);
          const ang = e.timer * spd + (e.phase || 0);
          e.x = (e.cx || e.homeX) + Math.cos(ang) * (e.rx || 100);
          e.y = (e.cy || e.homeY) + Math.sin(ang) * (e.ry || 24);
          if (dPlayer < player.r + e.r + 3) hurtPlayer(1, 'DRONE SCAN!', e.x, e.y);
        } else if (e.type === 'troll') {
          e.tollHot = ((e.timer % e.cycle) / e.cycle) > 0.5;
          if (e.tollHot && Math.abs(player.x - e.x) < 54 && Math.abs(player.y - e.y) < 28) {
            if (!tryCalmParry(e, 'TOLL FEE', dt)) hurtPlayer(1, 'TOLL FEE!', e.x, e.y);
          } else if (dPlayer < player.r + e.r - 4) hurtPlayer(1, 'PATENTED!', e.x, e.y);
        } else if (e.type === 'spinner') {
          const len = e.armLen || 80;
          if (lateAi || (isEndless && currentTwist === 'SHARP TURNS')) {
            e.revTimer += dt;
            e.revWarn = e.revTimer > 3.55 && e.revTimer <= 4.2;
            if (e.revTimer > 4.2) { e.revTimer = 0; e.revWarn = false; e.spinDir *= -1; }
          }
          const spdMag = Math.abs(e.speed || 1.4) * (e.revWarn ? 0.35 : 1) * speedMod;
          e.spinAngle = (e.spinAngle || 0) + spdMag * (e.spinDir || 1) * dt;
          for (let k = 0; k < 2; k++) {
            const a = e.spinAngle + k * Math.PI * 0.5;
            const dArm = pointToSegDist(player.x, player.y, e.x - Math.cos(a) * len, e.y - Math.sin(a) * len, e.x + Math.cos(a) * len, e.y + Math.sin(a) * len);
            if (dArm < player.r + 5) hurtPlayer(1, 'ROULETTE!', e.x, e.y);
          }
        } else if (e.type === 'meteor') {
          const ph = (e.timer % e.cycle) / e.cycle;
          // Re-target slightly closer to player's lane on cycle wrap in late floors / Endless W3+
          if (ph < (e.prevMeteorPh || 0) && (midAi || curLevel.id >= 14)) {
            const nx = clamp(lerp(e.homeX, player.x, 0.42), 54, WORLD_W - 54);
            const ny = clamp(lerp(e.homeY, player.y - 24, 0.25), 140, curLevel.height - 130);
            e.x = nx; e.y = ny;
          }
          e.prevMeteorPh = ph;
          e.meteorProg = Math.min(1, ph / 0.72);
          e.impacting = ph >= 0.72 && ph < 0.88;
          if (e.impacting && dPlayer < (e.r || 38) - 4) {
            // Direct meteor hit breaks lazy camping unless timed inside Perfect-HOLD parry!
            if (!(player.perfectHold && tryCalmParry(e, 'CRASH', dt))) {
              hurtPlayer(1, 'FLASH CRASH!', e.x, e.y);
            }
          }
        } else if (e.type === 'warden') {
          const ph = (e.timer % e.cycle) / e.cycle;
          e.feinting = (ph > 0.34 && ph < 0.43) || (ph > 0.84 && ph < 0.93);
          e.warping = (ph > 0.43 && ph < 0.5) || ph > 0.93;
          const atB = ph >= 0.5;
          e.x = atB ? e.bx : e.ax; e.y = atB ? e.by : e.ay;
          if (!e.warping && dPlayer < player.r + e.r - 2) hurtPlayer(1, 'AUDITED!', e.x, e.y);
        } else if (e.type === 'dragon') {
          if (e.recoverTimer > 0) e.recoverTimer -= dt;
          const weaveSpd = (e.style === 'cosmic' ? 1.18 : 0.92) * (e.enraged ? 1.32 : 1);
          const amp = e.enraged ? 124 : 108;
          e.x = WORLD_W / 2 + Math.sin(e.timer * weaveSpd) * amp;
          e.y = e.homeY + (e.enraged ? Math.sin(e.timer * weaveSpd * 2) * 14 : 0);
          const ph = (e.timer % e.cycle) / e.cycle;
          if (ph > 0.84 && e.waveR === 0) {
            e.waveR = 42;
            e.waveX = e.x;
            e.waveY = e.y + 10;
            const waveCol = e.style === 'cosmic' ? '#9e77a8' : e.style === 'obsidian' ? '#6d9ab0' : '#b53324';
            fx.rings.push({ x: e.waveX, y: e.waveY, r: 42, maxR: 235, color: waveCol, life: 0.72, maxLife: 0.72 });
            burst(e.waveX, e.y + 20, waveCol, 14, 150);
            if (e.enraged) e.wave2Delay = 0.4;
          }
          if (e.wave2Delay > 0) {
            e.wave2Delay -= dt;
            if (e.wave2Delay <= 0) {
              e.waveR2 = 38; e.waveX2 = e.x; e.waveY2 = e.y + 10;
              fx.rings.push({ x: e.waveX2, y: e.waveY2, r: 38, maxR: 235, color: '#e8b949', life: 0.72, maxLife: 0.72 });
            }
          }
          if (e.waveR > 0) {
            e.waveR += 326 * dt;
            if (Math.abs(dist(player.x, player.y, e.waveX, e.waveY) - e.waveR) < 14) {
              if (!tryCalmParry(e, 'CRASH WAVE', dt)) hurtPlayer(1, 'CRASH WAVE!', e.waveX, e.waveY);
            }
            if (e.waveR > 235) { e.waveR = 0; e.recoverTimer = 0.6; }
          }
          if (e.waveR2 > 0) {
            e.waveR2 += 312 * dt;
            if (Math.abs(dist(player.x, player.y, e.waveX2, e.waveY2) - e.waveR2) < 13) {
              if (!tryCalmParry(e, 'ECHO WAVE', dt)) hurtPlayer(1, 'CRASH WAVE!', e.waveX2, e.waveY2);
            }
            if (e.waveR2 > 235) e.waveR2 = 0;
          }
          // Heavy dragon body collision hurts even through normal lazy HOLD!
          if (dPlayer < player.r + e.r - 6) hurtPlayer(1, 'RECESSION!', e.x, e.y);
        }
      }

      if (fx.ended) return;

      if (dist(player.x, player.y, WORLD_W / 2, 74) < 48) {
        if (dragonAlive) addPopup(WORLD_W / 2, 128, 'FLEX THE BOSS!', '#f5b3a8', 14);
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

          if (callbacks.onWaveClear) {
            callbacks.onWaveClear({
              waveCleared: clearedWave, nextWave: clearedWave + 1,
              waveCash, totalCash: endlessBankedCash, isBossCleared, healed
            });
          }
          rebuildForWave(DATA.generateEndlessWave(clearedWave + 1), healed);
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

    function render(ctx, viewW, viewH) {
      const topSafe = 98, botSafe = 164;
      const scale = Math.min(viewW / WORLD_W, 1.38);
      const visibleWorldH = viewH / scale;
      const minCam = -topSafe / scale;
      const maxCam = Math.max(minCam, curLevel.height - (viewH - botSafe) / scale);
      const targetCam = clamp(player.y - visibleWorldH * 0.56, minCam, maxCam);
      if (fx.snapCam || fx.time < 0.05) { fx.camY = targetCam; fx.snapCam = false; }
      else fx.camY += (targetCam - fx.camY) * 0.14;

      ctx.fillStyle = '#362b22';
      ctx.fillRect(0, 0, viewW, viewH);
      const sx = fx.shake > 0 ? (Math.random() - 0.5) * fx.shake * 1.35 : 0;
      const sy = fx.shake > 0 ? (Math.random() - 0.5) * fx.shake * 1.35 : 0;
      const offX = (viewW - WORLD_W * scale) / 2 + sx;

      ctx.save(); ctx.translate(offX, -fx.camY * scale + sy); ctx.scale(scale, scale);
      const dragonAlive = enemies.some((e) => e.type === 'dragon' && !e.dead);
      ART.drawArena(ctx, curLevel, fx.time, WORLD_W, !dragonAlive);
      for (const e of enemies) ART.drawEnemyTelegraphs(ctx, e, WORLD_W);
      for (const rg of fx.rings) {
        ctx.save(); ctx.globalAlpha = Math.max(0, rg.life / rg.maxLife);
        ctx.strokeStyle = rg.color; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      for (const e of enemies) if (e.type === 'saturation') ART.drawEnemy(ctx, e, fx.time);
      for (const c of pickups) ART.drawPickup(ctx, c, fx.time);
      ART.drawPlayer(ctx, player, tier, fx.time, { showRing: true, dripTier: up.drip || 0, avatarId });
      for (const e of enemies) if (e.type !== 'saturation') ART.drawEnemy(ctx, e, fx.time);

      for (const pt of fx.particles) {
        ctx.save(); ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color; ctx.strokeStyle = ART.INK; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      for (const pp of fx.popups) {
        ctx.save(); ctx.globalAlpha = Math.min(1, pp.life * 2);
        ctx.font = `700 ${pp.size}px Georgia, "Times New Roman", serif`; ctx.textAlign = 'center';
        ctx.lineWidth = 3.5; ctx.strokeStyle = ART.INK; ctx.strokeText(pp.text, pp.x, pp.y);
        ctx.fillStyle = pp.color; ctx.fillText(pp.text, pp.x, pp.y); ctx.restore();
      }
      ctx.restore();

      // Right-edge altitude ink gauge
      const barH = Math.min(200, viewH * 0.28), barX = viewW - 14, barY = (viewH - barH) / 2 - 24;
      ctx.save();
      ctx.fillStyle = 'rgba(42,33,27,0.48)'; ART.roundRect(ctx, barX - 4, barY, 8, barH, 4); ctx.fill();
      const prog = clamp(1 - (player.y - 74) / (curLevel.height - 146), 0, 1);
      ctx.fillStyle = '#d99b26'; ART.roundRect(ctx, barX - 3, barY + barH * (1 - prog), 6, barH * prog, 3); ctx.fill();
      ctx.fillStyle = '#f6efe0'; ctx.strokeStyle = ART.INK; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(barX, barY + barH * (1 - prog), 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();

      if (!isEndless && curLevel.id === 1 && !player.movedOnce) {
        ctx.save(); ctx.font = '700 11.5px Georgia, "Times New Roman", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const tip = 'Walk slow • Time HOLD to PARRY • Near-miss for FLEX!';
        const pw = Math.min(viewW - 24, ctx.measureText(tip).width + 26), tx = viewW / 2, ty = viewH - 228;
        ART.roundRect(ctx, tx - pw / 2, ty - 16, pw, 32, 10);
        ctx.fillStyle = 'rgba(244,236,218,0.95)'; ctx.fill(); ctx.strokeStyle = ART.INK; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.fillStyle = ART.INK; ctx.fillText(tip, tx, ty + 0.5, pw - 16); ctx.restore();
      }

      const boss = enemies.find((e) => e.type === 'dragon' && !e.dead);
      if (boss) {
        const bw = Math.min(268, viewW - 56), bx = (viewW - bw) / 2, by = 98;
        ctx.save();
        ART.roundRect(ctx, bx, by, bw, 22, 7); ctx.fillStyle = 'rgba(42,33,27,0.9)'; ctx.fill();
        ctx.strokeStyle = ART.INK; ctx.lineWidth = 2.2; ctx.stroke();
        ART.roundRect(ctx, bx + 3, by + 3, (bw - 6) * Math.max(0, boss.hp / boss.maxHp), 16, 5);
        ctx.fillStyle = boss.enraged ? '#b53324' : (boss.style === 'cosmic' ? '#6b4e78' : boss.style === 'obsidian' ? '#4a6b7a' : '#9e382b'); ctx.fill();
        ctx.fillStyle = '#f6efe0'; ctx.font = '700 10px Georgia, "Times New Roman", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`${curLevel.bossLabel || 'BOSS'}${boss.enraged ? ' [ENRAGED]' : ''} • ${boss.hp}/${boss.maxHp} FLEX`, viewW / 2, by + 11.5);
        ctx.restore();
      }

      if (waveBannerTimer > 0 && waveBannerText) {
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
        const intensity = ((player.rush - 68) / 32) * (0.26 + Math.sin(fx.time * 12) * 0.08);
        ctx.save(); ctx.strokeStyle = `rgba(181,51,36,${intensity})`; ctx.lineWidth = 24; ctx.strokeRect(0, 0, viewW, viewH); ctx.restore();
      }
      if (fx.flashAlpha > 0) {
        const rgb = fx.flashColor === '#b53324' ? '181,51,36' : '232,185,73';
        ctx.save(); ctx.fillStyle = `rgba(${rgb},${fx.flashAlpha})`; ctx.fillRect(0, 0, viewW, viewH); ctx.restore();
      }
    }

    return {
      update, render, triggerDash, triggerFlex,
      getHud: () => {
        const curWaveCash = Math.round((player.coinsCollected * coinVal + player.dipsCollected * dipVal + player.bonusCash) * cashMult);
        return {
          hp: player.hp, maxHp: player.maxHp, rush: Math.round(player.rush), flex: Math.round(player.flexCharge),
          zen: Math.round(player.zen), zenBroken: player.zenBroken, perfectHold: player.perfectHold,
          dashReady: player.dashCd <= 0,
          coins: isEndless ? (endlessTotalCoins + endlessTotalDips + player.coinsCollected + player.dipsCollected) : (player.coinsCollected + player.dipsCollected),
          runCash: isEndless ? (endlessBankedCash + curWaveCash) : curWaveCash,
          holding: player.holding, inChill: player.inChill,
          levelId: curLevel.id, levelName: curLevel.name,
          wave: endlessWave, isEndless, twist: currentTwist
        };
      }
    };
  }

  return { createSession };
})();
