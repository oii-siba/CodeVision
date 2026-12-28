/**
 * TimelineController — Unified Master Playback Clock
 * Controls code highlighting, visual animation progress, audio narration,
 * subtitles, seeking, speed, and pause/resume from a single shared clock.
 */

import { fetchAndCacheStepAudio } from './AudioTimeline.js';
import { getLocalizedStepText } from '../i18nExplanations.js';
import { selectFemaleVoice } from '../ttsEngine.js';

const raf =
  typeof requestAnimationFrame !== 'undefined'
    ? requestAnimationFrame
    : (cb) => setTimeout(() => cb(performance.now()), 16);
const cancelRaf =
  typeof cancelAnimationFrame !== 'undefined' ? cancelAnimationFrame : clearTimeout;

export class TimelineController {
  constructor() {
    this.steps = [];
    this.currentStepIdx = 0;
    this.stepElapsedMs = 0;
    this.isPlaying = false;
    this.isBuffering = false;
    this.playbackSpeed = 1;
    this.volume = 0.9;
    this.audioEnabled = false;
    this.expLang = 'en';
    this.voiceId = 'cgSgspJ2msm6clMCkdW9';
    this.ttsNotice = '';

    this.listeners = new Set();
    this.rafId = null;
    this.lastFrameTs = null;
    this.activeAudio = null;
    this.fetchAbort = null;
    this.stepSessionId = 0;
    this.narratedSteps = new Set();
    this.narrationQueue = [];

    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => this.listeners.delete(fn);
  }

  emit() {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) fn(snap);
  }

  getTotalDurationMs() {
    return this.steps.reduce((acc, s) => acc + (s.durationMs || 4500), 0) || 4500;
  }

  getElapsedTotalMs() {
    let sum = 0;
    for (let i = 0; i < this.currentStepIdx && i < this.steps.length; i++) {
      sum += this.steps[i].durationMs || 4500;
    }
    return sum + this.stepElapsedMs;
  }

  getSnapshot() {
    const step = this.steps[this.currentStepIdx] || null;
    const stepDur = step?.durationMs || 4500;
    const stepProgress = Math.min(1, Math.max(0, this.stepElapsedMs / stepDur));
    return {
      currentStepIdx: this.currentStepIdx,
      stepElapsedMs: this.stepElapsedMs,
      stepProgress,
      totalElapsedMs: this.getElapsedTotalMs(),
      totalDurationMs: this.getTotalDurationMs(),
      isPlaying: this.isPlaying,
      isBuffering: this.isBuffering,
      playbackSpeed: this.playbackSpeed,
      audioEnabled: this.audioEnabled,
      ttsNotice: this.ttsNotice,
      narratedCount: this.narratedSteps.size,
    };
  }

  buildNarrationQueue(stepsList) {
    const queue = (stepsList || []).map((step, idx) => {
      const loc = getLocalizedStepText(step, this.expLang);
      return {
        stepIndex: idx,
        text: step.aiNarration || loc.narration || loc.detail || step.codeLine || '',
      };
    });
    this.narrationQueue = queue;
    if (queue.length > 0) {
      console.info(`[Narration] Generated ${queue.length} segments`);
    }
    return queue;
  }

  setSteps(newSteps, resetIndex = true) {
    this.stopMedia();
    this.steps = Array.isArray(newSteps) ? newSteps : [];
    this.narratedSteps = new Set();
    this.buildNarrationQueue(this.steps);
    if (resetIndex) {
      this.currentStepIdx = 0;
      this.stepElapsedMs = 0;
      this.isPlaying = false;
    } else {
      this.currentStepIdx = Math.min(this.currentStepIdx, Math.max(0, this.steps.length - 1));
    }
    this.emit();
  }

  /**
   * Updates AI-enriched step titles/details/narrations in-place WITHOUT
   * interrupting active audio or resetting playback position.
   */
  updateStepsMetadata(enrichedSteps) {
    if (!Array.isArray(enrichedSteps) || enrichedSteps.length === 0) return;
    this.steps = enrichedSteps;
    this.buildNarrationQueue(this.steps);
    this.emit();
  }

  retryCurrentAudio() {
    this.ttsNotice = '';
    if (!this.audioEnabled) this.audioEnabled = true;
    this.isPlaying = true;
    this.stepElapsedMs = 0;
    this.lastFrameTs = performance.now();
    this.startCurrentStepMedia();
    this.startClockLoop();
    this.emit();
  }

  setConfig({ expLang, voiceId, volume, playbackSpeed, audioEnabled }) {
    const langChanged = expLang !== undefined && expLang !== this.expLang;
    const voiceChanged = voiceId !== undefined && voiceId !== this.voiceId;
    const audioChanged = audioEnabled !== undefined && audioEnabled !== this.audioEnabled;

    if (expLang !== undefined) this.expLang = expLang;
    if (voiceId !== undefined) this.voiceId = voiceId;
    if (volume !== undefined) {
      this.volume = volume;
      if (this.activeAudio) this.activeAudio.volume = Math.min(1, Math.max(0, volume));
    }
    if (playbackSpeed !== undefined) {
      this.playbackSpeed = playbackSpeed;
      if (this.activeAudio) this.activeAudio.playbackRate = Math.min(2, Math.max(0.5, playbackSpeed));
    }
    if (audioEnabled !== undefined) {
      this.audioEnabled = audioEnabled;
    }

    if ((langChanged || voiceChanged || audioChanged) && this.isPlaying) {
      this.startCurrentStepMedia();
    } else if (audioChanged && !this.audioEnabled) {
      this.stopMedia();
    }
    this.emit();
  }

  play() {
    if (!this.steps.length) return;
    if (
      this.currentStepIdx >= this.steps.length - 1 &&
      this.stepElapsedMs >= (this.steps[this.currentStepIdx]?.durationMs || 4500) - 50
    ) {
      this.currentStepIdx = 0;
      this.stepElapsedMs = 0;
    }
    this.isPlaying = true;
    this.lastFrameTs = performance.now();

    // Resume paused audio at exact position instead of restarting from 0
    if (
      this.audioEnabled &&
      this.activeAudio &&
      this.activeAudio.paused &&
      this.stepElapsedMs > 0
    ) {
      this.activeAudio.playbackRate = Math.min(2, Math.max(0.5, this.playbackSpeed));
      this.activeAudio.volume = Math.min(1, Math.max(0, this.volume));
      this.activeAudio.play().catch(() => {});
    } else {
      this.startCurrentStepMedia();
    }

    this.startClockLoop();
    this.emit();
  }

  pause() {
    this.isPlaying = false;
    this.stopClockLoop();
    if (this.activeAudio && !this.activeAudio.paused) {
      this.activeAudio.pause();
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    this.emit();
  }

  seekToStep(idx, autoPlay = false) {
    const clamped = Math.max(0, Math.min(idx, Math.max(0, this.steps.length - 1)));
    this.stopMedia();
    this.currentStepIdx = clamped;
    this.stepElapsedMs = 0;
    this.lastFrameTs = performance.now();
    if (autoPlay) {
      this.isPlaying = true;
      this.startCurrentStepMedia();
      this.startClockLoop();
    }
    this.emit();
  }

  replayCurrentStep() {
    this.seekToStep(this.currentStepIdx, true);
  }

  handleVisibilityChange() {
    if (typeof document !== 'undefined' && !document.hidden) {
      this.lastFrameTs = performance.now();
    }
  }

  stopClockLoop() {
    if (this.rafId !== null) {
      cancelRaf(this.rafId);
      this.rafId = null;
    }
  }

  stopMedia() {
    this.stepSessionId++;
    this.isBuffering = false;
    if (this.fetchAbort) {
      this.fetchAbort.abort();
      this.fetchAbort = null;
    }
    if (this.activeAudio) {
      this.activeAudio.pause();
      this.activeAudio.onended = null;
      this.activeAudio.src = '';
      this.activeAudio = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  startClockLoop() {
    this.stopClockLoop();
    const tick = (now) => {
      if (!this.isPlaying) return;
      const dt = this.lastFrameTs ? Math.min(100, now - this.lastFrameTs) : 16;
      this.lastFrameTs = now;

      const step = this.steps[this.currentStepIdx];
      if (!step) {
        this.pause();
        return;
      }

      if (this.isBuffering) {
        this.rafId = raf(tick);
        return;
      }

      if (this.activeAudio && !this.activeAudio.paused) {
        // Master clock driven by actual audio playback position
        this.stepElapsedMs = this.activeAudio.currentTime * 1000;
        if (
          this.activeAudio.ended ||
          (Number.isFinite(this.activeAudio.duration) &&
            this.activeAudio.duration > 0 &&
            this.activeAudio.currentTime >= this.activeAudio.duration - 0.05)
        ) {
          this.narratedSteps.add(this.currentStepIdx);
          console.info(`[Narration] Completed segment ${this.currentStepIdx + 1}/${this.steps.length}`);
          this.advanceStep();
          return;
        }
      } else {
        // Master clock driven by high-res timer scaled by playbackSpeed
        this.stepElapsedMs += dt * this.playbackSpeed;
        const dur = step.durationMs || 4500;
        if (this.stepElapsedMs >= dur) {
          this.advanceStep();
          return;
        }
      }

      this.emit();
      this.rafId = raf(tick);
    };
    this.rafId = raf(tick);
  }

  advanceStep() {
    this.stopMedia();
    if (this.currentStepIdx < this.steps.length - 1) {
      this.currentStepIdx++;
      this.stepElapsedMs = 0;
      this.lastFrameTs = performance.now();
      this.startCurrentStepMedia();
      this.startClockLoop();
      this.emit();
    } else {
      this.stepElapsedMs = this.steps[this.currentStepIdx]?.durationMs || 4500;
      this.isPlaying = false;
      this.stopClockLoop();
      console.info(
        `[Narration] Narration finished successfully (${this.narratedSteps.size}/${this.steps.length} segments)`
      );
      this.emit();
    }
  }

  async startCurrentStepMedia() {
    this.stopMedia();
    if (!this.audioEnabled || !this.isPlaying) return;

    const step = this.steps[this.currentStepIdx];
    if (!step) return;

    if (this.narrationQueue.length !== this.steps.length) {
      this.buildNarrationQueue(this.steps);
    }

    const sessionId = this.stepSessionId;
    const stepIdx = this.currentStepIdx;
    const total = this.steps.length;
    const queueItem = this.narrationQueue[stepIdx];
    const loc = getLocalizedStepText(step, this.expLang);
    const narrationText = step.aiNarration || queueItem?.text || loc.narration;
    if (!narrationText) return;

    this.isBuffering = true;
    this.emit();

    const controller = new AbortController();
    this.fetchAbort = controller;

    let res = await fetchAndCacheStepAudio({
      text: narrationText,
      expLang: this.expLang,
      voiceId: this.voiceId,
      signal: controller.signal,
    });

    if (!res.ok && !res.aborted && sessionId === this.stepSessionId && this.isPlaying) {
      console.warn(`[Narration] Retrying segment ${stepIdx + 1}/${total}...`);
      res = await fetchAndCacheStepAudio({
        text: narrationText,
        expLang: this.expLang,
        voiceId: this.voiceId,
        signal: controller.signal,
      });
    }

    if (sessionId !== this.stepSessionId || !this.isPlaying) return;
    this.isBuffering = false;

    if (res.ok && res.url) {
      this.ttsNotice = '';
      step.durationMs = Math.max(2500, res.durationMs);
      step.narrationDurationMs = res.durationMs;

      const audio = new Audio(res.url);
      audio.playbackRate = Math.min(2, Math.max(0.5, this.playbackSpeed));
      audio.volume = Math.min(1, Math.max(0, this.volume));
      this.activeAudio = audio;

      console.info(`[Narration] Playing segment ${stepIdx + 1}/${total}`);

      audio.onended = () => {
        if (this.activeAudio !== audio) return;
        this.narratedSteps.add(stepIdx);
        console.info(`[Narration] Completed segment ${stepIdx + 1}/${total}`);
        if (sessionId === this.stepSessionId && this.isPlaying) {
          this.advanceStep();
        }
      };

      audio.onerror = () => {
        console.warn(`[Narration] Audio decode error on segment ${stepIdx + 1}/${total}, advancing queue`);
        this.activeAudio = null;
        if (sessionId === this.stepSessionId && this.isPlaying) {
          this.advanceStep();
        }
      };

      audio.play().catch(() => {
        if (sessionId === this.stepSessionId) {
          this.activeAudio = null;
          this.playWebSpeechFallback(narrationText, sessionId);
        }
      });

      // Pre-buffer next step audio in background
      const nextStep = this.steps[stepIdx + 1];
      if (nextStep) {
        const nextLoc = getLocalizedStepText(nextStep, this.expLang);
        const nextText = nextStep.aiNarration || this.narrationQueue[stepIdx + 1]?.text || nextLoc.narration;
        if (nextText) {
          fetchAndCacheStepAudio({
            text: nextText,
            expLang: this.expLang,
            voiceId: this.voiceId,
          });
        }
      }
    } else if (!res.aborted) {
      this.ttsNotice = res.error || 'Local Mithi Tiny TTS failed for a segment; continuing playback.';
      console.warn(`[Narration] Segment ${stepIdx + 1}/${total} failed: ${this.ttsNotice}`);
    }

    this.emit();
  }

  playWebSpeechFallback(text, sessionId) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const chosen = selectFemaleVoice(voices, this.expLang);
    if (chosen) {
      utt.voice = chosen;
      utt.lang = chosen.lang;
    } else {
      utt.lang = this.expLang === 'bn' ? 'bn-IN' : this.expLang === 'hi' ? 'hi-IN' : 'en-US';
    }
    utt.rate = Math.min(1.6, Math.max(0.7, 0.94 * this.playbackSpeed));
    utt.pitch = 1.08;
    utt.volume = Math.min(1, Math.max(0, this.volume));
    utt.onend = () => {
      this.narratedSteps.add(this.currentStepIdx);
      if (sessionId === this.stepSessionId && this.isPlaying) {
        this.advanceStep();
      }
    };
    window.speechSynthesis.speak(utt);
  }

  destroy() {
    this.pause();
    this.stopMedia();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    this.listeners.clear();
  }
}
