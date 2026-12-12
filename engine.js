(function (global) {
  'use strict';

  function seededRandom(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function getSceneTimeline(proj) {
    let cursor = 0;
    return (proj.scenes || []).map((sc, idx) => {
      const dur = Math.max(0.5, Number(sc.duration) || 3);
      const item = { scene: sc, index: idx, start: cursor, end: cursor + dur, duration: dur };
      cursor += dur;
      return item;
    });
  }

  function computeTotalDuration(proj) {
    if (!proj || !Array.isArray(proj.scenes) || proj.scenes.length === 0) return 0;
    return proj.scenes.reduce((acc, sc) => acc + Math.max(0.5, Number(sc.duration) || 3), 0);
  }

  function drawRoundedRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function wrapWords(c, words, maxWidth) {
    const lines = [];
    let currentLine = [];
    let currentStr = '';
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const testStr = currentStr ? currentStr + ' ' + w : w;
      if (c.measureText(testStr).width > maxWidth && currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = [{ word: w, index: i }];
        currentStr = w;
      } else {
        currentLine.push({ word: w, index: i });
        currentStr = testStr;
      }
    }
    if (currentLine.length > 0) lines.push(currentLine);
    return lines;
  }

  function drawCitySkyline(c, w, h, baseY, color) {
    c.save();
    c.fillStyle = color;
    const buildings = [
      [0.00, 0.09, 0.08], [0.08, 0.13, 0.07], [0.14, 0.07, 0.09],
      [0.23, 0.11, 0.08], [0.30, 0.15, 0.09], [0.40, 0.09, 0.10],
      [0.51, 0.12, 0.08], [0.60, 0.16, 0.09], [0.70, 0.08, 0.07],
      [0.78, 0.14, 0.08], [0.87, 0.19, 0.05], [0.93, 0.10, 0.08]
    ];
    buildings.forEach(([bx, bh, bw], idx) => {
      const x = bx * w;
      const bhPx = bh * h;
      const bwPx = bw * w;
      if (idx % 3 === 1) {
        // Dome silhouette
        c.beginPath();
        c.arc(x + bwPx / 2, baseY - bhPx * 0.55, bwPx * 0.55, Math.PI, 0);
        c.lineTo(x + bwPx, baseY);
        c.lineTo(x, baseY);
        c.closePath();
        c.fill();
      } else {
        c.fillRect(x, baseY - bhPx, bwPx, bhPx);
      }
    });
    // Ground terrace
    c.fillStyle = 'rgba(7, 8, 16, 0.92)';
    c.fillRect(0, baseY, w, h - baseY);
    c.restore();
  }

  function drawGlowingMoon(c, w, h, mx, my, mr, globalT) {
    const glow = c.createRadialGradient(mx, my, mr * 0.35, mx, my, mr * 3.2);
    glow.addColorStop(0, 'rgba(254, 243, 199, 0.58)');
    glow.addColorStop(0.42, 'rgba(251, 191, 36, 0.14)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    c.fillStyle = glow;
    c.beginPath();
    c.arc(mx, my, mr * 3.2, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = '#fef3c7';
    c.beginPath();
    c.arc(mx, my, mr, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = 'rgba(217, 119, 6, 0.14)';
    c.beginPath();
    c.arc(mx - mr * 0.28, my - mr * 0.15, mr * 0.22, 0, Math.PI * 2);
    c.arc(mx + mr * 0.25, my + mr * 0.22, mr * 0.16, 0, Math.PI * 2);
    c.fill();
  }

  // =========================================================================
  // 2D STORY CHARACTER SCENES (PURE PROCEDURAL CANVAS ANIMATION)
  // =========================================================================
  function drawStoryOpenDoorWait(c, w, h, p, globalT) {
    const baseY = h * 0.67;
    drawCitySkyline(c, w, h, baseY, 'rgba(28, 22, 46, 0.78)');
    drawGlowingMoon(c, w, h, w * 0.5, h * 0.17, w * 0.088, globalT);

    // Wall Frame
    const wallW = w * 0.64;
    const wallH = h * 0.39;
    const wallX = (w - wallW) / 2;
    const wallY = baseY - wallH;
    c.fillStyle = '#120d1d';
    c.fillRect(wallX, wallY, wallW, wallH);
    c.strokeStyle = 'rgba(255,255,255,0.06)';
    c.lineWidth = 2;
    c.strokeRect(wallX, wallY, wallW, wallH);

    // Arched Doorway
    const doorW = wallW * 0.44;
    const doorH = wallH * 0.80;
    const doorX = w * 0.5 - doorW * 0.58;
    const doorY = baseY - doorH;

    // Warm interior doorway glow
    const doorGlow = c.createLinearGradient(doorX, doorY, doorX, baseY);
    doorGlow.addColorStop(0, '#3b152d');
    doorGlow.addColorStop(1, '#7c2d12');
    c.save();
    c.beginPath();
    c.moveTo(doorX, baseY);
    c.lineTo(doorX, doorY + doorW / 2);
    c.arc(doorX + doorW / 2, doorY + doorW / 2, doorW / 2, Math.PI, 0);
    c.lineTo(doorX + doorW, baseY);
    c.closePath();
    c.fillStyle = doorGlow;
    c.fill();
    c.strokeStyle = '#fbbf24';
    c.lineWidth = Math.max(3, w * 0.0055);
    c.stroke();
    c.clip();

    // Billowing crimson curtain inside doorway
    const sway = Math.sin(globalT * 2.4) * (doorW * 0.12);
    c.fillStyle = '#9f1239';
    c.beginPath();
    c.moveTo(doorX, doorY);
    c.lineTo(doorX + doorW * 0.68, doorY);
    c.quadraticCurveTo(doorX + doorW * 0.55 + sway, doorY + doorH * 0.5, doorX + doorW * 0.48 + sway * 1.4, baseY);
    c.lineTo(doorX, baseY);
    c.closePath();
    c.fill();

    // Curtain fold highlights
    c.strokeStyle = 'rgba(251, 113, 133, 0.35)';
    c.lineWidth = 2;
    for (let k = 1; k <= 3; k++) {
      c.beginPath();
      c.moveTo(doorX + doorW * (k * 0.16), doorY + 12);
      c.quadraticCurveTo(doorX + doorW * (k * 0.14) + sway * 0.7, doorY + doorH * 0.5, doorX + doorW * (k * 0.12) + sway, baseY);
      c.stroke();
    }
    c.restore();

    // Glowing Clay Diya on doorstep
    const diyaX = doorX + doorW * 0.72;
    const diyaY = baseY - h * 0.008;
    const flick = 0.85 + Math.sin(globalT * 14) * 0.15;
    const dGlow = c.createRadialGradient(diyaX, diyaY - 12, 4, diyaX, diyaY - 12, w * 0.15 * flick);
    dGlow.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
    dGlow.addColorStop(0.45, 'rgba(245, 158, 11, 0.25)');
    dGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    c.fillStyle = dGlow;
    c.beginPath();
    c.arc(diyaX, diyaY - 12, w * 0.15 * flick, 0, Math.PI * 2);
    c.fill();

    // Flame
    c.fillStyle = '#fef08a';
    c.beginPath();
    c.ellipse(diyaX, diyaY - 14, w * 0.009 * flick, h * 0.015 * flick, 0, 0, Math.PI * 2);
    c.fill();
    // Clay bowl
    c.fillStyle = '#b45309';
    c.beginPath();
    c.arc(diyaX, diyaY - 4, w * 0.025, 0, Math.PI);
    c.fill();

    // Waiting 2D Woman Character Silhouette (right side of doorway)
    const cx = doorX + doorW + w * 0.055;
    const cy = baseY;
    const charH = wallH * 0.68;
    const breeze = Math.sin(globalT * 2.0) * (w * 0.015);

    // Flowing crimson shawl / dupatta
    c.fillStyle = '#be123c';
    c.beginPath();
    c.moveTo(cx - w * 0.04, cy - charH * 0.62);
    c.quadraticCurveTo(cx - w * 0.11 + breeze, cy - charH * 0.30, cx - w * 0.15 + breeze * 1.4, cy - charH * 0.05);
    c.lineTo(cx - w * 0.06 + breeze, cy - charH * 0.03);
    c.quadraticCurveTo(cx - w * 0.04, cy - charH * 0.30, cx + w * 0.01, cy - charH * 0.52);
    c.closePath();
    c.fill();

    // Dress body
    c.fillStyle = '#9f1239';
    c.beginPath();
    c.moveTo(cx - w * 0.042, cy - charH * 0.64);
    c.lineTo(cx + w * 0.042, cy - charH * 0.64);
    c.lineTo(cx + w * 0.068, cy);
    c.lineTo(cx - w * 0.052, cy);
    c.closePath();
    c.fill();

    // Head & long dark hair
    c.fillStyle = '#d6a488';
    c.beginPath();
    c.arc(cx, cy - charH * 0.74, w * 0.034, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = '#09090b';
    c.beginPath();
    c.arc(cx, cy - charH * 0.74, w * 0.035, Math.PI * 0.9, Math.PI * 2.1);
    c.lineTo(cx + w * 0.036, cy - charH * 0.42);
    c.lineTo(cx - w * 0.034, cy - charH * 0.42);
    c.closePath();
    c.fill();
  }

  function drawStoryTwoApart(c, w, h, p, globalT) {
    const baseY = h * 0.66;
    drawCitySkyline(c, w, h, baseY, 'rgba(32, 20, 48, 0.85)');
    drawGlowingMoon(c, w, h, w * 0.5, h * 0.18, w * 0.092, globalT);

    // Emotional drift apart over scene progress
    const drift = p * w * 0.06;
    const charH = h * 0.26;
    const breeze = Math.sin(globalT * 2.2) * (w * 0.015);

    // Left Character (Man silhouette looking away left)
    const mx = w * 0.32 - drift;
    const my = baseY;
    c.fillStyle = '#334155';
    c.beginPath();
    c.moveTo(mx - w * 0.045, my - charH * 0.68);
    c.lineTo(mx + w * 0.045, my - charH * 0.68);
    c.lineTo(mx + w * 0.058, my);
    c.lineTo(mx - w * 0.058, my);
    c.closePath();
    c.fill();

    // Shoulder cloak accent
    c.fillStyle = '#1e293b';
    c.beginPath();
    c.moveTo(mx - w * 0.046, my - charH * 0.68);
    c.lineTo(mx + w * 0.01, my - charH * 0.68);
    c.lineTo(mx - w * 0.01, my);
    c.lineTo(mx - w * 0.058, my);
    c.closePath();
    c.fill();

    // Head
    c.fillStyle = '#c89b7b';
    c.beginPath();
    c.arc(mx, my - charH * 0.80, w * 0.034, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.arc(mx, my - charH * 0.82, w * 0.036, Math.PI, Math.PI * 2);
    c.fill();

    // Right Character (Woman silhouette facing away right)
    const wx = w * 0.68 + drift;
    const wy = baseY;

    // Flowing shawl in wind
    c.fillStyle = '#e11d48';
    c.beginPath();
    c.moveTo(wx - w * 0.03, wy - charH * 0.64);
    c.quadraticCurveTo(wx - w * 0.12 + breeze, wy - charH * 0.34, wx - w * 0.16 + breeze * 1.4, wy - charH * 0.12);
    c.lineTo(wx - w * 0.08 + breeze, wy - charH * 0.08);
    c.closePath();
    c.fill();

    c.fillStyle = '#9f1239';
    c.beginPath();
    c.moveTo(wx - w * 0.04, wy - charH * 0.66);
    c.lineTo(wx + w * 0.04, wy - charH * 0.66);
    c.lineTo(wx + w * 0.064, wy);
    c.lineTo(wx - w * 0.05, wy);
    c.closePath();
    c.fill();

    c.fillStyle = '#09090b';
    c.beginPath();
    c.arc(wx, wy - charH * 0.78, w * 0.035, 0, Math.PI * 2);
    c.fill();
    c.fillRect(wx - w * 0.034, wy - charH * 0.78, w * 0.068, charH * 0.30);

    // Subtle terrace railing line
    c.strokeStyle = 'rgba(255,255,255,0.14)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, baseY);
    c.lineTo(w, baseY);
    c.stroke();
  }

  function drawStorySoulsMerge(c, w, h, p, globalT) {
    const baseY = h * 0.67;
    drawCitySkyline(c, w, h, baseY, 'rgba(15, 23, 42, 0.88)');
    drawGlowingMoon(c, w, h, w * 0.5, h * 0.21, w * 0.092, globalT);

    // Two ethereal floating soul silhouettes ascending & drifting together
    const ease = p * p * (3 - 2 * p);
    const leftX = w * (0.31 + ease * 0.16);
    const rightX = w * (0.69 - ease * 0.16);
    const liftY = h * (0.48 - ease * 0.18) + Math.sin(globalT * 2.5) * (h * 0.012);
    const fadeOut = p > 0.72 ? Math.max(0.25, 1 - (p - 0.72) / 0.28) : 1;

    function drawSoul(x, y, color, glowCol) {
      c.save();
      c.globalAlpha = 0.88 * fadeOut;
      c.shadowColor = glowCol;
      c.shadowBlur = 26;
      c.fillStyle = color;

      // Head orb
      c.beginPath();
      c.arc(x, y - h * 0.075, w * 0.036, 0, Math.PI * 2);
      c.fill();

      // Tapered ethereal body
      c.beginPath();
      c.moveTo(x - w * 0.048, y - h * 0.025);
      c.quadraticCurveTo(x, y - h * 0.04, x + w * 0.048, y - h * 0.025);
      c.lineTo(x, y + h * 0.14);
      c.closePath();
      c.fill();
      c.restore();
    }

    drawSoul(leftX, liftY, '#93c5fd', '#38bdf8');
    drawSoul(rightX, liftY, '#fdba74', '#fbbf24');

    // Merge glow burst when they meet
    if (p > 0.55) {
      const bp = (p - 0.55) / 0.45;
      const bGlow = c.createRadialGradient(w * 0.5, liftY, 6, w * 0.5, liftY, w * 0.34 * bp);
      bGlow.addColorStop(0, `rgba(254, 243, 199, ${(0.75 * (1 - bp * 0.5)).toFixed(2)})`);
      bGlow.addColorStop(1, 'rgba(254, 243, 199, 0)');
      c.fillStyle = bGlow;
      c.beginPath();
      c.arc(w * 0.5, liftY, w * 0.34 * bp, 0, Math.PI * 2);
      c.fill();
    }
  }

  function drawStoryLoneTraveler(c, w, h, p, globalT) {
    const baseY = h * 0.68;
    drawCitySkyline(c, w, h, baseY, 'rgba(18, 22, 42, 0.84)');
    drawGlowingMoon(c, w, h, w * 0.72, h * 0.18, w * 0.082, globalT);

    // Traveler walking slowly across the path
    const tx = w * (0.28 + p * 0.36);
    const bob = Math.abs(Math.sin(globalT * 5.2)) * (h * 0.008);
    const ty = baseY - bob;
    const charH = h * 0.24;

    // Cloak silhouette
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.moveTo(tx - w * 0.04, ty - charH * 0.68);
    c.lineTo(tx + w * 0.036, ty - charH * 0.68);
    c.lineTo(tx + w * 0.055, ty);
    c.lineTo(tx - w * 0.075, ty);
    c.closePath();
    c.fill();

    // Head
    c.beginPath();
    c.arc(tx, ty - charH * 0.78, w * 0.032, 0, Math.PI * 2);
    c.fill();

    // Swinging Warm Lantern
    const lx = tx + w * 0.085 + Math.sin(globalT * 4) * (w * 0.01);
    const ly = ty - charH * 0.34;
    const lGlow = c.createRadialGradient(lx, ly, 4, lx, ly, w * 0.22);
    lGlow.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
    lGlow.addColorStop(0.45, 'rgba(245, 158, 11, 0.22)');
    lGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    c.fillStyle = lGlow;
    c.beginPath();
    c.arc(lx, ly, w * 0.22, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = '#fbbf24';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(tx + w * 0.03, ty - charH * 0.52);
    c.lineTo(lx, ly - 10);
    c.stroke();

    c.fillStyle = '#fef08a';
    c.fillRect(lx - w * 0.012, ly - 10, w * 0.024, h * 0.024);
  }

  function drawStoryRainWindow(c, w, h, p, globalT) {
    // Dark cozy room wall with glowing window frame
    const winW = w * 0.64;
    const winH = h * 0.42;
    const winX = (w - winW) / 2;
    const winY = h * 0.14;

    drawGlowingMoon(c, w, h, winX + winW * 0.66, winY + winH * 0.32, w * 0.075, globalT);

    // Window pane frame
    c.strokeStyle = '#1e293b';
    c.lineWidth = Math.max(12, w * 0.024);
    c.strokeRect(winX, winY, winW, winH);
    c.lineWidth = Math.max(6, w * 0.01);
    c.beginPath();
    c.moveTo(winX + winW / 2, winY);
    c.lineTo(winX + winW / 2, winY + winH);
    c.moveTo(winX, winY + winH * 0.55);
    c.lineTo(winX + winW, winY + winH * 0.55);
    c.stroke();

    // Sill & seated 2D character silhouette
    const sillY = winY + winH;
    c.fillStyle = '#090d16';
    c.fillRect(0, sillY, w, h - sillY);

    const sx = winX + winW * 0.28;
    const sy = sillY + h * 0.01;
    c.fillStyle = '#020617';
    // Seated body
    c.beginPath();
    c.arc(sx, sy - h * 0.11, w * 0.042, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(sx - w * 0.045, sy - h * 0.075);
    c.quadraticCurveTo(sx + w * 0.03, sy - h * 0.07, sx + w * 0.055, sy);
    c.lineTo(sx - w * 0.06, sy);
    c.closePath();
    c.fill();

    // Warm desk lamp glow on right sill
    const lx = winX + winW * 0.82;
    const ly = sillY - h * 0.03;
    const lampGlow = c.createRadialGradient(lx, ly, 4, lx, ly, w * 0.18);
    lampGlow.addColorStop(0, 'rgba(251, 191, 36, 0.72)');
    lampGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    c.fillStyle = lampGlow;
    c.beginPath();
    c.arc(lx, ly, w * 0.18, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fef08a';
    c.beginPath();
    c.arc(lx, ly, w * 0.018, 0, Math.PI * 2);
    c.fill();
  }

  function drawCoverImage(c, img, w, h, motion, p, localT) {
    const imgRatio = img.width / img.height;
    const canvasRatio = w / h;
    let drawW, drawH;
    if (imgRatio > canvasRatio) {
      drawH = h;
      drawW = h * imgRatio;
    } else {
      drawW = w;
      drawH = w / imgRatio;
    }

    let scale = 1.08;
    let tx = 0;
    let ty = 0;

    if (motion === 'zoom_in') scale = 1.02 + p * 0.16;
    else if (motion === 'zoom_out') scale = 1.18 - p * 0.15;
    else if (motion === 'pan_left') {
      scale = 1.16;
      tx = (0.5 - p) * w * 0.12;
    } else if (motion === 'pan_right') {
      scale = 1.16;
      tx = (p - 0.5) * w * 0.12;
    } else if (motion === 'shake') {
      scale = 1.12;
      tx = Math.sin(localT * 26) * w * 0.012;
      ty = Math.cos(localT * 31) * h * 0.008;
    } else if (motion === 'float') {
      scale = 1.08 + Math.sin(p * Math.PI) * 0.04;
      ty = Math.sin(p * Math.PI * 2) * h * 0.015;
    }

    c.save();
    c.translate(w / 2 + tx, h / 2 + ty);
    c.scale(scale, scale);
    c.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    c.restore();

    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(0,0,0,0.36)');
    grad.addColorStop(0.45, 'rgba(0,0,0,0.16)');
    grad.addColorStop(1, 'rgba(0,0,0,0.72)');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
  }

  function drawProceduralBackground(c, w, h, theme, motif, motion, p, globalT, accent) {
    c.save();

    let scale = 1.0;
    let tx = 0;
    let ty = 0;
    if (motion === 'zoom_in') scale = 1 + p * 0.08;
    else if (motion === 'zoom_out') scale = 1.08 - p * 0.07;
    else if (motion === 'pan_left') tx = (0.5 - p) * w * 0.05;
    else if (motion === 'pan_right') tx = (p - 0.5) * w * 0.05;
    else if (motion === 'shake') {
      tx = Math.sin(globalT * 26) * w * 0.01;
      ty = Math.cos(globalT * 31) * h * 0.008;
    }

    c.translate(w / 2 + tx, h / 2 + ty);
    c.scale(scale, scale);
    c.translate(-w / 2, -h / 2);

    const grad = c.createLinearGradient(0, 0, 0, h);
    if (theme === 'moon_night') {
      grad.addColorStop(0, '#090617');
      grad.addColorStop(0.55, '#1d1230');
      grad.addColorStop(1, '#120d1d');
    } else if (theme === 'sunset_glow') {
      grad.addColorStop(0, '#1e1136');
      grad.addColorStop(0.45, '#5b1a3d');
      grad.addColorStop(0.8, '#9a3412');
      grad.addColorStop(1, '#160d18');
    } else if (theme === 'neon_grid') {
      grad.addColorStop(0, '#040712');
      grad.addColorStop(0.55, '#0d1033');
      grad.addColorStop(1, '#1c0b36');
    } else if (theme === 'aurora_dark') {
      grad.addColorStop(0, '#041224');
      grad.addColorStop(0.5, '#0e2954');
      grad.addColorStop(1, '#070b18');
    } else {
      grad.addColorStop(0, '#090d16');
      grad.addColorStop(1, '#171f33');
    }
    c.fillStyle = grad;
    c.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);

    // Stars for night themes
    if (theme === 'moon_night' || theme === 'aurora_dark' || theme === 'sunset_glow') {
      for (let i = 0; i < 60; i++) {
        const sx = seededRandom(i * 3.1) * w;
        const sy = seededRandom(i * 7.3) * h * 0.62;
        const r = 0.8 + seededRandom(i * 11.7) * 2.0;
        const tw = 0.32 + 0.68 * Math.abs(Math.sin(globalT * (1.2 + seededRandom(i) * 2) + i));
        c.fillStyle = `rgba(255, 255, 255, ${tw.toFixed(2)})`;
        c.beginPath();
        c.arc(sx, sy, r, 0, Math.PI * 2);
        c.fill();
      }
    }

    if (theme === 'neon_grid') {
      const horizonY = h * 0.62;
      c.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      c.lineWidth = Math.max(1.5, w * 0.0025);
      const offset = (globalT * 0.6) % 1;
      for (let i = 0; i < 12; i++) {
        const t = (i + offset) / 12;
        const y = horizonY + Math.pow(t, 2.2) * (h - horizonY + 80);
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }
      for (let i = -8; i <= 8; i++) {
        c.beginPath();
        c.moveTo(w / 2 + i * w * 0.04, horizonY);
        c.lineTo(w / 2 + i * w * 0.32, h + 60);
        c.stroke();
      }
    } else if (theme === 'aurora_dark') {
      for (let band = 0; band < 3; band++) {
        c.beginPath();
        const baseY = h * (0.26 + band * 0.12);
        c.moveTo(0, baseY);
        for (let x = 0; x <= w; x += w / 16) {
          const y = baseY + Math.sin(x * 0.008 + globalT * (0.8 + band * 0.3) + band * 2) * (h * 0.05);
          c.lineTo(x, y);
        }
        c.lineTo(w, h);
        c.lineTo(0, h);
        c.closePath();
        c.fillStyle = band === 0 ? 'rgba(34, 211, 238, 0.10)' : band === 1 ? 'rgba(129, 140, 248, 0.09)' : 'rgba(52, 211, 153, 0.07)';
        c.fill();
      }
    }

    // Story Character Motifs & Standard Motifs
    if (motif === 'open_door_wait') {
      drawStoryOpenDoorWait(c, w, h, p, globalT);
    } else if (motif === 'two_apart') {
      drawStoryTwoApart(c, w, h, p, globalT);
    } else if (motif === 'souls_merge') {
      drawStorySoulsMerge(c, w, h, p, globalT);
    } else if (motif === 'lone_traveler') {
      drawStoryLoneTraveler(c, w, h, p, globalT);
    } else if (motif === 'rain_window') {
      drawStoryRainWindow(c, w, h, p, globalT);
    } else if (motif === 'moon') {
      drawGlowingMoon(c, w, h, w * 0.5, h * 0.24 + Math.sin(globalT * 0.7) * (h * 0.008), w * 0.13, globalT);
    } else if (motif === 'rings') {
      const cx = w / 2;
      const cy = h * 0.34;
      for (let i = 0; i < 4; i++) {
        const rad = w * (0.12 + ((i * 0.25 + globalT * 0.18) % 1) * 0.38);
        const alpha = Math.max(0, 0.38 - (rad / (w * 0.52)) * 0.38);
        c.strokeStyle = accent;
        c.globalAlpha = alpha;
        c.lineWidth = Math.max(2, w * 0.004);
        c.beginPath();
        c.arc(cx, cy, rad, 0, Math.PI * 2);
        c.stroke();
      }
      c.globalAlpha = 1;
    } else if (motif === 'waveform') {
      const bars = 26;
      const barW = w * 0.016;
      const gap = w * 0.014;
      const totalW = bars * (barW + gap);
      const startX = (w - totalW) / 2;
      const baseY = h * 0.30;
      c.fillStyle = accent;
      for (let i = 0; i < bars; i++) {
        const amp = 0.2 + 0.8 * Math.abs(Math.sin(globalT * 5.2 + i * 0.55) * Math.cos(globalT * 2.1 + i * 0.25));
        const bh = h * 0.02 + amp * h * 0.11;
        c.globalAlpha = 0.65;
        c.fillRect(startX + i * (barW + gap), baseY - bh / 2, barW, bh);
      }
      c.globalAlpha = 1;
    } else if (motif === 'code_rain') {
      c.font = `700 ${Math.round(w * 0.032)}px monospace`;
      c.fillStyle = 'rgba(56, 189, 248, 0.22)';
      const chars = ['0', '1', '{', '}', '<', '>', '/', ';', 'JS'];
      for (let col = 0; col < 16; col++) {
        const x = (col + 0.5) * (w / 16);
        const speed = 120 + seededRandom(col * 9.1) * 180;
        const yBase = ((globalT * speed + seededRandom(col * 3.7) * h) % (h + 180)) - 90;
        for (let k = 0; k < 5; k++) {
          const ch = chars[(col + k + Math.floor(globalT * 4)) % chars.length];
          c.fillText(ch, x, yBase - k * (w * 0.045));
        }
      }
    } else if (motif === 'heart_pulse') {
      const cx = w / 2;
      const cy = h * 0.28;
      const beat = 1 + Math.pow(Math.abs(Math.sin(globalT * 3.2)), 6) * 0.16;
      const s = w * 0.0045 * beat;
      c.save();
      c.translate(cx, cy);
      c.scale(s, s);
      c.fillStyle = 'rgba(251, 113, 133, 0.78)';
      c.shadowColor = 'rgba(251, 113, 133, 0.85)';
      c.shadowBlur = 24;
      c.beginPath();
      c.moveTo(0, 12);
      c.bezierCurveTo(-24, -14, -46, 8, 0, 44);
      c.bezierCurveTo(46, 8, 24, -14, 0, 12);
      c.fill();
      c.restore();
    }

    c.restore();
  }

  function drawOverlays(c, w, h, overlays, globalT, totalProgress, accent) {
    if (!overlays) return;
    const pType = overlays.particles || 'none';

    if (pType === 'petals') {
      const count = 30;
      for (let i = 0; i < count; i++) {
        const r1 = seededRandom(i * 17.13);
        const r2 = seededRandom(i * 31.41);
        const r3 = seededRandom(i * 53.77);
        const x = ((r1 * w) + Math.sin(globalT * (0.9 + r3) + i) * (w * 0.08) + w) % w;
        const y = ((r2 * h) + globalT * (75 + r3 * 65)) % (h + 40) - 20;
        const rot = globalT * (1.2 + r3 * 1.6) + i;
        const rx = w * (0.010 + r3 * 0.008);
        const ry = rx * 0.55;
        c.save();
        c.translate(x, y);
        c.rotate(rot);
        c.fillStyle = i % 2 === 0 ? 'rgba(244, 63, 94, 0.75)' : 'rgba(251, 113, 133, 0.65)';
        c.beginPath();
        c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    } else if (pType === 'rain') {
      c.save();
      c.strokeStyle = 'rgba(186, 230, 253, 0.32)';
      c.lineWidth = Math.max(1.2, w * 0.002);
      for (let i = 0; i < 68; i++) {
        const r1 = seededRandom(i * 11.3);
        const r2 = seededRandom(i * 23.7);
        const r3 = seededRandom(i * 41.9);
        const speed = 520 + r3 * 360;
        const x = ((r1 * w) - globalT * 90 % w + w) % w;
        const y = ((r2 * h) + globalT * speed) % (h + 80) - 40;
        const len = h * (0.025 + r3 * 0.02);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - len * 0.18, y + len);
        c.stroke();
      }
      c.restore();
    } else if (pType !== 'none') {
      const count = pType === 'stars' ? 36 : 42;
      for (let i = 0; i < count; i++) {
        const r1 = seededRandom(i * 13.37);
        const r2 = seededRandom(i * 29.71);
        const r3 = seededRandom(i * 47.19);
        const speed = pType === 'sparks' ? 115 : pType === 'snow' ? 68 : 34;
        const x = ((r1 * w) + Math.sin(globalT * (0.6 + r3) + i) * 26 + w) % w;
        const y = pType === 'snow'
          ? ((r2 * h) + globalT * speed * (0.5 + r3)) % h
          : ((r2 * h) - globalT * speed * (0.5 + r3) % h + h) % h;
        const radius = (pType === 'sparks' ? 1.6 : 1.8) + r3 * (w * 0.0045);
        const alpha = 0.25 + 0.55 * Math.abs(Math.sin(globalT * 1.6 + i));

        if (pType === 'sparks') c.fillStyle = `rgba(251, 191, 36, ${alpha.toFixed(2)})`;
        else if (pType === 'snow') c.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(2)})`;
        else c.fillStyle = `rgba(255, 248, 220, ${(alpha * 0.72).toFixed(2)})`;

        c.beginPath();
        c.arc(x, y, radius, 0, Math.PI * 2);
        c.fill();
      }
    }

    if (overlays.vignette) {
      const vig = c.createRadialGradient(w / 2, h / 2, w * 0.26, w / 2, h / 2, h * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.62)');
      c.fillStyle = vig;
      c.fillRect(0, 0, w, h);
    }

    if (overlays.grain) {
      c.fillStyle = 'rgba(255,255,255,0.025)';
      for (let y = 0; y < h; y += 6) {
        c.fillRect(0, y, w, 1);
      }
    }

    if (overlays.progressBar) {
      const barH = Math.max(5, Math.round(h * 0.005));
      c.fillStyle = 'rgba(255,255,255,0.18)';
      c.fillRect(0, 0, w, barH);
      c.fillStyle = accent;
      c.fillRect(0, 0, w * Math.min(1, Math.max(0, totalProgress)), barH);
    }
  }

  function drawTypography(c, w, h, scene, p, meta) {
    const accent = meta.accentColor || '#fbbf24';
    const textColor = meta.textColor || '#ffffff';
    const glowOn = Boolean(meta.overlays && meta.overlays.glowCaptions);
    const fontFamily = "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif";

    if (scene.hookBadge && scene.hookBadge.trim()) {
      const badgeText = scene.hookBadge.trim();
      const bFontSize = Math.round(w * 0.036);
      c.save();
      c.font = `700 ${bFontSize}px ${fontFamily}`;
      const tw = c.measureText(badgeText).width;
      const by = h * 0.075;

      // Elegant side lines + title (like poetic Shayari reels)
      const lineLen = w * 0.08;
      c.strokeStyle = accent;
      c.globalAlpha = 0.65;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(w / 2 - tw / 2 - lineLen - 14, by);
      c.lineTo(w / 2 - tw / 2 - 14, by);
      c.moveTo(w / 2 + tw / 2 + 14, by);
      c.lineTo(w / 2 + tw / 2 + lineLen + 14, by);
      c.stroke();

      c.globalAlpha = 1;
      c.fillStyle = accent;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(badgeText, w / 2, by);
      c.restore();
    }

    const rawText = (scene.text || '').trim();
    if (rawText) {
      const style = scene.captionStyle || 'karaoke';
      const pos = scene.captionPosition || 'bottom';
      const baseY = pos === 'top' ? h * 0.28 : pos === 'bottom' ? h * 0.79 : h * 0.54;

      const allWords = rawText.split(/\s+/);
      const fontSize = Math.round(w * (style === 'bold_pop' ? 0.076 : style === 'shayari_card' ? 0.048 : 0.058));
      const lineHeight = fontSize * 1.42;
      const maxWidth = w * 0.78;

      c.save();
      c.font = `700 ${fontSize}px ${fontFamily}`;
      c.textBaseline = 'middle';
      if (glowOn && style !== 'shayari_card') {
        c.shadowColor = accent;
        c.shadowBlur = 20;
      }

      if (style === 'shayari_card') {
        const alpha = Math.min(1, p / 0.22);
        const lines = wrapWords(c, allWords, maxWidth);
        const totalH = lines.length * lineHeight;
        const padX = w * 0.06;
        const padY = h * 0.022;
        let maxLineW = 0;
        lines.forEach((line) => {
          maxLineW = Math.max(maxLineW, c.measureText(line.map(x => x.word).join(' ')).width);
        });
        const boxW = Math.min(w * 0.88, maxLineW + padX * 2);
        const boxH = totalH + padY * 2;
        const boxX = (w - boxW) / 2;
        const boxY = baseY - boxH / 2;

        c.globalAlpha = alpha;
        c.fillStyle = 'rgba(7, 9, 16, 0.78)';
        drawRoundedRect(c, boxX, boxY, boxW, boxH, 18);
        c.fill();
        c.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        c.lineWidth = 2;
        c.stroke();

        c.textAlign = 'center';
        c.fillStyle = textColor;
        lines.forEach((line, li) => {
          const lineStr = line.map(x => x.word).join(' ');
          const ly = boxY + padY + li * lineHeight + lineHeight / 2;
          c.fillText(lineStr, w / 2, ly);
        });
      } else if (style === 'bold_pop') {
        const chunkSize = 3;
        const chunks = [];
        for (let i = 0; i < allWords.length; i += chunkSize) {
          chunks.push(allWords.slice(i, i + chunkSize).join(' '));
        }
        const chunkIdx = Math.min(chunks.length - 1, Math.floor(p * chunks.length));
        const localChunkP = (p * chunks.length) - chunkIdx;
        const popScale = localChunkP < 0.18 ? 0.82 + (localChunkP / 0.18) * 0.24 : 1.0 + Math.max(0, (0.3 - localChunkP) * 0.2);

        const lines = wrapWords(c, chunks[chunkIdx].split(/\s+/), maxWidth);
        const totalH = lines.length * lineHeight;

        c.translate(w / 2, baseY);
        c.scale(popScale, popScale);
        c.textAlign = 'center';
        c.lineWidth = Math.max(6, fontSize * 0.16);
        c.strokeStyle = 'rgba(0,0,0,0.88)';
        c.lineJoin = 'round';

        lines.forEach((line, li) => {
          const lineStr = line.map(x => x.word).join(' ');
          const ly = -totalH / 2 + li * lineHeight + lineHeight / 2;
          c.strokeText(lineStr, 0, ly);
          c.fillStyle = li === lines.length - 1 ? accent : textColor;
          c.fillText(lineStr, 0, ly);
        });
      } else if (style === 'typewriter') {
        const visibleCount = Math.max(1, Math.ceil(p * rawText.length * 1.15));
        const subText = rawText.slice(0, visibleCount);
        const lines = wrapWords(c, subText.split(/\s+/), maxWidth);
        const totalH = lines.length * lineHeight;
        c.textAlign = 'center';
        c.lineWidth = Math.max(4, fontSize * 0.12);
        c.strokeStyle = 'rgba(0,0,0,0.85)';
        c.lineJoin = 'round';

        lines.forEach((line, li) => {
          const lineStr = line.map(x => x.word).join(' ') + (li === lines.length - 1 && visibleCount < rawText.length ? '|' : '');
          const ly = baseY - totalH / 2 + li * lineHeight + lineHeight / 2;
          c.strokeText(lineStr, w / 2, ly);
          c.fillStyle = textColor;
          c.fillText(lineStr, w / 2, ly);
        });
      } else if (style === 'fade_up') {
        const alpha = Math.min(1, p / 0.25);
        const slideY = (1 - alpha) * (h * 0.03);
        const lines = wrapWords(c, allWords, maxWidth);
        const totalH = lines.length * lineHeight;
        c.globalAlpha = alpha;
        c.textAlign = 'center';
        c.lineWidth = Math.max(3, fontSize * 0.08);
        c.strokeStyle = 'rgba(0,0,0,0.65)';
        c.lineJoin = 'round';

        lines.forEach((line, li) => {
          const lineStr = line.map(x => x.word).join(' ');
          const ly = baseY + slideY - totalH / 2 + li * lineHeight + lineHeight / 2;
          c.strokeText(lineStr, w / 2, ly);
          c.fillStyle = textColor;
          c.fillText(lineStr, w / 2, ly);
        });
      } else {
        const activeWordIdx = Math.min(allWords.length - 1, Math.floor(p * allWords.length));
        const lines = wrapWords(c, allWords, maxWidth);
        const totalH = lines.length * lineHeight;
        const spaceW = c.measureText(' ').width;
        c.textAlign = 'left';
        c.lineWidth = Math.max(5, fontSize * 0.14);
        c.strokeStyle = 'rgba(0,0,0,0.85)';
        c.lineJoin = 'round';

        lines.forEach((line, li) => {
          const widths = line.map(item => c.measureText(item.word).width);
          const lineTotalW = widths.reduce((a, b) => a + b, 0) + spaceW * (line.length - 1);
          let curX = (w - lineTotalW) / 2;
          const ly = baseY - totalH / 2 + li * lineHeight + lineHeight / 2;

          line.forEach((item, wi) => {
            const ww = widths[wi];
            const isActive = item.index === activeWordIdx;

            if (isActive) {
              const padX = fontSize * 0.22;
              const padY = fontSize * 0.14;
              c.save();
              c.shadowBlur = 0;
              c.fillStyle = accent;
              drawRoundedRect(c, curX - padX, ly - fontSize * 0.56 - padY * 0.3, ww + padX * 2, fontSize * 1.15 + padY * 0.6, fontSize * 0.22);
              c.fill();
              c.fillStyle = '#07090f';
              c.fillText(item.word, curX, ly);
              c.restore();
            } else {
              c.strokeText(item.word, curX, ly);
              c.fillStyle = item.index < activeWordIdx ? textColor : 'rgba(255,255,255,0.78)';
              c.fillText(item.word, curX, ly);
            }
            curX += ww + spaceW;
          });
        });
      }

      c.restore();
    }

    if (meta.watermark && meta.watermark.trim()) {
      c.save();
      c.font = `700 ${Math.round(w * 0.031)}px ${fontFamily}`;
      c.fillStyle = 'rgba(255,255,255,0.42)';
      c.textAlign = 'center';
      c.textBaseline = 'bottom';
      c.fillText(meta.watermark.trim(), w / 2, h - h * 0.03);
      c.restore();
    }
  }

  function renderFrame(ctx, canvas, project, sceneImages, timeSec) {
    const w = canvas.width;
    const h = canvas.height;
    const timeline = getSceneTimeline(project);
    const totalDur = computeTotalDuration(project) || 1;
    const clampedT = Math.min(Math.max(0, timeSec), totalDur);

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);

    if (timeline.length === 0) return { activeIndex: 0, totalScenes: 0, clampedT: 0 };

    let active = timeline[timeline.length - 1];
    for (let i = 0; i < timeline.length; i++) {
      if (clampedT < timeline[i].end || i === timeline.length - 1) {
        active = timeline[i];
        break;
      }
    }

    const sc = active.scene;
    const localT = Math.max(0, clampedT - active.start);
    const p = Math.min(1, localT / active.duration);
    const meta = project.meta || {};
    const accent = meta.accentColor || '#fbbf24';

    const transDur = 0.4;
    const tp = Math.min(1, localT / transDur);
    const trans = sc.transition || 'fade';

    ctx.save();
    if (trans === 'slide_up' && tp < 1 && active.index > 0) {
      const ease = 1 - Math.pow(1 - tp, 3);
      ctx.translate(0, (1 - ease) * h * 0.16);
    } else if (trans === 'zoom_cut' && tp < 1 && active.index > 0) {
      const ease = 1 - Math.pow(1 - tp, 3);
      const s = 1.18 - ease * 0.18;
      ctx.translate(w / 2, h / 2);
      ctx.scale(s, s);
      ctx.translate(-w / 2, -h / 2);
    }

    const uploaded = sceneImages.get(sc.id);
    if (uploaded && uploaded.img && uploaded.img.complete) {
      drawCoverImage(ctx, uploaded.img, w, h, sc.motion || 'zoom_in', p, localT);
    } else {
      drawProceduralBackground(
        ctx, w, h,
        sc.bgTheme || 'moon_night',
        sc.motif || 'none',
        sc.motion || 'float',
        p, clampedT, accent
      );
    }

    drawOverlays(ctx, w, h, meta.overlays, clampedT, clampedT / totalDur, accent);
    drawTypography(ctx, w, h, sc, p, meta);
    ctx.restore();

    if (trans === 'fade' && tp < 1 && active.index > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${(1 - tp).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    } else if (trans === 'flash' && tp < 1 && active.index > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${((1 - tp) * 0.85).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    return { activeIndex: active.index, totalScenes: timeline.length, clampedT };
  }

  global.AnRuEngine = {
    getSceneTimeline,
    computeTotalDuration,
    renderFrame
  };
})(window);
