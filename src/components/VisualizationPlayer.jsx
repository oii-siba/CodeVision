import React, { useRef, useState } from 'react';
import {
  Box,
  Monitor,
  GitBranch,
  Film,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Volume2,
  VolumeX,
  Subtitles,
  Download,
  AlertTriangle,
  RefreshCw,
  GraduationCap,
} from 'lucide-react';
import Scene3D from './Scene3D';
import VideoTutorialStage from './VideoTutorialStage';
import LearningIntroOverlay from './LearningIntroOverlay';
import { View2D, CodeFlowView } from './Views2DAndFlow';
import { getLocalizedStepText, UI_TEXT } from '../engine/i18nExplanations';

function formatTime(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const sec = String(totalSec % 60).padStart(2, '0');
  return `${min}:${sec}`;
}

export default function VisualizationPlayer({
  code,
  trace,
  currentStepIdx,
  totalElapsedMs,
  totalDurationMs,
  isBuffering,
  isPlaying,
  playbackSpeed,
  viewMode,
  qualityMode,
  onChangeQualityMode,
  expLang,
  audioEnabled,
  subtitlesEnabled,
  onTogglePlay,
  onPrevStep,
  onNextStep,
  onReplay,
  onReplayStep,
  onSelectStep,
  onChangeSpeed,
  onChangeViewMode,
  onToggleAudio,
  onToggleSubtitles,
  isRecording,
  exportProgress,
  onExportVideo,
  onCancelExport,
  introActive,
  introData,
  introSpeaking,
  onOpenIntro,
  onStartLearning,
  onSkipIntro,
  onPlayIntroAudio,
  onPauseIntroAudio,
}) {
  const containerRef = useRef(null);
  const [hdMode, setHdMode] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [inspectedVar, setInspectedVar] = useState(null);

  const steps = trace?.steps || [];
  const activeStep = steps[currentStepIdx] || steps[0];
  const effectiveTotalMs = totalDurationMs || trace?.totalDurationMs || 18000;
  const currentTimeMs =
    typeof totalElapsedMs === 'number'
      ? totalElapsedMs
      : activeStep
        ? activeStep.startMs + activeStep.durationMs * 0.5
        : 0;
  const progressPct = steps.length > 0 ? ((currentStepIdx + 1) / steps.length) * 100 : 0;

  const t = UI_TEXT[expLang] || UI_TEXT.en;
  const localized = getLocalizedStepText(activeStep, expLang);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const speeds = [0.5, 1, 1.5, 2];
  const cycleSpeed = () => {
    const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
    onChangeSpeed(speeds[nextIdx]);
  };

  return (
    <div
      ref={containerRef}
      className="card-premium flex flex-col rounded-3xl bg-white/95 p-3.5 dark:border-[#303B50] dark:bg-[#172033]"
    >
      {/* Top Toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-[#F7F8FC] p-1 dark:border dark:border-[#303B50] dark:bg-[#202A3D]">
          <button
            type="button"
            onClick={() => onChangeViewMode('auto')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
              viewMode === 'auto'
                ? 'btn-primary-gradient text-white'
                : 'text-[#475467] hover:text-[#0F172A] dark:text-[#A1AEC2] dark:hover:text-[#F1F5F9]'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>{t.viewAuto}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('3d')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
              viewMode === '3d'
                ? 'btn-primary-gradient text-white'
                : 'text-[#475467] hover:text-[#0F172A] dark:text-[#A1AEC2] dark:hover:text-[#F1F5F9]'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            <span>{t.view3d}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('2d')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
              viewMode === '2d'
                ? 'btn-primary-gradient text-white'
                : 'text-[#475467] hover:text-[#0F172A] dark:text-[#A1AEC2] dark:hover:text-[#F1F5F9]'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>{t.view2d}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('flow')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
              viewMode === 'flow'
                ? 'btn-primary-gradient text-white'
                : 'text-[#475467] hover:text-[#0F172A] dark:text-[#A1AEC2] dark:hover:text-[#F1F5F9]'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>{t.codeFlow}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {introData && (
            <button
              type="button"
              onClick={onOpenIntro}
              title="Lesson Introduction"
              className={`flex items-center gap-1 rounded-xl border px-2 py-1 text-xs font-semibold transition-colors ${
                introActive
                  ? 'border-[#7C3AED] bg-[#F3EEFF] text-[#7C3AED] dark:bg-[#202A3D] dark:text-[#C4B5FD]'
                  : 'border-[#E5E7F5] bg-[#F8F9FC] text-[#344054] hover:border-[#7C3AED]/40 dark:border-[#303B50] dark:bg-[#202A3D] dark:text-[#F1F5F9]'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Intro</span>
            </button>
          )}
          <select
            value={qualityMode}
            onChange={(e) => onChangeQualityMode(e.target.value)}
            aria-label="Visualization Quality Mode"
            className="rounded-xl border border-[#E5E7F5] bg-[#F8F9FC] px-2 py-1 text-xs font-semibold text-[#101828] focus:outline-none dark:border-[#303B50] dark:bg-[#202A3D] dark:text-[#F1F5F9]"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <button
            type="button"
            onClick={isRecording ? onCancelExport : onExportVideo}
            disabled={!isRecording && (!trace?.ok || steps.length === 0)}
            title={isRecording ? 'Cancel Export' : 'Export 1080p Narrated Video'}
            className={`flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-semibold transition-colors ${
              isRecording
                ? 'border-rose-400 bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300'
                : 'border-[#E5E7F5] bg-[#F8F9FC] text-[#344054] hover:border-[#7C3AED]/40 disabled:opacity-40 dark:border-[#303B50] dark:bg-[#202A3D] dark:text-[#F1F5F9]'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {isRecording
                ? exportProgress
                  ? `Cancel (${exportProgress.current}/${exportProgress.total})`
                  : t.exporting
                : t.exportVideo}
            </span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Fullscreen"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5E7F5] bg-[#F8F9FC] text-[#344054] transition-colors hover:border-[#7C3AED]/40 dark:border-[#303B50] dark:bg-[#202A3D] dark:text-[#F1F5F9]"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setHdMode((v) => !v)}
            className={`rounded-xl px-2.5 py-1 text-xs font-bold transition-all ${
              hdMode
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#6366F1] text-white shadow-sm'
                : 'border border-[#E5E7F5] bg-[#F8F9FC] text-[#475467] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            HD
          </button>
        </div>
      </div>

      {/* Main Stage Viewport */}
      <div className="relative h-[320px] w-full overflow-hidden rounded-2xl bg-[#0F172A] sm:h-[370px] lg:h-[400px]">
        {trace && !trace.ok ? (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="font-display text-base font-bold text-white">
              Accurate Visualization Unavailable
            </h3>
            <p className="mt-1.5 max-w-md text-xs text-slate-300">
              {trace.errors?.[0]?.message || 'Unable to parse or trace this code accurately.'}
            </p>
          </div>
        ) : introActive && introData ? (
          <LearningIntroOverlay
            intro={introData}
            audioEnabled={audioEnabled}
            introSpeaking={introSpeaking}
            onStartLearning={onStartLearning}
            onSkipIntro={onSkipIntro}
            onPlayIntroAudio={onPlayIntroAudio}
            onPauseIntroAudio={onPauseIntroAudio}
          />
        ) : (
          <>
            {viewMode === 'auto' && (
              <VideoTutorialStage
                code={code}
                step={activeStep}
                totalSteps={steps.length}
                expLang={expLang}
                qualityMode={qualityMode}
              />
            )}
            {viewMode === '3d' && (
              <Scene3D
                step={activeStep}
                hdMode={hdMode}
                onInspectVar={(v) => setInspectedVar(v)}
              />
            )}
            {viewMode === '2d' && <View2D step={activeStep} expLang={expLang} />}
            {viewMode === 'flow' && (
              <CodeFlowView
                steps={steps}
                currentStepIdx={currentStepIdx}
                onSelectStep={onSelectStep}
                expLang={expLang}
              />
            )}
          </>
        )}

        {/* Inspected 3D Variable Tooltip */}
        {inspectedVar && viewMode === '3d' && (
          <div className="absolute left-3 top-3 z-20 flex items-center gap-2 rounded-xl border border-white/15 bg-slate-900/85 px-3 py-1.5 text-xs text-white backdrop-blur-md">
            <span className="font-mono font-bold text-[#FF7A00]">{inspectedVar.name}</span>
            <span>= {String(inspectedVar.value)}</span>
            {inspectedVar.addr && (
              <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                {inspectedVar.addr}
              </span>
            )}
            <button
              type="button"
              onClick={() => setInspectedVar(null)}
              className="ml-1 text-slate-400 hover:text-white"
            >
              ×
            </button>
          </div>
        )}

        {/* Synchronized Subtitle Overlay */}
        {!introActive && subtitlesEnabled && (activeStep?.aiSubtitle || localized.subtitle) && viewMode !== 'flow' && (
          <div className="pointer-events-none absolute inset-x-4 bottom-14 z-20 flex justify-center">
            <div className="max-w-[90%] rounded-xl border border-white/15 bg-slate-950/80 px-4 py-2 text-center text-xs font-medium text-white shadow-lg backdrop-blur-md sm:text-sm">
              {isBuffering ? 'Buffering teacher audio...' : activeStep?.aiSubtitle || localized.subtitle}
            </div>
          </div>
        )}

        {/* Video-Style Player Control Bar */}
        {!introActive && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex items-center gap-2.5 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent px-3.5 pb-2.5 pt-5 text-white">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#101828] transition-transform hover:scale-105"
          >
            {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={onPrevStep}
            title="Previous Step"
            className="hidden h-7 w-7 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10 sm:flex"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onNextStep}
            title="Next Step"
            className="hidden h-7 w-7 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10 sm:flex"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onReplay}
            title="Replay From Start"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onReplayStep}
            title="Replay Current Step"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <span className="shrink-0 font-mono text-[11px] text-slate-200">
            {formatTime(currentTimeMs)} / {formatTime(effectiveTotalMs)}
          </span>

          {/* Interactive Timeline Scrubber */}
          <div className="relative flex flex-1 items-center">
            <input
              type="range"
              min={0}
              max={Math.max(0, steps.length - 1)}
              value={currentStepIdx}
              onChange={(e) => onSelectStep(Number(e.target.value))}
              aria-label="Execution Timeline"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25 accent-[#FF7A00]"
              style={{
                background: `linear-gradient(to right, #FF7A00 ${progressPct}%, rgba(255,255,255,0.25) ${progressPct}%)`,
              }}
            />
          </div>

          <button
            type="button"
            onClick={cycleSpeed}
            title="Playback Speed"
            className="rounded-md bg-white/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white hover:bg-white/25"
          >
            {playbackSpeed}x
          </button>

          <button
            type="button"
            onClick={onToggleSubtitles}
            title="Toggle Subtitles"
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
              subtitlesEnabled ? 'bg-white/20 text-[#FF9F43]' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            <Subtitles className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            title="Toggle Voice Narration"
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
              audioEnabled ? 'bg-white/20 text-[#FF9F43]' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            {audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
        </div>
        )}
      </div>
    </div>
  );
}
