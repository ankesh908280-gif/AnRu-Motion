(function (global) {
  'use strict';

  class AnRuExporter {
    constructor(engine) {
      this.engine = engine;
      this.isExporting = false;
      this.cancelled = false;
      this.recorder = null;
      this.wakeLock = null;
    }

    pickMimeType() {
      const candidates = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm'
      ];
      if (typeof MediaRecorder === 'undefined') return '';
      for (const m of candidates) {
        if (MediaRecorder.isTypeSupported(m)) return m;
      }
      return '';
    }

    async acquireWakeLock() {
      try {
        if (navigator.wakeLock && navigator.wakeLock.request) {
          this.wakeLock = await navigator.wakeLock.request('screen');
        }
      } catch (_) {}
    }

    async releaseWakeLock() {
      try {
        if (this.wakeLock) {
          await this.wakeLock.release();
          this.wakeLock = null;
        }
      } catch (_) {}
    }

    cancel() {
      this.cancelled = true;
      if (this.recorder && this.recorder.state !== 'inactive') {
        try { this.recorder.stop(); } catch (_) {}
      }
    }

    async exportVideo(options) {
      if (this.isExporting) return null;
      const {
        quality = '720p',
        fps = 30,
        voiceArrayBuffer = null,
        voiceVolume = 1.0,
        bgmArrayBuffer = null,
        bgmVolume = 0.25,
        bgmLoop = true,
        onProgress = () => {}
      } = options || {};

      const mimeType = this.pickMimeType();
      if (!mimeType) {
        throw new Error('MediaRecorder is not supported in this browser.');
      }

      this.isExporting = true;
      this.cancelled = false;
      this.engine.pause();
      await this.acquireWakeLock();

      const aspect = (this.engine.project && this.engine.project.aspect) || '9:16';
      const dims = this.engine.getDimensions(aspect, quality, false);
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = dims.w;
      exportCanvas.height = dims.h;

      const totalDuration = this.engine.getTotalDuration();
      const videoStream = exportCanvas.captureStream(fps);

      let audioCtx = null;
      const activeSources = [];

      try {
        // 2-Track Web Audio Mixer (Voiceover + Looping BGM)
        if (voiceArrayBuffer || bgmArrayBuffer) {
          const AudioContextClass = global.AudioContext || global.webkitAudioContext;
          audioCtx = new AudioContextClass();
          const dest = audioCtx.createMediaStreamDestination();

          if (voiceArrayBuffer) {
            const voiceBuf = await audioCtx.decodeAudioData(voiceArrayBuffer.slice(0));
            const voiceSrc = audioCtx.createBufferSource();
            voiceSrc.buffer = voiceBuf;
            const voiceGain = audioCtx.createGain();
            voiceGain.gain.value = Math.max(0, Math.min(2, voiceVolume));
            voiceSrc.connect(voiceGain).connect(dest);
            activeSources.push(voiceSrc);
          }

          if (bgmArrayBuffer) {
            const bgmBuf = await audioCtx.decodeAudioData(bgmArrayBuffer.slice(0));
            const bgmSrc = audioCtx.createBufferSource();
            bgmSrc.buffer = bgmBuf;
            bgmSrc.loop = !!bgmLoop;
            const bgmGain = audioCtx.createGain();
            bgmGain.gain.value = Math.max(0, Math.min(1.5, bgmVolume));
            bgmSrc.connect(bgmGain).connect(dest);
            activeSources.push(bgmSrc);
          }

          dest.stream.getAudioTracks().forEach(track => videoStream.addTrack(track));
        }

        const chunks = [];
        const bps = quality === '1080p' ? 8000000 : 4500000;
        const recorder = new MediaRecorder(videoStream, { mimeType, videoBitsPerSecond: bps });
        this.recorder = recorder;

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        const donePromise = new Promise((resolve) => {
          recorder.onstop = () => {
            if (this.cancelled) {
              resolve(null);
            } else {
              const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
              resolve({ blob: new Blob(chunks, { type: mimeType }), ext });
            }
          };
        });

        this.engine.renderFrame(0, exportCanvas);
        recorder.start(250);
        if (audioCtx) {
          if (audioCtx.state === 'suspended') await audioCtx.resume();
          activeSources.forEach(s => s.start(0));
        }

        const startPerf = performance.now();
        await new Promise((resolve) => {
          const tick = () => {
            if (this.cancelled) {
              resolve();
              return;
            }
            const elapsed = (performance.now() - startPerf) / 1000;
            if (elapsed >= totalDuration) {
              this.engine.renderFrame(totalDuration, exportCanvas);
              onProgress(1, totalDuration, totalDuration);
              resolve();
              return;
            }
            this.engine.renderFrame(elapsed, exportCanvas);
            onProgress(elapsed / totalDuration, elapsed, totalDuration);
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });

        activeSources.forEach(s => { try { s.stop(); } catch (_) {} });
        if (recorder.state !== 'inactive') recorder.stop();
        const result = await donePromise;
        return result;
      } finally {
        if (audioCtx) { try { await audioCtx.close(); } catch (_) {} }
        videoStream.getTracks().forEach(tr => tr.stop());
        await this.releaseWakeLock();
        this.isExporting = false;
        this.recorder = null;
      }
    }
  }

  global.AnRuExporter = AnRuExporter;
})(window);
