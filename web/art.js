/* Hold & Hustle • Illustrated treasury maps and ink characters */
'use strict';

window.HH_ART = (() => {
  const access = window.HH_ACCESS || {};
  const NIGHT = '#0e1925', IVORY = '#fff9e5', LEMON = '#ffdf64';
  const INK = '#192832';
  const DRAGON_INKS = ['#bd3e35','#7d2b37','#df6844','#ffd579'];
  const INK_SOFT = 'rgba(42, 33, 27, 0.55)';
  const PARCHMENT = '#efe6d2';
  const CREAM = '#f6efe0';
  const WALNUT = '#6f5038';
  const WALNUT_DK = '#4a3322';
  const TERRACOTTA = '#a85d40';
  const CRIMSON = '#b53324';
  const MARIGOLD = '#d9822b';
  const OCHRE = '#c9962b';
  const GOLD_SOFT = '#e8b949';
  const SAGE = '#4b7a5a';
  const SAGE_LT = '#7c9a72';
  const OLIVE = '#5f6f4c';
  const SERIF = 'Georgia, "Times New Roman", serif';
  const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

  // ---- Cached procedural paper-grain & watercolor wash pattern ----
  let paperPatternCache = null;
  let darkPaperCache = null;
  let specklePatternCache = null;

  function seededRand(seed) {
    let s = (seed >>> 0) || 1337;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makePaperPattern(ctx, isDark) {
    if (isDark && darkPaperCache) return darkPaperCache;
    if (!isDark && paperPatternCache) return paperPatternCache;
    try {
      const c = document.createElement('canvas');
      c.width = 160;
      c.height = 160;
      const p = c.getContext('2d');
      const rng = seededRand(isDark ? 9187 : 4242);

      // Subtle mottled watercolor blotches
      for (let i = 0; i < 26; i++) {
        const x = rng() * 160;
        const y = rng() * 160;
        const r = 14 + rng() * 34;
        const g = p.createRadialGradient(x, y, 2, x, y, r);
        const warm = i % 2 === 0;
        g.addColorStop(0, isDark
          ? (warm ? 'rgba(217, 155, 38, 0.045)' : 'rgba(235, 224, 200, 0.035)')
          : (warm ? 'rgba(138, 102, 66, 0.055)' : 'rgba(255, 250, 238, 0.08)'));
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        p.fillStyle = g;
        p.beginPath();
        p.arc(x, y, r, 0, Math.PI * 2);
        p.fill();
      }

      // Fine paper pulp speckles
      for (let i = 0; i < 420; i++) {
        const x = rng() * 160;
        const y = rng() * 160;
        const sz = rng() < 0.85 ? 1.1 : 1.9;
        p.fillStyle = isDark
          ? (rng() < 0.5 ? 'rgba(244, 236, 218, 0.045)' : 'rgba(15, 12, 10, 0.09)')
          : (rng() < 0.58 ? 'rgba(72, 54, 38, 0.055)' : 'rgba(255, 252, 244, 0.14)');
        p.fillRect(x, y, sz, sz);
      }

      // Delicate fibrous paper strokes
      p.lineWidth = 0.7;
      for (let i = 0; i < 36; i++) {
        const x = rng() * 160;
        const y = rng() * 160;
        const a = rng() * Math.PI * 2;
        const l = 5 + rng() * 10;
        p.strokeStyle = isDark ? 'rgba(239, 230, 210, 0.035)' : 'rgba(92, 71, 52, 0.045)';
        p.beginPath();
        p.moveTo(x, y);
        p.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        p.stroke();
      }

      const pat = ctx.createPattern(c, 'repeat');
      if (isDark) darkPaperCache = pat;
      else paperPatternCache = pat;
      return pat;
    } catch (_) {
      return null;
    }
  }

  function makeSpecklePattern(ctx) {
    if (specklePatternCache) return specklePatternCache;
    try {
      const c = document.createElement('canvas');
      c.width = 96;
      c.height = 96;
      const p = c.getContext('2d');
      const rng = seededRand(7070);
      for (let i = 0; i < 90; i++) {
        const x = rng() * 96, y = rng() * 96, r = 0.7 + rng() * 1.1;
        p.fillStyle = i % 2 === 0 ? 'rgba(42,33,27,0.065)' : 'rgba(255,250,240,0.08)';
        p.beginPath();
        p.arc(x, y, r, 0, Math.PI * 2);
        p.fill();
      }
      specklePatternCache = ctx.createPattern(c, 'repeat');
      return specklePatternCache;
    } catch (_) {
      return null;
    }
  }

  function applyPaperOverlay(ctx, x, y, w, h, isDark = false, alpha = 1) {
    const pat = makePaperPattern(ctx, isDark);
    if (!pat) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pat;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  // ---- Color harmonizer: softens bright flat colors into warm editorial watercolor hues ----
  function hexToRgb(hex) {
    if (!hex || typeof hex !== 'string' || hex[0] !== '#') return null;
    const h = hex.length === 4
      ? `${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex.slice(1, 7);
    if (h.length !== 6) return null;
    const n = parseInt(h, 16);
    if (Number.isNaN(n)) return null;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function mixHex(a, b, t) {
    const ra = hexToRgb(a), rb = hexToRgb(b);
    if (!ra || !rb) return a;
    const k = Math.max(0, Math.min(1, t));
    const r = Math.round(ra[0] + (rb[0] - ra[0]) * k);
    const g = Math.round(ra[1] + (rb[1] - ra[1]) * k);
    const bl = Math.round(ra[2] + (rb[2] - ra[2]) * k);
    return `rgb(${r},${g},${bl})`;
  }

  function editorializeAccent(hex) {
    return mixHex(hex, '#a85d40', 0.28);
  }

  // ---- Hand-inked geometry primitives ----
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function wobble(seed, i) {
    const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  function sketchLine(ctx, x1, y1, x2, y2, amp = 1.1, seed = 1) {
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const off = wobble(seed, 1) * amp;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx + nx * off, my + ny * off, x2, y2);
    ctx.stroke();
  }

  function sketchRoundRect(ctx, x, y, w, h, r = 8, amp = 0.85, seed = 3) {
    const rr = Math.min(r, w / 2, h / 2);
    const w1 = wobble(seed, 1) * amp;
    const w2 = wobble(seed, 2) * amp;
    const w3 = wobble(seed, 3) * amp;
    const w4 = wobble(seed, 4) * amp;
    ctx.beginPath();
    ctx.moveTo(x + rr, y + w1 * 0.35);
    ctx.quadraticCurveTo(x + w * 0.5, y + w1, x + w - rr, y - w2 * 0.3);
    ctx.quadraticCurveTo(x + w, y, x + w + w2 * 0.35, y + rr);
    ctx.quadraticCurveTo(x + w + w2, y + h * 0.5, x + w - w3 * 0.35, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h + w3 * 0.35);
    ctx.quadraticCurveTo(x + w * 0.5, y + h + w3, x + rr, y + h - w4 * 0.35);
    ctx.quadraticCurveTo(x, y + h, x + w4 * 0.35, y + h - rr);
    ctx.quadraticCurveTo(x + w4, y + h * 0.5, x - w1 * 0.35, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y + w1 * 0.35);
    ctx.closePath();
  }

  function drawShadow(ctx, x, y, rx, ry, alpha = 0.24) {
    ctx.save();
    ctx.fillStyle = `rgba(42, 33, 27, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWashHighlight(ctx, x, y, rx, ry, rot = -0.5, alpha = 0.26) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawInnerShadowArc(ctx, x, y, r, startA, endA, alpha = 0.16) {
    ctx.save();
    ctx.fillStyle = `rgba(42, 33, 27, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, startA, endA);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawStampTag(ctx, x, y, text, opts = {}) {
    const {
      bg = CREAM, fg = CRIMSON, border = CRIMSON,
      fontSize = 9.5, padX = 7, h = 17, rot = -0.025, serif = true, maxW = 140
    } = opts;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.font = `${serif ? '700' : '800'} ${fontSize}px ${serif ? SERIF : SANS}`;
    const tw = Math.min(maxW, ctx.measureText(text).width);
    const w = tw + padX * 2;
    drawShadow(ctx, 1, h / 2 + 1.5, w * 0.44, 3, 0.16);
    sketchRoundRect(ctx, -w / 2, -h / 2, w, h, 4, 0.55, text.length * 17);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = border;
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 0.6, maxW);
    ctx.restore();
  }

  // Highlight the same gameplay path against both paper and night backgrounds.
  // Broken edges signal a warning. Solid edges signal active danger.
  function signalStroke(ctx, active, color = active ? LEMON : IVORY, width = 3) {
    ctx.save();
    ctx.setLineDash(active ? [] : [10, 7]);
    ctx.strokeStyle = NIGHT; ctx.lineWidth = width + 4; ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
    ctx.restore();
  }

  function signalTag(ctx, x, y, text, active = false) {
    drawStampTag(ctx, x, y, text, {
      bg: active ? NIGHT : IVORY, fg: active ? LEMON : NIGHT, border: active ? LEMON : NIGHT,
      fontSize: 13, h: 21, rot: 0, serif: false
    });
  }

  function drawBrickWall(ctx, x, y, w, h, baseCol, mortarCol, isDark, seed = 1) {
    const rng = seededRand(seed);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    ctx.fillStyle = baseCol;
    ctx.fillRect(x, y, w, h);

    const bh = 14, bw = 28;
    for (let row = 0, yy = y; yy < y + h; row++, yy += bh) {
      const off = (row % 2) * (bw * 0.5);
      for (let xx = x - off; xx < x + w; xx += bw) {
        const rv = rng();
        if (rv < 0.13 && !isDark) ctx.fillStyle = TERRACOTTA;
        else if (rv < 0.28) ctx.fillStyle = isDark ? mixHex(baseCol, '#4a3d33', 0.45) : mixHex(baseCol, '#a39278', 0.5);
        else if (rv < 0.44) ctx.fillStyle = isDark ? mixHex(baseCol, '#1d1814', 0.3) : mixHex(baseCol, '#cfc1a6', 0.45);
        else continue;
        ctx.globalAlpha = rv < 0.13 ? 0.62 : 0.45;
        ctx.fillRect(xx + 1, yy + 1, bw - 2, bh - 2);
      }
      ctx.globalAlpha = isDark ? 0.28 : 0.34;
      ctx.strokeStyle = mortarCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x, yy);
      ctx.lineTo(x + w, yy);
      ctx.stroke();
      for (let xx = x - off; xx < x + w; xx += bw) {
        ctx.beginPath();
        ctx.moveTo(xx, yy);
        ctx.lineTo(xx, yy + bh);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawWoodPlanks(ctx, x, y, w, h, seed = 1) {
    ctx.save();
    sketchRoundRect(ctx, x, y, w, h, 8, 0.7, seed);
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#9a714e');
    g.addColorStop(0.55, WALNUT);
    g.addColorStop(1, WALNUT_DK);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(42, 33, 27, 0.32)';
    ctx.lineWidth = 1.1;
    for (let py = y + h * 0.33; py < y + h - 4; py += h * 0.33) {
      sketchLine(ctx, x + 2, py, x + w - 2, py, 0.7, seed + py);
    }
    ctx.strokeStyle = 'rgba(239, 230, 210, 0.16)';
    for (let i = 0; i < 4; i++) {
      sketchLine(ctx, x + 10, y + 7 + i * (h / 4), x + w - 12, y + 7 + i * (h / 4), 1.0, seed + i * 19);
    }
    ctx.restore();
    sketchRoundRect(ctx, x, y, w, h, 8, 0.7, seed);
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
  }

  function drawGrassTufts(ctx, x, y, dir, count, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const gx = x + (i - count / 2) * 5;
      const h = 6 + ((i * 7) % 5);
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.quadraticCurveTo(gx + dir * (3 + (i % 3)), y - h * 0.6, gx + dir * 2, y - h);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Outline-free soft painterly foliage cluster (echoes reel's depth separation!)
  function drawDistantFoliage(ctx, cx, cy, scale, colA, colB) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    const puffs = [
      [-26, 4, 18], [-12, -10, 22], [8, -14, 24], [26, -2, 19],
      [-2, 4, 20], [16, 8, 17], [-20, -2, 16]
    ];
    ctx.fillStyle = colA;
    for (const [px, py, pr] of puffs) {
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = colB;
    for (let i = 1; i < puffs.length; i += 2) {
      const [px, py, pr] = puffs[i];
      ctx.beginPath(); ctx.arc(px - 3, py - 4, pr * 0.62, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  const DARK_THEMES = ['arcade', 'relay', 'reef', 'aurora', 'crypto', 'algo', 'blackswan', 'orbital', 'server', 'launchpad', 'asteroid', 'casino', 'dyson', 'multiverse', 'cosmic'];
  const OUTDOOR_THEMES = ['skyport', 'dorm', 'store', 'cafe', 'rooftop', 'housing', 'mars', 'lunar', 'yacht', 'wallst'];

  // Procedural art has no atlas downloads. Rasterize only this floor, using
  // the canvas itself until its bitmap is ready. A late snapshot must not
  // replace a newer floor, including on a quick restart of the same level.
  let backdrop = null;
  function releaseArena() {
    if (!backdrop) return;
    if (backdrop.bitmap) backdrop.bitmap.close();
    else backdrop.canvas.width = backdrop.canvas.height = 0;
    backdrop = null;
  }

  function drawArena(ctx, level, time, worldW, vaultUnlocked = true) {
    const { height, theme } = level;
    const isDark = DARK_THEMES.includes(theme.propType);
    const accentCol = editorializeAccent(theme.accent);
    if (!backdrop || backdrop.level !== level || backdrop.worldW !== worldW ||
        backdrop.highContrast !== access.highContrast) {
      releaseArena();
      const canvas = document.createElement('canvas');
      // Cap the backing store, independent of the screen's device pixel ratio.
      const resolution = Math.min(1.5, Math.sqrt(1500000 / ((worldW + 96) * (height + 144))));
      canvas.width = Math.ceil((worldW + 96) * resolution);
      canvas.height = Math.ceil((height + 144) * resolution);
      const paper = canvas.getContext('2d', { alpha: false });
      paper.scale(canvas.width / (worldW + 96), canvas.height / (height + 144));
      paper.translate(48, 72);
      drawPaper(paper, level, worldW);
      const entry = backdrop = { level, worldW, canvas, highContrast: access.highContrast };
      if (typeof createImageBitmap === 'function') {
        createImageBitmap(canvas).then(bitmap => {
          if (backdrop !== entry) { bitmap.close(); return; }
          entry.bitmap = bitmap;
          canvas.width = canvas.height = 0;
        }).catch(() => {}); // Keep the canvas on older WebViews.
      }
    }
    ctx.drawImage(backdrop.bitmap || backdrop.canvas, -48, -72, worldW + 96, height + 144);
    if (theme.propType === 'clocktower' && !access.highContrast) {
      const tick = access.reduceMotion ? .4 : time * .38;
      for (let y = 68; y < height-40; y+=216) {
        drawGear(ctx, 13, y, 21, tick);
        drawGear(ctx, 407, y+82, 21, -tick);
      }
    }
    // Living ambient dust motes / warm embers / drifting sage leaves
    const moteT = time;
    ctx.save();
    const moteCount = access.reduceMotion || access.highContrast ? 0 : 12;
    for (let i = 0; i < moteCount; i++) {
      const seed = i * 97.3;
      const px = ((seed * 3.1) % (worldW - 60)) + 30 + Math.sin(moteT * 0.9 + i) * 10;
      const py = ((seed * 7.7 - moteT * (theme.propType === 'cafe' ? 22 : 12) + height * 4) % (height - 120)) + 52;
      if (OUTDOOR_THEMES.includes(theme.propType) && i % 3 === 0) {
        // tiny floating olive/ochre leaf speck
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(moteT * 0.9 + i);
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = i % 2 === 0 ? SAGE_LT : OCHRE;
        ctx.beginPath(); ctx.ellipse(0, 0, 4, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (isDark) {
        ctx.globalAlpha = 0.25 + Math.sin(moteT * 2.5 + i) * 0.14;
        ctx.fillStyle = i % 2 === 0 ? GOLD_SOFT : '#efe6d2';
        ctx.beginPath(); ctx.arc(px, py, 1.8 + (i % 2) * 0.8, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = accentCol;
        ctx.beginPath(); ctx.arc(px, py, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    // Payday Vault Sanctuary Doorway
    drawVault(ctx, worldW / 2, 74, access.reduceMotion ? 0 : time, level.isBoss, vaultUnlocked);

  }

  // All scenery is painted once per floor into the arena's bounded backing store.
  const STAGES = {
    garden: ['#f3e4bf', '#e7d1a8', '#247875', '#1d4650', '#d27d50'],
    city:   ['#f5ddae', '#ebc19d', '#2a777c', '#234457', '#a65843'],
    stars:  ['#405669', '#253f54', '#3a929b', '#183347', '#965782'],
    arcade: ['#543756', '#273a57', '#237a80', '#1e283f', '#b34249'],
    skyport:['#fae2af', '#e2b387', '#518998', '#21455a', '#b7553e'],
    reef:   ['#2f777f', '#195369', '#549b86', '#173945', '#bb5d52'],
    relay:  ['#394661', '#192f47', '#236887', '#122b41', '#914169'],
    clocktower: ['#f7dfb3', '#dca266', '#31726c', '#223d42', '#ba5936'],
    aurora: ['#344576', '#132d4b', '#2d8081', '#152344', '#985ca9']
  };
  function scene(theme) {
    if (STAGES[theme]) return theme;
    if (DARK_THEMES.includes(theme)) return 'stars';
    return OUTDOOR_THEMES.includes(theme) ? 'garden' : 'city';
  }

  function lozenge(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y-r); ctx.lineTo(x+r*0.62, y);
    ctx.lineTo(x, y+r); ctx.lineTo(x-r*0.62, y); ctx.closePath(); ctx.fill();
  }

  function drawGear(ctx, x, y, r, angle) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(angle); ctx.scale(r/24,r/24);
    ctx.fillStyle = '#cc793c'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i=0; i<12; i++) {
      ctx.rotate(Math.PI/6);
      ctx.lineTo(-5,-18); ctx.lineTo(-3,-24); ctx.lineTo(3,-24); ctx.lineTo(5,-18);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0,0,16,0,Math.PI*2);
    ctx.fillStyle = '#184146'; ctx.fill(); ctx.strokeStyle = '#ffcf78'; ctx.stroke();
    for (let i=0; i<6; i++) {
      ctx.rotate(Math.PI/3);
      ctx.fillStyle = '#e2a448'; ctx.fillRect(-2,0,4,16);
    }
    ctx.beginPath(); ctx.arc(0,0,7,0,Math.PI*2);
    ctx.fillStyle = '#ffdc8d'; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK; ctx.fillRect(-4,-1,8,2);
    ctx.restore();
  }

  function clockFace(ctx, x, y, r, angle) {
    ctx.save(); ctx.translate(x,y); ctx.scale(r/32,r/32);
    ctx.beginPath(); ctx.arc(0,0,32,0,Math.PI*2);
    ctx.fillStyle = '#ffe5a0'; ctx.fill();
    ctx.strokeStyle = '#251f27'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#24353a';
    for (let i=0; i<12; i++) {
      ctx.rotate(Math.PI/6);
      ctx.fillRect(-1.5,-28,3,i%3 ? 5 : 8);
    }
    ctx.beginPath(); ctx.moveTo(-12,-8); ctx.lineTo(0,0);
    ctx.lineTo(20*Math.sin(angle),-20*Math.cos(angle));
    ctx.strokeStyle = '#934019'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
    glint(ctx,0,0,6,INK);
    ctx.restore();
  }

  // Layered curtains are cached in the arena art and the two map thumbnails.
  function aurora(ctx, y, scale) {
    ctx.save(); ctx.translate(0,y); ctx.scale(scale,scale);
    for (let layer=0; layer<2; layer++) {
      const color = layer ? '#8cf5d0' : '#ca8df7';
      ctx.beginPath();
      for (let x=0; x<=424; x+=3) {
        const a = (x + 32*layer)/42;
        const h = Math.sin(a)*13 + Math.cos(a*1.8)*9 - x*.09 + layer*30;
        const top = h - 48 - Math.sin(a*3.5)*12 - Math.sin(x)*6;
        const ribbon = ctx.createLinearGradient(x,top,x,h);
        ribbon.addColorStop(0,color+'00'); ribbon.addColorStop(.7,color+'42'); ribbon.addColorStop(1,color+'bb');
        ctx.fillStyle = ribbon; ctx.fillRect(x,top,3.1,h-top);
        ctx.lineTo(x,h);
      }
      ctx.strokeStyle = color+'bf'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.restore();
  }

  function fir(ctx, x, y, height) {
    ctx.save(); ctx.translate(x,y); ctx.scale(height/60,height/60);
    ctx.fillStyle = '#0b233b'; ctx.fillRect(-2,-22,4,26);
    for (let i=0; i<3; i++) {
      const w = 20-i*4, v = -6-i*14;
      plate(ctx,[-w,v,0,v-26,w,v,0,v-4],i===2 ? '#247781' : '#135566',1.5);
      plate(ctx,[-w,v,0,v-26,5,v-19,1,v-20,-3,v-14,-3,v-18], '#d4f2eb',0);
    }
    ctx.restore();
  }

  const banners = new Map();
  function bonusBanner(id) {
    if (banners.has(id)) return banners.get(id);
    const canvas = document.createElement('canvas');
    canvas.width = 840; canvas.height = 300;
    const ctx = canvas.getContext('2d');
    ctx.scale(2,2); ctx.lineJoin = 'round';
    const clock = id === 13;
    const rng = seededRand(id*881);
    const sky = ctx.createLinearGradient(0,0,0,150);
    sky.addColorStop(0,clock ? '#27787e' : '#131c46');
    sky.addColorStop(.52,clock ? '#f4b367' : '#386388');
    sky.addColorStop(1,clock ? '#d35036' : '#7faaa6');
    ctx.fillStyle = sky; ctx.fillRect(0,0,420,150);
    if (!clock) {
      aurora(ctx,68,1);
      for (let i=0;i<80;i++) glint(ctx,rng()*420,rng()*86,1+rng()*1.5,IVORY);
    }
    for (const [radius, alpha] of [[42,.12],[36,.24],[30,1]]) {
      ctx.globalAlpha = alpha; ctx.fillStyle = clock ? '#fff3b5' : '#fef1d6';
      ctx.beginPath(); ctx.arc(141,62,radius,0,Math.PI*2); ctx.fill();
    }
    if (clock) {
      for (let z=0; z<3; z++) {
        const col = ['#91513f','#1d555a','#172f3d'][z];
        for (let x=-8;x<=425;x+=17) {
          const y = 74+z*26+rng()*24;
          ctx.fillStyle = col; ctx.fillRect(x,y,18,85);
          plate(ctx,[x-2,y,x+9,y-rng()*24,x+20,y],col,0);
          ctx.fillStyle = '#ffd379';
          for (let i=0;i<6;i++) if (rng()>.35) ctx.fillRect(x+3+(i%2)*7,y+4+Math.floor(i/2)*7,3,5);
        }
      }
      for (const [x,y,s] of [[41,77,.67],[277,85,.62],[209,68,1]]) {
        ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
        plate(ctx,[-30,-22,30,-22,30,116,-30,116],'#a9552e');
        plate(ctx,[-29,-20,18,-20,18,116,-29,116],'#e9a154',0);
        plate(ctx,[-34,-16,-10,-39,0,-62,10,-39,34,-16],'#24696d');
        plate(ctx,[0,-60,4,-37,22,-17,34,-17,10,-39],'#183844',0);
        for (const y of [-19,27]) {
          ctx.fillStyle = '#203e42'; ctx.fillRect(-34,y,68,8);
          ctx.fillStyle = '#fed487'; ctx.fillRect(-34,y+1,68,3);
        }
        for (const x of [-18,-4,10]) {
          ctx.fillStyle = '#813d30'; ctx.fillRect(x,39,7,52);
          ctx.fillStyle = '#ffdf8f'; ctx.fillRect(x,42,5,18);
        }
        clockFace(ctx,0,3,23,.7); glint(ctx,0,-58,6,IVORY);
        ctx.restore();
      }
      drawGear(ctx,48,19,35,.18);
      drawGear(ctx,249,144,31,.2);
    } else {
      for (const [x,y,r] of [[63,65,106],[305,54,116],[201,43,94],[106,87,85],[246,78,74]]) {
        plate(ctx,[x-r,155,x-r*.3,y+16,x,y,x+r*.22,y+11,x+r,155],'#485a86',1);
        plate(ctx,[x,y,x+r*.22,y+11,x+r,155,x+r*.3,142],'#192e56',0);
        plate(ctx,[x-r*.52,y+41,x-r*.3,y+16,x,y,x+r*.22,y+11,x+r*.39,y+31,
          x+r*.16,y+19,x+r*.22,y+33,x+r*.06,y+17,x-r*.05,y+29,x-r*.06,y+17],'#e5f2ef',0);
      }
      ctx.fillStyle = '#0e394d'; ctx.fillRect(0,124,420,26);
      for (let i=0; i<60; i++) {
        ctx.fillStyle = i%3 ? '#306879' : '#6faeaf';
        ctx.fillRect(rng()*419,126+rng()*23,rng()*25,1.5);
      }
      for (let i=0; i<12; i++) fir(ctx,(i<5 ? 0 : 104)+i*25,143+rng()*12,32+rng()*57);
    }
    const url = canvas.toDataURL();
    banners.set(id,url);
    return url;
  }

  function drawBorder(ctx, stage, height, colors, rng, right) {
    const [, , mid, deep, coral] = colors;
    const gold = '#efc47d';
    ctx.save();
    if (right) { ctx.translate(420, 0); ctx.scale(-1, 1); }
    // Stitch the long edges with brass piping and repeated cartographic ticks.
    ctx.fillStyle = deep; ctx.fillRect(0, 0, 14, height);
    ctx.fillStyle = gold; ctx.fillRect(11, 0, 2, height);
    for (let y = 0; y < height; y += 10) {
      ctx.fillStyle = mid;
      ctx.fillRect(2, y, y % 50 === 0 ? 7 : 4, 2);
    }
    for (let y = 64 + (right ? 74 : 0); y < height - 65; y += 168) {
      ctx.save(); ctx.translate(10, y);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      if (stage === 'clocktower') {
        ctx.fillStyle = deep; ctx.fillRect(-5,-85,13,170);
        ctx.fillStyle = gold; ctx.fillRect(2,-85,1,170);
        for (let i=-5;i<6;i++) ctx.fillRect(-2,i*16,8,4);
      } else if (stage === 'aurora') {
        fir(ctx,8,24,89);
        fir(ctx,23,42,54);
        glint(ctx,17,-67,6,'#9affdc');
      } else if (stage === 'arcade') {
        ctx.strokeStyle = gold; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(0,-44); ctx.lineTo(25,-37); ctx.lineTo(25,24); ctx.stroke();
        const glow = ctx.createRadialGradient(25, 0, 3, 25, 0, 54);
        glow.addColorStop(0,'#ffc55877'); glow.addColorStop(1,'#ff703300');
        ctx.fillStyle = glow; ctx.fillRect(-30,-54,110,108);
        ctx.fillStyle = deep; ctx.fillRect(18,-22,14,44);
        ctx.beginPath(); ctx.ellipse(25,0,13,18,0,0,Math.PI*2);
        ctx.fillStyle = '#cc5842'; ctx.fill(); ctx.strokeStyle = deep; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = '#f9ac56'; ctx.lineWidth = 1.2;
        for (const w of [5,9]) { ctx.beginPath(); ctx.ellipse(25,0,w,17,0,0,Math.PI*2); ctx.stroke(); }
        lozenge(ctx,25,0,7,'#ffdd94'); lozenge(ctx,25,27,8,gold);
      } else if (stage === 'garden' || stage === 'reef') {
        const foliage = stage === 'reef' ? [mid, '#62ab93', '#de976c', '#77b8ac'] : [deep, mid, '#5b9476', '#8bb38a'];
        ctx.strokeStyle = deep; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0,-70); ctx.bezierCurveTo(16,-15,-5,20,15,79); ctx.stroke();
        for (let i=0; i<11; i++) {
          ctx.save(); ctx.translate(2 + rng()*5, (i-5)*12);
          ctx.rotate((i % 2 ? -1 : 1) * (0.28 + rng()*0.9));
          const w = 14 + rng()*25;
          ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(w*.54,-12,w,0);
          ctx.quadraticCurveTo(w*.54,12,0,0);
          ctx.fillStyle = foliage[i%4]; ctx.fill();
          ctx.strokeStyle = deep; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.strokeStyle = '#f7df9e8a'; ctx.lineWidth = 1; ctx.beginPath();
          ctx.moveTo(0,0); ctx.lineTo(w*.77,0); ctx.stroke();
          ctx.restore();
        }
        for (const [x,dy] of [[9,0],[21,6],[13,13]]) {
          ctx.fillStyle = '#e3a252'; ctx.beginPath(); ctx.arc(x,dy,4,0,Math.PI*2); ctx.fill();
        }
      } else if (stage === 'city' || stage === 'skyport') {
        ctx.fillStyle = mid; ctx.fillRect(0,-35,12,70);
        ctx.fillStyle = deep; ctx.fillRect(0,-32,9,64);
        ctx.fillStyle = gold; ctx.fillRect(1,-27,3,54);
        for (const v of [-33,26]) {
          ctx.fillStyle = deep; ctx.fillRect(0,v,17,8);
          ctx.fillStyle = gold; ctx.fillRect(0,v+1,17,2);
        }
        ctx.fillStyle = deep;
        ctx.beginPath(); ctx.moveTo(9,-18); ctx.lineTo(39,-18); ctx.lineTo(36,25);
        ctx.lineTo(24,15); ctx.lineTo(12,25); ctx.closePath(); ctx.fill();
        ctx.fillStyle = stage === 'skyport' ? coral : mid; ctx.fillRect(13,-15,22,29);
        lozenge(ctx,24,0,10,gold); lozenge(ctx,24,0,6,deep);
      } else {
        const radius = 12 + rng()*18;
        ctx.fillStyle = deep; ctx.beginPath(); ctx.arc(5,0,radius,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = stage === 'relay' ? '#9473a4' : '#679ead';
        ctx.beginPath(); ctx.arc(5,-1,radius*.88,0,Math.PI*2); ctx.fill();
        ctx.strokeStyle = gold; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(5,0,radius*1.52,radius*.37,-.47,0,Math.PI*2); ctx.stroke();
        lozenge(ctx,23,-45,6,gold);
        lozenge(ctx,36,-56,3,CREAM);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPaper(ctx, level, worldW) {
    const { height: h, theme } = level, cx = worldW/2;
    const stage = scene(theme.propType), colors = STAGES[stage];
    const [pale, warm, mid, deep, coral] = colors;
    const night = ['stars','arcade','relay','reef','aurora'].includes(stage);
    const rng = seededRand((level.id || 1)*991 + (level.wave || 0)*131);
    const gold = '#f5c96f', ivory = '#fff1c8';
    ctx.fillStyle = deep; ctx.fillRect(-48,-72,worldW+96,h+144);
    const wash = ctx.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,warm); wash.addColorStop(0.45,pale); wash.addColorStop(1,warm);
    ctx.fillStyle = wash; ctx.fillRect(0,0,worldW,h);
    ctx.save();
    ctx.beginPath(); ctx.rect(0,0,worldW,h+72); ctx.clip();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // Broad tinted pools and fine contours on a surveyor's map.
    for (let i=0; i<19; i++) {
      const x=rng()*worldW, y=rng()*h, r=70+rng()*88;
      const cloud = ctx.createRadialGradient(x,y,3,x,y,r);
      cloud.addColorStop(0,(i%3 ? mid : coral) + (night ? '55':'27'));
      cloud.addColorStop(1,deep+'00');
      ctx.fillStyle = cloud; ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    ctx.save();
    ctx.globalAlpha = night ? .13 : .105;
    ctx.strokeStyle = night ? ivory : deep; ctx.lineWidth = 1;
    for (let x=0; x<worldW; x+=35) sketchLine(ctx,x,0,x,h,2,x);
    for (let y=0; y<h; y+=35) sketchLine(ctx,0,y,worldW,y,2,y);
    ctx.lineWidth = 1.4;
    for(let j=0; j<6; j++) {
      ctx.save(); ctx.translate(j%2 ? 424:-4, 50+j*(h-100)/5);
      if (j%2) ctx.scale(-1,1);
      for(let i=1; i<10; i++) {
        const w=i*13;
        ctx.beginPath(); ctx.moveTo(-10,-w*.89);
        ctx.bezierCurveTo(w,-w*1.1,w*.38,-w*.3,w*.82,-6);
        ctx.bezierCurveTo(w*1.42,w*.55,w*.15,w*.34,-4,w); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    if (night) {
      if (stage === 'aurora') {
        ctx.save(); ctx.globalAlpha = .65;
        for (let y=105;y<h;y+=315) aurora(ctx,y,1);
        ctx.restore();
      }
      for(let i=0; i<165; i++) {
        const x=20+rng()*380, y=40+rng()*(h-80);
        if (stage==='reef') {
          ctx.strokeStyle='#95e1da55'; ctx.lineWidth=1;
          ctx.beginPath(); ctx.arc(x,y,rng()*6+1,0,2*Math.PI); ctx.stroke();
        } else lozenge(ctx,x,y,i%9===0 ? 4:1.7,'#fce4a077');
      }
    }
    const edge = ctx.createLinearGradient(0,0,worldW,0);
    edge.addColorStop(0,deep+'88'); edge.addColorStop(.23,deep+'00');
    edge.addColorStop(.77,deep+'00'); edge.addColorStop(1,deep+'88');
    ctx.fillStyle=edge; ctx.fillRect(0,0,worldW,h);

    // A skyline beyond the launch platform. The edge rises on either side,
    // leaving space to read the player's silhouette against the sunset.
    ctx.save();
    ctx.translate(cx,h);
    const sun=ctx.createRadialGradient(0,-44,28,0,-44,150);
    sun.addColorStop(0,'#ffd5698f'); sun.addColorStop(1,'#ffd56900');
    ctx.fillStyle=sun; ctx.fillRect(-160,-194,320,320);
    if(stage === 'skyport' || stage === 'garden') {
      for(let i=0;i<12;i++) {
        const x=(i%2 ? -1:1)*(110+rng()*115), y=-50-rng()*94;
        ctx.fillStyle='#fff4d445';
        ctx.beginPath(); ctx.ellipse(x,y,25+rng()*35,4+rng()*7,0,0,Math.PI*2); ctx.fill();
      }
    }
    for(let z=0;z<3;z++) {
      const col=[mid,deep,'#122f38'][z];
      ctx.globalAlpha = [.42,.68,1][z];
      ctx.fillStyle=col;
      for(let x=-216; x<216; x+=15) {
        const y=18+z*21-(.5+rng()*.55)*Math.abs(x)*.69;
        const top=Math.floor(y);
        if(stage === 'aurora') {
          fir(ctx,x,top+107,105);
        } else if(stage === 'garden' || stage === 'skyport' || stage === 'reef') {
          ctx.beginPath(); ctx.arc(x,top+10,21,0,Math.PI*2); ctx.fill();
          ctx.fillRect(x-15,top+10,30,166);
          if (stage==='reef' && z===1) {
            ctx.strokeStyle=coral; ctx.lineWidth=3;
            ctx.beginPath(); ctx.moveTo(x,top+5); ctx.lineTo(x-5,top-17);
            ctx.lineTo(x+1,top-26); ctx.moveTo(x-5,top-17); ctx.lineTo(x-10,top-22); ctx.stroke();
          }
        } else {
          ctx.fillRect(x,top,16,220); ctx.fillRect(x+4,top-7,7,7);
          if (rng()<.32) ctx.fillRect(x+6,top-18,2,12);
          ctx.fillStyle = gold;
          for(let k=0;k<6;k++) if(rng()<.6) ctx.fillRect(x+(k%2)*6+3,top+5+Math.floor(k/2)*7,3,3);
          ctx.fillStyle = col;
        }
      }
    }
    ctx.restore();

    // Map compass etched around the start and finish.
    for(const y of [74,h-72]) {
      ctx.save(); ctx.translate(cx,y);
      ctx.globalAlpha = night ? .5:.34;
      ctx.strokeStyle = night ? gold : deep;
      for(const r of [48,54,61]) { ctx.lineWidth=r===54 ? 2:1; ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.stroke(); }
      ctx.fillStyle = night ? gold : deep;
      for(let i=0;i<32;i++) {
        ctx.rotate(Math.PI/16);
        if(i%4 === 0) {
          ctx.beginPath();ctx.moveTo(-6,-38);ctx.lineTo(0,i%8===0?-74:-59);ctx.lineTo(6,-38);ctx.closePath();ctx.fill();
        } else ctx.fillRect(-1,-58,2,5);
      }
      ctx.restore();
    }
    ctx.strokeStyle=night ? '#f5ce7a66':'#67451d55'; ctx.lineWidth=2;
    ctx.setLineDash([5,10]); sketchLine(ctx,cx,136,cx,h-135,2,9); ctx.setLineDash([]);
    drawBorder(ctx,stage,h,colors,rng,false);
    drawBorder(ctx,stage,h,colors,rng,true);
    applyPaperOverlay(ctx,0,0,worldW,h,night,1);
    ctx.fillStyle=deep;
    ctx.fillRect(0,0,worldW,13); ctx.fillRect(0,h-13,worldW,90);
    ctx.fillStyle=gold;
    ctx.fillRect(12,11,worldW-24,2); ctx.fillRect(12,h-13,worldW-24,2);
    ctx.restore();

    // Quiet the detailed map, leaving obstacles, safe zones and enemies at full contrast.
    if (access.highContrast) {
      ctx.fillStyle = night ? 'rgba(14,25,37,0.48)' : 'rgba(255,249,229,0.52)';
      ctx.fillRect(0, 0, worldW, h);
    }
    for(const cz of level.chillZones || []) {
      ctx.save(); ctx.translate(cz.x,cz.y);
      const w=cz.w, t=cz.h;
      drawShadow(ctx,1,t/2,w*.49,5,.23);
      sketchRoundRect(ctx,-w/2,-t/2,w,t,8);
      ctx.fillStyle='#1d716d';ctx.fill();ctx.lineWidth=2.6;ctx.strokeStyle=INK;ctx.stroke();
      ctx.strokeStyle='#98d6aa';ctx.lineWidth=1.6;ctx.setLineDash([5,3]);
      ctx.strokeRect(-w/2+5,-t/2+5,w-10,t-10);ctx.setLineDash([]);
      for(let i=-1;i<=1;i++) lozenge(ctx,i*16,7,12-Math.abs(i)*4,'#9dc990');
      for(const x of [-1,1]) for(const y of [-1,1]) lozenge(ctx,x*(w/2-8),y*(t/2-8),4,gold);
      drawStampTag(ctx,0,-t/2+12,'CHILL · '+cz.label,{bg:deep,fg:ivory,border:'#92d7b9',maxW:w-22,fontSize:9.5,h:16,rot:0});
      ctx.restore();
    }
    for(const [idx,ob] of (level.obstacles || []).entries()) {
      ctx.save();ctx.translate(ob.x,ob.y);
      const {w,h:t}=ob;
      const band = idx%2===0 ? deep : '#184348';
      drawShadow(ctx,w/2+3,t+5,w*.52,7,.30);
      sketchRoundRect(ctx,0,2,w,t,6);
      ctx.fillStyle=band;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=2.6;ctx.stroke();
      const lid=ctx.createLinearGradient(0,-3,0,t);
      lid.addColorStop(0,'#ffebb1');lid.addColorStop(.12,'#eabb70');lid.addColorStop(.25,coral);lid.addColorStop(1,band);
      sketchRoundRect(ctx,0,-3,w,t-3,5);
      ctx.fillStyle=lid;ctx.fill();ctx.stroke();
      for(const x of [6,w-12]) {
        ctx.fillStyle='#d29c52';ctx.fillRect(x,-3,6,t+3);
        ctx.lineWidth=1.4;ctx.strokeRect(x,-3,6,t+3);
        ctx.fillStyle=ivory;ctx.fillRect(x+1,-2,4,2);
        ctx.fillStyle=INK;ctx.fillRect(x+2,t-5,2,2);
      }
      if(ob.label) drawStampTag(ctx,w/2,(t-4)/2,ob.label,{
        bg:band,fg:ivory,border:'#f1bd71',fontSize:10.5,padX:4,h:16,rot:0,serif:true,maxW:Math.max(24,w-34)
      });
      ctx.restore();
    }
  }

  function drawVault(ctx, x, y, time, isBoss, unlocked) {
    ctx.save();
    ctx.translate(x, y);

    // Warm golden lantern sanctum halo
    const glowR = 64 + Math.sin(time * 3.1) * 5;
    const g = ctx.createRadialGradient(0, 2, 10, 0, 2, glowR);
    if (unlocked) {
      g.addColorStop(0, 'rgba(232, 185, 73, 0.56)');
      g.addColorStop(0.55, 'rgba(217, 130, 43, 0.2)');
      g.addColorStop(1, 'rgba(217, 130, 43, 0)');
    } else {
      g.addColorStop(0, 'rgba(181, 51, 36, 0.48)');
      g.addColorStop(0.6, 'rgba(181, 51, 36, 0.16)');
      g.addColorStop(1, 'rgba(181, 51, 36, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 2, glowR, 0, Math.PI * 2); ctx.fill();

    drawShadow(ctx, 0, 30, 50, 9, 0.26);

    // Warm arch doorway frame behind vault
    sketchRoundRect(ctx, -48, -30, 96, 60, 12, 0.7, 77);
    ctx.fillStyle = unlocked ? '#a67b41' : '#574e47';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Inner vault brass/slate plate
    sketchRoundRect(ctx, -41, -23, 82, 46, 9, 0.55, 78);
    const pg = ctx.createLinearGradient(0, -23, 0, 23);
    if (unlocked) {
      pg.addColorStop(0, '#f0cc6c');
      pg.addColorStop(1, '#c9962b');
    } else {
      pg.addColorStop(0, '#857d75');
      pg.addColorStop(1, '#574e47');
    }
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Hand-inked spinning spoked wheel
    ctx.save();
    ctx.rotate(unlocked ? time * 0.7 : 0);
    ctx.fillStyle = unlocked ? '#f6e2a1' : '#9c948b';
    ctx.beginPath(); ctx.arc(0, 0, 16.5, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.1; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, 13); ctx.stroke();
    }
    ctx.fillStyle = unlocked ? MARIGOLD : '#574e47';
    ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Corner rivets
    ctx.fillStyle = INK;
    for (const [rx, ry] of [[-35, -17], [35, -17], [-35, 17], [35, 17]]) {
      ctx.beginPath(); ctx.arc(rx, ry, 2, 0, Math.PI * 2); ctx.fill();
    }

    // Rubber-stamped header plaque
    drawStampTag(ctx, 0, -35, isBoss ? (unlocked ? 'CLAIM CROWN' : 'SEALED • FLEX!') : 'PAYDAY VAULT', {
      bg: unlocked ? '#3a6147' : CRIMSON,
      fg: CREAM,
      border: INK,
      fontSize: 9.2,
      padX: 9,
      h: 18,
      rot: -0.015,
      serif: true
    });
    ctx.restore();
  }

  // ---- Editorial Storybook Player (6 avatars, stepped micro-pose, squash/stretch, Zen arc, ghosts) ----
  function drawPlayer(ctx, p, tier, time, opts = {}) {
    const still = access.reduceMotion;
    if (still) time = 0;
    const avatarId = opts.avatarId || 'leo';
    const scale = opts.scale || 1;
    const cardboard = !!opts.cardboard;
    const dripTier = opts.dripTier || 0;
    const isMoving = p.speedNow > 12;
    const stepT = Math.floor(time * 10) / 10; // charming ~10fps stepped pose rhythm for micro-sway!

    // Draw dash smear afterimages behind player (in world coordinates!)
    if (!still && Array.isArray(p.ghosts) && p.ghosts.length > 0 && !cardboard) {
      for (const gh of p.ghosts) {
        const a = Math.max(0, gh.life / gh.maxLife) * 0.32;
        ctx.save();
        ctx.translate(gh.x, gh.y);
        ctx.globalAlpha = a;
        ctx.fillStyle = avatarId === 'nova' ? '#6d98b0' : '#c9962b';
        ctx.beginPath(); ctx.ellipse(0, -2, 12, 18, gh.lean || 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    const bob = isMoving ? Math.abs(Math.sin(time * (p.isRushing ? 17 : 9.5))) * 4 : Math.sin(stepT * 3.2) * 1.1;
    const sx = p.sx != null ? p.sx : (p.holding ? 1.1 : 1);
    const sy = p.sy != null ? p.sy : (p.holding ? 0.91 : 1);
    const lean = p.lean != null ? p.lean : Math.max(-0.18, Math.min(0.18, (p.vx || 0) * 0.0009));

    const avColors = {
      leo:  { skin: '#ffce92', hair: '#442e31', outfit: '#117779', sash: '#e95239', patch: '#ffc660' },
      maya: { skin: '#d8a67e', hair: '#2e2938', outfit: '#4b6b7a', sash: '#c9962b', patch: '#e6d8be' },
      chai: { skin: '#f2ead9', hair: '#2a211b', outfit: '#4b7a5a', sash: '#d9822b', patch: '#d6e3cf' },
      raja: { skin: '#c48b60', hair: '#2a211b', outfit: '#8c4a32', sash: '#e8b949', patch: '#e3c9a6' },
      nova: { skin: '#e8bfa0', hair: '#574263', outfit: '#3f3d56', sash: '#d9822b', patch: '#a3b5c4' },
      rex:  { skin: '#9a6842', hair: '#d99b26', outfit: '#3d332c', sash: '#b53324', patch: '#c9962b' }
    };
    const ac = avColors[avatarId] || avColors.leo;
    const bodyCol = (!cardboard && tier.level >= 7) ? mixHex(tier.outfit, '#6f5c4a', 0.28) : ac.outfit;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(scale, scale);
    ctx.lineJoin='round'; ctx.lineCap='round';

    // Grounded elliptical contact shadow
    drawShadow(ctx, 0, 18.5, p.holding ? 17 : 15, 5.8, p.holding ? 0.3 : 0.22);

    // Status Tier warm editorial aura (soft watercolor halo, never blinding neon!)
    if (!cardboard && (tier.aura || dripTier >= 2)) {
      const auraCol = avatarId === 'nova' ? '#6b9ab0' : avatarId === 'chai' ? SAGE_LT : mixHex(tier.aura || GOLD_SOFT, '#e8b949', 0.5);
      const ar = 24 + tier.glow * 10 + Math.sin(stepT * 4) * 2.5;
      ctx.save();
      const ag = ctx.createRadialGradient(0, -2, 8, 0, -2, ar);
      ag.addColorStop(0, auraCol);
      ag.addColorStop(1, 'rgba(232,185,73,0)');
      ctx.globalAlpha = 0.24 + tier.glow * 0.16;
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(0, -2, ar, 0, Math.PI * 2); ctx.fill();
      if (tier.level >= 8 && !still && !access.highContrast) {
        const orbs = tier.level === 10 ? 3 : 2;
        for (let i = 0; i < orbs; i++) {
          const ang = time * 2.1 + (i * Math.PI * 2) / orbs;
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = GOLD_SOFT;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(Math.cos(ang) * 28, Math.sin(ang) * 16 - 4, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Brushed calligraphic Zen HOLD ring + diegetic Zen meter arc
    if (p.holding) {
      const perfect = !!p.perfectHold;
      const zenFrac = Math.max(0, Math.min(1, (p.zen != null ? p.zen : 100) / 100));
      ctx.save();
      ctx.fillStyle = perfect ? 'rgba(217, 155, 38, 0.2)' : 'rgba(75, 122, 90, 0.18)';
      ctx.beginPath(); ctx.arc(0, -1, 27 + Math.sin(time * 7) * 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = access.highContrast ? NIGHT : 'rgba(42,33,27,0.22)';
      ctx.lineWidth = access.highContrast ? 7.5 : 3.2;
      ctx.beginPath(); ctx.arc(0, -1, 28, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = perfect ? GOLD_SOFT : (zenFrac < 0.3 ? CRIMSON : SAGE);
      if (access.highContrast) ctx.strokeStyle = perfect ? LEMON : IVORY;
      ctx.lineWidth = perfect ? 4.2 : 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -1, 28, -Math.PI / 2, -Math.PI / 2 + (perfect ? Math.max(0, p.perfectHoldTimer / 0.48) : zenFrac) * Math.PI * 2);
      ctx.stroke();
      if (perfect) {
        if (access.highContrast) signalTag(ctx, 0, -46, 'PARRY!', true);
        else drawStampTag(ctx, 0, -46, 'PARRY!', {
          bg: '#f6e2a1', fg: INK, border: MARIGOLD, fontSize: 8.5, padX: 6, h: 14, rot: -0.04, serif: true
        });
      } else if (access.highContrast && zenFrac < 0.3) signalTag(ctx, 0, -46, 'ZEN LOW');
      ctx.restore();
    } else if (p.zenBroken) {
      ctx.save();
      ctx.strokeStyle = 'rgba(181, 51, 36, 0.55)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(0, -1, 24, 0, Math.PI * 2); ctx.stroke();
      if (access.highContrast) { ctx.setLineDash([]); signalTag(ctx, 0, -46, 'RECHARGE'); }
      ctx.restore();
    }

    // Flex Charge brass ring around feet/body
    if (opts.showRing && p.flexCharge > 0) {
      ctx.save();
      const ready = p.flexCharge >= 100;
      ctx.strokeStyle = ready ? GOLD_SOFT : '#6f8ea0';
      ctx.lineWidth = ready ? 3.8 : 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 2, 23, -Math.PI / 2, -Math.PI / 2 + (Math.min(100, p.flexCharge) / 100) * Math.PI * 2);
      if (access.highContrast) signalStroke(ctx, true, ready ? LEMON : '#8ce5ef', ready ? 3.5 : 2.5);
      else ctx.stroke();
      ctx.restore();
    }

    if (p.invuln > 0 && !opts.noBlink) {
      if (still || access.highContrast) {
        // A steady shield keeps the invulnerability state visible without flicker.
        ctx.save(); ctx.translate(21, -22);
        ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(9, -6);
        ctx.quadraticCurveTo(9, 6, 0, 11); ctx.quadraticCurveTo(-9, 6, -9, -6); ctx.closePath();
        ctx.fillStyle = '#8ce5ef'; ctx.fill(); signalStroke(ctx, true, IVORY, 1.6);
        ctx.fillStyle = NIGHT; ctx.fillRect(-1.5, -5, 3, 10);
        ctx.restore();
      } else if (Math.floor(time * 16) % 2 === 0) ctx.globalAlpha = 0.72;
    }

    ctx.translate(0, -bob);
    ctx.rotate(lean);
    ctx.scale(sx, sy);

    const footSwing = isMoving ? Math.sin(time * (p.isRushing ? 17 : 9.5)) * 4.5 : 0;
    const armSwing = isMoving ? Math.sin(time * (p.isRushing ? 17 : 9.5)) * 0.25 : Math.sin(stepT * 3.2) * 0.06;

    // Cloth streams away from the direction of travel.
    if (!cardboard) {
      ctx.save(); ctx.scale(p.facing === -1 ? -1 : 1,1);
      const tail = isMoving ? 31 : 22;
      const flutter = 3*Math.sin(stepT * 8) + (isMoving ? -6 : 1);
      ctx.fillStyle=ac.sash;ctx.strokeStyle=INK;ctx.lineWidth=1.7;
      ctx.beginPath();ctx.moveTo(-6,-5);
      ctx.quadraticCurveTo(-18,-10,-tail,-2+flutter);
      ctx.lineTo(-tail+5,1+flutter);ctx.lineTo(-tail+1,6+flutter);
      ctx.quadraticCurveTo(-17,-1,-7,3);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-tail+8,flutter);ctx.lineTo(-tail+9,flutter+3);
      ctx.strokeStyle='#ffd376';ctx.stroke();ctx.restore();
    }

    // Minimalist rounded shoes / feet
    ctx.fillStyle = tier.level >= 6 ? '#3a2d25' : '#b88b58';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.ellipse(-5.5, 16 + footSwing * 0.45, 5.2, 3.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(5.5, 16 - footSwing * 0.45, 5.2, 3.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Little rounded legs/trousers peek
    if (!cardboard) {
      ctx.fillStyle = '#4a433d';
      ctx.fillRect(-7.5, 10, 5.2, 5.5); ctx.strokeRect(-7.5, 10, 5.2, 5.5);
      ctx.fillRect(2.3, 10, 5.2, 5.5); ctx.strokeRect(2.3, 10, 5.2, 5.5);
    }

    // Body: Corrugated cardboard box loss costume OR stitched editorial jacket!
    if (cardboard) {
      sketchRoundRect(ctx, -17, -6, 34, 24, 3, 0.7, 91);
      ctx.fillStyle = '#b98f5e'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
      // Flaps & kraft tape
      ctx.fillStyle = '#caa373';
      ctx.beginPath(); ctx.moveTo(-17, -6); ctx.lineTo(-22, -13); ctx.lineTo(-3, -10); ctx.lineTo(-3, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(17, -6); ctx.lineTo(22, -13); ctx.lineTo(3, -10); ctx.lineTo(3, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dfd0b3';
      ctx.fillRect(-5, -6, 10, 8);
      ctx.fillStyle = CRIMSON;
      ctx.font = `700 7.2px ${SERIF}`; ctx.textAlign = 'center';
      ctx.fillText('BROKE', 0, 9.5);
    } else {
      // Swinging simple storybook arms
      ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.fillStyle = mixHex(bodyCol, '#2a211b', 0.1);
      ctx.save(); ctx.translate(-12, -1); ctx.rotate(armSwing + (p.holding ? 0.35 : 0));
      roundRect(ctx, -4, 0, 7.2, 13, 3.6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ac.skin; ctx.beginPath(); ctx.arc(-0.4, 13.5, 3.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.translate(12, -1); ctx.rotate(-armSwing + (p.holding ? -0.35 : 0));
      ctx.fillStyle = mixHex(bodyCol, '#2a211b', 0.1);
      roundRect(ctx, -3.2, 0, 7.2, 13, 3.6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ac.skin; ctx.beginPath(); ctx.arc(0.4, 13.5, 3.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Main torso coat/kurta/hoodie with soft ink-wash inner shading
      sketchRoundRect(ctx, -12.5, -4, 25, 19, 8, 0.65, 14);
      ctx.fillStyle = bodyCol; ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(42, 33, 27, 0.16)';
      ctx.fillRect(3, -5, 11, 22);
      ctx.fillStyle = 'rgba(246, 239, 224, 0.15)';
      ctx.fillRect(-13, -5, 8, 20);
      // Center button placket
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(0, 14); ctx.stroke();
      ctx.fillStyle = CREAM;
      ctx.beginPath(); ctx.arc(0, 4, 1.3, 0, Math.PI * 2); ctx.arc(0, 9, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      sketchRoundRect(ctx, -12.5, -4, 25, 19, 8, 0.65, 14);
      ctx.lineWidth = 2.1; ctx.strokeStyle = INK; ctx.stroke();

      // Signature stitched front pocket (charming editorial detail!)
      ctx.fillStyle = ac.patch;
      ctx.lineWidth = 1.3;
      ctx.fillRect(3, 5, 6.2, 5.5);
      ctx.strokeRect(3, 5, 6.2, 5.5);

      // Draped woven sash/scarf on shoulder (evolves visually with avatar/status!)
      const scarfWave = Math.sin(stepT * 5.2) * 1.4;
      ctx.fillStyle = tier.level >= 9 ? GOLD_SOFT : ac.sash;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(-4, -4);
      ctx.lineTo(-3 + scarfWave * 0.4, 9);
      ctx.lineTo(-9 + scarfWave * 0.4, 8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Subtle cross-weave lines on scarf
      ctx.strokeStyle = 'rgba(246, 239, 224, 0.45)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-8.5, 0); ctx.lineTo(-4, 0);
      ctx.moveTo(-8.5, 4); ctx.lineTo(-4, 4);
      ctx.stroke();
    }

    if (!cardboard) {
      ctx.fillStyle=ac.sash;ctx.strokeStyle=INK;ctx.lineWidth=1.4;
      roundRect(ctx,-11,-5,22,7,3.5);ctx.fill();ctx.stroke();
      lozenge(ctx,6,0,3,'#ffd67b');
    }
    // Back hair / Panda ears / Bull horns
    ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    if (avatarId === 'maya') {
      ctx.fillStyle = ac.hair;
      ctx.beginPath(); ctx.arc(0, -14.5, 15.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (avatarId === 'chai') {
      ctx.fillStyle = '#2a211b';
      ctx.beginPath(); ctx.arc(-9.5, -24, 4.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(9.5, -24, 4.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (avatarId === 'rex') {
      ctx.fillStyle = '#d9b56c';
      ctx.beginPath(); ctx.moveTo(-9, -20); ctx.quadraticCurveTo(-20, -28, -14, -33); ctx.quadraticCurveTo(-9, -26, -5, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, -20); ctx.quadraticCurveTo(20, -28, 14, -33); ctx.quadraticCurveTo(9, -26, 5, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Little rounded ears (storybook minimalist charm!)
    if (avatarId !== 'chai') {
      ctx.fillStyle = ac.skin;
      ctx.beginPath(); ctx.arc(-11.8, -13, 2.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(11.8, -13, 2.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.save();
    if (!cardboard) {ctx.translate(0,.55); ctx.scale(1.12,1.1);}
    // Head (slightly squat rounded egg shape)
    ctx.fillStyle = ac.skin;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -14, 12.2, 12.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Soft cheek/chin ink wash shadow
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(138, 92, 62, 0.14)';
    ctx.beginPath(); ctx.arc(5, -10, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(228, 69, 42, 0.3)';
    ctx.beginPath(); ctx.ellipse(-6.5, -10.5, 2.6, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6.5, -10.5, 2.6, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, -14, 12.2, 12.8, 0, 0, Math.PI * 2); ctx.stroke();

    // Hair / Panda patches / Raja beard
    if (avatarId === 'chai') {
      ctx.fillStyle = '#332922';
      ctx.beginPath(); ctx.ellipse(-4.6, -14, 3.6, 2.9, -0.18, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4.6, -14, 3.6, 2.9, 0.18, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = ac.hair;
      ctx.beginPath(); ctx.arc(0, -16.8, 11.7, Math.PI * 0.96, Math.PI * 2.04); ctx.fill();
      if (avatarId === 'leo') {
        ctx.fillStyle=ac.hair;ctx.lineWidth=1.9;ctx.strokeStyle=INK;
        ctx.beginPath();ctx.moveTo(-11,-12);
        ctx.quadraticCurveTo(-17,-18,-12,-23);ctx.lineTo(-15,-26);
        ctx.quadraticCurveTo(-10,-26,-7,-25);ctx.lineTo(-9,-31);ctx.lineTo(-2,-28);
        ctx.quadraticCurveTo(7,-33,10,-26);ctx.lineTo(14,-27);ctx.lineTo(12,-23);
        ctx.quadraticCurveTo(16,-17,11,-13);ctx.lineTo(8,-20);ctx.lineTo(5,-17);
        ctx.lineTo(3,-21);ctx.quadraticCurveTo(-3,-17,-8,-18);
        ctx.closePath();ctx.fill();ctx.stroke();
        ctx.strokeStyle='#965f45';ctx.lineWidth=1.4;
        ctx.beginPath();ctx.moveTo(-8,-22);ctx.quadraticCurveTo(-1,-26,3,-25);ctx.stroke();
      }
      if (avatarId === 'raja') {
        ctx.fillStyle = '#2e241d';
        ctx.beginPath(); ctx.arc(0, -9.8, 9.8, 0.08 * Math.PI, 0.92 * Math.PI); ctx.fill();
      }
    }

    // Tier Hats / Crowns (muted wool & warm brass)
    if (window.HH_ART.polarCrown) {
      ctx.save();
      ctx.translate(0,-25);
      ctx.lineJoin = 'round';
      plate(ctx,[-12,0,-15,-12,-8,-8,-6,-15,-3,-10,0,-19,4,-10,7,-14,9,-8,15,-13,12,0,0,3],
        '#70efe0',2.2);
      plate(ctx,[-12,0,-14,-9,-7,-3,0,-15,6,-4,13,-9,11,0,0,2],'#4483b8',0);
      plate(ctx,[-12,-4,0,-1,12,-4,12,0,0,3,-12,0],LEMON,1.6);
      glint(ctx,0,-7,6,IVORY);
      if (!still && !access.highContrast) glint(ctx,10,-12,3+Math.sin(time*3),IVORY);
      ctx.restore();
    } else if (tier.hat === 'beanie' && avatarId === 'leo') {
      sketchRoundRect(ctx, -11.8, -29, 23.6, 10.5, 5.5, 0.5, 31);
      ctx.fillStyle = SAGE; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(246,239,224,0.35)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-10, -21.5); ctx.lineTo(10, -21.5); ctx.stroke();
    } else if (tier.hat === 'crown' || tier.hat === 'mini_crown') {
      const cs = tier.hat === 'crown' ? 0.95 : 0.68;
      ctx.save(); ctx.translate(0, -26); ctx.scale(cs, cs);
      ctx.fillStyle = GOLD_SOFT; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(-9.5, 2); ctx.lineTo(-11, -9); ctx.lineTo(-3.5, -2.5);
      ctx.lineTo(0, -12); ctx.lineTo(3.5, -2.5); ctx.lineTo(11, -9); ctx.lineTo(9.5, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Eyes: simple expressive editorial dots + blinking + Nova specs + tier shades
    const lookX = Math.max(-1.8, Math.min(1.8, (p.vx || 0) * 0.014));
    const lookY = Math.max(-1.0, Math.min(1.0, (p.vy || 0) * 0.008));
    if (cardboard) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-6, -16); ctx.lineTo(-2, -12); ctx.moveTo(-2, -16); ctx.lineTo(-6, -12);
      ctx.moveTo(2, -16); ctx.lineTo(6, -12); ctx.moveTo(6, -16); ctx.lineTo(2, -12);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -7, 3.6, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    } else if (avatarId === 'nova') {
      sketchRoundRect(ctx, -10.2, -17, 20.4, 6.2, 2.8, 0.35, 19);
      ctx.fillStyle = '#5c8ea1'; ctx.fill(); ctx.lineWidth = 1.7; ctx.stroke();
      ctx.fillStyle = CREAM; ctx.fillRect(-7, -15.5, 4.5, 2.0);
    } else if (tier.shades) {
      ctx.fillStyle = '#332922'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      roundRect(ctx, -9.2, -16.8, 8.2, 5.2, 1.8); ctx.fill(); ctx.stroke();
      roundRect(ctx, 1, -16.8, 8.2, 5.2, 1.8); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, -14.8); ctx.lineTo(1, -14.8); ctx.stroke();
    } else if (p.blink && !still) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-6.2, -14); ctx.lineTo(-2.6, -14);
      ctx.moveTo(2.6, -14); ctx.lineTo(6.2, -14);
      ctx.stroke();
    } else {
      for (const side of [-1,1]) {
        ctx.beginPath();ctx.fillStyle=avatarId === 'chai' ? CREAM : INK;
        ctx.ellipse(side*4.8+lookX,-13+lookY,2.25,2.9,0,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.fillStyle=avatarId === 'chai' ? INK : CREAM;
        ctx.arc(side*4.8+lookX-.6,-14.1+lookY,avatarId === 'chai' ? 1.35 : .85,0,Math.PI*2);ctx.fill();
      }
      // Expressive tiny brow lines when rushing/holding
      if (p.rush > 55) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-7, -18.5); ctx.lineTo(-2.5, -17.2);
        ctx.moveTo(7, -18.5); ctx.lineTo(2.5, -17.2);
        ctx.stroke();
      }
    }

    // Simple line mouth (minimalist ink storybook style!)
    if (!cardboard) {
      ctx.strokeStyle = avatarId === 'raja' ? CREAM : INK;
      ctx.lineWidth = 1.7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (p.isRushing || (p.rush && p.rush > 68)) {
        ctx.fillStyle = CRIMSON;
        ctx.ellipse(0, -8.5, 3.0, 2.6, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (p.holding) {
        ctx.moveTo(-3.2, -9); ctx.quadraticCurveTo(0, -7.8, 3.2, -9); ctx.stroke();
      } else {
        ctx.arc(0, -10.5, 3.2, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
      }
    }

    ctx.restore();
    // Comic ink-outlined sweat drops when rushing/nervous!
    if (!cardboard && p.rush > 55) {
      const syDrop = Math.sin(stepT * 9) * 2;
      ctx.fillStyle = '#c8dce3'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(14, -26 + syDrop);
      ctx.quadraticCurveTo(17.5, -20 + syDrop, 14, -18.5 + syDrop);
      ctx.quadraticCurveTo(10.5, -20 + syDrop, 14, -26 + syDrop);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  // Boss portraits share the same pose and paint paths as the arena figures.
  // The square is centered on (x,y), time is in seconds and style is level.bossStyle.
  const PORTRAIT_SPANS = { crimson: 198, obsidian: 174, cosmic: 180 };
  function drawBossPreview(ctx, style, x, y, size, time = 0, enraged = false, rematch = false) {
    const span = PORTRAIT_SPANS[style] || (window.HH_BOSSES ? 136 : 198);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / span, size / span);
    drawEnemy(ctx, { type: 'dragon', style, x: 0, y: 0, r: 46, preview: true, enraged, rematch, stun: 0 }, time);
    ctx.restore();
  }

  function plate(ctx, points, fill, weight = 2.4) {
    ctx.beginPath(); ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    if (weight) { ctx.strokeStyle = NIGHT; ctx.lineWidth = weight; ctx.stroke(); }
  }

  function glint(ctx, x, y, r, color) {
    ctx.save(); ctx.translate(x, y);
    lozenge(ctx, 0, 0, r, color);
    ctx.rotate(Math.PI / 2);
    lozenge(ctx, 0, 0, r * 0.85, color);
    ctx.restore();
  }

  function bloom(ctx, x, y, r, color) {
    const wash = ctx.createRadialGradient(x, y, 0, x, y, r);
    wash.addColorStop(0, color); wash.addColorStop(1, color + '00');
    ctx.fillStyle = wash; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // The director emits the echo 0.5 s after the first ring. Reduced motion
  // retains three readable poses without the rapid backswing or recoil.
  function bossPose(e, stunned) {
    const age = !stunned && e.action ? e.action.age : 1;
    const elapsed = e.enraged && age >= .5 ? age - .5 : age;
    return {
      angry: e.enraged && !stunned,
      charge: age < 0 ? (access.reduceMotion ? .85 : Math.max(.25, 1 + age / .75)) : 0,
      strike: elapsed >= 0 && elapsed < .25 ? (access.reduceMotion ? 1 : 1 - elapsed * 4) : 0
    };
  }

  // The Crash Sovereign is a walking rook. The floating fists pull back
  // during the warning and strike down at the start of the shockwave.
  function drawSovereign(ctx, e, time, stunned) {
    const { angry, charge: pull, strike: slam } = bossPose(e, stunned);
    const rune = stunned ? '#9eabb8' : angry ? '#ff753c' : '#65f5ee';
    const shine = angry ? '#ffcd4e' : '#baffff';
    const gold = '#f9c55e', brass = '#ad652e';
    const edge = angry ? '#eba473' : '#d7e4de';
    const stone = angry ? '#a45c56' : e.rematch ? '#4f9f91' : '#6e88a0';
    const slate = angry ? '#5d3546' : e.rematch ? '#1c4e54' : '#324861';
    const pulse = Math.sin(time * (angry ? 5 : 2.6));
    ctx.save();
    ctx.lineJoin = ctx.lineCap = 'round';
    if (!e.preview) drawShadow(ctx, 0, 50, 55, 10, .38);
    ctx.translate(0, stunned ? 7 : pulse * 2 - pull * 3 + slam * 4);
    if (!stunned) bloom(ctx, 0, -3, 69, rune);

    // Mantle, battlements, and the broken sandstone plinth.
    if (e.rematch) {
      for (const side of [-1,1]) drawGear(ctx,41*side,-24,24,side*time*(angry ? 1.7 : .7));
    }
    plate(ctx, [-29,-14, 29,-14, 43,21, 48,43, 27,36, 20,49, 0,40, -19,49, -31,37, -48,43, -39,16],
      angry ? '#b93231' : '#873942', 3);
    plate(ctx, [-23,0, 23,0, 33,35, 14,44, -15,44, -33,35], slate);
    plate(ctx, [-32,30, -17,32, 0,36, 16,32, 32,30, 37,43, 13,47, 6,43, -3,48, -33,44], stone);
    plate(ctx, [-33,29, 0,36, 33,29, 34,34, 0,42, -34,34], gold, 1.8);
    for (const side of [-1, 1]) {
      ctx.save(); ctx.scale(side, 1);
      plate(ctx, [19,-23, 23,-36, 33,-39, 35,-32, 43,-36, 48,-19, 43,9, 26,20], stone);
      plate(ctx, [22,-19, 47,-25, 44,-14, 24,-8], slate, 1.6);
      plate(ctx, [26,-11, 44,-16, 42,-11, 28,-6], gold, 1.2);
      plate(ctx, [6,21, 27,11, 24,22, 12,29], edge, 1.6);
      plate(ctx, [31,-34, 34,-24, 31,-19, 35,-15, 28,-18, 31,-25], NIGHT, 0);
      if (angry) {
        plate(ctx,[27,-26, 29,-42, 34,-38, 37,-51+pulse*3, 44,-31, 40,-26],rune,1.9);
        plate(ctx,[31,-27, 37,-40, 40,-31, 37,-27],LEMON,0);
      }
      ctx.restore();
    }
    // Castle-shaped helmet with a deep, continuous eye slit.
    plate(ctx, [-31,-26, -24,-38, 22,-38, 31,-26, 33,3, 25,19, 0,32, -25,19, -33,3], stone, 3.2);
    plate(ctx, [-29,-21, 0,-29, 29,-21, 30,-2, 16,8, 0,4, -16,8, -30,-2], NIGHT);
    plate(ctx, [-24,0, 0,8, 24,0, 18,19, 0,28, -18,19], slate, 2);
    for (const side of [-1, 1]) {
      ctx.save(); ctx.scale(side,1);
      plate(ctx, [26,-3, 32,-6, 29,12, 18,20, 18,7], edge, 1.5);
      if (!stunned) {
        bloom(ctx, 15, -9, 15, rune);
        plate(ctx, [4,-6, 25,angry ? -19 : -15, 22,-5, 15,-2, 6,-2], rune, 0);
        plate(ctx, [7,-5, 22,-11, 18,-5, 11,-3], IVORY, 0);
      } else {
        ctx.strokeStyle = rune; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(9,-5); ctx.lineTo(22,-10); ctx.moveTo(11,-12); ctx.lineTo(20,-3); ctx.stroke();
      }
      plate(ctx, [2,-15, 30,-29, 33,-19, 24,-17, 7,-8], gold, 2.2);
      plate(ctx, [6,-15, 29,-26, 24,-21, 7,-12], IVORY, 0);
      for (const x of [5,12]) {
        plate(ctx, [x,9-x*.25, x+3,8-x*.25, x+2,21-x*.35, x,21-x*.35], NIGHT, 1.2);
      }
      ctx.restore();
    }
    plate(ctx, [0,-22, 7,-10, 4,8, 0,13, -4,8, -7,-10], gold, 2.2);
    plate(ctx, [0,-16, 4,-9, 0,10], brass, 0);
    // A chipped golden crown and a fault line splitting its central jewel.
    plate(ctx, [-28,-22,-34,-48,-14,-37,-9,-48,0,-62,12,-37,32,-49,30,-37,25,-35,29,-31,27,-22,0,-15],gold,3);
    plate(ctx, [-29,-42,-14,-32,-4,-41,0,-54,3,-26,-22,-28], '#fff0ac', 0);
    plate(ctx, [4,-27,23,-37,27,-42,22,-29,26,-26,0,-19],brass,0);
    plate(ctx, [-28,-30,0,-24,28,-30,26,-21,0,-15,-26,-21],gold,2.2);
    plate(ctx, [0,-43,9,-31,0,-18,-9,-31],slate,2);
    lozenge(ctx,0,-31,9,rune); glint(ctx,-2,-33,4,IVORY);
    if (e.rematch) clockFace(ctx,0,-33,13,stunned ? 0 : time * (angry ? 4 : 1));
    for (const side of [-1,1]) {
      ctx.save(); ctx.scale(side,1);
      plate(ctx, [18,-27,17,-22,21,-20,15,-15,18,-20,14,-21],NIGHT,0);
      // Armored fist, individual knuckles and outward-facing thumb.
      ctx.translate(53 + pull * 5, (stunned ? 24 : 12 - pull * 31 + slam * 15) + side * pulse * 2);
      ctx.rotate(-.25 + pull * .54 - slam * .13);
      plate(ctx, [-13,-16,11,-16,19,-10,18,9,11,18,-10,17,-18,4],slate,3);
      plate(ctx, [-14,9,16,9,15,19,5,22,-12,19],gold,2.5);
      for (let j = 0; j < 3; j++) {
        const x = j*11 - 15, y = j === 1 ? -21 : -17;
        plate(ctx, [x,y+3,x+3,y,x+10,y+1,x+11,2,x+6,7,x,4], stone, 1.9);
        plate(ctx, [x+1,y+4,x+4,y+1,x+9,y+2,x+8,y+6,x+2,y+8], edge, 0);
      }
      plate(ctx, [-18,-5,-8,-6,-3,2,-9,12,-18,9,-21,3],stone,2);
      plate(ctx, [-4,9,4,6,9,14,3,20,-5,17],slate,1.4);
      lozenge(ctx,2,13,5,rune);
      if (angry || pull > 0) {
        plate(ctx, [-7,-18,-2,-4,-6,-2,-2,5,-10,-3,-6,-6],shine,1.2);
        glint(ctx,4,-22,4+pull*4,LEMON);
      }
      ctx.restore();
    }
    // Rubble descends from the base. More fragments break loose in phase two.
    for (let i=0; i<(angry ? 7 : 4); i++) {
      const t = (time * .8 + i * .39) % 1;
      ctx.save(); ctx.translate((i%2 ? 1 : -1)*(21 + 9*(i%3) + 12*t), 41 + 22*t);
      ctx.rotate(t*3+i); ctx.globalAlpha = 1-t*t;
      plate(ctx, [-4,-2,1,-5,5,1,-2,4], i%3 === 0 ? gold : stone, 1.4);
      ctx.restore();
    }
    ctx.restore();
  }

  // Cosmic Inflation. Paint the rear orbit, then the split starfield and
  // finally the near side. The planetoids pass behind the face on each lap.
  function drawSingularity(ctx, e, time, stunned) {
    const { angry, charge, strike: shock } = bossPose(e, stunned);
    const orbit = time * (angry ? 1.66 : .97);
    const cyan = stunned ? '#95a6bf' : angry ? '#fe5873' : e.rematch ? '#8bffdd' : '#72ecfa';
    const flare = stunned ? '#dbe0b9' : angry ? '#ff8a38' : e.rematch ? '#f4fffe' : '#ffd269';
    const violet = stunned ? '#615b71' : angry ? '#8c2152' : e.rematch ? '#1a7883' : '#56318d';
    const hue = angry ? '#ffc24b' : e.rematch ? '#85c9ff' : '#e88ef4';
    const voidInk = '#100f29';
    const tilt = -.30 - charge * .15;
    const radius = 78 - charge * 13 + shock * 6;
    const tau = Math.PI*2;
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    if (!e.preview) drawShadow(ctx, 0, 51, 49, 9, .35);
    ctx.translate(0, stunned ? 7 : Math.sin(time * 2.6) * 2.5);
    if (!stunned) {
      bloom(ctx, 0, 0, 74 + charge * 8, hue);
      for (let i=0; i<11; i++) {
        const ang = i * tau / 11 - orbit * .18;
        const len = i % 3 === 0 ? 54 : 47;
        glint(ctx, Math.cos(ang) * (len+12), Math.sin(ang) * (len+6), 2+i%4, i%2 ? cyan : flare);
      }
    }

    function drawOrbit(front) {
      ctx.save(); ctx.translate(0, 7); ctx.rotate(tilt);
      const start = front ? 0 : Math.PI, end = start + Math.PI;
      ctx.beginPath(); ctx.ellipse(0,0,radius,26,0,start,end);
      for (const [width, color] of [[14,NIGHT],[10,hue],[6,flare],[2,IVORY]]) {
        ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
      }
      // Counter-rotating streams of dust inside the accretion disk.
      ctx.lineWidth = 2.1;
      for (let i = 0; i < 5; i++) {
        const a = (i * .71 + orbit * 1.9) % Math.PI;
        ctx.strokeStyle = i%2 ? IVORY : cyan;
        ctx.beginPath();
        ctx.ellipse(0,0,radius-2,18,0,end-a-.26,end-a);
        ctx.stroke();
      }
      ctx.restore();
      for (let i=0;i<3;i++) {
        const a = orbit + i*tau/3 + .35;
        if ((Math.sin(a) >= 0) !== front) continue;
        // Keep the small moons orbiting just beyond the main collision disk.
        const x = Math.cos(a)*(65 - charge * 11);
        const y = Math.sin(a)*(50 - charge * 9);
        const scale = (i === 0 ? 1 : i === 1 ? .77 : .65) * (front ? 1 : .85);
        ctx.save(); ctx.rotate(.42); ctx.translate(x,y); ctx.scale(scale,scale);
        ctx.beginPath(); ctx.arc(0,0,11,0,tau);
        ctx.fillStyle = i === 0 ? '#3bacc5' : i === 1 ? '#f8a646' : '#ed6e85';
        ctx.fill(); ctx.strokeStyle = NIGHT; ctx.lineWidth = 2.6; ctx.stroke();
        ctx.beginPath(); ctx.arc(0,0,9,.42,2.25); ctx.strokeStyle='#43295988'; ctx.lineWidth=3.4; ctx.stroke();
        ctx.beginPath(); ctx.arc(0,0,7,3.65,4.85); ctx.strokeStyle=IVORY; ctx.lineWidth=2; ctx.stroke();
        if (i === 0) {
          ctx.beginPath(); ctx.ellipse(0,0,15,4,-.72,-.5,3.7);
          ctx.strokeStyle=NIGHT; ctx.lineWidth=4; ctx.stroke();
          ctx.strokeStyle=LEMON; ctx.lineWidth=1.9; ctx.stroke();
        }
        ctx.restore();
      }
    }
    drawOrbit(false);
    if (e.rematch) {
      for (let i=0; i<12; i++) {
        ctx.save(); ctx.rotate(i * tau / 12 - orbit * .22);
        const y = (i % 2 ? -57 : -69) + charge*6;
        plate(ctx,[-10,-39,0,y,10,-39],angry ? '#fd6051' : '#98ffe5',2);
        plate(ctx,[0,y,1,-42,9,-40],angry ? '#fd973f' : '#6992d1',0);
        ctx.restore();
      }
    }
    if (angry) {
      for (let i=0;i<10;i++) {
        ctx.save(); ctx.rotate(i * tau / 10 + orbit * .15);
        plate(ctx, [-10,-40, 2,-55-charge*5, 6,-42, 14,-41], flare, 1.9);
        ctx.restore();
      }
    }
    const core = ctx.createRadialGradient(9,-13,6,0,0,44);
    core.addColorStop(0, violet); core.addColorStop(.78, voidInk); core.addColorStop(1, '#281735');
    ctx.beginPath(); ctx.arc(0,0,44,0,tau);
    ctx.fillStyle = core; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = NIGHT; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = cyan; ctx.stroke();
    // A torn strip of starlight divides the dark and bright halves of the mask.
    ctx.beginPath(); ctx.arc(0,0,42,-1.38,1.64);
    ctx.lineTo(5,24); ctx.lineTo(-3,14); ctx.lineTo(3,1);
    ctx.lineTo(-4,-16); ctx.lineTo(4,-23); ctx.lineTo(1,-34); ctx.closePath();
    ctx.fillStyle = violet; ctx.fill(); ctx.strokeStyle = hue; ctx.lineWidth = 1.9; ctx.stroke();
    for (let i=0;i<20;i++) {
      const a = i * 2.4 + orbit * .16, r = 29 + i%5 * 2.35;
      const x = Math.cos(a)*r, y = Math.sin(a)*r;
      if (i%4 === 0) glint(ctx, x, y, 3, IVORY);
      else {
        ctx.beginPath(); ctx.arc(x,y,i%3 ? .95 : 1.65,0,tau);
        ctx.fillStyle = i%2 ? cyan : hue; ctx.fill();
      }
    }
    // Wide, asymmetrical eyes contract before a collapse.
    for (const side of [-1,1]) {
      ctx.save(); ctx.scale(side,1);
      const iris = side > 0 ? flare : cyan;
      if (stunned) {
        ctx.strokeStyle=IVORY; ctx.lineWidth=4;
        ctx.beginPath(); ctx.moveTo(13,-13); ctx.lineTo(24,-3); ctx.moveTo(24,-14);ctx.lineTo(13,-2);ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(5,-8);
        ctx.quadraticCurveTo(21,-17,33,angry?-26:-20);
        ctx.bezierCurveTo(34,5,14,10,5,-8); ctx.closePath();
        ctx.fillStyle = IVORY; ctx.fill(); ctx.strokeStyle = voidInk; ctx.lineWidth = 3.7; ctx.stroke();
        ctx.beginPath(); ctx.arc(19,-7,7.1,0,tau);ctx.fillStyle=iris;ctx.fill();
        ctx.beginPath(); ctx.arc(19,-7,5.7-charge*1.6,0,tau);ctx.fillStyle=voidInk;ctx.fill();
        glint(ctx,19,-7,4,IVORY);
        ctx.beginPath();ctx.moveTo(7,-12);ctx.lineTo(28,-26-charge*4);
        ctx.lineWidth=3;ctx.strokeStyle=iris;ctx.stroke();
      }
      ctx.restore();
    }
    if (charge || shock) {
      const r = 5 + charge * 7 + shock * 4;
      ctx.beginPath(); ctx.arc(0,15,r,0,tau);ctx.fillStyle=voidInk;ctx.fill();ctx.strokeStyle=flare;ctx.lineWidth=3;ctx.stroke();
      glint(ctx,0,15,r*.83,IVORY);
    } else {
      ctx.beginPath();ctx.moveTo(-19,7);ctx.quadraticCurveTo(-2,15,19,4);
      ctx.quadraticCurveTo(1,stunned ? 10 : 36,-19,7);
      ctx.fillStyle=voidInk;ctx.fill();ctx.strokeStyle=flare;ctx.lineWidth=2.4;ctx.stroke();
      if (!stunned) for (const side of [-1,1]) {
        plate(ctx,[side*5,11,side*11,10,side*8,16],IVORY,0);
      }
    }
    drawOrbit(true);
    ctx.restore();
  }

  // ---- Editorial Storybook Enemies (muted ink-wash palettes, anticipation poses, crimson stamps) ----
  function drawEnemy(ctx, e, time) {
    if (e.dead) return;
    // Freeze only the decorative animation clock. Attack poses, collision
    // radii, facing, spin angles and time-to-impact still follow the simulation.
    if (access.reduceMotion) time = 0;
    if (e.type === 'dragon' && window.HH_BOSSES && window.HH_BOSSES.draw(ctx, e, time)) return;
    ctx.save();
    ctx.translate(e.x, e.y);
    const stunned = e.stun > 0;
    const stepT = Math.floor(time * 10) / 10;
    if (stunned) ctx.rotate(Math.sin(time * 22) * 0.11);

    const crouch = e.crouch || 0;
    if (crouch > 0 && !stunned) ctx.scale(1 + crouch * 0.16, 1 - crouch * 0.18);

    if (e.type === 'saturation') {
      const r = e.currentR || e.minR;
      const danger = e.phaseDanger || 0;
      ctx.strokeStyle = 'rgba(107, 74, 114, 0.42)'; ctx.lineWidth = 1.8; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(0, 0, e.maxR, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      const grad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
      grad.addColorStop(0, danger > 0.62 ? `rgba(181, 51, 36, ${0.42 + danger * 0.2})` : `rgba(107, 74, 114, ${0.34 + danger * 0.16})`);
      grad.addColorStop(0.72, danger > 0.62 ? 'rgba(181, 51, 36, 0.22)' : 'rgba(128, 96, 134, 0.18)');
      grad.addColorStop(1, 'rgba(107, 74, 114, 0.03)');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      if (access.highContrast) {
        const live = danger > 0.62;
        signalStroke(ctx, live);
        signalTag(ctx, 0, 0, live ? 'WAIT!' : 'PASS', live);
        ctx.restore();
        return;
      }
      ctx.strokeStyle = danger > 0.62 ? CRIMSON : '#5e4466'; ctx.lineWidth = 2.4; ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = time * 1.2 + i * Math.PI * 0.5;
        ctx.fillStyle = 'rgba(246,239,224,0.52)';
        ctx.strokeStyle = INK_SOFT; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      const lblY = -Math.max(40, r * 0.65);
      drawStampTag(ctx, 0, lblY, 'SATURATION', { bg: '#efe6d2', fg: danger > 0.62 ? CRIMSON : '#4f3a57', border: danger > 0.62 ? CRIMSON : '#4f3a57', fontSize: 8.5, padX: 6, h: 14, rot: 0, serif: true });
      drawStampTag(ctx, 0, lblY + 15.5, danger > 0.62 ? 'WAIT!' : 'SLIP IN', { bg: danger > 0.62 ? CRIMSON : SAGE, fg: CREAM, border: INK, fontSize: 7.5, padX: 5, h: 13, rot: 0, serif: false });
    } else if (e.type === 'inflation') {
      const puff = e.puff || 0;
      const br = e.r * (0.95 + puff * 1.15);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-6, br - 3); ctx.lineTo(-4, br + 12); ctx.moveTo(6, br - 3); ctx.lineTo(4, br + 12); ctx.stroke();
      drawWoodPlanks(ctx, -8, br + 10, 16, 8, 303);
      drawShadow(ctx, 0, br + 21, br * 0.72, 5.5, 0.22);
      const hot = puff > 0.65 || e.spikeBoost > 0.1;
      ctx.fillStyle = hot ? CRIMSON : '#cf7a38';
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawWashHighlight(ctx, -br * 0.3, -br * 0.32, br * 0.24, br * 0.14, -0.6, 0.28);
      drawMonsterEyes(ctx, -6.5, -6, 6.5, -6, stunned, hot);
      drawStampTag(ctx, 0, br * 0.28, hot ? (e.maxPrice || '$19.99') : '$2.99', {
        bg: CREAM, fg: hot ? CRIMSON : WALNUT_DK, border: INK, fontSize: 8.8, padX: 6, h: 15, rot: -0.02, serif: true, maxW: 48
      });
    } else if (e.type === 'slime') {
      const sq = 1 + Math.sin(stepT * 6 + (e.phase || 0)) * 0.08;
      drawShadow(ctx, 0, 16, 22, 5.5);
      ctx.scale(sq, 1 / sq);
      const traceSlime = () => {
        ctx.beginPath();
        ctx.moveTo(-25, 12);
        ctx.quadraticCurveTo(-26, -18, 0, -21);
        ctx.quadraticCurveTo(26, -18, 25, 12);
        ctx.quadraticCurveTo(0, 17, -25, 12);
        ctx.closePath();
      };
      ctx.fillStyle = stunned ? '#b8b0a4' : '#79a04c';
      traceSlime(); ctx.fill();
      ctx.save(); traceSlime(); ctx.clip();
      ctx.fillStyle = 'rgba(42, 33, 27, 0.16)';
      ctx.beginPath(); ctx.arc(9, 6, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d3dca8'; ctx.beginPath(); ctx.arc(-11, -8, 3.2, 0, Math.PI * 2); ctx.arc(13, 2, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
      traceSlime(); ctx.stroke();
      ctx.strokeStyle = '#d3ef93';ctx.lineWidth=1.6;
      ctx.beginPath();ctx.moveTo(-18,-7);ctx.quadraticCurveTo(-13,-15,-3,-17);ctx.stroke();
      drawMonsterEyes(ctx, -6, -4, 6, -4, stunned, true);
      ctx.fillStyle = CREAM; ctx.font = `700 7.2px ${SERIF}`; ctx.textAlign = 'center';
      ctx.fillText(e.name.toUpperCase(), 0, 9, 40);
    } else if (e.type === 'imp' || e.type === 'gremlin') {
      drawShadow(ctx, 0, 15, 15, 5.2);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
      ctx.fillStyle = '#6e2d24';
      ctx.beginPath(); ctx.moveTo(-13, -10); ctx.lineTo(-18, -23); ctx.lineTo(-5, -14);
      ctx.moveTo(13, -10); ctx.lineTo(18, -23); ctx.lineTo(5, -14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = stunned ? '#b8b0a4' : (e.alert ? CRIMSON : (e.type === 'gremlin' ? '#3d7068' : '#b85c34'));
      ctx.beginPath(); ctx.arc(0, -1, 17.5, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(0, -1, 17.5, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = 'rgba(42, 33, 27, 0.16)';
      ctx.beginPath(); ctx.arc(6, 4, 16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.arc(0, -1, 17.5, 0, Math.PI * 2); ctx.stroke();
      drawMonsterEyes(ctx, -5.8, -5, 5.8, -5, stunned, e.alert);
      ctx.beginPath();ctx.arc(0,1,7,.1,Math.PI-.1);ctx.closePath();
      ctx.fillStyle=INK;ctx.fill();
      for(const x of [-4,4]) {
        ctx.beginPath();ctx.moveTo(x-2,2);ctx.lineTo(x+2,2);ctx.lineTo(x,6);ctx.closePath();
        ctx.fillStyle=CREAM;ctx.fill();
      }
    } else if (e.type === 'landlord') {
      drawShadow(ctx, 0, 22, 26, 7.5);
      if (e.waveR > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(181, 51, 36, ${Math.max(0, 1 - e.waveR / 155)})`;
        ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.arc(0, 0, e.waveR, 0, Math.PI * 2); ctx.stroke();
        if (e.waveR2 > 0) {
          ctx.strokeStyle = `rgba(217, 130, 43, ${Math.max(0, 1 - e.waveR2 / 155)})`;
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(0, 0, e.waveR2, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      }
      const lift = (e.charge || 0) > 0.72 && (e.charge || 0) < 0.92 ? -10 : 0;
      ctx.translate(0, lift);
      sketchRoundRect(ctx, -25, -23, 50, 44, 8, 0.7, 404);
      ctx.fillStyle = stunned ? '#9c948b' : WALNUT; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath();ctx.moveTo(-30,-17);ctx.lineTo(0,-36);ctx.lineTo(30,-17);
      ctx.lineTo(27,-13);ctx.lineTo(0,-26);ctx.lineTo(-27,-13);ctx.closePath();
      ctx.fillStyle='#d46042';ctx.fill();ctx.stroke();
      ctx.fillStyle='#f3c26b';ctx.fillRect(-21,1,36,1.8);
      ctx.fillStyle = GOLD_SOFT; ctx.beginPath(); ctx.arc(20, -1, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -8.5, -8, 8.5, -8, stunned, (e.charge || 0) > 0.62);
      ctx.fillStyle = CREAM; ctx.font = `700 7.6px ${SERIF}`; ctx.textAlign = 'center';
      ctx.fillText('RENT DUE', 0, 12);
    } else if (e.type === 'banshee') {
      if (!stunned) {
        const angle = (e.facingDir || 1) > 0 ? 0 : Math.PI;
        const coneLen = e.coneLen || 125;
        const hot = e.alert || e.windup;
        ctx.save();
        ctx.fillStyle = e.alert ? 'rgba(181, 51, 36, 0.34)' : e.windup ? 'rgba(217, 130, 43, 0.28)' : 'rgba(94, 68, 102, 0.2)';
        ctx.strokeStyle = e.alert ? CRIMSON : e.windup ? MARIGOLD : '#5e4466';
        ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, coneLen, angle - 0.38, angle + 0.38); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (access.highContrast && hot) {
          signalStroke(ctx, !!e.alert);
          signalTag(ctx, 0, -33, e.alert ? 'BLAST!' : 'WINDUP', !!e.alert);
        }
        ctx.restore();
      }
      ctx.translate(0, Math.sin(stepT * 5) * 3.5);
      ctx.fillStyle = stunned ? '#b8b0a4' : '#5e4466'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, -6, 16.5, Math.PI, 0);
      ctx.lineTo(18, 14); ctx.lineTo(8, 8); ctx.lineTo(0, 15); ctx.lineTo(-8, 8); ctx.lineTo(-18, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -5.8, -6, 5.8, -6, stunned, true);
    } else if (e.type === 'fomo') {
      ctx.translate(0, Math.sin(stepT * 7 + 1) * 3.5);
      ctx.fillStyle = stunned ? '#b8b0a4' : (e.alert ? '#a84452' : '#537388');
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.globalAlpha = e.alert ? 0.96 : 0.78;
      ctx.beginPath(); ctx.arc(0, -5, 18.5, Math.PI, 0);
      ctx.lineTo(18, 14); ctx.lineTo(6, 9); ctx.lineTo(0, 15); ctx.lineTo(-6, 9); ctx.lineTo(-18, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 1;
      drawMonsterEyes(ctx, -5.8, -6, 5.8, -6, stunned, e.alert);
      ctx.fillStyle = CREAM; ctx.font = `700 7.6px ${SERIF}`; ctx.textAlign = 'center';
      ctx.fillText('FOMO', 0, 5.5);
    } else if (e.type === 'rugpull') {
      const active = e.trapHot;
      ctx.fillStyle = active ? 'rgba(181, 51, 36, 0.28)' : 'rgba(201, 150, 43, 0.2)';
      ctx.strokeStyle = active ? CRIMSON : OCHRE; ctx.lineWidth = 2.4; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      drawStampTag(ctx, 0, 32, active ? 'RUG PULL!' : 'FREE $$$?', {
        bg: active ? CRIMSON : CREAM, fg: active ? CREAM : WALNUT_DK, border: INK, fontSize: 8.2, padX: 6, h: 14, rot: 0, serif: true
      });
      drawShadow(ctx, 0, 14, 16, 5);
      sketchRoundRect(ctx, -16, -15, 32, 28, 7, 0.6, 512);
      ctx.fillStyle = stunned ? '#9c948b' : SAGE; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
      drawMonsterEyes(ctx, -5.5, -4, 5.5, -4, stunned, active);
    } else if (e.type === 'bull') {
      const dir = e.side === 'left' ? 1 : -1;
      drawShadow(ctx, 0, 17, 22, 6.5);
      ctx.scale(dir, 1);
      if (e.telegraph && !stunned) {
        // Snort steam cloud puffs!
        ctx.fillStyle = 'rgba(246,239,224,0.8)'; ctx.strokeStyle = INK_SOFT; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(28 + Math.sin(time * 18) * 3, -4, 5, 0, Math.PI * 2); ctx.arc(34, -9, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (e.charging && !stunned) {
        ctx.strokeStyle = 'rgba(181,51,36,0.45)'; ctx.lineWidth = 2;
        sketchLine(ctx, -40, -10, -24, -10, 0.8, 1);
        sketchLine(ctx, -48, 0, -26, 0, 0.8, 2);
        sketchLine(ctx, -38, 10, -24, 10, 0.8, 3);
      }
      sketchRoundRect(ctx, -23, -17, 46, 33, 9, 0.7, 606);
      ctx.fillStyle = stunned ? '#9c948b' : '#85281f'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#e5cf9c';
      ctx.beginPath(); ctx.moveTo(13, -13); ctx.lineTo(29, -24); ctx.lineTo(20, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, 5.5, -4, 14.5, -4, stunned, true);
    } else if (e.type === 'auditor') {
      drawShadow(ctx, 0, 18, 20, 5.8);
      sketchRoundRect(ctx, -20, -20, 40, 38, 7, 0.65, 707);
      ctx.fillStyle = stunned ? '#9c948b' : '#4a4641'; ctx.fill(); ctx.lineWidth = 2.3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = e.laserOn ? CRIMSON : '#756f67';
      ctx.fillRect(-14, -11, 28, 7); ctx.strokeRect(-14, -11, 28, 7);
      ctx.fillStyle=e.telegraph?'#ff644a':'#77cfcb';
      ctx.fillRect(-11+9*(1+Math.sin(time*5)), -10, 5, 4);
      ctx.fillStyle = CREAM; ctx.font = `700 8.5px ${SERIF}`; ctx.textAlign = 'center';
      ctx.fillText('IRS', 0, 12);
    } else if (e.type === 'shark') {
      drawShadow(ctx, 0, 14, 22, 5.8);
      ctx.fillStyle = stunned ? '#9c948b' : '#4b8db4'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath();ctx.moveTo(-15,0);ctx.lineTo(-34,-13);ctx.lineTo(-30,0);
      ctx.lineTo(-34,10);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 23, 13.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, -11); ctx.lineTo(2, -25); ctx.lineTo(8, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, 8, -3, 15, -3, stunned, true);
      ctx.beginPath();ctx.moveTo(-12,4);ctx.quadraticCurveTo(2,17,17,5);ctx.fillStyle=CREAM;ctx.fill();
    } else if (e.type === 'creep' || e.type === 'siren') {
      const pr = e.pullRadius || 120;
      const isSiren = e.type === 'siren';
      ctx.strokeStyle = isSiren ? 'rgba(181, 51, 36, 0.36)' : 'rgba(94, 68, 102, 0.36)';
      ctx.fillStyle = isSiren ? 'rgba(181, 51, 36, 0.08)' : 'rgba(94, 68, 102, 0.08)';
      ctx.lineWidth = 2.1; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.arc(0, 0, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      drawShadow(ctx, 0, 16, 18, 5.5);
      ctx.fillStyle = stunned ? '#b8b0a4' : (isSiren ? '#a13850' : '#6b4e78');
      ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (isSiren) {
        ctx.fillStyle = GOLD_SOFT; ctx.font = `700 12px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('777', 0, 0.5);
      } else {
        drawMonsterEyes(ctx, -5.8, -4, 5.8, -4, stunned, false);
        ctx.fillStyle = GOLD_SOFT; ctx.font = `700 8px ${SERIF}`; ctx.textAlign = 'center';
        ctx.fillText('-$', 0, 9.5);
      }
    } else if (e.type === 'drone') {
      ctx.save();
      ctx.strokeStyle = 'rgba(61, 105, 128, 0.42)'; ctx.lineWidth = 1.7; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(0, 0, 31 + Math.sin(time * 7) * 3, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#3b4e57'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.fillRect(-25, -12, 15, 3.8); ctx.strokeRect(-25, -12, 15, 3.8);
      ctx.fillRect(10, -12, 15, 3.8); ctx.strokeRect(10, -12, 15, 3.8);
      ctx.fillStyle = stunned ? '#9c948b' : '#4a7a8a';
      sketchRoundRect(ctx, -16, -10, 32, 20, 8, 0.5, 818); ctx.fill(); ctx.stroke();
      ctx.fillStyle = GOLD_SOFT; ctx.beginPath(); ctx.arc(0, 0, 5.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (e.type === 'troll') {
      const hot = e.tollHot;
      ctx.save();
      sketchRoundRect(ctx, -56, -28, 112, 56, 12, 0.7, 909);
      ctx.fillStyle = hot ? 'rgba(181, 51, 36, 0.22)' : 'rgba(75, 122, 90, 0.18)'; ctx.fill();
      ctx.strokeStyle = hot ? CRIMSON : SAGE; ctx.lineWidth = 2.4; ctx.stroke();
      drawShadow(ctx, 0, 18, 21, 5.8);
      sketchRoundRect(ctx, -21, -20, 42, 37, 9, 0.6, 910);
      ctx.fillStyle = stunned ? '#9c948b' : OLIVE; ctx.fill(); ctx.lineWidth = 2.3; ctx.strokeStyle = INK; ctx.stroke();
      drawMonsterEyes(ctx, -6.5, -6, 6.5, -6, stunned, hot);
      drawStampTag(ctx, 0, 13, hot ? 'LOCKED!' : 'PATENT', {
        bg: hot ? CRIMSON : '#e6efe0', fg: hot ? CREAM : '#2f523b', border: INK, fontSize: 7.6, padX: 5, h: 13, rot: 0, serif: true
      });
      ctx.restore();
    } else if (e.type === 'spinner') {
      const len = e.armLen || 80;
      const ang = e.spinAngle || 0;
      ctx.save();
      ctx.strokeStyle = e.revWarn ? MARIGOLD : 'rgba(181, 51, 36, 0.26)';
      ctx.lineWidth = e.revWarn ? 2.6 : 1.7; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(0, 0, len, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      if (!stunned) {
        ctx.rotate(ang);
        for (let i = 0; i < 2; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.fillStyle = e.revWarn ? MARIGOLD : CRIMSON; ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
          sketchRoundRect(ctx, -5.5, -len, 11, len * 2, 5, 0.5, 930 + i); ctx.fill(); ctx.stroke();
          if (access.highContrast) signalStroke(ctx, true, IVORY, 2);
        }
      }
      ctx.fillStyle = stunned ? '#9c948b' : GOLD_SOFT; ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -4.8, -2, 4.8, -2, stunned, true);
      if (e.revWarn && !stunned) {
        if (!access.highContrast) drawStampTag(ctx, 0, -28, 'FLIP!', { bg: '#f6e2a1', fg: INK, border: MARIGOLD, fontSize: 7.5, padX: 4, h: 13, rot: 0, serif: true });
      }
      ctx.restore();
      if (access.highContrast && e.revWarn && !stunned) signalTag(ctx, 0, -30, 'FLIP!');
    } else if (e.type === 'meteor') {
      const prog = e.meteorProg || 0;
      const R = e.r || 38;
      if (access.highContrast) {
        ctx.fillStyle = e.impacting ? '#91172aa6' : '#91172a36';
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
        signalStroke(ctx, !!e.impacting);
        if (!e.impacting && prog > 0) {
          ctx.beginPath(); ctx.arc(0, 0, R - 5, -Math.PI / 2, -Math.PI / 2 + Math.min(1, prog) * Math.PI * 2);
          signalStroke(ctx, true);
        }
        signalTag(ctx, 0, 0, e.impacting ? 'CRASH!' : 'DROP', !!e.impacting);
      } else if (e.impacting) {
        ctx.fillStyle = 'rgba(181, 51, 36, 0.68)';
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = GOLD_SOFT; ctx.lineWidth = 3.2; ctx.stroke();
        ctx.fillStyle = CREAM; ctx.font = `700 10.5px ${SERIF}`; ctx.textAlign = 'center';
        ctx.fillText('CRASH!', 0, 3.5);
      } else {
        ctx.strokeStyle = CRIMSON; ctx.lineWidth = 2.1; ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        const ir = Math.max(6, R * (1 - prog));
        ctx.fillStyle = `rgba(181, 51, 36, ${0.15 + prog * 0.36})`;
        ctx.beginPath(); ctx.arc(0, 0, ir, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7d2016'; ctx.font = `700 8.5px ${SERIF}`; ctx.textAlign = 'center';
        ctx.fillText('DROP', 0, 3);
      }
    } else if (e.type === 'warden') {
      ctx.globalAlpha = e.warping ? 0.32 : 1;
      drawShadow(ctx, 0, 18, 20, 5.8);
      ctx.fillStyle = stunned ? '#9c948b' : '#4a4e73'; ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(21, 0); ctx.lineTo(0, 24); ctx.lineTo(-21, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -5.8, -3, 5.8, -3, stunned, true);
      ctx.globalAlpha = 1;
    } else if (e.type === 'dragon' && e.style === 'obsidian') {
      drawSovereign(ctx, e, time, stunned);
    } else if (e.type === 'dragon' && e.style === 'cosmic') {
      drawSingularity(ctx, e, time, stunned);
    } else if (e.type === 'dragon') {
      // The rising wings mark three distinct frames of the breath windup.
      const [body, shade, wing, gilt] = DRAGON_INKS;
      const { angry: enraged, charge: warn, strike } = bossPose(e, stunned);
      const pose = Math.ceil(warn * 3);
      const flap = pose ? 12 - 13 * pose : Math.sin(time * (enraged ? 10 : 5.7)) * 11 + strike * 12;
      if (!e.preview) drawShadow(ctx,0,45,54,11,.42);
      if(enraged || warn) {
        ctx.save(); ctx.globalAlpha=.54;
        const fire=ctx.createRadialGradient(0,0,15,0,0,92);
        fire.addColorStop(0,'#ffc34a'); fire.addColorStop(.56,'#f04c3aab'); fire.addColorStop(1,'#ff611c00');
        ctx.fillStyle=fire;ctx.fillRect(-95,-95,190,190); ctx.restore();
      }
      ctx.lineJoin='round';ctx.lineCap='round';
      ctx.translate(0, stunned ? 6 : (Math.sin(time*3.4)*2 - 2*pose + 4*strike));
      ctx.strokeStyle=INK;
      const ink = (color,width=2.8) => { ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=width;ctx.stroke(); };
      for(const side of [-1,1]) {
        ctx.save(); ctx.scale(side,1);
        ctx.beginPath();ctx.moveTo(25,-2);
        ctx.bezierCurveTo(38,-38,62,-55+flap,93,-37+flap);
        ctx.quadraticCurveTo(77,-29+flap,88,0+flap*.52);
        ctx.quadraticCurveTo(62,-9,67,25);ctx.quadraticCurveTo(43,11,36,31);
        ctx.closePath();ink(wing,3.2);
        ctx.beginPath();ctx.moveTo(30,5);ctx.quadraticCurveTo(47,-20,60,-35+flap*.8);
        ctx.lineTo(83,-37+flap);ctx.lineTo(58,-27+flap*.72);ctx.lineTo(67,20);
        ctx.lineTo(52,-18+flap*.56);ctx.closePath();ink(shade,1.8);
        ctx.beginPath();ctx.moveTo(39,-15);ctx.quadraticCurveTo(66,-50+flap,89,-38+flap);
        ctx.strokeStyle=gilt;ctx.lineWidth=2;ctx.stroke();
        if (enraged) {
          plate(ctx,[46,-32, 58,-59, 60,-41, 70,-48, 65,-31, 55,-20], '#fd6527', 2);
          plate(ctx,[48,-32, 56,-46, 57,-34, 64,-38, 54,-26],LEMON,0);
        }
        ctx.beginPath();ctx.moveTo(13,-18);ctx.quadraticCurveTo(50,-32,50,-65);
        ctx.quadraticCurveTo(64,-28,31,-4);ctx.closePath();ink(gilt,3.1);
        ctx.beginPath();ctx.moveTo(43,-29);ctx.lineTo(55,-35);
        ctx.moveTo(47,-37);ctx.lineTo(55,-42);ctx.lineWidth=1.6;ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();ctx.moveTo(0,-39);
      for(const [x,y] of [[46,-33],[38,-19],[51,-16],[38,4],[43,10],[20,35],[0,44],
        [-20,35],[-43,10],[-38,4],[-51,-16],[-38,-19],[-46,-33]]) ctx.lineTo(x,y);
      ctx.closePath(); ink(stunned?'#819095':body,3.5);
      ctx.beginPath();ctx.moveTo(-34,0);ctx.quadraticCurveTo(0,12,34,0);
      ctx.lineTo(28,25);ctx.quadraticCurveTo(0,49,-28,25);ctx.closePath(); ink(shade,2.4);
      for(const side of [-1,1]) {
        ctx.save();ctx.scale(side,1);
        plate(ctx,[25,-29,41,-31,36,-22,31,-24],wing,0);
        plate(ctx,[30,6,43,-8,35,8,30,12],shade,0);
        plate(ctx,[24,12,31,9,30,18,24,20],wing,0);
        ctx.beginPath();ctx.moveTo(5,-7);ctx.lineTo(33,-17);
        ctx.quadraticCurveTo(31,7,9,3);ctx.closePath();ink(stunned?'#83a4ae':enraged?'#ff8d46':'#fff8bc',2.6);
        if (!stunned) {
          ctx.beginPath(); ctx.ellipse(18,-4,3.1,6,-.24,0,2*Math.PI);ctx.fillStyle=INK;ctx.fill();
          ctx.beginPath();ctx.arc(17,-6,1.4,0,2*Math.PI);ctx.fillStyle=CREAM;ctx.fill();
        }
        ctx.beginPath();ctx.moveTo(3,-9);ctx.quadraticCurveTo(29,-17,37,-27);ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.stroke();
        ctx.beginPath();ctx.moveTo(8,-15);ctx.lineTo(23,-22);ctx.strokeStyle=gilt;ctx.lineWidth=2;ctx.stroke();
        ctx.restore();
      }
      // Crown, snout, flaring nostrils and a second-phase fireball.
      ctx.beginPath();ctx.moveTo(-19,-28);ctx.lineTo(-26,-53);ctx.lineTo(-10,-43);
      ctx.lineTo(0,-62);ctx.lineTo(10,-43);ctx.lineTo(26,-53);ctx.lineTo(19,-28);
      ctx.closePath();ink(gilt,3);
      ctx.beginPath();ctx.moveTo(-17,-33);ctx.lineTo(17,-33);ctx.lineWidth=2;ctx.stroke();
      lozenge(ctx,0,-43,9,shade);lozenge(ctx,0,-43,5,wing);
      roundRect(ctx,-24,7,48,enraged||warn||strike ? 25 : 18,10);ink('#451e29',2.2);
      if (enraged||warn||strike) {
        ctx.beginPath();ctx.arc(0,23,8+2*pose+6*strike,0,Math.PI*2); ctx.fillStyle='#f15a26';ctx.fill();
        ctx.beginPath();ctx.arc(0,21,5+pose,0,Math.PI*2);ctx.fillStyle='#ffe277';ctx.fill();
        lozenge(ctx,0,22,8,'#fffbc6');
      }
      for(const x of [-18,18]) {
        ctx.beginPath();ctx.moveTo(x-4,12);ctx.lineTo(x,26);ctx.lineTo(x+4,12);ctx.closePath();ink(CREAM,1.5);
      }
      roundRect(ctx,-20,2,40,14,7);ink(stunned?'#83a4ae':body,2.2);
      for(const x of [-10,10]) {
        ctx.beginPath();ctx.ellipse(x,9,2,3,x*.05,0,Math.PI*2);ctx.fillStyle=INK;ctx.fill();
      }
    }

    if (stunned) {
      for (let i = 0; i < 3; i++) {
        const ang = time * 5.6 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = GOLD_SOFT; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
        ctx.font = `700 11px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeText('✦', Math.cos(ang) * 16, -27 + Math.sin(ang) * 5);
        ctx.fillText('✦', Math.cos(ang) * 16, -27 + Math.sin(ang) * 5);
      }
    }
    ctx.restore();
  }

  function drawMonsterEyes(ctx, lx, ly, rx, ry, stunned, angry) {
    if (stunned) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(lx - 3, ly - 3); ctx.lineTo(lx + 3, ly + 3); ctx.moveTo(lx + 3, ly - 3); ctx.lineTo(lx - 3, ly + 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx - 3, ry - 3); ctx.lineTo(rx + 3, ry + 3); ctx.moveTo(rx + 3, ry - 3); ctx.lineTo(rx - 3, ry + 3); ctx.stroke();
      return;
    }
    for(const side of [-1,1]) {
      const x=side<0 ? lx:rx, y=side<0 ? ly:ry;
      ctx.fillStyle=CREAM;ctx.strokeStyle=INK;ctx.lineWidth=1.65;
      ctx.beginPath();ctx.ellipse(x,y,4.6,5,0,0,2*Math.PI);ctx.fill();ctx.stroke();
      ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(x-side*.8,y+.4,2.4,3,0,0,2*Math.PI);ctx.fill();
      ctx.fillStyle=CREAM;ctx.beginPath();ctx.arc(x-side*.8-.6,y-.7,.92,0,2*Math.PI);ctx.fill();
    }
    if (angry) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(lx - 5, ly - 7); ctx.lineTo(lx + 4, ly - 3); ctx.moveTo(rx + 5, ry - 7); ctx.lineTo(rx - 4, ry - 3); ctx.stroke();
    }
  }

  // Sharp crimson rubber-stamp danger barriers & red barrier lines (reel signature!)
  function drawEnemyTelegraphs(ctx, e, worldW) {
    if (e.dead || e.stun > 0) return;
    if (access.highContrast) {
      const bull = e.type === 'bull';
      const laser = e.type === 'auditor';
      const live = bull ? e.charging : e.laserOn;
      if ((bull || laser) && (e.telegraph || live)) {
        ctx.save();
        const half = bull ? 20 : 16;
        ctx.fillStyle = live ? '#91172a82' : '#91172a31';
        ctx.beginPath(); ctx.rect(16, e.y - half, worldW - 32, half * 2);
        ctx.fill(); signalStroke(ctx, !!live);
        if (bull) {
          const direction = e.side === 'right' ? -1 : 1;
          for (const x of [worldW * 0.27, worldW * 0.73]) {
            ctx.beginPath(); ctx.moveTo(x - direction * 5, e.y - 8);
            ctx.lineTo(x + direction * 5, e.y); ctx.lineTo(x - direction * 5, e.y + 8);
            signalStroke(ctx, true, IVORY);
          }
        } else if (live) {
          ctx.beginPath(); ctx.moveTo(16, e.y); ctx.lineTo(worldW - 16, e.y);
          signalStroke(ctx, true, IVORY);
        }
        signalTag(ctx, worldW / 2, e.y, bull ? 'CHARGE!' : live ? 'LASER!' : 'AUDIT', !!live);
        ctx.restore();
      } else if (e.type === 'warden') {
        const atA = e.x === e.ax && e.y === e.ay;
        const x = atA ? e.bx : e.ax, y = atA ? e.by : e.ay;
        ctx.beginPath(); ctx.moveTo(e.ax, e.ay); ctx.lineTo(e.bx, e.by); signalStroke(ctx, false, IVORY, 2);
        ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); signalStroke(ctx, false);
        if (e.feinting) signalTag(ctx, x, y - 30, 'WARP!');
      }
      return;
    }
    if (e.type === 'bull' && e.telegraph && !e.charging) {
      ctx.save();
      ctx.fillStyle = 'rgba(181, 51, 36, 0.16)'; ctx.fillRect(16, e.y - 20, worldW - 32, 40);
      ctx.strokeStyle = CRIMSON; ctx.lineWidth = 2.2; ctx.setLineDash([10, 6]);
      ctx.strokeRect(16, e.y - 20, worldW - 32, 40); ctx.setLineDash([]);
      drawStampTag(ctx, worldW / 2, e.y, 'BULL CHARGE!', { bg: CREAM, fg: CRIMSON, border: CRIMSON, fontSize: 9.2, padX: 8, h: 17, rot: -0.02, serif: true });
      ctx.restore();
    } else if (e.type === 'auditor' && (e.telegraph || e.laserOn)) {
      ctx.save();
      if (e.laserOn) {
        ctx.fillStyle = 'rgba(181, 51, 36, 0.62)'; ctx.fillRect(16, e.y - 9, worldW - 32, 18);
        ctx.fillStyle = '#f6e2a1'; ctx.fillRect(16, e.y - 2.5, worldW - 32, 5);
        drawStampTag(ctx, worldW / 2, e.y, 'AUDIT LINE!', { bg: CRIMSON, fg: CREAM, border: INK, fontSize: 8.6, padX: 7, h: 16, rot: 0, serif: true });
      } else {
        ctx.strokeStyle = CRIMSON; ctx.lineWidth = 2.4; ctx.setLineDash([7, 5]);
        sketchLine(ctx, 16, e.y, worldW - 16, e.y, 0.9, 8);
        ctx.setLineDash([]);
        drawStampTag(ctx, worldW / 2, e.y - 12, 'POVERTY AUDIT', { bg: CREAM, fg: CRIMSON, border: CRIMSON, fontSize: 7.5, padX: 6, h: 13, rot: -0.02, serif: true });
      }
      ctx.restore();
    } else if (e.type === 'warden') {
      ctx.save();
      ctx.strokeStyle = e.feinting ? 'rgba(217, 130, 43, 0.65)' : 'rgba(74, 78, 115, 0.36)';
      ctx.lineWidth = e.feinting ? 2.4 : 1.7; ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.moveTo(e.ax, e.ay); ctx.lineTo(e.bx, e.by); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = e.feinting ? 'rgba(217, 130, 43, 0.28)' : 'rgba(74, 78, 115, 0.18)';
      ctx.beginPath(); ctx.arc(e.ax, e.ay, 16, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(e.bx, e.by, 16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawPickup(ctx, c, time) {
    if (c.collected) return;
    if (access.reduceMotion) time = 0;
    const bob = access.reduceMotion ? 0 : Math.sin(time * 4.5 + c.x * 0.1) * 2.8;
    ctx.save();
    ctx.translate(c.x, c.y + bob);
    drawShadow(ctx, 0, 12 - bob * 0.4, 8, 3, 0.16);
    if (c.kind === 'dip') {
      ctx.fillStyle = 'rgba(75, 122, 90, 0.24)';
      ctx.beginPath(); ctx.arc(0, 0, 17 + Math.sin(time * 6) * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#08675d'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(14, 0); ctx.lineTo(0, 15); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9,-4); ctx.lineTo(0,-13);ctx.lineTo(8,-4);ctx.fillStyle='#6cdec3';ctx.fill();
      ctx.fillStyle = CREAM; ctx.font = `700 8.5px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('DIP', 0, 0.5);
    } else if (c.kind === 'heal') {
      ctx.fillStyle = 'rgba(181, 51, 36, 0.22)';
      ctx.beginPath(); ctx.arc(0, 0, 16.5 + Math.sin(time * 5) * 2, 0, Math.PI * 2); ctx.fill();
      sketchRoundRect(ctx, -10, -8, 20, 16, 4.5, 0.45, c.x);
      ctx.fillStyle = CREAM; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
      ctx.fillStyle = CRIMSON; ctx.fillRect(-1.8, -5, 3.6, 10); ctx.fillRect(-5, -1.8, 10, 3.6);
    } else {
      ctx.fillStyle = '#cb7924'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(0, 1.5, 10.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath();ctx.arc(0,-.5,10.4,0,Math.PI*2);ctx.fillStyle='#ffcb47';ctx.fill();ctx.stroke();
      ctx.strokeStyle='#ffef9d';ctx.lineWidth=1.8;
      ctx.beginPath();ctx.arc(0,-.5,8,2.85,5.29);ctx.stroke();
      const shine = Math.max(0, Math.sin(time*3.8 + c.x));
      if(shine > .3) lozenge(ctx,7,-8,shine*5,'#fff6cf');
      ctx.fillStyle = '#6d3919'; ctx.font = `700 13px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, 0.8);
    }
    ctx.restore();
  }

  function drawLifeDiorama(ctx, w, h, state, tier, time) {
    if (access.reduceMotion) time = 0;
    const homeLv = Math.min(6, state.upgrades.home || 0);
    const dripLv = state.upgrades.drip || 0;
    const socialLv = state.upgrades.social || 0;
    const foodLv = Math.min(6, state.upgrades.food || 0);

    // Muted editorial watercolor sky washes
    const skyGrads = [
      ['#98958a', '#c9c2b2'], ['#b7c2c4', '#dfd8c7'], ['#d4cfb8', '#a8bfbe'],
      ['#cf946d', '#6e5c6b'], ['#c99e57', '#3f3d47'], ['#8eb0b8', '#e6d39c'],
      ['#2b2d3c', '#524b63']
    ];
    const [topC, botC] = skyGrads[homeLv];
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, topC); grad.addColorStop(1, botC);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

    // Soft clouds / stars
    if (homeLv === 6) {
      ctx.fillStyle = '#6f94a8';
      ctx.beginPath(); ctx.arc(w * 0.78, h + 18, 92, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = CREAM;
      for (let i = 0; i < 14; i++) ctx.fillRect((i * 47 + 12) % w, (i * 23 + 8) % 68, 2.2, 2.2);
    } else {
      ctx.fillStyle = 'rgba(246, 239, 224, 0.35)';
      ctx.beginPath(); ctx.ellipse(w * 0.25, 28, 42, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(w * 0.72, 38, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Soft outline-free distant foliage & masonry wall (reel signature!)
    drawDistantFoliage(ctx, w * 0.14, h - 68, 1.0, '#6e7c58', '#8d9b72');
    drawDistantFoliage(ctx, w * 0.86, h - 64, 1.15, '#5e6e4b', '#7f8f66');

    if (homeLv >= 2 && homeLv < 6) {
      ctx.fillStyle = homeLv >= 3 ? 'rgba(42,33,27,0.45)' : 'rgba(92,80,68,0.28)';
      for (let i = 0; i < 7; i++) {
        const bw = w / 7 + 2, bh = 28 + ((i * 23) % 36);
        ctx.fillRect(i * (w / 7), h - 46 - bh, bw, bh);
        ctx.fillStyle = '#ebd498';
        ctx.fillRect(i * (w / 7) + 9, h - 38 - bh + 8, 4, 4);
        ctx.fillRect(i * (w / 7) + 21, h - 38 - bh + 18, 4, 4);
        ctx.fillStyle = homeLv >= 3 ? 'rgba(42,33,27,0.45)' : 'rgba(92,80,68,0.28)';
      }
    }

    // Low weathered brick wall backdrop strip behind the player
    drawBrickWall(ctx, 0, h - 72, w, 28, '#cfc2a6', '#8a785f', false, 123);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, h - 72); ctx.lineTo(w, h - 72); ctx.stroke();

    // Ground dirt / walnut floor
    const groundCols = ['#7f6d59', '#b89f7d', '#9a714e', '#574e47', '#c8a97e', '#d9c391', '#b8c0c8'];
    ctx.fillStyle = groundCols[homeLv];
    ctx.fillRect(0, h - 46, w, 46);
    drawGrassTufts(ctx, w * 0.2, h - 46, 1, 4, '#5a6e44');
    drawGrassTufts(ctx, w * 0.82, h - 46, -1, 4, '#5a6e44');
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, h - 46); ctx.lineTo(w, h - 46); ctx.stroke();

    // The four props align with the four full-height hit targets in the hub.
    function block(x, y, width, height, color) {
      ctx.fillStyle = color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, x, y, width, height, 3);
      ctx.fill(); ctx.stroke();
    }
    ctx.save();
    ctx.translate(w / 8, h - 40);
    drawShadow(ctx, 0, 2, 36, 6);
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(0, -i * 13); ctx.rotate(i === 1 ? 0.08 : -0.05);
      block(-27, -13, 54, 13, ['#784338','#416550','#b57932'][i]);
      block(-19, -10, 45, 7, '#f8ebc8');
      ctx.restore();
    }
    ctx.translate(w / 4, 0);
    drawShadow(ctx, 0, 3, 38, 6);
    block(-31, -29, 9, 33, '#80513c'); block(20, -29, 9, 33, '#80513c');
    block(-36, -36, 72, 11, '#b77b51'); block(-8, -25, 36, 18, '#a26442');
    block(5, -20, 10, 5, '#ecbf5c'); block(-22, -51, 15, 15, '#374358');
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-16,-49); ctx.lineTo(-9,-68); ctx.stroke();
    block(-14,-72,13,7,'#f3d57a');
    block(0,-40,24,5,'#f8ebc8');
    ctx.translate(w / 2, 0);
    drawShadow(ctx, 0, 3, 34, 5);
    block(-26,-48,52,52,'#53616b'); block(-21,-43,42,41,'#96a097');
    block(16,-40,9,10,'#d4c7ab'); block(16,-17,9,10,'#d4c7ab');
    ctx.translate(-4,-23); ctx.rotate(time*0.6);
    ctx.fillStyle = '#e9ba4d'; ctx.beginPath(); ctx.arc(0,0,12,0,Math.PI*2); ctx.fill(); ctx.stroke();
    for (let i=0;i<3;i++) { ctx.rotate(Math.PI*2/3); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,9); ctx.stroke(); }
    ctx.restore();
    drawWoodPlanks(ctx, w * 0.625 - 32, h - 46, 64, 14, 707);

    if (foodLv >= 1) {
      ctx.font = '19px system-ui, sans-serif';
      ctx.fillText(['🍜', '🌮', '🥗', '🍣', '🍾', '🦞', '✨'][foodLv], w - 56, h - 93);
    }
    if (socialLv >= 1) {
      ctx.font = '17px system-ui, sans-serif';
      ctx.fillText(socialLv >= 3 ? '💖' : '💌', w * 0.72, 34 + Math.sin(time * 2.5) * 3.5);
    }

    drawPlayer(ctx, { x: w * 0.625, y: h - 63, vx: 0, speedNow: 0, holding: false, rush: 0, invuln: 0 }, tier, time, {
      scale: 1.25, dripTier: dripLv, avatarId: state.avatar || 'leo', noBlink: true
    });

    applyPaperOverlay(ctx, 0, 0, w, h, false, 0.72);

    drawStampTag(ctx, 90, 21, window.HH_DATA.LIFE_UPGRADES[0].tiers[homeLv].toUpperCase(), {
      bg: CREAM, fg: INK, border: WALNUT_DK, fontSize: 9.2, padX: 9, h: 20, rot: -0.015, serif: true, maxW: 162
    });
  }

  function drawStoryPortrait(ctx, w, h, speaker, mood, tier, time, avatarId = 'leo') {
    if (access.reduceMotion) time = 0;
    const bgMap = {
      leo: ['#efe6d2', '#d9caa6'], mom: ['#ead9cf', '#d4b4a8'], maya: ['#d3e0de', '#a6bebb'],
      brokely: ['#e8d4bc', '#cfa57c'], boss: ['#4d414a', '#7c3a2e'], narrator: ['#e6dfce', '#cfc5b0']
    };
    const isDark = speaker === 'boss';
    const [b1, b2] = bgMap[speaker] || bgMap.narrator;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, b1); g.addColorStop(1, b2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    // Subtle backdrop wall band + soft outline-free foliage silhouette
    drawDistantFoliage(ctx, 56, h - 38, 0.9, isDark ? 'rgba(42,33,27,0.35)' : 'rgba(95,111,76,0.35)', isDark ? 'rgba(66,51,42,0.3)' : 'rgba(124,154,114,0.3)');
    drawDistantFoliage(ctx, w - 54, h - 42, 0.95, isDark ? 'rgba(42,33,27,0.35)' : 'rgba(95,111,76,0.32)', isDark ? 'rgba(66,51,42,0.3)' : 'rgba(124,154,114,0.28)');

    const stepT = Math.floor(time * 8) / 8;
    const bob = Math.sin(stepT * 3.5) * 2.2;
    const cx = w / 2, cy = h / 2 + 12 + bob;

    if (speaker === 'leo') {
      drawPlayer(ctx, { x: cx, y: cy + 8, vx: 0, speedNow: 0, holding: false, rush: 0, invuln: 0 }, tier, time, { scale: 1.9, avatarId, noBlink: true });
    } else {
      ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      if (speaker === 'brokely') {
        sketchRoundRect(ctx, -28, -28, 56, 52, 9, 0.7, 17); ctx.fillStyle = CREAM; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(32, -2, 14, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
        ctx.fillStyle = WALNUT; ctx.fillRect(-24, -22, 48, 10);
        drawMonsterEyes(ctx, -10, -2, 10, -2, false, true);
        ctx.fillStyle = CRIMSON; ctx.beginPath(); ctx.ellipse(0, 12, 9, 5 + Math.abs(Math.sin(stepT * 10)) * 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (speaker === 'boss') {
        sketchRoundRect(ctx, -28, 6, 56, 36, 10, 0.7, 21); ctx.fillStyle = '#332c36'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e0bca0'; ctx.beginPath(); ctx.arc(0, -14, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#261f1b'; ctx.fillRect(-28, -34, 56, 8); ctx.strokeRect(-28, -34, 56, 8);
        ctx.fillRect(-18, -60, 36, 26); ctx.strokeRect(-18, -60, 36, 26);
        ctx.fillStyle = CRIMSON; ctx.fillRect(-18, -40, 36, 6);
        ctx.strokeStyle = GOLD_SOFT; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(9, -15, 8, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = INK; ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(-9, -15, 2.5, 0, Math.PI * 2); ctx.arc(9, -15, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -2, 8.5, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
      } else if (speaker === 'mom' || speaker === 'maya') {
        const outfit = speaker === 'mom' ? '#9e475c' : '#4b6b7a';
        const hair = speaker === 'mom' ? '#3d2c25' : '#2e2938';
        sketchRoundRect(ctx, -25, 8, 50, 36, 11, 0.7, 33); ctx.fillStyle = outfit; ctx.fill(); ctx.stroke();
        ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -14, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#eac8a4'; ctx.beginPath(); ctx.arc(0, -12, 20.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -20, 20.5, Math.PI, 0); ctx.fill();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-6.8, -12, 2.4, 0, Math.PI * 2); ctx.arc(6.8, -12, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -5, 5.5, 0.14 * Math.PI, 0.86 * Math.PI); ctx.stroke();
      } else {
        ctx.fillStyle = '#52483e'; sketchRoundRect(ctx, -18, -36, 36, 50, 15, 0.65, 41); ctx.fill(); ctx.stroke();
        ctx.fillStyle = GOLD_SOFT; for (let i = -24; i <= 0; i += 8) ctx.fillRect(-11, i, 22, 2.8);
        ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, 38); ctx.moveTo(-18, 38); ctx.lineTo(18, 38); ctx.stroke();
      }
      ctx.restore();
    }

    applyPaperOverlay(ctx, 0, 0, w, h, isDark, 0.78);
    // Light vintage edge vignette
    const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.28, w / 2, h / 2, w * 0.68);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(42,33,27,0.22)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
  }

  return {
    bonusBanner, polarCrown: false,
    frameColor: theme => STAGES[scene(theme.propType)][3],
    INK, roundRect, drawShadow, drawArena, releaseArena, drawPlayer, drawEnemy, drawBossPreview, drawEnemyTelegraphs, drawPickup, drawLifeDiorama, drawStoryPortrait,
    applyPaperOverlay, drawStampTag, drawDistantFoliage, drawBrickWall, drawWoodPlanks
  };
})();
