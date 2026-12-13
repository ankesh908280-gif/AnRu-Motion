(function (global) {
  'use strict';

  function rand(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function easeOut(t) {
    const x = Math.min(1, Math.max(0, t));
    return 1 - Math.pow(1 - x, 3);
  }

  function easeInOut(t) {
    const x = Math.min(1, Math.max(0, t));
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  }

  function roundRect(c, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.lineTo(x + w - rr, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rr);
    c.lineTo(x + w, y + h - rr);
    c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    c.lineTo(x + rr, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rr);
    c.lineTo(x, y + rr);
    c.quadraticCurveTo(x, y, x + rr, y);
    c.closePath();
  }

  function drawSky(c, w, h, c1, c2, c3) {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, c1 || '#0b081a');
    g.addColorStop(0.55, c2 || '#23163b');
    g.addColorStop(1, c3 || '#120d1f');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }

  function drawStars(c, w, h, t, count) {
    const n = count || 55;
    for (let i = 0; i < n; i++) {
      const sx = rand(i * 3.1) * w;
      const sy = rand(i * 7.3) * h * 0.65;
      const r = 0.8 + rand(i * 11.7) * 1.9;
      const a = 0.3 + 0.7 * Math.abs(Math.sin(t * (1.1 + rand(i) * 2) + i));
      c.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
      c.beginPath();
      c.arc(sx, sy, r, 0, Math.PI * 2);
      c.fill();
    }
  }

  function drawGodRays(c, w, h, t, color) {
    c.save();
    for (let i = 0; i < 4; i++) {
      const xTop = w * (0.12 + i * 0.26) + Math.sin(t * 0.5 + i) * w * 0.03;
      const rayW = w * (0.12 + (i % 2) * 0.06);
      const g = c.createLinearGradient(xTop, 0, xTop + w * 0.14, h * 0.85);
      g.addColorStop(0, color || 'rgba(255, 240, 210, 0.11)');
      g.addColorStop(1, 'rgba(255, 240, 210, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(xTop, 0);
      c.lineTo(xTop + rayW, 0);
      c.lineTo(xTop + rayW + w * 0.18, h * 0.85);
      c.lineTo(xTop + w * 0.08, h * 0.85);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  function drawMoon(c, x, y, r, t) {
    const pulse = 1 + Math.sin(t * 1.3) * 0.04;
    const g = c.createRadialGradient(x, y, r * 0.3, x, y, r * 3.2 * pulse);
    g.addColorStop(0, 'rgba(254, 249, 195, 0.55)');
    g.addColorStop(0.4, 'rgba(251, 191, 36, 0.14)');
    g.addColorStop(1, 'rgba(251, 191, 36, 0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r * 3.2 * pulse, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = '#fef9c3';
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = 'rgba(202, 138, 4, 0.12)';
    c.beginPath();
    c.arc(x - r * 0.25, y - r * 0.16, r * 0.2, 0, Math.PI * 2);
    c.arc(x + r * 0.28, y + r * 0.22, r * 0.15, 0, Math.PI * 2);
    c.fill();
  }

  function drawCloudCluster(c, x, y, scale, color) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.fillStyle = color || '#1e1633';
    c.beginPath();
    c.arc(-55, 10, 38, 0, Math.PI * 2);
    c.arc(-15, -10, 48, 0, Math.PI * 2);
    c.arc(35, -4, 42, 0, Math.PI * 2);
    c.arc(72, 12, 32, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawSkyline(c, w, h, baseY, color, litWindows) {
    c.save();
    c.fillStyle = color || '#161128';
    const bld = [
      [0.00, 0.13, 0.10], [0.11, 0.17, 0.10], [0.22, 0.11, 0.09],
      [0.32, 0.16, 0.11], [0.44, 0.12, 0.09], [0.54, 0.19, 0.11],
      [0.66, 0.13, 0.10], [0.77, 0.18, 0.11], [0.89, 0.14, 0.11]
    ];
    bld.forEach(([bx, bh, bw], idx) => {
      const x = bx * w, bhPx = bh * h, bwPx = bw * w;
      c.fillRect(x, baseY - bhPx, bwPx, bhPx);
      if (litWindows) {
        c.fillStyle = 'rgba(253, 224, 71, 0.28)';
        for (let r = 0; r < 4; r++) {
          for (let col = 0; col < 2; col++) {
            if (rand(idx * 13 + r * 7 + col) > 0.35) {
              c.fillRect(x + bwPx * (0.2 + col * 0.44), baseY - bhPx * (0.82 - r * 0.2), bwPx * 0.18, h * 0.01);
            }
          }
        }
        c.fillStyle = color || '#161128';
      }
    });
    // Terrace rail + floor
    c.fillStyle = '#0c0918';
    c.fillRect(0, baseY, w, h - baseY);
    c.strokeStyle = 'rgba(255,255,255,0.16)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, baseY - h * 0.035);
    c.lineTo(w, baseY - h * 0.035);
    c.moveTo(0, baseY);
    c.lineTo(w, baseY);
    for (let x = 0; x <= w; x += w * 0.065) {
      c.moveTo(x, baseY - h * 0.035);
      c.lineTo(x, baseY);
    }
    c.stroke();
    c.restore();
  }

  // =========================================================================
  // 1. TOON MEHFIL STYLE RIGGED 2D CHARACTER
  // =========================================================================
  function drawToonChar(c, o) {
    const x = o.x || 0, y = o.y || 0, sc = o.scale || 1, facing = o.facing || 1;
    const t = o.t || 0, walk = o.walkPhase || 0;
    const shirt = o.shirt || '#1d4ed8', pants = o.pants || '#e2e8f0', scarf = o.scarf || '#facc15';
    const skin = o.skin || '#e7b998', hair = o.hair || '#18181b', gender = o.gender || 'boy';
    const expr = o.expr || 'neutral', armPose = o.armPose || 'idle';

    c.save();
    c.translate(x, y);
    c.scale(facing * sc, sc);

    const legSwing = Math.sin(walk) * 20;
    const breeze = Math.sin(t * 2.5) * 8;

    // Flowing scarf / cape / long hair behind
    if (scarf && scarf !== 'none') {
      c.fillStyle = scarf;
      c.strokeStyle = '#09090b';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(-14, -146);
      c.quadraticCurveTo(-48 + breeze, -108, -56 + breeze * 1.4, -52);
      c.lineTo(-22 + breeze, -52);
      c.quadraticCurveTo(-18, -100, -6, -138);
      c.closePath();
      c.fill();
      c.stroke();
    }

    if (gender === 'girl') {
      // Flowing long black hair behind
      c.fillStyle = hair;
      c.beginPath();
      c.moveTo(-14, -182);
      c.bezierCurveTo(-48, -162, -62 + breeze * 1.3, -110, -48 + breeze * 1.6, -68);
      c.bezierCurveTo(-24, -76, -12, -110, -2, -158);
      c.closePath();
      c.fill();
    }

    // Legs
    c.strokeStyle = '#09090b';
    c.lineWidth = 2.5;
    c.fillStyle = pants;
    // Back leg
    c.save();
    c.translate(-6, -72);
    c.rotate((-legSwing * Math.PI) / 180);
    roundRect(c, -8, 0, 16, 70, 5);
    c.fill(); c.stroke();
    c.restore();
    // Front leg
    c.save();
    c.translate(6, -72);
    c.rotate((legSwing * Math.PI) / 180);
    roundRect(c, -8, 0, 16, 70, 5);
    c.fill(); c.stroke();
    c.restore();

    // Torso / Kurta
    c.fillStyle = shirt;
    roundRect(c, -22, -152, 44, 86, 12);
    c.fill(); c.stroke();

    // Neck & Head
    c.fillStyle = skin;
    c.fillRect(-6, -165, 12, 16);
    c.beginPath();
    c.arc(2, -182, 24, 0, Math.PI * 2);
    c.fill(); c.stroke();

    // Hair Cap
    c.fillStyle = hair;
    c.beginPath();
    c.arc(2, -184, 25, Math.PI * 0.95, Math.PI * 2.02);
    c.quadraticCurveTo(-24, -172, -16, -166);
    c.closePath();
    c.fill();

    // Glasses (optional)
    if (o.glasses) {
      c.strokeStyle = '#18181b';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(12, -184, 8, 0, Math.PI * 2);
      c.stroke();
    }

    // Eyes (with periodic blink)
    const isBlink = o.blink !== false && (t % 3.6 > 3.45);
    if (expr === 'heart_eyes') {
      c.fillStyle = '#f43f5e';
      c.beginPath();
      c.arc(13, -184, 5, 0, Math.PI * 2);
      c.fill();
    } else if (isBlink) {
      c.strokeStyle = '#18181b';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(8, -184); c.lineTo(17, -184);
      c.stroke();
    } else {
      c.fillStyle = '#18181b';
      c.beginPath();
      c.arc(13, -184, 3.3, 0, Math.PI * 2);
      c.fill();
    }

    // Mouth / Expression
    c.strokeStyle = '#18181b';
    c.lineWidth = 2.5;
    if (expr === 'shocked') {
      c.fillStyle = '#7f1d1d';
      c.beginPath();
      c.ellipse(15, -169, 6, 8, 0, 0, Math.PI * 2);
      c.fill(); c.stroke();
    } else if (expr === 'happy') {
      c.beginPath();
      c.arc(13, -172, 6, 0.1, Math.PI * 0.85);
      c.stroke();
    } else if (expr === 'sad') {
      c.beginPath();
      c.arc(14, -165, 6, Math.PI * 1.15, Math.PI * 1.9);
      c.stroke();
    } else {
      c.beginPath();
      c.moveTo(10, -170); c.lineTo(18, -170);
      c.stroke();
    }

    // Front Arm Pose
    c.fillStyle = shirt;
    c.strokeStyle = '#09090b';
    c.lineWidth = 2.5;
    c.save();
    c.translate(6, -138);
    if (armPose === 'reach') {
      c.rotate(-0.45);
      roundRect(c, 0, -7, 56, 15, 7);
      c.fill(); c.stroke();
      c.fillStyle = skin;
      c.beginPath(); c.arc(60, 0, 8, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (armPose === 'hold') {
      roundRect(c, 0, -4, 48, 15, 7);
      c.fill(); c.stroke();
      c.fillStyle = skin;
      c.beginPath(); c.arc(52, 4, 8, 0, Math.PI * 2); c.fill(); c.stroke();
    } else {
      c.rotate(0.25);
      roundRect(c, -6, 0, 15, 52, 7);
      c.fill(); c.stroke();
      c.fillStyle = skin;
      c.beginPath(); c.arc(2, 56, 8, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    c.restore();

    c.restore();
  }

  // =========================================================================
  // 2. THOUGHTHACK STYLE DARK PSYCHOLOGY CHARACTER
  // =========================================================================
  function drawPsychChar(c, o) {
    const x = o.x || 0, y = o.y || 0, sc = o.scale || 1;
    const hero = o.hero !== false;
    const expr = o.expr || 'neutral', pose = o.pose || 'idle';
    const fill = hero ? '#f8fafc' : '#64748b';
    const faceCol = '#090d16';

    c.save();
    c.translate(x, y);
    c.scale(sc, sc);

    if (hero) {
      c.shadowColor = 'rgba(255, 255, 255, 0.45)';
      c.shadowBlur = 24;
    }

    c.fillStyle = fill;
    // Legs
    roundRect(c, -22, -62, 16, 62, 8); c.fill();
    roundRect(c, 6, -62, 16, 62, 8); c.fill();

    // Torso
    roundRect(c, -34, -148, 68, 96, 28); c.fill();

    // Arms based on pose
    if (pose === 'crossed_arms') {
      c.strokeStyle = '#090d16';
      c.lineWidth = 3;
      roundRect(c, -42, -132, 84, 22, 10); c.fill(); c.stroke();
    } else if (pose === 'guilt_head') {
      // Left arm raised to forehead
      roundRect(c, -52, -192, 16, 66, 8); c.fill();
      roundRect(c, 34, -138, 16, 64, 8); c.fill();
    } else if (pose === 'open_palms') {
      c.save(); c.translate(-34, -132); c.rotate(0.7); roundRect(c, -14, 0, 16, 62, 8); c.fill(); c.restore();
      c.save(); c.translate(34, -132); c.rotate(-0.7); roundRect(c, -2, 0, 16, 62, 8); c.fill(); c.restore();
    } else if (pose === 'point_right') {
      roundRect(c, -50, -138, 16, 62, 8); c.fill();
      roundRect(c, 28, -132, 64, 16, 8); c.fill();
    } else {
      roundRect(c, -50, -138, 16, 62, 8); c.fill();
      roundRect(c, 34, -138, 16, 62, 8); c.fill();
    }

    // Head
    c.beginPath();
    c.arc(0, -186, 36, 0, Math.PI * 2);
    c.fill();

    // Face
    c.shadowBlur = 0;
    c.fillStyle = faceCol;
    c.strokeStyle = faceCol;
    c.lineWidth = 4;
    c.beginPath();
    c.arc(-12, -190, 4.5, 0, Math.PI * 2);
    c.arc(12, -190, 4.5, 0, Math.PI * 2);
    c.fill();

    if (expr === 'angry') {
      c.beginPath();
      c.moveTo(-22, -203); c.lineTo(-4, -196);
      c.moveTo(22, -203); c.lineTo(4, -196);
      c.stroke();
      c.beginPath(); c.arc(0, -168, 10, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    } else if (expr === 'sad' || expr === 'guilt') {
      c.beginPath(); c.arc(0, -166, 10, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    } else if (expr === 'happy') {
      c.beginPath(); c.arc(0, -178, 10, 0.15, Math.PI * 0.85); c.stroke();
    } else {
      c.beginPath(); c.moveTo(-10, -174); c.lineTo(10, -174); c.stroke();
    }

    c.restore();
  }

  // =========================================================================
  // 3. MOTION GRAPHICS UI WIDGETS & PROPS
  // =========================================================================
  function drawPhoneUI(c, o) {
    const x = o.x, y = o.y, w = o.w, h = o.h, p = o.p || 0;
    const title = o.title || 'INSTAGRAM DIRECT';
    const rows = o.rows || ['USER_01', 'USER_02', 'USER_03', 'USER_04'];
    const highlightIdx = o.highlightIdx !== undefined ? o.highlightIdx : 0;
    const accent = o.accent || '#f59e0b';

    c.save();
    c.fillStyle = '#0c101b';
    c.strokeStyle = 'rgba(255,255,255,0.45)';
    c.lineWidth = 3;
    roundRect(c, x, y, w, h, 24);
    c.fill(); c.stroke();

    c.fillStyle = '#f8fafc';
    c.font = `800 ${Math.round(w * 0.068)}px 'Noto Sans Devanagari', sans-serif`;
    c.textAlign = 'center';
    c.fillText(title, x + w / 2, y + h * 0.11);

    const rowH = h * 0.14;
    const gap = h * 0.035;
    rows.forEach((label, idx) => {
      const ry = y + h * 0.18 + idx * (rowH + gap);
      const isHi = idx === highlightIdx && p > 0.35;
      c.fillStyle = isHi ? 'rgba(245, 158, 11, 0.18)' : 'rgba(255, 255, 255, 0.05)';
      c.strokeStyle = isHi ? accent : 'rgba(255,255,255,0.1)';
      c.lineWidth = isHi ? 2.5 : 1.5;
      roundRect(c, x + w * 0.08, ry, w * 0.84, rowH, 12);
      c.fill(); c.stroke();

      // Avatar circle
      c.fillStyle = isHi ? accent : '#475569';
      c.beginPath();
      c.arc(x + w * 0.18, ry + rowH / 2, rowH * 0.28, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = isHi ? accent : '#e2e8f0';
      c.textAlign = 'left';
      c.font = `700 ${Math.round(w * 0.06)}px 'Noto Sans Devanagari', sans-serif`;
      c.fillText(label, x + w * 0.28, ry + rowH * 0.56);
    });
    c.restore();
  }

  function drawCounter(c, x, y, target, p, suffix, color, fontSize) {
    const val = Math.round(easeOut(Math.min(1, p * 1.4)) * target);
    c.save();
    c.font = `900 ${fontSize || 88}px 'Inter', sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = color || '#f59e0b';
    c.shadowColor = color || '#f59e0b';
    c.shadowBlur = 24;
    c.fillText(val + (suffix || '%'), x, y);
    c.restore();
  }

  function drawBubble(c, x, y, text, p, accent, isThought) {
    const sc = easeOut(Math.min(1, p * 3));
    c.save();
    c.translate(x, y);
    c.scale(sc, sc);
    c.font = `700 24px 'Noto Sans Devanagari', sans-serif`;
    const tw = c.measureText(text).width;
    const bw = tw + 44, bh = 56;
    c.fillStyle = 'rgba(12, 16, 27, 0.92)';
    c.strokeStyle = accent || '#f59e0b';
    c.lineWidth = 2.5;
    roundRect(c, -bw / 2, -bh / 2, bw, bh, isThought ? 28 : 16);
    c.fill(); c.stroke();

    if (isThought) {
      c.beginPath(); c.arc(-10, bh / 2 + 12, 6, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.arc(-20, bh / 2 + 24, 4, 0, Math.PI * 2); c.fill(); c.stroke();
    }

    c.fillStyle = '#f8fafc';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, 0, 1);
    c.restore();
  }

  function drawEye(c, x, y, w, t, accent) {
    const lookX = Math.sin(t * 2.2) * (w * 0.14);
    c.save();
    c.translate(x, y);
    c.strokeStyle = '#f8fafc';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-w / 2, 0);
    c.quadraticCurveTo(0, -w * 0.42, w / 2, 0);
    c.quadraticCurveTo(0, w * 0.42, -w / 2, 0);
    c.closePath();
    c.stroke();

    c.fillStyle = accent || '#f59e0b';
    c.shadowColor = accent || '#f59e0b';
    c.shadowBlur = 22;
    c.beginPath();
    c.arc(lookX, 0, w * 0.16, 0, Math.PI * 2);
    c.fill();

    c.shadowBlur = 0;
    c.fillStyle = '#090d16';
    c.beginPath();
    c.arc(lookX, 0, w * 0.075, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawTreeWithFruit(c, x, footY, scale, t, hasFruit) {
    c.save();
    c.translate(x, footY);
    c.scale(scale, scale);

    // Trunk
    c.fillStyle = '#452c1e';
    c.strokeStyle = '#09090b';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-22, 0);
    c.lineTo(-14, -270);
    c.lineTo(18, -270);
    c.lineTo(28, 0);
    c.closePath();
    c.fill(); c.stroke();

    // Canopy spheres
    const puffs = [[-95, -265, 62], [-28, -310, 74], [48, -285, 66], [-45, -240, 56]];
    puffs.forEach(([px, py, pr]) => {
      c.fillStyle = '#2e244d';
      c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill(); c.stroke();
    });

    // Glowing Golden Fruit
    if (hasFruit) {
      const fx = -98, fy = -195 + Math.sin(t * 2.8) * 4;
      const g = c.createRadialGradient(fx, fy, 4, fx, fy, 46);
      g.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
      g.addColorStop(1, 'rgba(253, 224, 71, 0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(fx, fy, 46, 0, Math.PI * 2); c.fill();

      c.fillStyle = '#facc15';
      c.beginPath(); c.ellipse(fx, fy, 14, 17, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    c.restore();
  }

  function drawHourglass(c, x, y, scale, t) {
    c.save();
    c.translate(x, y + Math.sin(t * 2.4) * 6);
    c.scale(scale, scale);
    c.strokeStyle = '#fef08a';
    c.lineWidth = 3;
    c.fillStyle = 'rgba(251, 191, 36, 0.35)';
    c.beginPath();
    c.moveTo(-22, -32); c.lineTo(22, -32); c.lineTo(0, 0); c.lineTo(22, 32); c.lineTo(-22, 32); c.lineTo(0, 0);
    c.closePath();
    c.fill(); c.stroke();
    c.restore();
  }

  function drawFloatingHearts(c, x, y, t, count) {
    const n = count || 5;
    for (let i = 0; i < n; i++) {
      const p = ((t * 0.45 + i * 0.22) % 1);
      const hx = x + Math.sin(p * 6 + i) * 28;
      const hy = y - p * 140;
      const s = 0.22 + (i % 3) * 0.08;
      c.save();
      c.translate(hx, hy);
      c.scale(s, s);
      c.globalAlpha = 1 - p;
      c.fillStyle = '#fb7185';
      c.beginPath();
      c.moveTo(0, 12);
      c.bezierCurveTo(-24, -14, -46, 8, 0, 44);
      c.bezierCurveTo(46, 8, 24, -14, 0, 12);
      c.fill();
      c.restore();
    }
  }

  global.AnRuKit = {
    rand, easeOut, easeInOut, roundRect,
    drawSky, drawStars, drawGodRays, drawMoon, drawCloudCluster, drawSkyline,
    drawToonChar, drawPsychChar,
    drawPhoneUI, drawCounter, drawBubble, drawEye,
    drawTreeWithFruit, drawHourglass, drawFloatingHearts
  };
})(window);
