(function (global) {
  'use strict';

  class AnRuEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.bufA = document.createElement('canvas');
      this.bufB = document.createElement('canvas');
      this.ctxA = this.bufA.getContext('2d', { alpha: false });
      this.ctxB = this.bufB.getContext('2d', { alpha: false });
      this.compiledCache = new Map();
      this.highlightCache = new WeakMap();
      this.vignetteCache = new WeakMap();
      this.images = {};
      this.project = null;
      this.currentTime = 0;
      this.isPlaying = false;
      this.lastTick = 0;
      this.rafId = null;
      this.onTimeUpdate = null;
      this.onPlayStateChange = null;
    }

    getDimensions(aspect, quality, isPreview) {
      const isLandscape = aspect === '16:9';
      if (isPreview) {
        return isLandscape ? { w: 960, h: 540 } : { w: 540, h: 960 };
      }
      if (quality === '1080p') {
        return isLandscape ? { w: 1920, h: 1080 } : { w: 1080, h: 1920 };
      }
      return isLandscape ? { w: 1280, h: 720 } : { w: 720, h: 1280 };
    }

    resizeForPreview() {
      const aspect = (this.project && this.project.aspect) || '9:16';
      const dims = this.getDimensions(aspect, '720p', true);
      if (this.canvas.width !== dims.w || this.canvas.height !== dims.h) {
        this.canvas.width = dims.w;
        this.canvas.height = dims.h;
      }
      return dims;
    }

    setProject(proj) {
      this.project = proj;
      this.highlightCache = new WeakMap();
      this.resizeForPreview();
      this.renderFrame(this.currentTime);
    }

    getTotalDuration() {
      if (!this.project || !this.project.scenes || !this.project.scenes.length) return 1;
      return this.project.scenes.reduce((acc, s) => acc + Math.max(0.5, Number(s.duration) || 3), 0);
    }

    getSceneAtTime(t) {
      const scenes = (this.project && this.project.scenes) || [];
      if (!scenes.length) return { index: 0, scene: null, localT: 0, p: 0, startTime: 0 };
      let acc = 0;
      for (let i = 0; i < scenes.length; i++) {
        const dur = Math.max(0.5, Number(scenes[i].duration) || 3);
        if (t < acc + dur || i === scenes.length - 1) {
          const localT = Math.max(0, Math.min(dur, t - acc));
          return { index: i, scene: scenes[i], localT, p: localT / dur, startTime: acc };
        }
        acc += dur;
      }
      return { index: 0, scene: scenes[0], localT: 0, p: 0, startTime: 0 };
    }

    compileCustomDraw(code) {
      if (!code || typeof code !== 'string' || !code.trim()) return null;
      if (this.compiledCache.has(code)) return this.compiledCache.get(code);
      try {
        const fn = new Function('ctx', 'w', 'h', 'p', 't', 'kit', 'scene', code);
        this.compiledCache.set(code, fn);
        return fn;
      } catch (err) {
        this.compiledCache.set(code, { error: err.message });
        return { error: err.message };
      }
    }

    ensureBuffers(w, h) {
      if (this.bufA.width !== w || this.bufA.height !== h) {
        this.bufA.width = w; this.bufA.height = h;
        this.bufB.width = w; this.bufB.height = h;
      }
    }

    getHighlightSet(scene) {
      const arr = Array.isArray(scene.highlightWords) ? scene.highlightWords : [];
      const cached = this.highlightCache.get(scene);
      const key = arr.join('|');
      if (cached && cached.key === key) return cached.set;
      const set = new Set(arr.map(s => String(s).toLowerCase().replace(/[.,!?;:'"()]/g, '')));
      this.highlightCache.set(scene, { key, set });
      return set;
    }

    getVignette(c, w, h) {
      let map = this.vignetteCache.get(c);
      if (!map) {
        map = new Map();
        this.vignetteCache.set(c, map);
      }
      const key = w + 'x' + h;
      if (map.has(key)) return map.get(key);
      const base = Math.min(w, h);
      const g = c.createRadialGradient(w / 2, h / 2, base * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.50)');
      map.set(key, g);
      return g;
    }

    renderSceneBase(c, w, h, scene, p, t) {
      const kit = global.AnRuKit;
      c.save();
      c.fillStyle = '#09090b';
      c.fillRect(0, 0, w, h);

      if (scene.customDraw && scene.customDraw.trim()) {
        const fn = this.compileCustomDraw(scene.customDraw);
        if (typeof fn === 'function') {
          try {
            fn(c, w, h, p, t, kit, scene);
          } catch (err) {
            this.drawScriptError(c, w, h, err.message);
          }
        } else if (fn && fn.error) {
          this.drawScriptError(c, w, h, fn.error);
        }
        c.restore();
        return;
      }

      const img = this.images[scene.id];
      if (img && img.complete && img.naturalWidth > 0) {
        const motion = scene.motion || 'zoom_in';
        let scale = 1.0, ox = 0, oy = 0;
        if (motion === 'zoom_in') scale = 1.0 + p * 0.14;
        else if (motion === 'zoom_out') scale = 1.14 - p * 0.14;
        else if (motion === 'pan_left') { scale = 1.14; ox = (0.5 - p) * w * 0.1; }
        else if (motion === 'pan_right') { scale = 1.14; ox = (p - 0.5) * w * 0.1; }

        const imgRatio = img.naturalWidth / img.naturalHeight;
        const canRatio = w / h;
        let dw, dh;
        if (imgRatio > canRatio) {
          dh = h * scale;
          dw = dh * imgRatio;
        } else {
          dw = w * scale;
          dh = dw / imgRatio;
        }
        c.drawImage(img, (w - dw) / 2 + ox, (h - dh) / 2 + oy, dw, dh);
        c.restore();
        return;
      }

      const style = scene.bgStyle || 'toon_night';
      if (style === 'dark_psych') {
        kit.drawSky(c, w, h, '#050507', '#0c0c12', '#040406');
        const g = c.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.45, Math.max(w, h) * 0.65);
        g.addColorStop(0, 'rgba(245, 158, 11, 0.12)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      } else if (style === 'sunset') {
        kit.drawSky(c, w, h, '#1e1133', '#7c2d12', '#1c0f13');
        kit.drawGodRays(c, w, h, t, 'rgba(251, 146, 60, 0.13)');
      } else if (style === 'emerald') {
        kit.drawSky(c, w, h, '#041f1e', '#0f3d3e', '#071717');
        kit.drawStars(c, w, h, t, 35);
      } else {
        kit.drawSky(c, w, h, '#0b081a', '#23163b', '#120d1f');
        kit.drawStars(c, w, h, t, 50);
        kit.drawMoon(c, w * 0.78, h * 0.18, Math.min(w, h) * 0.08, t);
      }
      c.restore();
    }

    drawScriptError(c, w, h, msg) {
      c.fillStyle = '#18181b';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#ef4444';
      c.font = `600 ${Math.round(Math.min(w, h) * 0.032)}px sans-serif`;
      c.textAlign = 'center';
      c.fillText('2D Script Error', w / 2, h / 2 - 14);
      c.fillStyle = '#a1a1aa';
      c.font = `400 ${Math.round(Math.min(w, h) * 0.024)}px monospace`;
      c.fillText(String(msg).slice(0, 56), w / 2, h / 2 + 18);
    }

    drawParticles(c, w, h, t, type) {
      if (!type || type === 'none') return;
      const kit = global.AnRuKit;
      c.save();
      if (type === 'petals') {
        for (let i = 0; i < 22; i++) {
          const speed = 0.08 + kit.rand(i * 3.1) * 0.09;
          const py = ((t * speed + kit.rand(i * 5.7)) % 1.15 - 0.08) * h;
          const px = (kit.rand(i * 9.3) * w + Math.sin(t * 1.4 + i) * 35 + w) % w;
          const sz = Math.min(w, h) * (0.011 + kit.rand(i * 2.3) * 0.008);
          c.save();
          c.translate(px, py);
          c.rotate(t * 1.3 + i);
          c.fillStyle = i % 2 === 0 ? 'rgba(251, 113, 133, 0.75)' : 'rgba(244, 63, 94, 0.65)';
          c.beginPath();
          c.ellipse(0, 0, sz, sz * 0.55, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
      } else if (type === 'rain') {
        c.strokeStyle = 'rgba(186, 230, 253, 0.35)';
        c.lineWidth = 1.5;
        c.beginPath();
        for (let i = 0; i < 60; i++) {
          const rx = kit.rand(i * 4.1) * w;
          const ry = ((t * (1.2 + kit.rand(i) * 0.5) + kit.rand(i * 7.9)) % 1) * h;
          c.moveTo(rx, ry);
          c.lineTo(rx - 5, ry + 26);
        }
        c.stroke();
      } else if (type === 'sparks') {
        for (let i = 0; i < 28; i++) {
          const py = (1 - ((t * (0.12 + kit.rand(i) * 0.14) + kit.rand(i * 6.3)) % 1)) * h;
          const px = (kit.rand(i * 8.1) * w + Math.sin(t * 2.1 + i) * 22 + w) % w;
          const r = 1.4 + kit.rand(i * 3.7) * 2.2;
          c.fillStyle = i % 2 === 0 ? 'rgba(251, 191, 36, 0.85)' : 'rgba(249, 115, 22, 0.75)';
          c.beginPath();
          c.arc(px, py, r, 0, Math.PI * 2);
          c.fill();
        }
      } else if (type === 'snow') {
        for (let i = 0; i < 38; i++) {
          const py = ((t * (0.06 + kit.rand(i) * 0.06) + kit.rand(i * 4.9)) % 1) * h;
          const px = (kit.rand(i * 2.7) * w + Math.sin(t + i) * 18 + w) % w;
          c.fillStyle = 'rgba(255,255,255,0.65)';
          c.beginPath();
          c.arc(px, py, 1.8 + kit.rand(i) * 2.5, 0, Math.PI * 2);
          c.fill();
        }
      } else if (type === 'dust') {
        for (let i = 0; i < 30; i++) {
          const py = ((t * 0.03 + kit.rand(i * 3.3)) % 1) * h;
          const px = (kit.rand(i * 7.1) * w + Math.cos(t * 0.8 + i) * 24 + w) % w;
          const a = 0.2 + 0.45 * Math.abs(Math.sin(t + i));
          c.fillStyle = `rgba(254, 243, 199, ${a.toFixed(2)})`;
          c.beginPath();
          c.arc(px, py, 1.2 + kit.rand(i) * 2.2, 0, Math.PI * 2);
          c.fill();
        }
      } else if (type === 'stars') {
        kit.drawStars(c, w, h, t, 44);
      }
      c.restore();
    }

    drawBadge(c, w, h, badgeText, accent) {
      if (!badgeText) return;
      const kit = global.AnRuKit;
      const base = Math.min(w, h);
      const fs = Math.round(base * 0.034);
      c.save();
      c.font = `700 ${fs}px system-ui, -apple-system, sans-serif`;
      const tw = c.measureText(badgeText).width;
      const pw = tw + base * 0.08;
      const ph = fs * 1.9;
      const x = (w - pw) / 2;
      const y = h * 0.055;
      c.fillStyle = 'rgba(15, 15, 22, 0.80)';
      c.strokeStyle = accent || '#f59e0b';
      c.lineWidth = Math.max(1.5, base * 0.003);
      kit.roundRect(c, x, y, pw, ph, ph / 2);
      c.fill();
      c.stroke();
      c.fillStyle = '#ffffff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(badgeText, w / 2, y + ph / 2 + 1);
      c.restore();
    }

    wrapLines(c, text, maxW) {
      const paragraphs = String(text || '').split('\n');
      const lines = [];
      for (const para of paragraphs) {
        const words = para.trim().split(/\s+/).filter(Boolean);
        if (!words.length) continue;
        let line = words[0];
        for (let i = 1; i < words.length; i++) {
          const test = line + ' ' + words[i];
          if (c.measureText(test).width <= maxW) line = test;
          else { lines.push(line); line = words[i]; }
        }
        lines.push(line);
      }
      return lines;
    }

    drawCaption(c, w, h, scene, p, effects) {
      const text = (scene.caption || '').trim();
      if (!text) return;
      const kit = global.AnRuKit;
      const style = scene.captionStyle || (this.project && this.project.captionStyle) || 'top_highlight';
      const accent = scene.accentColor || (this.project && this.project.accentColor) || '#f59e0b';
      const base = Math.min(w, h);
      const isLandscape = w > h;
      const highlightSet = this.getHighlightSet(scene);
      const dropShadow = !!(effects && effects.glowCaptions);

      c.save();

      if (style === 'top_highlight') {
        const fs = Math.round(base * (isLandscape ? 0.056 : 0.054));
        const lh = fs * 1.32;
        c.font = `800 ${fs}px "Noto Sans Devanagari", system-ui, -apple-system, sans-serif`;
        const maxW = w * (isLandscape ? 0.78 : 0.86);
        const lines = this.wrapLines(c, text, maxW);
        const startY = scene.badge ? h * 0.14 : h * 0.095;
        c.globalAlpha = p < 0.02 ? 1 : Math.min(1, 0.35 + p * 6);
        c.textBaseline = 'top';
        c.textAlign = 'left';

        const allWords = text.replace(/\n/g, ' ').split(/\s+/).filter(Boolean);
        const activeWordIdx = Math.min(allWords.length - 1, Math.floor(p * allWords.length));
        let runningWordIdx = 0;

        lines.forEach((line, li) => {
          const words = line.split(' ');
          const lineW = c.measureText(line).width;
          let curX = (w - lineW) / 2;
          const curY = startY + li * lh;

          words.forEach((word) => {
            const clean = word.toLowerCase().replace(/[.,!?;:'"()]/g, '');
            const isHi = highlightSet.has(clean) || (highlightSet.size === 0 && runningWordIdx === activeWordIdx);
            if (dropShadow) {
              c.fillStyle = 'rgba(0,0,0,0.68)';
              c.fillText(word, curX, curY + 3);
            }
            c.lineWidth = Math.max(3, fs * 0.14);
            c.strokeStyle = 'rgba(0,0,0,0.92)';
            c.strokeText(word, curX, curY);
            c.fillStyle = isHi ? accent : '#ffffff';
            c.fillText(word, curX, curY);
            curX += c.measureText(word + ' ').width;
            runningWordIdx++;
          });
        });
      } else if (style === 'shayari_card') {
        const fs = Math.round(base * (isLandscape ? 0.046 : 0.044));
        const lh = fs * 1.42;
        c.font = `700 ${fs}px "Noto Sans Devanagari", Georgia, serif`;
        const maxW = w * (isLandscape ? 0.74 : 0.82);
        const lines = this.wrapLines(c, text, maxW);
        const padX = base * 0.055;
        const padY = base * 0.036;
        const boxW = Math.min(w * 0.90, maxW + padX * 2);
        const boxH = lines.length * lh + padY * 2;
        const boxX = (w - boxW) / 2;
        const slideOffset = p < 0.02 ? 0 : (1 - kit.easeOut(Math.min(1, p * 4))) * 22;
        const boxY = h - boxH - h * 0.095 + slideOffset;

        c.globalAlpha = p < 0.02 ? 1 : Math.min(1, 0.35 + p * 5);
        c.fillStyle = 'rgba(10, 10, 18, 0.74)';
        c.strokeStyle = 'rgba(255,255,255,0.16)';
        c.lineWidth = 1.5;
        kit.roundRect(c, boxX, boxY, boxW, boxH, base * 0.032);
        c.fill();
        c.stroke();

        c.fillStyle = accent;
        kit.roundRect(c, w / 2 - base * 0.06, boxY - 3, base * 0.12, 5, 3);
        c.fill();

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        lines.forEach((line, i) => {
          const ly = boxY + padY + i * lh + lh / 2;
          if (dropShadow) {
            c.fillStyle = 'rgba(0,0,0,0.65)';
            c.fillText(line, w / 2, ly + 2);
          }
          c.fillStyle = '#f8fafc';
          c.fillText(line, w / 2, ly);
        });
      } else if (style === 'karaoke') {
        const fs = Math.round(base * 0.052);
        const lh = fs * 1.32;
        c.font = `800 ${fs}px system-ui, sans-serif`;
        const lines = this.wrapLines(c, text, w * 0.84);
        const totalWords = text.split(/\s+/).filter(Boolean).length;
        const litCount = Math.ceil(p * totalWords);
        let idx = 0;
        const startY = h * 0.76 - (lines.length * lh) / 2;
        c.textAlign = 'left';
        c.textBaseline = 'top';
        lines.forEach((line, li) => {
          const words = line.split(' ');
          let cx = (w - c.measureText(line).width) / 2;
          const cy = startY + li * lh;
          words.forEach((word) => {
            idx++;
            c.lineWidth = Math.max(3, fs * 0.14);
            c.strokeStyle = 'rgba(0,0,0,0.9)';
            c.strokeText(word, cx, cy);
            c.fillStyle = idx <= litCount ? accent : 'rgba(255,255,255,0.55)';
            c.fillText(word, cx, cy);
            cx += c.measureText(word + ' ').width;
          });
        });
      } else if (style === 'typewriter') {
        const fs = Math.round(base * 0.044);
        const lh = fs * 1.38;
        c.font = `600 ${fs}px "Noto Sans Devanagari", monospace`;
        const shown = text.slice(0, Math.max(1, Math.floor(text.length * Math.min(1, p * 1.35))));
        const lines = this.wrapLines(c, shown, w * 0.82);
        const startY = h * 0.78 - (lines.length * lh) / 2;
        c.textAlign = 'center';
        c.textBaseline = 'top';
        lines.forEach((line, li) => {
          c.lineWidth = 3;
          c.strokeStyle = 'rgba(0,0,0,0.85)';
          c.strokeText(line, w / 2, startY + li * lh);
          c.fillStyle = '#ffffff';
          c.fillText(line, w / 2, startY + li * lh);
        });
      } else {
        const fs = Math.round(base * 0.056);
        const lh = fs * 1.3;
        c.font = `800 ${fs}px "Noto Sans Devanagari", system-ui, sans-serif`;
        const lines = this.wrapLines(c, text, w * 0.84);
        const pop = style === 'bold_pop' ? (0.86 + 0.14 * kit.easeOut(Math.min(1, p * 6))) : 1;
        const dy = style === 'fade_up' ? (1 - kit.easeOut(Math.min(1, p * 4))) * 28 : 0;
        c.globalAlpha = p < 0.02 ? 1 : Math.min(1, 0.35 + p * 5);
        c.translate(w / 2, h * 0.78 + dy);
        c.scale(pop, pop);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const offsetY = -((lines.length - 1) * lh) / 2;
        lines.forEach((line, li) => {
          c.lineWidth = Math.max(4, fs * 0.16);
          c.strokeStyle = 'rgba(0,0,0,0.92)';
          c.strokeText(line, 0, offsetY + li * lh);
          c.fillStyle = '#ffffff';
          c.fillText(line, 0, offsetY + li * lh);
        });
      }
      c.restore();
    }

    drawGlobalChrome(c, w, h, t) {
      const effects = (this.project && this.project.effects) || {};
      const base = Math.min(w, h);

      if (effects.vignette !== false) {
        c.fillStyle = this.getVignette(c, w, h);
        c.fillRect(0, 0, w, h);
      }

      if (effects.grain) {
        c.fillStyle = 'rgba(255,255,255,0.04)';
        const seed = Math.floor(t * 24);
        for (let i = 0; i < 55; i++) {
          c.fillRect(global.AnRuKit.rand(seed + i * 13.7) * w, global.AnRuKit.rand(seed + i * 29.1) * h, 2, 2);
        }
      }

      const brand = (this.project && this.project.brandHandle) || '';
      if (brand.trim()) {
        c.save();
        c.font = `600 ${Math.round(base * 0.026)}px system-ui, sans-serif`;
        c.fillStyle = 'rgba(255,255,255,0.58)';
        c.textAlign = 'center';
        c.textBaseline = 'bottom';
        c.fillText(brand.trim(), w / 2, h - base * 0.026);
        c.restore();
      }

      if (effects.progressBar) {
        const total = this.getTotalDuration();
        const prog = Math.min(1, Math.max(0, t / total));
        const accent = (this.project && this.project.accentColor) || '#f59e0b';
        c.fillStyle = 'rgba(255,255,255,0.18)';
        c.fillRect(0, h - 5, w, 5);
        c.fillStyle = accent;
        c.fillRect(0, h - 5, w * prog, 5);
      }
    }

    renderFrame(t, targetCanvas) {
      if (!this.project || !this.project.scenes || !this.project.scenes.length) return;
      const can = targetCanvas || this.canvas;
      const c = can === this.canvas ? this.ctx : can.getContext('2d', { alpha: false });
      const w = can.width;
      const h = can.height;

      const { index, scene, localT, p } = this.getSceneAtTime(t);
      if (!scene) return;

      const trans = scene.transition || 'none';
      const transDur = 0.45;
      const inTrans = index > 0 && localT < transDur;

      if (trans === 'crossfade' && inTrans) {
        this.ensureBuffers(w, h);
        const prevScene = this.project.scenes[index - 1];
        this.renderSceneBase(this.ctxA, w, h, prevScene, 1, t);
        this.renderSceneBase(this.ctxB, w, h, scene, p, t);
        c.drawImage(this.bufA, 0, 0);
        c.save();
        c.globalAlpha = global.AnRuKit.easeInOut(localT / transDur);
        c.drawImage(this.bufB, 0, 0);
        c.restore();
      } else if (trans === 'slide_up' && inTrans) {
        this.ensureBuffers(w, h);
        const prevScene = this.project.scenes[index - 1];
        this.renderSceneBase(this.ctxA, w, h, prevScene, 1, t);
        this.renderSceneBase(this.ctxB, w, h, scene, p, t);
        const k = global.AnRuKit.easeOut(localT / transDur);
        c.drawImage(this.bufA, 0, 0);
        c.drawImage(this.bufB, 0, (1 - k) * h);
      } else if (trans === 'zoom_cut' && inTrans) {
        const k = global.AnRuKit.easeOut(localT / transDur);
        c.save();
        const sc = 1.18 - 0.18 * k;
        c.translate(w / 2, h / 2);
        c.scale(sc, sc);
        c.translate(-w / 2, -h / 2);
        this.renderSceneBase(c, w, h, scene, p, t);
        c.restore();
      } else {
        this.renderSceneBase(c, w, h, scene, p, t);
        if (inTrans && trans === 'fade') {
          const a = 1 - (localT / transDur);
          c.fillStyle = `rgba(0,0,0,${a.toFixed(2)})`;
          c.fillRect(0, 0, w, h);
        } else if (inTrans && trans === 'flash') {
          const a = 1 - (localT / transDur);
          c.fillStyle = `rgba(255,255,255,${(a * 0.85).toFixed(2)})`;
          c.fillRect(0, 0, w, h);
        }
      }

      const effects = this.project.effects || {};
      this.drawParticles(c, w, h, t, effects.particles || 'none');
      this.drawGlobalChrome(c, w, h, t);
      this.drawBadge(c, w, h, scene.badge, scene.accentColor || this.project.accentColor);
      this.drawCaption(c, w, h, scene, p, effects);
    }

    play() {
      if (this.isPlaying) return;
      const total = this.getTotalDuration();
      if (this.currentTime >= total - 0.05) this.currentTime = 0;
      this.isPlaying = true;
      this.lastTick = performance.now();
      if (this.onPlayStateChange) this.onPlayStateChange(true);
      const step = (now) => {
        if (!this.isPlaying) return;
        const dt = Math.min(0.1, (now - this.lastTick) / 1000);
        this.lastTick = now;
        this.currentTime += dt;
        const tot = this.getTotalDuration();
        if (this.currentTime >= tot) {
          this.currentTime = tot;
          this.renderFrame(this.currentTime);
          if (this.onTimeUpdate) this.onTimeUpdate(this.currentTime, tot);
          this.pause();
          return;
        }
        this.renderFrame(this.currentTime);
        if (this.onTimeUpdate) this.onTimeUpdate(this.currentTime, tot);
        this.rafId = requestAnimationFrame(step);
      };
      this.rafId = requestAnimationFrame(step);
    }

    pause() {
      this.isPlaying = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.onPlayStateChange) this.onPlayStateChange(false);
    }

    seek(t) {
      const total = this.getTotalDuration();
      this.currentTime = Math.max(0, Math.min(total, t));
      this.renderFrame(this.currentTime);
      if (this.onTimeUpdate) this.onTimeUpdate(this.currentTime, total);
    }
  }

  global.AnRuEngine = AnRuEngine;
})(window);
