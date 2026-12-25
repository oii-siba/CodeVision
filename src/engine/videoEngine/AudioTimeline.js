/**
 * AudioTimeline
 * Manages on-device Mithi Tiny TTS synthesis, caching, and background
 * pre-buffering for upcoming steps. Free, unlimited, zero cloud TTS dependency.
 */

import { synthesizeLocalMithi } from '../localMithiTts.js';

export async function fetchAndCacheStepAudio({ text, expLang, voiceId, signal }) {
  if (!text || !text.trim()) {
    return { ok: false, error: 'Empty narration text' };
  }

  return synthesizeLocalMithi({
    text,
    langId: expLang,
    voiceId: voiceId || 'charvi',
    signal,
  });
}
