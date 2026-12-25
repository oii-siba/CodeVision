import React from 'react';
import { Box, Terminal, Clock, Database, HardDrive, Lightbulb, ArrowRight } from 'lucide-react';
import { UI_TEXT } from '../engine/i18nExplanations';

export default function BottomInfoCards({ trace, activeStep, expLang, onTryNextPreset }) {
  const t = UI_TEXT[expLang] || UI_TEXT.en;

  const varsObj = activeStep?.variables || trace?.finalVariables || {};
  const varSummary =
    Object.entries(varsObj)
      .map(([k, v]) => `${k} = ${v}`)
      .join(', ') || '—';

  const outputText = activeStep?.output || trace?.finalOutput || t.noOutputYet;
  const memBytes = activeStep?.memoryBytes || trace?.memoryBytes || 0;

  return (
    <section className="mx-auto mt-4 max-w-[1440px] px-4 pb-8 lg:px-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {/* Variables */}
        <div className="rounded-2xl border border-[#E5E7F5] bg-white p-3.5 shadow-soft dark:border-[#303B50] dark:bg-[#172033]">
          <div className="mb-1 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] dark:bg-[#202A3D] dark:text-[#60A5FA]">
              <Box className="h-4 w-4" />
            </div>
            <span className="text-xs font-bold text-[#101828] dark:text-[#F1F5F9]">{t.variables}</span>
          </div>
          <div className="truncate font-mono text-xs font-medium text-[#475467] dark:text-[#A1AEC2]" title={varSummary}>
            {varSummary}
          </div>
        </div>

        {/* Output */}
        <div className="rounded-2xl border border-[#E5E7F5] bg-white p-3.5 shadow-soft dark:border-[#303B50] dark:bg-[#172033]">
          <div className="mb-1 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#202A3D] dark:text-[#60A5FA]">
              <Terminal className="h-4 w-4" />
            </div>
            <span className="text-xs font-bold text-[#101828] dark:text-[#F1F5F9]">{t.output}</span>
          </div>
          <div className="truncate font-mono text-xs font-semibold text-[#101828] dark:text-[#F1F5F9]" title={outputText}>
            {outputText}
          </div>
        </div>

        {/* Time Complexity */}
        <div className="rounded-2xl border border-[#E5E7F5] bg-white p-3.5 shadow-soft dark:border-[#303B50] dark:bg-[#172033]">
          <div className="mb-1 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F9FF] text-[#0284C7] dark:bg-[#202A3D] dark:text-[#38BDF8]">
              <Clock className="h-4 w-4" />
            </div>
            <span className="text-xs font-bold text-[#101828] dark:text-[#F1F5F9]">{t.timeComplexity}</span>
          </div>
          <div className="font-mono text-xs font-bold text-[#101828] dark:text-[#F1F5F9]">
            {trace?.timeComplexity || 'O(1)'}
          </div>
        </div>

        {/* Space Complexity */}
        <div className="rounded-2xl border border-[#E5E7F5] bg-white p-3.5 shadow-soft dark:border-[#303B50] dark:bg-[#172033]">
          <div className="mb-1 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F3EEFF] text-[#7C3AED] dark:bg-[#202A3D] dark:text-[#A78BFA]">
              <HardDrive className="h-4 w-4" />
            </div>
            <span className="text-xs font-bold text-[#101828] dark:text-[#F1F5F9]">{t.spaceComplexity}</span>
          </div>
          <div className="font-mono text-xs font-bold text-[#101828] dark:text-[#F1F5F9]">
            {trace?.spaceComplexity || 'O(1)'}
          </div>
        </div>

        {/* Memory Usage */}
        <div className="rounded-2xl border border-[#E5E7F5] bg-white p-3.5 shadow-soft dark:border-[#303B50] dark:bg-[#172033]">
          <div className="mb-1 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] dark:bg-[#202A3D] dark:text-[#60A5FA]">
              <Database className="h-4 w-4" />
            </div>
            <span className="text-xs font-bold text-[#101828] dark:text-[#F1F5F9]">{t.memoryUsage}</span>
          </div>
          <div className="font-mono text-xs font-semibold text-[#475467] dark:text-[#A1AEC2]">
            ~ {memBytes} {t.bytes}
          </div>
        </div>

        {/* Tip Card */}
        <div className="col-span-2 flex items-center justify-between gap-2 rounded-2xl border border-[#E5E7F5] bg-[#F3EEFF]/75 p-3.5 shadow-soft sm:col-span-1 dark:border-[#303B50] dark:bg-[#202A3D]">
          <div className="flex items-start gap-2">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A00]" />
            <p className="text-[11.5px] font-medium leading-snug text-[#344054] dark:text-[#F1F5F9]">
              {t.tipText}
            </p>
          </div>
          <button
            type="button"
            onClick={onTryNextPreset}
            title="Try next language example"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7C3AED] text-white shadow-sm transition-transform hover:scale-105"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
