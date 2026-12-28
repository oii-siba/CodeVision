/**
 * Client-Side On-Device TTS Engine powered by Oomni/mithi-tiny (Apache-2.0).
 * Runs 100% locally in a Web Worker using ONNX Runtime Web (WASM) + eSpeak-NG + Pyodide.
 * Downloads ~10 MB compressed weights once from HuggingFace and caches in Browser Cache API.
 */

export const MITHI_MODEL_BASE = 'https://huggingface.co/Oomni/mithi-tiny/resolve/main/';

export const LOCAL_MITHI_VOICES = [
  { voice_id: 'charvi', name: 'Charvi — Female Teacher (On-Device)', gender: 'female' },
  { voice_id: 'satvik', name: 'Satvik — Male Voice (On-Device)', gender: 'male' },
];

const wavCache = new Map();
const inFlightCache = new Map();
const progressListeners = new Set();

let worker = null;
let initPromise = null;
let isReady = false;
let synthCounter = 0;
let activeSynth = null;
let synthChain = Promise.resolve();

let currentProgress = {
  status: 'idle', // idle | downloading | ready | synthesizing | error
  stage: '',
  loaded: 0,
  total: 0,
  pct: 0,
  error: '',
};

function emitProgress(patch) {
  currentProgress = { ...currentProgress, ...patch };
  for (const fn of progressListeners) fn(currentProgress);
}

export function subscribeMithiProgress(fn) {
  progressListeners.add(fn);
  fn(currentProgress);
  return () => progressListeners.delete(fn);
}

export function checkDeviceTtsSupport() {
  if (typeof window === 'undefined') return { supported: false, reason: 'No browser environment' };
  if (typeof Worker === 'undefined') return { supported: false, reason: 'Web Workers not supported' };
  if (typeof WebAssembly === 'undefined') return { supported: false, reason: 'WebAssembly not supported' };
  if (typeof DecompressionStream === 'undefined') {
    return { supported: false, reason: 'DecompressionStream not supported in this browser' };
  }
  const mem = navigator.deviceMemory;
  if (typeof mem === 'number' && mem < 1) {
    return { supported: false, reason: 'Insufficient device memory (< 1 GB)' };
  }
  return { supported: true };
}

function encodeWavFromFloat32(samples, sampleRate = 24000) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

function ensureWorkerInitialized() {
  if (isReady && worker) return Promise.resolve();
  if (initPromise) return initPromise;

  const support = checkDeviceTtsSupport();
  if (!support.supported) {
    emitProgress({ status: 'error', error: support.reason });
    return Promise.reject(new Error(support.reason));
  }

  initPromise = new Promise((resolve, reject) => {
    try {
      worker = new Worker('/mithi/worker.mjs', { type: 'module' });
    } catch (err) {
      const msg = err?.message || 'Failed to launch local TTS worker';
      emitProgress({ status: 'error', error: msg });
      initPromise = null;
      reject(new Error(msg));
      return;
    }

    worker.onmessage = (e) => {
      const m = e.data || {};
      if (m.type === 'progress') {
        const pct = m.total > 0 ? Math.min(100, Math.round((m.loaded / m.total) * 100)) : 0;
        emitProgress({
          status: 'downloading',
          stage: m.stage || 'Downloading Mithi Tiny model',
          loaded: m.loaded || 0,
          total: m.total || 0,
          pct,
          error: '',
        });
      } else if (m.type === 'ready') {
        isReady = true;
        emitProgress({ status: 'ready', stage: 'Mithi Tiny Ready (On-Device)', pct: 100, error: '' });
        resolve();
      } else if (m.type === 'chunk' && activeSynth && m.id === activeSynth.id) {
        if (m.audio && m.audio.length) {
          activeSynth.chunks.push(m.audio);
          activeSynth.totalSamples += m.audio.length;
        }
      } else if (m.type === 'done' && activeSynth && m.id === activeSynth.id) {
        const { chunks, totalSamples, resolve: resFn } = activeSynth;
        activeSynth = null;
        const merged = new Float32Array(totalSamples);
        let pos = 0;
        for (const c of chunks) {
          merged.set(c, pos);
          pos += c.length;
        }
        const wavBlob = encodeWavFromFloat32(merged, 24000);
        const url = URL.createObjectURL(wavBlob);
        const durationMs = Math.max(800, Math.round((totalSamples / 24000) * 1000));
        emitProgress({ status: 'ready', stage: 'Mithi Tiny Ready (On-Device)' });
        resFn({ ok: true, url, durationMs });
      } else if (m.type === 'error') {
        const errMsg = m.message || 'Local Mithi Tiny synthesis error';
        if (activeSynth && m.id === activeSynth.id) {
          const rej = activeSynth.reject;
          activeSynth = null;
          emitProgress({ status: 'ready', error: errMsg });
          rej(new Error(errMsg));
        } else if (!isReady) {
          initPromise = null;
          emitProgress({ status: 'error', error: errMsg });
          reject(new Error(errMsg));
        }
      }
    };

    worker.onerror = (err) => {
      const msg = err?.message || 'Mithi Tiny Worker crashed';
      initPromise = null;
      isReady = false;
      emitProgress({ status: 'error', error: msg });
      if (activeSynth) {
        activeSynth.reject(new Error(msg));
        activeSynth = null;
      }
      reject(new Error(msg));
    };

    emitProgress({ status: 'downloading', stage: 'Initializing Mithi Tiny (~10 MB)...', pct: 2 });
    worker.postMessage({
      type: 'init',
      base: MITHI_MODEL_BASE,
      threads: Math.min(4, navigator.hardwareConcurrency || 2),
      frontend: true,
    });
  });

  return initPromise;
}

export function stopLocalMithiSynthesis() {
  if (worker) {
    worker.postMessage({ type: 'stop' });
  }
  if (activeSynth) {
    activeSynth.reject(new DOMException('Cancelled', 'AbortError'));
    activeSynth = null;
  }
}

export async function synthesizeLocalMithi({
  text,
  langId = 'bn',
  voiceId = 'charvi',
  speed = 1.0,
  signal,
}) {
  if (!text || !text.trim()) {
    return { ok: false, error: 'Empty narration text' };
  }

  const safeVoice = voiceId === 'satvik' ? 'satvik' : 'charvi';
  const safeLang = ['bn', 'hi', 'en'].includes(langId) ? langId : 'en';
  const cacheKey = `${safeVoice}:${safeLang}:${text}`;

  if (wavCache.has(cacheKey)) {
    return { ok: true, ...wavCache.get(cacheKey), cached: true };
  }

  if (inFlightCache.has(cacheKey) && !signal?.aborted) {
    return inFlightCache.get(cacheKey);
  }

  if (signal?.aborted) {
    return { ok: false, aborted: true };
  }

  const task = synthChain.then(async () => {
    if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
    await ensureWorkerInitialized();
    if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');

    const id = ++synthCounter;
    emitProgress({ status: 'synthesizing', stage: `Speaking (${safeVoice}, ${safeLang.toUpperCase()})...` });

    return new Promise((resolve, reject) => {
      let settled = false;
      const timeoutId = setTimeout(() => {
        if (!settled) {
          settled = true;
          if (activeSynth && activeSynth.id === id) {
            stopLocalMithiSynthesis();
          }
          signal?.removeEventListener('abort', onAbort);
          reject(new Error('Local TTS synthesis timed out for this segment.'));
        }
      }, 25000);

      const onAbort = () => {
        if (activeSynth && activeSynth.id === id) {
          stopLocalMithiSynthesis();
        }
      };
      signal?.addEventListener('abort', onAbort, { once: true });

      activeSynth = {
        id,
        chunks: [],
        totalSamples: 0,
        resolve: (val) => {
          if (settled) return;
          settled = true;
          clearTimeout(timeoutId);
          signal?.removeEventListener('abort', onAbort);
          wavCache.set(cacheKey, { url: val.url, durationMs: val.durationMs });
          resolve(val);
        },
        reject: (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timeoutId);
          signal?.removeEventListener('abort', onAbort);
          reject(err);
        },
      };

      worker.postMessage({
        type: 'synth',
        id,
        text,
        lang: safeLang,
        voice: safeVoice,
        opts: { speed: Math.min(1.5, Math.max(0.7, speed)) },
      });
    });
  });

  synthChain = task.catch(() => {});

  const resultPromise = task
    .catch((err) => {
      if (err?.name === 'AbortError') return { ok: false, aborted: true };
      return { ok: false, error: err?.message || 'On-device Mithi Tiny TTS failed' };
    })
    .finally(() => {
      inFlightCache.delete(cacheKey);
    });

  inFlightCache.set(cacheKey, resultPromise);
  return resultPromise;
}
