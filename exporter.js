(function (global) {
  'use strict';

  // =========================================================================
  // PURE-JS MP4 & WEBM CONTAINER DURATION HEADER PATCHER
  // Fixes Chrome Android MediaRecorder 3-second duration bug in Gallery, CapCut & Instagram
  // =========================================================================
  function readU32(view, off) {
    return view.getUint32(off, false);
  }

  function writeU32(view, off, val) {
    view.setUint32(off, val >>> 0, false);
  }

  function writeU64(view, off, val) {
    const hi = Math.floor(val / 4294967296);
    const lo = val >>> 0;
    view.setUint32(off, hi >>> 0, false);
    view.setUint32(off + 4, lo, false);
  }

  function boxType(bytes, off) {
    return String.fromCharCode(bytes[off], bytes[off + 1], bytes[off + 2], bytes[off + 3]);
  }

  function patchMp4BoxTree(bytes, view, start, end, durationSec, movieTimescale) {
    let off = start;
    while (off + 8 <= end) {
      let size = readU32(view, off);
      const type = boxType(bytes, off + 4);
      let headerLen = 8;
      if (size === 1 && off + 16 <= end) {
        // 64-bit largesize
        const hi = readU32(view, off + 8);
        const lo = readU32(view, off + 12);
        size = hi * 4294967296 + lo;
        headerLen = 16;
      } else if (size === 0) {
        size = end - off;
      }
      if (size < headerLen || off + size > end) break;

      const bodyStart = off + headerLen;
      const boxEnd = off + size;

      if (type === 'moov' || type === 'trak' || type === 'mdia' || type === 'mvex') {
        patchMp4BoxTree(bytes, view, bodyStart, boxEnd, durationSec, movieTimescale);
      } else if (type === 'mvhd' && bodyStart + 24 <= boxEnd) {
        const version = bytes[bodyStart];
        if (version === 0 && bodyStart + 20 <= boxEnd) {
          const ts = readU32(view, bodyStart + 12) || 1000;
          movieTimescale.value = ts;
          writeU32(view, bodyStart + 16, Math.round(durationSec * ts));
        } else if (version === 1 && bodyStart + 32 <= boxEnd) {
          const ts = readU32(view, bodyStart + 20) || 1000;
          movieTimescale.value = ts;
          writeU64(view, bodyStart + 24, Math.round(durationSec * ts));
        }
      } else if (type === 'tkhd' && bodyStart + 24 <= boxEnd) {
        const version = bytes[bodyStart];
        const ts = movieTimescale.value || 1000;
        if (version === 0 && bodyStart + 24 <= boxEnd) {
          writeU32(view, bodyStart + 20, Math.round(durationSec * ts));
        } else if (version === 1 && bodyStart + 36 <= boxEnd) {
          writeU64(view, bodyStart + 28, Math.round(durationSec * ts));
        }
      } else if (type === 'mdhd' && bodyStart + 20 <= boxEnd) {
        const version = bytes[bodyStart];
        if (version === 0 && bodyStart + 20 <= boxEnd) {
          const ts = readU32(view, bodyStart + 12) || 1000;
          writeU32(view, bodyStart + 16, Math.round(durationSec * ts));
        } else if (version === 1 && bodyStart + 32 <= boxEnd) {
          const ts = readU32(view, bodyStart + 20) || 1000;
          writeU64(view, bodyStart + 24, Math.round(durationSec * ts));
        }
      } else if (type === 'mehd' && bodyStart + 8 <= boxEnd) {
        const version = bytes[bodyStart];
        const ts = movieTimescale.value || 1000;
        if (version === 0 && bodyStart + 8 <= boxEnd) {
          writeU32(view, bodyStart + 4, Math.round(durationSec * ts));
        } else if (version === 1 && bodyStart + 12 <= boxEnd) {
          writeU64(view, bodyStart + 4, Math.round(durationSec * ts));
        }
      }
      off = boxEnd;
    }
  }

  async function patchMp4Duration(blob, durationSec) {
    try {
      const ab = await blob.arrayBuffer();
      const bytes = new Uint8Array(ab);
      const view = new DataView(ab);
      const movieTimescale = { value: 1000 };
      patchMp4BoxTree(bytes, view, 0, bytes.length, durationSec, movieTimescale);
      return new Blob([bytes], { type: blob.type });
    } catch (_) {
      return blob;
    }
  }

  // Lightweight WebM EBML Duration patcher (overwrites existing 0x4489 or injects into Info)
  async function patchWebmDuration(blob, durationSec) {
    try {
      const ab = await blob.arrayBuffer();
      const bytes = new Uint8Array(ab);
      const scanLimit = Math.min(bytes.length - 12, 8192);
      const durationMs = durationSec * 1000;

      // 1. If 0x44 0x89 (Duration) already exists in header, overwrite float64/float32 in place
      for (let i = 0; i < scanLimit; i++) {
        if (bytes[i] === 0x44 && bytes[i + 1] === 0x89) {
          const sizeByte = bytes[i + 2];
          const view = new DataView(ab);
          if (sizeByte === 0x88 && i + 11 <= bytes.length) {
            view.setFloat64(i + 3, durationMs, false);
            return new Blob([bytes], { type: blob.type });
          } else if (sizeByte === 0x84 && i + 7 <= bytes.length) {
            view.setFloat32(i + 3, durationMs, false);
            return new Blob([bytes], { type: blob.type });
          }
        }
      }

      // 2. Otherwise locate Info box (15 49 A9 66) and inject Duration (44 89 88 <float64>)
      for (let i = 0; i < scanLimit; i++) {
        if (bytes[i] === 0x15 && bytes[i + 1] === 0x49 && bytes[i + 2] === 0xA9 && bytes[i + 3] === 0x66) {
          const sizePos = i + 4;
          const b0 = bytes[sizePos];
          // Only safely patch 1-byte or 2-byte VINT Info sizes
          let vintLen = 0, infoSize = 0;
          if ((b0 & 0x80) !== 0) {
            vintLen = 1;
            infoSize = b0 & 0x7F;
          } else if ((b0 & 0x40) !== 0 && sizePos + 1 < bytes.length) {
            vintLen = 2;
            infoSize = ((b0 & 0x3F) << 8) | bytes[sizePos + 1];
          }
          if (vintLen > 0 && infoSize > 0 && infoSize < 12000) {
            const insertAt = sizePos + vintLen;
            const durTag = new Uint8Array(11);
            durTag[0] = 0x44; durTag[1] = 0x89; durTag[2] = 0x88;
            new DataView(durTag.buffer).setFloat64(3, durationMs, false);

            const newInfoSize = infoSize + 11;
            let newVint;
            if (newInfoSize < 126) {
              newVint = new Uint8Array([0x80 | newInfoSize]);
            } else {
              newVint = new Uint8Array([0x40 | ((newInfoSize >> 8) & 0x3F), newInfoSize & 0xFF]);
            }

            const out = new Uint8Array(bytes.length - vintLen + newVint.length + 11);
            out.set(bytes.subarray(0, sizePos), 0);
            out.set(newVint, sizePos);
            out.set(durTag, sizePos + newVint.length);
            out.set(bytes.subarray(insertAt), sizePos + newVint.length + 11);
            return new Blob([out], { type: blob.type });
          }
          break;
        }
      }
      return blob;
    } catch (_) {
      return blob;
    }
  }

  class AnRuExporter {
    constructor(engine) {
      this.engine = engine;
      this.isExporting = false;
      this.cancelled = false;
      this.recorder = null;
      this.wakeLock = null;
    }

    pickMimeType(preferred) {
      const mp4List = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/mp4'
      ];
      const webmList = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm'
      ];
      const candidates = preferred === 'webm' ? [...webmList, ...mp4List] : [...mp4List, ...webmList];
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
        format = 'mp4',
        fps = 30,
        voiceArrayBuffer = null,
        voiceVolume = 1.0,
        bgmArrayBuffer = null,
        bgmVolume = 0.25,
        bgmLoop = true,
        onProgress = () => {}
      } = options || {};

      const mimeType = this.pickMimeType(format);
      if (!mimeType) {
        throw new Error('Video recording is not supported in this browser.');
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
      const videoTrack = videoStream.getVideoTracks()[0];

      let audioCtx = null;
      const activeSources = [];

      try {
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
        const bps = quality === '1080p' ? 8500000 : 4800000;
        const recorder = new MediaRecorder(videoStream, { mimeType, videoBitsPerSecond: bps });
        this.recorder = recorder;

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        const donePromise = new Promise((resolve) => {
          recorder.onstop = async () => {
            if (this.cancelled) {
              resolve(null);
              return;
            }
            const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
            let blob = new Blob(chunks, { type: mimeType });
            // Patch MP4/WebM container duration header for Gallery, CapCut & Instagram
            if (ext === 'mp4') {
              blob = await patchMp4Duration(blob, totalDuration);
            } else {
              blob = await patchWebmDuration(blob, totalDuration);
            }
            resolve({ blob, ext, duration: totalDuration });
          };
        });

        // Draw crisp frame 0 before starting recorder
        this.engine.renderFrame(0, exportCanvas);
        if (videoTrack && videoTrack.requestFrame) videoTrack.requestFrame();

        // Start WITHOUT timeslice so Chrome writes one clean contiguous container
        recorder.start();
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
              if (videoTrack && videoTrack.requestFrame) videoTrack.requestFrame();
              onProgress(0.98, totalDuration, totalDuration);
              // Give hardware encoder 160ms to flush final fade-out frames cleanly
              setTimeout(resolve, 160);
              return;
            }
            this.engine.renderFrame(elapsed, exportCanvas);
            if (videoTrack && videoTrack.requestFrame) videoTrack.requestFrame();
            onProgress(Math.min(0.97, elapsed / totalDuration), elapsed, totalDuration);
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });

        activeSources.forEach(s => { try { s.stop(); } catch (_) {} });
        if (recorder.state !== 'inactive') recorder.stop();
        const result = await donePromise;
        onProgress(1, totalDuration, totalDuration);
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

  AnRuExporter.patchMp4Duration = patchMp4Duration;
  AnRuExporter.patchWebmDuration = patchWebmDuration;
  global.AnRuExporter = AnRuExporter;
})(window);
