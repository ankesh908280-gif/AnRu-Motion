(function (global) {
  'use strict';

  function getBestMimeType() {
    if (typeof MediaRecorder === 'undefined') return null;
    const candidates = [
      { mime: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' },
      { mime: 'video/mp4', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' }
    ];
    for (const c of candidates) {
      if (MediaRecorder.isTypeSupported(c.mime)) return c;
    }
    return { mime: '', ext: 'webm' };
  }

  function createExporter() {
    let recorder = null;
    let rafId = null;
    let isExporting = false;
    let cancelled = false;
    let chunks = [];
    let lastBlobUrl = null;

    function start(opts) {
      // opts: { canvas, ctx, project, sceneImages, totalDuration, width, height, bitrate, audioBuffer, ensureAudioContext, startAudio, stopAudio, onProgress, onComplete, onCancel, onError }
      if (isExporting) return;
      if (typeof MediaRecorder === 'undefined' || !opts.canvas.captureStream) {
        opts.onError('MediaRecorder API is not supported in this browser. Open in Android Chrome.');
        return;
      }

      opts.canvas.width = opts.width;
      opts.canvas.height = opts.height;

      const fps = Math.min(60, Math.max(24, Number(opts.project.meta && opts.project.meta.fps) || 30));
      const format = getBestMimeType();
      const videoStream = opts.canvas.captureStream(fps);
      const tracks = [...videoStream.getVideoTracks()];

      let audioDest = null;
      if (opts.audioBuffer) {
        const actx = opts.ensureAudioContext();
        if (actx) {
          audioDest = actx.createMediaStreamDestination();
          audioDest.stream.getAudioTracks().forEach((t) => tracks.push(t));
        }
      }

      const stream = new MediaStream(tracks);
      const recOpts = { videoBitsPerSecond: opts.bitrate || 6000000 };
      if (format && format.mime) recOpts.mimeType = format.mime;

      try {
        recorder = new MediaRecorder(stream, recOpts);
      } catch (e1) {
        try {
          recorder = new MediaRecorder(stream);
        } catch (e2) {
          opts.onError('Could not initialize video recorder: ' + e2.message);
          return;
        }
      }

      isExporting = true;
      cancelled = false;
      chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        opts.stopAudio();
        isExporting = false;
        if (cancelled) {
          opts.onCancel();
          return;
        }

        const blob = new Blob(chunks, { type: (format && format.mime) || 'video/webm' });
        if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
        const url = URL.createObjectURL(blob);
        lastBlobUrl = url;

        const safeTitle = ((opts.project.meta && opts.project.meta.title) || 'anru_motion')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_|_$/g, '') || 'anru_motion';
        const ext = (format && format.ext) || 'webm';
        const fileName = `${safeTitle}_${opts.width}x${opts.height}.${ext}`;
        const sizeMb = (blob.size / (1024 * 1024)).toFixed(2);

        opts.onComplete({ url, fileName, sizeMb });
      };

      const totalDur = opts.totalDuration || 1;
      const startTs = performance.now();
      global.AnRuEngine.renderFrame(opts.ctx, opts.canvas, opts.project, opts.sceneImages, 0);
      recorder.start(250);
      if (audioDest) opts.startAudio(0, audioDest);

      function tick(now) {
        if (!isExporting) return;
        const elapsed = (now - startTs) / 1000;
        const pct = Math.min(100, Math.round((elapsed / totalDur) * 100));
        opts.onProgress(pct, elapsed, totalDur);

        if (elapsed >= totalDur) {
          global.AnRuEngine.renderFrame(opts.ctx, opts.canvas, opts.project, opts.sceneImages, totalDur);
          if (recorder && recorder.state !== 'inactive') recorder.stop();
          return;
        }

        global.AnRuEngine.renderFrame(opts.ctx, opts.canvas, opts.project, opts.sceneImages, elapsed);
        rafId = requestAnimationFrame(tick);
      }

      rafId = requestAnimationFrame(tick);
    }

    function cancel() {
      if (!isExporting) return;
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (recorder && recorder.state !== 'inactive') recorder.stop();
    }

    return {
      start,
      cancel,
      isRunning: () => isExporting
    };
  }

  global.AnRuExporter = { createExporter };
})(window);
