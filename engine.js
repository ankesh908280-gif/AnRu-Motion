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
      grad.addColorStop(0, '#050816');
      grad.addColorStop(0.55, '#0f172a');
      grad.addColorStop(1, '#1e1b4b');
    } else if (theme === 'sunset_glow') {
      grad.addColorStop(0, '#1e1136');
      grad.addColorStop(0.45, '#6b1d45');
      grad.addColorStop(0.8, '#c2410c');
      grad.addColorStop(1, '#1c1018');
    } else if (theme === 'neon_grid') {
      grad.addColorStop(0, '#040712');
      grad.addColorStop(0.55, '#0d1033');
      grad.addColorStop(1, '#1c0b36');
    } else if (theme === 'aurora_dark') {
      grad.addColorStop(0, '#041218');
      grad.addColorStop(0.5, '#0b2239');
      grad.addColorStop(1, '#090d16');
    } else {
      grad.addColorStop(0, '#090d16');
      grad.addColorStop(1, '#171f33');
    }
    c.fillStyle = grad;
    c.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);

    if (theme === 'moon_night') {
      for (let i = 0; i < 65; i++) {
        const sx = seededRandom(i * 3.1) * w;
        const sy = seededRandom(i * 7.3) * h * 0.72;
        const r = 0.8 + seededRandom(i * 11.7) * 2.1;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(globalT * (1.2 + seededRandom(i) * 2) + i));
        c.fillStyle = `rgba(255, 255, 255, ${tw.toFixed(2)})`;
        c.beginPath();
        c.arc(sx, sy, r, 0, Math.PI * 2);
        c.fill();
      }
    } else if (theme === 'neon_grid') {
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
      const hGlow = c.createRadialGradient(w / 2, horizonY, 10, w / 2, horizonY, w * 0.65);
      hGlow.addColorStop(0, 'rgba(236, 72, 153, 0.35)');
      hGlow.addColorStop(1, 'rgba(236, 72, 153, 0)');
      c.fillStyle = hGlow;
      c.fillRect(0, horizonY - w * 0.5, w, w);
    } else if (theme === 'aurora_dark') {
      for (let band = 0; band < 3; band++) {
        c.beginPath();
        const baseY = h * (0.28 + band * 0.14);
        c.moveTo(0, baseY);
        for (let x = 0; x <= w; x += w / 16) {
          const y = baseY + Math.sin(x * 0.008 + globalT * (0.8 + band * 0.3) + band * 2) * (h * 0.055);
          c.lineTo(x, y);
        }
        c.lineTo(w, h);
        c.lineTo(0, h);
        c.closePath();
        c.fillStyle = band === 0 ? 'rgba(34, 211, 238, 0.11)' : band === 1 ? 'rgba(129, 140, 248, 0.10)' : 'rgba(52, 211, 153, 0.08)';
        c.fill();
      }
    }

    if (motif === 'moon') {
      const mx = w * 0.5;
      const my = h * 0.24 + Math.sin(globalT * 0.7) * (h * 0.008);
      const mr = w * 0.14;
      const glow = c.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.1);
      glow.addColorStop(0, 'rgba(254, 243, 199, 0.55)');
      glow.addColorStop(0.4, 'rgba(251, 191, 36, 0.14)');
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      c.fillStyle = glow;
      c.beginPath();
      c.arc(mx, my, mr * 3.1, 0, Math.PI * 2);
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
      const count = 28;
      for (let i = 0; i < count; i++) {
        const r1 = seededRandom(i * 17.13);
        const r2 = seededRandom(i * 31.41);
        const r3 = seededRandom(i * 53.77);
        const x = ((r1 * w) + Math.sin(globalT * (0.9 + r3) + i) * (w * 0.08) + w) % w;
        const y = ((r2 * h) + globalT * (75 + r3 * 65)) % (h + 40) - 20;
        const rot = globalT * (1.2 + r3 * 1.6) + i;
        const rx = w * (0.011 + r3 * 0.009);
        const ry = rx * 0.55;
        c.save();
        c.translate(x, y);
        c.rotate(rot);
        c.fillStyle = i % 2 === 0 ? 'rgba(244, 63, 94, 0.72)' : 'rgba(251, 113, 133, 0.65)';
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
      const vig = c.createRadialGradient(w / 2, h / 2, w * 0.24, w / 2, h / 2, h * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.64)');
      c.fillStyle = vig;
      c.fillRect(0, 0, w, h);
    }

    if (overlays.grain) {
      c.fillStyle = 'rgba(255,255,255,0.028)';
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
      const bFontSize = Math.round(w * 0.035);
      c.save();
      c.font = `800 ${bFontSize}px ${fontFamily}`;
      const tw = c.measureText(badgeText).width;
      const padX = w * 0.045;
      const padY = h * 0.012;
      const bw = tw + padX * 2;
      const bh = bFontSize + padY * 2;
      const bx = (w - bw) / 2;
      const by = h * 0.105;

      c.fillStyle = 'rgba(7,9,15,0.62)';
      drawRoundedRect(c, bx, by, bw, bh, bh / 2);
      c.fill();
      c.strokeStyle = accent;
      c.lineWidth = Math.max(2, w * 0.003);
      c.stroke();

      c.fillStyle = accent;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(badgeText, w / 2, by + bh / 2 + 1);
      c.restore();
    }

    const rawText = (scene.text || '').trim();
    if (rawText) {
      const style = scene.captionStyle || 'karaoke';
      const pos = scene.captionPosition || 'center';
      const baseY = pos === 'top' ? h * 0.28 : pos === 'bottom' ? h * 0.74 : h * 0.54;

      const allWords = rawText.split(/\s+/);
      const fontSize = Math.round(w * (style === 'bold_pop' ? 0.078 : 0.06));
      const lineHeight = fontSize * 1.38;
      const maxWidth = w * 0.84;

      c.save();
      c.font = `800 ${fontSize}px ${fontFamily}`;
      c.textBaseline = 'middle';
      if (glowOn) {
        c.shadowColor = accent;
        c.shadowBlur = 22;
      }

      if (style === 'bold_pop') {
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
        if (!glowOn) {
          c.shadowColor = 'rgba(0,0,0,0.75)';
          c.shadowBlur = 16;
        }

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
        if (!glowOn) {
          c.shadowColor = 'rgba(0,0,0,0.85)';
          c.shadowBlur = 18;
        }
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
      c.fillStyle = 'rgba(255,255,255,0.48)';
      c.textAlign = 'center';
      c.textBaseline = 'bottom';
      c.fillText(meta.watermark.trim(), w / 2, h - h * 0.035);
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
