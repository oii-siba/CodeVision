import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Cpu, PlayCircle, Layers } from 'lucide-react';
import { getLocalizedStepText } from '../engine/i18nExplanations';
import { buildMemorySceneModel } from '../engine/memoryVisualizer';

export function View2D({ step, expLang }) {
  const scene = buildMemorySceneModel(step);
  const localized = getLocalizedStepText(step, expLang);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center overflow-y-auto bg-gradient-to-br from-[#0F172A] via-[#171E38] to-[#1E1B4B] p-5 text-white">
      <div className="mb-3 flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-sky-200">
        <Cpu className="h-3.5 w-3.5 text-[#FF7A00]" />
        <span>{localized.visualEvent || 'Memory State'}</span>
      </div>

      {/* Stack Frames */}
      <div className="flex w-full max-w-2xl flex-col gap-3">
        {scene.stackFrames.map((frame) => (
          <div key={frame.id} className="rounded-2xl border border-white/15 bg-white/5 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-300">
              <Layers className="h-3.5 w-3.5" />
              <span>Stack Frame: {frame.name}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {frame.items.map((item) => (
                <motion.div
                  key={item.name}
                  layout
                  className={`flex min-w-[90px] flex-col items-center rounded-xl border px-3 py-2 ${
                    item.isTarget
                      ? 'border-orange-400/70 bg-orange-500/25'
                      : item.kind === 'pointer'
                        ? 'border-purple-400/70 bg-purple-500/25'
                        : 'border-sky-400/40 bg-sky-500/20'
                  }`}
                >
                  <span
                    className={`mb-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wide text-white shadow-sm ${
                      item.kind === 'pointer'
                        ? 'bg-[#7C3AED] ring-1 ring-[#C4B5FD]'
                        : item.isTarget
                          ? 'bg-[#FF7A00] ring-2 ring-[#FDBA74]'
                          : 'bg-[#2563EB] ring-1 ring-[#93C5FD]'
                    }`}
                  >
                    {item.kind === 'pointer' ? `*${item.name}` : item.name}
                  </span>
                  <span className="font-mono text-lg font-extrabold text-white">{item.displayValue}</span>
                  <span className="font-mono text-[10px] text-slate-300">{item.addr}</span>
                </motion.div>
              ))}
            </div>
          </div>
        ))}

        {/* Heap Nodes */}
        {scene.heapNodes.length > 0 && (
          <div className="rounded-2xl border border-purple-400/30 bg-purple-950/30 p-3">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Heap Memory
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {scene.heapNodes.map((node, idx) => (
                <React.Fragment key={node.addr}>
                  <div className="rounded-xl border border-purple-400/50 bg-purple-600/30 px-3 py-2 text-center">
                    <div className="text-[10px] font-bold text-purple-200">{node.label} ({node.addr})</div>
                    <div className="font-mono text-base font-extrabold">{String(node.data)}</div>
                  </div>
                  {node.next && idx < scene.heapNodes.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-sky-300" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CodeFlowView({ steps, currentStepIdx, onSelectStep, expLang }) {
  return (
    <div className="h-full w-full overflow-y-auto bg-gradient-to-br from-[#0F172A] to-[#1E1B4B] p-5 text-white">
      <div className="mx-auto flex max-w-md flex-col gap-3">
        {steps.map((s, idx) => {
          const isCurrent = idx === currentStepIdx;
          const isDone = idx < currentStepIdx;
          const loc = getLocalizedStepText(s, expLang);

          return (
            <button
              key={s.stepIndex}
              type="button"
              onClick={() => onSelectStep(idx)}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                isCurrent
                  ? 'border-[#FF7A00] bg-gradient-to-r from-[#FF7A00]/25 to-[#7C3AED]/25 shadow-lg'
                  : isDone
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isCurrent
                      ? 'bg-[#FF7A00] text-white'
                      : isDone
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                </div>
                <div>
                  <div className="font-mono text-xs font-semibold text-white">{s.codeLine}</div>
                  <div className="text-[11px] text-slate-300">{loc.visualEvent}</div>
                </div>
              </div>
              <PlayCircle className={`h-4 w-4 shrink-0 ${isCurrent ? 'text-[#FF7A00]' : 'text-slate-400'}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
