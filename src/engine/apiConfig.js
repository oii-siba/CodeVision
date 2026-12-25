/**
 * Centralized API Configuration & Health Check.
 * Uses relative /api paths in both development (Vite middleware) and
 * production (Vercel serverless functions or standalone Express server).
 * Never hardcodes localhost or ports.
 */

const BASE = (import.meta?.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const API_ENDPOINTS = {
  health: `${BASE}/api/health`,
  voices: `${BASE}/api/voices`,
  analyzeTrace: `${BASE}/api/analyze-trace`,
  tts: `${BASE}/api/tts`,
};

export async function checkBackendHealth(signal) {
  try {
    const res = await fetch(API_ENDPOINTS.health, {
      method: 'GET',
      signal,
    });
    if (!res.ok) {
      return { ok: false, error: `Backend health check failed (HTTP ${res.status})` };
    }
    const data = await res.json();
    return { ok: Boolean(data.ok), ...data };
  } catch (err) {
    if (err.name === 'AbortError') return { ok: false, aborted: true };
    return { ok: false, error: 'Backend API is unreachable.' };
  }
}
