import React, { useEffect, useRef, useMemo } from 'react';
import gsap from 'gsap';
import { Terminal, Repeat, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { buildMemorySceneModel } from '../engine/memoryVisualizer';
import { getLocalizedStepText } from '../engine/i18nExplanations';
import CalculationPanel from './visualizers/CalculationPanel';
import {
  LoopHierarchyVisualizer,
  ArrayAndSortVisualizer,
  LinkedListAndPointerVisualizer,
  RecursionStackVisualizer,
} from './visualizers/SpecializedVisualizers';

export default function VideoTutorialStage({
  code,
  step,
  totalSteps = 1,
  expLang,
  qualityMode = 'beginner',
}) {
  const stageRef = useRef(null);
  const activeCardRef = useRef(null);
  const outputRef = useRef(null);

  const scene = useMemo(() => buildMemorySceneModel(step), [step]);
  const localized = useMemo(() => getLocalizedStepText(step, expLang), [step, expLang]);
  const codeLines = useMemo(() => (code || '').split(/\r?\n/), [code]);

  const topFrame = scene.stackFrames[scene.stackFrames.length - 1];
  const scalarAndPtrs = (topFrame?.items || []).filter((i) => i.kind !== 'array');
  const arrays = (topFrame?.items || []).filter((i) => i.kind === 'array');
  const heapNodes = scene.heapNodes || [];
  const varsBefore = step?.variablesBefore || {};
  const isFinalStep = step && totalSteps > 0 && step.stepIndex === totalSteps - 1;

  const animDuration =
    qualityMode === 'beginner' ? 0.62 : qualityMode === 'intermediate' ? 0.42 : 0.25;

  useEffect(() => {
    if (!stageRef.current) return;
    const ctx = gsap.context(() => {
      if (activeCardRef.current) {
        gsap.fromTo(
          activeCardRef.current,
          { scale: 0.92, y: 8 },
          { scale: 1.03, y: 0, duration: animDuration, ease: 'power2.out' }
        );
      }
      gsap.fromTo(
        '.cv-video-line-active',
        { x: -6, opacity: 0.7 },
        { x: 0, opacity: 1, duration: animDuration * 0.8, ease: 'power2.out' }
      );
      gsap.fromTo(
        '.cv-calc-panel',
        { y: 8, opacity: 0.75 },
        { y: 0, opacity: 1, duration: animDuration, ease: 'power2.out' }
      );
      gsap.fromTo(
        '.cv-idx-pointer',
        { y: 5, opacity: 0 },
        { y: 0, opacity: 1, duration: animDuration * 0.75, ease: 'power2.out' }
      );
      if (outputRef.current && step?.operation === 'output') {
        gsap.fromTo(
          outputRef.current,
          { scale: 0.94, opacity: 0 },
          { scale: 1, opacity: 1, duration: animDuration, ease: 'power2.out' }
        );
      }
    }, stageRef);

    return () => ctx.revert();
  }, [step?.stepIndex, step?.operation, animDuration]);

  return (
    <div
      ref={stageRef}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#F8F9FC] to-[#F3EEFF]/60 p-3.5 text-[#101828] dark:bg-none dark:bg-[#172033] dark:text-[#F1F5F9] sm:p-4"
    >
      {/* Top Studio Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 rounded-full border border-[#E5E7F5] bg-white px-3 py-1 text-[11px] font-bold text-[#101828] shadow-sm dark:border-[#303B50] dark:bg-[#202A3D] dark:text-[#F1F5F9]">
          <span className="h-2 w-2 rounded-full bg-[#FF7A00]" />
          <span>
            Step {(step?.stepIndex ?? 0) + 1}/{totalSteps}: {step?.aiTitle || localized.visualEvent || 'Execution'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(step?.operation === 'loop' || step?.operation === 'loop_init') && (
            <span
              className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                step.conditionResult === false
                  ? 'bg-rose-50 text-rose-700 ring-rose-300 dark:bg-rose-500/20 dark:text-rose-300'
                  : 'bg-[#FFF3E6] text-[#C85300] ring-[#FF7A00]/35 dark:bg-amber-500/20 dark:text-amber-300'
              }`}
            >
              <Repeat className="h-3 w-3" />
              {step.operation === 'loop_init'
                ? `Init ${step.targetVar} = ${step.resultValue}`
                : step.conditionResult === false
                  ? `${step.operator} → FALSE (Exit)`
                  : `Iter ${step.loopIteration || 1}: ${step.operator || 'Loop'} → TRUE`}
            </span>
          )}

          {step?.operation === 'condition' && (
            <span
              className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                step.resultValue
                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300'
                  : 'bg-rose-50 text-rose-700 ring-rose-300 dark:bg-rose-500/20 dark:text-rose-300'
              }`}
            >
              {step.resultValue ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
              {step.operator} → {String(step.resultValue)}
            </span>
          )}

          {isFinalStep && (
            <span className="flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              <Sparkles className="h-3 w-3" />
              Complete
            </span>
          )}
        </div>
      </div>

      {/* Main Split Stage: Live Code Spotlight (Left) + Specialized Visualizers (Right) */}
      <div className="my-2 grid flex-1 grid-cols-1 gap-3 overflow-hidden sm:grid-cols-12">
        {/* Live Code Spotlight */}
        <div className="hidden overflow-y-auto rounded-2xl border border-[#E5E7F5] bg-white p-2.5 font-mono text-[11px] shadow-soft dark:border-[#303B50] dark:bg-[#1C2333] sm:col-span-5 sm:block">
          {codeLines.map((lineText, idx) => {
            const lineNum = idx + 1;
            const isActive = step?.lineNumber === lineNum;
            return (
              <div
                key={lineNum}
                className={`flex items-center gap-2 rounded-lg px-2 py-0.5 transition-colors ${
                  isActive
                    ? 'cv-video-line-active bg-gradient-to-r from-[#FFF3E6] to-[#F3EEFF] font-bold text-[#101828] ring-1 ring-[#FF7A00]/50 dark:bg-none dark:bg-[#202A3D] dark:text-[#F1F5F9] dark:ring-[#FF7A00]/60'
                    : 'text-[#667085] opacity-75 dark:text-[#A1AEC2]'
                }`}
              >
                <span className="w-4 shrink-0 text-right text-[10px] opacity-60">{lineNum}</span>
                <span className="w-3 shrink-0 text-[#FF7A00]">{isActive ? '▶' : ''}</span>
                <span className="truncate">{lineText || ' '}</span>
              </div>
            );
          })}
        </div>

        {/* Specialized Visualizers Stage */}
        <div className="flex flex-col items-center justify-center gap-2.5 overflow-y-auto rounded-2xl border border-[#E5E7F5] bg-white/90 p-3 shadow-soft dark:border-[#303B50] dark:bg-[#202A3D] sm:col-span-7">
          <LoopHierarchyVisualizer loopStack={step?.loopStack} step={step} />
          <RecursionStackVisualizer
            stackFrames={scene.stackFrames}
            step={step}
            qualityMode={qualityMode}
          />

          <ArrayAndSortVisualizer
            arrays={arrays}
            activeIndex={scene.activeIndex}
            step={step}
            qualityMode={qualityMode}
            comparisonsCount={step?.comparisonsCount || 0}
            swapsCount={step?.swapsCount || 0}
          />

          {/* 2D DP / Matrix Table Visualizer */}
          {scalarAndPtrs
            .filter((item) => Array.isArray(item.value) && Array.isArray(item.value[0]))
            .map((mat) => (
              <div
                key={mat.name}
                className="w-full overflow-x-auto rounded-2xl border border-[#E5E7F5] bg-[#F8F9FC] p-2.5 dark:border-[#303B50] dark:bg-[#172033]"
              >
                <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-bold text-[#7C3AED] dark:text-[#C4B5FD]">
                  <span>2D Table: {mat.name}</span>
                  <span>
                    {mat.value.length}×{mat.value[0]?.length || 0}
                  </span>
                </div>
                <table className="mx-auto border-collapse font-mono text-[10px]">
                  <tbody>
                    {mat.value.slice(0, 7).map((row, rIdx) => (
                      <tr key={rIdx}>
                        <td className="pr-1.5 text-right font-bold text-[#667085] dark:text-[#A1AEC2]">
                          [{rIdx}]
                        </td>
                        {row.slice(0, 12).map((cell, cIdx) => {
                          const isCellActive =
                            step?.activeArray === mat.name &&
                            step?.activeRow === rIdx &&
                            step?.activeCol === cIdx;
                          return (
                            <td
                              key={cIdx}
                              className={`h-5 min-w-[22px] border px-1 text-center font-bold transition-colors ${
                                isCellActive
                                  ? 'border-[#FF7A00] bg-[#FF7A00] text-white'
                                  : cell === true
                                    ? 'border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300'
                                    : 'border-[#E5E7F5] bg-white text-[#475467] dark:border-[#303B50] dark:bg-[#1C2333] dark:text-[#A1AEC2]'
                              }`}
                            >
                              {typeof cell === 'boolean' ? (cell ? 'T' : 'F') : String(cell)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

          <CalculationPanel step={step} qualityMode={qualityMode} />

          {/* Scalar & Pointer Memory Blocks with Visual Focus */}
          {scalarAndPtrs.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {scalarAndPtrs.map((item) => {
                const isTarget = item.isTarget;
                const isActive = item.isActive || isTarget;
                const beforeVal = varsBefore[item.name];
                const changed = beforeVal !== undefined && String(beforeVal) !== String(item.value);

                return (
                  <div
                    key={item.name}
                    ref={isTarget ? activeCardRef : null}
                    className={`flex min-w-[80px] flex-col items-center rounded-2xl border px-3 py-1.5 opacity-100 shadow-soft transition-transform ${
                      !isActive ? 'scale-[0.98]' : 'scale-100'
                    } ${
                      item.kind === 'pointer'
                        ? 'border-[#7C3AED]/55 bg-[#F3EEFF] dark:border-purple-400/60 dark:bg-[#2E1065]'
                        : isTarget
                          ? 'border-[#FF7A00] bg-[#FFF3E6] ring-2 ring-[#FF7A00]/30 dark:border-[#FF7A00] dark:bg-[#431407]'
                          : 'border-blue-200 bg-[#EFF6FF] dark:border-sky-400/50 dark:bg-[#0C2D48]'
                    }`}
                  >
                    <span
                      className={`mb-0.5 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-wide text-white shadow-sm ${
                        item.kind === 'pointer'
                          ? 'bg-[#7C3AED] ring-1 ring-[#C4B5FD]'
                          : isTarget
                            ? 'bg-[#FF7A00] ring-2 ring-[#FDBA74]'
                            : 'bg-[#2563EB] ring-1 ring-[#93C5FD]'
                      }`}
                    >
                      {item.kind === 'pointer' ? `*${item.name}` : item.name}
                    </span>
                    <div className="flex items-center gap-1 font-mono">
                      {changed && (
                        <span className="text-xs text-[#667085] line-through opacity-75 dark:text-slate-300">
                          {String(beforeVal)}
                        </span>
                      )}
                      <span className="text-lg font-extrabold text-[#101828] dark:text-white">
                        {item.displayValue}
                      </span>
                    </div>
                    {qualityMode === 'advanced' && (
                      <span className="font-mono text-[8.5px] text-[#475467] dark:text-slate-300">
                        {item.addr} (sim)
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <LinkedListAndPointerVisualizer
            heapNodes={heapNodes}
            pointerLinks={scene.pointerLinks}
            qualityMode={qualityMode}
            step={step}
          />
        </div>
      </div>

      {/* Live Console Output Bar */}
      <div className="mb-10 flex items-center justify-between gap-2">
        <div
          ref={outputRef}
          className="flex items-center gap-2 rounded-xl border border-[#E5E7F5] bg-white px-3 py-1 font-mono text-[11px] font-semibold text-emerald-700 shadow-sm dark:border-[#303B50] dark:bg-[#1C2333] dark:text-emerald-300"
        >
          <Terminal className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Output: {step?.output || '—'}</span>
        </div>
      </div>
    </div>
  );
}
