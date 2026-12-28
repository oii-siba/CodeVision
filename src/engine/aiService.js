/**
 * Frontend client for the secure backend AI analysis endpoint (/api/analyze-trace).
 * Supports chunked processing for large programs (100-500+ lines / long traces),
 * in-memory caching, and AbortSignal cancellation.
 */

import { API_ENDPOINTS } from './apiConfig.js';

const clientCache = new Map();
const CHUNK_SIZE = 18;

export async function fetchAITeacherExplanations({
  code,
  languageId,
  expLang,
  teachingMode = 'beginner',
  tracedSteps,
  finalOutput,
  timeComplexity,
  spaceComplexity,
  signal,
  onProgress,
}) {
  const key = `${languageId}:${expLang}:${teachingMode}:${tracedSteps.length}:${code}`;
  if (clientCache.has(key)) {
    const cached = clientCache.get(key);
    if (onProgress) onProgress({ completed: tracedSteps.length, total: tracedSteps.length });
    return { ok: true, stepExplanations: cached, cached: true };
  }

  try {
    const allExplanations = [];
    if (onProgress) onProgress({ completed: 0, total: tracedSteps.length });

    for (let offset = 0; offset < tracedSteps.length; offset += CHUNK_SIZE) {
      if (signal?.aborted) {
        return { ok: false, aborted: true, error: 'Analysis cancelled.' };
      }

      const chunk = tracedSteps.slice(offset, offset + CHUNK_SIZE);
      const res = await fetch(API_ENDPOINTS.analyzeTrace, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal,
        body: JSON.stringify({
          code,
          languageId,
          expLang,
          teachingMode,
          tracedSteps: chunk,
          totalStepsCount: tracedSteps.length,
          finalOutput,
          timeComplexity,
          spaceComplexity,
        }),
      });

      const rawText = await res.text();
      if (!rawText && [500, 502, 503, 504].includes(res.status)) {
        return {
          ok: false,
          code: 'BACKEND_UNREACHABLE',
          error: `Backend API server is unreachable (HTTP ${res.status}).`,
        };
      }

      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        return {
          ok: false,
          code: 'BACKEND_UNREACHABLE',
          error: `Backend API returned non-JSON response (HTTP ${res.status}).`,
        };
      }

      if (!res.ok) {
        return {
          ok: false,
          code: data.code || `HTTP_${res.status}`,
          error: data.error || `AI service error (${res.status})`,
        };
      }

      if (Array.isArray(data.stepExplanations)) {
        allExplanations.push(...data.stepExplanations);
      }
      if (onProgress) {
        onProgress({
          completed: Math.min(tracedSteps.length, offset + chunk.length),
          total: tracedSteps.length,
        });
      }
    }

    clientCache.set(key, allExplanations);
    return { ok: true, stepExplanations: allExplanations, cached: false };
  } catch (err) {
    if (err.name === 'AbortError') {
      return { ok: false, aborted: true, error: 'Analysis cancelled.' };
    }
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Cannot connect to backend API. Using deterministic explanations.',
    };
  }
}
