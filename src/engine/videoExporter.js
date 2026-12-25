/**
 * Deterministic 1080p Full HD (1920x1080 @ 30 FPS) Narrated Video Export Engine.
 * Combines a 1920x1080 Canvas video stream with a Web Audio narration stream
 * into a single MediaStream recorded by MediaRecorder.
 * Independent of UI playback, seeking, or user interaction.
 */

import { fetchAndCacheStepAudio } from './videoEngine/AudioTimeline.js';
import { getLocalizedStepText } from './i18nExplanations.js';

export function getSupportedVideoMime() {
  if (typeof MediaRecorder === 'undefined') return null;
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=h264,opus',
    'video/webm',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return { mime, ext: mime.includes('mp4') ? 'mp4' : 'webm' };
    }
  }
  return null;
}

function draw1080pFrame(ctx, { codeLines, step, totalSteps, title, subtitle, progressPct }) {
  const W = 1920;
  const H = 1080;

  // Clean off-white studio background
  ctx.fillStyle = '#F8F9FC';
  ctx.fillRect(0, 0, W, H);

  // Top header bar
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(48, 36, W - 96, 92);
  ctx.strokeStyle = '#E5E7F5';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 36, W - 96, 92);

  ctx.fillStyle = '#FF7A00';
  ctx.font = 'bold 30px Inter, sans-serif';
  ctx.fillText(`CodeVision  •  Step ${(step?.stepIndex ?? 0) + 1} / ${totalSteps}`, 84, 92);

  ctx.fillStyle = '#101828';
  ctx.font = '700 28px Inter, sans-serif';
  ctx.fillText((title || '').slice(0, 56), 620, 92);

  // Progress bar inside header
  ctx.fillStyle = '#E5E7F5';
  ctx.fillRect(48, 124, W - 96, 6);
  ctx.fillStyle = '#7C3AED';
  ctx.fillRect(48, 124, Math.round((W - 96) * Math.min(1, Math.max(0, progressPct))), 6);

  // Left Card: Code Spotlight
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(48, 156, 760, 690);
  ctx.strokeStyle = '#E5E7F5';
  ctx.strokeRect(48, 156, 760, 690);

  ctx.fillStyle = '#7C3AED';
  ctx.font = 'bold 26px Inter, sans-serif';
  ctx.fillText('Source Code Execution', 84, 210);

  const visibleLines = codeLines.slice(0, 13);
  visibleLines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const y = 260 + idx * 42;
    const isActive = step?.lineNumber === lineNum;
    if (isActive) {
      ctx.fillStyle = '#FFF3E6';
      ctx.fillRect(72, y - 28, 712, 38);
      ctx.strokeStyle = '#FF7A00';
      ctx.strokeRect(72, y - 28, 712, 38);
    }
    ctx.fillStyle = isActive ? '#FF7A00' : '#94A3B8';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(isActive ? '▶' : String(lineNum).padStart(2, ' '), 84, y);

    ctx.fillStyle = isActive ? '#101828' : '#475467';
    ctx.font = `${isActive ? 'bold ' : ''}22px monospace`;
    ctx.fillText((line || '').slice(0, 44), 130, y);
  });

  // Right Card: Live Memory, Arrays & Output
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(840, 156, 1032, 690);
  ctx.strokeStyle = '#E5E7F5';
  ctx.strokeRect(840, 156, 1032, 690);

  ctx.fillStyle = '#2563EB';
  ctx.font = 'bold 26px Inter, sans-serif';
  ctx.fillText('Memory, Arrays & State', 880, 210);

  const entries = Object.entries(step?.variables || {});
  const arrayEntries = entries.filter(([, v]) => Array.isArray(v));
  const scalarEntries = entries.filter(([, v]) => !Array.isArray(v));

  let cursorY = 245;
  arrayEntries.forEach(([name, arr]) => {
    ctx.fillStyle = '#EFF6FF';
    ctx.fillRect(880, cursorY, 952, 160);
    ctx.strokeStyle = '#BFDBFE';
    ctx.strokeRect(880, cursorY, 952, 160);

    ctx.fillStyle = '#1D4ED8';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`${name}[]`, 905, cursorY + 36);

    arr.slice(0, 8).forEach((val, idx) => {
      const x = 905 + idx * 112;
      const isIdxActive = step?.activeIndex === idx;
      ctx.fillStyle = isIdxActive ? '#FF7A00' : '#2563EB';
      ctx.fillRect(x, cursorY + 54, 92, 62);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(String(val), x + 32, cursorY + 95);
      ctx.fillStyle = isIdxActive ? '#FF7A00' : '#475467';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(`[${idx}]${isIdxActive ? ' ▲' : ''}`, x + 18, cursorY + 142);
    });
    cursorY += 184;
  });

  scalarEntries.slice(0, 6).forEach(([k, v], idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = 880 + col * 324;
    const y = cursorY + row * 135;
    const isTarget = k === step?.targetVar;
    ctx.fillStyle = isTarget ? '#FFF3E6' : '#EFF6FF';
    ctx.fillRect(x, y, 300, 114);
    ctx.strokeStyle = isTarget ? '#FF7A00' : '#BFDBFE';
    ctx.strokeRect(x, y, 300, 114);

    ctx.fillStyle = isTarget ? '#C85300' : '#1D4ED8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(k, x + 20, y + 36);

    ctx.fillStyle = '#101828';
    ctx.font = 'bold 36px monospace';
    const valStr = typeof v === 'object' && v?.__ptr ? v.__ptr : String(v);
    ctx.fillText(valStr.slice(0, 14), x + 20, y + 86);
  });

  // Output Pill inside right card
  ctx.fillStyle = '#ECFDF3';
  ctx.fillRect(880, 760, 952, 60);
  ctx.strokeStyle = '#A6F4C5';
  ctx.strokeRect(880, 760, 952, 60);
  ctx.fillStyle = '#027A48';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(`Console Output: ${step?.output || '—'}`, 905, 798);

  // Bottom Subtitle Bar
  ctx.fillStyle = '#101828';
  ctx.fillRect(48, 876, W - 96, 156);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 28px Inter, sans-serif';
  const sub = subtitle || '';
  ctx.fillText(sub.slice(0, 82), 84, 942);
  if (sub.length > 82) {
    ctx.fillText(sub.slice(82, 164), 84, 988);
  }
}

function drawCardFrame(ctx, { heading, subheading, lines = [], footer }) {
  const W = 1920;
  const H = 1080;
  ctx.fillStyle = '#F8F9FC';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(80, 80, W - 160, H - 160);
  ctx.strokeStyle = '#E5E7F5';
  ctx.lineWidth = 3;
  ctx.strokeRect(80, 80, W - 160, H - 160);

  ctx.fillStyle = '#FF7A00';
  ctx.font = 'bold 34px Inter, sans-serif';
  ctx.fillText(heading || 'CodeVision', 140, 175);

  ctx.fillStyle = '#101828';
  ctx.font = '800 44px Inter, sans-serif';
  ctx.fillText((subheading || '').slice(0, 62), 140, 245);

  lines.slice(0, 6).forEach((line, i) => {
    ctx.fillStyle = '#475467';
    ctx.font = '600 28px Inter, sans-serif';
    ctx.fillText((line || '').slice(0, 88), 140, 340 + i * 74);
  });

  if (footer) {
    ctx.fillStyle = '#101828';
    ctx.fillRect(80, H - 200, W - 160, 120);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px Inter, sans-serif';
    ctx.fillText(footer.slice(0, 88), 140, H - 130);
  }
}

export async function exportDeterministic1080pVideo({
  code,
  steps,
  introData,
  finalOutput,
  timeComplexity,
  spaceComplexity,
  expLang,
  voiceId,
  signal,
  onProgress,
}) {
  const format = getSupportedVideoMime();
  if (!format || !steps?.length) {
    throw new Error('MediaRecorder video export is not supported in this browser.');
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('Web Audio API is required for narrated video export.');
  }

  const audioCtx = new AudioCtx();
  const audioDest = audioCtx.createMediaStreamDestination();

  // Pre-fetch & decode Intro + Step + Summary narration clips deterministically
  const stepClips = [];

  if (introData) {
    let introBuf = null;
    if (introData.narrationScript) {
      const clipRes = await fetchAndCacheStepAudio({
        text: introData.narrationScript,
        expLang,
        voiceId,
        signal,
      });
      if (clipRes.ok && clipRes.url) {
        try {
          const arrBuf = await fetch(clipRes.url, { signal }).then((r) => r.arrayBuffer());
          introBuf = await audioCtx.decodeAudioData(arrBuf);
        } catch {
          introBuf = null;
        }
      }
    }
    stepClips.push({
      kind: 'intro',
      introData,
      title: introData.topicTitle,
      subtitle: introData.whatWeLearn,
      audioBuffer: introBuf,
      durMs: introBuf ? Math.max(3000, Math.round(introBuf.duration * 1000) + 400) : 4000,
    });
  }

  for (let i = 0; i < steps.length; i++) {
    if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
    onProgress && onProgress({ phase: 'audio', current: i + 1, total: steps.length });

    const step = steps[i];
    const loc = getLocalizedStepText(step, expLang);
    const narrationText = step.aiNarration || loc.narration;

    let audioBuffer = null;
    if (narrationText) {
      const clipRes = await fetchAndCacheStepAudio({
        text: narrationText,
        expLang,
        voiceId,
        signal,
      });
      if (clipRes.ok && clipRes.url) {
        try {
          const arrBuf = await fetch(clipRes.url, { signal }).then((r) => r.arrayBuffer());
          audioBuffer = await audioCtx.decodeAudioData(arrBuf);
        } catch {
          audioBuffer = null;
        }
      }
    }

    const durMs = audioBuffer ? Math.max(2000, Math.round(audioBuffer.duration * 1000) + 300) : step.durationMs || 3500;
    stepClips.push({
      kind: 'step',
      step,
      title: step.aiTitle || loc.visualEvent,
      subtitle: step.aiSubtitle || loc.subtitle || loc.title,
      audioBuffer,
      durMs,
    });
  }

  stepClips.push({
    kind: 'summary',
    title: 'Lesson Complete',
    subtitle: `Final Output: ${finalOutput || '—'}  |  Time: ${timeComplexity || 'O(1)'}  |  Space: ${spaceComplexity || 'O(1)'}`,
    audioBuffer: null,
    durMs: 3000,
  });

  // Create 1920x1080 canvas + combined video+audio MediaStream
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  const videoStream = canvas.captureStream(30);

  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...audioDest.stream.getAudioTracks(),
  ]);

  const chunks = [];
  const recorder = new MediaRecorder(combinedStream, {
    mimeType: format.mime,
    videoBitsPerSecond: 4_500_000,
    audioBitsPerSecond: 128_000,
  });
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const codeLines = (code || '').split(/\r?\n/);
  const totalDurationMs = stepClips.reduce((acc, c) => acc + c.durMs, 0);

  recorder.start(250);
  const startTime = performance.now();

  for (let i = 0; i < stepClips.length; i++) {
    if (signal?.aborted) {
      recorder.stop();
      await audioCtx.close();
      throw new DOMException('Cancelled', 'AbortError');
    }

    const clip = stepClips[i];
    onProgress && onProgress({ phase: 'render', current: i + 1, total: stepClips.length });

    let sourceNode = null;
    if (clip.audioBuffer) {
      sourceNode = audioCtx.createBufferSource();
      sourceNode.buffer = clip.audioBuffer;
      sourceNode.connect(audioDest);
      sourceNode.start();
    }

    const stepStart = performance.now();
    while (performance.now() - stepStart < clip.durMs) {
      if (signal?.aborted) {
        if (sourceNode) sourceNode.stop();
        recorder.stop();
        await audioCtx.close();
        throw new DOMException('Cancelled', 'AbortError');
      }
      const overallElapsed = performance.now() - startTime;
      if (clip.kind === 'intro') {
        drawCardFrame(ctx, {
          heading: 'CodeVision Lesson Introduction',
          subheading: clip.introData.topicTitle,
          lines: [
            `Learn: ${clip.introData.whatWeLearn}`,
            `Problem: ${clip.introData.problemStatement}`,
            `Goal: ${clip.introData.mainGoal}`,
          ],
          footer: `Expected Output: ${clip.introData.expectedOutput}`,
        });
      } else if (clip.kind === 'summary') {
        drawCardFrame(ctx, {
          heading: 'CodeVision Lesson Summary',
          subheading: 'Execution Complete',
          lines: [
            `Final Output: ${finalOutput || '—'}`,
            `Time Complexity: ${timeComplexity || 'O(1)'}`,
            `Space Complexity: ${spaceComplexity || 'O(1)'}`,
          ],
          footer: 'See the Code. Understand It. — CodeVision',
        });
      } else {
        draw1080pFrame(ctx, {
          codeLines,
          step: clip.step,
          totalSteps: steps.length,
          title: clip.title,
          subtitle: clip.subtitle,
          progressPct: overallElapsed / totalDurationMs,
        });
      }
      await new Promise((r) => setTimeout(r, 33)); // ~30 FPS
    }
  }

  const blob = await new Promise((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: format.mime }));
    recorder.stop();
  });

  await audioCtx.close();

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `codevision-1080p-tutorial.${format.ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);

  return {
    ok: true,
    ext: format.ext,
    mime: format.mime,
    width: 1920,
    height: 1080,
    fps: 30,
    hasAudioTrack: combinedStream.getAudioTracks().length > 0,
    durationMs: totalDurationMs,
    bytes: blob.size,
  };
}
