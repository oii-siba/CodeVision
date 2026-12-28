import React, { useState, useMemo } from 'react';
import { Lightbulb, Sparkles, BookOpen, Loader2, X, Volume2, ListChecks, ArrowRight, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { LANGUAGES, UI_TEXT, getLocalizedStepText } from '../engine/i18nExplanations';
import { analyzeSourceCoverage } from '../engine/sourceCoverage';

function MiniBlockPreview({ step }) {
  if (!step) return null;

  if (step.operation === 'binary_op' && step.operands?.length >= 2) {
    const leftVal = step.operands[0]?.value ?? '';
    const rightVal = step.operands[1]?.value ?? '';
    return (
      <div className="mt-2 flex items-center gap-2 rounded-xl bg-[#F8F9FC] px-3 py-2 dark:bg-slate-800/80">
        <span className="font-mono text-xs font-bold text-[#344054] dark:text-slate-200">
          {leftVal} {step.operator} {rightVal} =
        </span>
        <span className="flex h-7 min-w-[28px] items-center justify-center rounded-lg bg-gradient-to-br from-[#FF7A00] to-[#F59E0B] px-2 font-mono text-xs font-extrabold text-white shadow-sm">
          {String(step.resultValue)}
        </span>
      </div>
    );
  }

  if (step.targetVar && step.resultValue !== undefined && step.operation !== 'output') {
    return (
      <div className="mt-2 flex items-center gap-2.5 rounded-xl bg-[#F8F9FC] px-3 py-2 dark:bg-slate-800/80">
        <span className="flex h-7 min-w-[28px] items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#38BDF8] px-2 font-mono text-xs font-extrabold text-white shadow-sm">
          {String(step.resultValue)}
        </span>
        <span className="font-mono text-xs font-semibold text-[#101828] dark:text-slate-200">
          {step.targetVar} = {String(step.resultValue)}
        </span>
      </div>
    );
  }

  return null;
}

export default function ExplanationPanel({
  code,
  trace,
  steps,
  currentStepIdx,
  onSelectStep,
  expLang,
  onChangeExpLang,
  onOpenFullGuide,
  aiLoading,
  aiProgress,
  aiSource,
  aiNotice,
  ttsNotice,
  narratedCount = 0,
  onRetryAudio,
  backendStatus,
  onRetryAI,
  onCancelAI,
  voices,
  selectedVoiceId,
  onChangeVoice,
  onPreviewVoice,
  volume,
  onChangeVolume,
  mithiProgress,
  onTryNextPreset,
}) {
  const [panelTab, setPanelTab] = useState('steps');
  const t = UI_TEXT[expLang] || UI_TEXT.en;
  const coverage = useMemo(() => analyzeSourceCoverage(code, trace, expLang), [code, trace, expLang]);

  return (
    <div className="card-premium flex h-full flex-col rounded-3xl bg-white/95 p-4 dark:border-[#303B50] dark:bg-[#172033]">
      {/* Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex shrink-0 items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF3E6] text-[#FF7A00] dark:bg-[#202A3D]">
            <Lightbulb className="h-4 w-4" />
          </div>
          <h2 className="font-display text-[15px] font-bold text-[#101828] dark:text-[#F1F5F9]">
            {t.explanation}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenFullGuide}
            className="flex items-center gap-1 rounded-xl border border-[#7C3AED]/30 bg-[#F3EEFF] px-2 py-1 text-[11px] font-bold text-[#7C3AED] transition-colors hover:bg-[#7C3AED] hover:text-white dark:bg-purple-500/20 dark:text-purple-300"
          >
            <BookOpen className="h-3 w-3" />
            <span>{t.fullGuide}</span>
          </button>
          <select
            value={expLang}
            onChange={(e) => onChangeExpLang(e.target.value)}
            aria-label="Explanation Language"
            className="rounded-xl border border-[#E5E7F5] bg-[#F8F9FC] px-2 py-1 text-xs font-semibold text-[#101828] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id} className="dark:bg-slate-900">
                {lang.nativeLabel}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Female Teacher Voice Selector + Preview + Volume */}
      <div className="mb-3 rounded-2xl border border-[#E5E7F5] bg-[#F8F9FC] p-2.5 dark:border-slate-700 dark:bg-slate-800/80">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#344054] dark:text-slate-300">
            {t.voiceTeacher}
          </span>
          <button
            type="button"
            onClick={onPreviewVoice}
            className="flex items-center gap-1 rounded-lg bg-[#FFF3E6] px-2 py-0.5 text-[11px] font-bold text-[#C85300] transition-colors hover:bg-[#FF7A00] hover:text-white dark:bg-orange-500/20 dark:text-orange-300"
          >
            <Volume2 className="h-3 w-3" />
            <span>{t.previewVoice}</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedVoiceId}
            onChange={(e) => onChangeVoice(e.target.value)}
            aria-label="Female Teacher Voice"
            className="min-w-0 flex-1 rounded-xl border border-[#E5E7F5] bg-white px-2 py-1 text-[11px] font-medium text-[#101828] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            {(voices || []).map((v) => (
              <option key={v.voice_id} value={v.voice_id}>
                {v.name}
              </option>
            ))}
          </select>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => onChangeVolume(Number(e.target.value))}
            title={`Volume: ${Math.round(volume * 100)}%`}
            aria-label="Voice Volume"
            className="w-16 cursor-pointer accent-[#7C3AED]"
          />
        </div>
        {mithiProgress && (mithiProgress.status === 'downloading' || mithiProgress.status === 'synthesizing') && (
          <div className="mt-2">
            <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-[#7C3AED] dark:text-purple-300">
              <span className="truncate">{mithiProgress.stage}</span>
              {mithiProgress.status === 'downloading' && <span>{mithiProgress.pct}%</span>}
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7F5] dark:bg-slate-700">
              <div
                className="gradient-brand h-full transition-all duration-200"
                style={{ width: `${mithiProgress.status === 'downloading' ? mithiProgress.pct : 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* AI Status / Progress Banner */}
      {aiLoading && (
        <div className="mb-3 flex items-center justify-between rounded-xl border border-[#7C3AED]/30 bg-[#F3EEFF] px-3 py-2 text-xs font-semibold text-[#7C3AED] dark:border-[#303B50] dark:bg-[#202A3D] dark:text-[#C4B5FD]">
          <div className="flex items-center gap-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>
              {aiProgress && aiProgress.total > 0
                ? `Explaining step ${aiProgress.completed} of ${aiProgress.total}...`
                : 'Generating AI teacher explanation...'}
            </span>
          </div>
          <button
            type="button"
            onClick={onCancelAI}
            className="flex items-center gap-0.5 rounded-lg bg-white/80 px-2 py-0.5 text-[11px] font-bold text-rose-600 hover:bg-white dark:bg-[#172033]"
          >
            <X className="h-3 w-3" />
            Cancel
          </button>
        </div>
      )}
      {backendStatus === 'checking' && (
        <div className="mb-2.5 flex items-center gap-2 rounded-xl border border-[#E5E7F5] bg-[#F8F9FC] px-3 py-1.5 text-[11px] font-medium text-[#475467] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7C3AED]" />
          <span>Connecting to AI & voice backend...</span>
        </div>
      )}
      {!aiLoading && aiSource === 'ai' && (
        <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-emerald-300/60 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            AI Teacher ({steps.length} steps)
          </span>
          <span className="text-[10px] opacity-85">
            Voice: {narratedCount}/{steps.length}
          </span>
        </div>
      )}
      {!aiLoading && aiNotice && (
        <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-1.5 text-[11px] font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <span>{aiNotice}</span>
          {onRetryAI && (
            <button
              type="button"
              onClick={onRetryAI}
              className="shrink-0 rounded-lg bg-amber-200/70 px-2 py-0.5 text-[10px] font-bold text-amber-900 hover:bg-amber-300"
            >
              Retry
            </button>
          )}
        </div>
      )}
      {ttsNotice && (
        <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-rose-300/60 bg-rose-50 px-3 py-1.5 text-[11px] font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          <span>Voice Notice: {ttsNotice}</span>
          {onRetryAudio && (
            <button
              type="button"
              onClick={onRetryAudio}
              className="shrink-0 rounded-lg bg-rose-200/80 px-2 py-0.5 text-[10px] font-bold text-rose-900 hover:bg-rose-300"
            >
              Retry Voice
            </button>
          )}
        </div>
      )}

      {/* Coverage Summary Strip (Code vs Explanation vs Narration) */}
      <div className="mb-2.5 grid grid-cols-3 gap-1.5 rounded-xl border border-[#E5E7F5] bg-[#F8F9FC] p-1.5 text-center text-[10px] font-semibold dark:border-[#303B50] dark:bg-[#202A3D]">
        <div>
          <div className="text-[#667085] dark:text-[#A1AEC2]">Code</div>
          <div className="font-bold text-[#101828] dark:text-[#F1F5F9]">
            {coverage.executedCount}/{coverage.executableTotal} ({coverage.codeCoveragePct}%)
          </div>
        </div>
        <div>
          <div className="text-[#667085] dark:text-[#A1AEC2]">Explained</div>
          <div className="font-bold text-[#7C3AED] dark:text-[#C4B5FD]">
            {coverage.executedCount + coverage.staticCount}/{coverage.executableTotal} ({coverage.explanationCoveragePct}%)
          </div>
        </div>
        <div>
          <div className="text-[#667085] dark:text-[#A1AEC2]">Narration</div>
          <div className="font-bold text-[#FF7A00]">
            {narratedCount}/{steps.length} ({steps.length ? Math.round((narratedCount / steps.length) * 100) : 0}%)
          </div>
        </div>
      </div>

      {/* Steps vs Line Coverage Switcher */}
      <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl bg-[#F8F9FC] p-1 dark:border dark:border-[#303B50] dark:bg-[#202A3D]">
        <button
          type="button"
          onClick={() => setPanelTab('steps')}
          className={`flex-1 rounded-lg py-1 text-[11px] font-bold transition-all ${
            panelTab === 'steps'
              ? 'bg-white text-[#101828] shadow-sm dark:bg-[#172033] dark:text-[#F1F5F9]'
              : 'text-[#667085] dark:text-[#A1AEC2]'
          }`}
        >
          Steps ({steps.length})
        </button>
        <button
          type="button"
          onClick={() => setPanelTab('coverage')}
          className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-1 text-[11px] font-bold transition-all ${
            panelTab === 'coverage'
              ? 'bg-white text-[#101828] shadow-sm dark:bg-[#172033] dark:text-[#F1F5F9]'
              : 'text-[#667085] dark:text-[#A1AEC2]'
          }`}
        >
          <ListChecks className="h-3 w-3" />
          <span>Coverage ({coverage.coveragePct}%)</span>
        </button>
      </div>

      {/* Step-by-Step Timeline OR Full Source Coverage Map */}
      {panelTab === 'coverage' ? (
        <div className="flex-1 space-y-1.5 overflow-y-auto pr-1 lg:max-h-[400px]">
          {coverage.lineCoverage.map((lc) => {
            const firstStepIdx = steps.findIndex((s) => s.lineNumber === lc.lineNumber);
            const badgeCls =
              lc.badgeColor === 'emerald'
                ? 'bg-emerald-100 text-emerald-700'
                : lc.badgeColor === 'amber'
                  ? 'bg-amber-100 text-amber-800'
                  : lc.badgeColor === 'rose'
                    ? 'bg-rose-100 text-rose-700'
                    : lc.badgeColor === 'blue'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-slate-100 text-slate-600';
            return (
              <button
                key={lc.lineNumber}
                type="button"
                onClick={() => firstStepIdx >= 0 && onSelectStep(firstStepIdx)}
                className="w-full rounded-xl border border-[#E5E7F5] bg-[#F8F9FC] p-2 text-left transition-colors hover:border-[#7C3AED]/40 dark:border-slate-800 dark:bg-slate-800/70"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-bold text-[#101828] dark:text-white">
                    L{lc.lineNumber}: {lc.raw.trim() || '(blank)'}
                  </span>
                  <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9.5px] font-bold ${badgeCls}`}>
                    {lc.status}
                  </span>
                </div>
                <p className="mt-1 text-[10.5px] text-[#475467] dark:text-slate-300">
                  {lc.staticExplanation}
                </p>
              </button>
            );
          })}
        </div>
      ) : (
      <div className="relative flex-1 space-y-3 overflow-y-auto pr-1 lg:max-h-[400px]">
        {steps.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E5E7F5] p-6 text-center text-xs text-[#667085]">
            {t.readyToRun}
          </div>
        ) : (
          steps.map((step, idx) => {
            const isActive = idx === currentStepIdx;
            const loc = getLocalizedStepText(step, expLang);

            return (
              <motion.button
                key={step.stepIndex}
                type="button"
                onClick={() => onSelectStep(idx)}
                initial={false}
                animate={{ scale: isActive ? 1 : 0.99 }}
                className={`group relative flex w-full gap-3 rounded-2xl border p-3 text-left transition-all ${
                  isActive
                    ? 'border-[#7C3AED]/45 bg-[#F8F6FF] shadow-soft dark:border-[#FF7A00]/60 dark:bg-[#202A3D]'
                    : 'border-[#E5E7F5]/80 bg-white hover:border-[#7C3AED]/25 hover:bg-[#F8F9FC] dark:border-[#303B50] dark:bg-[#1C2333] dark:hover:border-[#475569] dark:hover:bg-[#202A3D]'
                }`}
              >
                {/* Step Number Badge */}
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    isActive
                      ? 'gradient-brand text-white shadow-sm'
                      : 'bg-[#7C3AED]/15 text-[#7C3AED] dark:bg-purple-500/20 dark:text-purple-300'
                  }`}
                >
                  {idx + 1}
                </div>

                {/* Step Content */}
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold leading-relaxed text-[#101828] dark:text-[#F1F5F9]">
                    {step.aiTitle || loc.title}
                  </p>
                  {step.aiDetail && (
                    <p className="mt-1 text-[12px] leading-relaxed text-[#475467] dark:text-[#A1AEC2]">
                      {step.aiDetail}
                    </p>
                  )}

                  <div className="mt-1.5 inline-block rounded-lg bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11.5px] font-medium text-[#334155] dark:bg-[#172033] dark:border dark:border-[#303B50] dark:text-[#F1F5F9]">
                    {step.codeLine}
                  </div>

                  <MiniBlockPreview step={step} />

                  {isActive && step.memoryChanges && step.memoryChanges !== 'No variable mutation' && (
                    <div className="mt-2 rounded-lg bg-[#FFF8F1] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#C85300] dark:bg-orange-500/10 dark:text-orange-300">
                      State: {step.memoryChanges}
                    </div>
                  )}

                  {isActive && step.aiCommonMistake && (
                    <div className="mt-1.5 rounded-lg bg-rose-50 px-2.5 py-1 text-[10.5px] text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">
                      <strong>Tip:</strong> {step.aiCommonMistake}
                    </div>
                  )}

                  {isActive && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold text-[#7C3AED] dark:text-purple-300">
                      <Sparkles className="h-3 w-3" />
                      <span>{loc.visualEvent}</span>
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })
        )}
      </div>
      )}
      {/* Pro Tip Rocket Card */}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[#E6E8F6] bg-gradient-to-r from-[#FFF8F1] via-[#F9F7FF] to-[#F3EEFF] p-3 dark:border-[#303B50] dark:bg-none dark:bg-[#202A3D]">
        <div className="flex items-start gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FF7A00] to-[#F59E0B] text-white shadow-sm">
            <Star className="h-3.5 w-3.5 fill-current" />
          </div>
          <div className="leading-snug">
            <div className="text-[11.5px] font-bold text-[#0F172A] dark:text-[#F1F5F9]">Pro Tip</div>
            <p className="text-[11px] text-[#475467] dark:text-[#A1AEC2]">
              Try different examples to explore more concepts!
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M22 4C16 5 11 10 9 16L16 23C22 21 27 16 28 10L22 4Z" fill="#7C3AED" />
            <path d="M18 14C16.9 14 16 13.1 16 12C16 10.9 16.9 10 18 10C19.1 10 20 10.9 20 12C20 13.1 19.1 14 18 14Z" fill="#FFFFFF" />
            <path d="M9 16L5 20L10 21L11 26L15 22L9 16Z" fill="#FF7A00" />
          </svg>
          {onTryNextPreset && (
            <button
              type="button"
              onClick={onTryNextPreset}
              title="Try next example"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7C3AED] text-white shadow-sm transition-transform hover:scale-105"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
