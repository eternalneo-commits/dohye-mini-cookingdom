/**
 * Dohye's Mini Cookingdom v2.0 — 9 Diverse Interactive Touch Cooking Mini-Games
 * wash | chop | dough | mix | induction (power + heat + pan-drop arc + sauté) | season | flip | bake | craft | plate
 */
(function () {
  const LW = 1200;
  const LH = 720;

  // ==================== 1. SINK WASHING MINI-GAME (수도꼭지 & 재료 씻기) ====================
  function createWashStage(recipe) {
    const items = recipe.washItems || [{ name: '신선한 재료', color: '#8BBF6B' }];
    let waterOn = false;
    let itemIdx = 0;
    let cleanPct = 0;
    let isRubbing = false;
    let finished = false;
    let transitionTimer = 0;
    const dirtSpots = [
      { ox: -38, oy: -18, r: 16 },
      { ox: 28, oy: -24, r: 15 },
      { ox: -12, oy: 24, r: 18 },
      { ox: 42, oy: 18, r: 14 },
      { ox: 0, oy: -6, r: 17 },
    ];

    function totalProgress() {
      const wBonus = waterOn ? 0.15 : 0;
      return wBonus + ((itemIdx + cleanPct) / items.length) * 0.85;
    }

    return {
      onPointerDown(pt, ctxApi) {
        if (finished || transitionTimer > 0) return;
        // Tap faucet handle at top center (x:600, y:215)
        if (!waterOn && Math.hypot(pt.x - 600, pt.y - 220) < 110) {
          waterOn = true;
          window.CozyAudio.playInductionBeep(true);
          window.CozyAudio.playWaterSplash();
          ctxApi.particles.burst(600, 320, '#BCE8FF', 16, 3.5);
          ctxApi.particles.floatText(600, 260, '쏴아아~ 💧', '#3B82B8');
          ctxApi.setProgress(totalProgress());
          return;
        }
        if (waterOn && Math.hypot(pt.x - 600, pt.y - 445) < 160) {
          isRubbing = true;
          cleanPct = Math.min(1, cleanPct + 0.08);
          window.CozyAudio.playWaterSplash();
          ctxApi.particles.burst(pt.x, pt.y, '#DFF6FF', 7, 2.8);
          ctxApi.setProgress(totalProgress());
        }
      },
      onPointerMove(pt, ctxApi) {
        if (!isRubbing || !waterOn || finished || transitionTimer > 0) return;
        if (Math.hypot(pt.x - 600, pt.y - 445) < 165) {
          cleanPct = Math.min(1, cleanPct + 0.022);
          window.CozyAudio.playWaterSplash();
          if (Math.random() > 0.65) {
            ctxApi.particles.burst(pt.x, pt.y, '#FFFFFF', 3, 2.2);
          }
          if (Math.random() > 0.92) {
            ctxApi.particles.floatText(pt.x, pt.y - 35, '뽀득뽀득! ✨', '#3B82B8');
          }
          ctxApi.setProgress(totalProgress());
          if (cleanPct >= 1) {
            transitionTimer = 0.65;
            window.CozyAudio.playPlop(4);
            ctxApi.particles.sparkle(600, 445, '#B8ECFF', 14);
            ctxApi.particles.floatText(600, 350, '반짝반짝 깨끗해요! ✨', '#2D72A8');
          }
        }
      },
      onPointerUp() { isRubbing = false; },
      update(dt, ctxApi) {
        if (transitionTimer > 0) {
          transitionTimer -= dt;
          if (transitionTimer <= 0) {
            if (itemIdx < items.length - 1) {
              itemIdx++;
              cleanPct = 0;
              window.CozyAudio.playUiTap(1.15);
            } else if (!finished) {
              finished = true;
              ctxApi.completeStage();
            }
          }
        }
      },
      draw(ctx, time) {
        const Art = window.CookingArt;
        // Stainless / Ceramic Cozy Sink Basin
        ctx.save();
        ctx.fillStyle = '#E6EEF2';
        ctx.strokeStyle = '#B8C8D2';
        ctx.lineWidth = 6;
        Art.roundRect(ctx, 290, 270, 620, 350, 46);
        ctx.fill();
        ctx.stroke();

        // Water pool inside sink
        const wg = ctx.createRadialGradient(600, 445, 30, 600, 445, 290);
        wg.addColorStop(0, waterOn ? '#D9F3FF' : '#F4F8FA');
        wg.addColorStop(1, waterOn ? '#9CD7F2' : '#DDE7ED');
        ctx.fillStyle = wg;
        Art.roundRect(ctx, 316, 296, 568, 298, 34);
        ctx.fill();

        // Expanding water ripples when faucet is ON
        if (waterOn) {
          for (let i = 0; i < 3; i++) {
            const r = ((time * 90 + i * 65) % 190) + 20;
            const alpha = Math.max(0, 1 - r / 210) * 0.45;
            ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(600, 445, r, r * 0.58, 0, 0, Math.PI * 2); ctx.stroke();
          }
        }

        // Ingredient being washed
        const item = items[itemIdx];
        ctx.fillStyle = 'rgba(40, 80, 110, 0.16)';
        ctx.beginPath(); ctx.ellipse(600, 472, 108, 66, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = item.color;
        ctx.beginPath(); ctx.ellipse(600, 448, 102, 68, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        ctx.beginPath(); ctx.ellipse(568, 424, 34, 14, -0.3, 0, Math.PI * 2); ctx.fill();

        // Mud/dust spots fade away as cleanPct rises
        if (cleanPct < 0.98) {
          ctx.fillStyle = `rgba(118, 86, 62, ${(1 - cleanPct) * 0.72})`;
          dirtSpots.forEach((d) => {
            ctx.beginPath();
            ctx.arc(600 + d.ox, 448 + d.oy, d.r * (1 - cleanPct * 0.55), 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // Chrome Faucet & Handle at top
        ctx.fillStyle = '#CFD8DE';
        ctx.strokeStyle = '#96A6B0';
        ctx.lineWidth = 3;
        Art.roundRect(ctx, 574, 155, 52, 95, 22); ctx.fill(); ctx.stroke();
        // Faucet lever
        ctx.fillStyle = waterOn ? '#6BB8E8' : '#E07A5F';
        Art.roundRect(ctx, 616, 178, 56, 20, 10); ctx.fill();

        // Running water stream!
        if (waterOn) {
          const sg = ctx.createLinearGradient(0, 245, 0, 445);
          sg.addColorStop(0, 'rgba(180, 234, 255, 0.85)');
          sg.addColorStop(1, 'rgba(255, 255, 255, 0.65)');
          ctx.fillStyle = sg;
          const wobble = Math.sin(time * 24) * 3;
          ctx.beginPath();
          ctx.moveTo(586, 245); ctx.lineTo(614, 245);
          ctx.lineTo(622 + wobble, 448); ctx.lineTo(578 + wobble, 448);
          ctx.closePath(); ctx.fill();
        }

        // Cozy prompt badge
        ctx.fillStyle = 'rgba(255, 252, 246, 0.96)';
        Art.roundRect(ctx, 415, 626, 370, 44, 22); ctx.fill();
        ctx.fillStyle = '#4B352A'; ctx.font = '800 18px "Pretendard", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(
          !waterOn ? '수도꼭지를 톡! 눌러 물을 틀어주세요 💧' : `${item.name}을 문질러 깨끗이 씻어요! (${Math.round(cleanPct * 100)}%)`,
          600, 654
        );
        ctx.restore();
      },
      cleanup() {},
    };
  }

  // ==================== 2. DOUGH ROLLING MINI-GAME (밀대로 반죽 펴기) ====================
  function createDoughStage(recipe) {
    let rollPct = 0;
    let pinY = 420;
    let isDragging = false;
    let lastPt = null;
    let finished = false;
    const doughColor = recipe.doughColor || '#F7E3BA';

    return {
      onPointerDown(pt) {
        if (finished) return;
        isDragging = true;
        lastPt = pt;
        pinY = Math.max(290, Math.min(550, pt.y));
      },
      onPointerMove(pt, ctxApi) {
        if (!isDragging || finished) return;
        const dy = lastPt ? Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y) : 0;
        pinY = Math.max(290, Math.min(550, pt.y));
        if (dy > 4 && Math.abs(pt.x - 600) < 280) {
          rollPct = Math.min(1, rollPct + dy * 0.00075);
          window.CozyAudio.playDoughRoll();
          if (Math.random() > 0.78) ctxApi.particles.burst(pt.x, pt.y, '#FFFDF8', 3, 1.8);
          if (Math.random() > 0.94) ctxApi.particles.floatText(600 + (Math.random() - 0.5) * 160, 310, '쓱싹쓱싹~ 🥖', '#8B5E42');
          ctxApi.setProgress(rollPct);
          if (rollPct >= 1 && !finished) {
            finished = true;
            ctxApi.particles.sparkle(600, 420, '#FFE488', 16);
            ctxApi.completeStage();
          }
        }
        lastPt = pt;
      },
      onPointerUp() { isDragging = false; lastPt = null; },
      update() {},
      draw(ctx, time, ctxApi) {
        const Art = window.CookingArt;
        Art.drawCuttingBoard(ctx, 600, 425, 740, 390, ctxApi.theme);

        // Soft flour dusting on board
        ctx.save();
        ctx.fillStyle = 'rgba(255, 253, 248, 0.45)';
        ctx.beginPath(); ctx.ellipse(600, 425, 230, 145, 0, 0, Math.PI * 2); ctx.fill();

        // Dough visibly stretches from plump ball -> wide flat circle!
        const rx = 74 + rollPct * 124;
        const ry = 66 + rollPct * 72;
        ctx.fillStyle = 'rgba(110, 72, 38, 0.16)';
        ctx.beginPath(); ctx.ellipse(604, 434, rx, ry, 0, 0, Math.PI * 2); ctx.fill();

        const dg = ctx.createRadialGradient(575, 405, 16, 600, 425, rx);
        dg.addColorStop(0, '#FFF8E6');
        dg.addColorStop(0.85, doughColor);
        dg.addColorStop(1, '#DFBE86');
        ctx.fillStyle = dg;
        ctx.beginPath(); ctx.ellipse(600, 425, rx, ry, 0, 0, Math.PI * 2); ctx.fill();

        // Wooden Rolling Pin
        const drawY = isDragging ? pinY : 425 + Math.sin(time * 2.5) * 42;
        ctx.fillStyle = 'rgba(72, 42, 20, 0.22)';
        Art.roundRect(ctx, 412, drawY - 12, 380, 38, 18); ctx.fill();
        // Handles
        ctx.fillStyle = '#B57B4C';
        Art.roundRect(ctx, 370, drawY - 12, 460, 24, 12); ctx.fill();
        // Main roller
        const rg = ctx.createLinearGradient(0, drawY - 22, 0, drawY + 22);
        rg.addColorStop(0, '#F0CCA0'); rg.addColorStop(0.5, '#D9A76E'); rg.addColorStop(1, '#B8824B');
        ctx.fillStyle = rg;
        Art.roundRect(ctx, 430, drawY - 22, 340, 44, 16); ctx.fill();

        ctx.fillStyle = 'rgba(255, 252, 246, 0.96)';
        Art.roundRect(ctx, 410, 162, 380, 44, 22); ctx.fill();
        ctx.fillStyle = '#5B3A29'; ctx.font = '800 18px "Pretendard", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`밀대를 위아래로 밀어 반죽을 펴주세요! (${Math.round(rollPct * 100)}%)`, 600, 190);
        ctx.restore();
      },
      cleanup() {},
    };
  }

  // ==================== 3. INDUCTION STOVE + ANIMATED PAN-DROP + SAUTÉ ====================
  function createInductionStage(recipe) {
    let powerOn = false;
    let heatLevel = 0; // 0..3
    const panItems = (recipe.panItems || [
      { type: 'butter', label: '버터' },
      { type: 'bacon', label: '베이컨' },
      { type: 'egg', label: '신선 계란' },
    ]).map((item, idx) => ({
      ...item,
      trayX: idx === 0 ? 195 : idx === 1 ? 195 : 1005,
      trayY: idx === 0 ? 345 : idx === 1 ? 495 : 420,
      state: 'tray', // 'tray' -> 'flying' -> 'inPan'
      flyT: 0,
      targetX: 600 + (idx - 1) * 62,
      targetY: 390 + (idx % 2 ? 32 : -22),
      bounce: 0,
      hop: 0,
      rot: (idx - 1) * 0.25,
      flipAngle: 0,
      flipTarget: 0,
      seared: 0,
    }));

    let oilPoured = false;
    let oilAnim = 0;
    let stirProgress = 0;
    let isStirring = false;
    let lastPt = null;
    let splashRings = [];
    let finished = false;

    function allInPan() {
      return oilPoured && panItems.every((it) => it.state === 'inPan');
    }

    function updateProgress(ctxApi) {
      let p = 0;
      if (powerOn) p += 0.12;
      p += (heatLevel / 3) * 0.13;
      if (oilPoured) p += 0.12;
      const inCount = panItems.filter((it) => it.state !== 'tray').length;
      p += (inCount / panItems.length) * 0.28;
      p += Math.min(1, stirProgress) * 0.35;
      ctxApi.setProgress(p);
    }

    return {
      onPointerDown(pt, ctxApi) {
        if (finished) return;

        // 1) Induction Power Button (x: 470, y: 605)
        if (Math.hypot(pt.x - 470, pt.y - 605) < 42) {
          if (!powerOn) {
            powerOn = true;
            heatLevel = 1;
            window.CozyAudio.playInductionBeep(true);
            ctxApi.particles.sparkle(470, 605, '#FF9E7A', 8);
            ctxApi.particles.floatText(470, 555, '전원 ON! 🔴', '#C94432');
            updateProgress(ctxApi);
          }
          return;
        }

        // 2) Induction Heat (+) Button (x: 730, y: 605)
        if (powerOn && Math.hypot(pt.x - 730, pt.y - 605) < 42) {
          if (heatLevel < 3) {
            heatLevel++;
            window.CozyAudio.playInductionBeep(true);
            ctxApi.particles.sparkle(730, 605, '#FFB870', 8);
            ctxApi.particles.floatText(600, 540, `화력 ${heatLevel}단계 🔥`, '#D95A32');
            if (heatLevel >= 2) window.CozyAudio.startSizzle(0.14);
            updateProgress(ctxApi);
          }
          return;
        }

        if (!powerOn || heatLevel < 2) {
          ctxApi.particles.floatText(600, 520, !powerOn ? '먼저 전원(⏻)을 눌러주세요!' : '화력(+)을 한 번 더 올려주세요!', '#D95A32');
          window.CozyAudio.playUiTap(0.75);
          return;
        }

        // 3) Olive Oil Bottle (x: 1005, y: 275)
        if (!oilPoured && Math.hypot(pt.x - 1005, pt.y - 275) < 76) {
          oilPoured = true;
          oilAnim = 1;
          window.CozyAudio.playPanDrop();
          splashRings.push({ x: 600, y: 395, r: 16, maxR: 120, color: '#FFE382', alpha: 0.9 });
          ctxApi.particles.floatText(600, 310, '오일 주르륵~ ✨', '#B88424');
          updateProgress(ctxApi);
          return;
        }

        // 4) Tap Ingredient Bowls to launch parabolic arc into sizzling pan!
        for (const item of panItems) {
          if (item.state === 'tray' && Math.hypot(pt.x - item.trayX, pt.y - item.trayY) < 76) {
            item.state = 'flying';
            item.flyT = 0;
            window.CozyAudio.playUiTap(1.15);
            updateProgress(ctxApi);
            return;
          }
        }

        // 5) Stir / Sauté & Flip inside the sizzling pan once all ingredients are dropped!
        if (allInPan() && Math.hypot(pt.x - 600, pt.y - 395) < 175) {
          isStirring = true;
          lastPt = pt;
          // Direct tap on an item tosses & flips it with the spatula!
          for (const it of panItems) {
            if (Math.hypot(pt.x - it.targetX, pt.y - it.targetY) < 62) {
              it.flipTarget += Math.PI;
              it.bounce = 1;
              it.hop = 34;
              it.seared = Math.min(1, it.seared + 0.35);
              window.CozyAudio.playFlip();
              ctxApi.particles.sparkle(it.targetX, it.targetY - 22, '#FFE08A', 7);
              ctxApi.particles.floatText(it.targetX, it.targetY - 58, '휙~ 뒤집기! ✨', '#B85024');
              break;
            }
          }
        }
      },
      onPointerMove(pt, ctxApi) {
        if (!isStirring || !allInPan() || finished) return;
        const dist = lastPt ? Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y) : 0;
        if (dist > 5 && Math.hypot(pt.x - 600, pt.y - 395) < 185) {
          stirProgress = Math.min(1, stirProgress + dist * 0.00105);
          window.CozyAudio.playStir(1.2);
          panItems.forEach((it, idx) => {
            it.hop = Math.max(it.hop, Math.abs(Math.sin(stirProgress * 28 + idx * 2)) * 22);
            it.rot += 0.06 * (idx % 2 ? 1 : -1);
            it.seared = Math.min(1, it.seared + dist * 0.0016);
            // Spatula physically flips each ingredient it sweeps across!
            if (Math.hypot(pt.x - it.targetX, pt.y - it.targetY) < 58 && Math.abs(it.flipTarget - it.flipAngle) < 0.25) {
              it.flipTarget += Math.PI;
              it.hop = 36;
              window.CozyAudio.playFlip();
              ctxApi.particles.sparkle(it.targetX, it.targetY - 18, '#FFE08A', 5);
              if (Math.random() > 0.45) ctxApi.particles.floatText(it.targetX, it.targetY - 56, ' 뒤집기! 🔄', '#C95A2B');
            }
          });
          if (Math.random() > 0.78) ctxApi.particles.sparkle(pt.x, pt.y, '#FFE08A', 3);
          if (Math.random() > 0.92) ctxApi.particles.floatText(600 + (Math.random() - 0.5) * 120, 270, '지글지글~ 🔥', '#C95A2B');
          updateProgress(ctxApi);
          if (stirProgress >= 1 && !finished) {
            finished = true;
            window.CozyAudio.stopSizzle();
            ctxApi.completeStage();
          }
        }
        lastPt = pt;
      },
      onPointerUp() { isStirring = false; lastPt = null; },
      update(dt, ctxApi) {
        if (oilAnim > 0) oilAnim = Math.max(0, oilAnim - dt * 1.4);
        panItems.forEach((it) => {
          if (it.state === 'flying') {
            it.flyT = Math.min(1, it.flyT + dt * 2.4);
            if (it.flyT >= 1) {
              it.state = 'inPan';
              it.bounce = 1;
              window.CozyAudio.playPanDrop();
              window.CozyAudio.startSizzle(0.22);
              splashRings.push({ x: it.targetX, y: it.targetY, r: 12, maxR: 85, color: '#FFD87A', alpha: 0.95 });
              ctxApi.particles.burst(it.targetX, it.targetY, '#FFE38A', 12, 3.6);
              ctxApi.particles.floatText(it.targetX, it.targetY - 46, `${it.label} 치이익! 🔥`, '#B85024');
              updateProgress(ctxApi);
            }
          }
          if (it.bounce > 0) it.bounce = Math.max(0, it.bounce - dt * 3.8);
          if (Math.abs(it.flipTarget - it.flipAngle) > 0.01) {
            const diff = it.flipTarget - it.flipAngle;
            it.flipAngle += diff * Math.min(1, dt * 11);
          } else {
            it.flipAngle = it.flipTarget;
          }
          if (it.hop > 0.5) it.hop *= Math.pow(0.08, dt);
          else it.hop = 0;
        });

        for (let i = splashRings.length - 1; i >= 0; i--) {
          const sr = splashRings[i];
          sr.r += dt * 190;
          sr.alpha -= dt * 1.8;
          if (sr.alpha <= 0) splashRings.splice(i, 1);
        }
      },
      draw(ctx, time) {
        const Art = window.CookingArt;
        // 1) Sleek Glass Induction Cooktop Base
        ctx.save();
        ctx.fillStyle = 'rgba(42, 26, 18, 0.28)';
        Art.roundRect(ctx, 355, 224, 498, 434, 34); ctx.fill();
        const glassGrad = ctx.createLinearGradient(350, 215, 850, 650);
        glassGrad.addColorStop(0, '#363338');
        glassGrad.addColorStop(1, '#232024');
        ctx.fillStyle = glassGrad;
        ctx.strokeStyle = '#565058';
        ctx.lineWidth = 4;
        Art.roundRect(ctx, 350, 215, 500, 435, 34); ctx.fill(); ctx.stroke();

        // Glowing red induction heating coils under pan!
        if (powerOn) {
          const pulse = 0.72 + 0.28 * Math.sin(time * 6);
          const coilGrad = ctx.createRadialGradient(600, 395, 20, 600, 395, 190);
          coilGrad.addColorStop(0, `rgba(255, 88, 52, ${0.42 * (heatLevel / 3) * pulse})`);
          coilGrad.addColorStop(1, 'rgba(255, 88, 52, 0)');
          ctx.fillStyle = coilGrad;
          ctx.beginPath(); ctx.arc(600, 395, 190, 0, Math.PI * 2); ctx.fill();
        }

        // Induction Control Panel (Bottom of Glass Stove)
        ctx.fillStyle = '#1A181B';
        Art.roundRect(ctx, 410, 566, 380, 74, 20); ctx.fill();

        // Power button (⏻)
        ctx.fillStyle = powerOn ? '#E85443' : '#4E4850';
        ctx.beginPath(); ctx.arc(470, 603, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 22px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('⏻', 470, 611);

        // Digital LED Heat Display
        ctx.fillStyle = '#0F0E10';
        Art.roundRect(ctx, 540, 581, 120, 44, 12); ctx.fill();
        ctx.fillStyle = powerOn ? '#FF6B4A' : '#4A3F42';
        ctx.font = '900 24px monospace';
        ctx.fillText(powerOn ? `LV ${heatLevel}` : 'OFF', 600, 611);

        // Heat (+) Button
        ctx.fillStyle = powerOn && heatLevel < 3 ? '#F29A4B' : '#3E3940';
        ctx.beginPath(); ctx.arc(730, 603, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 26px sans-serif';
        ctx.fillText('+', 730, 612);

        // 2) Cast-Iron Frying Pan on Induction Stove
        ctx.fillStyle = '#3B3635';
        Art.roundRect(ctx, 742, 378, 120, 34, 16); ctx.fill();
        ctx.fillStyle = '#4B4442';
        ctx.beginPath(); ctx.arc(600, 395, 162, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2B2726';
        ctx.beginPath(); ctx.arc(600, 395, 144, 0, Math.PI * 2); ctx.fill();

        // Shimmering olive oil pool once poured
        if (oilPoured) {
          ctx.fillStyle = 'rgba(248, 212, 108, 0.34)';
          ctx.beginPath(); ctx.ellipse(600, 395, 118, 112, 0, 0, Math.PI * 2); ctx.fill();
        }

        // Expanding sizzle splash rings!
        splashRings.forEach((sr) => {
          ctx.strokeStyle = sr.color;
          ctx.globalAlpha = Math.max(0, sr.alpha);
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1;
        });

        // 3) Draw Ingredients in Pan (with 3D flip & sear glow!) OR Flying along Parabolic Arc!
        panItems.forEach((it) => {
          if (it.state === 'inPan') {
            const scale = 1.08 + Math.sin(it.bounce * Math.PI) * 0.32;
            const hopY = Math.abs(it.hop);
            const flipCos = Math.cos(it.flipAngle || 0);
            const flipScaleX = Math.abs(flipCos) < 0.14 ? (flipCos < 0 ? -0.14 : 0.14) : flipCos;
            ctx.save();
            // Airborne shadow on sizzling pan surface
            if (hopY > 1) {
              ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(0.32, 0.12 + hopY * 0.004)})`;
              ctx.beginPath(); ctx.ellipse(it.targetX, it.targetY + 12, Math.max(14, 28 - hopY * 0.25), 9, 0, 0, Math.PI * 2); ctx.fill();
            }
            ctx.translate(it.targetX, it.targetY - hopY);
            if (it.seared > 0.15) {
              ctx.fillStyle = `rgba(255, 198, 92, ${it.seared * 0.28})`;
              ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
            }
            ctx.rotate(it.rot);
            ctx.scale(scale * flipScaleX, scale);
            Art.drawTopping(ctx, it.type, 0, 0, 1.0, 0);
            ctx.restore();
          } else if (it.state === 'flying') {
            const t = it.flyT;
            const x = it.trayX + (it.targetX - it.trayX) * t;
            const y = it.trayY + (it.targetY - it.trayY) * t - Math.sin(t * Math.PI) * 145;
            Art.drawTopping(ctx, it.type, x, y, 1.0 + Math.sin(t * Math.PI) * 0.35, t * 4);
          }
        });

        if (heatLevel >= 2 && oilPoured) {
          Art.drawSteam(ctx, 600, 305, 165, time, 0.36);
        }

        // 4) Side Oil Bottle & Ingredient Prep Dishes
        if (!oilPoured) {
          const bob = Math.sin(time * 3.2) * 5;
          ctx.save(); ctx.translate(1005, 275 + bob);
          ctx.fillStyle = 'rgba(255, 251, 244, 0.96)'; ctx.strokeStyle = '#E8C5A0'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#E5C44B'; Art.roundRect(ctx, -18, -24, 36, 48, 12); ctx.fill();
          ctx.fillStyle = '#A67846'; Art.roundRect(ctx, -9, -36, 18, 14, 4); ctx.fill();
          ctx.fillStyle = '#5B3A29'; ctx.font = '800 15px "Pretendard", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('올리브 오일', 0, 76);
          ctx.restore();
        }

        panItems.forEach((it) => {
          if (it.state !== 'tray') return;
          const bob = Math.sin(time * 3 + it.trayY) * 5;
          ctx.save(); ctx.translate(it.trayX, it.trayY + bob);
          ctx.fillStyle = 'rgba(255, 251, 244, 0.96)'; ctx.strokeStyle = '#E8C5A0'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          Art.drawTopping(ctx, it.type, 0, -4, 0.85, 0);
          ctx.fillStyle = '#5B3A29'; ctx.font = '800 15px "Pretendard", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(`${it.label} 톡!`, 0, 78);
          ctx.restore();
        });

        // Dynamic Step Prompt
        ctx.fillStyle = 'rgba(255, 252, 246, 0.96)';
        Art.roundRect(ctx, 375, 152, 450, 44, 22); ctx.fill();
        ctx.fillStyle = '#6E3B24'; ctx.font = '800 17px "Pretendard", sans-serif'; ctx.textAlign = 'center';
        const msg =
          !powerOn ? '1. 인덕션 전원(⏻) 버튼을 눌러 켜주세요!' :
          heatLevel < 2 ? '2. 화력(+) 버튼을 눌러 팬을 달궈주세요!' :
          !allInPan() ? '3. 오일과 재료를 톡! 눌러 팬에 넣어주세요!' :
          `4. 팬 안을 문질러 노릇하게 볶아주세요! (${Math.round(stirProgress * 100)}%)`;
        ctx.fillText(msg, 600, 180);
        ctx.restore();
      },
      cleanup() { window.CozyAudio.stopSizzle(); },
    };
  }

  // ==================== 4. SEASONING SHAKER MINI-GAME (양념 톡톡 뿌리기) ====================
  function createSeasonStage(recipe) {
    const shakers = (recipe.seasonings || [
      { label: '허브 소금', color: '#FFFFFF' },
      { label: '통후추', color: '#4A3B32' },
      { label: '파슬리', color: '#5E9B56' },
    ]).map((s, idx, arr) => ({
      ...s,
      x: 600 + (idx - (arr.length - 1) / 2) * 195,
      y: 255,
      shakes: 0,
      need: 3,
      tilt: 0,
    }));
    const grains = [];
    let finished = false;

    function updateProgress(ctxApi) {
      const done = shakers.reduce((acc, s) => acc + s.shakes, 0);
      const total = shakers.reduce((acc, s) => acc + s.need, 0);
      ctxApi.setProgress(done / total);
    }

    return {
      onPointerDown(pt, ctxApi) {
        if (finished) return;
        for (const s of shakers) {
          if (s.shakes < s.need && Math.hypot(pt.x - s.x, pt.y - s.y) < 76) {
            s.shakes++;
            s.tilt = 1;
            window.CozyAudio.playShake();
            for (let i = 0; i < 12; i++) {
              grains.push({
                x: 600 + (Math.random() - 0.5) * 180,
                y: 445 + (Math.random() - 0.5) * 95,
                r: 2.5 + Math.random() * 2.5,
                color: s.color,
              });
            }
            ctxApi.particles.burst(s.x, s.y + 45, s.color, 10, 3.2);
            ctxApi.particles.floatText(s.x, s.y - 55, '톡톡! ✨', '#7A4228');
            updateProgress(ctxApi);
            if (shakers.every((sh) => sh.shakes >= sh.need) && !finished) {
              finished = true;
              ctxApi.particles.sparkle(600, 445, '#FFE488', 16);
              setTimeout(() => ctxApi.completeStage(), 450);
            }
            return;
          }
        }
      },
      onPointerMove() {},
      onPointerUp() {},
      update(dt) {
        shakers.forEach((s) => { if (s.tilt > 0) s.tilt = Math.max(0, s.tilt - dt * 3.5); });
      },
      draw(ctx, time, ctxApi) {
        const Art = window.CookingArt;
        // Dish waiting below to be seasoned
        Art.drawDishBase(ctx, recipe.plate.base, 600, 465, ctxApi.tools.plate, time, { dishKey: recipe.key, preferVector: true, noSteam: true });
        // Seasoned spice grains resting on dish
        ctx.save();
        grains.forEach((g) => {
          ctx.fillStyle = g.color;
          ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();

        // Interactive Spice Shakers floating above
        shakers.forEach((s) => {
          const done = s.shakes >= s.need;
          const bob = done ? 0 : Math.sin(time * 3.4 + s.x) * 5;
          ctx.save();
          ctx.globalAlpha = done ? 0.45 : 1;
          ctx.translate(s.x, s.y + bob);
          ctx.rotate(Math.sin(s.tilt * Math.PI) * 0.85);
          // Glass jar body
          ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#D9C4AE'; ctx.lineWidth = 3;
          Art.roundRect(ctx, -30, -34, 60, 70, 16); ctx.fill(); ctx.stroke();
          // Spice fill inside jar
          ctx.fillStyle = s.color;
          Art.roundRect(ctx, -23, -10, 46, 38, 10); ctx.fill();
          // Metallic shaker cap
          ctx.fillStyle = '#C9CFD6';
          Art.roundRect(ctx, -22, -48, 44, 18, 6); ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.fillStyle = '#5B3A29'; ctx.font = '800 16px "Pretendard", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(done ? `${s.label} 완료 ✓` : `${s.label} (${s.shakes}/${s.need})`, s.x, s.y + 62);
          ctx.restore();
        });
      },
      cleanup() {},
    };
  }

  // ==================== 5. CHOPPING MINI-GAME ====================
  function createChopStage(recipe) {
    const items = recipe.chopItems || [{ key: 'scallion', name: '신선한 재료', material: 'veg', cuts: 4, color: '#6BB85A', inner: '#EBF8D8', word: '사각!' }];
    let itemIdx = 0;
    let cuts = [];
    let knifeAnim = { x: 600, y: 260, angle: -0.15, slashTimer: 0 };
    let swipeTrail = [];
    let isDown = false;
    let lastPt = null;
    let transitionTimer = 0;
    let finished = false;

    function setupItem(idx) {
      const cfg = items[idx];
      cuts = [];
      for (let i = 0; i < cfg.cuts; i++) {
        cuts.push({ x: 430 + ((i + 0.5) / cfg.cuts) * 340, done: false, slideOffset: 0 });
      }
    }
    setupItem(0);

    function totalProgress() {
      const totalCuts = items.reduce((s, it) => s + it.cuts, 0);
      let done = 0;
      for (let i = 0; i < itemIdx; i++) done += items[i].cuts;
      done += cuts.filter((c) => c.done).length;
      return done / totalCuts;
    }

    function triggerCut(c, ctxApi) {
      if (c.done) return;
      c.done = true;
      const cfg = items[itemIdx];
      knifeAnim = { x: c.x, y: 405, angle: 0.12, slashTimer: 0.25 };
      window.CozyAudio.playChop(cfg.material);
      ctxApi.particles.burst(c.x, 405, cfg.inner, 10, 3.6);
      ctxApi.particles.sparkle(c.x, 380, ctxApi.tools.knife.sparkle, 5);
      ctxApi.particles.floatText(c.x, 330, cfg.word, '#6E4532');
      ctxApi.setProgress(totalProgress());
      if (cuts.every((ct) => ct.done)) transitionTimer = 0.68;
    }

    return {
      onPointerDown(pt, ctxApi) {
        if (finished || transitionTimer > 0) return;
        isDown = true; lastPt = pt; swipeTrail = [pt];
        for (const c of cuts) {
          if (!c.done && Math.abs(pt.x - c.x) < 38 && Math.abs(pt.y - 405) < 110) { triggerCut(c, ctxApi); break; }
        }
      },
      onPointerMove(pt, ctxApi) {
        if (!isDown || finished || transitionTimer > 0) return;
        swipeTrail.push(pt); if (swipeTrail.length > 14) swipeTrail.shift();
        knifeAnim.x = pt.x; knifeAnim.y = pt.y;
        if (lastPt) {
          for (const c of cuts) {
            if (c.done) continue;
            const crossedX = (lastPt.x - c.x) * (pt.x - c.x) <= 0 && Math.abs(pt.y - 405) < 120;
            const swipedDown = Math.abs(pt.x - c.x) < 34 && Math.abs(pt.y - lastPt.y) > 8 && pt.y > 330 && pt.y < 490;
            if (crossedX || swipedDown) triggerCut(c, ctxApi);
          }
        }
        lastPt = pt;
      },
      onPointerUp() { isDown = false; lastPt = null; },
      update(dt, ctxApi) {
        if (knifeAnim.slashTimer > 0) knifeAnim.slashTimer = Math.max(0, knifeAnim.slashTimer - dt);
        cuts.forEach((c) => { if (c.done && c.slideOffset < 18) c.slideOffset += dt * 75; });
        if (!isDown && swipeTrail.length > 0) swipeTrail.shift();
        if (transitionTimer > 0) {
          transitionTimer -= dt;
          if (transitionTimer <= 0) {
            if (itemIdx < items.length - 1) { itemIdx++; setupItem(itemIdx); window.CozyAudio.playUiTap(1.15); }
            else if (!finished) { finished = true; ctxApi.completeStage(); }
          }
        }
      },
      draw(ctx, time, ctxApi) {
        const Art = window.CookingArt;
        Art.drawCuttingBoard(ctx, 600, 420, 740, 380, ctxApi.theme);
        const cfg = items[itemIdx];
        ctx.save();
        ctx.fillStyle = 'rgba(255, 250, 240, 0.94)';
        Art.roundRect(ctx, 455, 246, 290, 42, 21); ctx.fill();
        ctx.fillStyle = '#5B3A29'; ctx.font = '700 19px "Pretendard", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`${cfg.name} (${itemIdx + 1}/${items.length})`, 600, 274);
        ctx.restore();

        const edges = [390, ...cuts.map((c) => c.x), 810];
        for (let i = 0; i < edges.length - 1; i++) {
          let shift = 0;
          for (let j = 0; j < i; j++) shift += cuts[j].slideOffset * 0.7;
          for (let j = i; j < cuts.length; j++) shift -= cuts[j].slideOffset * 0.35;
          const x1 = edges[i] + shift, x2 = edges[i + 1] + shift, w = x2 - x1, cy = 415;
          ctx.save();
          ctx.fillStyle = 'rgba(70, 38, 18, 0.18)'; Art.roundRect(ctx, x1 + 3, cy - 33, w - 4, 88, 22); ctx.fill();
          const g = ctx.createLinearGradient(0, cy - 46, 0, cy + 46);
          g.addColorStop(0, cfg.inner); g.addColorStop(0.35, cfg.color); g.addColorStop(1, cfg.color);
          ctx.fillStyle = g;
          const h = cfg.key === 'scallion' ? 56 : 88;
          Art.roundRect(ctx, x1 + 1, cy - h / 2, w - 2, h, cfg.material === 'chocolate' ? 10 : 24); ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.34)'; Art.roundRect(ctx, x1 + 7, cy - h / 2 + 10, Math.max(4, w - 14), 11, 5); ctx.fill();
          ctx.restore();
        }
        cuts.forEach((c) => {
          if (c.done) return;
          ctx.save();
          ctx.strokeStyle = `rgba(255, 250, 232, ${0.65 + 0.35 * Math.sin(time * 5)})`; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
          ctx.beginPath(); ctx.moveTo(c.x, 326); ctx.lineTo(c.x, 504); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = '#FFF9E8'; ctx.beginPath(); ctx.moveTo(c.x, 324); ctx.lineTo(c.x - 8, 310); ctx.lineTo(c.x + 8, 310); ctx.closePath(); ctx.fill();
          ctx.restore();
        });
        const kY = knifeAnim.slashTimer > 0 ? knifeAnim.y + Math.sin(knifeAnim.slashTimer * Math.PI * 4) * 18 : (isDown ? knifeAnim.y : 295 + Math.sin(time * 2.4) * 5);
        Art.drawKnife(ctx, isDown || knifeAnim.slashTimer > 0 ? knifeAnim.x : 870, kY, knifeAnim.slashTimer > 0 ? 0.25 : -0.18, ctxApi.tools.knife);
      },
      cleanup() {},
    };
  }

  // ==================== 6. MIXING / WHISKING MINI-GAME ====================
  function createMixStage(recipe) {
    const m = recipe.mix || { style: 'bowl', liquidStart: '#FFF4CE', liquidEnd: '#F6D782', word: '휘휘~', simmer: false, prep: [{ label: '신선 재료', color: '#FFFDF8' }, { label: '특제 소스', color: '#F5D688' }] };
    const prepItems = m.prep.map((p, idx) => ({ ...p, x: idx === 0 ? 235 : 965, y: 410, done: false }));
    const needSwirl = 20;
    let swirlAmount = 0, swirlAngle = 0, lastAngle = null, pointerPos = { x: 600, y: 420 }, isDown = false, finished = false;
    const bubbles = Array.from({ length: 14 }, () => ({ a: Math.random() * Math.PI * 2, d: Math.random() * 115, r: 4 + Math.random() * 9, phase: Math.random() * Math.PI * 2 }));
    const allPrepped = () => prepItems.every((p) => p.done);
    const updateProgress = (ctxApi) => ctxApi.setProgress((prepItems.filter((p) => p.done).length / prepItems.length) * 0.25 + Math.min(1, swirlAmount / needSwirl) * 0.75);

    return {
      onPointerDown(pt, ctxApi) {
        if (finished) return;
        isDown = true; pointerPos = pt;
        if (!allPrepped()) {
          for (const item of prepItems) {
            if (!item.done && Math.hypot(pt.x - item.x, pt.y - item.y) < 88) {
              item.done = true;
              if (item.isEgg) window.CozyAudio.playEggCrack(); else window.CozyAudio.playPlop(2);
              ctxApi.particles.burst(600, 420, item.color, 14, 3.2);
              ctxApi.particles.floatText(600, 310, item.isEgg ? '똑딱!' : '퐁당!', '#6E4532');
              updateProgress(ctxApi);
              if (allPrepped() && m.simmer) window.CozyAudio.startSimmer();
              return;
            }
          }
        }
        lastAngle = Math.atan2(pt.y - 425, pt.x - 600);
      },
      onPointerMove(pt, ctxApi) {
        if (!isDown || finished || !allPrepped()) return;
        pointerPos = pt;
        if (Math.hypot(pt.x - 600, pt.y - 425) < 210) {
          const ang = Math.atan2(pt.y - 425, pt.x - 600);
          if (lastAngle !== null) {
            let diff = ang - lastAngle;
            if (diff > Math.PI) diff -= Math.PI * 2; if (diff < -Math.PI) diff += Math.PI * 2;
            const step = Math.abs(diff);
            if (step > 0.03 && step < 1.2) {
              swirlAmount += step; swirlAngle += diff * 0.65;
              window.CozyAudio.playStir(step * 4);
              if (Math.random() > 0.86) ctxApi.particles.sparkle(pt.x, pt.y, ctxApi.tools.whisk.sparkle, 2);
              if (Math.random() > 0.94) ctxApi.particles.floatText(600 + (Math.random() - 0.5) * 140, 290, m.word, '#7A4E36');
              updateProgress(ctxApi);
              if (swirlAmount >= needSwirl && !finished) { finished = true; window.CozyAudio.stopSimmer(); ctxApi.completeStage(); }
            }
          }
          lastAngle = ang;
        }
      },
      onPointerUp() { isDown = false; lastAngle = null; },
      update(dt) { swirlAngle += dt * (allPrepped() ? 0.55 : 0.15); },
      draw(ctx, time, ctxApi) {
        const Art = window.CookingArt;
        const cx = 600, cy = 425, mixPct = Math.min(1, swirlAmount / needSwirl);
        ctx.save();
        ctx.fillStyle = 'rgba(65, 38, 20, 0.22)'; ctx.beginPath(); ctx.arc(cx + 5, cy + 14, 178, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = m.style === 'pot' ? '#E6D6C4' : '#F7EFE6'; ctx.strokeStyle = '#D9C7B5'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(cx, cy, 174, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const liqGrad = ctx.createRadialGradient(cx - 35, cy - 35, 16, cx, cy, 152);
        liqGrad.addColorStop(0, m.liquidStart); liqGrad.addColorStop(1, mixPct > 0.35 ? m.liquidEnd : m.liquidStart);
        ctx.fillStyle = liqGrad; ctx.beginPath(); ctx.arc(cx, cy, 150, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(swirlAngle);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) { ctx.rotate((Math.PI * 2) / 3); ctx.beginPath(); ctx.arc(0, 0, 56 + i * 24, 0.2, 2.0); ctx.stroke(); }
        ctx.restore();
        bubbles.forEach((b) => {
          const pop = (Math.sin(time * 3.5 + b.phase) + 1) * 0.5;
          ctx.fillStyle = `rgba(255,255,255,${0.44 * pop})`;
          ctx.beginPath(); ctx.arc(cx + Math.cos(b.a + swirlAngle * 0.4) * b.d, cy + Math.sin(b.a + swirlAngle * 0.4) * b.d, b.r * (0.6 + pop * 0.6), 0, Math.PI * 2); ctx.fill();
        });
        if (allPrepped() && mixPct < 0.98) {
          ctx.strokeStyle = 'rgba(255, 252, 238, 0.72)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]);
          ctx.beginPath(); ctx.arc(cx, cy, 108, time * 1.6, time * 1.6 + Math.PI * 1.45); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.restore();
        if (m.simmer) Art.drawSteam(ctx, cx, cy - 80, 170, time, 0.35 + mixPct * 0.2);
        prepItems.forEach((item) => {
          if (item.done) return;
          const bob = Math.sin(time * 3 + item.x) * 6;
          ctx.save(); ctx.translate(item.x, item.y + bob);
          ctx.fillStyle = 'rgba(255, 251, 244, 0.95)'; ctx.strokeStyle = '#E8C5A0'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = item.color; ctx.strokeStyle = '#C9A882'; ctx.lineWidth = 2;
          if (item.isEgg) { ctx.beginPath(); ctx.ellipse(0, -4, 24, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
          else { Art.roundRect(ctx, -26, -24, 52, 42, 14); ctx.fill(); ctx.stroke(); }
          ctx.fillStyle = '#5B3A29'; ctx.font = '700 16px "Pretendard", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(item.label, 0, 86); ctx.fillStyle = '#E07A5F'; ctx.font = '700 14px "Pretendard", sans-serif'; ctx.fillText('톡! 눌러 넣기', 0, 106);
          ctx.restore();
        });
        if (allPrepped()) Art.drawWhisk(ctx, isDown ? pointerPos.x : cx + Math.cos(time * 1.4) * 58, isDown ? pointerPos.y : cy + Math.sin(time * 1.4) * 58, -0.35 + Math.sin(swirlAngle) * 0.25, ctxApi.tools.whisk);
      },
      cleanup() { window.CozyAudio.stopSimmer(); },
    };
  }

  // ==================== 7. GRIDDLE FLIP / 8. OVEN BAKE / 9. CAFE CRAFT ====================
  function createFlipStage(recipe) {
    const spots = [
      { x: 430, y: 425, state: 'empty', cook: 0, flipAnim: 0, side: 0 },
      { x: 600, y: 455, state: 'empty', cook: 0, flipAnim: 0, side: 0 },
      { x: 770, y: 425, state: 'empty', cook: 0, flipAnim: 0, side: 0 },
    ];
    let swipeStart = null, finished = false;
    const baseCol = recipe.cookColorBase || '#F5DFAA', topCol = recipe.cookColorTop || '#D98E3E';
    const flipItem = (p, ctxApi) => {
      p.state = 'cook2'; p.side = 1; p.cook = 0; p.flipAnim = 1;
      window.CozyAudio.playFlip();
      ctxApi.particles.sparkle(p.x, p.y - 20, '#FFE38A', 10);
      ctxApi.particles.floatText(p.x, p.y - 68, '퐁신 뒤집기! ✨', '#B35D28');
    };
    return {
      onPointerDown(pt, ctxApi) {
        if (finished) return;
        swipeStart = pt;
        for (const p of spots) {
          if (Math.hypot(pt.x - p.x, pt.y - p.y) < 76) {
            if (p.state === 'empty') { p.state = 'cook1'; p.cook = 0; window.CozyAudio.playPanDrop(); window.CozyAudio.startSizzle(0.18); ctxApi.particles.burst(p.x, p.y, '#FFF4C8', 10, 2.5); ctxApi.particles.floatText(p.x, p.y - 45, '치이익~', '#B86E2E'); return; }
            if (p.state === 'cook1' && p.cook >= 0.78) { flipItem(p, ctxApi); return; }
          }
        }
      },
      onPointerMove(pt, ctxApi) {
        if (!swipeStart || finished) return;
        if (swipeStart.y - pt.y > 32) {
          for (const p of spots) {
            if (p.state === 'cook1' && p.cook >= 0.65 && Math.hypot(swipeStart.x - p.x, swipeStart.y - p.y) < 95) { flipItem(p, ctxApi); swipeStart = null; break; }
          }
        }
      },
      onPointerUp() { swipeStart = null; },
      update(dt, ctxApi) {
        let sum = 0;
        spots.forEach((p) => {
          if (p.flipAnim > 0) p.flipAnim = Math.max(0, p.flipAnim - dt * 2.2);
          if (p.state === 'cook1') { p.cook = Math.min(1, p.cook + dt * 0.36); sum += 0.15 + p.cook * 0.35; }
          else if (p.state === 'cook2') { p.cook = Math.min(1, p.cook + dt * 0.44); sum += 0.55 + p.cook * 0.45; if (p.cook >= 1) { p.state = 'done'; window.CozyAudio.playPlop(5); ctxApi.particles.sparkle(p.x, p.y, '#FFE588', 10); } }
          else if (p.state === 'done') sum += 1;
        });
        ctxApi.setProgress(sum / spots.length);
        if (spots.every((p) => p.state === 'done') && !finished) { finished = true; window.CozyAudio.stopSizzle(); ctxApi.completeStage(); }
      },
      draw(ctx, time) {
        const Art = window.CookingArt;
        ctx.save();
        ctx.fillStyle = 'rgba(55, 32, 18, 0.24)'; Art.roundRect(ctx, 255, 290, 696, 308, 72); ctx.fill();
        ctx.fillStyle = '#4B4442'; Art.roundRect(ctx, 250, 280, 700, 300, 70); ctx.fill();
        ctx.fillStyle = '#332E2D'; Art.roundRect(ctx, 272, 300, 656, 260, 56); ctx.fill();
        ctx.restore();
        spots.forEach((p) => {
          if (p.state === 'empty') {
            ctx.save(); ctx.strokeStyle = `rgba(255, 232, 165, ${0.65 + 0.35 * Math.sin(time * 4)})`; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
            ctx.beginPath(); ctx.arc(p.x, p.y, 58, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = '#FFF5D6'; ctx.font = '700 16px "Pretendard", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('톡! 올리기', p.x, p.y + 6); ctx.restore();
          } else {
            const jumpY = Math.sin(p.flipAnim * Math.PI) * 85, scaleY = p.flipAnim > 0 ? Math.abs(Math.cos(p.flipAnim * Math.PI)) * 0.6 + 0.4 : 1;
            ctx.save(); ctx.translate(p.x, p.y - jumpY); ctx.scale(1, scaleY);
            ctx.fillStyle = baseCol; ctx.beginPath(); ctx.ellipse(0, 10, 66, 48, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = p.side === 0 ? baseCol : topCol; ctx.beginPath(); ctx.ellipse(0, 0, 64, 46, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            if (p.state === 'cook1' && p.cook >= 0.7) {
              ctx.save(); ctx.fillStyle = '#FFF9EC'; Art.roundRect(ctx, p.x - 58, p.y - 84, 116, 30, 15); ctx.fill();
              ctx.fillStyle = '#D96B38'; ctx.font = '800 14px "Pretendard", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('위로 스윽! ↑', p.x, p.y - 64); ctx.restore();
            }
          }
        });
      },
      cleanup() { window.CozyAudio.stopSizzle(); },
    };
  }

  function createOvenStage(recipe) {
    let phase = 'pour', bakePct = 0, finished = false;
    const domeColor = recipe.ovenColor || '#4B2413';
    return {
      onPointerDown(pt, ctxApi) {
        if (finished) return;
        if (phase === 'pour' && Math.hypot(pt.x - 600, pt.y - 430) < 220) {
          phase = 'baking'; window.CozyAudio.playInductionBeep(true); ctxApi.particles.burst(600, 440, domeColor, 12, 2.5); ctxApi.particles.floatText(600, 310, '오븐 다이얼 ON! 🔥', '#A84E24'); ctxApi.setProgress(0.2);
        } else if (phase === 'baking') {
          bakePct = Math.min(1, bakePct + 0.1); window.CozyAudio.playUiTap(1.0 + bakePct * 0.3); ctxApi.particles.sparkle(pt.x, pt.y, '#FFD58A', 4);
        } else if (phase === 'ready') {
          phase = 'done'; finished = true; window.CozyAudio.playPlop(5); ctxApi.particles.sparkle(600, 430, '#FFE488', 18); ctxApi.completeStage();
        }
      },
      onPointerMove() {}, onPointerUp() {},
      update(dt, ctxApi) {
        if (phase === 'baking') {
          bakePct = Math.min(1, bakePct + dt * 0.25); ctxApi.setProgress(0.2 + bakePct * 0.75);
          if (bakePct >= 1) { phase = 'ready'; window.CozyAudio.playOvenDing(); ctxApi.particles.sparkle(600, 370, '#FFE58A', 18); ctxApi.particles.floatText(600, 290, '띠링~! 맛있게 구워졌어요!', '#8C431E'); }
        }
      },
      draw(ctx, time) {
        const Art = window.CookingArt, ox = 600, oy = 435;
        ctx.save();
        ctx.fillStyle = 'rgba(65, 38, 22, 0.22)'; Art.roundRect(ctx, ox - 252, oy - 160, 514, 338, 38); ctx.fill();
        ctx.fillStyle = '#F7EFE4'; ctx.strokeStyle = '#D9C4AF'; ctx.lineWidth = 4; Art.roundRect(ctx, ox - 250, oy - 165, 500, 330, 36); ctx.fill(); ctx.stroke();
        const winGrad = ctx.createRadialGradient(ox, oy + 10, 20, ox, oy + 10, 210);
        if (phase !== 'pour') { winGrad.addColorStop(0, `rgba(255, 198, 112, ${0.85 + 0.15 * Math.sin(time * 4)})`); winGrad.addColorStop(1, '#7D4124'); }
        else { winGrad.addColorStop(0, '#5E4B42'); winGrad.addColorStop(1, '#3D302A'); }
        ctx.fillStyle = winGrad; Art.roundRect(ctx, ox - 205, oy - 110, 335, 225, 22); ctx.fill();
        const rise = bakePct * 26;
        if (phase !== 'pour') { ctx.fillStyle = domeColor; ctx.beginPath(); ctx.ellipse(ox - 38, oy + 26 - rise, 72, 32 + rise * 0.45, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#FFFDF9'; ctx.strokeStyle = '#DFD2C3'; ctx.lineWidth = 3; Art.roundRect(ctx, ox - 112, oy + 22, 148, 72, 14); ctx.fill(); ctx.stroke();
        const dx = ox + 185;
        ctx.fillStyle = '#E8D9C8'; ctx.beginPath(); ctx.arc(dx, oy - 35, 42, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#E07A5F'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(dx, oy - 35, 34, -Math.PI / 2, -Math.PI / 2 + bakePct * Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#5B3A29'; ctx.font = '800 16px "Pretendard", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${Math.round(bakePct * 100)}%`, dx, oy - 29);
        ctx.fillStyle = 'rgba(255, 251, 244, 0.96)'; Art.roundRect(ctx, ox - 175, oy - 210, 350, 44, 22); ctx.fill();
        ctx.fillStyle = '#7A4228'; ctx.font = '800 18px "Pretendard", sans-serif';
        ctx.fillText(phase === 'pour' ? '오븐을 톡! 눌러 굽기 시작 🔥' : phase === 'baking' ? '포근하게 구워지는 중... (톡!)' : '띠링~! 오븐을 눌러 꺼내주세요 ✨', ox, oy - 182);
        ctx.restore();
      },
      cleanup() {},
    };
  }

  function createCraftStage(recipe) {
    const isIce = recipe.craftKind === 'ice';
    let pct = 0, isHolding = false, crankAngle = 0, finished = false;
    const drops = [];
    return {
      onPointerDown(pt, ctxApi) {
        if (finished) return;
        isHolding = true; pct = Math.min(1, pct + 0.08);
        if (isIce) window.CozyAudio.playDust(); else window.CozyAudio.playStir(1.1);
        ctxApi.particles.sparkle(pt.x, pt.y, isIce ? '#D9F4FF' : '#FFE099', 5);
      },
      onPointerMove() { if (isHolding && !finished) { crankAngle += 0.25; pct = Math.min(1, pct + 0.012); } },
      onPointerUp() { isHolding = false; },
      update(dt, ctxApi) {
        if (isHolding && !finished) {
          crankAngle += dt * 7; pct = Math.min(1, pct + dt * 0.28);
          if (Math.random() > 0.35) drops.push({ x: 600 + (Math.random() - 0.5) * (isIce ? 70 : 18), y: 370, vy: 2.8 + Math.random() * 2.5, r: isIce ? 4 + Math.random() * 4 : 5 });
        }
        for (let i = drops.length - 1; i >= 0; i--) { drops[i].y += drops[i].vy; if (drops[i].y > 510) drops.splice(i, 1); }
        ctxApi.setProgress(pct);
        if (pct >= 1 && !finished) { finished = true; window.CozyAudio.playOvenDing(); ctxApi.completeStage(); }
      },
      draw(ctx, time, ctxApi) {
        const Art = window.CookingArt;
        ctx.save();
        ctx.fillStyle = isIce ? '#DDF2F8' : '#F4E5D6'; ctx.strokeStyle = isIce ? '#9CC8D9' : '#CCA98A'; ctx.lineWidth = 4;
        Art.roundRect(ctx, 470, 210, 260, 170, 32); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(600, 290); ctx.rotate(crankAngle);
        ctx.fillStyle = '#E07A5F'; Art.roundRect(ctx, -46, -10, 92, 20, 10); ctx.fill();
        ctx.fillStyle = '#FFF9EC'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        drops.forEach((d) => { ctx.fillStyle = isIce ? '#FFFFFF' : '#592E18'; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); });
        Art.drawCeramicPlate(ctx, 600, 520, 145, 95, ctxApi.tools.plate, true);
        if (pct > 0.05) { ctx.fillStyle = isIce ? '#FFFFFF' : '#6B381E'; ctx.beginPath(); ctx.arc(600, 515, 30 + pct * 82, Math.PI, 0); ctx.fill(); }
        ctx.fillStyle = 'rgba(255, 251, 244, 0.96)'; Art.roundRect(ctx, 415, 610, 370, 44, 22); ctx.fill();
        ctx.fillStyle = '#7A4228'; ctx.font = '800 18px "Pretendard", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(isIce ? '화면을 꾹 누르거나 문질러 눈꽃 갈기 ❄️' : '화면을 꾹 눌러 진하게 추출하기 ☕', 600, 638);
        ctx.restore();
      },
      cleanup() {},
    };
  }

  // ==================== 10. PLATING MINI-GAME ====================
  function createPlateStage(recipe) {
    const cfg = recipe.plate;
    const counts = {}; cfg.tray.forEach((t) => { counts[t.type] = 0; });
    const placed = [];
    let selectedType = cfg.tray[0].type, dragging = null, syrupStrokes = [], currentStroke = null, sugarDots = [], lavaOpened = false, lavaFlow = 0;
    let mode = cfg.hasSugarDust ? 'dust' : (cfg.hasSyrup ? 'syrup' : 'topping');
    const plateCx = 600, plateCy = 395;
    const getTraySlots = () => {
      const n = cfg.tray.length, slotW = 112, startX = 600 - ((n - 1) * slotW) / 2;
      return cfg.tray.map((t, i) => ({ ...t, x: startX + i * slotW, y: 635 }));
    };
    const updateProgress = (ctxApi) => {
      let score = placed.length + (cfg.hasSyrup && syrupStrokes.length > 0 ? 2 : 0) + (cfg.hasSugarDust && sugarDots.length > 16 ? 2 : 0) + (cfg.hasLavaTap && lavaOpened ? 2 : 0);
      const pct = Math.min(1, score / 5);
      ctxApi.setProgress(pct); ctxApi.setFinishReady(placed.length >= 2 || pct >= 0.65);
    };

    return {
      onPointerDown(pt, ctxApi) {
        if ((cfg.hasSyrup || cfg.hasSugarDust) && Math.hypot(pt.x - 210, pt.y - 400) < 76) { mode = (mode === 'topping') ? (cfg.hasSyrup ? 'syrup' : 'dust') : 'topping'; window.CozyAudio.playUiTap(1.1); return; }
        if (cfg.hasLavaTap && !lavaOpened && Math.hypot(pt.x - 990, pt.y - 400) < 82) { lavaOpened = true; window.CozyAudio.playPlop(5); ctxApi.particles.sparkle(plateCx, plateCy, '#FFE28A', 18); ctxApi.particles.floatText(plateCx, plateCy - 70, '초콜릿이 사르르~ 🍫✨', '#5E2B14'); updateProgress(ctxApi); return; }
        for (const s of getTraySlots()) {
          if (Math.hypot(pt.x - s.x, pt.y - s.y) < 52) { if (counts[s.type] >= s.max) return; mode = 'topping'; selectedType = s.type; dragging = { type: s.type, x: pt.x, y: pt.y }; window.CozyAudio.playUiTap(1.05); return; }
        }
        if (Math.hypot(pt.x - plateCx, pt.y - plateCy) < 210) {
          if (mode === 'syrup') { currentStroke = [pt]; syrupStrokes.push(currentStroke); window.CozyAudio.playStir(0.7); updateProgress(ctxApi); return; }
          if (mode === 'dust') { for (let i = 0; i < 6; i++) sugarDots.push({ x: pt.x + (Math.random() - 0.5) * 44, y: pt.y + (Math.random() - 0.5) * 44, r: 1.5 + Math.random() * 2.5 }); window.CozyAudio.playDust(); updateProgress(ctxApi); return; }
          const slotInfo = cfg.tray.find((t) => t.type === selectedType);
          if (slotInfo && counts[selectedType] < slotInfo.max) {
            counts[selectedType]++; placed.push({ type: selectedType, x: pt.x, y: pt.y, rot: (Math.random() - 0.5) * 0.45, bounce: 1 });
            window.CozyAudio.playPlop(placed.length); ctxApi.particles.sparkle(pt.x, pt.y, '#FFE588', 7);
            if (counts[selectedType] >= slotInfo.max) { const next = cfg.tray.find((t) => counts[t.type] < t.max); if (next) selectedType = next.type; }
            updateProgress(ctxApi);
          }
        }
      },
      onPointerMove(pt, ctxApi) {
        if (dragging) { dragging.x = pt.x; dragging.y = pt.y; }
        else if (currentStroke) { const last = currentStroke[currentStroke.length - 1]; if (Math.hypot(pt.x - last.x, pt.y - last.y) > 8 && Math.hypot(pt.x - plateCx, pt.y - plateCy) < 185) { currentStroke.push(pt); window.CozyAudio.playStir(0.5); } }
        else if (mode === 'dust' && Math.hypot(pt.x - plateCx, pt.y - plateCy) < 165 && pt.buttons !== 0) { for (let i = 0; i < 3; i++) sugarDots.push({ x: pt.x + (Math.random() - 0.5) * 48, y: pt.y + (Math.random() - 0.5) * 48, r: 1.5 + Math.random() * 2.4 }); if (sugarDots.length > 260) sugarDots.splice(0, 3); window.CozyAudio.playDust(); updateProgress(ctxApi); }
      },
      onPointerUp(pt, ctxApi) {
        if (dragging) {
          if (Math.hypot(pt.x - plateCx, pt.y - plateCy) < 205) {
            counts[dragging.type]++; placed.push({ type: dragging.type, x: pt.x, y: pt.y, rot: (Math.random() - 0.5) * 0.4, bounce: 1 });
            window.CozyAudio.playPlop(placed.length); ctxApi.particles.sparkle(pt.x, pt.y, '#FFE588', 8);
            const slotInfo = cfg.tray.find((t) => t.type === dragging.type);
            if (slotInfo && counts[dragging.type] >= slotInfo.max) { const next = cfg.tray.find((t) => counts[t.type] < t.max); if (next) selectedType = next.type; }
            updateProgress(ctxApi);
          }
          dragging = null;
        }
        currentStroke = null;
      },
      update(dt) { placed.forEach((p) => { if (p.bounce > 0) p.bounce = Math.max(0, p.bounce - dt * 4.5); }); if (lavaOpened && lavaFlow < 1) lavaFlow = Math.min(1, lavaFlow + dt * 0.65); },
      draw(ctx, time, ctxApi) {
        const Art = window.CookingArt;
        // Show the plate/board + base dish BEFORE toppings so plating feels natural!
        const buildable = ['pizza', 'bibimbap', 'steak', 'curry', 'crepe', 'omurice', 'pancake', 'waffle', 'shortcake', 'ramen'].includes(recipe.key);
        const plateIdx = Array.isArray(recipe.flow) ? recipe.flow.indexOf('plate') : -1;
        const bakeIdx = Array.isArray(recipe.flow) ? recipe.flow.indexOf('bake') : -1;
        const isBeforeBake = plateIdx !== -1 && bakeIdx > plateIdx;
        Art.drawDishBase(ctx, cfg.base, plateCx, plateCy, ctxApi.tools.plate, time, { lavaFlow, dishKey: recipe.key, preferVector: buildable, noSteam: isBeforeBake });
        if (syrupStrokes.length > 0) {
          ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          syrupStrokes.forEach((st) => { if (st.length < 2) return; ctx.strokeStyle = 'rgba(196, 108, 28, 0.85)'; ctx.lineWidth = 14; ctx.beginPath(); st.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))); ctx.stroke(); ctx.strokeStyle = 'rgba(255, 230, 155, 0.6)'; ctx.lineWidth = 4; ctx.stroke(); });
          ctx.restore();
        }
        if (sugarDots.length > 0) { ctx.save(); ctx.fillStyle = 'rgba(255, 253, 248, 0.88)'; sugarDots.forEach((d) => { ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); }); ctx.restore(); }
        placed.forEach((p) => Art.drawTopping(ctx, p.type, p.x, p.y, 1 + Math.sin(p.bounce * Math.PI) * 0.25, p.rot));
        if (cfg.hasSyrup || cfg.hasSugarDust) {
          const active = mode === 'syrup' || mode === 'dust';
          ctx.save(); ctx.fillStyle = active ? '#FFE7B3' : 'rgba(255, 250, 242, 0.94)'; ctx.strokeStyle = active ? '#E07A5F' : '#DEC8B0'; ctx.lineWidth = active ? 4 : 3;
          ctx.beginPath(); ctx.arc(210, 400, 62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.font = '34px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(cfg.hasSyrup ? '🍯' : '❄️', 210, 406);
          ctx.fillStyle = '#5B3A29'; ctx.font = '800 15px "Pretendard", sans-serif'; ctx.fillText(cfg.hasSyrup ? '시럽 · 소스' : '파우더 솔솔', 210, 434);
          ctx.fillStyle = '#D96B38'; ctx.font = '700 13px "Pretendard", sans-serif'; ctx.fillText(active ? '그릇에 스윽!' : '누르고 뿌리기', 210, 484); ctx.restore();
        }
        if (cfg.hasLavaTap && !lavaOpened) {
          ctx.save(); ctx.translate(990, 400); ctx.scale(1 + Math.sin(time * 5) * 0.06, 1 + Math.sin(time * 5) * 0.06);
          ctx.fillStyle = '#FFF3D9'; ctx.strokeStyle = '#D9823B'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.font = '34px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🥄', 0, 4); ctx.fillStyle = '#6A381D'; ctx.font = '800 15px "Pretendard", sans-serif'; ctx.fillText('스푼으로 톡!', 0, 34); ctx.restore();
        }
        const slots = getTraySlots();
        ctx.save(); ctx.fillStyle = 'rgba(255, 250, 242, 0.94)'; ctx.strokeStyle = '#E5CFB6'; ctx.lineWidth = 3;
        const trayW = slots.length * 112 + 44; Art.roundRect(ctx, 600 - trayW / 2, 578, trayW, 118, 28); ctx.fill(); ctx.stroke();
        slots.forEach((s) => {
          const left = s.max - counts[s.type], isSel = mode === 'topping' && selectedType === s.type && left > 0;
          ctx.save(); ctx.globalAlpha = left > 0 ? 1 : 0.4; ctx.fillStyle = isSel ? '#FFF0D4' : '#FAF3E8'; ctx.strokeStyle = isSel ? '#E07A5F' : '#E3D1BE'; ctx.lineWidth = isSel ? 3.5 : 2;
          Art.roundRect(ctx, s.x - 46, s.y - 44, 92, 88, 18); ctx.fill(); ctx.stroke();
          Art.drawTopping(ctx, s.type, s.x, s.y - 8, 0.62, 0);
          ctx.fillStyle = '#5B3A29'; ctx.font = '700 13px "Pretendard", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${s.label} (${left})`, s.x, s.y + 34); ctx.restore();
        });
        ctx.restore();
        if (dragging) Art.drawTopping(ctx, dragging.type, dragging.x, dragging.y, 1.12, 0);
      },
      cleanup() {},
    };
  }

  // ==================== 11. SIMMER & LADLE MINI-GAME (국 끓이기 · 국자) ====================
  function createSimmerStage(recipe) {
    const potCx = 560, potCy = 415, potR = 162;
    const bowlCx = 985, bowlCy = 455, bowlR = 88;
    const simmerCfg = recipe.simmer || {};
    const brothStart = simmerCfg.brothStart || '#F5E4C3';
    const brothEnd = simmerCfg.brothEnd || (recipe.accent && recipe.accent.startsWith('#') ? recipe.accent : '#D98245');
    const sourceItems = (simmerCfg.items && simmerCfg.items.length ? simmerCfg.items : (recipe.panItems || [])).slice(0, 3);
    while (sourceItems.length < 3) sourceItems.push({ type: 'scallion', label: '대파' });

    const items = sourceItems.map((it, i) => ({
      ...it,
      x: 195,
      y: 295 + i * 118,
      added: false,
      inPotAngle: i * 2.1 + 0.4,
      inPotDist: 56 + (i % 2) * 32,
    }));

    const bubbles = [];
    for (let i = 0; i < 16; i++) {
      bubbles.push({
        a: Math.random() * Math.PI * 2,
        d: Math.random() * (potR - 34),
        r: 4 + Math.random() * 9,
        phase: Math.random() * Math.PI * 2,
        speed: 1.8 + Math.random() * 2.2,
      });
    }

    let phase = 'add'; // add -> stir -> scoop -> done
    let stirProgress = 0; // 0..1
    let scoops = 0;
    const needScoops = 2;
    let hasBrothInLadle = false;
    let lastPt = null;
    let stirAudioCd = 0;
    let simmerStarted = false;
    let finished = false;

    const lerpColor = (c1, c2, t) => {
      const hex = (c) => {
        const s = (c || '#D98245').replace('#', '');
        const n = s.length === 3 ? s.split('').map((x) => x + x).join('') : s.padEnd(6, '0').slice(0, 6);
        return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
      };
      const a = hex(c1), b = hex(c2);
      const k = Math.max(0, Math.min(1, t));
      return `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)}, ${Math.round(a[1] + (b[1] - a[1]) * k)}, ${Math.round(a[2] + (b[2] - a[2]) * k)})`;
    };

    const updateProgress = (ctxApi) => {
      const addedFrac = items.filter((x) => x.added).length / items.length;
      const scoopFrac = scoops / needScoops;
      const pct = Math.min(1, addedFrac * 0.35 + stirProgress * 0.4 + scoopFrac * 0.25);
      ctxApi.setProgress(pct);
    };

    return {
      onPointerDown(pt, ctxApi) {
        if (finished) return;
        if (!simmerStarted) {
          simmerStarted = true;
          window.CozyAudio.startSimmer();
        }
        if (phase === 'add') {
          for (const it of items) {
            if (!it.added && Math.hypot(pt.x - it.x, pt.y - it.y) < 62) {
              it.added = true;
              window.CozyAudio.playPlop(items.filter((x) => x.added).length);
              ctxApi.particles.burst(potCx, potCy, '#FFFFFF', 10, 3.2);
              ctxApi.particles.floatText(potCx, potCy - 110, `${it.label} 퐁당! 🍲`, '#6A381D');
              updateProgress(ctxApi);
              if (items.every((x) => x.added)) {
                phase = 'stir';
                ctxApi.particles.floatText(potCx, potCy - 145, '국자로 휘휘 저어주세요!', '#C95A38');
              }
              return;
            }
          }
          if (Math.hypot(pt.x - potCx, pt.y - potCy) < potR) {
            const next = items.find((x) => !x.added);
            if (next) {
              next.added = true;
              window.CozyAudio.playPlop(items.filter((x) => x.added).length);
              ctxApi.particles.burst(potCx, potCy, '#FFFFFF', 10, 3.2);
              ctxApi.particles.floatText(potCx, potCy - 110, `${next.label} 퐁당!`, '#6A381D');
              updateProgress(ctxApi);
              if (items.every((x) => x.added)) {
                phase = 'stir';
                ctxApi.particles.floatText(potCx, potCy - 145, '국자로 휘휘 저어주세요!', '#C95A38');
              }
            }
          }
        } else if (phase === 'stir') {
          lastPt = pt;
          if (Math.hypot(pt.x - potCx, pt.y - potCy) < potR) {
            stirProgress = Math.min(1, stirProgress + 0.12);
            items.forEach((it) => { it.inPotAngle += 0.45; });
            window.CozyAudio.playStir(1.0);
            ctxApi.particles.burst(pt.x, pt.y, '#FFF8DF', 5, 2.0);
            updateProgress(ctxApi);
            if (stirProgress >= 1) {
              phase = 'scoop';
              ctxApi.particles.sparkle(potCx, potCy, '#FFE588', 14);
              ctxApi.particles.floatText(potCx, potCy - 140, '보글보글! 국자로 떠서 그릇에 담아주세요!', '#C95A38');
            }
          }
        } else if (phase === 'scoop') {
          if (!hasBrothInLadle && Math.hypot(pt.x - potCx, pt.y - potCy) < potR) {
            hasBrothInLadle = true;
            window.CozyAudio.playWaterSplash();
            ctxApi.particles.floatText(potCx, potCy - 95, '한 국자 듬뿍! → 그릇으로', '#6A381D');
          } else if (hasBrothInLadle && Math.hypot(pt.x - bowlCx, pt.y - bowlCy) < bowlR + 36) {
            hasBrothInLadle = false;
            scoops++;
            window.CozyAudio.playPlop(scoops + 2);
            ctxApi.particles.burst(bowlCx, bowlCy - 18, brothEnd, 14, 3.6);
            ctxApi.particles.floatText(bowlCx, bowlCy - 95, scoops >= needScoops ? '따끈하게 완성! ✨' : '호로록~ 한 국자 더!', '#6A381D');
            updateProgress(ctxApi);
            if (scoops >= needScoops && !finished) {
              finished = true;
              phase = 'done';
              window.CozyAudio.stopSimmer();
              ctxApi.particles.sparkle(bowlCx, bowlCy, '#FFE588', 22);
              setTimeout(() => ctxApi.completeStage(), 550);
            }
          }
        }
      },
      onPointerMove(pt, ctxApi) {
        if (finished || phase !== 'stir' || pt.buttons === 0) return;
        if (Math.hypot(pt.x - potCx, pt.y - potCy) < potR + 18) {
          if (lastPt) {
            const dist = Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y);
            if (dist > 6) {
              stirProgress = Math.min(1, stirProgress + dist * 0.0022);
              items.forEach((it) => { it.inPotAngle += dist * 0.012; });
              if (stirAudioCd <= 0) {
                window.CozyAudio.playStir(0.9 + Math.min(0.6, dist * 0.01));
                stirAudioCd = 0.22;
              }
              updateProgress(ctxApi);
              if (stirProgress >= 1) {
                phase = 'scoop';
                ctxApi.particles.sparkle(potCx, potCy, '#FFE588', 14);
                ctxApi.particles.floatText(potCx, potCy - 140, '보글보글! 국자로 떠서 그릇에 담아주세요!', '#C95A38');
              }
            }
          }
          lastPt = pt;
        }
      },
      onPointerUp() { lastPt = null; },
      update(dt) { if (stirAudioCd > 0) stirAudioCd -= dt; },
      getLadleBrothColor() { return hasBrothInLadle ? lerpColor(brothStart, brothEnd, stirProgress) : null; },
      draw(ctx, time) {
        const Art = window.CookingArt;
        const brothCol = lerpColor(brothStart, brothEnd, Math.max(0.15, stirProgress));

        ctx.save();
        ctx.fillStyle = '#332C2E'; ctx.strokeStyle = '#52474A'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(potCx, potCy + 4, potR + 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const glow = 0.55 + Math.sin(time * 6) * 0.2;
        ctx.strokeStyle = `rgba(255, 118, 66, ${glow})`; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(potCx, potCy + 4, potR + 20, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.fillStyle = '#5C4B42'; ctx.strokeStyle = '#3E312B'; ctx.lineWidth = 3;
        Art.roundRect(ctx, potCx - potR - 42, potCy - 26, 48, 52, 16); ctx.fill(); ctx.stroke();
        Art.roundRect(ctx, potCx + potR - 6, potCy - 26, 48, 52, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#E87E62'; ctx.strokeStyle = '#B8543A'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(potCx, potCy, potR + 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF7EA';
        ctx.beginPath(); ctx.arc(potCx, potCy, potR - 4, 0, Math.PI * 2); ctx.fill();
        const bg = ctx.createRadialGradient(potCx - 35, potCy - 35, 18, potCx, potCy, potR - 10);
        bg.addColorStop(0, '#FFF5DC'); bg.addColorStop(0.35, brothCol); bg.addColorStop(1, '#8C4D27');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(potCx, potCy, potR - 10, 0, Math.PI * 2); ctx.fill();

        items.forEach((it) => {
          if (!it.added) return;
          const bob = Math.sin(time * 3.5 + it.inPotAngle) * 4;
          const ix = potCx + Math.cos(it.inPotAngle) * it.inPotDist;
          const iy = potCy + Math.sin(it.inPotAngle) * it.inPotDist + bob;
          Art.drawTopping(ctx, it.type, ix, iy, 0.72, it.inPotAngle * 0.4);
        });

        const bubbleBoost = phase === 'add' ? 0.55 : 1.0;
        bubbles.forEach((b) => {
          const p = (Math.sin(time * b.speed + b.phase) + 1) * 0.5;
          const bx = potCx + Math.cos(b.a) * b.d;
          const by = potCy + Math.sin(b.a) * b.d;
          ctx.fillStyle = `rgba(255, 252, 240, ${0.18 + p * 0.34 * bubbleBoost})`;
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.28 + p * 0.35 * bubbleBoost})`;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(bx, by, b.r * (0.45 + p * 0.7), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });

        if (phase === 'stir') {
          ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.arc(potCx, potCy, potR + 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.arc(potCx, potCy, potR + 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * stirProgress); ctx.stroke();
        }
        Art.drawSteam(ctx, potCx, potCy - 108, 175, time, phase === 'add' ? 0.25 : 0.48);
        ctx.restore();

        ctx.save();
        ctx.fillStyle = 'rgba(255, 250, 242, 0.94)'; ctx.strokeStyle = '#E5CFB6'; ctx.lineWidth = 3;
        Art.roundRect(ctx, 118, 224, 154, 378, 24); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5B3A29'; ctx.font = '800 15px "Pretendard", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('육수 재료', 195, 252);
        items.forEach((it) => {
          ctx.save();
          ctx.globalAlpha = it.added ? 0.35 : 1;
          ctx.fillStyle = it.added ? '#EFE4D6' : '#FFF7E8';
          ctx.strokeStyle = it.added ? '#D5C3AE' : '#E07A5F';
          ctx.lineWidth = it.added ? 2 : 3;
          Art.roundRect(ctx, it.x - 54, it.y - 42, 108, 84, 18); ctx.fill(); ctx.stroke();
          Art.drawTopping(ctx, it.type, it.x, it.y - 8, 0.62, 0);
          ctx.fillStyle = '#5B3A29'; ctx.font = '700 13px "Pretendard", sans-serif';
          ctx.fillText(it.added ? `${it.label} ✓` : it.label, it.x, it.y + 30);
          ctx.restore();
        });
        ctx.restore();

        ctx.save();
        const bowlPulse = (phase === 'scoop' && hasBrothInLadle) ? 1 + Math.sin(time * 7) * 0.045 : 1;
        ctx.translate(bowlCx, bowlCy);
        ctx.scale(bowlPulse, bowlPulse);
        ctx.fillStyle = 'rgba(72, 42, 20, 0.16)';
        ctx.beginPath(); ctx.ellipse(4, 18, bowlR + 6, bowlR - 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = phase === 'scoop' && hasBrothInLadle ? '#E07A5F' : '#DECBB6'; ctx.lineWidth = phase === 'scoop' && hasBrothInLadle ? 5 : 4;
        ctx.beginPath(); ctx.arc(0, 0, bowlR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const fillAmt = scoops / needScoops;
        if (fillAmt > 0) {
          ctx.fillStyle = brothCol;
          ctx.beginPath(); ctx.arc(0, 0, (bowlR - 14) * (0.68 + fillAmt * 0.3), 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.beginPath(); ctx.ellipse(-20, -24, 18, 9, -0.4, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = '#F5EDE0';
          ctx.beginPath(); ctx.arc(0, 0, bowlR - 16, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#5B3A29'; ctx.font = '800 16px "Pretendard", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`그릇 (${scoops}/${needScoops})`, 0, bowlR + 30);
        ctx.restore();

        ctx.save();
        ctx.fillStyle = 'rgba(255, 250, 240, 0.94)'; ctx.strokeStyle = '#E0C7A8'; ctx.lineWidth = 2.5;
        Art.roundRect(ctx, 355, 622, 490, 52, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5B3A29'; ctx.font = '800 17px "Pretendard", sans-serif'; ctx.textAlign = 'center';
        const msg = phase === 'add' ? '1단계: 왼쪽 재료를 톡 눌러 냄비에 넣어주세요!'
          : phase === 'stir' ? '2단계: 국자로 냄비를 둥글게 휘휘 저어 끓여요!'
            : (hasBrothInLadle ? '3단계: 오른쪽 그릇을 톡 눌러 국을 담아주세요!' : '3단계: 끓는 냄비를 톡 눌러 국자로 국을 떠주세요!');
        ctx.fillText(msg, 600, 654);
        ctx.restore();
      },
      cleanup() { window.CozyAudio.stopSimmer(); },
    };
  }

  // ==================== 12. GRILL / FRY & TONGS MINI-GAME (집게로 굽기·튀기기) ====================
  function createGrillStage(recipe) {
    const isFry = recipe.grillMode === 'fry';
    const panCx = 560, panCy = 415, panW = 360, panH = 260;
    const plateCx = 985, plateCy = 455, plateR = 88;
    const srcItems = (recipe.panItems || []).slice(0, 3);
    while (srcItems.length < 3) srcItems.push({ type: 'bacon', label: '구이 재료' });

    const slots = [
      { x: 465, y: 385 },
      { x: 655, y: 385 },
      { x: 560, y: 465 },
    ];
    const items = srcItems.map((it, i) => ({
      ...it,
      x: 195,
      y: 295 + i * 118,
      state: 'tray', // tray -> side1 -> flipped -> ready -> plated
      cook: 0,
      slot: slots[i],
      flipBounce: 0,
    }));

    let sizzleStarted = false;
    let finished = false;
    let platedCount = 0;

    const updateProgress = (ctxApi) => {
      const score = items.reduce((acc, it) => {
        if (it.state === 'tray') return acc;
        if (it.state === 'side1') return acc + 0.2 + it.cook * 0.25;
        if (it.state === 'flipped') return acc + 0.5 + it.cook * 0.28;
        if (it.state === 'ready') return acc + 0.82;
        return acc + 1;
      }, 0);
      ctxApi.setProgress(Math.min(1, score / items.length));
    };

    return {
      onPointerDown(pt, ctxApi) {
        if (finished) return;
        if (!sizzleStarted) {
          sizzleStarted = true;
          window.CozyAudio.startSizzle(0.18);
        }
        for (const it of items) {
          if (it.state === 'tray' && Math.hypot(pt.x - it.x, pt.y - it.y) < 62) {
            it.state = 'side1'; it.cook = 0; it.flipBounce = 1;
            window.CozyAudio.playPanDrop();
            ctxApi.particles.burst(it.slot.x, it.slot.y, isFry ? '#FFE599' : '#FFF4DC', 10, 3.0);
            ctxApi.particles.floatText(it.slot.x, it.slot.y - 68, isFry ? '바삭 튀기기! 🍤' : '치이익~ 🔥', '#8C3B22');
            updateProgress(ctxApi);
            return;
          }
        }
        for (const it of items) {
          if ((it.state === 'side1' || it.state === 'ready') && Math.hypot(pt.x - it.slot.x, pt.y - it.slot.y) < 74) {
            if (it.state === 'side1' && it.cook >= 0.95) {
              it.state = 'flipped'; it.cook = 0; it.flipBounce = 1;
              window.CozyAudio.playFlip();
              ctxApi.particles.sparkle(it.slot.x, it.slot.y, '#FFE588', 10);
              ctxApi.particles.floatText(it.slot.x, it.slot.y - 68, '집게로 톡 뒤집기!', '#6A381D');
              updateProgress(ctxApi);
              return;
            }
            if (it.state === 'ready') {
              it.state = 'plated'; platedCount++; it.flipBounce = 1;
              window.CozyAudio.playPlop(platedCount + 1);
              ctxApi.particles.sparkle(plateCx, plateCy, '#FFE588', 12);
              ctxApi.particles.floatText(plateCx, plateCy - 95, platedCount >= items.length ? '황금빛 완성! ✨' : `${it.label} 담기!`, '#6A381D');
              updateProgress(ctxApi);
              if (platedCount >= items.length && !finished) {
                finished = true;
                window.CozyAudio.stopSizzle();
                setTimeout(() => ctxApi.completeStage(), 500);
              }
              return;
            }
          }
        }
      },
      onPointerMove() {},
      onPointerUp() {},
      update(dt, ctxApi) {
        items.forEach((it) => {
          if (it.flipBounce > 0) it.flipBounce = Math.max(0, it.flipBounce - dt * 4);
          if (it.state === 'side1' || it.state === 'flipped') {
            if (it.cook < 1) {
              it.cook = Math.min(1, it.cook + dt * 0.45);
              if (it.state === 'flipped' && it.cook >= 1) {
                it.state = 'ready';
                ctxApi.particles.sparkle(it.slot.x, it.slot.y, '#FFD166', 8);
              }
              updateProgress(ctxApi);
            }
          }
        });
      },
      draw(ctx, time) {
        const Art = window.CookingArt;
        ctx.save();
        ctx.fillStyle = 'rgba(42, 26, 16, 0.22)';
        Art.roundRect(ctx, panCx - panW / 2 + 8, panCy - panH / 2 + 16, panW, panH, 42); ctx.fill();
        if (isFry) {
          ctx.fillStyle = '#5C646B'; ctx.strokeStyle = '#3C4248'; ctx.lineWidth = 6;
          Art.roundRect(ctx, panCx - panW / 2, panCy - panH / 2, panW, panH, 42); ctx.fill(); ctx.stroke();
          const og = ctx.createRadialGradient(panCx - 40, panCy - 40, 20, panCx, panCy, 200);
          og.addColorStop(0, '#FFE07D'); og.addColorStop(0.7, '#E39A32'); og.addColorStop(1, '#B86E1A');
          ctx.fillStyle = og;
          Art.roundRect(ctx, panCx - panW / 2 + 18, panCy - panH / 2 + 18, panW - 36, panH - 36, 30); ctx.fill();
          for (let i = 0; i < 14; i++) {
            const bx = panCx - 135 + ((i * 53) % 270);
            const by = panCy - 85 + ((i * 37) % 170);
            const r = 4 + Math.sin(time * 7 + i) * 3;
            ctx.fillStyle = 'rgba(255,250,220,0.55)';
            ctx.beginPath(); ctx.arc(bx, by, Math.max(2, r), 0, Math.PI * 2); ctx.fill();
          }
        } else {
          ctx.fillStyle = '#2B2829';
          Art.roundRect(ctx, panCx - 24, panCy - panH / 2 - 44, 48, 52, 12); ctx.fill();
          ctx.fillStyle = '#322E30'; ctx.strokeStyle = '#4C4547'; ctx.lineWidth = 6;
          Art.roundRect(ctx, panCx - panW / 2, panCy - panH / 2, panW, panH, 38); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 130, 72, 0.25)'; ctx.lineWidth = 4;
          for (let x = panCx - panW / 2 + 34; x <= panCx + panW / 2 - 34; x += 28) {
            ctx.beginPath(); ctx.moveTo(x, panCy - panH / 2 + 24); ctx.lineTo(x, panCy + panH / 2 - 24); ctx.stroke();
          }
        }
        ctx.restore();

        items.forEach((it) => {
          if (it.state === 'tray' || it.state === 'plated') return;
          const sx = it.slot.x, sy = it.slot.y;
          const scale = 1.0 + Math.sin(it.flipBounce * Math.PI) * 0.28;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.scale(scale, scale);
          if (it.state === 'flipped' || it.state === 'ready') {
            ctx.fillStyle = it.state === 'ready' ? 'rgba(255, 209, 102, 0.42)' : 'rgba(224, 122, 62, 0.24)';
            ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
          }
          Art.drawTopping(ctx, it.type, 0, 0, 1.08, it.state === 'flipped' ? 0.18 : -0.12);
          if (it.state === 'side1' || it.state === 'flipped') {
            const col = it.cook >= 0.95 ? '#FFD166' : '#FF8A5B';
            ctx.strokeStyle = col; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(0, 0, 48, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * it.cook); ctx.stroke();
          }
          ctx.fillStyle = '#FFFDF8'; ctx.font = '800 14px "Pretendard", sans-serif'; ctx.textAlign = 'center';
          const lbl = (it.state === 'side1' && it.cook >= 0.95) ? '집게로 뒤집기!'
            : it.state === 'ready' ? '집게로 담기!'
              : (isFry ? '튀기는 중...' : '굽는 중...');
          ctx.fillText(lbl, 0, -56);
          ctx.restore();
        });
        Art.drawSteam(ctx, panCx, panCy - 102, 180, time, 0.36);

        ctx.save();
        ctx.fillStyle = 'rgba(255, 250, 242, 0.94)'; ctx.strokeStyle = '#E5CFB6'; ctx.lineWidth = 3;
        Art.roundRect(ctx, 118, 224, 154, 378, 24); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5B3A29'; ctx.font = '800 15px "Pretendard", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(isFry ? '튀김 재료' : '그릴 재료', 195, 252);
        items.forEach((it) => {
          const onTray = it.state === 'tray';
          ctx.save();
          ctx.globalAlpha = onTray ? 1 : 0.35;
          ctx.fillStyle = onTray ? '#FFF7E8' : '#EFE4D6';
          ctx.strokeStyle = onTray ? '#E07A5F' : '#D5C3AE';
          ctx.lineWidth = onTray ? 3 : 2;
          Art.roundRect(ctx, it.x - 54, it.y - 42, 108, 84, 18); ctx.fill(); ctx.stroke();
          Art.drawTopping(ctx, it.type, it.x, it.y - 8, 0.62, 0);
          ctx.fillStyle = '#5B3A29'; ctx.font = '700 13px "Pretendard", sans-serif';
          ctx.fillText(onTray ? it.label : `${it.label} ✓`, it.x, it.y + 30);
          ctx.restore();
        });
        ctx.restore();

        ctx.save();
        ctx.fillStyle = 'rgba(72, 42, 20, 0.16)';
        ctx.beginPath(); ctx.ellipse(plateCx + 4, plateCy + 16, plateR + 6, plateR - 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#DECBB6'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(plateCx, plateCy, plateR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        items.forEach((it, idx) => {
          if (it.state !== 'plated') return;
          const a = idx * 2.1 - 0.5;
          Art.drawTopping(ctx, it.type, plateCx + Math.cos(a) * 28, plateCy + Math.sin(a) * 24, 0.78, a * 0.25);
        });
        ctx.fillStyle = '#5B3A29'; ctx.font = '800 16px "Pretendard", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`완성 접시 (${platedCount}/${items.length})`, plateCx, plateCy + plateR + 30);
        ctx.restore();

        ctx.save();
        ctx.fillStyle = 'rgba(255, 250, 240, 0.94)'; ctx.strokeStyle = '#E0C7A8'; ctx.lineWidth = 2.5;
        Art.roundRect(ctx, 355, 622, 490, 52, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5B3A29'; ctx.font = '800 17px "Pretendard", sans-serif'; ctx.textAlign = 'center';
        const hasTray = items.some((x) => x.state === 'tray');
        const hasFlip = items.some((x) => x.state === 'side1' && x.cook >= 0.95);
        const hasReady = items.some((x) => x.state === 'ready');
        const msg = hasTray ? '1단계: 왼쪽 재료를 집게로 톡 집어 팬에 올려요!'
          : hasFlip ? '2단계: 노릇해졌어요! 집게로 톡 눌러 뒤집어요!'
            : hasReady ? '3단계: 다 익은 재료를 집게로 오른쪽 접시에 담아요!'
              : (isFry ? '바삭하게 튀겨지는 중... 조금만 기다려요!' : '지글지글 맛있게 구워지는 중...');
        ctx.fillText(msg, 600, 654);
        ctx.restore();
      },
      cleanup() { window.CozyAudio.stopSizzle(); },
    };
  }

  // ==================== STAGE CONTROLLER ====================
  class CookingStageEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.callbacks = callbacks;
      this.particles = new window.CookingArt.ParticleSystem();
      this.stage = null; this.stageType = ''; this.running = false; this.rafId = null; this.lastTime = 0; this.elapsed = 0;
      this.pointer = { x: 930, y: 420, down: false };
      this.bgImg = new Image();
      if (window.COOKINGDOM_ASSETS?.kitchenBg) this.bgImg.src = window.COOKINGDOM_ASSETS.kitchenBg;
      this._bindEvents();
    }
    _toLogical(e) {
      const rect = this.canvas.getBoundingClientRect();
      return { x: ((e.clientX - rect.left) / rect.width) * LW, y: ((e.clientY - rect.top) / rect.height) * LH, buttons: e.buttons };
    }
    _bindEvents() {
      const c = this.canvas;
      c.addEventListener('pointerdown', (e) => { e.preventDefault(); window.CozyAudio.init(); const pt = this._toLogical(e); this.pointer = { x: pt.x, y: pt.y, down: true }; c.setPointerCapture?.(e.pointerId); if (this.stage) this.stage.onPointerDown(pt, this._ctxApi()); });
      c.addEventListener('pointermove', (e) => { e.preventDefault(); const pt = this._toLogical(e); this.pointer.x = pt.x; this.pointer.y = pt.y; if (this.stage) this.stage.onPointerMove(pt, this._ctxApi()); });
      c.addEventListener('pointerup', (e) => { e.preventDefault(); const pt = this._toLogical(e); this.pointer.x = pt.x; this.pointer.y = pt.y; this.pointer.down = false; if (this.stage) this.stage.onPointerUp(pt, this._ctxApi()); });
      c.addEventListener('pointercancel', (e) => { this.pointer.down = false; if (this.stage) this.stage.onPointerUp(this._toLogical(e), this._ctxApi()); });
    }
    _ctxApi() {
      const st = this.callbacks.getState();
      return {
        particles: this.particles,
        theme: window.CookingData.getTheme(st),
        decor: st.activeDecor,
        tools: { knife: window.CookingData.getTool(st, 'knife'), whisk: window.CookingData.getTool(st, 'whisk'), plate: window.CookingData.getTool(st, 'plate') },
        setProgress: (pct) => this.callbacks.onProgress(pct),
        setFinishReady: (ready) => this.callbacks.onFinishReady(ready),
        completeStage: () => this.callbacks.onStepComplete(),
      };
    }
    _drawActiveTool(ctx, time) {
      const Art = window.CookingArt;
      const t = this.stageType;
      const p = this.pointer;
      const tx = p.down ? p.x : 1035;
      const ty = p.down ? p.y : 340 + Math.sin(time * 2.2) * 8;
      const TOOL_LABELS = {
        wash: '🧽 수세미',
        chop: '🔪 셰프 칼',
        dough: '🥖 나무 밀대',
        mix: '🥣 거품기',
        induction: '🥄 우드 주걱',
        simmer: '🍲 국자',
        grill: '🥢 셰프 집게',
        season: '🧂 양념통',
        flip: '🍳 뒤집개',
        bake: '🧤 오븐 장갑',
        craft: '❄️ 추출기',
        plate: '🥢 셰프 집게',
      };
      const label = TOOL_LABELS[t];
      if (label) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 250, 240, 0.92)';
        ctx.strokeStyle = '#DFC29E';
        ctx.lineWidth = 2.5;
        Art.roundRect(ctx, 976, 178, 178, 42, 16);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5B3A24';
        ctx.font = '800 15px "Pretendard", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`도구: ${label}`, 1065, 205);
        ctx.restore();
      }
      // Draw real interactive cooking tool following touch/pointer
      if (t === 'wash' && Art.drawSponge) Art.drawSponge(ctx, tx, ty, p.down ? Math.sin(time * 12) * 0.2 : 0.12);
      else if (t === 'induction' && Art.drawSpatula) Art.drawSpatula(ctx, tx, ty, p.down ? -0.45 + Math.sin(time * 10) * 0.22 : -0.25, 'wood');
      else if (t === 'simmer' && Art.drawLadle) Art.drawLadle(ctx, tx, ty, p.down ? -0.28 + Math.sin(time * 9) * 0.12 : -0.42, this.stage && this.stage.getLadleBrothColor ? this.stage.getLadleBrothColor() : null);
      else if (t === 'grill' && Art.drawTongs) Art.drawTongs(ctx, tx, ty, p.down ? -0.42 : -0.28, p.down);
      else if (t === 'flip' && Art.drawSpatula) Art.drawSpatula(ctx, tx, ty, p.down ? -0.12 : -0.32, 'steel');
      else if (t === 'season' && Art.drawShaker) Art.drawShaker(ctx, tx, ty, p.down ? 2.4 + Math.sin(time * 18) * 0.25 : 0.18, '#F5C43D');
      else if (t === 'bake' && Art.drawOvenMitt) Art.drawOvenMitt(ctx, p.down ? p.x : 1045, p.down ? p.y : 390, -0.18);
      else if (t === 'plate' && Art.drawTongs) Art.drawTongs(ctx, tx, ty, p.down ? -0.42 : -0.28, p.down);
    }
    loadStep(recipe, stepIdx) {
      if (this.stage) this.stage.cleanup?.();
      window.CozyAudio.stopAllLoops();
      this.particles = new window.CookingArt.ParticleSystem();
      const type = recipe.steps[stepIdx].id;
      this.stageType = type;
      this.pointer.down = false;
      if (type === 'wash') this.stage = createWashStage(recipe);
      else if (type === 'chop') this.stage = createChopStage(recipe);
      else if (type === 'dough') this.stage = createDoughStage(recipe);
      else if (type === 'mix') this.stage = createMixStage(recipe);
      else if (type === 'induction') this.stage = createInductionStage(recipe);
      else if (type === 'simmer') this.stage = createSimmerStage(recipe);
      else if (type === 'grill') this.stage = createGrillStage(recipe);
      else if (type === 'season') this.stage = createSeasonStage(recipe);
      else if (type === 'flip') this.stage = createFlipStage(recipe);
      else if (type === 'bake') this.stage = createOvenStage(recipe);
      else if (type === 'craft') this.stage = createCraftStage(recipe);
      else this.stage = createPlateStage(recipe);

      this.callbacks.onProgress(0);
      this.callbacks.onFinishReady(false);
      this.start();
    }
    captureDishSnapshot() {
      const tmp = document.createElement('canvas'); tmp.width = 480; tmp.height = 360;
      tmp.getContext('2d').drawImage(this.canvas, 290, 165, 620, 465, 0, 0, 480, 360);
      return tmp.toDataURL('image/webp', 0.82);
    }
    start() {
      if (this.running) return;
      this.running = true; this.lastTime = performance.now();
      const loop = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now; this.elapsed += dt;
        const api = this._ctxApi();
        if (this.stage) this.stage.update(dt, api);
        this.particles.update();
        const ctx = this.ctx;
        ctx.clearRect(0, 0, LW, LH);
        window.CookingArt.drawKitchenSurface(ctx, LW, LH, api.theme, api.decor, this.elapsed, this.bgImg);
        if (this.stage) this.stage.draw(ctx, this.elapsed, api);
        this._drawActiveTool(ctx, this.elapsed);
        this.particles.draw(ctx);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }
    stop() { this.running = false; if (this.rafId) cancelAnimationFrame(this.rafId); if (this.stage) this.stage.cleanup?.(); window.CozyAudio.stopAllLoops(); }
  }

  window.CookingStageEngine = CookingStageEngine;
})();
