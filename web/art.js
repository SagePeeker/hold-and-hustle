/* Hold & Hustle v5.0 — Hand-Drawn Editorial Ink & Watercolor Storybook Art */
'use strict';

window.HH_ART = (() => {
  const INK = '#2a211b';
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

  function editorializeFloor(hex, isDark) {
    return isDark ? mixHex(hex, '#2b2520', 0.42) : mixHex(hex, '#e6dac0', 0.56);
  }
  function editorializeWall(hex, isDark) {
    return isDark ? mixHex(hex, '#26201c', 0.35) : mixHex(hex, '#6f5c4a', 0.45);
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

  const DARK_THEMES = ['crypto', 'algo', 'blackswan', 'orbital', 'server', 'launchpad', 'asteroid', 'casino', 'dyson', 'multiverse', 'cosmic'];
  const OUTDOOR_THEMES = ['dorm', 'store', 'cafe', 'rooftop', 'housing', 'mars', 'lunar', 'yacht', 'wallst'];

  function drawArena(ctx, level, time, worldW, vaultUnlocked = true) {
    const { height, theme } = level;
    const isDark = DARK_THEMES.includes(theme.propType);
    const floorA = editorializeFloor(theme.floorA, isDark);
    const floorB = editorializeFloor(theme.floorB, isDark);
    const wallCol = editorializeWall(theme.wall, isDark);
    const trimCol = isDark ? mixHex(theme.trim, '#231b16', 0.45) : WALNUT_DK;
    const accentCol = editorializeAccent(theme.accent);
    const rng = seededRand((level.id || 1) * 991 + (level.wave || 0) * 131);

    // Outer frame fill
    ctx.fillStyle = trimCol;
    ctx.fillRect(-48, -72, worldW + 96, height + 144);

    // Base warm paper-wash floor gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, mixHex(floorA, isDark ? '#3a3028' : '#f4e6c6', 0.35));
    bgGrad.addColorStop(0.5, floorA);
    bgGrad.addColorStop(1, mixHex(floorB, isDark ? '#1e1916' : '#c9b796', 0.3));
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, worldW, height);

    // Soft staggered storybook flagstones (replaces sterile digital checkerboard!)
    const rowH = 44, colW = 54;
    ctx.save();
    for (let r = 0, y = 0; y < height; r++, y += rowH) {
      const off = (r % 2) * (colW * 0.5);
      for (let x = -off; x < worldW; x += colW) {
        const shade = rng();
        if (shade < 0.28) {
          ctx.fillStyle = floorB;
          ctx.globalAlpha = isDark ? 0.45 : 0.62;
          ctx.fillRect(x + 1, y + 1, colW - 2, Math.min(rowH - 2, height - y));
        } else if (shade > 0.88 && !isDark) {
          // Subtle warm sandstone/terracotta worn flagstone patch
          ctx.fillStyle = '#c9a684';
          ctx.globalAlpha = 0.22;
          ctx.fillRect(x + 2, y + 2, colW - 4, Math.min(rowH - 4, height - y));
        }
        ctx.globalAlpha = isDark ? 0.14 : 0.16;
        ctx.strokeStyle = isDark ? '#dfd2b6' : '#5c4734';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, colW, rowH);
      }
    }
    ctx.restore();

    // Soft watercolor puddle / soil washes across floor for organic warmth
    ctx.save();
    for (let i = 0; i < 9; i++) {
      const wx = 40 + rng() * (worldW - 80);
      const wy = 95 + rng() * (height - 190);
      const wr = 52 + rng() * 68;
      const wg = ctx.createRadialGradient(wx, wy, 4, wx, wy, wr);
      wg.addColorStop(0, isDark ? 'rgba(217,155,38,0.06)' : (i % 3 === 0 ? 'rgba(168,93,64,0.075)' : 'rgba(111,80,56,0.075)'));
      wg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Hand-drawn pencil/chalk centerline path leading toward the Payday Vault
    ctx.save();
    ctx.strokeStyle = isDark ? 'rgba(239, 230, 210, 0.14)' : 'rgba(74, 51, 34, 0.16)';
    ctx.lineWidth = 2;
    ctx.setLineDash([11, 15]);
    ctx.beginPath();
    ctx.moveTo(worldW / 2, height - 92);
    ctx.lineTo(worldW / 2, 114);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Faint faded editorial wall-stencil glyphs
    ctx.save();
    ctx.globalAlpha = isDark ? 0.16 : 0.12;
    ctx.fillStyle = isDark ? GOLD_SOFT : WALNUT_DK;
    ctx.font = `700 16px ${SERIF}`;
    ctx.textAlign = 'center';
    const symbols = {
      dorm: 'RAMEN', store: '%', cafe: 'BREW', subway: '⇄', office: 'KPI', crypto: '₿',
      wallst: '$', irs: 'TAX', rooftop: '★', penthouse: '♛', warehouse: 'BOX', sub: '↺',
      housing: 'DEED', algo: 'BYTE', yacht: '⚓', bank: 'FED', blackswan: 'SWAN', citadel: '⚔',
      monopoly: '♦', orbital: '✦', silicon: 'AI', server: 'CPU', patent: '©', launchpad: '↑',
      lunar: '☾', asteroid: '☄', casino: '♠', mars: '♂', dyson: '☀', chrono: '⌛',
      multiverse: '∞', cosmic: '✧'
    };
    const sym = symbols[theme.propType] || '$';
    for (let y = 175; y < height - 135; y += 175) {
      ctx.fillText(sym, 48, y);
      ctx.fillText(sym, worldW - 48, y + 72);
    }
    ctx.restore();

    // Subtle paper grain texture across entire floor
    applyPaperOverlay(ctx, 0, 0, worldW, height, isDark, isDark ? 0.72 : 0.9);

    // Living ambient dust motes / warm embers / drifting sage leaves
    const moteT = time;
    ctx.save();
    for (let i = 0; i < 12; i++) {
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

    // Weathered Brick/Stone masonry side walls (signature reel texture!)
    const wallW = 16;
    const brickBase = isDark ? mixHex(wallCol, '#3e332c', 0.4) : '#cfc2a6';
    const mortar = isDark ? '#241e1a' : '#85745d';
    drawBrickWall(ctx, 0, 0, wallW, height, brickBase, mortar, isDark, (level.id || 1) * 11);
    drawBrickWall(ctx, worldW - wallW, 0, wallW, height, brickBase, mortar, isDark, (level.id || 1) * 17);
    drawBrickWall(ctx, 0, 0, worldW, 20, brickBase, mortar, isDark, (level.id || 1) * 23);
    drawBrickWall(ctx, 0, height - 15, worldW, 15, brickBase, mortar, isDark, (level.id || 1) * 29);

    // Subtle grass tufts along weathered wall base on earthy/outdoor stages
    if (OUTDOOR_THEMES.includes(theme.propType) && !isDark) {
      for (let gy = 140; gy < height - 110; gy += 160) {
        drawGrassTufts(ctx, wallW + 2, gy, 1, 3, 'rgba(75, 102, 58, 0.5)');
        drawGrassTufts(ctx, worldW - wallW - 2, gy + 70, -1, 3, 'rgba(75, 102, 58, 0.5)');
      }
    }

    // Wall ink frame line + soft drop shadow onto floor
    ctx.save();
    ctx.fillStyle = 'rgba(42,33,27,0.12)';
    ctx.fillRect(wallW, 20, 6, height - 35);
    ctx.fillRect(worldW - wallW - 6, 20, 6, height - 35);
    ctx.fillRect(wallW, 20, worldW - wallW * 2, 7);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(wallW, 20, worldW - wallW * 2, height - 35);
    ctx.restore();

    // Start Zone: Planked Wooden Platform (echoes reel's hand-drawn wooden step!)
    drawShadow(ctx, worldW / 2, height - 48, 60, 7, 0.22);
    drawWoodPlanks(ctx, worldW / 2 - 58, height - 96, 116, 48, 101);
    drawStampTag(ctx, worldW / 2, height - 72, 'START • CALM', {
      bg: '#efe6d2', fg: INK, border: WALNUT_DK, fontSize: 9.5, padX: 8, h: 18, rot: 0, serif: true
    });

    // Chill Zones: Hand-stitched Sage Woven Rug patches
    for (let idx = 0; idx < (level.chillZones || []).length; idx++) {
      const cz = level.chillZones[idx];
      const breathe = 1 + Math.sin(time * 2.4 + idx) * 0.015;
      ctx.save();
      ctx.translate(cz.x, cz.y);
      ctx.scale(breathe, breathe);
      drawShadow(ctx, 2, 4, cz.w * 0.48, cz.h * 0.46, 0.14);
      sketchRoundRect(ctx, -cz.w / 2, -cz.h / 2, cz.w, cz.h, 12, 0.9, 55 + idx);
      ctx.fillStyle = isDark ? 'rgba(75, 122, 90, 0.34)' : 'rgba(124, 154, 114, 0.36)';
      ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = isDark ? '#9ec1a3' : '#3a6147';
      ctx.stroke();
      ctx.setLineDash([]);
      // Corner woven stitch accents
      ctx.strokeStyle = isDark ? '#efe6d2' : '#4a6b52';
      ctx.lineWidth = 1.4;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(sx * (cz.w / 2 - 4), sy * (cz.h / 2 - 11));
        ctx.lineTo(sx * (cz.w / 2 - 4), sy * (cz.h / 2 - 4));
        ctx.lineTo(sx * (cz.w / 2 - 11), sy * (cz.h / 2 - 4));
        ctx.stroke();
      }
      drawStampTag(ctx, 0, -cz.h / 2 + 12, `CHILL • ${cz.label}`, {
        bg: isDark ? '#2a3d31' : '#e6efe0',
        fg: isDark ? '#dbead8' : '#2f523b',
        border: isDark ? '#8bb393' : '#3a6147',
        fontSize: 8.5, padX: 6, h: 15, rot: 0, serif: true, maxW: cz.w - 14
      });
      ctx.restore();
    }

    // Payday Vault Sanctuary Doorway
    drawVault(ctx, worldW / 2, 74, time, level.isBoss, vaultUnlocked);

    // Architectural Weathered Brick/Plaster Obstacles with exposed terracotta patches & contact shadows
    for (let oi = 0; oi < (level.obstacles || []).length; oi++) {
      const ob = level.obstacles[oi];
      drawShadow(ctx, ob.x + ob.w / 2 + 4, ob.y + ob.h + 2, ob.w * 0.5, 8, 0.25);
      ctx.save();
      sketchRoundRect(ctx, ob.x, ob.y, ob.w, ob.h, 7, 0.75, 200 + oi * 13);
      ctx.save();
      ctx.clip();
      const obWall = isDark ? '#4a3d33' : '#d6cab0';
      const obMortar = isDark ? '#241e1a' : '#8f7d65';
      drawBrickWall(ctx, ob.x, ob.y, ob.w, ob.h, obWall, obMortar, isDark, 500 + oi * 31);
      // Warm plaster top rim highlight
      ctx.fillStyle = isDark ? 'rgba(239, 230, 210, 0.14)' : 'rgba(255, 250, 238, 0.42)';
      ctx.fillRect(ob.x, ob.y, ob.w, Math.min(8, ob.h * 0.35));
      // Subtle angled ink crosshatching on lower shaded edge
      ctx.strokeStyle = 'rgba(42, 33, 27, 0.22)';
      ctx.lineWidth = 1;
      for (let hx = ob.x - ob.h; hx < ob.x + ob.w; hx += 9) {
        ctx.beginPath();
        ctx.moveTo(hx, ob.y + ob.h);
        ctx.lineTo(hx + 10, ob.y + ob.h - 10);
        ctx.stroke();
      }
      ctx.restore();
      sketchRoundRect(ctx, ob.x, ob.y, ob.w, ob.h, 7, 0.75, 200 + oi * 13);
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = INK;
      ctx.stroke();

      if (ob.label) {
        drawStampTag(ctx, ob.x + ob.w / 2, ob.y + ob.h / 2, ob.label, {
          bg: isDark ? '#3a3028' : '#f4ecda',
          fg: isDark ? '#efe6d2' : INK,
          border: isDark ? '#85745d' : WALNUT_DK,
          fontSize: 8.5, padX: 5, h: 14, rot: 0, serif: false, maxW: ob.w - 8
        });
      }
      ctx.restore();
    }

    // Soft editorial vignette inside world margins for warm storybook framing
    const vig = ctx.createRadialGradient(worldW / 2, height * 0.48, Math.min(worldW, height) * 0.32, worldW / 2, height * 0.48, Math.max(worldW, height) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, isDark ? 'rgba(15,12,10,0.42)' : 'rgba(66,48,32,0.18)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, worldW, height);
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
    const avatarId = opts.avatarId || 'leo';
    const scale = opts.scale || 1;
    const cardboard = !!opts.cardboard;
    const dripTier = opts.dripTier || 0;
    const isMoving = p.speedNow > 12;
    const stepT = Math.floor(time * 10) / 10; // charming ~10fps stepped pose rhythm for micro-sway!

    // Draw dash smear afterimages behind player (in world coordinates!)
    if (Array.isArray(p.ghosts) && p.ghosts.length > 0 && !cardboard) {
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
      leo:  { skin: '#eac8a4', hair: '#3b2e26', outfit: '#7f725c', sash: '#b53324', patch: '#cfc2a6' },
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
      if (tier.level >= 8) {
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
      ctx.strokeStyle = 'rgba(42,33,27,0.22)';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(0, -1, 28, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = perfect ? GOLD_SOFT : (zenFrac < 0.3 ? CRIMSON : SAGE);
      ctx.lineWidth = perfect ? 4.2 : 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -1, 28, -Math.PI / 2, -Math.PI / 2 + zenFrac * Math.PI * 2);
      ctx.stroke();
      if (perfect) {
        drawStampTag(ctx, 0, -37, 'PARRY!', {
          bg: '#f6e2a1', fg: INK, border: MARIGOLD, fontSize: 8.5, padX: 6, h: 14, rot: -0.04, serif: true
        });
      }
      ctx.restore();
    } else if (p.zenBroken) {
      ctx.save();
      ctx.strokeStyle = 'rgba(181, 51, 36, 0.55)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(0, -1, 24, 0, Math.PI * 2); ctx.stroke();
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
      ctx.stroke();
      ctx.restore();
    }

    if (p.invuln > 0 && Math.floor(time * 16) % 2 === 0 && !opts.noBlink) ctx.globalAlpha = 0.48;

    ctx.translate(0, -bob);
    ctx.rotate(lean);
    ctx.scale(sx, sy);

    const footSwing = isMoving ? Math.sin(time * (p.isRushing ? 17 : 9.5)) * 4.5 : 0;
    const armSwing = isMoving ? Math.sin(time * (p.isRushing ? 17 : 9.5)) * 0.25 : Math.sin(stepT * 3.2) * 0.06;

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
    ctx.fillStyle = 'rgba(181, 51, 36, 0.12)';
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
        // gentle side-part tufts
        ctx.beginPath(); ctx.moveTo(-9, -20); ctx.quadraticCurveTo(-2, -24, 5, -21); ctx.stroke();
      }
      if (avatarId === 'raja') {
        ctx.fillStyle = '#2e241d';
        ctx.beginPath(); ctx.arc(0, -9.8, 9.8, 0.08 * Math.PI, 0.92 * Math.PI); ctx.fill();
      }
    }

    // Tier Hats / Crowns (muted wool & warm brass)
    if (tier.hat === 'beanie' && avatarId === 'leo') {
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
    } else if (p.blink) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-6.2, -14); ctx.lineTo(-2.6, -14);
      ctx.moveTo(2.6, -14); ctx.lineTo(6.2, -14);
      ctx.stroke();
    } else {
      ctx.fillStyle = avatarId === 'chai' ? CREAM : INK;
      ctx.beginPath();
      ctx.arc(-4.4 + lookX, -14 + lookY, 2.0, 0, Math.PI * 2);
      ctx.arc(4.4 + lookX, -14 + lookY, 2.0, 0, Math.PI * 2);
      ctx.fill();
      if (avatarId === 'chai') {
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(-4.4 + lookX * 0.5, -14, 1.0, 0, Math.PI * 2); ctx.arc(4.4 + lookX * 0.5, -14, 1.0, 0, Math.PI * 2); ctx.fill();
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

  // ---- Editorial Storybook Enemies (muted ink-wash palettes, anticipation poses, crimson stamps) ----
  function drawEnemy(ctx, e, time) {
    if (e.dead) return;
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
      ctx.fillStyle = stunned ? '#b8b0a4' : '#738248';
      traceSlime(); ctx.fill();
      ctx.save(); traceSlime(); ctx.clip();
      ctx.fillStyle = 'rgba(42, 33, 27, 0.16)';
      ctx.beginPath(); ctx.arc(9, 6, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d3dca8'; ctx.beginPath(); ctx.arc(-11, -8, 3.2, 0, Math.PI * 2); ctx.arc(13, 2, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
      traceSlime(); ctx.stroke();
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
      ctx.fillStyle = CREAM; ctx.font = `700 8.5px ${SERIF}`; ctx.textAlign = 'center';
      ctx.fillText('IRS', 0, 12);
    } else if (e.type === 'shark') {
      drawShadow(ctx, 0, 14, 22, 5.8);
      ctx.fillStyle = stunned ? '#9c948b' : '#3d6980'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 0, 23, 13.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, -11); ctx.lineTo(2, -25); ctx.lineTo(8, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, 8, -3, 15, -3, stunned, true);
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
      drawStampTag(ctx, 0, 13, hot ? 'PAY TOLL!' : 'FREE PASS', {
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
        }
      }
      ctx.fillStyle = stunned ? '#9c948b' : GOLD_SOFT; ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -4.8, -2, 4.8, -2, stunned, true);
      if (e.revWarn && !stunned) {
        drawStampTag(ctx, 0, -28, 'FLIP!', { bg: '#f6e2a1', fg: INK, border: MARIGOLD, fontSize: 7.5, padX: 4, h: 13, rot: 0, serif: true });
      }
      ctx.restore();
    } else if (e.type === 'meteor') {
      const prog = e.meteorProg || 0;
      const R = e.r || 38;
      if (e.impacting) {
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
    } else if (e.type === 'dragon') {
      const palettes = {
        crimson:  { body: '#8f291e', wing: '#591c15', crown: GOLD_SOFT, graph: '#f0cc6c' },
        obsidian: { body: '#2e3148', wing: '#1b1d2e', crown: '#9ec1d6', graph: '#cf5c4e' },
        cosmic:   { body: '#4f3a63', wing: '#2e223d', crown: GOLD_SOFT, graph: '#d99b26' }
      };
      const pal = palettes[e.style] || palettes.crimson;
      const enraged = !!e.enraged;
      if (enraged && !stunned) {
        ctx.save();
        const eg = ctx.createRadialGradient(0, 0, 20, 0, 0, 72 + Math.sin(time * 9) * 6);
        eg.addColorStop(0, 'rgba(181, 51, 36, 0.36)');
        eg.addColorStop(1, 'rgba(181, 51, 36, 0)');
        ctx.fillStyle = eg;
        ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      drawShadow(ctx, 0, 42, 48, 11, 0.32);
      const wingFlap = Math.sin(time * (enraged ? 10 : 6.2)) * 13;
      ctx.fillStyle = pal.wing; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(-78, -36 + wingFlap); ctx.lineTo(-58, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, -6); ctx.lineTo(78, -36 + wingFlap); ctx.lineTo(58, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      sketchRoundRect(ctx, -42, -36, 84, 70, 20, 1.0, 999);
      ctx.fillStyle = stunned ? '#9c948b' : pal.body; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = pal.graph; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(-24, 8); ctx.lineTo(-8, 18); ctx.lineTo(6, 12); ctx.lineTo(24, 26); ctx.stroke();
      ctx.fillStyle = pal.crown; ctx.strokeStyle = INK; ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.moveTo(-20, -36); ctx.lineTo(-24, -52); ctx.lineTo(-8, -42); ctx.lineTo(0, -56); ctx.lineTo(8, -42); ctx.lineTo(24, -52); ctx.lineTo(20, -36); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawMonsterEyes(ctx, -13.5, -10, 13.5, -10, stunned, true);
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
    ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(lx, ly, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(rx, ry, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(lx, ly, 1.9, 0, Math.PI * 2); ctx.arc(rx, ry, 1.9, 0, Math.PI * 2); ctx.fill();
    if (angry) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(lx - 5, ly - 7); ctx.lineTo(lx + 4, ly - 3); ctx.moveTo(rx + 5, ry - 7); ctx.lineTo(rx - 4, ry - 3); ctx.stroke();
    }
  }

  // Sharp crimson rubber-stamp danger barriers & red barrier lines (reel signature!)
  function drawEnemyTelegraphs(ctx, e, worldW) {
    if (e.dead || e.stun > 0) return;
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
    const bob = Math.sin(time * 4.5 + c.x * 0.1) * 2.8;
    ctx.save();
    ctx.translate(c.x, c.y + bob);
    drawShadow(ctx, 0, 12 - bob * 0.4, 8, 3, 0.16);
    if (c.kind === 'dip') {
      ctx.fillStyle = 'rgba(75, 122, 90, 0.24)';
      ctx.beginPath(); ctx.arc(0, 0, 17 + Math.sin(time * 6) * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = SAGE; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(11, 0); ctx.lineTo(0, 12); ctx.lineTo(-11, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = CREAM; ctx.font = `700 8px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('DIP', 0, 0.5);
    } else if (c.kind === 'heal') {
      ctx.fillStyle = 'rgba(181, 51, 36, 0.22)';
      ctx.beginPath(); ctx.arc(0, 0, 16.5 + Math.sin(time * 5) * 2, 0, Math.PI * 2); ctx.fill();
      sketchRoundRect(ctx, -10, -8, 20, 16, 4.5, 0.45, c.x);
      ctx.fillStyle = CREAM; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
      ctx.fillStyle = CRIMSON; ctx.fillRect(-1.8, -5, 3.6, 10); ctx.fillRect(-5, -1.8, 10, 3.6);
    } else {
      ctx.fillStyle = GOLD_SOFT; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(0, 0, 9.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = WALNUT_DK; ctx.font = `700 11px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, 0.8);
    }
    ctx.restore();
  }

  function drawLifeDiorama(ctx, w, h, state, tier, time) {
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

    // Wooden step under the hero
    drawWoodPlanks(ctx, w * 0.5 - 32, h - 46, 64, 14, 707);

    if (foodLv >= 1) {
      ctx.font = '19px system-ui, sans-serif';
      ctx.fillText(['🍜', '🌮', '🥗', '🍣', '🍾', '🦞', '✨'][foodLv], w - 52, h - 54);
    }
    if (socialLv >= 1) {
      ctx.font = '17px system-ui, sans-serif';
      ctx.fillText(socialLv >= 3 ? '💖' : '💌', w * 0.72, 34 + Math.sin(time * 2.5) * 3.5);
    }

    drawPlayer(ctx, { x: w * 0.5, y: h - 63, vx: 0, speedNow: 0, holding: false, rush: 0, invuln: 0 }, tier, time, {
      scale: 1.25, dripTier: dripLv, avatarId: state.avatar || 'leo', noBlink: true
    });

    applyPaperOverlay(ctx, 0, 0, w, h, false, 0.72);

    drawStampTag(ctx, 90, 21, window.HH_DATA.LIFE_UPGRADES[0].tiers[homeLv].toUpperCase(), {
      bg: CREAM, fg: INK, border: WALNUT_DK, fontSize: 9.2, padX: 9, h: 20, rot: -0.015, serif: true, maxW: 162
    });
  }

  function drawStoryPortrait(ctx, w, h, speaker, mood, tier, time, avatarId = 'leo') {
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
    INK, roundRect, drawShadow, drawArena, drawPlayer, drawEnemy, drawEnemyTelegraphs, drawPickup, drawLifeDiorama, drawStoryPortrait,
    applyPaperOverlay, drawStampTag, drawDistantFoliage, drawBrickWall, drawWoodPlanks
  };
})();
