import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Calculator, ArrowRight, CheckCircle2, XCircle, Sparkles } from 'lucide-react';

export default function CalculationPanel({ step, qualityMode = 'beginner' }) {
  const panelRef = useRef(null);
  const calculation = step?.calculation;
  const op = step?.operation;

  const isCondition = op === 'condition' || (op === 'loop' && step?.operator);
  const isAssign = op === 'assign' || op === 'deref_write' || op === 'loop_init';
  const showPanel = Boolean(calculation || isCondition || isAssign);

  useEffect(() => {
    if (!panelRef.current || !showPanel) return;
    const speedScale = qualityMode === 'beginner' ? 0.72 : qualityMode === 'intermediate' ? 1 : 1.45;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.timeScale(speedScale);
      tl.fromTo(
        '.cv-calc-stage-1',
        { y: 6, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.28, ease: 'power2.out' }
      )
        .fromTo(
          '.cv-calc-stage-2',
          { scale: 0.9, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.26, ease: 'power2.out' },
          '+=0.08'
        )
        .fromTo(
          '.cv-calc-stage-3',
          { scale: 0.88, opacity: 0 },
          { scale: 1.03, opacity: 1, duration: 0.3, ease: 'back.out(1.4)' },
          '+=0.08'
        );
    }, panelRef);

    return () => ctx.revert();
  }, [step?.stepIndex, qualityMode, showPanel]);

  if (!showPanel) return null;

  return (
    <div
      ref={panelRef}
      className="w-full rounded-2xl border border-[#FF7A00]/35 bg-gradient-to-r from-[#FFF8F1] via-white to-[#F6F3FF] p-3 shadow-soft dark:border-orange-500/40 dark:from-orange-950/35 dark:via-slate-900 dark:to-purple-950/35"
    >
      {calculation ? (
        <>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#C85300] dark:text-orange-300">
              <Calculator className="h-3.5 w-3.5" />
              <span>Step-by-Step Calculation</span>
            </div>
            {calculation.prevTargetVal !== undefined && (
              <span className="font-mono text-[10.5px] font-semibold text-[#475467] dark:text-slate-300">
                Previous {calculation.targetVar}: <strong>{String(calculation.prevTargetVal)}</strong>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 font-mono">
            <div className="cv-calc-stage-1 rounded-xl border border-blue-200 bg-white px-2.5 py-1 text-center shadow-sm dark:border-sky-500/30 dark:bg-slate-800">
              {qualityMode === 'beginner' && (
                <div className="text-[9px] font-semibold text-[#475467] dark:text-slate-400">
                  {calculation.leftName}
                </div>
              )}
              <div className="text-sm font-extrabold text-[#1D4ED8] dark:text-sky-300">
                {String(calculation.leftVal)}
              </div>
            </div>

            <span className="cv-calc-stage-2 text-base font-extrabold text-[#FF7A00]">
              {calculation.operator}
            </span>

            <div className="cv-calc-stage-1 rounded-xl border border-blue-200 bg-white px-2.5 py-1 text-center shadow-sm dark:border-sky-500/30 dark:bg-slate-800">
              {qualityMode === 'beginner' && (
                <div className="text-[9px] font-semibold text-[#475467] dark:text-slate-400">
                  {calculation.rightName}
                </div>
              )}
              <div className="text-sm font-extrabold text-[#1D4ED8] dark:text-sky-300">
                {String(calculation.rightVal)}
              </div>
            </div>

            <ArrowRight className="cv-calc-stage-2 h-4 w-4 text-[#7C3AED]" />

            <div className="cv-calc-stage-3 rounded-xl border border-[#FF7A00] bg-[#FF7A00] px-3 py-1 text-center text-white shadow-sm">
              <div className="text-[9px] font-bold text-white">New {calculation.targetVar}</div>
              <div className="text-sm font-extrabold text-white">{String(calculation.newTargetVal)}</div>
            </div>
          </div>
        </>
      ) : isCondition ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="cv-calc-stage-1 flex items-center gap-1.5 text-[11px] font-bold text-[#7C3AED] dark:text-purple-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Condition Evaluation:</span>
            <code className="rounded bg-white px-2 py-0.5 font-mono text-[#101828] ring-1 ring-[#E5E7F5] dark:bg-slate-800 dark:text-white">
              {step.operator}
            </code>
          </div>
          <div
            className={`cv-calc-stage-3 flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-extrabold ${
              step.conditionResult === false || step.resultValue === false
                ? 'bg-rose-500 text-white'
                : 'bg-emerald-500 text-white'
            }`}
          >
            {step.conditionResult === false || step.resultValue === false ? (
              <>
                <XCircle className="h-3.5 w-3.5" />
                <span>FALSE</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>TRUE</span>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
          <span className="cv-calc-stage-1 font-semibold text-[#475467] dark:text-slate-300">
            {step.operation === 'deref_write' ? `Dereference *ptr → ${step.targetVar}` : `Assign ${step.targetVar}`}
          </span>
          <ArrowRight className="cv-calc-stage-2 h-3.5 w-3.5 text-[#FF7A00]" />
          <span className="cv-calc-stage-3 rounded-lg bg-[#2563EB] px-2.5 py-0.5 font-extrabold text-white">
            {String(step.resultValue)}
          </span>
        </div>
      )}
    </div>
  );
}
