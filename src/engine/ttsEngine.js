/**
 * Device-Side Female Teacher Text-to-Speech Engine.
 * Primary: Oomni/mithi-tiny (on-device WASM/ONNX Web Worker, free & unlimited).
 * No paid cloud TTS APIs or API keys required.
 */

import {
  LOCAL_MITHI_VOICES,
  synthesizeLocalMithi,
  stopLocalMithiSynthesis,
} from './localMithiTts.js';

let activeAudioEl = null;

export const DEFAULT_FEMALE_VOICES = LOCAL_MITHI_VOICES;

export async function fetchVerifiedFemaleVoices() {
  return LOCAL_MITHI_VOICES;
}

const PREVIEW_LINES = {
  en: "Hi there! I'm Charvi, your CodeVision teacher. Let's walk through your code together!",
  bn: 'হ্যালো! আমি চার্বি, তোমার CodeVision টিচার। চলো একসাথে ধাপে ধাপে কোডটা বুঝে নিই!',
  hi: 'नमस्ते! मैं चार्वी हूँ, आपकी CodeVision टीचर। चलिए साथ मिलकर कोड समझते हैं!',
};

export function previewFemaleVoice({ voiceId = 'charvi', langId = 'bn', volume = 0.9, onDone, onError }) {
  return speakTeacherNarration({
    text: PREVIEW_LINES[langId] || PREVIEW_LINES.bn,
    langId,
    voiceId,
    volume,
    playbackSpeed: 1,
    onEnd: onDone,
    onError,
  });
}

const MALE_VOICE_KEYWORDS = [
  'david', 'mark', 'ravi', 'hemant', 'prabhat', 'rishi', 'daniel',
  'alex', 'fred', 'george', 'james', 'thomas', 'arthur', 'male', 'man ',
];

const FEMALE_VOICE_PRIORITY = [
  'swara', 'tanishaa', 'neerja', 'lekha', 'priya', 'heera', 'kalpana',
  'raveena', 'aditi', 'zira', 'jenny', 'aria', 'samantha', 'victoria',
  'karen', 'tessa', 'google हिन्दी', 'google বাংলা', 'female', 'woman',
];

const LANG_PREFIXES = {
  en: ['en-us', 'en-gb', 'en-in', 'en'],
  bn: ['bn-in', 'bn-bd', 'bn'],
  hi: ['hi-in', 'hi'],
};

export function selectFemaleVoice(voices, langId = 'en') {
  if (!voices || voices.length === 0) return null;
  const prefixes = LANG_PREFIXES[langId] || LANG_PREFIXES.en;
  const langMatched = voices.filter((v) =>
    prefixes.some((p) => (v.lang || '').toLowerCase().startsWith(p))
  );
  const pool = langMatched.length > 0 ? langMatched : voices;
  const nonMale = pool.filter(
    (v) => !MALE_VOICE_KEYWORDS.some((kw) => v.name.toLowerCase().includes(kw))
  );
  const candidates = nonMale.length > 0 ? nonMale : pool;
  for (const kw of FEMALE_VOICE_PRIORITY) {
    const match = candidates.find((v) => v.name.toLowerCase().includes(kw));
    if (match) return match;
  }
  return candidates[0] || null;
}

export function speakTeacherNarration({
  text,
  langId = 'bn',
  voiceId = 'charvi',
  playbackSpeed = 1,
  volume = 0.9,
  onStart,
  onEnd,
  onStatus,
  onError,
}) {
  if (!text) {
    if (onEnd) onEnd();
    return () => {};
  }

  stopNarration();

  let cancelled = false;
  const abortController = new AbortController();

  synthesizeLocalMithi({
    text,
    langId,
    voiceId,
    speed: playbackSpeed,
    signal: abortController.signal,
  }).then((res) => {
    if (cancelled || res.aborted) return;
    if (!res.ok || !res.url) {
      const msg = res.error || 'Local Mithi Tiny TTS unavailable on this device.';
      onError && onError(msg);
      onStatus && onStatus('error');
      onEnd && onEnd();
      return;
    }

    const audio = new Audio(res.url);
    audio.playbackRate = Math.min(2, Math.max(0.5, playbackSpeed));
    audio.volume = Math.min(1, Math.max(0, volume));
    activeAudioEl = audio;

    audio.onplay = () => {
      onStart && onStart(`Mithi Tiny (${voiceId})`);
      onStatus && onStatus('mithi-local');
    };
    audio.onended = () => {
      if (!cancelled && onEnd) onEnd();
    };
    audio.onerror = () => {
      if (!cancelled) {
        onError && onError('Audio playback failed on this device.');
        onEnd && onEnd();
      }
    };
    audio.play().catch((err) => {
      if (!cancelled) {
        onError && onError(err?.message || 'Audio playback blocked by browser.');
        onEnd && onEnd();
      }
    });
  });

  return () => {
    cancelled = true;
    abortController.abort();
    stopNarration();
  };
}

export function stopNarration() {
  stopLocalMithiSynthesis();
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.src = '';
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}
