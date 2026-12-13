(function (global) {
  'use strict';

  const AUTOSAVE_KEY = 'anru_motion_pro_v50_autosave';

  const PRESETS = {
    toon_sabr: {
      title: 'Sabr Ka Phal',
      aspect: '9:16',
      brandHandle: '@anru.mehfil',
      accentColor: '#fbbf24',
      captionStyle: 'top_highlight',
      effects: { particles: 'dust', vignette: true, grain: false, glowCaptions: true, progressBar: true },
      scenes: [
        {
          id: 's1',
          duration: 4.5,
          transition: 'none',
          captionStyle: 'top_highlight',
          bgStyle: 'toon_night',
          caption: 'Log kehte hain sabr ka fal meetha hota hai',
          highlightWords: ['sabr', 'meetha'],
          customDraw: `
            kit.drawSky(ctx, w, h, '#0e1326', '#1e2b4d', '#0b1020');
            kit.drawStars(ctx, w, h, t, 45);
            kit.drawGodRays(ctx, w, h, t, 'rgba(254, 240, 138, 0.10)');
            kit.drawMoon(ctx, w * 0.78, h * 0.22, w * 0.085, t);
            ctx.fillStyle = '#0c1618';
            ctx.fillRect(0, h * 0.78, w, h * 0.22);
            kit.drawTreeWithFruit(ctx, w * 0.74, h * 0.79, w / 540, t, true);
            kit.drawToonChar(ctx, {
              x: w * (0.28 + kit.easeOut(p) * 0.08),
              y: h * 0.81,
              scale: w / 460,
              facing: 1,
              t,
              walkPhase: p < 0.7 ? t * 6 : 0,
              shirt: '#1d4ed8',
              scarf: '#facc15',
              expr: 'happy',
              armPose: 'idle'
            });
            kit.drawHourglass(ctx, w * 0.22, h * 0.44, w / 540, t);
          `
        },
        {
          id: 's2',
          duration: 4.0,
          transition: 'crossfade',
          captionStyle: 'top_highlight',
          bgStyle: 'toon_night',
          caption: 'Lekin zyada intezaar karne par koi aur le jaata hai',
          highlightWords: ['intezaar', 'koi', 'aur'],
          customDraw: `
            kit.drawSky(ctx, w, h, '#141129', '#2b1e48', '#110d1f');
            kit.drawStars(ctx, w, h, t, 35);
            ctx.fillStyle = '#0d151a';
            ctx.fillRect(0, h * 0.78, w, h * 0.22);
            kit.drawTreeWithFruit(ctx, w * 0.76, h * 0.79, w / 540, t, p < 0.45);
            const thiefX = p < 0.45 ? w * (0.95 - (p / 0.45) * 0.30) : w * (0.65 + ((p - 0.45) / 0.55) * 0.45);
            kit.drawToonChar(ctx, {
              x: thiefX, y: h * 0.81, scale: w / 480, facing: p < 0.45 ? -1 : 1,
              t, walkPhase: t * 11, shirt: '#dc2626', pants: '#1e293b', scarf: 'none', expr: 'happy', armPose: 'reach'
            });
            kit.drawToonChar(ctx, {
              x: w * 0.30, y: h * 0.81, scale: w / 460, facing: 1, t,
              shirt: '#1d4ed8', scarf: '#facc15', expr: p > 0.35 ? 'shocked' : 'neutral', armPose: p > 0.35 ? 'reach' : 'idle'
            });
          `
        },
        {
          id: 's3',
          duration: 4.5,
          transition: 'crossfade',
          captionStyle: 'top_highlight',
          bgStyle: 'toon_night',
          caption: 'Isliye waqt rehte apna kadam khud uthao',
          highlightWords: ['waqt', 'kadam'],
          customDraw: `
            kit.drawSky(ctx, w, h, '#090717', '#1f163b', '#0f0c1d');
            kit.drawStars(ctx, w, h, t, 55);
            kit.drawMoon(ctx, w * 0.5, h * 0.34, w * 0.13, t);
            kit.drawCloudCluster(ctx, w * (0.18 + p * 0.28), h * 0.35, w / 520, '#17112b');
            kit.drawCloudCluster(ctx, w * (0.82 - p * 0.22), h * 0.39, w / 560, '#130e24');
            kit.drawSkyline(ctx, w, h, h * 0.80, '#141026', true);
            kit.drawToonChar(ctx, {
              x: w * 0.5, y: h * 0.82, scale: w / 440, facing: 1, t,
              shirt: '#1d4ed8', scarf: '#facc15', expr: 'neutral', armPose: 'idle'
            });
          `
        }
      ]
    },

    psych_hack: {
      title: 'Dark Psychology — 3 Signs',
      aspect: '9:16',
      brandHandle: '@anru.mehfil',
      accentColor: '#f97316',
      captionStyle: 'top_highlight',
      effects: { particles: 'none', vignette: true, grain: true, glowCaptions: true, progressBar: true },
      scenes: [
        {
          id: 'p1',
          duration: 4.0,
          transition: 'none',
          badge: '01 • CLOSED OFF',
          captionStyle: 'top_highlight',
          bgStyle: 'dark_psych',
          caption: 'When someone crosses their arms while talking to you',
          highlightWords: ['crosses', 'arms'],
          customDraw: `
            kit.drawSky(ctx, w, h, '#040406', '#0b0b10', '#030305');
            kit.drawEye(ctx, w * 0.5, h * 0.35, w * 0.19, t, '#f97316');
            kit.drawPsychChar(ctx, {
              x: w * 0.5, y: h * 0.84, scale: w / 430, color: '#cbd5e1',
              glow: 'rgba(249, 115, 22, 0.35)', pose: 'crossed_arms', expr: 'skeptic', t
            });
          `
        },
        {
          id: 'p2',
          duration: 4.0,
          transition: 'zoom_cut',
          badge: '02 • GUILT SIGNAL',
          captionStyle: 'top_highlight',
          bgStyle: 'dark_psych',
          caption: 'Touching the forehead mid-sentence reveals hidden guilt',
          highlightWords: ['forehead', 'guilt'],
          customDraw: `
            kit.drawSky(ctx, w, h, '#050508', '#110d14', '#040406');
            kit.drawPsychChar(ctx, {
              x: w * 0.44, y: h * 0.84, scale: w / 420, color: '#f8fafc',
              glow: 'rgba(255, 255, 255, 0.35)', pose: 'guilt_head', expr: 'guilt', t
            });
            if (p > 0.15) {
              kit.drawBubble(ctx, w * 0.68, h * 0.44, 'Did they notice?', Math.max(0.4, p), '#f97316', true);
            }
          `
        },
        {
          id: 'p3',
          duration: 4.5,
          transition: 'slide_up',
          badge: '03 • FAKE REPLIES',
          captionStyle: 'top_highlight',
          bgStyle: 'dark_psych',
          caption: 'Watch how fast their energy shifts in text messages',
          highlightWords: ['energy', 'shifts'],
          customDraw: `
            kit.drawSky(ctx, w, h, '#050507', '#0e0e16', '#040406');
            kit.drawPhoneUI(ctx, {
              x: w * 0.16, y: h * 0.34, w: w * 0.68, h: h * 0.48,
              p: Math.max(0.4, p), title: 'INSTAGRAM DIRECT',
              rows: ['We need to talk...', 'Seen 2h ago', 'Typing...', 'Blocked'],
              highlightIdx: 1, accent: '#f97316'
            });
          `
        },
        {
          id: 'p4',
          duration: 4.0,
          transition: 'crossfade',
          badge: 'THE 85% RULE',
          captionStyle: 'top_highlight',
          bgStyle: 'dark_psych',
          caption: '85% of people reveal their true intent without speaking',
          highlightWords: ['85%', 'true', 'intent'],
          customDraw: `
            kit.drawSky(ctx, w, h, '#040406', '#120b09', '#030305');
            kit.drawCounter(ctx, w * 0.5, h * 0.44, 85, Math.max(0.25, p), '%', '#f97316', Math.round(w * 0.22));
            kit.drawPsychChar(ctx, { x: w * 0.28, y: h * 0.88, scale: w / 560, color: '#64748b', pose: 'idle', t });
            kit.drawPsychChar(ctx, { x: w * 0.5, y: h * 0.88, scale: w / 500, color: '#ffffff', glow: 'rgba(249,115,22,0.5)', pose: 'open_palms', t });
            kit.drawPsychChar(ctx, { x: w * 0.72, y: h * 0.88, scale: w / 560, color: '#64748b', pose: 'crossed_arms', t });
          `
        }
      ]
    },

    shayari_cinema: {
      title: 'Moonlit Shayari — 16:9',
      aspect: '16:9',
      brandHandle: '@anru.mehfil',
      accentColor: '#fb7185',
      captionStyle: 'shayari_card',
      effects: { particles: 'petals', vignette: true, grain: false, glowCaptions: true, progressBar: true },
      scenes: [
        {
          id: 'c1',
          duration: 5.0,
          transition: 'none',
          captionStyle: 'shayari_card',
          bgStyle: 'toon_night',
          caption: 'Suna hai log use aankh bhar ke dekhte hain\nSo uske shehar mein kuch din thehar ke dekhte hain',
          customDraw: `
            kit.drawSky(ctx, w, h, '#0c081d', '#291845', '#150d24');
            kit.drawStars(ctx, w, h, t, 65);
            kit.drawMoon(ctx, w * 0.78, h * 0.24, h * 0.11, t);
            kit.drawGodRays(ctx, w, h, t, 'rgba(251, 113, 133, 0.08)');
            kit.drawSkyline(ctx, w, h, h * 0.78, '#161129', true);
            kit.drawToonChar(ctx, { x: w * (0.38 + p * 0.04), y: h * 0.81, scale: h / 520, facing: 1, t, shirt: '#312e81', scarf: '#fb7185', expr: 'neutral' });
            kit.drawToonChar(ctx, { x: w * 0.62, y: h * 0.81, scale: h / 530, facing: -1, t, gender: 'girl', shirt: '#be123c', pants: '#fdf2f8', scarf: 'none', expr: 'happy' });
            kit.drawFloatingHearts(ctx, w * 0.5, h * 0.45, t, 6);
          `
        },
        {
          id: 'c2',
          duration: 5.0,
          transition: 'crossfade',
          captionStyle: 'shayari_card',
          bgStyle: 'toon_night',
          caption: 'Agar woh bolta hai toh baaton se phool jhadte hain\nYeh baat hai toh chalo baat karke dekhte hain',
          customDraw: `
            kit.drawSky(ctx, w, h, '#100a24', '#371b4d', '#160d24');
            kit.drawStars(ctx, w, h, t, 50);
            kit.drawMoon(ctx, w * 0.5, h * 0.26, h * 0.13, t);
            kit.drawCloudCluster(ctx, w * (0.2 + p * 0.15), h * 0.30, h / 520, '#22143a');
            kit.drawSkyline(ctx, w, h, h * 0.80, '#130d24', true);
            kit.drawToonChar(ctx, { x: w * 0.44, y: h * 0.82, scale: h / 480, facing: 1, t, shirt: '#312e81', scarf: '#fb7185', expr: 'heart_eyes', armPose: 'reach' });
            kit.drawToonChar(ctx, { x: w * 0.56, y: h * 0.82, scale: h / 490, facing: -1, t, gender: 'girl', shirt: '#be123c', pants: '#fdf2f8', scarf: 'none', expr: 'happy' });
            kit.drawFloatingHearts(ctx, w * 0.5, h * 0.42, t, 9);
          `
        }
      ]
    }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function formatShort(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  // =========================================================================
  // CORE CONTROLLER
  // =========================================================================
  const canvas = document.getElementById('previewCanvas');
  const fsCanvas = document.getElementById('fsCanvas');
  const engine = new global.AnRuEngine(canvas);
  const exporter = new global.AnRuExporter(engine);

  let project = loadInitialProject();
  let selectedIdx = 0;
  let isFullscreen = false;
  let lastExported = null;

  const undoStack = [];
  const redoStack = [];
  let saveTimer = null;
  let redrawRaf = null;

  const sceneImgUrls = {};
  let voiceUrl = null;
  let bgmUrl = null;

  let voiceArrayBuffer = null;
  let voiceAudioEl = null;
  let voiceDuration = 0;
  let voiceVolume = 1.0;

  let bgmArrayBuffer = null;
  let bgmAudioEl = null;
  let bgmVolume = 0.25;
  let bgmLoop = true;

  function loadInitialProject() {
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.scenes) && parsed.scenes.length) {
          return parsed;
        }
      }
    } catch (_) {}
    return clone(PRESETS.toon_sabr);
  }

  function scheduleAutosave() {
    const lbl = document.getElementById('saveStateLabel');
    if (lbl) lbl.textContent = 'Saving...';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(project));
        if (lbl) lbl.textContent = 'Saved';
      } catch (_) {
        if (lbl) lbl.textContent = 'Ready';
      }
    }, 350);
  }

  function scheduleRedraw() {
    if (redrawRaf) return;
    redrawRaf = requestAnimationFrame(() => {
      redrawRaf = null;
      engine.renderFrame(engine.currentTime);
    });
  }

  function pushHistory() {
    undoStack.push({ project: clone(project), selectedIdx });
    if (undoStack.length > 20) undoStack.shift();
    redoStack.length = 0;
    updateHistoryButtons();
    scheduleAutosave();
  }

  function updateHistoryButtons() {
    document.getElementById('undoBtn').disabled = undoStack.length === 0;
    document.getElementById('redoBtn').disabled = redoStack.length === 0;
  }

  function updateAudioMiniBadge() {
    const b = document.getElementById('audioMiniBadge');
    const parts = [];
    if (voiceArrayBuffer) parts.push('Voice');
    if (bgmArrayBuffer) parts.push('BGM');
    if (parts.length) {
      b.textContent = parts.join(' + ');
      b.classList.add('loaded');
      b.style.display = 'inline-block';
    } else {
      b.style.display = 'none';
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function syncAudioPlayback(playing) {
    if (voiceAudioEl) {
      voiceAudioEl.volume = Math.min(1, voiceVolume);
      if (playing) {
        if (engine.currentTime < (voiceAudioEl.duration || 999)) {
          voiceAudioEl.currentTime = engine.currentTime;
          voiceAudioEl.play().catch(() => {});
        }
      } else {
        voiceAudioEl.pause();
      }
    }
    if (bgmAudioEl) {
      bgmAudioEl.loop = bgmLoop;
      bgmAudioEl.volume = Math.min(1, bgmVolume);
      if (playing) {
        const d = bgmAudioEl.duration || 1;
        bgmAudioEl.currentTime = bgmLoop ? (engine.currentTime % d) : Math.min(d, engine.currentTime);
        bgmAudioEl.play().catch(() => {});
      } else {
        bgmAudioEl.pause();
      }
    }
  }

  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const scrubber = document.getElementById('scrubber');
  const timeLabel = document.getElementById('timeLabel');
  const fsScrubber = document.getElementById('fsScrubber');
  const fsTimeLabel = document.getElementById('fsTimeLabel');
  const sceneStrip = document.getElementById('sceneStrip');
  const sceneCounterBadge = document.getElementById('sceneCounterBadge');
  const aspectToggleBtn = document.getElementById('aspectToggleBtn');

  function mirrorToFullscreen() {
    if (!isFullscreen) return;
    if (fsCanvas.width !== canvas.width || fsCanvas.height !== canvas.height) {
      fsCanvas.width = canvas.width;
      fsCanvas.height = canvas.height;
    }
    fsCanvas.getContext('2d').drawImage(canvas, 0, 0);
  }

  const origRenderFrame = engine.renderFrame.bind(engine);
  engine.renderFrame = function (t, targetCanvas) {
    origRenderFrame(t, targetCanvas);
    if (!targetCanvas && isFullscreen) mirrorToFullscreen();
  };

  engine.onPlayStateChange = (playing) => {
    playIcon.style.display = playing ? 'none' : 'block';
    pauseIcon.style.display = playing ? 'block' : 'none';
    syncAudioPlayback(playing);
  };

  engine.onTimeUpdate = (cur, tot) => {
    const val = tot > 0 ? Math.round((cur / tot) * 1000) : 0;
    scrubber.value = val;
    timeLabel.textContent = `${formatShort(cur)} / ${formatShort(tot)}`;
    if (isFullscreen) {
      fsScrubber.value = val;
      fsTimeLabel.textContent = formatShort(cur);
    }
    const activeInfo = engine.getSceneAtTime(cur);
    if (activeInfo && activeInfo.index !== selectedIdx) {
      selectedIdx = activeInfo.index;
      renderTimeline(true);
      populateSceneEditor();
    }
  };

  function getSceneStartTime(idx) {
    let t = 0;
    for (let i = 0; i < idx && i < project.scenes.length; i++) {
      t += Math.max(0.5, Number(project.scenes[i].duration) || 3);
    }
    return t;
  }

  function renderTimeline(scrollActiveIntoView) {
    sceneStrip.innerHTML = '';
    sceneCounterBadge.textContent = `${selectedIdx + 1} / ${project.scenes.length}`;
    project.scenes.forEach((sc, idx) => {
      const btn = document.createElement('button');
      btn.className = 'scene-pill' + (idx === selectedIdx ? ' active' : '');
      const has2D = sc.customDraw && sc.customDraw.trim().length > 0;
      const hasImg = !!engine.images[sc.id];
      const tag = has2D ? '2D' : (hasImg ? 'IMG' : 'BG');
      btn.innerHTML = `
        <div class="scene-pill-top">
          <span>#${idx + 1} ${tag}</span>
          <span>${Number(sc.duration || 3).toFixed(1)}s</span>
        </div>
        <div class="scene-pill-text">${(sc.caption || 'Scene ' + (idx + 1)).replace(/</g, '&lt;')}</div>
      `;
      btn.addEventListener('click', () => {
        selectedIdx = idx;
        engine.pause();
        engine.seek(getSceneStartTime(idx) + 0.05);
        renderTimeline(false);
        populateSceneEditor();
      });
      sceneStrip.appendChild(btn);
      if (scrollActiveIntoView && idx === selectedIdx && btn.scrollIntoView) {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      }
    });
  }

  function populateSceneEditor() {
    const sc = project.scenes[selectedIdx];
    if (!sc) return;
    document.getElementById('sceneCaption').value = sc.caption || '';
    document.getElementById('sceneHighlight').value = Array.isArray(sc.highlightWords) ? sc.highlightWords.join(', ') : '';
    document.getElementById('sceneBadge').value = sc.badge || '';
    document.getElementById('sceneDuration').value = sc.duration || 4;
    document.getElementById('sceneTransition').value = sc.transition || 'crossfade';
    document.getElementById('sceneCaptionStyle').value = sc.captionStyle || project.captionStyle || 'top_highlight';
    document.getElementById('sceneBgStyle').value = sc.bgStyle || 'toon_night';
    document.getElementById('sceneMotion').value = sc.motion || 'zoom_in';
    document.getElementById('sceneCustomDraw').value = sc.customDraw || '';
  }

  function syncAccentSwatches(hex) {
    const lower = String(hex || '#fbbf24').toLowerCase();
    document.getElementById('brandAccentPicker').value = /^#[0-9a-f]{6}$/.test(lower) ? lower : '#fbbf24';
    document.querySelectorAll('#accentSwatches .swatch').forEach((s) => {
      s.classList.toggle('active', s.dataset.color.toLowerCase() === lower);
    });
  }

  function populateProjectControls() {
    aspectToggleBtn.textContent = project.aspect || '9:16';
    document.getElementById('brandAspectSelect').value = project.aspect || '9:16';
    document.getElementById('brandTitleInput').value = project.title || '';
    document.getElementById('brandHandleInput').value = project.brandHandle || '';
    syncAccentSwatches(project.accentColor || '#fbbf24');

    const fx = project.effects || {};
    document.getElementById('fxParticles').value = fx.particles || 'none';
    document.getElementById('fxVignette').checked = fx.vignette !== false;
    document.getElementById('fxGrain').checked = !!fx.grain;
    document.getElementById('fxGlow').checked = fx.glowCaptions !== false;
    document.getElementById('fxProgress').checked = !!fx.progressBar;

    document.getElementById('jsonCodeArea').value = JSON.stringify(project, null, 2);
  }

  function refreshAll(seekStart) {
    engine.setProject(project);
    if (seekStart) engine.seek(0);
    else engine.renderFrame(engine.currentTime);
    timeLabel.textContent = `${formatShort(engine.currentTime)} / ${formatShort(engine.getTotalDuration())}`;
    renderTimeline(false);
    populateSceneEditor();
    populateProjectControls();
  }

  // =========================================================================
  // EVENTS
  // =========================================================================
  document.getElementById('undoBtn').addEventListener('click', () => {
    if (!undoStack.length) return;
    redoStack.push({ project: clone(project), selectedIdx });
    const prev = undoStack.pop();
    project = prev.project;
    selectedIdx = Math.min(prev.selectedIdx, project.scenes.length - 1);
    engine.compiledCache.clear();
    updateHistoryButtons();
    scheduleAutosave();
    refreshAll(false);
    showToast('Undo');
  });

  document.getElementById('redoBtn').addEventListener('click', () => {
    if (!redoStack.length) return;
    undoStack.push({ project: clone(project), selectedIdx });
    const next = redoStack.pop();
    project = next.project;
    selectedIdx = Math.min(next.selectedIdx, project.scenes.length - 1);
    engine.compiledCache.clear();
    updateHistoryButtons();
    scheduleAutosave();
    refreshAll(false);
    showToast('Redo');
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
      if (btn.dataset.tab === 'import') {
        document.getElementById('jsonCodeArea').value = JSON.stringify(project, null, 2);
      }
    });
  });

  document.querySelectorAll('.preset-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const key = chip.dataset.preset;
      if (!PRESETS[key]) return;
      document.querySelectorAll('.preset-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      engine.pause();
      pushHistory();
      project = clone(PRESETS[key]);
      selectedIdx = 0;
      refreshAll(true);
      showToast('Loaded: ' + project.title);
    });
  });

  aspectToggleBtn.addEventListener('click', () => {
    pushHistory();
    project.aspect = project.aspect === '9:16' ? '16:9' : '9:16';
    refreshAll(false);
    showToast('Aspect: ' + project.aspect);
  });

  function togglePlay() {
    if (engine.isPlaying) engine.pause();
    else engine.play();
  }
  document.getElementById('playPauseBtn').addEventListener('click', togglePlay);
  document.getElementById('fsPlayBtn').addEventListener('click', togglePlay);

  function handleScrub(val) {
    engine.pause();
    const t = (Number(val) / 1000) * engine.getTotalDuration();
    engine.seek(t);
  }
  scrubber.addEventListener('input', (e) => handleScrub(e.target.value));
  fsScrubber.addEventListener('input', (e) => handleScrub(e.target.value));

  const fsModal = document.getElementById('fsModal');
  document.getElementById('fsPreviewBtn').addEventListener('click', () => {
    isFullscreen = true;
    fsModal.classList.add('open');
    fsScrubber.value = scrubber.value;
    fsTimeLabel.textContent = formatShort(engine.currentTime);
    mirrorToFullscreen();
  });
  document.getElementById('closeFsBtn').addEventListener('click', () => {
    isFullscreen = false;
    fsModal.classList.remove('open');
  });

  // Scene Controls
  document.getElementById('addSceneBtn').addEventListener('click', () => {
    pushHistory();
    const id = 's' + (Date.now() % 100000);
    project.scenes.push({
      id,
      duration: 4,
      transition: 'crossfade',
      captionStyle: project.captionStyle || 'top_highlight',
      bgStyle: 'toon_night',
      caption: '',
      highlightWords: []
    });
    selectedIdx = project.scenes.length - 1;
    refreshAll(false);
    engine.seek(getSceneStartTime(selectedIdx) + 0.05);
    showToast('Scene added');
  });

  document.getElementById('moveLeftBtn').addEventListener('click', () => {
    if (selectedIdx <= 0) return;
    pushHistory();
    const tmp = project.scenes[selectedIdx - 1];
    project.scenes[selectedIdx - 1] = project.scenes[selectedIdx];
    project.scenes[selectedIdx] = tmp;
    selectedIdx--;
    refreshAll(false);
    engine.seek(getSceneStartTime(selectedIdx) + 0.05);
    showToast('Moved left');
  });

  document.getElementById('moveRightBtn').addEventListener('click', () => {
    if (selectedIdx >= project.scenes.length - 1) return;
    pushHistory();
    const tmp = project.scenes[selectedIdx + 1];
    project.scenes[selectedIdx + 1] = project.scenes[selectedIdx];
    project.scenes[selectedIdx] = tmp;
    selectedIdx++;
    refreshAll(false);
    engine.seek(getSceneStartTime(selectedIdx) + 0.05);
    showToast('Moved right');
  });

  let typingTimer = null;
  function onSceneTextChange(fn) {
    fn();
    scheduleRedraw();
    renderTimeline(false);
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => scheduleAutosave(), 300);
  }

  document.getElementById('sceneCaption').addEventListener('input', (e) => {
    onSceneTextChange(() => { project.scenes[selectedIdx].caption = e.target.value; });
  });
  document.getElementById('sceneHighlight').addEventListener('input', (e) => {
    onSceneTextChange(() => {
      project.scenes[selectedIdx].highlightWords = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
    });
  });
  document.getElementById('sceneBadge').addEventListener('input', (e) => {
    onSceneTextChange(() => { project.scenes[selectedIdx].badge = e.target.value; });
  });

  document.getElementById('sceneDuration').addEventListener('change', (e) => {
    pushHistory();
    project.scenes[selectedIdx].duration = Math.max(0.5, Number(e.target.value) || 3);
    refreshAll(false);
  });
  document.getElementById('sceneTransition').addEventListener('change', (e) => {
    pushHistory();
    project.scenes[selectedIdx].transition = e.target.value;
    scheduleRedraw();
  });
  document.getElementById('sceneCaptionStyle').addEventListener('change', (e) => {
    pushHistory();
    project.scenes[selectedIdx].captionStyle = e.target.value;
    scheduleRedraw();
  });
  document.getElementById('sceneBgStyle').addEventListener('change', (e) => {
    pushHistory();
    project.scenes[selectedIdx].bgStyle = e.target.value;
    scheduleRedraw();
  });
  document.getElementById('sceneMotion').addEventListener('change', (e) => {
    pushHistory();
    project.scenes[selectedIdx].motion = e.target.value;
    scheduleRedraw();
  });

  document.getElementById('applyCustomDrawBtn').addEventListener('click', () => {
    pushHistory();
    project.scenes[selectedIdx].customDraw = document.getElementById('sceneCustomDraw').value;
    engine.compiledCache.clear();
    scheduleRedraw();
    renderTimeline(false);
    showToast('2D script applied');
  });

  document.getElementById('clearCustomDrawBtn').addEventListener('click', () => {
    pushHistory();
    project.scenes[selectedIdx].customDraw = '';
    document.getElementById('sceneCustomDraw').value = '';
    scheduleRedraw();
    renderTimeline(false);
    showToast('Script cleared');
  });

  document.getElementById('dupSceneBtn').addEventListener('click', () => {
    pushHistory();
    const copy = clone(project.scenes[selectedIdx]);
    copy.id = 's' + (Date.now() % 100000);
    project.scenes.splice(selectedIdx + 1, 0, copy);
    selectedIdx++;
    refreshAll(false);
    showToast('Scene duplicated');
  });

  document.getElementById('delSceneBtn').addEventListener('click', () => {
    if (project.scenes.length <= 1) {
      showToast('At least 1 scene required');
      return;
    }
    pushHistory();
    const removed = project.scenes.splice(selectedIdx, 1)[0];
    if (removed && sceneImgUrls[removed.id]) {
      URL.revokeObjectURL(sceneImgUrls[removed.id]);
      delete sceneImgUrls[removed.id];
      delete engine.images[removed.id];
    }
    selectedIdx = Math.max(0, selectedIdx - 1);
    refreshAll(true);
    showToast('Scene deleted');
  });

  // Scene Photo
  const sceneImgInput = document.getElementById('sceneImgInput');
  document.getElementById('uploadSceneImgBtn').addEventListener('click', () => sceneImgInput.click());
  sceneImgInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const sc = project.scenes[selectedIdx];
    if (sceneImgUrls[sc.id]) URL.revokeObjectURL(sceneImgUrls[sc.id]);
    const url = URL.createObjectURL(file);
    sceneImgUrls[sc.id] = url;
    const img = new Image();
    img.onload = () => {
      pushHistory();
      engine.images[sc.id] = img;
      sc.customDraw = '';
      document.getElementById('sceneCustomDraw').value = '';
      scheduleRedraw();
      renderTimeline(false);
      showToast('Photo attached');
    };
    img.src = url;
    sceneImgInput.value = '';
  });

  document.getElementById('clearSceneImgBtn').addEventListener('click', () => {
    const sc = project.scenes[selectedIdx];
    if (sceneImgUrls[sc.id]) {
      URL.revokeObjectURL(sceneImgUrls[sc.id]);
      delete sceneImgUrls[sc.id];
    }
    delete engine.images[sc.id];
    scheduleRedraw();
    renderTimeline(false);
    showToast('Photo removed');
  });

  // 2-Track Audio
  const voiceInput = document.getElementById('voiceInput');
  document.getElementById('uploadVoiceBtn').addEventListener('click', () => voiceInput.click());
  async function loadVoiceFromBuffer(buf, name) {
    if (voiceAudioEl) voiceAudioEl.pause();
    if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    voiceArrayBuffer = buf;
    voiceUrl = URL.createObjectURL(new Blob([buf]));
    voiceAudioEl = new Audio(voiceUrl);
    await new Promise((res) => {
      voiceAudioEl.onloadedmetadata = () => {
        voiceDuration = voiceAudioEl.duration || 0;
        res();
      };
      voiceAudioEl.onerror = res;
    });
    const st = document.getElementById('voiceStatus');
    st.textContent = `${name.slice(0, 14)} (${voiceDuration.toFixed(1)}s)`;
    st.classList.add('loaded');
    updateAudioMiniBadge();
  }

  voiceInput.addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    await loadVoiceFromBuffer(await f.arrayBuffer(), f.name);
    showToast('Voiceover loaded');
    voiceInput.value = '';
  });

  document.getElementById('syncVoiceBtn').addEventListener('click', () => {
    if (!voiceDuration || voiceDuration <= 0) {
      showToast('Upload voiceover first');
      return;
    }
    pushHistory();
    const perScene = Number((voiceDuration / project.scenes.length).toFixed(2));
    project.scenes.forEach(s => { s.duration = Math.max(0.8, perScene); });
    refreshAll(true);
    showToast(`Synced to ${voiceDuration.toFixed(1)}s`);
  });

  document.getElementById('clearVoiceBtn').addEventListener('click', () => {
    if (voiceAudioEl) voiceAudioEl.pause();
    if (voiceUrl) { URL.revokeObjectURL(voiceUrl); voiceUrl = null; }
    voiceAudioEl = null;
    voiceArrayBuffer = null;
    voiceDuration = 0;
    const st = document.getElementById('voiceStatus');
    st.textContent = 'No audio';
    st.classList.remove('loaded');
    updateAudioMiniBadge();
    showToast('Voiceover cleared');
  });

  document.getElementById('voiceVolSlider').addEventListener('input', (e) => {
    const val = Number(e.target.value);
    voiceVolume = val / 100;
    document.getElementById('voiceVolLabel').textContent = val + '%';
    if (voiceAudioEl) voiceAudioEl.volume = Math.min(1, voiceVolume);
  });

  const bgmInput = document.getElementById('bgmInput');
  document.getElementById('uploadBgmBtn').addEventListener('click', () => bgmInput.click());
  async function loadBgmFromBuffer(buf, name) {
    if (bgmAudioEl) bgmAudioEl.pause();
    if (bgmUrl) URL.revokeObjectURL(bgmUrl);
    bgmArrayBuffer = buf;
    bgmUrl = URL.createObjectURL(new Blob([buf]));
    bgmAudioEl = new Audio(bgmUrl);
    bgmAudioEl.loop = bgmLoop;
    const st = document.getElementById('bgmStatus');
    st.textContent = name.slice(0, 16);
    st.classList.add('loaded');
    updateAudioMiniBadge();
  }

  bgmInput.addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    await loadBgmFromBuffer(await f.arrayBuffer(), f.name);
    showToast('BGM loaded');
    bgmInput.value = '';
  });

  document.getElementById('clearBgmBtn').addEventListener('click', () => {
    if (bgmAudioEl) bgmAudioEl.pause();
    if (bgmUrl) { URL.revokeObjectURL(bgmUrl); bgmUrl = null; }
    bgmAudioEl = null;
    bgmArrayBuffer = null;
    const st = document.getElementById('bgmStatus');
    st.textContent = 'No BGM';
    st.classList.remove('loaded');
    updateAudioMiniBadge();
    showToast('BGM cleared');
  });

  document.getElementById('bgmVolSlider').addEventListener('input', (e) => {
    const val = Number(e.target.value);
    bgmVolume = val / 100;
    document.getElementById('bgmVolLabel').textContent = val + '%';
    if (bgmAudioEl) bgmAudioEl.volume = Math.min(1, bgmVolume);
  });

  document.getElementById('bgmLoopCheck').addEventListener('change', (e) => {
    bgmLoop = e.target.checked;
    if (bgmAudioEl) bgmAudioEl.loop = bgmLoop;
  });

  // Effects
  ['fxParticles', 'fxVignette', 'fxGrain', 'fxGlow', 'fxProgress'].forEach((id) => {
    document.getElementById(id).addEventListener('change', () => {
      pushHistory();
      project.effects = {
        particles: document.getElementById('fxParticles').value,
        vignette: document.getElementById('fxVignette').checked,
        grain: document.getElementById('fxGrain').checked,
        glowCaptions: document.getElementById('fxGlow').checked,
        progressBar: document.getElementById('fxProgress').checked
      };
      scheduleRedraw();
    });
  });

  // Brand
  document.getElementById('brandTitleInput').addEventListener('input', (e) => {
    project.title = e.target.value;
    scheduleAutosave();
  });
  document.getElementById('brandHandleInput').addEventListener('input', (e) => {
    project.brandHandle = e.target.value;
    scheduleRedraw();
    scheduleAutosave();
  });
  document.getElementById('brandAspectSelect').addEventListener('change', (e) => {
    pushHistory();
    project.aspect = e.target.value;
    refreshAll(false);
  });
  document.querySelectorAll('#accentSwatches .swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      pushHistory();
      project.accentColor = sw.dataset.color;
      syncAccentSwatches(project.accentColor);
      scheduleRedraw();
    });
  });
  document.getElementById('brandAccentPicker').addEventListener('input', (e) => {
    project.accentColor = e.target.value;
    syncAccentSwatches(project.accentColor);
    scheduleRedraw();
    scheduleAutosave();
  });

  document.getElementById('resetAutosaveBtn').addEventListener('click', () => {
    try { localStorage.removeItem(AUTOSAVE_KEY); } catch (_) {}
    pushHistory();
    project = clone(PRESETS.toon_sabr);
    selectedIdx = 0;
    refreshAll(true);
    showToast('Project reset');
  });

  // JSON
  document.getElementById('applyJsonBtn').addEventListener('click', () => {
    try {
      const parsed = JSON.parse(document.getElementById('jsonCodeArea').value);
      if (!parsed || !Array.isArray(parsed.scenes) || !parsed.scenes.length) {
        throw new Error('JSON needs a non-empty scenes array.');
      }
      engine.pause();
      pushHistory();
      project = parsed;
      selectedIdx = 0;
      engine.compiledCache.clear();
      refreshAll(true);
      showToast('JSON applied');
    } catch (err) {
      showToast('Invalid JSON: ' + err.message);
    }
  });

  document.getElementById('copyJsonBtn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(project, null, 2));
      showToast('JSON copied');
    } catch (_) {
      showToast('Select & copy JSON manually');
    }
  });

  document.getElementById('formatJsonBtn').addEventListener('click', () => {
    try {
      const el = document.getElementById('jsonCodeArea');
      el.value = JSON.stringify(JSON.parse(el.value), null, 2);
    } catch (err) {
      showToast('Invalid JSON: ' + err.message);
    }
  });

  // 1-Tap Project .ZIP Import (from Topbar OR Code/ZIP Tab)
  async function imageToPngBytes(img) {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || img.width;
    c.height = img.naturalHeight || img.height;
    c.getContext('2d').drawImage(img, 0, 0);
    const blob = await new Promise(res => c.toBlob(res, 'image/png'));
    return new Uint8Array(await blob.arrayBuffer());
  }

  const zipInput = document.getElementById('zipInput');
  document.getElementById('importZipBtn').addEventListener('click', () => zipInput.click());
  document.getElementById('quickZipBtn').addEventListener('click', () => zipInput.click());

  zipInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    showToast('Loading project ZIP...');
    try {
      const rawFiles = await global.AnRuZip.unzip(await file.arrayBuffer());
      const files = Array.isArray(rawFiles)
        ? Object.fromEntries(rawFiles.map(item => [item.name, item.data]))
        : rawFiles;
      const jsonKey = Object.keys(files).find(k => k.toLowerCase().endsWith('project.json'));
      if (!jsonKey) throw new Error('project.json missing');
      const parsed = JSON.parse(new TextDecoder('utf-8').decode(files[jsonKey]));
      if (!Array.isArray(parsed.scenes) || !parsed.scenes.length) throw new Error('No scenes found');

      engine.pause();
      pushHistory();
      Object.values(sceneImgUrls).forEach(u => URL.revokeObjectURL(u));
      for (const k of Object.keys(sceneImgUrls)) delete sceneImgUrls[k];
      engine.images = {};
      project = parsed;
      selectedIdx = 0;

      for (const [path, u8] of Object.entries(files)) {
        const base = path.toLowerCase().split('/').pop();
        if (base.startsWith('voiceover.') || base.startsWith('voice.')) {
          await loadVoiceFromBuffer(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength), base);
        } else if (base.startsWith('bgm.') || base.startsWith('music.')) {
          await loadBgmFromBuffer(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength), base);
        } else if (/\.(png|jpg|jpeg|webp)$/.test(base)) {
          const id = base.replace(/\.(png|jpg|jpeg|webp)$/, '');
          const url = URL.createObjectURL(new Blob([u8]));
          sceneImgUrls[id] = url;
          const img = new Image();
          await new Promise((res) => { img.onload = res; img.onerror = res; img.src = url; });
          engine.images[id] = img;
        }
      }
      refreshAll(true);
      showToast(`Imported ${project.scenes.length} scenes!`);
    } catch (err) {
      showToast('ZIP Import failed: ' + err.message);
    }
    zipInput.value = '';
  });

  document.getElementById('exportZipBtn').addEventListener('click', async () => {
    try {
      const entries = [
        { name: 'project.json', data: new TextEncoder().encode(JSON.stringify(project, null, 2)) }
      ];
      for (const sc of project.scenes) {
        const img = engine.images[sc.id];
        if (img && img.complete && img.naturalWidth > 0) {
          entries.push({ name: `${sc.id}.png`, data: await imageToPngBytes(img) });
        }
      }
      if (voiceArrayBuffer) entries.push({ name: 'voiceover.mp3', data: new Uint8Array(voiceArrayBuffer) });
      if (bgmArrayBuffer) entries.push({ name: 'bgm.mp3', data: new Uint8Array(bgmArrayBuffer) });
      const blob = global.AnRuZip.createZip(entries);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = (project.title || 'anru-project').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.zip';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast('Project ZIP saved');
    } catch (err) {
      showToast('ZIP Save failed: ' + err.message);
    }
  });

  // =========================================================================
  // PRO EXPORT SHEET (720p/1080p, MP4/WebM, Duration Patched, Share + Save)
  // =========================================================================
  const exportModal = document.getElementById('exportModal');
  const exportConfigView = document.getElementById('exportConfigView');
  const exportProgressView = document.getElementById('exportProgressView');
  const exportDoneView = document.getElementById('exportDoneView');
  const exportMetaBadge = document.getElementById('exportMetaBadge');
  const exportProgressFill = document.getElementById('exportProgressFill');
  const exportStatusText = document.getElementById('exportStatusText');
  const exportDoneText = document.getElementById('exportDoneText');
  const shareVideoBtn = document.getElementById('shareVideoBtn');

  function showExportStep(step) {
    exportConfigView.style.display = step === 'config' ? 'flex' : 'none';
    exportProgressView.style.display = step === 'progress' ? 'flex' : 'none';
    exportDoneView.style.display = step === 'done' ? 'flex' : 'none';
  }

  document.getElementById('exportBtn').addEventListener('click', () => {
    engine.pause();
    const dur = engine.getTotalDuration().toFixed(1);
    exportMetaBadge.textContent = `${project.aspect} • ${dur}s`;
    showExportStep('config');
    exportModal.classList.add('open');
  });

  document.getElementById('closeExportBtn').addEventListener('click', () => {
    exportModal.classList.remove('open');
  });

  document.getElementById('closeDoneBtn').addEventListener('click', () => {
    exportModal.classList.remove('open');
  });

  document.getElementById('startExportBtn').addEventListener('click', async () => {
    const quality = document.getElementById('exportQualitySelect').value;
    const format = document.getElementById('exportFormatSelect').value;
    showExportStep('progress');
    exportProgressFill.style.width = '0%';
    exportStatusText.textContent = `Exporting ${project.aspect} ${quality} ${format.toUpperCase()}...`;

    try {
      const res = await exporter.exportVideo({
        quality,
        format,
        fps: 30,
        voiceArrayBuffer,
        voiceVolume,
        bgmArrayBuffer,
        bgmVolume,
        bgmLoop,
        onProgress: (ratio, cur, tot) => {
          const pct = Math.min(100, Math.round(ratio * 100));
          exportProgressFill.style.width = pct + '%';
          exportStatusText.textContent = `Rendering ${pct}% (${cur.toFixed(1)}s / ${tot.toFixed(1)}s)`;
        }
      });

      if (res && res.blob) {
        const slug = (project.title || 'anru-video').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const filename = `${slug}-${quality}.${res.ext}`;
        lastExported = { blob: res.blob, filename, ext: res.ext };
        exportDoneText.textContent = `Ready: ${filename} (${res.duration.toFixed(1)}s)`;
        shareVideoBtn.style.display = (navigator.canShare && navigator.share) ? 'inline-flex' : 'none';
        showExportStep('done');
        triggerVideoDownload();
      } else {
        exportModal.classList.remove('open');
      }
    } catch (err) {
      exportModal.classList.remove('open');
      showToast('Export failed: ' + err.message);
    }
  });

  function triggerVideoDownload() {
    if (!lastExported) return;
    const url = URL.createObjectURL(lastExported.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = lastExported.filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 6000);
    showToast('Saved to downloads');
  }

  document.getElementById('downloadVideoBtn').addEventListener('click', triggerVideoDownload);

  shareVideoBtn.addEventListener('click', async () => {
    if (!lastExported) return;
    try {
      const file = new File([lastExported.blob], lastExported.filename, { type: lastExported.blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: project.title || 'AnRu Motion Video' });
      } else {
        triggerVideoDownload();
      }
    } catch (_) {}
  });

  document.getElementById('cancelExportBtn').addEventListener('click', () => {
    exporter.cancel();
    exportModal.classList.remove('open');
    showToast('Export cancelled');
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  updateHistoryButtons();
  updateAudioMiniBadge();
  refreshAll(true);
})(window);
