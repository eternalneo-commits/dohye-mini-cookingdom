/**
 * Dohye's Mini Cookingdom — Painterly Canvas 2D Art & Particle Effects
 * Designed for warm storybook paid-app aesthetics (glossy highlights, soft shadows, tactile wood/ceramic).
 */
(function () {
  const Art = {};

  Art.roundRect = function (ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };

  /** Warm wood kitchen counter backdrop + active theme + active kitchen decor */
  Art.drawKitchenSurface = function (ctx, W, H, theme, decorList, time, bgImg) {
    // Soft upper wall / kitchen photo subtly tinted by theme
    ctx.save();
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      const scale = Math.max(W / bgImg.naturalWidth, (H * 0.45) / bgImg.naturalHeight);
      const dw = bgImg.naturalWidth * scale;
      const dh = bgImg.naturalHeight * scale;
      ctx.drawImage(bgImg, (W - dw) / 2, 0, dw, dh);
      ctx.fillStyle = theme.wallTint;
      ctx.fillRect(0, 0, W, H * 0.34);
    } else {
      const wallGrad = ctx.createLinearGradient(0, 0, 0, H * 0.34);
      wallGrad.addColorStop(0, '#FFF8EE');
      wallGrad.addColorStop(1, '#F6E7D3');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, W, H * 0.34);
    }

    // Countertop wooden table surface (bottom 76% of stage)
    const counterY = H * 0.22;
    const grad = ctx.createLinearGradient(0, counterY, 0, H);
    grad.addColorStop(0, theme.counterTop);
    grad.addColorStop(1, theme.counterGrain);
    ctx.fillStyle = grad;
    ctx.fillRect(0, counterY, W, H - counterY);

    // Subtle countertop bevel edge
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(0, counterY, W, 3);
    ctx.fillStyle = 'rgba(92,58,34,0.12)';
    ctx.fillRect(0, counterY + 3, W, 5);

    // Gentle wood grain lines
    ctx.strokeStyle = 'rgba(110, 68, 35, 0.08)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const gy = counterY + 36 + i * ((H - counterY) / 8);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(W * 0.3, gy - 6, W * 0.68, gy + 8, W, gy - 2);
      ctx.stroke();
    }

    // Soft warm sunlight vignette
    const sun = ctx.createRadialGradient(W * 0.18, H * 0.14, 10, W * 0.25, H * 0.25, W * 0.72);
    sun.addColorStop(0, 'rgba(255, 249, 224, 0.28)');
    sun.addColorStop(1, 'rgba(255, 249, 224, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, W, H);

    // Active Kitchen Decor items around top corners of countertop
    if (decorList && decorList.includes('lights')) {
      Art.drawFairyLights(ctx, W, time);
    }
    if (decorList && decorList.includes('herbs')) {
      Art.drawHerbPot(ctx, 74, counterY + 18, time);
    }
    if (decorList && decorList.includes('catmug')) {
      Art.drawCatMug(ctx, W - 82, counterY + 28, time);
    }
    if (decorList && decorList.includes('radio')) {
      Art.drawMiniRadio(ctx, W - 180, counterY + 10, time);
    }
    ctx.restore();
  };

  Art.drawFairyLights = function (ctx, W, time) {
    ctx.save();
    ctx.strokeStyle = 'rgba(115, 86, 65, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(W * 0.25, 52, W * 0.5, 22);
    ctx.quadraticCurveTo(W * 0.75, 54, W, 16);
    ctx.stroke();

    const bulbs = 9;
    for (let i = 1; i < bulbs; i++) {
      const t = i / bulbs;
      const x = W * t;
      const y = 26 + Math.sin(t * Math.PI * 2) * 14 + (i % 2 ? 6 : 0);
      const pulse = 0.75 + 0.25 * Math.sin(time * 2.4 + i * 1.1);
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 22);
      glow.addColorStop(0, `rgba(255, 232, 152, ${0.75 * pulse})`);
      glow.addColorStop(1, 'rgba(255, 232, 152, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFF5C4';
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  Art.drawHerbPot = function (ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    // Shadow
    ctx.fillStyle = 'rgba(72,44,24,0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 26, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Terracotta pot
    ctx.fillStyle = '#D47B57';
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(20, 0);
    ctx.lineTo(14, 24);
    ctx.lineTo(-14, 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#E08C68';
    Art.roundRect(ctx, -23, -6, 46, 9, 4);
    ctx.fill();
    // Swaying basil leaves
    const sway = Math.sin(time * 2) * 0.08;
    const leaves = [
      { a: -0.65 + sway, l: 22, r: 10, c: '#6FA367' },
      { a: -0.15 + sway, l: 28, r: 11, c: '#81B975' },
      { a: 0.42 + sway, l: 24, r: 10, c: '#65985D' },
      { a: 0.85 + sway, l: 18, r: 8, c: '#7AB06E' },
    ];
    leaves.forEach((lf) => {
      ctx.save();
      ctx.rotate(lf.a);
      ctx.fillStyle = lf.c;
      ctx.beginPath();
      ctx.ellipse(0, -lf.l, lf.r, lf.l * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  };

  Art.drawCatMug = function (ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(72,44,24,0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Handle
    ctx.strokeStyle = '#FFF7EB';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(17, 5, 9, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    // Mug body
    ctx.fillStyle = '#FFF8EE';
    ctx.strokeStyle = '#D9C6B2';
    ctx.lineWidth = 2;
    Art.roundRect(ctx, -18, -12, 36, 33, 10);
    ctx.fill();
    ctx.stroke();
    // Cat ears
    ctx.fillStyle = '#FFF8EE';
    ctx.beginPath();
    ctx.moveTo(-16, -10); ctx.lineTo(-12, -20); ctx.lineTo(-5, -11); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, -10); ctx.lineTo(12, -20); ctx.lineTo(5, -11); ctx.fill();
    // Cute face
    ctx.fillStyle = '#593E31';
    ctx.beginPath(); ctx.arc(-6, 4, 2, 0, Math.PI * 2); ctx.arc(6, 4, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F29C9C';
    ctx.beginPath(); ctx.arc(-10, 7, 3, 0, Math.PI * 2); ctx.arc(10, 7, 3, 0, Math.PI * 2); ctx.fill();
    // Tiny steam
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i += 2) {
      const sy = -22 - ((time * 14 + (i > 0 ? 8 : 0)) % 14);
      ctx.beginPath();
      ctx.moveTo(i * 5, sy);
      ctx.quadraticCurveTo(i * 5 + Math.sin(time * 3) * 4, sy - 6, i * 5, sy - 12);
      ctx.stroke();
    }
    ctx.restore();
  };

  Art.drawMiniRadio = function (ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(72,44,24,0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 26, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C68B59';
    ctx.strokeStyle = '#8C5A34';
    ctx.lineWidth = 2;
    Art.roundRect(ctx, -28, -8, 56, 34, 9);
    ctx.fill();
    ctx.stroke();
    // Speaker grill
    ctx.fillStyle = '#F7E7D0';
    Art.roundRect(ctx, -22, -2, 26, 22, 5);
    ctx.fill();
    ctx.strokeStyle = '#B88D68';
    ctx.lineWidth = 1.5;
    for (let ly = 2; ly <= 16; ly += 4.5) {
      ctx.beginPath(); ctx.moveTo(-18, ly); ctx.lineTo(0, ly); ctx.stroke();
    }
    // Dial
    ctx.fillStyle = '#FFF9ED';
    ctx.beginPath(); ctx.arc(15, 8, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E07A5F';
    ctx.beginPath(); ctx.arc(15, 8, 3, 0, Math.PI * 2); ctx.fill();
    // Floating music note
    const ny = -14 - ((time * 16) % 22);
    const alpha = 1 - ((time * 16) % 22) / 22;
    ctx.fillStyle = `rgba(224, 122, 95, ${alpha * 0.85})`;
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('♪', 4 + Math.sin(time * 3) * 5, ny);
    ctx.restore();
  };

  /** Tactile wooden cutting board */
  Art.drawCuttingBoard = function (ctx, cx, cy, bw, bh, theme) {
    ctx.save();
    // Soft grounded drop shadow
    ctx.fillStyle = 'rgba(72, 42, 20, 0.22)';
    Art.roundRect(ctx, cx - bw / 2 + 4, cy - bh / 2 + 12, bw, bh, 28);
    ctx.fill();

    // Board thickness edge
    ctx.fillStyle = theme.boardBorder;
    Art.roundRect(ctx, cx - bw / 2, cy - bh / 2 + 8, bw, bh, 26);
    ctx.fill();

    // Top surface
    const g = ctx.createLinearGradient(cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2);
    g.addColorStop(0, '#E8BA86');
    g.addColorStop(0.5, theme.boardBg);
    g.addColorStop(1, '#CA915B');
    ctx.fillStyle = g;
    Art.roundRect(ctx, cx - bw / 2, cy - bh / 2, bw, bh, 26);
    ctx.fill();

    // Subtle wood grain on board
    ctx.save();
    Art.roundRect(ctx, cx - bw / 2, cy - bh / 2, bw, bh, 26);
    ctx.clip();
    ctx.strokeStyle = 'rgba(130, 80, 38, 0.11)';
    ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      const y = cy + i * (bh / 7);
      ctx.beginPath();
      ctx.moveTo(cx - bw / 2, y);
      ctx.bezierCurveTo(cx - bw * 0.15, y - 8, cx + bw * 0.15, y + 8, cx + bw / 2, y - 3);
      ctx.stroke();
    }
    // Inner juice groove
    ctx.strokeStyle = 'rgba(128, 76, 35, 0.18)';
    ctx.lineWidth = 3;
    Art.roundRect(ctx, cx - bw / 2 + 16, cy - bh / 2 + 16, bw - 32, bh - 32, 18);
    ctx.stroke();
    ctx.restore();

    // Handle hole on right
    ctx.fillStyle = theme.counterGrain;
    ctx.strokeStyle = theme.boardBorder;
    ctx.lineWidth = 2;
    Art.roundRect(ctx, cx + bw / 2 - 44, cy - 28, 18, 56, 9);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  /** Ceramic plate, wooden board, or bowl with 10 distinct upgradeable shapes & glazes */
  Art.drawCeramicPlate = function (ctx, cx, cy, rx, ry, plateTool, isBowl = false) {
    ctx.save();
    const pat = plateTool?.pattern || 'none';
    const rimCol = plateTool?.rim || '#E7DDD0';
    const fillCol = plateTool?.fill || '#FFFDF8';

    // 1. Square walnut wooden board
    if (pat === 'square_wood') {
      const w = rx * 2.02, h = ry * 1.88;
      ctx.fillStyle = 'rgba(56, 32, 16, 0.24)';
      Art.roundRect(ctx, cx - w / 2 + 4, cy - h / 2 + 12, w, h, 28); ctx.fill();
      ctx.fillStyle = rimCol;
      Art.roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 26); ctx.fill();
      ctx.fillStyle = fillCol;
      Art.roundRect(ctx, cx - w / 2 + 14, cy - h / 2 + 12, w - 28, h - 24, 18); ctx.fill();
      ctx.strokeStyle = 'rgba(72, 42, 20, 0.18)'; ctx.lineWidth = 2;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - w / 2 + 24, cy + i * (h / 8));
        ctx.lineTo(cx + w / 2 - 24, cy + i * (h / 8));
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // 2. Scalloped pink petal plate
    if (pat === 'scallop_pink') {
      ctx.fillStyle = 'rgba(90, 48, 56, 0.18)';
      ctx.beginPath(); ctx.ellipse(cx + 3, cy + 12, rx * 1.03, ry * 1.02, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rimCol;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * rx * 0.88, cy + Math.sin(a) * ry * 0.88, 34, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = fillCol;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.84, ry * 0.84, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#E5A2B4'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
      return;
    }

    // Wide oval silhouette for French Mint Oval plate
    const prx = pat === 'oval_mint' ? rx * 1.12 : rx;
    const pry = pat === 'oval_mint' ? ry * 0.88 : ry;

    // Soft table shadow
    ctx.fillStyle = 'rgba(68, 42, 24, 0.2)';
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy + 12, prx * 1.02, pry * 1.01, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer ceramic rim
    const outerGrad = ctx.createRadialGradient(cx - prx * 0.25, cy - pry * 0.25, prx * 0.1, cx, cy, prx);
    outerGrad.addColorStop(0, fillCol);
    outerGrad.addColorStop(0.84, rimCol);
    outerGrad.addColorStop(1, pat === 'kintsugi' ? '#1A1718' : '#C5B5A2');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, prx, pry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Inner recessed well
    const innerGrad = ctx.createRadialGradient(cx - prx * 0.15, cy - pry * 0.15, 10, cx, cy, prx * 0.85);
    innerGrad.addColorStop(0, pat === 'kintsugi' ? '#3B3638' : '#FFFFFF');
    innerGrad.addColorStop(1, fillCol);
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, prx * (isBowl ? 0.88 : 0.82), pry * (isBowl ? 0.88 : 0.82), 0, 0, Math.PI * 2);
    ctx.fill();

    // Upgraded rim decorations
    if (pat === 'gold') {
      ctx.strokeStyle = '#E5B454'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, prx * 0.93, pry * 0.93, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(232, 189, 104, 0.55)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, prx * 0.84, pry * 0.84, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (pat === 'floral') {
      ctx.strokeStyle = '#89A8CA'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, prx * 0.92, pry * 0.92, 0, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? '#7E9EC2' : '#B4CCE4';
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * prx * 0.88, cy + Math.sin(a) * pry * 0.88, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (pat === 'kintsugi') {
      ctx.strokeStyle = '#E8B854'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx - prx * 0.9, cy - pry * 0.2);
      ctx.lineTo(cx - prx * 0.35, cy + pry * 0.08);
      ctx.lineTo(cx + prx * 0.12, cy - pry * 0.18);
      ctx.lineTo(cx + prx * 0.86, cy + pry * 0.26);
      ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy, prx * 0.93, pry * 0.93, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (pat === 'celadon') {
      ctx.strokeStyle = '#6D9B86'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, prx * 0.91, pry * 0.91, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(109, 155, 134, 0.35)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, prx * 0.84, pry * 0.84, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (pat === 'terracotta') {
      ctx.strokeStyle = '#9E5438'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, prx * 0.93, pry * 0.93, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = 'rgba(158, 84, 56, 0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, prx * 0.84, pry * 0.84, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    } else if (pat === 'check_picnic') {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? '#D95A48' : '#FFF8EC';
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * prx * 0.91, cy + Math.sin(a) * pry * 0.91, 9, 0, Math.PI * 2); ctx.fill();
      }
    } else if (pat === 'oval_mint') {
      ctx.strokeStyle = '#6BA898'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(cx, cy, prx * 0.91, pry * 0.91, 0, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(155, 134, 112, 0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, prx * 0.95, pry * 0.95, 0, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  };

  /** Draw upgraded chef knife at pointer/cut position */
  Art.drawKnife = function (ctx, x, y, angle, knifeTool) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Drop shadow
    ctx.fillStyle = 'rgba(50, 30, 15, 0.18)';
    ctx.beginPath();
    ctx.roundRect(-12, 6, 130, 26, 8);
    ctx.fill();

    // Blade
    const bladeGrad = ctx.createLinearGradient(0, -14, 0, 16);
    bladeGrad.addColorStop(0, knifeTool.blade);
    bladeGrad.addColorStop(0.75, '#F5F8FA');
    bladeGrad.addColorStop(1, knifeTool.edge);
    ctx.fillStyle = bladeGrad;
    ctx.strokeStyle = '#9BA7B2';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(82, -13);
    ctx.quadraticCurveTo(108, -12, 118, 12);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular glint
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(10, 7);
    ctx.lineTo(96, 7);
    ctx.stroke();

    // Bolster & Handle
    ctx.fillStyle = '#B8C2CC';
    ctx.fillRect(-8, -11, 10, 20);
    ctx.fillStyle = knifeTool.handle;
    Art.roundRect(ctx, -64, -10, 58, 18, 7);
    ctx.fill();
    // Rivets
    ctx.fillStyle = '#E8D5B5';
    ctx.beginPath();
    ctx.arc(-24, -1, 2.5, 0, Math.PI * 2);
    ctx.arc(-44, -1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  /** Draw upgraded whisk or ladle */
  Art.drawWhisk = function (ctx, x, y, angle, whiskTool) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Whisk wires
    ctx.strokeStyle = whiskTool.wire;
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 24, 10 + Math.abs(i) * 5, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Handle
    ctx.fillStyle = whiskTool.handle;
    Art.roundRect(ctx, -9, -76, 18, 78, 9);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    Art.roundRect(ctx, -5, -70, 5, 64, 3);
    ctx.fill();
    ctx.restore();
  };

  /** Cozy rising steam wisps */
  Art.drawSteam = function (ctx, cx, cy, spread, time, alpha = 0.45) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const phase = (time * 0.55 + i * 0.27) % 1;
      const sx = cx + (i - 1.5) * (spread * 0.42) + Math.sin(time * 2 + i) * 10;
      const sy = cy - phase * 90;
      const a = Math.sin(phase * Math.PI) * alpha;
      ctx.strokeStyle = `rgba(255, 255, 255, ${a})`;
      ctx.lineWidth = 8 - phase * 4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + Math.sin(time * 2.5 + i) * 16, sy - 22, sx - 6, sy - 42);
      ctx.stroke();
    }
    ctx.restore();
  };

  /** Cozy wooden rolling pin (반죽 밀대) */
  Art.drawRollingPin = function (ctx, x, y, angle = 0, width = 180) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(62, 36, 16, 0.2)';
    Art.roundRect(ctx, -width / 2 - 28, -10, width + 56, 30, 12); ctx.fill();
    // Handles
    ctx.fillStyle = '#B57B4C'; ctx.strokeStyle = '#7A4D2A'; ctx.lineWidth = 2.5;
    Art.roundRect(ctx, -width / 2 - 34, -10, 42, 20, 8); ctx.fill(); ctx.stroke();
    Art.roundRect(ctx, width / 2 - 8, -10, 42, 20, 8); ctx.fill(); ctx.stroke();
    // Main cylinder
    const g = ctx.createLinearGradient(0, -18, 0, 18);
    g.addColorStop(0, '#F5DEC0'); g.addColorStop(0.5, '#DEB687'); g.addColorStop(1, '#BA8A58');
    ctx.fillStyle = g;
    Art.roundRect(ctx, -width / 2, -18, width, 36, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    Art.roundRect(ctx, -width / 2 + 10, -12, width - 20, 7, 4); ctx.fill();
    ctx.restore();
  };

  /** Wide steel/wood cooking spatula (뒤집개 / 주걱 — 전·팬케이크·볶음용) */
  Art.drawSpatula = function (ctx, x, y, angle = -0.35, style = 'steel') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Drop shadow
    ctx.fillStyle = 'rgba(48, 28, 12, 0.2)';
    Art.roundRect(ctx, -28, -4, 56, 54, 10); ctx.fill();
    // Handle
    ctx.fillStyle = '#B87B4B'; ctx.strokeStyle = '#754826'; ctx.lineWidth = 2.5;
    Art.roundRect(ctx, -8, 42, 16, 86, 8); ctx.fill(); ctx.stroke();
    // Neck
    ctx.fillStyle = style === 'wood' ? '#C99662' : '#CFD6DC';
    Art.roundRect(ctx, -5, 22, 10, 26, 4); ctx.fill();
    // Flat slotted blade
    if (style === 'wood') {
      ctx.fillStyle = '#D9A874'; ctx.strokeStyle = '#8C5B32'; ctx.lineWidth = 2.5;
      Art.roundRect(ctx, -24, -18, 48, 48, 14); ctx.fill(); ctx.stroke();
    } else {
      const bg = ctx.createLinearGradient(-28, 0, 28, 0);
      bg.addColorStop(0, '#D4DCE2'); bg.addColorStop(0.5, '#F4F8FB'); bg.addColorStop(1, '#B8C4CE');
      ctx.fillStyle = bg; ctx.strokeStyle = '#7E8D99'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-28, -18); ctx.lineTo(28, -18); ctx.lineTo(22, 26); ctx.lineTo(-22, 26); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Classic spatula slots
      ctx.fillStyle = 'rgba(80, 92, 104, 0.45)';
      Art.roundRect(ctx, -14, -8, 6, 22, 3); ctx.fill();
      Art.roundRect(ctx, -3, -8, 6, 22, 3); ctx.fill();
      Art.roundRect(ctx, 8, -8, 6, 22, 3); ctx.fill();
    }
    ctx.restore();
  };

  /** Stainless chef tongs (셰프 집게) with wood grip & spring hinge */
  Art.drawTongs = function (ctx, x, y, angle = -0.5, pinching = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const spread = pinching ? 4 : 18;
    // Drop shadow
    ctx.strokeStyle = 'rgba(40, 24, 14, 0.16)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(3, 76); ctx.quadraticCurveTo(-spread + 3, 27, -spread * 0.65 + 3, -11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, 76); ctx.quadraticCurveTo(spread + 3, 27, spread * 0.65 + 3, -11); ctx.stroke();
    // Stainless arms
    ctx.strokeStyle = '#7E8D99'; ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.moveTo(0, 72); ctx.quadraticCurveTo(-spread, 24, -spread * 0.65, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 72); ctx.quadraticCurveTo(spread, 24, spread * 0.65, -14); ctx.stroke();
    ctx.strokeStyle = '#F2F6FA'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 72); ctx.quadraticCurveTo(-spread, 24, -spread * 0.65, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 72); ctx.quadraticCurveTo(spread, 24, spread * 0.65, -14); ctx.stroke();
    // Wooden grip inserts
    ctx.strokeStyle = '#B57B4C'; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(-spread * 0.36, 50); ctx.lineTo(-spread * 0.72, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(spread * 0.36, 50); ctx.lineTo(spread * 0.72, 22); ctx.stroke();
    // Hinge cap at top
    ctx.fillStyle = '#E07A5F'; ctx.strokeStyle = '#A84B32'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 72, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Scalloped silicone tips
    ctx.fillStyle = '#E07A5F'; ctx.strokeStyle = '#B35339'; ctx.lineWidth = 1.6;
    Art.roundRect(ctx, -spread * 0.65 - 6.5, -26, 13, 18, 5); ctx.fill(); ctx.stroke();
    Art.roundRect(ctx, spread * 0.65 - 6.5, -26, 13, 18, 5); ctx.fill(); ctx.stroke();
    ctx.restore();
  };

  /** Cozy soup ladle (국자) with optional shimmering broth scoop */
  Art.drawLadle = function (ctx, x, y, angle = -0.35, brothColor = null) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Soft shadow
    ctx.strokeStyle = 'rgba(40, 24, 14, 0.16)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(4, 108); ctx.stroke();
    // Long stainless shaft
    ctx.strokeStyle = '#8F9CA6'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 62); ctx.stroke();
    ctx.strokeStyle = '#F2F6FA'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-1, -10); ctx.lineTo(-1, 62); ctx.stroke();
    // Warm wooden handle
    ctx.fillStyle = '#B87C4C'; ctx.strokeStyle = '#8A5630'; ctx.lineWidth = 2.5;
    Art.roundRect(ctx, -7, 56, 14, 52, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E8BE8E';
    ctx.beginPath(); ctx.arc(0, 96, 2.5, 0, Math.PI * 2); ctx.fill();
    // Deep ladle bowl
    ctx.fillStyle = 'rgba(40, 24, 14, 0.18)';
    ctx.beginPath(); ctx.ellipse(2, -16, 28, 22, 0, 0, Math.PI * 2); ctx.fill();
    const lg = ctx.createRadialGradient(-8, -24, 4, 0, -18, 28);
    lg.addColorStop(0, '#FFFFFF'); lg.addColorStop(0.65, '#C8D3DC'); lg.addColorStop(1, '#8493A0');
    ctx.fillStyle = lg; ctx.strokeStyle = '#6A7885'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.ellipse(0, -18, 26, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Optional broth inside the ladle
    if (brothColor) {
      ctx.fillStyle = brothColor;
      ctx.beginPath(); ctx.ellipse(0, -17, 20, 14.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.ellipse(-7, -22, 7, 3.2, -0.35, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(-8, -25, 8, 3.5, -0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  };

  /** Cute bubbly washing sponge (싱크대 수세미) */
  Art.drawSponge = function (ctx, x, y, angle = 0.15) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(40, 70, 90, 0.2)';
    Art.roundRect(ctx, -34, -18, 68, 46, 14); ctx.fill();
    ctx.fillStyle = '#6E9E72'; ctx.strokeStyle = '#4B754E'; ctx.lineWidth = 2.5;
    Art.roundRect(ctx, -34, -22, 68, 40, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F7DC6F';
    Art.roundRect(ctx, -34, -22, 68, 28, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(204, 160, 48, 0.45)';
    [[-16,-10],[6,-14],[18,-4],[-4,-2],[-22,0]].forEach(([px,py]) => {
      ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  };

  /** Cozy seasoning shaker (양념통) */
  Art.drawShaker = function (ctx, x, y, angle = 0.45, color = '#FFFFFF') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(60, 38, 22, 0.2)';
    Art.roundRect(ctx, -20, -28, 40, 62, 12); ctx.fill();
    ctx.fillStyle = 'rgba(255, 253, 248, 0.92)'; ctx.strokeStyle = '#BDA48A'; ctx.lineWidth = 2.5;
    Art.roundRect(ctx, -20, -20, 40, 52, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color;
    Art.roundRect(ctx, -16, 4, 32, 24, 7); ctx.fill();
    // Metal perforated cap
    ctx.fillStyle = '#C8D0D8'; ctx.strokeStyle = '#7E8C98'; ctx.lineWidth = 2;
    Art.roundRect(ctx, -18, -32, 36, 16, 6); ctx.fill(); ctx.stroke();
    ctx.restore();
  };

  /** Quilted cozy oven mitt (오븐 장갑) */
  Art.drawOvenMitt = function (ctx, x, y, angle = -0.2) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = '#E07A5F'; ctx.strokeStyle = '#A84830'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -14, 24, Math.PI, 0);
    ctx.lineTo(24, 34); ctx.lineTo(-24, 34); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Thumb
    ctx.beginPath(); ctx.ellipse(-26, 2, 12, 16, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Cream cuff
    ctx.fillStyle = '#FFF8EC';
    Art.roundRect(ctx, -26, 22, 52, 16, 6); ctx.fill(); ctx.stroke();
    ctx.restore();
  };

  /** Particle & Floating ASMR Text system */
  Art.ParticleSystem = class {
    constructor() {
      this.particles = [];
      this.texts = [];
    }

    burst(x, y, color, count = 12, speed = 3.2) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = (0.4 + Math.random() * 0.9) * speed;
        this.particles.push({
          x, y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 1.2,
          r: 3 + Math.random() * 4.5,
          color,
          life: 1,
          decay: 0.022 + Math.random() * 0.018,
          shape: Math.random() > 0.5 ? 'circle' : 'star',
        });
      }
    }

    sparkle(x, y, color = '#FFE38A', count = 10) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 0.8 + Math.random() * 2.4;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 28,
          y: y + (Math.random() - 0.5) * 28,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 1.4,
          r: 4 + Math.random() * 5,
          color,
          life: 1,
          decay: 0.018 + Math.random() * 0.015,
          shape: 'star',
        });
      }
    }

    floatText(x, y, text, color = '#6E4532') {
      this.texts.push({
        x, y, text, color,
        vy: -1.1,
        life: 1,
        scale: 0.7,
      });
    }

    update() {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.life -= p.decay;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.y += t.vy;
        t.scale += (1.05 - t.scale) * 0.16;
        t.life -= 0.02;
        if (t.life <= 0) this.texts.splice(i, 1);
      }
    }

    draw(ctx) {
      ctx.save();
      this.particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        if (p.shape === 'star') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.beginPath();
          for (let k = 0; k < 4; k++) {
            const ang = (k * Math.PI) / 2;
            ctx.lineTo(Math.cos(ang) * p.r * 1.4, Math.sin(ang) * p.r * 1.4);
            ctx.lineTo(Math.cos(ang + Math.PI / 4) * p.r * 0.45, Math.sin(ang + Math.PI / 4) * p.r * 0.45);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      this.texts.forEach((t) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, t.life * 1.4));
        ctx.translate(t.x, t.y);
        ctx.scale(t.scale, t.scale);
        ctx.font = '800 22px "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(255, 252, 245, 0.95)';
        ctx.strokeText(t.text, 0, 0);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, 0, 0);
        ctx.restore();
      });
      ctx.restore();
    }
  };

  /** Reusable topping & ingredient painters */
  Art.drawTopping = function (ctx, type, x, y, scale = 1, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    switch (type) {
      case 'chashu': {
        // Glossy braised pork belly slice
        ctx.fillStyle = 'rgba(65,30,15,0.22)';
        ctx.beginPath(); ctx.ellipse(2, 5, 42, 27, 0, 0, Math.PI * 2); ctx.fill();
        const g = ctx.createRadialGradient(-8, -6, 4, 0, 0, 42);
        g.addColorStop(0, '#F3CEB1');
        g.addColorStop(0.55, '#C78055');
        g.addColorStop(1, '#7D3E21');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(0, 0, 40, 26, 0, 0, Math.PI * 2); ctx.fill();
        // Fat marbling swirl
        ctx.strokeStyle = 'rgba(255, 236, 215, 0.72)';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, 0, 16, 0.2, Math.PI * 1.55); ctx.stroke();
        // Caramelized glaze shine
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath(); ctx.ellipse(-12, -10, 10, 4, -0.3, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'egg': {
        // Jammy soft-boiled ajitama egg half
        ctx.fillStyle = 'rgba(70,45,25,0.18)';
        ctx.beginPath(); ctx.ellipse(2, 5, 31, 23, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFDF7';
        ctx.strokeStyle = '#D7B996';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 0, 30, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Jammy amber yolk
        const yg = ctx.createRadialGradient(-3, -3, 2, 0, 1, 14);
        yg.addColorStop(0, '#FFB833');
        yg.addColorStop(0.7, '#F07D19');
        yg.addColorStop(1, '#C9560A');
        ctx.fillStyle = yg;
        ctx.beginPath(); ctx.ellipse(2, 1, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.ellipse(-2, -3, 4.5, 2.5, -0.4, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'naruto': {
        // Pink swirl fish cake
        ctx.fillStyle = 'rgba(70,45,25,0.16)';
        ctx.beginPath(); ctx.arc(2, 4, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFDF9';
        ctx.strokeStyle = '#EBD9CA';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2;
          const r = 21 + (i % 2 === 0 ? 3 : 0);
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Pink spiral
        ctx.strokeStyle = '#F28AA2';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let t = 0; t < 15; t += 0.35) {
          const r = t * 0.95;
          const px = Math.cos(t) * r;
          const py = Math.sin(t) * r;
          if (t === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        break;
      }
      case 'nori': {
        // Roasted crispy nori sheet
        ctx.fillStyle = 'rgba(30,30,20,0.22)';
        Art.roundRect(ctx, -20, -28, 44, 54, 4);
        ctx.fill();
        const ng = ctx.createLinearGradient(-22, -30, 22, 26);
        ng.addColorStop(0, '#2F3D2A');
        ng.addColorStop(0.5, '#1F2B1D');
        ng.addColorStop(1, '#374830');
        ctx.fillStyle = ng;
        Art.roundRect(ctx, -22, -30, 44, 54, 4);
        ctx.fill();
        // Crispy texture speckles
        ctx.fillStyle = 'rgba(130, 165, 98, 0.25)';
        for (let i = 0; i < 12; i++) {
          ctx.fillRect(-16 + (i * 11) % 32, -24 + (i * 17) % 44, 4, 2);
        }
        break;
      }
      case 'scallion': {
        // Cluster of freshly chopped green onion rings
        const offsets = [[-10, -4], [4, -8], [12, 2], [-2, 6], [-12, 8], [7, 10]];
        offsets.forEach(([ox, oy], idx) => {
          ctx.fillStyle = idx % 2 === 0 ? '#5FA34F' : '#7BC265';
          ctx.beginPath(); ctx.arc(ox, oy, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#EBF7D8';
          ctx.beginPath(); ctx.arc(ox, oy, 3.6, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'sesame': {
        for (let i = 0; i < 11; i++) {
          const ang = i * 1.9;
          const dist = 4 + (i % 4) * 7;
          ctx.save();
          ctx.translate(Math.cos(ang) * dist, Math.sin(ang) * dist);
          ctx.rotate(ang);
          ctx.fillStyle = i % 3 === 0 ? '#F2D399' : '#FFF4D6';
          ctx.beginPath(); ctx.ellipse(0, 0, 4, 2.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        break;
      }
      case 'butter': {
        // Melting square honey butter pat
        ctx.fillStyle = 'rgba(255, 224, 120, 0.45)';
        ctx.beginPath(); ctx.ellipse(0, 8, 28, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F7D362';
        Art.roundRect(ctx, -20, -14, 40, 26, 7);
        ctx.fill();
        ctx.fillStyle = '#FFE999';
        Art.roundRect(ctx, -18, -14, 36, 15, 6);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        Art.roundRect(ctx, -12, -10, 14, 5, 3);
        ctx.fill();
        break;
      }
      case 'strawberry': {
        // Glossy halved red strawberry
        ctx.fillStyle = 'rgba(80,25,25,0.18)';
        ctx.beginPath(); ctx.ellipse(2, 4, 18, 20, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#E84A5F';
        ctx.beginPath();
        ctx.moveTo(0, 20);
        ctx.bezierCurveTo(-20, 10, -22, -14, 0, -16);
        ctx.bezierCurveTo(22, -14, 20, 10, 0, 20);
        ctx.fill();
        // Inner white-pink heart
        ctx.fillStyle = '#FFD3DA';
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.bezierCurveTo(-10, 5, -10, -8, 0, -9);
        ctx.bezierCurveTo(10, -8, 10, 5, 0, 12);
        ctx.fill();
        // Green calyx
        ctx.fillStyle = '#5CA859';
        ctx.beginPath();
        ctx.ellipse(-6, -15, 7, 3.5, -0.3, 0, Math.PI * 2);
        ctx.ellipse(6, -15, 7, 3.5, 0.3, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'banana': {
        ctx.fillStyle = 'rgba(80,60,25,0.15)';
        ctx.beginPath(); ctx.arc(2, 4, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FCE89E';
        ctx.strokeStyle = '#E7C86B';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#D9B664';
        for (let i = 0; i < 3; i++) {
          const a = i * (Math.PI * 2 / 3);
          ctx.beginPath(); ctx.arc(Math.cos(a) * 4, Math.sin(a) * 4, 1.5, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case 'cream': {
        // Swirled whipped cream dollop
        ctx.fillStyle = 'rgba(80,60,40,0.14)';
        ctx.beginPath(); ctx.ellipse(0, 10, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFDF9';
        ctx.strokeStyle = '#EFE3D5';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 5, 24, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -4, 17, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-10, -8); ctx.quadraticCurveTo(0, -24, 8, -14); ctx.quadraticCurveTo(10, -8, 0, -6);
        ctx.fill();
        break;
      }
      case 'mint': {
        ctx.fillStyle = '#4E9A51';
        ctx.beginPath(); ctx.ellipse(-9, 0, 12, 6.5, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#62B362';
        ctx.beginPath(); ctx.ellipse(9, -2, 12, 6.5, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#A8E0A0';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-2, -1); ctx.moveTo(2, -1); ctx.lineTo(14, -3); ctx.stroke();
        break;
      }
      case 'icecream': {
        // Creamy vanilla bean ice cream scoop
        ctx.fillStyle = 'rgba(70,45,25,0.18)';
        ctx.beginPath(); ctx.ellipse(2, 16, 30, 12, 0, 0, Math.PI * 2); ctx.fill();
        const ig = ctx.createRadialGradient(-8, -10, 4, 0, 0, 30);
        ig.addColorStop(0, '#FFFDF6');
        ig.addColorStop(0.75, '#F8EBD0');
        ig.addColorStop(1, '#E5D0AA');
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
        // Ruffled scoop base
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath(); ctx.arc(i * 11, 14, 9, 0, Math.PI * 2); ctx.fill();
        }
        // Tiny vanilla bean specks
        ctx.fillStyle = '#6A4E3D';
        [[-8, -6], [6, -10], [10, 2], [-12, 6], [0, 4], [4, 12]].forEach(([vx, vy]) => {
          ctx.beginPath(); ctx.arc(vx, vy, 1.3, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'raspberry': {
        // Jewel-like cluster of drupelets
        ctx.fillStyle = 'rgba(90,20,30,0.2)';
        ctx.beginPath(); ctx.arc(2, 5, 13, 0, Math.PI * 2); ctx.fill();
        const dots = [[-6,-4],[0,-7],[6,-4],[-7,2],[0,0],[7,2],[-4,7],[4,7],[0,9]];
        dots.forEach(([dx, dy]) => {
          ctx.fillStyle = '#D93250';
          ctx.beginPath(); ctx.arc(dx, dy, 5.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,195,210,0.6)';
          ctx.beginPath(); ctx.arc(dx - 1.5, dy - 1.5, 1.7, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'chocodrizzle': {
        ctx.strokeStyle = '#4A2514';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-24, -10);
        ctx.bezierCurveTo(-12, -22, -6, 12, 4, -6);
        ctx.bezierCurveTo(14, -20, 18, 14, 26, 2);
        ctx.stroke();
        break;
      }
      case 'sausage': {
        ctx.fillStyle = 'rgba(70,25,20,0.2)';
        ctx.beginPath(); ctx.ellipse(2, 5, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#C95442';
        ctx.beginPath(); ctx.ellipse(0, 0, 23, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#F5B5A4'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-8, -7); ctx.lineTo(-4, 7); ctx.moveTo(4, -7); ctx.lineTo(8, 7); ctx.stroke();
        break;
      }
      case 'cheese': {
        ctx.fillStyle = 'rgba(180,145,70,0.2)';
        ctx.beginPath(); ctx.ellipse(1, 5, 24, 17, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF9E8';
        ctx.strokeStyle = '#EAD8B0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 23, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath(); ctx.ellipse(-6, -5, 7, 3, -0.3, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'katsu': {
        ctx.fillStyle = 'rgba(75,40,15,0.22)';
        Art.roundRect(ctx, -34, -12, 70, 30, 12); ctx.fill();
        const kg = ctx.createLinearGradient(0, -16, 0, 16);
        kg.addColorStop(0, '#E39D46'); kg.addColorStop(1, '#B36824');
        ctx.fillStyle = kg;
        Art.roundRect(ctx, -34, -16, 68, 28, 12); ctx.fill();
        ctx.fillStyle = '#F7DFC4';
        Art.roundRect(ctx, -28, 2, 56, 8, 4); ctx.fill();
        break;
      }
      case 'bacon': {
        ctx.fillStyle = '#C95448';
        Art.roundRect(ctx, -28, -10, 56, 20, 7); ctx.fill();
        ctx.fillStyle = '#F8D4CA';
        Art.roundRect(ctx, -26, -3, 52, 6, 3); ctx.fill();
        break;
      }
      case 'shrimp': {
        ctx.fillStyle = 'rgba(80,35,20,0.18)';
        ctx.beginPath(); ctx.arc(2, 4, 20, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#F27D57'; ctx.lineWidth = 13; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, 13, 0.3, Math.PI * 1.55); ctx.stroke();
        ctx.strokeStyle = '#FFF4E6'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 13, 0.5, Math.PI * 1.35); ctx.stroke();
        break;
      }
      case 'salmon': {
        ctx.fillStyle = '#F28664';
        Art.roundRect(ctx, -26, -14, 52, 28, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(255,235,220,0.75)'; ctx.lineWidth = 2.5;
        for (let i = -14; i <= 14; i += 10) {
          ctx.beginPath(); ctx.moveTo(i, -12); ctx.lineTo(i + 6, 12); ctx.stroke();
        }
        break;
      }
      case 'avocado': {
        ctx.fillStyle = '#7DB35C';
        ctx.beginPath(); ctx.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#D9EEB0';
        ctx.beginPath(); ctx.ellipse(0, 0, 18, 8.5, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'mushroom': {
        ctx.fillStyle = '#9C7559';
        ctx.beginPath(); ctx.arc(0, -2, 16, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#EFE2D1';
        Art.roundRect(ctx, -6, -2, 12, 14, 4); ctx.fill();
        break;
      }
      case 'tomato': {
        ctx.fillStyle = '#E84C41';
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFA396';
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF0B8';
        ctx.beginPath(); ctx.arc(-3, -2, 1.8, 0, Math.PI * 2); ctx.arc(3, 2, 1.8, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'kiwi': {
        ctx.fillStyle = '#8BC34A';
        ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#E9F5C2';
        ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3D352E';
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(Math.cos(a) * 9.5, Math.sin(a) * 9.5, 1.3, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case 'mango': {
        ctx.fillStyle = '#F7B32B';
        Art.roundRect(ctx, -14, -14, 28, 28, 7); ctx.fill();
        ctx.fillStyle = '#FFE07A';
        Art.roundRect(ctx, -10, -10, 14, 12, 4); ctx.fill();
        break;
      }
      case 'dalgona': {
        ctx.fillStyle = '#D99B50';
        Art.roundRect(ctx, -15, -13, 30, 26, 6); ctx.fill();
        ctx.fillStyle = '#F3C886';
        Art.roundRect(ctx, -11, -9, 16, 12, 4); ctx.fill();
        break;
      }
      case 'peach': {
        ctx.fillStyle = '#F7A399';
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFE0D8';
        ctx.beginPath(); ctx.arc(-4, -4, 7, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'lemon': {
        ctx.fillStyle = '#F5DC5B';
        ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF9C9';
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#F5DC5B'; ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); ctx.stroke();
        }
        break;
      }
      case 'apple': {
        ctx.fillStyle = '#E05344';
        ctx.beginPath(); ctx.arc(0, 0, 16, -0.4, Math.PI + 0.4); ctx.fill();
        ctx.fillStyle = '#FFF4D4';
        ctx.beginPath(); ctx.arc(0, 0, 12.5, -0.4, Math.PI + 0.4); ctx.fill();
        break;
      }
      case 'tofu': {
        ctx.fillStyle = '#E6DEC8'; Art.roundRect(ctx, -16, -11, 32, 26, 5); ctx.fill();
        ctx.fillStyle = '#FFFDF5'; ctx.strokeStyle = '#DFD2B8'; ctx.lineWidth = 2;
        Art.roundRect(ctx, -16, -15, 32, 24, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillRect(-10, -10, 10, 5);
        break;
      }
      case 'potato': {
        ctx.fillStyle = '#C9985E'; ctx.strokeStyle = '#996C3B'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 19, 14, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8C5F30';
        ctx.beginPath(); ctx.arc(-6, -4, 1.8, 0, Math.PI * 2); ctx.arc(7, 3, 1.8, 0, Math.PI * 2); ctx.arc(2, -6, 1.5, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'fries': {
        ctx.fillStyle = '#E09A2D';
        [[-10, -2, -0.2], [-2, -4, 0.05], [6, -1, 0.22], [11, 2, 0.35]].forEach(([fx, fy, r]) => {
          ctx.save(); ctx.translate(fx, fy); ctx.rotate(r);
          ctx.fillStyle = '#F7C948'; ctx.strokeStyle = '#C98924'; ctx.lineWidth = 1.6;
          Art.roundRect(ctx, -4, -17, 8, 34, 3); ctx.fill(); ctx.stroke();
          ctx.restore();
        });
        break;
      }
      case 'fish': {
        ctx.fillStyle = '#E8AA42'; ctx.strokeStyle = '#B8761F'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 0, 22, 12, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF5D6';
        ctx.beginPath(); ctx.ellipse(-2, -2, 14, 6, -0.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#D9942E';
        ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(25, -8); ctx.lineTo(25, 8); ctx.closePath(); ctx.fill();
        break;
      }
      case 'noodle': {
        ctx.strokeStyle = '#F5D26B'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(-18, i * 8);
          ctx.bezierCurveTo(-6, i * 8 - 8, 6, i * 8 + 8, 18, i * 8);
          ctx.stroke();
        }
        ctx.strokeStyle = '#FFF4C2'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-16, -2); ctx.bezierCurveTo(-4, -9, 6, 6, 16, -1); ctx.stroke();
        break;
      }
      case 'rice': {
        ctx.fillStyle = '#FFFDF7'; ctx.strokeStyle = '#E3D7C3'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 2, 18, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(210,196,170,0.6)';
        [[-6,-2],[4,-4],[8,4],[-4,6],[0,0]].forEach(([rx, ry]) => {
          ctx.beginPath(); ctx.ellipse(rx, ry, 3.2, 1.8, 0.3, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'meat': {
        ctx.fillStyle = '#A84836'; ctx.strokeStyle = '#6E281C'; ctx.lineWidth = 2.2;
        Art.roundRect(ctx, -20, -12, 40, 24, 10); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#F5D8CE'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-12, -5); ctx.quadraticCurveTo(0, 2, 13, -4); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-10, 5); ctx.quadraticCurveTo(2, 0, 12, 6); ctx.stroke();
        break;
      }
      case 'chicken': {
        ctx.fillStyle = '#DF953E'; ctx.strokeStyle = '#A35E1B'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(-4, 0, 16, 12, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF5E0'; ctx.strokeStyle = '#D9C3A3'; ctx.lineWidth = 2;
        Art.roundRect(ctx, 9, -4, 12, 8, 3); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(21, -4, 4, 0, Math.PI * 2); ctx.arc(21, 4, 4, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'kimchi': {
        ctx.fillStyle = '#E04D32'; ctx.strokeStyle = '#9E2918'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-18, 6); ctx.quadraticCurveTo(-4, -16, 18, -4); ctx.quadraticCurveTo(8, 16, -18, 6); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#FFD1BA'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-10, 2); ctx.quadraticCurveTo(0, -6, 10, -1); ctx.stroke();
        break;
      }
      case 'chili': {
        ctx.fillStyle = '#E03B2E'; ctx.strokeStyle = '#991E16'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 2, 16, 7, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#4C8C3A'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(12, -4); ctx.lineTo(18, -10); ctx.stroke();
        break;
      }
      case 'garlic': {
        ctx.fillStyle = '#FFF9E8'; ctx.strokeStyle = '#D6C5A3'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 2, 13, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#E0D2B4'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 2, 7, -1.2, 1.2); ctx.stroke();
        break;
      }
      case 'clam': {
        ctx.fillStyle = '#8C929A'; ctx.strokeStyle = '#585E66'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 4, 15, Math.PI, 0); ctx.quadraticCurveTo(0, 18, -15, 4); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#C9CED4'; ctx.lineWidth = 1.5;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(i * 6, -6); ctx.stroke();
        }
        break;
      }
      case 'dumpling': {
        ctx.fillStyle = '#FFF8E8'; ctx.strokeStyle = '#D6C0A2'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 4, 16, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#C9B08F'; ctx.lineWidth = 1.6;
        [-8, -3, 3, 8].forEach((px) => {
          ctx.beginPath(); ctx.moveTo(px, -10); ctx.lineTo(px * 0.6, -2); ctx.stroke();
        });
        break;
      }
      case 'carrot': {
        ctx.fillStyle = '#EE782E'; ctx.strokeStyle = '#B85014'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#F7A459';
        ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'broccoli': {
        ctx.fillStyle = '#85B865';
        Art.roundRect(ctx, -5, 2, 10, 14, 4); ctx.fill();
        ctx.fillStyle = '#4B8E42';
        ctx.beginPath(); ctx.arc(-8, -4, 9, 0, Math.PI * 2); ctx.arc(8, -4, 9, 0, Math.PI * 2); ctx.arc(0, -10, 10, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'corn': {
        ctx.fillStyle = '#F7CF48'; ctx.strokeStyle = '#C99824'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(-6, -2, 8, 0, Math.PI * 2); ctx.arc(6, -2, 8, 0, Math.PI * 2); ctx.arc(0, 7, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      }
      case 'blueberry': {
        [[-7, 3], [7, 2], [0, -6]].forEach(([bx, by]) => {
          ctx.fillStyle = '#4B5B9A'; ctx.strokeStyle = '#2F3B6E'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(bx, by, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#8FA0D8';
          ctx.beginPath(); ctx.arc(bx - 2.5, by - 2.5, 2.5, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'melon': {
        ctx.fillStyle = '#A8E07E'; ctx.strokeStyle = '#6FA64A'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#E0F7C8';
        ctx.beginPath(); ctx.arc(-4, -4, 5, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'tteok': {
        ctx.fillStyle = '#FFF8EC'; ctx.strokeStyle = '#E0684C'; ctx.lineWidth = 2.4;
        Art.roundRect(ctx, -18, -8, 36, 16, 8); ctx.fill(); ctx.stroke();
        break;
      }
      case 'onion': {
        ctx.fillStyle = '#F5EEF2'; ctx.strokeStyle = '#B89AB0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#DEC8D8'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.stroke();
        break;
      }
      case 'crab': {
        ctx.fillStyle = '#E85D42'; ctx.strokeStyle = '#B0341E'; ctx.lineWidth = 2;
        Art.roundRect(ctx, -18, -9, 36, 18, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF2EB';
        Art.roundRect(ctx, -10, -5, 16, 8, 4); ctx.fill();
        break;
      }
      case 'cinnamon': {
        ctx.fillStyle = '#B56E34'; ctx.strokeStyle = '#7D451B'; ctx.lineWidth = 2;
        Art.roundRect(ctx, -18, -7, 36, 14, 6); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#E8B87E'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(12, -2); ctx.stroke();
        break;
      }
      case 'bread': {
        ctx.fillStyle = '#E6B26B'; ctx.strokeStyle = '#B37630'; ctx.lineWidth = 2.2;
        Art.roundRect(ctx, -18, -11, 36, 22, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF4D8';
        Art.roundRect(ctx, -13, -7, 26, 14, 6); ctx.fill();
        break;
      }
      case 'rib': {
        ctx.fillStyle = '#6E2E1E'; ctx.strokeStyle = '#47190E'; ctx.lineWidth = 2.2;
        Art.roundRect(ctx, -20, -10, 40, 20, 9); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#D9643C'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(12, -2); ctx.stroke();
        ctx.fillStyle = '#F5EDE0';
        ctx.fillRect(-16, 6, 6, 8); ctx.fillRect(10, 6, 6, 8);
        break;
      }
      case 'octopus': {
        ctx.fillStyle = '#F2B8A6'; ctx.strokeStyle = '#C97862'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -3, 12, Math.PI, 0); ctx.lineTo(12, 8); ctx.lineTo(-12, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#D98670'; ctx.lineWidth = 3;
        [-8, -2, 4, 9].forEach((tx) => {
          ctx.beginPath(); ctx.moveTo(tx, 7); ctx.lineTo(tx + 2, 15); ctx.stroke();
        });
        break;
      }
      case 'ketchup': {
        // Cute ramekin cup of glossy red ketchup
        ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#D9CFC4'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 3, 15, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#D93B2B';
        ctx.beginPath(); ctx.ellipse(0, 2, 11.5, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,220,210,0.65)';
        ctx.beginPath(); ctx.ellipse(-4, 0, 4, 2, -0.3, 0, Math.PI * 2); ctx.fill();
        break;
      }
    }
    ctx.restore();
  };

  // Cached HTMLImageElements for all 102 illustrated dish photos
  const _dishImgCache = new Map();
  Art.getDishImage = function (dishKey) {
    if (!dishKey) return null;
    if (_dishImgCache.has(dishKey)) {
      const entry = _dishImgCache.get(dishKey);
      return entry.complete && entry.naturalWidth > 0 ? entry : null;
    }
    const assets = window.COOKINGDOM_ASSETS;
    const src = (assets && assets.dishes && assets.dishes[dishKey]) || (assets && assets[dishKey]);
    if (!src || typeof src !== 'string' || !src.startsWith('data:image')) return null;
    const img = new Image();
    img.src = src;
    _dishImgCache.set(dishKey, img);
    return img.complete && img.naturalWidth > 0 ? img : null;
  };

  /** Buildable Un-topped Vector Base Renderer: kids apply ingredients step-by-step so the result grows to resemble the menu illustration */
  Art.drawDishBase = function (ctx, baseId, cx, cy, plateTool, time, opts = {}) {
    const KEY_TO_VECTOR_BASE = {
      muffin: 'muffin', fries: 'fries', parfait: 'parfait', fishandchips: 'fishandchips',
      mapotofu: 'mapotofu', clamchowder: 'clamchowder', jeyukbokkeum: 'jeyukbokkeum',
      bungeoppang: 'bungeoppang', corndog: 'corndog', takoyaki: 'takoyaki', churros: 'churros',
      popcorn: 'popcorn', scone: 'scone', cinnamonroll: 'cinnamonroll', okonomiyaki: 'okonomiyaki',
      haemulpajeon: 'haemulpajeon', hotdog: 'hotdog', skewer: 'skewer', tonkatsu: 'tonkatsu',
      friedchicken: 'friedchicken', cheesecake: 'cheesecake', rollcake: 'rollcake',
      potatosoup: 'potatosoup', galbitang: 'galbitang', samgyetang: 'samgyetang',
      kimchijjigae: 'kimchijjigae', doenjangjjigae: 'doenjangjjigae', bulgogi: 'bulgogi',
      blueberrysmoothie: 'blueberrysmoothie', icecreamcone: 'icecreamcone', rolledice: 'rolledice',
      lasagna: 'lasagna', gratin: 'gratin', grilledfish: 'grilledfish', lobster: 'lobster',
      kingcrab: 'kingcrab', udon: 'creamudon', pho: 'ramen', tomyum: 'kimchijjigae',
      jjamppong: 'kimchijjigae', naengmyeon: 'ramen', soba: 'ramen', risotto: 'creamudon',
      padthai: 'pasta', japchae: 'pasta', jjajangmyeon: 'pasta', vongole: 'pasta',
      carbonara: 'pasta', basilpasta: 'pasta', gyudon: 'donburi', nasigoreng: 'friedrice',
      kimchirice: 'friedrice', banhmi: 'sandwich', bagel: 'sandwich', fruitsando: 'sandwich',
      onigiri: 'gimbap', quesadilla: 'taco', nachos: 'taco', caprese: 'salad',
      roastturkey: 'steak', bbqribs: 'steak', gambas: 'steak', sundae: 'skewer',
      americanbf: 'benedict', frenchtoast: 'pancake', hotteok: 'pancake', eggtart: 'brulee',
      mangobingsu: 'bingsu_mango', melonbingsu: 'bingsu_mango', dalgona: 'latte_coffee',
      espresso: 'latte_coffee', affogato: 'latte_coffee', matchalatte: 'latte_matcha',
      peachade: 'ade_peach', tteokbokki: 'tteokbokki', ramen: 'ramen',
      bibimbap: 'bibimbap', crepe: 'crepe', croissant: 'croissant',
    };
    const resolvedBase = (opts.dishKey && KEY_TO_VECTOR_BASE[opts.dishKey]) || baseId;
    const bowlBases = [
      'ramen', 'tteokbokki', 'donburi', 'creamudon', 'bingsu_berry', 'bingsu_mango',
      'soup', 'salad', 'bibimbap', 'dumpling', 'bowl', 'mapotofu', 'potatosoup',
      'galbitang', 'samgyetang', 'kimchijjigae', 'doenjangjjigae', 'bulgogi',
    ];
    const drinkBases = [
      'latte_coffee', 'latte_matcha', 'ade_peach', 'parfait', 'blueberrysmoothie',
      'popcorn', 'icecreamcone', 'rolledice', 'tallglass',
    ];
    const noPlateBases = ['fries', 'bungeoppang', 'corndog', 'takoyaki', 'clamchowder', 'skewer', 'lasagna', 'gratin'];
    const isBowl = bowlBases.includes(resolvedBase);
    const isGlass = drinkBases.includes(resolvedBase);
    const skipOuterPlate = isGlass || noPlateBases.includes(resolvedBase);

    if (!skipOuterPlate) {
      Art.drawCeramicPlate(ctx, cx, cy + (isBowl ? 0 : 12), isBowl ? 205 : 216, isBowl ? 194 : 178, plateTool, isBowl);
    } else if (isGlass) {
      // Cozy coaster under tall glass / parfait / bucket / cup
      ctx.save();
      ctx.fillStyle = 'rgba(72, 42, 20, 0.16)';
      ctx.beginPath(); ctx.ellipse(cx + 3, cy + 122, 118, 38, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E5C399';
      ctx.strokeStyle = '#C49A6C'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy + 114, 114, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    switch (resolvedBase) {
      case 'ramen': {
        const bg = ctx.createRadialGradient(cx - 30, cy - 30, 15, cx, cy, 172);
        bg.addColorStop(0, '#FAE2B4'); bg.addColorStop(0.7, '#E0A862'); bg.addColorStop(1, '#BE7F3A');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(cx, cy, 172, 162, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FCE18A'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(cx - 105, cy + i * 20);
          ctx.bezierCurveTo(cx - 40, cy + i * 20 - 18, cx + 40, cy + i * 20 + 18, cx + 105, cy + i * 20);
          ctx.stroke();
        }
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 90, 180, time, 0.34);
        break;
      }
      case 'tteokbokki': {
        const g = ctx.createRadialGradient(cx - 20, cy - 20, 15, cx, cy, 168);
        g.addColorStop(0, '#F79A7C'); g.addColorStop(1, '#D95D42');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(cx, cy, 168, 156, 0, 0, Math.PI * 2); ctx.fill();
        // Plump rice cakes (떡)
        for (let i = 0; i < 8; i++) {
          const a = i * 0.8 + 0.2;
          const rx = cx + Math.cos(a) * (42 + (i % 2) * 44);
          const ry = cy + Math.sin(a) * (35 + (i % 2) * 35);
          ctx.save(); ctx.translate(rx, ry); ctx.rotate(a);
          ctx.fillStyle = '#FFF5E0'; ctx.strokeStyle = '#E0694A'; ctx.lineWidth = 2;
          Art.roundRect(ctx, -26, -10, 52, 20, 10); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 85, 160, time, 0.35);
        break;
      }
      case 'donburi':
      case 'friedrice': {
        const isKimchi = baseId === 'friedrice';
        const rg = ctx.createRadialGradient(cx - 20, cy - 20, 18, cx, cy, 150);
        rg.addColorStop(0, isKimchi ? '#F08A62' : '#FFFDF7');
        rg.addColorStop(1, isKimchi ? '#C95434' : '#EDE2CE');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.ellipse(cx, cy, isKimchi ? 148 : 162, isKimchi ? 118 : 150, 0, 0, Math.PI * 2); ctx.fill();
        // Rice texture dots
        ctx.fillStyle = isKimchi ? 'rgba(255,220,190,0.45)' : 'rgba(210,192,165,0.45)';
        for (let i = 0; i < 28; i++) {
          const a = i * 2.3; const d = 18 + (i % 6) * 20;
          ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, 5, 2.8, a, 0, Math.PI * 2); ctx.fill();
        }
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 85, 150, time, 0.3);
        break;
      }
      case 'sushiplate': {
        // 4 cute golden yubu pockets arranged neatly
        [[-68, -26], [68, -26], [-68, 42], [68, 42]].forEach(([ox, oy]) => {
          ctx.fillStyle = '#D9944A'; ctx.strokeStyle = '#AD6D2B'; ctx.lineWidth = 2.5;
          Art.roundRect(ctx, cx + ox - 48, cy + oy - 28, 96, 56, 22); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFFDF7';
          ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy - 4, 34, 18, 0, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'creamudon': {
        const g = ctx.createRadialGradient(cx - 25, cy - 25, 15, cx, cy, 168);
        g.addColorStop(0, '#FFFDF7'); g.addColorStop(1, '#F6DFD2');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(cx, cy, 168, 156, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFF9EC'; ctx.lineWidth = 10; ctx.lineCap = 'round';
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(cx - 95, cy + i * 24);
          ctx.bezierCurveTo(cx - 30, cy + i * 24 - 18, cx + 30, cy + i * 24 + 18, cx + 95, cy + i * 24);
          ctx.stroke();
        }
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 85, 160, time, 0.34);
        break;
      }
      case 'pancake': {
        [38, 8, -22].forEach((dy) => {
          ctx.fillStyle = 'rgba(70,38,18,0.16)';
          ctx.beginPath(); ctx.ellipse(cx, cy + dy + 16, 118, 72, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#F7E2AF';
          ctx.beginPath(); ctx.ellipse(cx, cy + dy + 10, 114, 68, 0, 0, Math.PI * 2); ctx.fill();
          const pg = ctx.createRadialGradient(cx - 20, cy + dy - 16, 12, cx, cy + dy, 112);
          pg.addColorStop(0, '#E9AC5B'); pg.addColorStop(0.75, '#CA7D34'); pg.addColorStop(1, '#E8BE7D');
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.ellipse(cx, cy + dy - 4, 110, 64, 0, 0, Math.PI * 2); ctx.fill();
        });
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 95, 130, time, 0.3);
        break;
      }
      case 'pasta': {
        // Creamy green basil pesto pasta swirl
        ctx.fillStyle = '#84B56C';
        ctx.beginPath(); ctx.ellipse(cx, cy + 8, 132, 92, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#E8D98A'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          ctx.beginPath(); ctx.ellipse(cx, cy + 6, 36 + i * 16, 22 + i * 10, i * 0.25, 0.4, Math.PI * 1.75); ctx.stroke();
        }
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 80, 140, time, 0.28);
        break;
      }
      case 'benedict': {
        [[-66, 6], [66, 6]].forEach(([ox, oy]) => {
          ctx.fillStyle = '#DFA764';
          ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy + 14, 68, 48, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#F7DFB2';
          ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, 64, 44, 0, 0, Math.PI * 2); ctx.fill();
          // Golden Hollandaise glaze
          ctx.fillStyle = '#FFE07A';
          ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy - 6, 52, 34, 0, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'pizza': {
        // Crispy wood-fired crust + rich tomato sauce (no pre-drawn cheese so user adds mozzarella!)
        const crustGrad = ctx.createRadialGradient(cx - 24, cy - 16, 110, cx, cy + 8, 170);
        crustGrad.addColorStop(0, '#D48F44'); crustGrad.addColorStop(0.84, '#E6B26B'); crustGrad.addColorStop(1, '#BC7630');
        ctx.fillStyle = crustGrad;
        ctx.beginPath(); ctx.ellipse(cx, cy + 8, 166, 134, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#AD6A28'; ctx.lineWidth = 3; ctx.stroke();
        const sauceGrad = ctx.createRadialGradient(cx - 20, cy - 14, 14, cx, cy + 8, 142);
        sauceGrad.addColorStop(0, '#E85A42'); sauceGrad.addColorStop(1, '#C43E2B');
        ctx.fillStyle = sauceGrad;
        ctx.beginPath(); ctx.ellipse(cx, cy + 8, 138, 108, 0, 0, Math.PI * 2); ctx.fill();
        // Subtle spiral sauce swirl texture
        ctx.strokeStyle = 'rgba(255, 168, 138, 0.25)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(cx, cy + 8, 92, 70, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx, cy + 8, 48, 36, 0, 0, Math.PI * 2); ctx.stroke();
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 80, 160, time, 0.3);
        break;
      }
      case 'omurice': {
        // Glossy demi-glace pool + golden oval egg omelette
        ctx.fillStyle = '#754128';
        ctx.beginPath(); ctx.ellipse(cx, cy + 16, 152, 108, 0, 0, Math.PI * 2); ctx.fill();
        const og = ctx.createRadialGradient(cx - 24, cy - 12, 12, cx, cy + 4, 125);
        og.addColorStop(0, '#FFF09E'); og.addColorStop(0.7, '#F7C948'); og.addColorStop(1, '#DDA028');
        ctx.fillStyle = og;
        ctx.beginPath(); ctx.ellipse(cx, cy + 4, 122, 74, -0.05, 0, Math.PI * 2); ctx.fill();
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 80, 140, time, 0.3);
        break;
      }
      case 'croissant': {
        const cg = ctx.createLinearGradient(cx - 120, cy - 50, cx + 120, cy + 50);
        cg.addColorStop(0, '#E8AE64'); cg.addColorStop(0.5, '#D48A3B'); cg.addColorStop(1, '#E3A456');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(cx, cy + 12, 138, 76, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#B56E28'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx - 48, cy + 12, 54, -0.9, 0.9);
        ctx.arc(cx + 48, cy + 12, 54, Math.PI - 0.9, Math.PI + 0.9);
        ctx.stroke();
        break;
      }
      case 'lavacake': {
        const lavaFlow = opts.lavaFlow || 0;
        if (lavaFlow > 0) {
          const oozeGrad = ctx.createRadialGradient(cx + 18, cy + 74, 8, cx + 24, cy + 78, 95 * lavaFlow);
          oozeGrad.addColorStop(0, '#6A3219'); oozeGrad.addColorStop(0.7, '#3D190A'); oozeGrad.addColorStop(1, '#260E05');
          ctx.fillStyle = oozeGrad;
          ctx.beginPath(); ctx.ellipse(cx + 18, cy + 68, 78 * lavaFlow, 42 * lavaFlow, 0.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(55,24,10,0.22)';
        ctx.beginPath(); ctx.ellipse(cx, cy + 34, 108, 64, 0, 0, Math.PI * 2); ctx.fill();
        const cg = ctx.createRadialGradient(cx - 24, cy - 24, 14, cx, cy, 112);
        cg.addColorStop(0, '#6B3A22'); cg.addColorStop(0.6, '#482212'); cg.addColorStop(1, '#2D1308');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(cx, cy, 102, 74, 0, 0, Math.PI * 2); ctx.fill();
        if (lavaFlow > 0) {
          ctx.fillStyle = '#5B2812';
          ctx.beginPath();
          ctx.moveTo(cx - 14, cy - 8);
          ctx.quadraticCurveTo(cx + 12, cy + 32, cx + 28, cy + 64 * lavaFlow);
          ctx.lineTo(cx - 4, cy + 64 * lavaFlow);
          ctx.closePath(); ctx.fill();
        }
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 85, 110, time, 0.34);
        break;
      }
      case 'shortcake': {
        // Fluffy cream frosted round cake
        ctx.fillStyle = '#FFFDF9'; ctx.strokeStyle = '#EFE1D0'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(cx, cy + 28, 116, 72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF8EE';
        ctx.fillRect(cx - 116, cy - 22, 232, 52);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.ellipse(cx, cy - 22, 116, 68, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Pink strawberry cream stripe
        ctx.strokeStyle = '#F7B7C4'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(cx, cy + 6, 112, 0.15, Math.PI - 0.15); ctx.stroke();
        break;
      }
      case 'tiramisu': {
        // Square cafe tiramisu block with velvety cocoa top
        ctx.fillStyle = '#FFF8E8'; ctx.strokeStyle = '#DFCDB5'; ctx.lineWidth = 3;
        Art.roundRect(ctx, cx - 102, cy - 58, 204, 134, 24); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#6E4229';
        Art.roundRect(ctx, cx - 94, cy - 52, 188, 92, 18); ctx.fill();
        break;
      }
      case 'brulee': {
        // White ceramic ramekin with glossy amber caramelized sugar top
        ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#E0D2C2'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(cx, cy + 12, 122, 92, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const bg = ctx.createRadialGradient(cx - 24, cy - 12, 12, cx, cy + 8, 108);
        bg.addColorStop(0, '#F5BD5B'); bg.addColorStop(0.75, '#C97222'); bg.addColorStop(1, '#8C4412');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(cx, cy + 8, 104, 76, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.ellipse(cx - 32, cy - 16, 26, 10, -0.35, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'brownie': {
        ctx.fillStyle = '#4B7542'; ctx.strokeStyle = '#36572F'; ctx.lineWidth = 3;
        Art.roundRect(ctx, cx - 96, cy - 58, 192, 132, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#649458';
        Art.roundRect(ctx, cx - 88, cy - 50, 176, 98, 14); ctx.fill();
        break;
      }
      case 'macaron': {
        // Trio of pastel macarons (pink, mint, butter)
        const macs = [
          { x: cx - 72, y: cy + 18, c: '#F5A6BE', f: '#FFF4F7' },
          { x: cx + 72, y: cy + 18, c: '#9AD4B8', f: '#F0FAF5' },
          { x: cx, y: cy - 32, c: '#F7D77C', f: '#FFFDF0' },
        ];
        macs.forEach((m) => {
          ctx.fillStyle = m.c;
          ctx.beginPath(); ctx.ellipse(m.x, m.y + 12, 56, 36, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = m.f;
          ctx.beginPath(); ctx.ellipse(m.x, m.y + 4, 54, 34, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = m.c;
          ctx.beginPath(); ctx.ellipse(m.x, m.y - 4, 54, 34, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath(); ctx.ellipse(m.x - 16, m.y - 14, 14, 6, -0.3, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'bingsu_berry':
      case 'bingsu_mango': {
        const isMango = baseId === 'bingsu_mango';
        // Fluffy shaved milk snow dome!
        const sg = ctx.createRadialGradient(cx - 26, cy - 42, 16, cx, cy, 148);
        sg.addColorStop(0, '#FFFFFF');
        sg.addColorStop(0.75, isMango ? '#FFF4D4' : '#FFF3F6');
        sg.addColorStop(1, isMango ? '#F7DA94' : '#F5D2DC');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(cx, cy + 4, 134, Math.PI, 0);
        ctx.quadraticCurveTo(cx + 134, cy + 78, cx, cy + 84);
        ctx.quadraticCurveTo(cx - 134, cy + 78, cx - 134, cy + 4);
        ctx.fill();
        break;
      }
      case 'latte_coffee':
      case 'latte_matcha':
      case 'ade_peach': {
        // Tall cozy home-cafe glass
        const gx = cx - 84, gy = cy - 118, gw = 168, gh = 232;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.strokeStyle = 'rgba(210, 195, 178, 0.85)'; ctx.lineWidth = 4;
        Art.roundRect(ctx, gx, gy, gw, gh, 26); ctx.fill(); ctx.stroke();

        const lg = ctx.createLinearGradient(0, gy + 30, 0, gy + gh);
        if (baseId === 'latte_coffee') {
          lg.addColorStop(0, '#D99E64'); lg.addColorStop(0.45, '#FFF6E8'); lg.addColorStop(1, '#E8D2B5');
        } else if (baseId === 'latte_matcha') {
          lg.addColorStop(0, '#FFFDF8'); lg.addColorStop(0.4, '#79AB68'); lg.addColorStop(1, '#4F7D43');
        } else {
          lg.addColorStop(0, '#FFE4D8'); lg.addColorStop(0.5, '#F79D8E'); lg.addColorStop(1, '#E8685C');
        }
        ctx.fillStyle = lg;
        Art.roundRect(ctx, gx + 10, gy + 38, gw - 20, gh - 48, 20); ctx.fill();
        // Cute translucent ice cubes
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        Art.roundRect(ctx, cx - 44, cy - 20, 38, 38, 9); ctx.fill();
        Art.roundRect(ctx, cx + 8, cy - 6, 38, 38, 9); ctx.fill();
        // Glass specular highlight
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        Art.roundRect(ctx, gx + 18, gy + 20, 14, gh - 46, 7); ctx.fill();
        break;
      }
      case 'applepie': {
        // Golden woven lattice apple pie
        ctx.fillStyle = '#DDA052'; ctx.strokeStyle = '#B5732C'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(cx, cy + 8, 144, 114, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#B86228';
        ctx.beginPath(); ctx.ellipse(cx, cy + 8, 118, 92, 0, 0, Math.PI * 2); ctx.fill();
        // Lattice crust strips
        ctx.strokeStyle = '#E8AF62'; ctx.lineWidth = 14;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath(); ctx.moveTo(cx - 102, cy + 8 + i * 32); ctx.lineTo(cx + 102, cy + 8 + i * 32); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx + i * 38, cy - 76); ctx.lineTo(cx + i * 38, cy + 92); ctx.stroke();
        }
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 82, 140, time, 0.3);
        break;
      }
      case 'burger': {
        // Gourmet brioche cheeseburger (top-down angled cross-section feel)
        // Lower sesame bun
        ctx.fillStyle = '#D99142';
        ctx.beginPath(); ctx.ellipse(cx, cy + 48, 128, 42, 0, 0, Math.PI * 2); ctx.fill();
        // Juicy beef patty
        ctx.fillStyle = '#5E3422';
        Art.roundRect(ctx, cx - 122, cy + 8, 244, 44, 22); ctx.fill();
        // Melted cheddar cheese drape
        ctx.fillStyle = '#F7C234';
        ctx.beginPath();
        ctx.moveTo(cx - 118, cy + 6);
        ctx.lineTo(cx + 118, cy + 6);
        ctx.lineTo(cx + 98, cy + 28);
        ctx.lineTo(cx + 30, cy + 16);
        ctx.lineTo(cx - 20, cy + 34);
        ctx.lineTo(cx - 95, cy + 20);
        ctx.closePath(); ctx.fill();
        // Crisp ruffled lettuce & tomato slice
        ctx.fillStyle = '#6AB852';
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath(); ctx.arc(cx + i * 32, cy - 2, 24, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#E04D3C';
        Art.roundRect(ctx, cx - 106, cy - 22, 212, 20, 10); ctx.fill();
        // Glossy sesame brioche dome bun
        const bg = ctx.createRadialGradient(cx - 28, cy - 68, 14, cx, cy - 28, 145);
        bg.addColorStop(0, '#F5B968'); bg.addColorStop(0.65, '#DA8E3C'); bg.addColorStop(1, '#B36924');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(cx, cy - 18, 126, 76, 0, Math.PI, 0);
        ctx.lineTo(cx + 126, cy - 14); ctx.lineTo(cx - 126, cy - 14); ctx.closePath(); ctx.fill();
        // Sesame seeds
        ctx.fillStyle = '#FFF3D1';
        [[-68,-52],[-32,-68],[8,-58],[46,-64],[78,-46],[-16,-36],[26,-38],[-52,-30],[60,-28]].forEach(([sx,sy]) => {
          ctx.beginPath(); ctx.ellipse(cx + sx, cy + sy, 5, 3, 0.4, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'gimbap': {
        // Bamboo mat base + 6 vibrant sliced Korean gimbap rolls
        ctx.fillStyle = '#C99B62';
        Art.roundRect(ctx, cx - 156, cy - 108, 312, 216, 18); ctx.fill();
        ctx.strokeStyle = 'rgba(92,58,28,0.28)'; ctx.lineWidth = 2;
        for (let y = cy - 92; y <= cy + 96; y += 16) {
          ctx.beginPath(); ctx.moveTo(cx - 152, y); ctx.lineTo(cx + 152, y); ctx.stroke();
        }
        const rolls = [[-78,-42],[0,-42],[78,-42],[-78,42],[0,42],[78,42]];
        rolls.forEach(([rx, ry]) => {
          const x = cx + rx, y = cy + ry;
          ctx.fillStyle = '#242A24';
          ctx.beginPath(); ctx.arc(x, y, 36, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFDF5';
          ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
          // Colorful fillings: danmuji, carrot, spinach, ham, egg
          ctx.fillStyle = '#F7C93E'; ctx.fillRect(x - 14, y - 14, 13, 13);
          ctx.fillStyle = '#5BA84E'; ctx.fillRect(x + 2, y - 14, 12, 12);
          ctx.fillStyle = '#E86E34'; ctx.fillRect(x - 14, y + 2, 13, 12);
          ctx.fillStyle = '#E87E84'; ctx.fillRect(x + 2, y + 2, 12, 12);
        });
        break;
      }
      case 'bibimbap': {
        // Sizzling black dolsot stone bowl + colorful fan-arranged namul + fried egg center
        ctx.fillStyle = '#2B2829'; ctx.strokeStyle = '#4A4346'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(cx, cy + 4, 146, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF9EA';
        ctx.beginPath(); ctx.arc(cx, cy + 4, 120, 0, Math.PI * 2); ctx.fill();
        const slices = [
          { col: '#5FA64E', a: 0 },      // spinach
          { col: '#E86C35', a: 1.05 },   // carrot
          { col: '#F5C43D', a: 2.1 },    // bean sprouts/radish
          { col: '#7A5238', a: 3.15 },   // shiitake/bulgogi
          { col: '#D94336', a: 4.2 },    // gochujang
          { col: '#E8D6B5', a: 5.25 },   // doraji
        ];
        slices.forEach((s) => {
          ctx.fillStyle = s.col;
          ctx.beginPath();
          ctx.moveTo(cx, cy + 4);
          ctx.arc(cx, cy + 4, 114, s.a, s.a + 0.96);
          ctx.closePath(); ctx.fill();
        });
        // Clean warm rice center so user places the sunny-side-up egg!
        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath(); ctx.arc(cx, cy + 4, 38, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(220, 206, 180, 0.6)'; ctx.lineWidth = 2; ctx.stroke();
        break;
      }
      case 'steak': {
        // Cast iron skillet + seared ribeye steak with grill marks & herb butter
        ctx.fillStyle = '#2E2B2C';
        Art.roundRect(ctx, cx + 110, cy - 16, 86, 32, 12); ctx.fill();
        ctx.beginPath(); ctx.arc(cx - 8, cy + 4, 144, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#4A4446'; ctx.lineWidth = 6; ctx.stroke();
        // Steak slab
        ctx.fillStyle = '#6E3824'; ctx.strokeStyle = '#4A2214'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(cx - 10, cy + 8, 108, 76, -0.18, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Grill char marks (leave top clean so user places herb butter during plating!)
        ctx.strokeStyle = '#38180C'; ctx.lineWidth = 6;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(cx - 68 + i * 24, cy - 42);
          ctx.lineTo(cx - 28 + i * 24, cy + 54);
          ctx.stroke();
        }
        break;
      }
      case 'taco': {
        // Two crispy golden folded Mexican taco shells with colorful salsa filling
        const drawOne = (tx, ty, rot) => {
          ctx.save(); ctx.translate(tx, ty); ctx.rotate(rot);
          ctx.fillStyle = '#6DB850';
          ctx.beginPath(); ctx.ellipse(0, -18, 86, 26, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#9E4C2C';
          ctx.beginPath(); ctx.ellipse(0, -10, 74, 22, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#E04D38';
          for (let i = -2; i <= 2; i++) {
            ctx.beginPath(); ctx.arc(i * 22, -20, 9, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#F2C15A'; ctx.strokeStyle = '#C9902B'; ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 26, 86, Math.PI, 0, false);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        };
        drawOne(cx - 46, cy - 26, -0.14);
        drawOne(cx + 42, cy + 36, 0.12);
        break;
      }
      case 'salad': {
        // Natural wooden bowl overflowing with fresh layered greens
        ctx.fillStyle = '#B87E4E'; ctx.strokeStyle = '#8C5B32'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(cx, cy + 4, 146, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#F6FBF0';
        ctx.beginPath(); ctx.arc(cx, cy + 4, 128, 0, Math.PI * 2); ctx.fill();
        const greens = ['#7BC45A', '#569E45', '#9AD46B', '#4F8F40'];
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          const dist = i % 2 === 0 ? 74 : 40;
          ctx.fillStyle = greens[i % greens.length];
          ctx.beginPath();
          ctx.ellipse(cx + Math.cos(a) * dist, cy + 4 + Math.sin(a) * dist, 38, 26, a, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'waffle': {
        // Square golden Belgian waffle with crisp grid pockets
        const s = 210;
        ctx.fillStyle = '#D68D3E'; ctx.strokeStyle = '#A86220'; ctx.lineWidth = 5;
        Art.roundRect(ctx, cx - s / 2, cy - s / 2 + 4, s, s, 26); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#F2BA5E';
        Art.roundRect(ctx, cx - s / 2 + 10, cy - s / 2 + 14, s - 20, s - 20, 20); ctx.fill();
        ctx.fillStyle = '#B86E24';
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            Art.roundRect(ctx, cx - 84 + c * 44, cy - 80 + r * 44, 34, 34, 7); ctx.fill();
          }
        }
        break;
      }
      case 'donut': {
        // Two glazed ring donuts with pastel icing and sprinkles
        const drawDonut = (dx, dy, glaze) => {
          ctx.fillStyle = '#DDA05A';
          ctx.beginPath(); ctx.arc(dx, dy, 74, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = glaze;
          ctx.beginPath(); ctx.arc(dx, dy - 2, 68, 0, Math.PI * 2); ctx.fill();
          // Hole
          ctx.fillStyle = '#FFFDF8';
          ctx.beginPath(); ctx.arc(dx, dy, 25, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#C98A42'; ctx.lineWidth = 3; ctx.stroke();
          // Sprinkles
          ['#FFE169','#FFFFFF','#7AD1F5','#FF9BB0'].forEach((col, idx) => {
            const a = idx * 1.45 + 0.3;
            ctx.fillStyle = col;
            ctx.fillRect(dx + Math.cos(a) * 46 - 6, dy + Math.sin(a) * 46 - 2, 12, 5);
          });
        };
        drawDonut(cx - 56, cy - 12, '#F79BB4');
        drawDonut(cx + 58, cy + 28, '#6B3F28');
        break;
      }
      case 'dumpling': {
        // Round bamboo steamer basket + 5 pleated steamed dumplings
        ctx.fillStyle = '#C8985C'; ctx.strokeStyle = '#9E6E38'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(cx, cy + 4, 146, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#EBD3AE';
        ctx.beginPath(); ctx.arc(cx, cy + 4, 126, 0, Math.PI * 2); ctx.fill();
        [[0,-56],[54,-16],[34,50],[-34,50],[-54,-16]].forEach(([dx, dy]) => {
          ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#DECBB2'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(cx + dx, cy + 4 + dy, 40, 32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#D6C0A2'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx + dx, cy + 4 + dy - 4, 10, 0, Math.PI * 2); ctx.stroke();
        });
        break;
      }
      case 'curry': {
        // Half-and-half Japanese/Korean golden curry & fluffy white rice
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(cx, cy + 4, 134, 0, Math.PI * 2); ctx.fill();
        // Right half golden curry pool
        ctx.fillStyle = '#B8691F';
        ctx.beginPath(); ctx.arc(cx, cy + 4, 128, -Math.PI / 2, Math.PI / 2, false); ctx.closePath(); ctx.fill();
        // Curry chunks
        ctx.fillStyle = '#E08E36';
        ctx.beginPath(); ctx.arc(cx + 46, cy - 26, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F2C96B';
        ctx.beginPath(); ctx.arc(cx + 68, cy + 30, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#D95338';
        ctx.beginPath(); ctx.arc(cx + 34, cy + 54, 14, 0, Math.PI * 2); ctx.fill();
        // Left half fluffy rice mound (leave clean so user adds black sesame/egg/katsu!)
        ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#E8DFCF'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(cx - 46, cy + 4, 72, 98, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      }
      case 'sandwich': {
        // Two stacked triangle club sandwich halves showing colorful layers
        const drawTri = (tx, ty, flip) => {
          ctx.save(); ctx.translate(tx, ty); if (flip) ctx.scale(-1, 1);
          ctx.fillStyle = '#E8B872'; ctx.strokeStyle = '#B87C38'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(-104, 62); ctx.lineTo(104, 62); ctx.lineTo(-104, -76); ctx.closePath();
          ctx.fill(); ctx.stroke();
          // Layer stripes inside sandwich
          ctx.fillStyle = '#6DB850'; ctx.fillRect(-94, -8, 134, 14);
          ctx.fillStyle = '#E84F3E'; ctx.fillRect(-94, 8, 152, 13);
          ctx.fillStyle = '#F7C948'; ctx.fillRect(-94, 22, 168, 12);
          ctx.fillStyle = '#FFF8E8'; ctx.fillRect(-94, 34, 182, 18);
          ctx.restore();
        };
        drawTri(cx - 24, cy - 26, false);
        drawTri(cx + 28, cy + 28, true);
        break;
      }
      case 'crepe': {
        // Folded golden French crepe cone overflowing with cream & fruit
        ctx.fillStyle = '#F7C972'; ctx.strokeStyle = '#C98A32'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, cy + 124);
        ctx.lineTo(cx - 118, cy - 74);
        ctx.quadraticCurveTo(cx, cy - 114, cx + 118, cy - 74);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Soft folded crepe interior (leave empty so user adds whipped cream & fruit!)
        ctx.fillStyle = '#FFE8B8';
        ctx.beginPath(); ctx.ellipse(cx, cy - 68, 92, 42, 0, 0, Math.PI * 2); ctx.fill();
        // Paper wrap sleeve at bottom
        ctx.fillStyle = '#F4D8DC'; ctx.strokeStyle = '#D99BA6'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy + 126);
        ctx.lineTo(cx - 64, cy + 18);
        ctx.lineTo(cx + 64, cy + 18);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      }
      case 'muffin': {
        // Two cute golden baked muffins in pleated paper liners (ready for blueberries, cream, crumble!)
        [[-68, 12], [68, -6]].forEach(([ox, oy]) => {
          const mx = cx + ox, my = cy + oy;
          ctx.fillStyle = 'rgba(72,42,20,0.16)';
          ctx.beginPath(); ctx.ellipse(mx + 3, my + 58, 52, 16, 0, 0, Math.PI * 2); ctx.fill();
          // Pleated paper liner cup
          ctx.fillStyle = '#E8CAA4'; ctx.strokeStyle = '#B88D5E'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(mx - 48, my + 6); ctx.lineTo(mx + 48, my + 6);
          ctx.lineTo(mx + 38, my + 56); ctx.lineTo(mx - 38, my + 56);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#C99E70'; ctx.lineWidth = 2;
          [-26, -13, 0, 13, 26].forEach((px) => {
            ctx.beginPath(); ctx.moveTo(mx + px, my + 8); ctx.lineTo(mx + px * 0.8, my + 54); ctx.stroke();
          });
          // Fluffy golden baked muffin dome
          const mg = ctx.createRadialGradient(mx - 14, my - 22, 8, mx, my - 4, 58);
          mg.addColorStop(0, '#F5CB84'); mg.addColorStop(0.7, '#D9944A'); mg.addColorStop(1, '#B36C2E');
          ctx.fillStyle = mg; ctx.strokeStyle = '#995724'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(mx, my + 2, 54, 38, 0, Math.PI, 0);
          ctx.quadraticCurveTo(mx + 56, my + 16, mx, my + 14);
          ctx.quadraticCurveTo(mx - 56, my + 16, mx - 54, my + 2);
          ctx.fill(); ctx.stroke();
        });
        break;
      }
      case 'fries': {
        // Metal wire fry basket lined with parchment paper + golden fries + empty dip cups ready for ketchup & mayo!
        ctx.fillStyle = 'rgba(72,42,20,0.16)';
        ctx.beginPath(); ctx.ellipse(cx, cy + 106, 136, 30, 0, 0, Math.PI * 2); ctx.fill();
        // Wire handle
        ctx.strokeStyle = '#7E8790'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx + 58, cy - 38); ctx.lineTo(cx + 128, cy - 102); ctx.stroke();
        // Parchment paper liner sticking out
        ctx.fillStyle = '#FFF9EC'; ctx.strokeStyle = '#DFCDB2'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - 106, cy - 34); ctx.lineTo(cx - 48, cy - 88); ctx.lineTo(cx + 18, cy - 58);
        ctx.lineTo(cx + 76, cy - 82); ctx.lineTo(cx + 72, cy + 28); ctx.lineTo(cx - 96, cy + 28);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Golden crispy fries fanned inside basket
        for (let i = -4; i <= 4; i++) {
          ctx.save(); ctx.translate(cx - 16 + i * 16, cy - 28 + Math.abs(i) * 4); ctx.rotate(i * 0.08);
          ctx.fillStyle = '#F7CA52'; ctx.strokeStyle = '#C98A28'; ctx.lineWidth = 2;
          Art.roundRect(ctx, -7, -64, 14, 102, 5); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        // Metal wire basket front
        ctx.fillStyle = 'rgba(130, 140, 150, 0.25)'; ctx.strokeStyle = '#6C757E'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 104, cy - 12); ctx.lineTo(cx + 72, cy - 12);
        ctx.lineTo(cx + 56, cy + 88); ctx.lineTo(cx - 88, cy + 88);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#8C959E'; ctx.lineWidth = 2;
        for (let gx = -68; gx <= 40; gx += 22) {
          ctx.beginPath(); ctx.moveTo(cx + gx, cy - 12); ctx.lineTo(cx + gx * 0.85, cy + 88); ctx.stroke();
        }
        for (let gy = 14; gy <= 68; gy += 24) {
          ctx.beginPath(); ctx.moveTo(cx - 98, cy + gy); ctx.lineTo(cx + 66, cy + gy); ctx.stroke();
        }
        // Cute side white dip ramekins (ready for ketchup & mayo!)
        [[cx + 114, cy + 72], [cx + 158, cy + 32]].forEach(([dx, dy]) => {
          ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#D6C9B8'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(dx, dy + 16, 26, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillRect(dx - 26, dy, 52, 16);
          ctx.beginPath(); ctx.ellipse(dx, dy, 26, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#F2EAE0';
          ctx.beginPath(); ctx.ellipse(dx, dy, 19, 8, 0, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'parfait': {
        // Tall clear fluted parfait glass with cream & berry base layers (ready for strawberries, cream, ice cream!)
        // Foot base
        ctx.fillStyle = 'rgba(220,235,245,0.65)'; ctx.strokeStyle = '#B8CAD6'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(cx, cy + 106, 62, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillRect(cx - 18, cy + 72, 36, 34);
        // Tall tapered glass body
        ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.strokeStyle = '#BFD0DC'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 82, cy - 92); ctx.lineTo(cx + 82, cy - 92);
        ctx.lineTo(cx + 58, cy + 74); ctx.lineTo(cx - 58, cy + 74);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Parfait layers inside glass (granola -> berry compote -> cream)
        ctx.fillStyle = '#D9A76E';
        ctx.beginPath(); ctx.moveTo(cx - 60, cy + 38); ctx.lineTo(cx + 60, cy + 38); ctx.lineTo(cx + 54, cy + 68); ctx.lineTo(cx - 54, cy + 68); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#EE7892';
        ctx.beginPath(); ctx.moveTo(cx - 68, cy - 4); ctx.lineTo(cx + 68, cy - 4); ctx.lineTo(cx + 60, cy + 38); ctx.lineTo(cx - 60, cy + 38); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath(); ctx.moveTo(cx - 75, cy - 52); ctx.lineTo(cx + 75, cy - 52); ctx.lineTo(cx + 68, cy - 4); ctx.lineTo(cx - 68, cy - 4); ctx.closePath(); ctx.fill();
        // Top rim oval
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.strokeStyle = '#C8D8E4'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(cx, cy - 92, 82, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Glass specular highlight
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        Art.roundRect(ctx, cx - 64, cy - 68, 12, 118, 6); ctx.fill();
        break;
      }
      case 'fishandchips': {
        // Paper-lined plate with golden battered fish fillet + fries + tartar cup!
        ctx.fillStyle = '#F7F0DE'; ctx.strokeStyle = '#DECBB2'; ctx.lineWidth = 2.5;
        Art.roundRect(ctx, cx - 146, cy - 88, 292, 186, 28); ctx.fill(); ctx.stroke();
        // Small fries pile at back-left
        for (let i = -3; i <= 3; i++) {
          ctx.save(); ctx.translate(cx - 52 + i * 13, cy - 28); ctx.rotate(i * 0.14);
          ctx.fillStyle = '#F7C948'; ctx.strokeStyle = '#C98A28'; ctx.lineWidth = 2;
          Art.roundRect(ctx, -6, -42, 12, 74, 4); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        // Crispy golden battered fish fillet
        const fg = ctx.createLinearGradient(cx - 108, cy - 10, cx + 108, cy + 56);
        fg.addColorStop(0, '#F5C45E'); fg.addColorStop(0.55, '#DF9634'); fg.addColorStop(1, '#B86E1E');
        ctx.fillStyle = fg; ctx.strokeStyle = '#995514'; ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx - 108, cy + 32);
        ctx.quadraticCurveTo(cx - 32, cy - 36, cx + 106, cy + 16);
        ctx.quadraticCurveTo(cx + 88, cy + 78, cx - 8, cy + 74);
        ctx.quadraticCurveTo(cx - 94, cy + 76, cx - 108, cy + 32);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Dipping cup
        ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#D4C7B8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(cx + 86, cy - 36, 32, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#F5EFE2';
        ctx.beginPath(); ctx.ellipse(cx + 86, cy - 36, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 86, 150, time, 0.28);
        break;
      }
      case 'mapotofu': {
        // Deep bowl filled with glossy chili-red mapo sauce & soft white tofu cubes + spoon
        const mg = ctx.createRadialGradient(cx - 24, cy - 20, 14, cx, cy, 162);
        mg.addColorStop(0, '#EC6A3E'); mg.addColorStop(0.65, '#C43822'); mg.addColorStop(1, '#8C2112');
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.ellipse(cx, cy, 162, 152, 0, 0, Math.PI * 2); ctx.fill();
        // Soft white tofu cubes peeking out of glossy sauce
        [[-74,-44],[18,-56],[72,-12],[-32,8],[38,34],[-68,54],[4,72],[-12,-24]].forEach(([tx, ty]) => {
          ctx.fillStyle = '#FFFDF5'; ctx.strokeStyle = '#E0825C'; ctx.lineWidth = 2;
          Art.roundRect(ctx, cx + tx - 19, cy + ty - 15, 38, 30, 6); ctx.fill(); ctx.stroke();
        });
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 92, 155, time, 0.34);
        break;
      }
      case 'clamchowder': {
        // Hollowed-out round sourdough bread bowl filled with creamy clam chowder + bread lid beside it!
        ctx.fillStyle = 'rgba(72,42,20,0.18)';
        ctx.beginPath(); ctx.ellipse(cx - 12, cy + 78, 138, 42, 0, 0, Math.PI * 2); ctx.fill();
        // Sourdough bread bowl crust
        const bg = ctx.createRadialGradient(cx - 50, cy - 22, 18, cx - 18, cy + 16, 142);
        bg.addColorStop(0, '#E8BA72'); bg.addColorStop(0.7, '#C9863C'); bg.addColorStop(1, '#9E5D20');
        ctx.fillStyle = bg; ctx.strokeStyle = '#7D4514'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(cx - 18, cy + 20, 132, 92, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Creamy chowder pool inside hollowed bread bowl
        const cg = ctx.createRadialGradient(cx - 32, cy - 8, 10, cx - 18, cy + 6, 98);
        cg.addColorStop(0, '#FFFDF7'); cg.addColorStop(0.8, '#F2E5C6'); cg.addColorStop(1, '#DBC59C');
        ctx.fillStyle = cg; ctx.strokeStyle = '#B87834'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(cx - 18, cy + 4, 98, 66, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Bread lid leaning on the right!
        ctx.save(); ctx.translate(cx + 122, cy - 42); ctx.rotate(0.42);
        ctx.fillStyle = '#D9984E'; ctx.strokeStyle = '#8C521C'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(0, 0, 56, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#F5D08A'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-28, -10); ctx.lineTo(28, 10); ctx.moveTo(-24, 10); ctx.lineTo(24, -10); ctx.stroke();
        ctx.restore();
        if (!opts.noSteam) Art.drawSteam(ctx, cx - 18, cy - 78, 140, time, 0.34);
        break;
      }
      case 'jeyukbokkeum': {
        // Flat plate with fresh green lettuce leaves + spicy red stir-fried pork slices (NOT soup!)
        // Fresh lettuce leaf garnish at back right
        ctx.fillStyle = '#75BD52'; ctx.strokeStyle = '#4B8C32'; ctx.lineWidth = 2.5;
        [[78,-48],[108,-18],[64,-12]].forEach(([lx, ly]) => {
          ctx.beginPath(); ctx.ellipse(cx + lx, cy + ly, 42, 32, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        // Mound of glossy stir-fried spicy pork
        [[-52,18],[-12,-24],[28,12],[-24,42],[44,-22],[8,24]].forEach(([mx, my], idx) => {
          ctx.save(); ctx.translate(cx + mx, cy + my); ctx.rotate(idx * 0.5 - 0.6);
          ctx.fillStyle = '#CF462E'; ctx.strokeStyle = '#8F2614'; ctx.lineWidth = 2.5;
          Art.roundRect(ctx, -38, -16, 76, 32, 12); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,190,150,0.45)';
          Art.roundRect(ctx, -20, -9, 36, 8, 4); ctx.fill();
          ctx.restore();
        });
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 82, 140, time, 0.28);
        break;
      }
      case 'bungeoppang': {
        // Paper boat with 3 golden fish-shaped pastries!
        ctx.fillStyle = '#EAD7BC'; ctx.strokeStyle = '#C4A882'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 156, cy - 22); ctx.lineTo(cx + 156, cy - 22);
        ctx.lineTo(cx + 128, cy + 88); ctx.lineTo(cx - 128, cy + 88);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        [[-74, 8, -0.18], [0, -14, 0.04], [74, 16, 0.22]].forEach(([fx, fy, rot]) => {
          ctx.save(); ctx.translate(cx + fx, cy + fy); ctx.rotate(rot);
          ctx.fillStyle = '#E5A448'; ctx.strokeStyle = '#A86920'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(-8, 0, 48, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(32, 0); ctx.lineTo(62, -22); ctx.lineTo(58, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#7D4B16'; ctx.beginPath(); ctx.arc(-32, -8, 4, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        break;
      }
      case 'corndog': {
        // Paper tray with wooden stick potato-cube corndog!
        ctx.fillStyle = '#EAD7BC'; ctx.strokeStyle = '#C4A882'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 150, cy - 20); ctx.lineTo(cx + 150, cy - 20);
        ctx.lineTo(cx + 122, cy + 82); ctx.lineTo(cx - 122, cy + 82);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(cx, cy - 12); ctx.rotate(-0.18);
        ctx.fillStyle = '#D4A874'; ctx.strokeStyle = '#9E7342'; ctx.lineWidth = 2;
        Art.roundRect(ctx, -165, -8, 86, 16, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#E6A244'; ctx.strokeStyle = '#AD6C1E'; ctx.lineWidth = 3.5;
        Art.roundRect(ctx, -92, -38, 210, 76, 36); ctx.fill(); ctx.stroke();
        // Crispy potato cubes studded on crust
        ctx.fillStyle = '#F7CA5E'; ctx.strokeStyle = '#C48426'; ctx.lineWidth = 1.8;
        [[-58,-12],[-22,12],[18,-14],[56,10],[82,-8],[-12,-18],[32,16]].forEach(([px, py]) => {
          Art.roundRect(ctx, px - 12, py - 10, 24, 20, 5); ctx.fill(); ctx.stroke();
        });
        ctx.restore();
        break;
      }
      case 'takoyaki': {
        // Wooden boat tray holding 6 golden round takoyaki balls!
        ctx.fillStyle = '#DEB98A'; ctx.strokeStyle = '#A8804E'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 166, cy - 28); ctx.lineTo(cx + 166, cy - 28);
        ctx.lineTo(cx + 132, cy + 84); ctx.lineTo(cx - 132, cy + 84);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        [[-82,-4],[0,-4],[82,-4],[-62,48],[18,48],[96,42]].forEach(([tx, ty]) => {
          ctx.fillStyle = '#E39A44'; ctx.strokeStyle = '#A8621E'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx + tx, cy + ty, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,220,160,0.45)';
          ctx.beginPath(); ctx.arc(cx + tx - 9, cy + ty - 10, 10, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'churros': {
        // Ridged golden churros sticks + dark chocolate dipping cup
        [[-72,-26,-0.25],[-42,4,-0.16],[-8,26,-0.08]].forEach(([tx, ty, rot]) => {
          ctx.save(); ctx.translate(cx + tx, cy + ty); ctx.rotate(rot);
          ctx.fillStyle = '#D99442'; ctx.strokeStyle = '#9E5E1C'; ctx.lineWidth = 2.5;
          Art.roundRect(ctx, -92, -16, 184, 32, 14); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#F5C470'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-78, -5); ctx.lineTo(78, -5); ctx.moveTo(-78, 5); ctx.lineTo(78, 5); ctx.stroke();
          ctx.restore();
        });
        ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#D6C4B0'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(cx + 98, cy + 16, 46, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#542B18';
        ctx.beginPath(); ctx.ellipse(cx + 98, cy + 14, 36, 22, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'popcorn': {
        // Classic red-and-white striped popcorn bucket!
        ctx.fillStyle = '#FFFDF5'; ctx.strokeStyle = '#D9CFC0'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 98, cy - 36); ctx.lineTo(cx + 98, cy - 36);
        ctx.lineTo(cx + 76, cy + 108); ctx.lineTo(cx - 76, cy + 108);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Red stripes
        ctx.fillStyle = '#DF4B3E';
        [-68, -22, 24, 64].forEach((sx) => {
          ctx.beginPath();
          ctx.moveTo(cx + sx, cy - 34); ctx.lineTo(cx + sx + 22, cy - 34);
          ctx.lineTo(cx + sx * 0.78 + 18, cy + 106); ctx.lineTo(cx + sx * 0.78, cy + 106);
          ctx.closePath(); ctx.fill();
        });
        // Fluffy popcorn puffs overflowing top
        [[-56,-42],[-22,-64],[16,-58],[52,-44],[-34,-34],[0,-40],[36,-32]].forEach(([px, py]) => {
          ctx.fillStyle = '#FFF4C8'; ctx.strokeStyle = '#DEC072'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(cx + px, cy + py, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        break;
      }
      case 'scone': {
        // Two warm golden baked scones ready for clotted cream & berry jam!
        [[-68, 12], [62, -6]].forEach(([ox, oy]) => {
          ctx.fillStyle = '#E5B268'; ctx.strokeStyle = '#AD722E'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, 56, 46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#F7D28E';
          ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy - 8, 46, 32, 0, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'cinnamonroll': {
        // Swirled golden baked cinnamon roll ready for glaze & nuts!
        const cg = ctx.createRadialGradient(cx - 22, cy - 18, 14, cx, cy + 6, 122);
        cg.addColorStop(0, '#F5C478'); cg.addColorStop(0.7, '#CE8238'); cg.addColorStop(1, '#9E5820');
        ctx.fillStyle = cg; ctx.strokeStyle = '#7D4214'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(cx, cy + 8, 118, 92, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#7D4214'; ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath();
        for (let t = 0; t < Math.PI * 5; t += 0.2) {
          const r = 8 + t * 5.2;
          const x = cx + Math.cos(t) * r;
          const y = cy + 8 + Math.sin(t) * r * 0.78;
          if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        break;
      }
      case 'okonomiyaki':
      case 'haemulpajeon': {
        const isPajeon = resolvedBase === 'haemulpajeon';
        ctx.fillStyle = isPajeon ? '#E6B25E' : '#DF9E48';
        ctx.strokeStyle = '#A86820'; ctx.lineWidth = 4;
        if (isPajeon) {
          Art.roundRect(ctx, cx - 134, cy - 92, 268, 196, 28); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#5CA04A'; ctx.lineWidth = 5;
          for (let i = -2; i <= 2; i++) {
            ctx.beginPath(); ctx.moveTo(cx - 98, cy + 6 + i * 26); ctx.lineTo(cx + 98, cy + 6 + i * 26); ctx.stroke();
          }
        } else {
          ctx.beginPath(); ctx.ellipse(cx, cy + 8, 134, 104, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#F2C978';
          ctx.beginPath(); ctx.ellipse(cx, cy + 4, 118, 88, 0, 0, Math.PI * 2); ctx.fill();
        }
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 82, 145, time, 0.28);
        break;
      }
      case 'hotdog': {
        // Paper boat with soft hotdog bun + grilled sausage!
        ctx.fillStyle = '#EAD7BC'; ctx.strokeStyle = '#C4A882'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx - 148, cy - 22); ctx.lineTo(cx + 148, cy - 22); ctx.lineTo(cx + 124, cy + 78); ctx.lineTo(cx - 124, cy + 78); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#E8B66E'; ctx.strokeStyle = '#B87A32'; ctx.lineWidth = 3.5;
        Art.roundRect(ctx, cx - 126, cy - 38, 252, 92, 44); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#C94B38'; ctx.strokeStyle = '#8C291B'; ctx.lineWidth = 3;
        Art.roundRect(ctx, cx - 118, cy - 14, 236, 42, 21); ctx.fill(); ctx.stroke();
        break;
      }
      case 'skewer': {
        // Wooden platter with 3 grilled meat & veg skewers!
        ctx.fillStyle = '#C99862'; ctx.strokeStyle = '#8C5E32'; ctx.lineWidth = 5;
        Art.roundRect(ctx, cx - 166, cy - 94, 332, 200, 24); ctx.fill(); ctx.stroke();
        [-48, 4, 56].forEach((sy) => {
          ctx.strokeStyle = '#E3C396'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(cx - 134, cy + sy); ctx.lineTo(cx + 134, cy + sy); ctx.stroke();
          [-78, -26, 26, 78].forEach((sx, i) => {
            ctx.fillStyle = i % 2 === 0 ? '#A85232' : '#7A563E';
            Art.roundRect(ctx, cx + sx - 18, cy + sy - 16, 36, 32, 8); ctx.fill();
          });
        });
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 88, 150, time, 0.28);
        break;
      }
      case 'tonkatsu': {
        // Shredded green cabbage mound + crispy golden pork cutlet!
        ctx.fillStyle = '#9BD178';
        ctx.beginPath(); ctx.ellipse(cx + 42, cy - 28, 78, 52, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#D98E34'; ctx.strokeStyle = '#9E5B14'; ctx.lineWidth = 4;
        Art.roundRect(ctx, cx - 108, cy - 16, 198, 92, 34); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#9E5B14'; ctx.lineWidth = 4;
        [-58, -18, 22, 58].forEach((lx) => {
          ctx.beginPath(); ctx.moveTo(cx + lx, cy - 14); ctx.lineTo(cx + lx, cy + 74); ctx.stroke();
        });
        break;
      }
      case 'friedchicken': {
        // Pile of crispy golden drumsticks ready for garnish & dipping!
        [[-58, 18, -0.4], [12, -26, 0.25], [64, 24, -0.15]].forEach(([fx, fy, rot]) => {
          ctx.save(); ctx.translate(cx + fx, cy + fy); ctx.rotate(rot);
          ctx.fillStyle = '#FFF5E0'; ctx.strokeStyle = '#D6C2A2'; ctx.lineWidth = 2.5;
          Art.roundRect(ctx, 26, -9, 34, 18, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#DF9032'; ctx.strokeStyle = '#9E5914'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(-12, 0, 52, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        });
        break;
      }
      case 'cheesecake': {
        // Basque burnt cheesecake slice
        ctx.fillStyle = '#FFF6DE'; ctx.strokeStyle = '#D6B882'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx - 108, cy + 52); ctx.lineTo(cx + 112, cy + 52); ctx.lineTo(cx + 82, cy - 42); ctx.lineTo(cx - 88, cy - 42); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7D421C';
        ctx.beginPath(); ctx.ellipse(cx - 4, cy - 42, 86, 28, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'rollcake': {
        // Fluffy pink strawberry cream rollcake slice
        ctx.fillStyle = '#F5CC88'; ctx.strokeStyle = '#C9964E'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(cx, cy + 8, 108, 86, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFDF8';
        ctx.beginPath(); ctx.ellipse(cx, cy + 8, 86, 66, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#F29EB0'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(cx, cy + 8, 42, 0, Math.PI * 2); ctx.stroke();
        break;
      }
      case 'potatosoup':
      case 'galbitang':
      case 'samgyetang':
      case 'kimchijjigae':
      case 'doenjangjjigae':
      case 'bulgogi': {
        const brothColors = {
          potatosoup: ['#FFFDF2', '#E5D3A3'],
          galbitang: ['#FAF6EB', '#C9B182'],
          samgyetang: ['#FAF7ED', '#D9C398'],
          kimchijjigae: ['#F0724E', '#B8321E'],
          doenjangjjigae: ['#C9985A', '#8C5C2A'],
          bulgogi: ['#A67648', '#6E4624'],
        };
        const [c1, c2] = brothColors[resolvedBase] || ['#FAF6EB', '#D9C398'];
        const bg = ctx.createRadialGradient(cx - 24, cy - 24, 16, cx, cy, 162);
        bg.addColorStop(0, c1); bg.addColorStop(1, c2);
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(cx, cy, 162, 152, 0, 0, Math.PI * 2); ctx.fill();
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 88, 160, time, 0.36);
        break;
      }
      case 'blueberrysmoothie': {
        const gx = cx - 84, gy = cy - 118, gw = 168, gh = 232;
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.strokeStyle = 'rgba(195,185,215,0.9)'; ctx.lineWidth = 4;
        Art.roundRect(ctx, gx, gy, gw, gh, 26); ctx.fill(); ctx.stroke();
        const lg = ctx.createLinearGradient(0, gy + 36, 0, gy + gh);
        lg.addColorStop(0, '#D4C4EC'); lg.addColorStop(0.5, '#8A70B8'); lg.addColorStop(1, '#58408A');
        ctx.fillStyle = lg;
        Art.roundRect(ctx, gx + 10, gy + 42, gw - 20, gh - 52, 20); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        Art.roundRect(ctx, gx + 18, gy + 20, 14, gh - 46, 7); ctx.fill();
        break;
      }
      case 'icecreamcone': {
        [[-52, 20, -0.1], [52, 20, 0.1]].forEach(([ox, oy, rot]) => {
          ctx.save(); ctx.translate(cx + ox, cy + oy); ctx.rotate(rot);
          ctx.fillStyle = '#E0A85E'; ctx.strokeStyle = '#AD722E'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-42, -32); ctx.lineTo(42, -32); ctx.lineTo(0, 96); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        });
        break;
      }
      case 'rolledice': {
        ctx.fillStyle = '#F7DCE4'; ctx.strokeStyle = '#D9A8B8'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx - 88, cy - 36); ctx.lineTo(cx + 88, cy - 36); ctx.lineTo(cx + 68, cy + 92); ctx.lineTo(cx - 68, cy + 92); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF7FA';
        ctx.beginPath(); ctx.ellipse(cx, cy - 36, 88, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      }
      case 'lasagna':
      case 'gratin': {
        // White ceramic oval baking dish with golden bubbling top!
        ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#D6C9B8'; ctx.lineWidth = 6;
        Art.roundRect(ctx, cx - 158, cy - 102, 316, 212, 46); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#E09A42';
        Art.roundRect(ctx, cx - 134, cy - 78, 268, 164, 34); ctx.fill();
        ctx.fillStyle = '#F7D278';
        Art.roundRect(ctx, cx - 118, cy - 64, 236, 136, 26); ctx.fill();
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 86, 150, time, 0.3);
        break;
      }
      case 'grilledfish':
      case 'lobster':
      case 'kingcrab': {
        ctx.fillStyle = resolvedBase === 'grilledfish' ? '#E8905A' : '#E0523A';
        ctx.strokeStyle = resolvedBase === 'grilledfish' ? '#B35E2E' : '#9E2918'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(cx, cy + 12, 128, 56, -0.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,220,190,0.45)';
        ctx.beginPath(); ctx.ellipse(cx - 24, cy - 4, 68, 22, -0.06, 0, Math.PI * 2); ctx.fill();
        if (!opts.noSteam) Art.drawSteam(ctx, cx, cy - 78, 140, time, 0.28);
        break;
      }
    }
    ctx.restore();
  };

  /** Generate a distinct, appetizing portrait thumbnail tailored to each recipe & level */
  Art.generateRecipePortrait = function (recipe) {
    const c = document.createElement('canvas');
    c.width = 360;
    c.height = 310;
    const ctx = c.getContext('2d');

    // Warm storybook backdrop tailored to each dish badgeBg
    const bg = ctx.createRadialGradient(180, 128, 22, 180, 155, 235);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(1, recipe.badgeBg || '#FAF0E2');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 360, 310);

    // Accent diagonal napkin / table runner so adjacent cards feel visually distinct
    const seed = (recipe.level || 1) * 31 + (recipe.key ? recipe.key.charCodeAt(0) : 7);
    ctx.save();
    ctx.fillStyle = recipe.accent ? `${recipe.accent}22` : 'rgba(215, 175, 130, 0.22)';
    if (seed % 3 === 0) {
      ctx.fillRect(0, 218, 360, 92);
    } else if (seed % 3 === 1) {
      ctx.beginPath(); ctx.moveTo(0, 195); ctx.lineTo(360, 245); ctx.lineTo(360, 310); ctx.lineTo(0, 310); ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(180, 318, 240, Math.PI, 0); ctx.fill();
    }
    ctx.restore();

    // Distinct plate style per base type
    const plateThemes = {
      steak: { rim: '#4A4346', fill: '#2B2829', pattern: 'none' },
      bibimbap: { rim: '#5A4A44', fill: '#2B2829', pattern: 'none' },
      sushiplate: { rim: '#B88A5E', fill: '#FFFDF8', pattern: 'none' },
      gimbap: { rim: '#C8985C', fill: '#FAF0DC', pattern: 'none' },
      salad: { rim: '#A87444', fill: '#F7FAF0', pattern: 'none' },
      dumpling: { rim: '#C8985C', fill: '#EBD3AE', pattern: 'none' },
      donut: { rim: '#E8B6C4', fill: '#FFF7FA', pattern: 'floral' },
      macaron: { rim: '#E8C6D0', fill: '#FFF9FB', pattern: 'floral' },
      shortcake: { rim: '#F2C6CE', fill: '#FFFDF9', pattern: 'floral' },
      ramen: { rim: '#C95A42', fill: '#FFF6E8', pattern: 'gold' },
      tteokbokki: { rim: '#D9644C', fill: '#FFF6E8', pattern: 'none' },
      curry: { rim: '#9BB7D4', fill: '#FFFFFF', pattern: 'floral' },
      tiramisu: { rim: '#D6BE9E', fill: '#FFFDF8', pattern: 'gold' },
      brulee: { rim: '#E8BD68', fill: '#FFFBF2', pattern: 'gold' },
    };
    const plateStyle = plateThemes[recipe.plate.base] || (
      seed % 2 === 0
        ? { rim: '#E7DDD0', fill: '#FFFDF8', pattern: 'none' }
        : { rim: '#C9D9E8', fill: '#F9FCFF', pattern: 'floral' }
    );

    ctx.save();
    ctx.translate(180, 158);
    ctx.scale(0.64, 0.64);
    Art.drawDishBase(ctx, recipe.plate.base, 0, 0, plateStyle, 1.2 + (seed % 5) * 0.4, { lavaFlow: 0.9 });

    // Varied topping scatter patterns so cards never look copy-pasted
    const tray = recipe.plate.tray || [];
    const layouts = [
      [[-58, -28], [56, -24], [0, 18], [-44, 38], [48, 40], [0, -52]],
      [[-48, -36], [48, -36], [-48, 30], [48, 30], [0, -2], [0, 52]],
      [[-64, 4], [-22, -38], [24, -36], [64, 6], [22, 40], [-24, 38]],
    ];
    const positions = layouts[seed % layouts.length];
    const drinkBases = ['latte_coffee', 'latte_matcha', 'ade_peach'];
    const isDrink = drinkBases.includes(recipe.plate.base);
    tray.slice(0, isDrink ? 3 : 5).forEach((t, idx) => {
      const [tx, ty] = positions[(idx + (seed % 3)) % positions.length];
      Art.drawTopping(ctx, t.type, isDrink ? tx * 0.55 : tx, isDrink ? ty * 0.45 - 24 : ty, isDrink ? 0.85 : 1.0, (idx - 2) * 0.16);
    });
    ctx.restore();

    // Cute subtle sparkle stars matched to recipe accent
    ctx.fillStyle = recipe.accent || '#F5CA5B';
    ctx.globalAlpha = 0.72;
    [[52, 54, 7], [308, 62, 6], [300, 236, 5]].forEach(([sx, sy, r]) => {
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const ang = (k * Math.PI) / 2;
        ctx.lineTo(sx + Math.cos(ang) * r, sy + Math.sin(ang) * r);
        ctx.lineTo(sx + Math.cos(ang + Math.PI / 4) * r * 0.35, sy + Math.sin(ang + Math.PI / 4) * r * 0.35);
      }
      ctx.closePath();
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    return c.toDataURL('image/webp', 0.85);
  };

  window.CookingArt = Art;
})();
