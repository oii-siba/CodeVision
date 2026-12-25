import React from 'react';
import {
  GraduationCap,
  Play,
  Volume2,
  Pause,
  RotateCcw,
  FastForward,
  Target,
  ListChecks,
  BookOpen,
} from 'lucide-react';

export default function LearningIntroOverlay({
  intro,
  audioEnabled,
  introSpeaking,
  onStartLearning,
  onSkipIntro,
  onPlayIntroAudio,
  onPauseIntroAudio,
}) {
  if (!intro) return null;

  return (
    <div className="flex h-full w-full flex-col justify-between overflow-y-auto bg-gradient-to-br from-[#FFFFFF] via-[#F8F9FC] to-[#F3EEFF]/70 p-4 text-[#101828] dark:from-[#0B1120] dark:via-[#131C33] dark:to-[#1B1642] dark:text-white sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="gradient-brand flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-sm">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#7C3AED] dark:text-purple-300">
              Lesson Introduction
            </div>
            <h3 className="font-display text-sm font-extrabold sm:text-base">{intro.topicTitle}</h3>
          </div>
        </div>

        {/* Audio Controls for Intro */}
        <div className="flex items-center gap-1.5">
          {introSpeaking ? (
            <button
              type="button"
              onClick={onPauseIntroAudio}
              className="flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800"
            >
              <Pause className="h-3 w-3" />
              <span>Pause Voice</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPlayIntroAudio}
              className="flex items-center gap-1 rounded-xl border border-[#E5E7F5] bg-white px-2.5 py-1 text-[11px] font-bold text-[#344054] shadow-sm hover:border-[#7C3AED]/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {audioEnabled ? <RotateCcw className="h-3 w-3 text-[#FF7A00]" /> : <Volume2 className="h-3 w-3 text-[#FF7A00]" />}
              <span>Replay Intro</span>
            </button>
          )}
        </div>
      </div>

      {/* Teaching Content Grid */}
      <div className="my-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {/* A. What We Learn & B. Problem */}
        <div className="space-y-2 rounded-2xl border border-[#E5E7F5] bg-white p-3 shadow-soft dark:border-white/10 dark:bg-slate-900/80">
          <div>
            <div className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-[#FF7A00]">
              <BookOpen className="h-3 w-3" />
              <span>What Are We Going to Learn?</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#344054] dark:text-slate-200">
              {intro.whatWeLearn}
            </p>
          </div>
          <div className="border-t border-[#E5E7F5] pt-2 dark:border-slate-800">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED] dark:text-purple-300">
              What Is the Problem?
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#475467] dark:text-slate-300">
              {intro.problemStatement}
            </p>
          </div>
        </div>

        {/* C. Plan & D. Main Goal */}
        <div className="space-y-2 rounded-2xl border border-[#E5E7F5] bg-white p-3 shadow-soft dark:border-white/10 dark:bg-slate-900/80">
          <div>
            <div className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-[#2563EB]">
              <ListChecks className="h-3 w-3" />
              <span>What Do We Need to Do?</span>
            </div>
            <ol className="mt-1 space-y-1 text-[11.5px] text-[#344054] dark:text-slate-200">
              {intro.planSteps.map((step, i) => (
                <li key={i} className="flex gap-1.5">
                  <span className="font-bold text-[#FF7A00]">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-xl bg-[#ECFDF3] p-2 dark:bg-emerald-950/40">
            <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-[#027A48] dark:text-emerald-300">
              <Target className="h-3 w-3" />
              <span>Main Goal (Output: {intro.expectedOutput})</span>
            </div>
            <p className="mt-0.5 text-[11.5px] font-medium text-[#065F46] dark:text-emerald-200">
              {intro.mainGoal}
            </p>
          </div>
        </div>
      </div>

      {/* E. Important Concepts */}
      <div className="mb-3 rounded-2xl border border-[#E5E7F5] bg-white/90 p-2.5 dark:border-white/10 dark:bg-slate-900/70">
        <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#475467] dark:text-slate-400">
          Before We Start — Key Concepts
        </div>
        <div className="flex flex-wrap gap-1.5">
          {intro.concepts.map((c) => (
            <div
              key={c.term}
              className="rounded-xl border border-[#E5E7F5] bg-[#F8F9FC] px-2.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-800"
            >
              <strong className="text-[#7C3AED] dark:text-purple-300">{c.term}:</strong>{' '}
              <span className="text-[#475467] dark:text-slate-300">{c.def}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <button
          type="button"
          onClick={onSkipIntro}
          className="flex items-center gap-1 rounded-xl border border-[#E5E7F5] bg-white px-3 py-2 text-xs font-semibold text-[#475467] hover:bg-[#F8F9FC] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          <FastForward className="h-3.5 w-3.5" />
          <span>Skip Introduction</span>
        </button>

        <button
          type="button"
          onClick={onStartLearning}
          className="gradient-brand flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold text-white shadow-glow transition-transform hover:scale-[1.02] sm:text-sm"
        >
          <Play className="h-4 w-4 fill-current" />
          <span>Start Learning</span>
        </button>
      </div>
    </div>
  );
}
