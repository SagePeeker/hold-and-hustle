/* Two postgame floor mechanics. Time only advances with the combat simulation. */
'use strict';

window.HH_EXPANSION = (() => {
  const TAU = Math.PI * 2, INK = '#182734', MINT = '#98ffdd', CREAM = '#fff5c7', BRASS = '#f5ba54';
  const LINK_TIME = 5;

  function circle(ctx, x, y, radius, color, weight, fill) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (weight) { ctx.strokeStyle = color; ctx.lineWidth = weight; ctx.stroke(); }
  }

  function tag(ctx, x, y, text, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = INK;
    window.HH_ART.roundRect(ctx, -20, -9, 40, 18, 6);
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(text, 0, 4);
    ctx.restore();
  }

  function hand(ctx, d, holding, contrast) {
    ctx.save();
    ctx.translate(d.x, d.y);
    const tip = holding ? MINT : '#ff7340';
    const r = d.r;
    circle(ctx, 0, 0, r, '#77452899', 1.5, '#c0813a16');
    circle(ctx, 0, 0, r-6, '#77452877', 1);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(TAU/12);
      ctx.fillStyle = '#7548299f';
      ctx.fillRect(-1.5, -r, 3, i%3 ? 8 : 13);
    }
    // A spent hand turns into a thin dashed line until the next revolution.
    ctx.save();
    ctx.rotate(d.angle);
    if (d.cool > 0) {
      ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(r, 0);
      ctx.strokeStyle = '#623826a0'; ctx.lineWidth = 2; ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(12, -3); ctx.lineTo(r-24, -3); ctx.lineTo(r-17, -9);
      ctx.lineTo(r, 0); ctx.lineTo(r-17, 9); ctx.lineTo(r-24, 3); ctx.lineTo(12, 3);
      ctx.closePath();
      ctx.strokeStyle = INK; ctx.lineWidth = contrast ? 6 : 4; ctx.stroke();
      ctx.fillStyle = contrast ? CREAM : tip; ctx.fill();
      // Two curved chevrons show the direction even when the game is paused.
      if (d.speed < 0) ctx.scale(1,-1);
      for (let i=0; i<2; i++) {
        ctx.rotate(.21);
        ctx.beginPath(); ctx.moveTo(r-12, -4); ctx.lineTo(r-6, 2); ctx.lineTo(r, -4);
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = CREAM; ctx.lineWidth = 1.5; ctx.stroke();
      }
    }
    ctx.restore();
    circle(ctx, 0, 0, 14, INK, 2.5, BRASS);
    circle(ctx, 0, 0, 10, INK, 1.5, INK);
    if (d.cool > 0) {
      ctx.beginPath(); ctx.arc(0,0,9,-Math.PI/2,TAU*(1-d.cool/d.period)-Math.PI/2);
      ctx.strokeStyle = CREAM; ctx.lineWidth = 3; ctx.stroke();
    } else {
      ctx.fillStyle = CREAM; ctx.fillRect(-5,-5,3,10); ctx.fillRect(2,-5,3,10);
    }
    ctx.restore();
  }

  function star(ctx, s, target, time, contrast) {
    ctx.save();
    ctx.translate(s.x, s.y);
    if (!s.cool && !contrast) {
      const halo = ctx.createRadialGradient(0,0,3,0,0,39);
      halo.addColorStop(0,'#6afcddae'); halo.addColorStop(1,'#6afcdd00');
      ctx.fillStyle = halo; ctx.fillRect(-40,-40,80,80);
    }
    if (s.cool) ctx.globalAlpha = .38;
    circle(ctx, 0,0,19, target ? CREAM : MINT, target || contrast ? 3 : 1.6, INK);
    ctx.beginPath();
    const spin = Math.sin(time * 2.5) * .15;
    for (let i=0; i<10; i++) {
      const a = i*TAU/10 + spin, r = i%2 ? 7.6 : 16;
      ctx.lineTo(Math.sin(a)*r, -Math.cos(a)*r);
    }
    ctx.closePath();
    ctx.fillStyle = target ? BRASS : MINT;
    if (!s.cool) ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = CREAM; ctx.stroke();
    ctx.restore();
  }

  function create(def, { player:p, seg, popup, burst, gain }) {
    if (!def.dials && !def.tracks) return null;
    // All mutable timings are per-session, including in practice and rematches.
    const dials = (def.dials || []).map(d => ({
      ...d, angle: d.phase, cool: 0, period: TAU/Math.abs(d.speed) * .82
    }));
    const stars = (def.tracks || []).map(s => ({
      ...s, x: 210 + s.span*Math.sin(s.phase), cool: 0, touching: false
    }));
    let time = 0, linked = null, left = 0;
    function tick(dt) {
      time += dt;
      for (const d of dials) {
        d.angle = d.phase + time*d.speed;
        d.cool = Math.max(0, d.cool-dt);
        if (d.cool) continue;
        const dx = Math.cos(d.angle), dy = Math.sin(d.angle);
        if (seg(p.x,p.y,d.x+dx*14,d.y+dy*14,d.x+dx*d.r,d.y+dy*d.r) > p.r+4) continue;
        d.cool = d.period;
        if (p.holding) {
          p.rush = Math.max(0,p.rush-35);
          gain(42);
          burst(p.x,p.y,MINT,8,85);
          popup(p.x,p.y-47,'TIME BANKED!',MINT);
          window.HH_AUDIO?.sfxCalmBonus?.();
        } else if (p.dashTimer <= 0 && p.invuln <= 0) {
          p.rush = Math.min(100,p.rush+32);
          popup(p.x,p.y-47,'+32 RUSH', '#ffb099');
          window.HH_AUDIO?.sfxRushTick?.();
        }
      }
      if (linked && (left -= dt) <= 0) linked = null;
      for (const s of stars) {
        s.x = 210 + s.span*Math.sin(time*s.speed + s.phase);
        s.cool = Math.max(0,s.cool-dt);
        const inside = Math.hypot(p.x-s.x, p.y-s.y) < p.r+19;
        const entered = inside && !s.touching;
        s.touching = inside;
        if (!entered || s.cool || s === linked) continue;
        if (!linked) {
          linked = s;
          left = LINK_TIME;
          burst(p.x,p.y,MINT,6,58);
          popup(p.x,p.y-47,'1/2 • LINK IN 5s',MINT,12);
          window.HH_AUDIO?.sfxCoin?.();
        } else {
          linked.cool = s.cool = 6;
          linked = null;
          p.invuln = Math.max(p.invuln, 3);
          p.bubbleTime = 3;
          gain(55);
          burst(p.x,p.y,CREAM,13,110);
          popup(p.x,p.y-47,'SHIELD + FLEX',CREAM);
          window.HH_AUDIO?.sfxCalmBonus?.();
        }
      }
    }
    function draw(ctx) {
      const contrast = window.HH_ACCESS?.highContrast;
      const still = window.HH_ACCESS?.reduceMotion;
      ctx.save();
      ctx.lineJoin = ctx.lineCap = 'round';
      for (const d of dials) {
        hand(ctx,d,p.holding,contrast);
        if (!d.cool && Math.abs(d.y-p.y) < d.r+105) tag(ctx,d.x,d.y+24,'HOLD',CREAM);
      }
      for (const s of stars) {
        ctx.save();
        ctx.setLineDash([1,7]); ctx.strokeStyle = '#99fce4a8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(210-s.span,s.y); ctx.lineTo(210+s.span,s.y); ctx.stroke();
        ctx.restore();
        const target = linked && linked !== s && !s.cool;
        star(ctx,s,target,still ? 0 : time,contrast);
        if (target && Math.abs(s.y-p.y) < 370) tag(ctx,s.x,s.y+33,Math.ceil(left)+'s',CREAM);
        if (s === linked) tag(ctx,s.x,s.y+33,'1/2',MINT);
      }
      ctx.restore();
    }
    return { tick, draw };
  }

  return { create };
})();
