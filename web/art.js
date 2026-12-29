/* Hold & Hustle v3.0 — Expressive Comic Art: 6 Playable Avatars, Revamped & 6 New Enemies, 32 Themes */
'use strict';

window.HH_ART = (() => {
  const INK = '#1c1917';

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawShadow(ctx, x, y, rx, ry, alpha = 0.22) {
    ctx.save();
    ctx.fillStyle = `rgba(28, 25, 23, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const DARK_THEMES = ['crypto', 'algo', 'blackswan', 'orbital', 'server', 'launchpad', 'asteroid', 'casino', 'dyson', 'multiverse', 'cosmic'];

  function drawArena(ctx, level, time, worldW, vaultUnlocked = true) {
    const { height, theme } = level;
    const isDark = DARK_THEMES.includes(theme.propType);

    ctx.fillStyle = theme.wall;
    ctx.fillRect(-40, -60, worldW + 80, height + 120);

    const tile = 42;
    for (let y = 0; y < height; y += tile) {
      for (let x = 0; x < worldW; x += tile) {
        const even = ((x / tile) + (y / tile)) % 2 === 0;
        ctx.fillStyle = even ? theme.floorA : theme.floorB;
        ctx.fillRect(x, y, tile, Math.min(tile, height - y));
      }
    }

    ctx.save();
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(28,25,23,0.07)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 16]);
    ctx.beginPath();
    ctx.moveTo(worldW / 2, height - 90);
    ctx.lineTo(worldW / 2, 110);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = isDark ? 0.18 : 0.09;
    ctx.fillStyle = theme.accent;
    ctx.font = '900 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const symbols = {
      dorm: '🍜', store: '%', cafe: '☕', subway: '⇄', office: 'KPI', crypto: '₿',
      wallst: '$', irs: 'TAX', rooftop: '★', penthouse: '♛', warehouse: '📦', sub: '↺',
      housing: '🏠', algo: '⚡', yacht: '⚓', bank: '🏛', blackswan: '🦢', citadel: '⚔',
      monopoly: '♦', orbital: '✦', silicon: 'AI', server: '🔥', patent: '©', launchpad: '🚀',
      lunar: '🌙', asteroid: '☄', casino: '♠', mars: '♂', dyson: '☀', chrono: '⌛',
      multiverse: '∞', cosmic: '✧'
    };
    const sym = symbols[theme.propType] || '$';
    for (let y = 170; y < height - 130; y += 170) {
      ctx.fillText(sym, 48, y);
      ctx.fillText(sym, worldW - 48, y + 70);
    }
    ctx.restore();

    // Living ambient atmosphere particles!
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const seed = i * 97.3;
      const px = ((seed * 3.1) % (worldW - 60)) + 30;
      const py = ((seed * 7.7 - time * (theme.propType === 'cafe' ? 28 : 16) + height * 4) % (height - 120)) + 50;
      if (theme.propType === 'crypto' || theme.propType === 'silicon') {
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = i % 2 === 0 ? '#22c55e' : '#06b6d4';
        ctx.fillRect(px, py, 5, 14);
        ctx.fillRect(px + 2, py - 4, 1, 22);
      } else if (['cosmic', 'dyson', 'orbital', 'launchpad', 'lunar', 'multiverse'].includes(theme.propType)) {
        ctx.globalAlpha = 0.35 + Math.sin(time * 4 + i) * 0.25;
        ctx.fillStyle = i % 3 === 0 ? '#facc15' : '#e0f2fe';
        ctx.beginPath(); ctx.arc(px + Math.sin(time + i) * 6, py, 2 + (i % 2), 0, Math.PI * 2); ctx.fill();
      } else if (theme.propType === 'penthouse' || theme.propType === 'wallst' || theme.propType === 'casino') {
        ctx.globalAlpha = 0.24 + Math.sin(time * 3 + i) * 0.12;
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(px + Math.sin(time + i) * 8, py, 2.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.globalAlpha = isDark ? 0.14 : 0.11;
        ctx.fillStyle = theme.accent;
        ctx.beginPath(); ctx.arc(px + Math.sin(time * 1.4 + i) * 6, py, 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    const wallW = 14;
    ctx.fillStyle = theme.trim;
    ctx.fillRect(0, 0, wallW, height);
    ctx.fillRect(worldW - wallW, 0, wallW, height);
    ctx.fillRect(0, 0, worldW, 18);
    ctx.fillRect(0, height - 14, worldW, 14);
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.strokeRect(wallW, 18, worldW - wallW * 2, height - 32);

    // Start Zone mat
    ctx.save();
    roundRect(ctx, worldW / 2 - 58, height - 96, 116, 48, 14);
    ctx.fillStyle = isDark ? '#334155' : '#fef3c7';
    ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = isDark ? '#f8fafc' : INK;
    ctx.font = '900 11px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('START • CALM', worldW / 2, height - 72);
    ctx.restore();

    for (const cz of level.chillZones || []) {
      const pulse = 1 + Math.sin(time * 3) * 0.025;
      ctx.save();
      ctx.translate(cz.x, cz.y);
      ctx.scale(pulse, pulse);
      roundRect(ctx, -cz.w / 2, -cz.h / 2, cz.w, cz.h, 16);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
      ctx.fill(); ctx.lineWidth = 2.5; ctx.setLineDash([7, 5]); ctx.strokeStyle = '#059669'; ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = isDark ? '#a7f3d0' : '#065f46';
      ctx.font = '900 10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`CHILL • ${cz.label}`, 0, -cz.h / 2 + 12);
      ctx.restore();
    }

    drawVault(ctx, worldW / 2, 74, time, level.isBoss, vaultUnlocked);

    for (const ob of level.obstacles || []) {
      drawShadow(ctx, ob.x + ob.w / 2 + 3, ob.y + ob.h + 2, ob.w / 2, 8, 0.22);
      ctx.save();
      roundRect(ctx, ob.x, ob.y, ob.w, ob.h, 9);
      ctx.fillStyle = theme.wall; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      roundRect(ctx, ob.x + 2, ob.y + 2, ob.w - 4, ob.h * 0.62, 7);
      ctx.fillStyle = isDark ? '#475569' : '#fffaf0';
      ctx.globalAlpha = isDark ? 0.45 : 0.72; ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = isDark ? '#e2e8f0' : '#44403c';
      ctx.font = '800 9px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ob.label || '', ob.x + ob.w / 2, ob.y + ob.h / 2);
      ctx.restore();
    }
  }

  function drawVault(ctx, x, y, time, isBoss, unlocked) {
    ctx.save();
    ctx.translate(x, y);
    const glowR = 54 + Math.sin(time * 4) * 6;
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, glowR);
    g.addColorStop(0, unlocked ? 'rgba(250, 204, 21, 0.65)' : 'rgba(239, 68, 68, 0.45)');
    g.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();
    roundRect(ctx, -46, -28, 92, 56, 14);
    ctx.fillStyle = unlocked ? '#facc15' : '#64748b';
    ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save();
    ctx.rotate(unlocked ? time * 0.9 : 0);
    ctx.fillStyle = unlocked ? '#fef08a' : '#94a3b8';
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.stroke(); }
    ctx.restore();
    roundRect(ctx, -44, -44, 88, 19, 8);
    ctx.fillStyle = unlocked ? '#15803d' : '#991b1b';
    ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 9.5px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(isBoss ? (unlocked ? 'CLAIM CROWN!' : 'SEALED (FLEX!)') : 'PAYDAY VAULT', 0, -34.5);
    ctx.restore();
  }

  // Draw ALL 6 Playable Avatars with full status-tier evolution!
  function drawPlayer(ctx, p, tier, time, opts = {}) {
    const avatarId = opts.avatarId || 'leo';
    const x = p.x, y = p.y;
    const isMoving = p.speedNow > 12;
    const bob = isMoving ? Math.abs(Math.sin(time * (p.isRushing ? 18 : 10))) * 4.5 : Math.sin(time * 4) * 1.4;
    const squash = p.holding ? 0.9 : 1;
    const stretch = p.holding ? 1.12 : 1;
    const cardboard = !!opts.cardboard;
    const scale = opts.scale || 1;
    const dripTier = opts.dripTier || 0;

    const avColors = {
      leo:  { skin: '#fbd3a9', hair: '#3b2f2f', outfit: tier.outfit },
      maya: { skin: '#e0ac84', hair: '#1e1b4b', outfit: '#0284c7' },
      chai: { skin: '#ffffff', hair: '#1c1917', outfit: '#15803d' },
      raja: { skin: '#c98b5b', hair: '#1c1917', outfit: '#7c2d12' },
      nova: { skin: '#f1c29b', hair: '#7c3aed', outfit: '#312e81' },
      rex:  { skin: '#92400e', hair: '#facc15', outfit: '#1c1917' }
    };
    const ac = avColors[avatarId] || avColors.leo;
    const bodyCol = tier.level >= 7 && !cardboard ? tier.outfit : ac.outfit;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    drawShadow(ctx, 0, 18, 16, 6.5, p.holding ? 0.3 : 0.22);

    if (!cardboard && (tier.aura || dripTier >= 2)) {
      const auraColor = avatarId === 'nova' ? '#38bdf8' : avatarId === 'chai' ? '#34d399' : (tier.aura || '#facc15');
      const r = 24 + tier.glow * 12 + Math.sin(time * 5) * 3;
      ctx.save();
      ctx.globalAlpha = 0.28 + tier.glow * 0.22;
      ctx.fillStyle = auraColor;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      if (tier.level >= 8) {
        const orbs = tier.level === 10 ? 3 : 2;
        for (let i = 0; i < orbs; i++) {
          const ang = time * 2.4 + (i * Math.PI * 2) / orbs;
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(Math.cos(ang) * 30, Math.sin(ang) * 18 - 4, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      ctx.restore();
    }

    if (p.holding) {
      ctx.save();
      ctx.strokeStyle = '#10b981'; ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.lineWidth = 3; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.arc(0, -2, 27 + Math.sin(time * 8) * 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    if (opts.showRing && p.flexCharge > 0) {
      ctx.save();
      const ready = p.flexCharge >= 100;
      ctx.strokeStyle = ready ? '#facc15' : '#0ea5e9';
      ctx.lineWidth = ready ? 4.5 : 3;
      ctx.beginPath(); ctx.arc(0, 2, 24, -Math.PI / 2, -Math.PI / 2 + (Math.min(100, p.flexCharge) / 100) * Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    if (p.invuln > 0 && Math.floor(time * 16) % 2 === 0 && !opts.noBlink) ctx.globalAlpha = 0.45;
    ctx.translate(0, -bob);
    ctx.scale(stretch, squash);

    // Feet
    const footSwing = isMoving ? Math.sin(time * (p.isRushing ? 18 : 10)) * 5 : 0;
    ctx.fillStyle = tier.level >= 6 ? '#1c1917' : '#fbbf24';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(-6, 15 + footSwing * 0.4, 5.5, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(6, 15 - footSwing * 0.4, 5.5, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Body / Cardboard loss box
    if (cardboard) {
      roundRect(ctx, -17, -6, 34, 24, 3);
      ctx.fillStyle = '#c2925a'; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-17, -6); ctx.lineTo(-22, -12); ctx.moveTo(17, -6); ctx.lineTo(22, -12); ctx.stroke();
      ctx.fillStyle = '#78350f'; ctx.font = '900 7px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('FREE', 0, 8);
    } else {
      roundRect(ctx, -13, -3, 26, 20, 9);
      ctx.fillStyle = bodyCol; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = avatarId === 'rex' ? '#facc15' : tier.accent;
      ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(4, 9); ctx.lineTo(0, 14); ctx.lineTo(-4, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Back hair / Panda ears / Bull horns
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    if (avatarId === 'maya') {
      ctx.fillStyle = ac.hair;
      ctx.beginPath(); ctx.arc(0, -14, 15.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (avatarId === 'chai') {
      ctx.fillStyle = '#1c1917';
      ctx.beginPath(); ctx.arc(-10, -23, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(10, -23, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (avatarId === 'rex') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(-10, -19); ctx.lineTo(-19, -30); ctx.lineTo(-5, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -19); ctx.lineTo(19, -30); ctx.lineTo(5, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Head
    ctx.fillStyle = ac.skin;
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(0, -13, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Panda eye patches / Raja beard / hair
    if (avatarId === 'chai') {
      ctx.fillStyle = '#1c1917';
      ctx.beginPath(); ctx.ellipse(-4.8, -13, 3.8, 3.1, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4.8, -13, 3.8, 3.1, 0.2, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = ac.hair;
      ctx.beginPath(); ctx.arc(0, -16, 12, Math.PI, Math.PI * 2); ctx.fill();
      if (avatarId === 'raja') {
        // Sleek beard & smile
        ctx.fillStyle = '#1c1917';
        ctx.beginPath(); ctx.arc(0, -9, 10.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.fill();
      }
    }

    // Tier Hats / Crowns
    if (tier.hat === 'beanie' && avatarId === 'leo') {
      roundRect(ctx, -12, -28, 24, 11, 6);
      ctx.fillStyle = '#059669'; ctx.fill(); ctx.stroke();
    } else if (tier.hat === 'crown' || tier.hat === 'mini_crown') {
      const s = tier.hat === 'crown' ? 1 : 0.72;
      ctx.save(); ctx.translate(0, -24); ctx.scale(s, s);
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-10, 2); ctx.lineTo(-12, -10); ctx.lineTo(-4, -3);
      ctx.lineTo(0, -13); ctx.lineTo(4, -3); ctx.lineTo(12, -10); ctx.lineTo(10, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Face eyes / Cyber visor / Shades
    if (cardboard) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, -15); ctx.lineTo(-2, -11); ctx.moveTo(-2, -15); ctx.lineTo(-6, -11); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -15); ctx.lineTo(6, -11); ctx.moveTo(6, -15); ctx.lineTo(2, -11); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -6, 4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else if (avatarId === 'nova') {
      roundRect(ctx, -10.5, -16, 21, 6.2, 3);
      ctx.fillStyle = '#38bdf8'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-7, -14.5, 5, 2.5);
    } else if (tier.shades) {
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      roundRect(ctx, -9.5, -16, 8.5, 5.5, 2); ctx.fill(); ctx.stroke();
      roundRect(ctx, 1, -16, 8.5, 5.5, 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, -14); ctx.lineTo(1, -14); ctx.stroke();
    } else {
      const lookX = (p.vx || 0) * 0.015;
      ctx.fillStyle = avatarId === 'chai' ? '#fff' : INK;
      ctx.beginPath(); ctx.arc(-4.5 + lookX, -13, 2.3, 0, Math.PI * 2); ctx.arc(4.5 + lookX, -13, 2.3, 0, Math.PI * 2); ctx.fill();
      if (avatarId === 'chai') {
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(-4.5, -13, 1.1, 0, Math.PI * 2); ctx.arc(4.5, -13, 1.1, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Mouth
    if (!cardboard) {
      ctx.strokeStyle = avatarId === 'raja' ? '#fff' : INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (p.isRushing || (p.rush && p.rush > 70)) {
        ctx.fillStyle = '#ef4444'; ctx.ellipse(0, -7, 3.5, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.arc(0, -9, 3.6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }

    if (!cardboard && p.rush > 65) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(14, -22 + Math.sin(time * 12) * 2, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // REVAMPED CLASSIC + 6 BRAND-NEW ENEMY TYPES!
  function drawEnemy(ctx, e, time) {
    if (e.dead) return;
    ctx.save();
    ctx.translate(e.x, e.y);
    const stunned = e.stun > 0;
    if (stunned) ctx.rotate(Math.sin(time * 24) * 0.12);

    if (e.type === 'saturation') {
      const r = e.currentR || e.minR;
      const danger = e.phaseDanger || 0;
      ctx.strokeStyle = 'rgba(192, 38, 211, 0.35)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(0, 0, e.maxR, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      const grad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
      grad.addColorStop(0, `rgba(147, 51, 234, ${0.46 + danger * 0.25})`);
      grad.addColorStop(0.7, `rgba(217, 70, 239, ${0.26 + danger * 0.22})`);
      grad.addColorStop(1, 'rgba(217, 70, 239, 0.04)');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = danger > 0.65 ? '#f0abfc' : '#701a75'; ctx.lineWidth = 3; ctx.stroke();
      // Orbiting grumpy crowd mini-dots inside saturation!
      for (let i = 0; i < 4; i++) {
        const a = time * 1.4 + i * Math.PI * 0.5;
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, 5, 0, Math.PI * 2); ctx.fill();
      }
      const lblY = -Math.max(28, r * 0.48);
      ctx.font = '900 10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(28,25,23,0.8)';
      ctx.strokeText('SATURATION', 0, lblY); ctx.fillStyle = '#fdf4ff'; ctx.fillText('SATURATION', 0, lblY);
      const sub = danger > 0.62 ? 'WAIT!' : 'SLIP IN!';
      ctx.strokeText(sub, 0, lblY + 12); ctx.fillStyle = danger > 0.62 ? '#fef08a' : '#a7f3d0'; ctx.fillText(sub, 0, lblY + 12);
    } else if (e.type === 'inflation') {
      const puff = e.puff || 0;
      const br = e.r * (0.95 + puff * 1.15);
      // Balloon string & wicker basket
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, br - 4); ctx.lineTo(-4, br + 12); ctx.moveTo(6, br - 4); ctx.lineTo(4, br + 12); ctx.stroke();
      ctx.fillStyle = '#92400e'; ctx.fillRect(-7, br + 11, 14, 7); ctx.strokeRect(-7, br + 11, 14, 7);
      drawShadow(ctx, 0, br + 20, br * 0.72, 6, 0.22);
      ctx.fillStyle = puff > 0.7 ? '#dc2626' : '#f97316';
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(-br * 0.32, -br * 0.32, br * 0.22, br * 0.14, -0.6, 0, Math.PI * 2); ctx.fill();
      drawMonsterEyes(ctx, -7, -6, 7, -6, stunned, puff > 0.55);
      roundRect(ctx, -26, br * 0.16, 52, 17, 5);
      ctx.fillStyle = '#fef9c3'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#b91c1c'; ctx.font = '900 9.5px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(puff > 0.55 ? (e.maxPrice || '$19.99') : '$2.99', 0, br * 0.16 + 8.5, 46);
    } else if (e.type === 'slime') {
      const sq = 1 + Math.sin(time * 7 + (e.phase || 0)) * 0.1;
      drawShadow(ctx, 0, 16, 22, 6);
      ctx.scale(sq, 1 / sq);
      // Bubbly acid-emerald debt blob!
      ctx.fillStyle = stunned ? '#cbd5e1' : '#65a30d';
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-26, 12); ctx.quadraticCurveTo(-27, -18, 0, -22); ctx.quadraticCurveTo(27, -18, 26, 12);
      ctx.quadraticCurveTo(0, 18, -26, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9f99d'; ctx.beginPath(); ctx.arc(-12, -8, 3.5, 0, Math.PI * 2); ctx.arc(14, 1, 2.5, 0, Math.PI * 2); ctx.fill();
      drawMonsterEyes(ctx, -6, -4, 6, -4, stunned, true);
      ctx.fillStyle = '#fef08a'; ctx.font = '900 7.5px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(e.name.toUpperCase(), 0, 8, 42);
    } else if (e.type === 'imp' || e.type === 'gremlin') {
      drawShadow(ctx, 0, 15, 16, 5.5);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(-19, -24); ctx.lineTo(-6, -15);
      ctx.moveTo(14, -10); ctx.lineTo(19, -24); ctx.lineTo(6, -15); ctx.fill(); ctx.stroke();
      ctx.fillStyle = stunned ? '#cbd5e1' : (e.alert ? '#ef4444' : (e.type === 'gremlin' ? '#0d9488' : '#ea580c'));
      ctx.beginPath(); ctx.arc(0, -1, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -6, -5, 6, -5, stunned, e.alert);
    } else if (e.type === 'landlord') {
      drawShadow(ctx, 0, 22, 26, 8);
      if (e.waveR > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(220, 38, 38, ${Math.max(0, 1 - e.waveR / 150)})`; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(0, 0, e.waveR, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      const lift = (e.charge || 0) > 0.72 && (e.charge || 0) < 0.92 ? -10 : 0;
      ctx.translate(0, lift);
      roundRect(ctx, -26, -24, 52, 46, 10);
      ctx.fillStyle = stunned ? '#94a3b8' : '#78350f'; ctx.fill(); ctx.lineWidth = 3.2; ctx.strokeStyle = INK; ctx.stroke();
      // Gold key & angry eyebrows
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(21, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -9, -8, 9, -8, stunned, (e.charge || 0) > 0.65);
      ctx.fillStyle = '#fef08a'; ctx.font = '900 8px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('RENT DUE', 0, 12);
    } else if (e.type === 'banshee') {
      if (!stunned) {
        const angle = (e.facingDir || 1) > 0 ? 0 : Math.PI;
        const coneLen = e.coneLen || 125;
        ctx.save();
        ctx.fillStyle = e.alert ? 'rgba(239, 68, 68, 0.38)' : 'rgba(139, 92, 246, 0.25)';
        ctx.strokeStyle = e.alert ? '#ef4444' : '#7c3aed'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, coneLen, angle - 0.38, angle + 0.38); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.translate(0, Math.sin(time * 6) * 4);
      ctx.fillStyle = stunned ? '#cbd5e1' : '#6d28d9'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(0, -6, 17, Math.PI, 0);
      ctx.lineTo(19, 14); ctx.lineTo(9, 8); ctx.lineTo(0, 15); ctx.lineTo(-9, 8); ctx.lineTo(-19, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -6, -6, 6, -6, stunned, true);
    } else if (e.type === 'fomo') {
      ctx.translate(0, Math.sin(time * 8 + 1) * 4);
      ctx.fillStyle = stunned ? '#cbd5e1' : (e.alert ? '#ec4899' : '#0ea5e9');
      ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      ctx.globalAlpha = e.alert ? 0.96 : 0.75;
      ctx.beginPath(); ctx.arc(0, -5, 19, Math.PI, 0);
      ctx.lineTo(19, 15); ctx.lineTo(6, 9); ctx.lineTo(0, 16); ctx.lineTo(-6, 9); ctx.lineTo(-19, 15); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 1;
      drawMonsterEyes(ctx, -6, -6, 6, -6, stunned, e.alert);
      ctx.fillStyle = '#fff'; ctx.font = '900 8px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('FOMO', 0, 5);
    } else if (e.type === 'rugpull') {
      const active = e.trapHot;
      ctx.fillStyle = active ? 'rgba(239, 68, 68, 0.36)' : 'rgba(250, 204, 21, 0.25)';
      ctx.strokeStyle = active ? '#ef4444' : '#eab308'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = active ? '#fee2e2' : '#fef08a'; ctx.font = '900 9px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(active ? 'RUG PULL!' : 'FREE $$$?', 0, 34);
      drawShadow(ctx, 0, 14, 16, 5);
      ctx.fillStyle = stunned ? '#94a3b8' : '#15803d'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      roundRect(ctx, -16, -15, 32, 28, 8); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -6, -4, 6, -4, stunned, active);
    } else if (e.type === 'bull') {
      const dir = e.side === 'left' ? 1 : -1;
      drawShadow(ctx, 0, 17, 22, 7);
      ctx.scale(dir, 1);
      ctx.fillStyle = stunned ? '#94a3b8' : '#991b1b'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      roundRect(ctx, -24, -18, 48, 34, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.moveTo(14, -14); ctx.lineTo(29, -25); ctx.lineTo(20, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, 6, -4, 15, -4, stunned, true);
    } else if (e.type === 'auditor') {
      drawShadow(ctx, 0, 18, 20, 6);
      roundRect(ctx, -20, -20, 40, 38, 8);
      ctx.fillStyle = stunned ? '#94a3b8' : '#334155'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = e.laserOn ? '#ef4444' : '#64748b'; ctx.fillRect(-14, -11, 28, 7); ctx.strokeRect(-14, -11, 28, 7);
      ctx.fillStyle = '#fff'; ctx.font = '900 8.5px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('IRS', 0, 12);
    } else if (e.type === 'shark') {
      drawShadow(ctx, 0, 14, 22, 6);
      ctx.fillStyle = stunned ? '#94a3b8' : '#0284c7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 24, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(2, -26); ctx.lineTo(8, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, 8, -3, 15, -3, stunned, true);
    } else if (e.type === 'creep') {
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)'; ctx.fillStyle = 'rgba(168, 85, 247, 0.1)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, e.pullRadius || 115, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawShadow(ctx, 0, 16, 18, 6);
      ctx.fillStyle = stunned ? '#cbd5e1' : '#a855f7'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -6, -4, 6, -4, stunned, false);
      ctx.fillStyle = '#fde047'; ctx.font = '900 8px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('-$', 0, 9);
    // ==== 6 BRAND-NEW ENEMIES ====
    } else if (e.type === 'drone') {
      // Hovering AI Hype Drone with glowing propellers & scanner ring!
      ctx.save();
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.45)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(0, 0, 32 + Math.sin(time * 8) * 4, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#0e7490'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.fillRect(-26, -12, 16, 4); ctx.fillRect(10, -12, 16, 4);
      ctx.fillStyle = stunned ? '#94a3b8' : '#06b6d4';
      roundRect(ctx, -16, -10, 32, 20, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (e.type === 'troll') {
      // Patent / Fee Troll with blinking red STOP/PAY TOLL barrier!
      const hot = e.tollHot;
      ctx.save();
      ctx.fillStyle = hot ? 'rgba(239, 68, 68, 0.25)' : 'rgba(16, 185, 129, 0.2)';
      ctx.strokeStyle = hot ? '#ef4444' : '#10b981'; ctx.lineWidth = 3;
      roundRect(ctx, -56, -28, 112, 56, 14); ctx.fill(); ctx.stroke();
      drawShadow(ctx, 0, 18, 22, 6);
      roundRect(ctx, -22, -20, 44, 38, 11);
      ctx.fillStyle = stunned ? '#94a3b8' : '#4d7c0f'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      drawMonsterEyes(ctx, -7, -6, 7, -6, stunned, hot);
      ctx.fillStyle = hot ? '#fee2e2' : '#d1fae5'; ctx.font = '900 9px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(hot ? 'PAY TOLL!' : 'FREE PASS', 0, 12);
      ctx.restore();
    } else if (e.type === 'spinner') {
      // Rotating 4-arm Algo/Roulette wheel!
      const len = e.armLen || 80;
      const ang = e.spinAngle || 0;
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.22)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(0, 0, len, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      if (!stunned) {
        ctx.rotate(ang);
        for (let i = 0; i < 2; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.fillStyle = '#ef4444'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
          roundRect(ctx, -6, -len, 12, len * 2, 6); ctx.fill(); ctx.stroke();
        }
      }
      ctx.fillStyle = stunned ? '#94a3b8' : '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -5, -2, 5, -2, stunned, true);
      ctx.restore();
    } else if (e.type === 'meteor') {
      // Falling Flash-Crash Meteor with shrinking warning ring!
      const prog = e.meteorProg || 0; // 0..1 warning -> impact!
      const R = e.r || 38;
      if (e.impacting) {
        ctx.fillStyle = 'rgba(249, 115, 22, 0.65)';
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('BOOM!', 0, 4);
      } else {
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        const ir = Math.max(6, R * (1 - prog));
        ctx.fillStyle = `rgba(239, 68, 68, ${0.18 + prog * 0.4})`;
        ctx.beginPath(); ctx.arc(0, 0, ir, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#991b1b'; ctx.font = '900 9px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('CRASH!', 0, 3);
      }
    } else if (e.type === 'siren') {
      // Magnetic Casino Siren / Jackpot ring!
      ctx.save();
      const pr = e.pullRadius || 120;
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.4)'; ctx.fillStyle = 'rgba(236, 72, 153, 0.1)';
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = stunned ? '#94a3b8' : '#db2777'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; ctx.font = '900 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('777', 0, 0);
      ctx.restore();
    } else if (e.type === 'warden') {
      // Quantum teleporting Warden!
      ctx.globalAlpha = e.warping ? 0.35 : 1;
      drawShadow(ctx, 0, 18, 20, 6);
      ctx.fillStyle = stunned ? '#94a3b8' : '#6366f1'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(22, 0); ctx.lineTo(0, 24); ctx.lineTo(-22, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -6, -3, 6, -3, stunned, true);
      ctx.globalAlpha = 1;
    } else if (e.type === 'dragon') {
      // 3 distinct Boss palettes: crimson (L10), obsidian (L20), cosmic (L32)!
      const palettes = {
        crimson:  { body: '#b91c1c', wing: '#7f1d1d', crown: '#facc15', graph: '#fef08a' },
        obsidian: { body: '#1e1b4b', wing: '#0f172a', crown: '#38bdf8', graph: '#f43f5e' },
        cosmic:   { body: '#6d28d9', wing: '#312e81', crown: '#facc15', graph: '#38bdf8' }
      };
      const pal = palettes[e.style] || palettes.crimson;
      drawShadow(ctx, 0, 42, 48, 12, 0.3);
      const wingFlap = Math.sin(time * 7) * 14;
      ctx.fillStyle = pal.wing; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(-78, -38 + wingFlap); ctx.lineTo(-60, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, -6); ctx.lineTo(78, -38 + wingFlap); ctx.lineTo(60, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      roundRect(ctx, -42, -36, 84, 70, 22);
      ctx.fillStyle = stunned ? '#94a3b8' : pal.body; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = pal.graph; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-24, 8); ctx.lineTo(-8, 18); ctx.lineTo(6, 12); ctx.lineTo(24, 26); ctx.stroke();
      ctx.fillStyle = pal.crown; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-20, -36); ctx.lineTo(-24, -54); ctx.lineTo(-8, -42); ctx.lineTo(0, -58); ctx.lineTo(8, -42); ctx.lineTo(24, -54); ctx.lineTo(20, -36); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -14, -10, 14, -10, stunned, true);
    }

    if (stunned) {
      for (let i = 0; i < 3; i++) {
        const ang = time * 6 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeText('★', Math.cos(ang) * 16, -27 + Math.sin(ang) * 5);
        ctx.fillText('★', Math.cos(ang) * 16, -27 + Math.sin(ang) * 5);
      }
    }
    ctx.restore();
  }

  function drawMonsterEyes(ctx, lx, ly, rx, ry, stunned, angry) {
    if (stunned) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(lx - 3, ly - 3); ctx.lineTo(lx + 3, ly + 3); ctx.moveTo(lx + 3, ly - 3); ctx.lineTo(lx - 3, ly + 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx - 3, ry - 3); ctx.lineTo(rx + 3, ry + 3); ctx.moveTo(rx + 3, ry - 3); ctx.lineTo(rx - 3, ry + 3); ctx.stroke();
      return;
    }
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(lx, ly, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(rx, ry, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(lx, ly, 2.2, 0, Math.PI * 2); ctx.arc(rx, ry, 2.2, 0, Math.PI * 2); ctx.fill();
    if (angry) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(lx - 5, ly - 7); ctx.lineTo(lx + 4, ly - 3); ctx.moveTo(rx + 5, ry - 7); ctx.lineTo(rx - 4, ry - 3); ctx.stroke();
    }
  }

  function drawEnemyTelegraphs(ctx, e, worldW) {
    if (e.dead || e.stun > 0) return;
    if (e.type === 'bull' && e.telegraph && !e.charging) {
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.24)'; ctx.fillRect(16, e.y - 22, worldW - 32, 44);
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.setLineDash([10, 6]); ctx.strokeRect(16, e.y - 22, worldW - 32, 44);
      ctx.fillStyle = '#991b1b'; ctx.font = '900 10px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⚠ BULL CHARGE ⚠', worldW / 2, e.y + 4);
      ctx.restore();
    } else if (e.type === 'auditor' && (e.telegraph || e.laserOn)) {
      ctx.save();
      if (e.laserOn) {
        ctx.fillStyle = 'rgba(220, 38, 38, 0.65)'; ctx.fillRect(16, e.y - 10, worldW - 32, 20);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(16, e.y - 3, worldW - 32, 6);
        ctx.fillStyle = '#fff'; ctx.font = '900 9px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('AUDIT STAMP!', worldW / 2, e.y + 3);
      } else {
        ctx.strokeStyle = 'rgba(220, 38, 38, 0.6)'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.moveTo(16, e.y); ctx.lineTo(worldW - 16, e.y); ctx.stroke();
      }
      ctx.restore();
    } else if (e.type === 'warden') {
      // Faint dashed tether between teleport pads!
      ctx.save();
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.35)'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.moveTo(e.ax, e.ay); ctx.lineTo(e.bx, e.by); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(99, 102, 241, 0.2)';
      ctx.beginPath(); ctx.arc(e.ax, e.ay, 16, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(e.bx, e.by, 16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawPickup(ctx, c, time) {
    if (c.collected) return;
    const bob = Math.sin(time * 5 + c.x * 0.1) * 3;
    ctx.save();
    ctx.translate(c.x, c.y + bob);
    if (c.kind === 'dip') {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.28)';
      ctx.beginPath(); ctx.arc(0, 0, 18 + Math.sin(time * 8) * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#10b981'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(11, 0); ctx.lineTo(0, 12); ctx.lineTo(-11, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '900 9px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('DIP', 0, 0);
    } else if (c.kind === 'heal') {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.28)';
      ctx.beginPath(); ctx.arc(0, 0, 18 + Math.sin(time * 6) * 3, 0, Math.PI * 2); ctx.fill();
      roundRect(ctx, -10, -8, 20, 16, 5);
      ctx.fillStyle = '#fef3c7'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.fillRect(-2, -5, 4, 10); ctx.fillRect(-5, -2, 10, 4);
    } else {
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#854d0e'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, 0.5);
    }
    ctx.restore();
  }

  function drawLifeDiorama(ctx, w, h, state, tier, time) {
    const homeLv = Math.min(6, state.upgrades.home || 0);
    const dripLv = state.upgrades.drip || 0;
    const socialLv = state.upgrades.social || 0;
    const foodLv = Math.min(6, state.upgrades.food || 0);

    const skyGrads = [
      ['#52525b', '#71717a'], ['#cbd5e1', '#94a3b8'], ['#fde68a', '#bae6fd'],
      ['#f97316', '#7c3aed'], ['#fbbf24', '#0f172a'], ['#06b6d4', '#fde047'],
      ['#09071a', '#312e81'] // Tier 6: Orbital Mansion!
    ];
    const [topC, botC] = skyGrads[homeLv];
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, topC); grad.addColorStop(1, botC);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

    if (homeLv === 6) {
      // Glowing blue Earth curved horizon + stars!
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath(); ctx.arc(w * 0.78, h + 18, 92, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      for (let i = 0; i < 12; i++) ctx.fillRect((i * 47 + 12) % w, (i * 23 + 8) % 68, 2.5, 2.5);
    } else if (homeLv === 5) {
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(w * 0.78, 42, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0284c7'; ctx.fillRect(0, h - 62, w, 18);
    } else if (homeLv >= 2) {
      ctx.fillStyle = homeLv >= 3 ? 'rgba(15,23,42,0.55)' : 'rgba(51,65,85,0.35)';
      for (let i = 0; i < 8; i++) {
        const bw = w / 8 + 4, bh = 38 + ((i * 29) % 44);
        ctx.fillRect(i * (w / 8), h - 42 - bh, bw, bh);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(i * (w / 8) + 8, h - 32 - bh + 10, 4, 4);
        ctx.fillRect(i * (w / 8) + 18, h - 32 - bh + 22, 4, 4);
        ctx.fillStyle = homeLv >= 3 ? 'rgba(15,23,42,0.55)' : 'rgba(51,65,85,0.35)';
      }
    }

    ctx.fillStyle = ['#78716c', '#d6c3a5', '#c89d66', '#475569', '#f5e1a4', '#fde68a', '#e0e7ff'][homeLv];
    ctx.fillRect(0, h - 46, w, 46);
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, h - 46); ctx.lineTo(w, h - 46); ctx.stroke();

    if (foodLv >= 1) {
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(['🍜', '🌮', '🥗', '🍣', '🍾', '🦞', '✨'][foodLv], w - 58, h - 54);
    }
    if (socialLv >= 1) {
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText(socialLv >= 3 ? '💖✨' : '💬💛', w * 0.72, 42 + Math.sin(time * 3) * 5);
    }

    drawPlayer(ctx, { x: w * 0.5, y: h - 58, vx: 0, speedNow: 0, holding: false, rush: 0, invuln: 0 }, tier, time, {
      scale: 1.28, dripTier: dripLv, avatarId: state.avatar || 'leo', noBlink: true
    });

    roundRect(ctx, 10, 10, 152, 24, 9);
    ctx.fillStyle = 'rgba(28,25,23,0.78)'; ctx.fill();
    ctx.fillStyle = '#fef08a'; ctx.font = '900 10.5px system-ui, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(window.HH_DATA.LIFE_UPGRADES[0].tiers[homeLv].toUpperCase(), 20, 22);
  }

  function drawStoryPortrait(ctx, w, h, speaker, mood, tier, time, avatarId = 'leo') {
    const bgMap = {
      leo: ['#fef3c7', '#fde68a'], mom: ['#fce7f3', '#fbcfe8'], maya: ['#dbeafe', '#bfdbfe'],
      brokely: ['#ffedd5', '#fdba74'], boss: ['#312e81', '#7f1d1d'], narrator: ['#e7e5e4', '#d6d3d1']
    };
    const [b1, b2] = bgMap[speaker] || bgMap.narrator;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, b1); g.addColorStop(1, b2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    const bob = Math.sin(time * 4) * 3;
    const cx = w / 2, cy = h / 2 + 12 + bob;

    if (speaker === 'leo') {
      drawPlayer(ctx, { x: cx, y: cy + 8, vx: 0, speedNow: 0, holding: false, rush: 0, invuln: 0 }, tier, time, { scale: 1.95, avatarId, noBlink: true });
      return;
    }

    ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    if (speaker === 'brokely') {
      roundRect(ctx, -28, -28, 56, 52, 10); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(32, -2, 14, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
      ctx.fillStyle = '#78350f'; ctx.fillRect(-24, -22, 48, 10);
      drawMonsterEyes(ctx, -10, -2, 10, -2, false, true);
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.ellipse(0, 12, 10, 6 + Math.abs(Math.sin(time * 12)) * 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (speaker === 'boss') {
      roundRect(ctx, -28, 6, 56, 36, 12); ctx.fillStyle = '#1e1b4b'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8d2b0'; ctx.beginPath(); ctx.arc(0, -14, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#09090b'; ctx.fillRect(-28, -34, 56, 8); ctx.strokeRect(-28, -34, 56, 8);
      ctx.fillRect(-18, -62, 36, 28); ctx.strokeRect(-18, -62, 36, 28);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(-18, -40, 36, 6);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(9, -15, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = INK; ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-9, -15, 3, 0, Math.PI * 2); ctx.arc(9, -15, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -2, 9, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    } else if (speaker === 'mom' || speaker === 'maya') {
      const outfit = speaker === 'mom' ? '#be185d' : '#0284c7';
      const hair = speaker === 'mom' ? '#3f2e28' : '#1e1b4b';
      roundRect(ctx, -26, 8, 52, 36, 12); ctx.fillStyle = outfit; ctx.fill(); ctx.stroke();
      ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -14, 27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbd3a9'; ctx.beginPath(); ctx.arc(0, -12, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -20, 21, Math.PI, 0); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-7, -12, 3, 0, Math.PI * 2); ctx.arc(7, -12, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -5, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    } else {
      ctx.fillStyle = '#44403c'; roundRect(ctx, -18, -36, 36, 52, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#facc15'; for (let i = -24; i <= 0; i += 8) ctx.fillRect(-12, i, 24, 3);
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, 38); ctx.moveTo(-18, 38); ctx.lineTo(18, 38); ctx.stroke();
    }
    ctx.restore();
  }

  return {
    INK, roundRect, drawShadow, drawArena, drawPlayer, drawEnemy, drawEnemyTelegraphs, drawPickup, drawLifeDiorama, drawStoryPortrait
  };
})();
