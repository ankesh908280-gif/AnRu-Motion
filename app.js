(function () {
  'use strict';

  const PRESETS = {
    shayari_petals: {
      meta: {
        title: "Raat Aur Sapne",
        fps: 30,
        watermark: "@anru.dev",
        accentColor: "#fbbf24",
        textColor: "#f8fafc",
        overlays: {
          particles: "petals",
          vignette: true,
          grain: true,
          glowCaptions: true,
          progressBar: true
        }
      },
      scenes: [
        {
          id: "scene_1",
          duration: 3.5,
          style: "shayari_2d",
          bgTheme: "moon_night",
          motif: "open_door_wait",
          motion: "float",
          transition: "fade",
          hookBadge: "राही बेनाम",
          text: "खामोशी में भी एक शोर होता है,",
          captionStyle: "shayari_card",
          captionPosition: "bottom"
        },
        {
          id: "scene_2",
          duration: 3.8,
          style: "shayari_2d",
          bgTheme: "sunset_glow",
          motif: "two_apart",
          motion: "zoom_in",
          transition: "fade",
          hookBadge: "दर्द-ए-शब",
          text: "जब सपने बड़े हों और वक्त कमज़ोर होता है।",
          captionStyle: "karaoke",
          captionPosition: "bottom"
        },
        {
          id: "scene_3",
          duration: 4.0,
          style: "shayari_2d",
          bgTheme: "aurora_dark",
          motif: "souls_merge",
          motion: "zoom_out",
          transition: "fade",
          hookBadge: "ख़ामोश मुसाफ़िर",
          text: "रुकना मत ऐ मुसाफ़िर, सबसे सुंदर सवेरा घनी रात के बाद ही होता है।",
          captionStyle: "karaoke",
          captionPosition: "bottom"
        }
      ]
    },
    viral_hinglish: {
      meta: {
        title: "Phone Se Video Engine",
        fps: 30,
        watermark: "@anru.dev",
        accentColor: "#facc15",
        textColor: "#ffffff",
        overlays: {
          particles: "dust",
          vignette: true,
          grain: false,
          glowCaptions: false,
          progressBar: true
        }
      },
      scenes: [
        {
          id: "scene_1",
          duration: 3.0,
          style: "photo_motion",
          bgTheme: "neon_grid",
          motif: "waveform",
          motion: "zoom_in",
          transition: "fade",
          hookBadge: "NO LAPTOP NEEDED",
          text: "Laptop nahi hai? Koi baat nahi!",
          captionStyle: "karaoke",
          captionPosition: "center"
        },
        {
          id: "scene_2",
          duration: 3.4,
          style: "photo_motion",
          bgTheme: "aurora_dark",
          motif: "rings",
          motion: "pan_right",
          transition: "flash",
          hookBadge: "ANRU MOTION",
          text: "Sirf Android phone se apna khud ka HD video banao.",
          captionStyle: "karaoke",
          captionPosition: "bottom"
        },
        {
          id: "scene_3",
          duration: 3.2,
          style: "photo_motion",
          bgTheme: "sunset_glow",
          motif: "none",
          motion: "shake",
          transition: "zoom_cut",
          hookBadge: "100% OFFLINE",
          text: "Na subscription, na watermark — sidha HD export!",
          captionStyle: "bold_pop",
          captionPosition: "center"
        }
      ]
    },
    coding_neon: {
      meta: {
        title: "Developer Mindset",
        fps: 30,
        watermark: "@anru.dev",
        accentColor: "#38bdf8",
        textColor: "#ffffff",
        overlays: {
          particles: "sparks",
          vignette: true,
          grain: false,
          glowCaptions: true,
          progressBar: true
        }
      },
      scenes: [
        {
          id: "scene_1",
          duration: 2.8,
          style: "shayari_2d",
          bgTheme: "neon_grid",
          motif: "code_rain",
          motion: "zoom_in",
          transition: "zoom_cut",
          hookBadge: "DEV RULE #1",
          text: "Wait mat karo perfect setup ka.",
          captionStyle: "bold_pop",
          captionPosition: "center"
        },
        {
          id: "scene_2",
          duration: 3.2,
          style: "shayari_2d",
          bgTheme: "minimal_dark",
          motif: "waveform",
          motion: "pan_left",
          transition: "flash",
          hookBadge: "BUILD DAILY",
          text: "Jo tool haath me hai, usi se apna future code karo.",
          captionStyle: "typewriter",
          captionPosition: "center"
        }
      ]
    }
  };

  const AI_PROMPT = `Generate a valid JSON scene script for AnRu Motion (9:16 vertical Reel).
Schema:
{
  "meta": {
    "title": "Short Title",
    "fps": 30,
    "watermark": "@anru.dev",
    "accentColor": "#fbbf24",
    "textColor": "#ffffff",
    "overlays": {
      "particles": "petals | rain | dust | sparks | stars | snow | none",
      "vignette": true,
      "grain": false,
      "glowCaptions": true,
      "progressBar": true
    }
  },
  "scenes": [
    {
      "id": "scene_1",
      "duration": 3.5,
      "style": "photo_motion | shayari_2d",
      "bgTheme": "moon_night | sunset_glow | neon_grid | aurora_dark | minimal_dark",
      "motif": "none | moon | heart_pulse | waveform | code_rain | rings",
      "motion": "zoom_in | zoom_out | pan_left | pan_right | shake | float",
      "transition": "fade | flash | slide_up | zoom_cut | none",
      "hookBadge": "SHORT TAG",
      "text": "Caption text in Hindi or Hinglish",
      "captionStyle": "karaoke | bold_pop | fade_up | typewriter",
      "captionPosition": "bottom | center | top"
    }
  ]
}`;

  const state = {
    project: JSON.parse(JSON.stringify(PRESETS.shayari_petals)),
    selectedSceneIndex: 0,
    sceneImages: new Map(), // sceneId -> { img, url, file, name }
    audio: { name: '', buffer: null, rawBytes: null, duration: 0, volume: 1 },
    audioCtx: null,
    activeAudioSource: null,
    activeGainNode: null,
    playback: { isPlaying: false, currentTime: 0, totalDuration: 0, rafId: null, lastFrameTs: 0 },
    resolution: '720x1280'
  };

  const exporter = window.AnRuExporter.createExporter();

  // DOM Elements
  const canvas = document.getElementById('previewCanvas');
  const ctx = canvas.getContext('2d');
  const projectTitleSub = document.getElementById('projectTitleSub');
  const quickResBtn = document.getElementById('quickResBtn');
  const openExportBtn = document.getElementById('openExportBtn');
  const sceneCounterPill = document.getElementById('sceneCounterPill');
  const recBadge = document.getElementById('recBadge');
  const timeCurrent = document.getElementById('timeCurrent');
  const timeTotal = document.getElementById('timeTotal');
  const timelineSlider = document.getElementById('timelineSlider');
  const prevSceneBtn = document.getElementById('prevSceneBtn');
  const nextSceneBtn = document.getElementById('nextSceneBtn');
  const restartBtn = document.getElementById('restartBtn');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const playIconSvg = document.getElementById('playIconSvg');
  const pauseIconSvg = document.getElementById('pauseIconSvg');
  const playPauseText = document.getElementById('playPauseText');

  const sceneStrip = document.getElementById('sceneStrip');
  const addSceneBtn = document.getElementById('addSceneBtn');
  const bulkImageBtn = document.getElementById('bulkImageBtn');
  const audioTrackBar = document.getElementById('audioTrackBar');
  const audioTrackLabel = document.getElementById('audioTrackLabel');
  const quickAudioBtn = document.getElementById('quickAudioBtn');

  // Scene Inspector
  const editingSceneTitle = document.getElementById('editingSceneTitle');
  const editingScenePhotoStatus = document.getElementById('editingScenePhotoStatus');
  const sceneUploadPhotoBtn = document.getElementById('sceneUploadPhotoBtn');
  const sceneRemovePhotoBtn = document.getElementById('sceneRemovePhotoBtn');
  const deleteSceneBtn = document.getElementById('deleteSceneBtn');
  const scText = document.getElementById('scText');
  const scBadge = document.getElementById('scBadge');
  const scDuration = document.getElementById('scDuration');
  const scMotion = document.getElementById('scMotion');
  const scTransition = document.getElementById('scTransition');
  const scCaptionStyle = document.getElementById('scCaptionStyle');
  const scCaptionPos = document.getElementById('scCaptionPos');
  const scBgTheme = document.getElementById('scBgTheme');
  const scMotif = document.getElementById('scMotif');

  // Effects
  const swVignette = document.getElementById('swVignette');
  const swGlow = document.getElementById('swGlow');
  const swGrain = document.getElementById('swGrain');
  const swProgress = document.getElementById('swProgress');

  // Audio
  const uploadAudioBtn = document.getElementById('uploadAudioBtn');
  const syncAudioBtn = document.getElementById('syncAudioBtn');
  const removeAudioBtn = document.getElementById('removeAudioBtn');
  const audioSettingsCard = document.getElementById('audioSettingsCard');
  const audioVolSlider = document.getElementById('audioVolSlider');
  const audioVolLabel = document.getElementById('audioVolLabel');

  // Import / ZIP / JSON
  const importZipBtn = document.getElementById('importZipBtn');
  const exportZipBtn = document.getElementById('exportZipBtn');
  const presetSelect = document.getElementById('presetSelect');
  const loadPresetBtn = document.getElementById('loadPresetBtn');
  const jsonEditor = document.getElementById('jsonEditor');
  const jsonErrorBox = document.getElementById('jsonErrorBox');
  const applyJsonBtn = document.getElementById('applyJsonBtn');
  const formatJsonBtn = document.getElementById('formatJsonBtn');
  const copyJsonBtn = document.getElementById('copyJsonBtn');
  const copyPromptBtn = document.getElementById('copyPromptBtn');

  // Brand
  const metaTitle = document.getElementById('metaTitle');
  const metaWatermark = document.getElementById('metaWatermark');
  const customAccentInput = document.getElementById('customAccentInput');
  const metaTextColor = document.getElementById('metaTextColor');
  const metaFps = document.getElementById('metaFps');

  // Export Modal
  const exportModal = document.getElementById('exportModal');
  const closeExportBtn = document.getElementById('closeExportBtn');
  const exportResSelect = document.getElementById('exportResSelect');
  const exportBitrateSelect = document.getElementById('exportBitrateSelect');
  const startExportBtn = document.getElementById('startExportBtn');
  const cancelExportBtn = document.getElementById('cancelExportBtn');
  const exportProgressBox = document.getElementById('exportProgressBox');
  const exportStatusLabel = document.getElementById('exportStatusLabel');
  const exportPctLabel = document.getElementById('exportPctLabel');
  const exportProgressFill = document.getElementById('exportProgressFill');
  const exportDownloadBanner = document.getElementById('exportDownloadBanner');
  const exportFileMeta = document.getElementById('exportFileMeta');
  const exportDownloadLink = document.getElementById('exportDownloadLink');

  // Inputs & Toast
  const singlePhotoInput = document.getElementById('singlePhotoInput');
  const bulkPhotoInput = document.getElementById('bulkPhotoInput');
  const audioInput = document.getElementById('audioInput');
  const zipImportInput = document.getElementById('zipImportInput');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  function formatTime(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const rem = (s % 60).toFixed(1).padStart(4, '0');
    return String(m).padStart(2, '0') + ':' + rem;
  }

  function copyToClipboard(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => fallbackCopy(text, msg));
    } else {
      fallbackCopy(text, msg);
    }
  }

  function fallbackCopy(text, msg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(msg); } catch (e) { showToast('Copy failed'); }
    document.body.removeChild(ta);
  }

  // Audio Helpers
  function ensureAudioContext() {
    if (!state.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) state.audioCtx = new Ctx();
    }
    if (state.audioCtx && state.audioCtx.state === 'suspended') {
      state.audioCtx.resume().catch(() => {});
    }
    return state.audioCtx;
  }

  function stopAudio() {
    if (state.activeAudioSource) {
      try { state.activeAudioSource.stop(); } catch (e) {}
      try { state.activeAudioSource.disconnect(); } catch (e) {}
      state.activeAudioSource = null;
    }
  }

  function startAudio(offsetSec, destNode) {
    stopAudio();
    if (!state.audio.buffer || offsetSec >= state.audio.buffer.duration) return;
    const actx = ensureAudioContext();
    if (!actx) return;
    const src = actx.createBufferSource();
    src.buffer = state.audio.buffer;
    const gain = actx.createGain();
    gain.gain.value = state.audio.volume;
    src.connect(gain);
    gain.connect(destNode || actx.destination);
    if (destNode) gain.connect(actx.destination);
    src.start(0, Math.max(0, offsetSec));
    state.activeAudioSource = src;
    state.activeGainNode = gain;
  }

  // Validation & Sync
  function validateProject(obj) {
    if (!obj || typeof obj !== 'object') return 'Root JSON must be an object.';
    if (!Array.isArray(obj.scenes) || obj.scenes.length === 0) return '"scenes" must be a non-empty array.';
    for (let i = 0; i < obj.scenes.length; i++) {
      const sc = obj.scenes[i];
      if (!sc || typeof sc !== 'object') return `Scene #${i + 1} is invalid.`;
      if (!sc.id) sc.id = `scene_${i + 1}`;
      const d = Number(sc.duration);
      sc.duration = (isNaN(d) || d <= 0) ? 3.0 : d;
      if (typeof sc.text !== 'string') sc.text = '';
    }
    if (!obj.meta || typeof obj.meta !== 'object') obj.meta = {};
    if (!obj.meta.overlays || typeof obj.meta.overlays !== 'object') {
      obj.meta.overlays = { particles: 'dust', vignette: true, grain: false, glowCaptions: false, progressBar: true };
    }
    return null;
  }

  function saveStateToStorage() {
    try { localStorage.setItem('anru_motion_project_v1', JSON.stringify(state.project)); } catch (e) {}
  }

  function syncAllUI(updateJsonText = true) {
    state.playback.totalDuration = window.AnRuEngine.computeTotalDuration(state.project);
    state.playback.currentTime = Math.min(state.playback.currentTime, state.playback.totalDuration);
    if (state.selectedSceneIndex >= state.project.scenes.length) {
      state.selectedSceneIndex = Math.max(0, state.project.scenes.length - 1);
    }

    timelineSlider.max = state.playback.totalDuration.toFixed(2);
    timeTotal.textContent = formatTime(state.playback.totalDuration);
    projectTitleSub.textContent = (state.project.meta && state.project.meta.title) || 'Offline 9:16 Studio';

    renderTimelineStrip();
    syncSceneInspector();
    syncEffectsPanel();
    syncBrandPanel();
    syncAudioUI();
    if (updateJsonText) jsonEditor.value = JSON.stringify(state.project, null, 2);

    renderCurrentFrame();
    saveStateToStorage();
  }

  function renderCurrentFrame() {
    const info = window.AnRuEngine.renderFrame(ctx, canvas, state.project, state.sceneImages, state.playback.currentTime);
    sceneCounterPill.textContent = `Scene ${info.activeIndex + 1} / ${info.totalScenes}`;
    timeCurrent.textContent = formatTime(info.clampedT);
    timelineSlider.value = info.clampedT.toFixed(2);
  }

  // Timeline Strip
  function renderTimelineStrip() {
    sceneStrip.innerHTML = '';
    const timeline = window.AnRuEngine.getSceneTimeline(state.project);
    timeline.forEach((item) => {
      const sc = item.scene;
      const chip = document.createElement('div');
      chip.className = 'scene-chip' + (item.index === state.selectedSceneIndex ? ' selected' : '');

      const thumb = document.createElement('div');
      thumb.className = 'scene-chip-thumb';
      const imgEntry = state.sceneImages.get(sc.id);
      if (imgEntry) {
        const img = document.createElement('img');
        img.src = imgEntry.url;
        img.alt = sc.id;
        thumb.appendChild(img);
      } else {
        thumb.innerHTML = `<svg class="ico" viewBox="0 0 24 24" style="opacity:0.45;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
      }

      const numBadge = document.createElement('span');
      numBadge.className = 'scene-chip-num';
      numBadge.textContent = '#' + (item.index + 1);
      thumb.appendChild(numBadge);

      const durBadge = document.createElement('span');
      durBadge.className = 'scene-chip-badge';
      durBadge.textContent = sc.duration.toFixed(1) + 's';
      thumb.appendChild(durBadge);

      const body = document.createElement('div');
      body.className = 'scene-chip-body';
      body.textContent = sc.text || sc.id;

      chip.appendChild(thumb);
      chip.appendChild(body);
      chip.addEventListener('click', () => {
        stopPlayback();
        state.selectedSceneIndex = item.index;
        state.playback.currentTime = item.start + 0.05;
        renderTimelineStrip();
        syncSceneInspector();
        renderCurrentFrame();
      });
      sceneStrip.appendChild(chip);
    });
  }

  function syncSceneInspector() {
    const sc = state.project.scenes[state.selectedSceneIndex];
    if (!sc) return;
    editingSceneTitle.textContent = `Editing Scene ${state.selectedSceneIndex + 1} (${sc.id})`;
    const imgEntry = state.sceneImages.get(sc.id);
    if (imgEntry) {
      editingScenePhotoStatus.textContent = `Photo: ${imgEntry.name}`;
      sceneRemovePhotoBtn.style.display = 'inline-flex';
    } else {
      editingScenePhotoStatus.textContent = 'Using 2D Procedural Background';
      sceneRemovePhotoBtn.style.display = 'none';
    }

    scText.value = sc.text || '';
    scBadge.value = sc.hookBadge || '';
    scDuration.value = sc.duration;
    scMotion.value = sc.motion || 'zoom_in';
    scTransition.value = sc.transition || 'fade';
    scCaptionStyle.value = sc.captionStyle || 'karaoke';
    scCaptionPos.value = sc.captionPosition || 'bottom';
    scBgTheme.value = sc.bgTheme || 'moon_night';
    scMotif.value = sc.motif || 'none';
  }

  function syncEffectsPanel() {
    const ov = (state.project.meta && state.project.meta.overlays) || {};
    const pType = ov.particles || 'none';
    document.querySelectorAll('#particleChips .effect-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-particle') === pType);
    });
    swVignette.classList.toggle('on', Boolean(ov.vignette));
    swGlow.classList.toggle('on', Boolean(ov.glowCaptions));
    swGrain.classList.toggle('on', Boolean(ov.grain));
    swProgress.classList.toggle('on', Boolean(ov.progressBar));
  }

  function syncBrandPanel() {
    const m = state.project.meta || {};
    metaTitle.value = m.title || '';
    metaWatermark.value = m.watermark || '';
    const accent = (m.accentColor || '#fbbf24').toLowerCase();
    customAccentInput.value = accent;
    document.querySelectorAll('#accentSwatches .swatch').forEach((s) => {
      s.classList.toggle('active', s.getAttribute('data-color').toLowerCase() === accent);
    });
    metaTextColor.value = m.textColor || '#ffffff';
    metaFps.value = String(m.fps || 30);
  }

  function syncAudioUI() {
    if (state.audio.buffer) {
      audioTrackBar.classList.remove('empty');
      audioTrackLabel.textContent = `${state.audio.name} (${state.audio.duration.toFixed(1)}s)`;
      quickAudioBtn.textContent = 'Change';
      syncAudioBtn.style.display = 'inline-flex';
      removeAudioBtn.style.display = 'inline-flex';
      audioSettingsCard.style.display = 'block';
    } else {
      audioTrackBar.classList.add('empty');
      audioTrackLabel.textContent = 'No voiceover loaded';
      quickAudioBtn.textContent = 'Add Audio';
      syncAudioBtn.style.display = 'none';
      removeAudioBtn.style.display = 'none';
      audioSettingsCard.style.display = 'none';
    }
  }

  // Playback
  function updatePlayUI() {
    if (state.playback.isPlaying) {
      playIconSvg.style.display = 'none';
      pauseIconSvg.style.display = 'block';
      playPauseText.textContent = 'Pause';
    } else {
      playIconSvg.style.display = 'block';
      pauseIconSvg.style.display = 'none';
      playPauseText.textContent = 'Play';
    }
  }

  function stopPlayback() {
    state.playback.isPlaying = false;
    if (state.playback.rafId) {
      cancelAnimationFrame(state.playback.rafId);
      state.playback.rafId = null;
    }
    stopAudio();
    updatePlayUI();
  }

  function startPlayback() {
    if (exporter.isRunning()) return;
    if (state.playback.currentTime >= state.playback.totalDuration - 0.05) {
      state.playback.currentTime = 0;
    }
    state.playback.isPlaying = true;
    state.playback.lastFrameTs = performance.now();
    updatePlayUI();
    startAudio(state.playback.currentTime, null);

    function tick(now) {
      if (!state.playback.isPlaying) return;
      const dt = Math.min(0.1, (now - state.playback.lastFrameTs) / 1000);
      state.playback.lastFrameTs = now;
      state.playback.currentTime += dt;

      if (state.playback.currentTime >= state.playback.totalDuration) {
        state.playback.currentTime = state.playback.totalDuration;
        renderCurrentFrame();
        stopPlayback();
        return;
      }

      renderCurrentFrame();
      state.playback.rafId = requestAnimationFrame(tick);
    }

    state.playback.rafId = requestAnimationFrame(tick);
  }

  // Media Loaders
  function loadImageBlobForScene(sceneId, blob, name) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const prev = state.sceneImages.get(sceneId);
        if (prev) URL.revokeObjectURL(prev.url);
        state.sceneImages.set(sceneId, { img, url, file: blob, name: name || (sceneId + '.png') });
        resolve(true);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(false);
      };
      img.src = url;
    });
  }

  async function loadAudioBytes(arrayBuffer, name) {
    const actx = ensureAudioContext();
    const copy = arrayBuffer.slice(0);
    const decoded = await actx.decodeAudioData(copy);
    state.audio.name = name;
    state.audio.buffer = decoded;
    state.audio.rawBytes = new Uint8Array(arrayBuffer);
    state.audio.duration = decoded.duration;
    syncAudioUI();
  }

  // Dock Tool Switching
  function switchTool(toolName) {
    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tool') === toolName);
    });
    document.querySelectorAll('.panel-body').forEach((p) => {
      p.classList.toggle('active', p.id === 'panel-' + toolName);
    });
  }

  document.querySelectorAll('.dock-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTool(btn.getAttribute('data-tool')));
  });

  // Transport Listeners
  playPauseBtn.addEventListener('click', () => (state.playback.isPlaying ? stopPlayback() : startPlayback()));
  restartBtn.addEventListener('click', () => {
    const wasPlaying = state.playback.isPlaying;
    stopPlayback();
    state.playback.currentTime = 0;
    renderCurrentFrame();
    if (wasPlaying) startPlayback();
  });

  prevSceneBtn.addEventListener('click', () => {
    stopPlayback();
    const tl = window.AnRuEngine.getSceneTimeline(state.project);
    if (!tl.length) return;
    state.selectedSceneIndex = Math.max(0, state.selectedSceneIndex - 1);
    state.playback.currentTime = tl[state.selectedSceneIndex].start + 0.05;
    renderTimelineStrip();
    syncSceneInspector();
    renderCurrentFrame();
  });

  nextSceneBtn.addEventListener('click', () => {
    stopPlayback();
    const tl = window.AnRuEngine.getSceneTimeline(state.project);
    if (!tl.length) return;
    state.selectedSceneIndex = Math.min(tl.length - 1, state.selectedSceneIndex + 1);
    state.playback.currentTime = tl[state.selectedSceneIndex].start + 0.05;
    renderTimelineStrip();
    syncSceneInspector();
    renderCurrentFrame();
  });

  timelineSlider.addEventListener('input', (e) => {
    stopPlayback();
    state.playback.currentTime = parseFloat(e.target.value) || 0;
    renderCurrentFrame();
  });

  // Scene Inspector Listeners
  function updateSelectedScene(mutator) {
    const sc = state.project.scenes[state.selectedSceneIndex];
    if (!sc) return;
    mutator(sc);
    syncAllUI(true);
  }

  scText.addEventListener('input', () => updateSelectedScene((s) => { s.text = scText.value; }));
  scBadge.addEventListener('input', () => updateSelectedScene((s) => { s.hookBadge = scBadge.value; }));
  scDuration.addEventListener('change', () => {
    const v = Math.max(0.5, Math.min(30, parseFloat(scDuration.value) || 3));
    updateSelectedScene((s) => { s.duration = v; });
  });
  scMotion.addEventListener('change', () => updateSelectedScene((s) => { s.motion = scMotion.value; }));
  scTransition.addEventListener('change', () => updateSelectedScene((s) => { s.transition = scTransition.value; }));
  scCaptionStyle.addEventListener('change', () => updateSelectedScene((s) => { s.captionStyle = scCaptionStyle.value; }));
  scCaptionPos.addEventListener('change', () => updateSelectedScene((s) => { s.captionPosition = scCaptionPos.value; }));
  scBgTheme.addEventListener('change', () => updateSelectedScene((s) => { s.bgTheme = scBgTheme.value; }));
  scMotif.addEventListener('change', () => updateSelectedScene((s) => { s.motif = scMotif.value; }));

  addSceneBtn.addEventListener('click', () => {
    stopPlayback();
    const nextNum = state.project.scenes.length + 1;
    state.project.scenes.push({
      id: `scene_${Date.now().toString(36).slice(-4)}_${nextNum}`,
      duration: 3.0,
      style: 'shayari_2d',
      bgTheme: 'moon_night',
      motif: 'rings',
      motion: 'zoom_in',
      transition: 'fade',
      hookBadge: '',
      text: 'New scene caption here',
      captionStyle: 'karaoke',
      captionPosition: 'bottom'
    });
    state.selectedSceneIndex = state.project.scenes.length - 1;
    const tl = window.AnRuEngine.getSceneTimeline(state.project);
    state.playback.currentTime = tl[state.selectedSceneIndex].start + 0.05;
    syncAllUI(true);
    showToast('Added Scene #' + nextNum);
  });

  deleteSceneBtn.addEventListener('click', () => {
    if (state.project.scenes.length <= 1) {
      showToast('At least 1 scene is required');
      return;
    }
    stopPlayback();
    const removed = state.project.scenes.splice(state.selectedSceneIndex, 1)[0];
    const img = state.sceneImages.get(removed.id);
    if (img) {
      URL.revokeObjectURL(img.url);
      state.sceneImages.delete(removed.id);
    }
    state.selectedSceneIndex = Math.max(0, state.selectedSceneIndex - 1);
    state.playback.currentTime = 0;
    syncAllUI(true);
    showToast('Scene deleted');
  });

  sceneUploadPhotoBtn.addEventListener('click', () => {
    singlePhotoInput.value = '';
    singlePhotoInput.click();
  });

  singlePhotoInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    const sc = state.project.scenes[state.selectedSceneIndex];
    if (!file || !sc) return;
    const ok = await loadImageBlobForScene(sc.id, file, file.name);
    if (ok) {
      sc.style = 'photo_motion';
      syncAllUI(true);
      showToast('Photo added to Scene ' + (state.selectedSceneIndex + 1));
    }
  });

  sceneRemovePhotoBtn.addEventListener('click', () => {
    const sc = state.project.scenes[state.selectedSceneIndex];
    if (!sc) return;
    const img = state.sceneImages.get(sc.id);
    if (img) {
      URL.revokeObjectURL(img.url);
      state.sceneImages.delete(sc.id);
    }
    sc.style = 'shayari_2d';
    syncAllUI(true);
    showToast('Photo removed');
  });

  bulkImageBtn.addEventListener('click', () => {
    bulkPhotoInput.value = '';
    bulkPhotoInput.click();
  });

  bulkPhotoInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const limit = Math.min(files.length, state.project.scenes.length);
    for (let i = 0; i < limit; i++) {
      await loadImageBlobForScene(state.project.scenes[i].id, files[i], files[i].name);
      state.project.scenes[i].style = 'photo_motion';
    }
    syncAllUI(true);
    showToast(`Mapped ${limit} photo(s) to timeline`);
  });

  // Effects Listeners
  document.querySelectorAll('#particleChips .effect-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.project.meta.overlays.particles = btn.getAttribute('data-particle');
      syncAllUI(true);
    });
  });

  function bindSwitch(el, key) {
    el.addEventListener('click', () => {
      state.project.meta.overlays[key] = !state.project.meta.overlays[key];
      syncAllUI(true);
    });
  }
  bindSwitch(swVignette, 'vignette');
  bindSwitch(swGlow, 'glowCaptions');
  bindSwitch(swGrain, 'grain');
  bindSwitch(swProgress, 'progressBar');

  // Audio Listeners
  function openAudioPicker() {
    audioInput.value = '';
    audioInput.click();
  }
  uploadAudioBtn.addEventListener('click', openAudioPicker);
  quickAudioBtn.addEventListener('click', openAudioPicker);

  audioInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    stopPlayback();
    showToast('Loading audio...');
    try {
      const buf = await file.arrayBuffer();
      await loadAudioBytes(buf, file.name);
      showToast('Audio loaded (' + state.audio.duration.toFixed(1) + 's)');
    } catch (err) {
      showToast('Could not decode audio file');
    }
  });

  removeAudioBtn.addEventListener('click', () => {
    stopPlayback();
    state.audio = { name: '', buffer: null, rawBytes: null, duration: 0, volume: state.audio.volume };
    syncAudioUI();
    showToast('Audio removed');
  });

  syncAudioBtn.addEventListener('click', () => {
    if (!state.audio.buffer || !state.project.scenes.length) return;
    stopPlayback();
    const curTotal = window.AnRuEngine.computeTotalDuration(state.project) || 1;
    const ratio = state.audio.duration / curTotal;
    state.project.scenes.forEach((sc) => {
      sc.duration = Math.max(0.6, Number((sc.duration * ratio).toFixed(2)));
    });
    syncAllUI(true);
    showToast('Scenes synced to ' + state.audio.duration.toFixed(1) + 's');
  });

  audioVolSlider.addEventListener('input', () => {
    state.audio.volume = parseFloat(audioVolSlider.value);
    audioVolLabel.textContent = Math.round(state.audio.volume * 100) + '%';
    if (state.activeGainNode) state.activeGainNode.gain.value = state.audio.volume;
  });

  // Brand Listeners
  metaTitle.addEventListener('input', () => {
    state.project.meta.title = metaTitle.value;
    syncAllUI(true);
  });
  metaWatermark.addEventListener('input', () => {
    state.project.meta.watermark = metaWatermark.value;
    syncAllUI(true);
  });
  document.querySelectorAll('#accentSwatches .swatch').forEach((s) => {
    s.addEventListener('click', () => {
      state.project.meta.accentColor = s.getAttribute('data-color');
      syncAllUI(true);
    });
  });
  customAccentInput.addEventListener('input', () => {
    state.project.meta.accentColor = customAccentInput.value;
    syncAllUI(true);
  });
  metaTextColor.addEventListener('input', () => {
    state.project.meta.textColor = metaTextColor.value;
    syncAllUI(true);
  });
  metaFps.addEventListener('change', () => {
    state.project.meta.fps = parseInt(metaFps.value, 10) || 30;
    syncAllUI(true);
  });

  // JSON & Project ZIP Listeners
  loadPresetBtn.addEventListener('click', () => {
    const key = presetSelect.value;
    if (!PRESETS[key]) return;
    stopPlayback();
    state.project = JSON.parse(JSON.stringify(PRESETS[key]));
    state.selectedSceneIndex = 0;
    state.playback.currentTime = 0;
    jsonErrorBox.classList.remove('show');
    syncAllUI(true);
    showToast('Preset loaded');
  });

  applyJsonBtn.addEventListener('click', () => {
    stopPlayback();
    try {
      const parsed = JSON.parse(jsonEditor.value);
      const err = validateProject(parsed);
      if (err) {
        jsonErrorBox.textContent = err;
        jsonErrorBox.classList.add('show');
        return;
      }
      jsonErrorBox.classList.remove('show');
      state.project = parsed;
      state.selectedSceneIndex = 0;
      state.playback.currentTime = 0;
      syncAllUI(true);
      showToast('JSON applied (' + parsed.scenes.length + ' scenes)');
    } catch (e) {
      jsonErrorBox.textContent = 'Invalid JSON: ' + e.message;
      jsonErrorBox.classList.add('show');
    }
  });

  formatJsonBtn.addEventListener('click', () => {
    try {
      jsonEditor.value = JSON.stringify(JSON.parse(jsonEditor.value), null, 2);
      jsonErrorBox.classList.remove('show');
      showToast('Formatted JSON');
    } catch (e) {
      jsonErrorBox.textContent = 'Invalid JSON: ' + e.message;
      jsonErrorBox.classList.add('show');
    }
  });

  copyJsonBtn.addEventListener('click', () => copyToClipboard(jsonEditor.value, 'JSON copied'));
  copyPromptBtn.addEventListener('click', () => copyToClipboard(AI_PROMPT, 'AI Prompt copied'));

  // Project ZIP Import
  importZipBtn.addEventListener('click', () => {
    zipImportInput.value = '';
    zipImportInput.click();
  });

  zipImportInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    stopPlayback();
    showToast('Importing project ZIP...');
    try {
      const buf = await file.arrayBuffer();
      const entries = await window.AnRuZip.unzip(buf);
      const decoder = new TextDecoder('utf-8');

      const jsonEntry = entries.find((f) => f.name.toLowerCase().endsWith('.json'));
      if (!jsonEntry) {
        showToast('No .json scene file found inside ZIP');
        return;
      }
      const parsed = JSON.parse(decoder.decode(jsonEntry.data));
      const err = validateProject(parsed);
      if (err) {
        showToast('ZIP JSON error: ' + err);
        return;
      }
      state.project = parsed;

      // Clear old images and link images from ZIP
      state.sceneImages.forEach((v) => URL.revokeObjectURL(v.url));
      state.sceneImages.clear();

      const imgEntries = entries.filter((f) => /\.(png|jpe?g|webp)$/i.test(f.name));
      let linkedImgs = 0;
      for (const imgFile of imgEntries) {
        const base = imgFile.name.split('/').pop().replace(/\.[^.]+$/, '');
        const matched = state.project.scenes.find((s) => s.id === base);
        if (matched) {
          const mime = /\.png$/i.test(imgFile.name) ? 'image/png' : 'image/jpeg';
          await loadImageBlobForScene(matched.id, new Blob([imgFile.data], { type: mime }), imgFile.name.split('/').pop());
          linkedImgs++;
        }
      }

      // Audio from ZIP
      const audioEntry = entries.find((f) => /\.(mp3|wav|m4a|ogg)$/i.test(f.name));
      if (audioEntry) {
        await loadAudioBytes(audioEntry.data.buffer.slice(audioEntry.data.byteOffset, audioEntry.data.byteOffset + audioEntry.data.byteLength), audioEntry.name.split('/').pop());
      }

      state.selectedSceneIndex = 0;
      state.playback.currentTime = 0;
      syncAllUI(true);
      showToast(`ZIP loaded: ${parsed.scenes.length} scenes, ${linkedImgs} photo(s)`);
    } catch (err) {
      showToast('ZIP import failed: ' + err.message);
    }
  });

  // Project ZIP Export
  exportZipBtn.addEventListener('click', async () => {
    try {
      const encoder = new TextEncoder();
      const entries = [
        { name: 'project.json', data: encoder.encode(JSON.stringify(state.project, null, 2)) }
      ];
      for (const [sceneId, imgObj] of state.sceneImages.entries()) {
        if (imgObj.file) {
          const ab = await imgObj.file.arrayBuffer();
          const ext = (imgObj.name && imgObj.name.includes('.')) ? imgObj.name.split('.').pop() : 'png';
          entries.push({ name: `${sceneId}.${ext}`, data: new Uint8Array(ab) });
        }
      }
      if (state.audio.rawBytes) {
        const ext = (state.audio.name && state.audio.name.includes('.')) ? state.audio.name.split('.').pop() : 'mp3';
        entries.push({ name: `voiceover.${ext}`, data: state.audio.rawBytes });
      }
      const zipBlob = window.AnRuZip.createZip(entries);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      const slug = ((state.project.meta && state.project.meta.title) || 'anru_project').toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'anru_project';
      a.href = url;
      a.download = `${slug}_project.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast('Project .ZIP downloaded');
    } catch (err) {
      showToast('Could not create project ZIP');
    }
  });

  // Resolution Quick Toggle & Export Modal
  function applyResolution(resStr) {
    state.resolution = resStr;
    const [w, h] = resStr.split('x').map(Number);
    canvas.width = w;
    canvas.height = h;
    quickResBtn.textContent = w === 1080 ? '1080p' : '720p';
    exportResSelect.value = resStr;
    renderCurrentFrame();
  }

  quickResBtn.addEventListener('click', () => {
    if (exporter.isRunning()) return;
    applyResolution(state.resolution === '720x1280' ? '1080x1920' : '720x1280');
    showToast('Preview set to ' + quickResBtn.textContent);
  });

  exportResSelect.addEventListener('change', () => {
    if (!exporter.isRunning()) applyResolution(exportResSelect.value);
  });

  openExportBtn.addEventListener('click', () => {
    exportModal.classList.add('open');
  });

  closeExportBtn.addEventListener('click', () => {
    if (exporter.isRunning()) {
      showToast('Cancel export before closing');
      return;
    }
    exportModal.classList.remove('open');
  });

  startExportBtn.addEventListener('click', () => {
    stopPlayback();
    const [w, h] = exportResSelect.value.split('x').map(Number);
    const bitrate = Number(exportBitrateSelect.value) || 6000000;

    recBadge.classList.add('active');
    startExportBtn.disabled = true;
    cancelExportBtn.style.display = 'inline-flex';
    exportProgressBox.classList.add('active');
    exportDownloadBanner.classList.remove('active');
    exportProgressFill.style.width = '0%';
    exportPctLabel.textContent = '0%';
    exportStatusLabel.textContent = `Rendering ${w}x${h}...`;

    exporter.start({
      canvas,
      ctx,
      project: state.project,
      sceneImages: state.sceneImages,
      totalDuration: state.playback.totalDuration,
      width: w,
      height: h,
      bitrate,
      audioBuffer: state.audio.buffer,
      ensureAudioContext,
      startAudio,
      stopAudio,
      onProgress: (pct) => {
        exportProgressFill.style.width = pct + '%';
        exportPctLabel.textContent = pct + '%';
      },
      onComplete: ({ url, fileName, sizeMb }) => {
        recBadge.classList.remove('active');
        startExportBtn.disabled = false;
        cancelExportBtn.style.display = 'none';
        exportProgressFill.style.width = '100%';
        exportPctLabel.textContent = '100%';
        exportStatusLabel.textContent = 'Render Complete';
        exportFileMeta.textContent = `${fileName} (${sizeMb} MB)`;
        exportDownloadLink.href = url;
        exportDownloadLink.download = fileName;
        exportDownloadBanner.classList.add('active');

        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('Video exported: ' + fileName);
      },
      onCancel: () => {
        recBadge.classList.remove('active');
        startExportBtn.disabled = false;
        cancelExportBtn.style.display = 'none';
        exportProgressBox.classList.remove('active');
        showToast('Export cancelled');
      },
      onError: (msg) => {
        recBadge.classList.remove('active');
        startExportBtn.disabled = false;
        cancelExportBtn.style.display = 'none';
        exportProgressBox.classList.remove('active');
        showToast(msg);
      }
    });
  });

  cancelExportBtn.addEventListener('click', () => exporter.cancel());

  // Init
  function init() {
    try {
      const saved = localStorage.getItem('anru_motion_project_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!validateProject(parsed)) state.project = parsed;
      }
    } catch (e) {}

    syncAllUI(true);

    // Register Offline PWA Service Worker (when served over HTTPS / GitHub Pages)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  window.addEventListener('load', init);
})();
