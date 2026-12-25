import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ArrowLeft, GitCommit, Layers, Repeat } from 'lucide-react';

export function LoopHierarchyVisualizer({ loopStack = [], step }) {
  const loopRef = useRef(null);
  const hasLoopOp = step?.operation === 'loop' || step?.operation === 'loop_init';

  useEffect(() => {
    if (!loopRef.current || !loopStack.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cv-loop-active',
        { scale: 0.95, opacity: 0.75 },
        { scale: 1, opacity: 1, duration: 0.35, ease: 'power2.out' }
      );
    }, loopRef);
    return () => ctx.revert();
  }, [step?.stepIndex, loopStack.length]);

  if (!loopStack.length && !hasLoopOp) return null;

  return (
    <div ref={loopRef} className="flex w-full flex-col gap-1">
      {loopStack.map((l, idx) => {
        const isInnermost = idx === loopStack.length - 1;
        return (
          <div
            key={`${l.level}-${l.varName}`}
            style={{ marginLeft: `${(l.level - 1) * 14}px` }}
            className={`flex items-center justify-between rounded-xl border px-2.5 py-1 text-[10.5px] font-bold transition-all ${
              isInnermost ? 'cv-loop-active shadow-sm' : 'opacity-80'
            } ${
              l.level === 1
                ? 'border-[#FF7A00]/45 bg-[#FFF3E6] text-[#C85300] dark:bg-orange-500/20 dark:text-orange-200'
                : 'border-[#7C3AED]/45 bg-[#F3EEFF] text-[#7C3AED] dark:bg-purple-500/20 dark:text-purple-200'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Repeat className="h-3 w-3" />
              {l.level === 1 ? 'Outer Loop' : `Inner Loop (L${l.level})`}: {l.varName} = {l.value}
            </span>
            <span className="font-mono text-[10px]">
              {l.condExpr} · Iter {l.iteration}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function ArrayAndSortVisualizer({
  arrays,
  activeIndex,
  step,
  qualityMode,
  comparisonsCount = 0,
  swapsCount = 0,
}) {
  const containerRef = useRef(null);
  const pointerRef = useRef(null);
  const cellRefs = useRef([]);

  useEffect(() => {
    if (!containerRef.current || activeIndex === null || activeIndex === undefined) return;
    const targetCell = cellRefs.current[activeIndex];
    if (!targetCell || !pointerRef.current) return;

    const dur = qualityMode === 'beginner' ? 0.55 : qualityMode === 'intermediate' ? 0.35 : 0.22;
    const targetX = targetCell.offsetLeft + targetCell.offsetWidth / 2 - pointerRef.current.offsetWidth / 2;

    const ctx = gsap.context(() => {
      gsap.to(pointerRef.current, {
        x: Math.max(0, targetX),
        duration: dur,
        ease: 'power2.out',
      });
      gsap.fromTo(
        targetCell,
        { scale: 0.96 },
        { scale: 1.07, duration: dur, ease: 'power2.out' }
      );
      if (step?.operation === 'array_update') {
        gsap.fromTo(
          targetCell,
          { y: -10 },
          { y: 0, duration: dur, ease: 'back.out(1.4)' }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [activeIndex, step?.stepIndex, step?.operation, qualityMode]);

  if (!arrays.length) return null;

  return (
    <div ref={containerRef} className="w-full space-y-2">
      {arrays.map((arr) => {
        const maxVal = Math.max(1, ...arr.value.map((n) => (typeof n === 'number' ? Math.abs(n) : 1)));
        const isSorting = comparisonsCount > 0 || swapsCount > 0;
        return (
          <div
            key={arr.name}
            className="relative w-full rounded-2xl border border-blue-200/80 bg-[#EFF6FF]/65 p-3 dark:border-sky-400/25 dark:bg-sky-950/30"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-[#1D4ED8] dark:text-sky-300">{arr.name}[]</span>
                {qualityMode === 'advanced' && (
                  <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[9.5px] text-[#475467] dark:bg-slate-800 dark:text-slate-400">
                    Illustrative Addr: {arr.addr}
                  </span>
                )}
              </div>
              {isSorting && (
                <div className="flex items-center gap-2 font-mono text-[10px] font-bold">
                  <span className="rounded-md bg-white px-2 py-0.5 text-[#7C3AED] shadow-sm dark:bg-slate-800 dark:text-purple-300">
                    Comparisons: {comparisonsCount}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 text-[#FF7A00] shadow-sm dark:bg-slate-800 dark:text-orange-300">
                    Writes: {swapsCount}
                  </span>
                </div>
              )}
            </div>

            <div className="relative flex items-end justify-center gap-2.5 overflow-x-auto pb-6 pt-1">
              {arr.value.map((val, idx) => {
                const isIdxActive = activeIndex === idx;
                const dimmed = activeIndex !== null && !isIdxActive;
                const barHeight =
                  typeof val === 'number' ? Math.max(26, Math.round((Math.abs(val) / maxVal) * 52)) : 32;

                return (
                  <div
                    key={idx}
                    ref={(el) => {
                      cellRefs.current[idx] = el;
                    }}
                    className={`flex flex-col items-center gap-1 transition-opacity duration-300 ${
                      dimmed ? 'opacity-65' : 'opacity-100'
                    }`}
                  >
                    <div
                      style={{ height: `${barHeight}px` }}
                      className={`flex w-11 items-center justify-center rounded-t-lg font-mono text-xs font-extrabold transition-colors duration-300 ${
                        isIdxActive
                          ? 'bg-gradient-to-t from-[#FF7A00] to-[#FBBF24] text-white shadow-md ring-2 ring-[#FF7A00]/45'
                          : 'bg-gradient-to-t from-[#2563EB] to-[#60A5FA] text-white'
                      }`}
                    >
                      {String(val)}
                    </div>
                    <span className="font-mono text-[10px] font-semibold text-[#475467] dark:text-slate-400">
                      [{idx}]
                    </span>
                  </div>
                );
              })}

              {/* Smoothly gliding GSAP Index Pointer */}
              {activeIndex !== null && activeIndex !== undefined && (
                <div
                  ref={pointerRef}
                  className="absolute bottom-0 left-0 rounded-full bg-[#FF7A00] px-2 py-0.5 text-[9.5px] font-bold text-white shadow-sm"
                >
                  ▲ {step?.operation === 'array_update' ? `write [${activeIndex}]` : `read [${activeIndex}]`}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function LinkedListAndPointerVisualizer({
  heapNodes,
  pointerLinks,
  qualityMode,
  step,
}) {
  const listRef = useRef(null);
  const [inspectedField, setInspectedField] = useState(null);

  useEffect(() => {
    if (!listRef.current || !heapNodes.length) return;
    const dur = qualityMode === 'beginner' ? 0.65 : qualityMode === 'intermediate' ? 0.42 : 0.25;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cv-ptr-badge',
        { x: -16, opacity: 0.4 },
        { x: 0, opacity: 1, duration: dur, ease: 'power2.out' }
      );
      gsap.fromTo(
        '.cv-field-active',
        { scale: 0.96 },
        { scale: 1.03, duration: dur, ease: 'power2.out' }
      );
    }, listRef);
    return () => ctx.revert();
  }, [heapNodes, pointerLinks, step?.stepIndex, qualityMode]);

  if (!heapNodes.length) return null;

  const addrIndexMap = Object.fromEntries(heapNodes.map((n, i) => [n.addr, i]));
  const addrLabelMap = Object.fromEntries(heapNodes.map((n) => [n.addr, n.label]));

  // Detect pointer transition (e.g. current: a -> b or b -> NULL)
  const varsBefore = step?.variablesBefore || {};
  const varsAfter = step?.variables || {};
  const ptrTransitions = Object.keys(varsAfter)
    .filter((k) => {
      const a = varsAfter[k];
      const b = varsBefore[k];
      const aIsPtr = a === null || (a && typeof a === 'object' && a.__ptr && !a.isStruct);
      const bIsPtr = b && typeof b === 'object' && b.__ptr && !b.isStruct;
      return (aIsPtr || bIsPtr) && JSON.stringify(a) !== JSON.stringify(b);
    })
    .map((k) => ({
      name: k,
      before: varsBefore[k]?.targetName ? `Node ${varsBefore[k].targetName}` : varsBefore[k] === null ? 'NULL' : 'uninit',
      after: varsAfter[k]?.targetName ? `Node ${varsAfter[k].targetName}` : varsAfter[k] === null ? 'NULL' : String(varsAfter[k]),
    }));

  const isDerefData = step?.derefField === 'data';
  const isPointerMove = step?.operation === 'assign' && ptrTransitions.length > 0;

  return (
    <div
      ref={listRef}
      className="w-full rounded-2xl border border-[#E5E7F5] bg-[#FFFFFF] p-3 shadow-soft dark:border-purple-500/30 dark:bg-purple-950/35"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED] dark:text-purple-300">
          <GitCommit className="h-3.5 w-3.5" />
          <span>Interactive Linked List Memory</span>
        </div>

        {ptrTransitions.map((tr) => (
          <div
            key={tr.name}
            className="cv-ptr-badge flex items-center gap-1.5 rounded-full bg-[#FFF3E6] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#C85300] ring-1 ring-[#FF7A00]/40"
          >
            <span>{tr.name}:</span>
            <span className="opacity-70">{tr.before}</span>
            <ArrowRight className="h-3 w-3 text-[#FF7A00]" />
            <span>{tr.after}</span>
          </div>
        ))}
      </div>

      {/* Whiteboard Node Blocks */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {heapNodes.map((node, idx) => {
          const ptrLabels = pointerLinks
            .filter((l) => l.fromType === 'stack' && l.toAddr === node.addr)
            .map((l) => l.fromName);
          const nextIdx = node.next ? addrIndexMap[node.next] : null;
          const nextLabel = node.next ? addrLabelMap[node.next] || node.next : 'NULL';
          const isReversedLink = typeof nextIdx === 'number' && nextIdx < idx;
          const isPointedByActive = ptrLabels.length > 0;

          return (
            <React.Fragment key={node.addr}>
              <div className="flex flex-col items-center gap-1.5">
                {/* Pointer Badges (current ───►) */}
                <div className="flex min-h-[22px] flex-wrap justify-center gap-1">
                  {ptrLabels.map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() =>
                        setInspectedField({
                          title: `Pointer "${lbl}"`,
                          desc: `"${lbl}" stores the memory reference ${node.addr} pointing to Node ${node.label}.`,
                        })
                      }
                      className="cv-ptr-badge rounded-full bg-[#FF7A00] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white shadow-sm hover:bg-[#e56d00]"
                    >
                      {lbl} ───► Node {node.label}
                    </button>
                  ))}
                </div>

                {/* Structured Node Block: Header + Data Field + Next Field */}
                <div
                  className={`min-w-[126px] overflow-hidden rounded-xl border bg-white text-xs shadow-sm transition-all dark:bg-slate-900 ${
                    node.freed
                      ? 'border-dashed border-slate-400 opacity-35'
                      : isPointedByActive || node.isActive
                        ? 'border-[#FF7A00] ring-2 ring-[#FF7A00]/30'
                        : 'border-[#E5E7F5] dark:border-purple-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-[#E5E7F5] bg-[#F8F9FC] px-2.5 py-1 dark:border-slate-700 dark:bg-slate-800">
                    <span className="font-mono text-[10px] font-extrabold text-[#101828] dark:text-white">
                      Node {node.label}
                    </span>
                    {qualityMode === 'advanced' && (
                      <span className="font-mono text-[9px] text-[#667085] dark:text-slate-400">
                        {node.addr}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setInspectedField({
                        title: `Node ${node.label} → data`,
                        desc: `The data field stores the value ${node.data ?? 'uninitialized'} inside Node ${node.label}.`,
                      })
                    }
                    className={`flex w-full items-center justify-between border-b border-[#E5E7F5] px-2.5 py-1.5 text-left transition-colors hover:bg-[#EFF6FF] dark:border-slate-700 ${
                      isPointedByActive && isDerefData
                        ? 'cv-field-active bg-[#EFF6FF] font-bold ring-1 ring-inset ring-[#2563EB]'
                        : ''
                    }`}
                  >
                    <span className="font-mono text-[10px] text-[#475467] dark:text-slate-400">data:</span>
                    <span className="font-mono text-xs font-extrabold text-[#1D4ED8] dark:text-sky-300">
                      {node.data === null || node.data === undefined ? '—' : String(node.data)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setInspectedField({
                        title: `Node ${node.label} → next`,
                        desc: node.next
                          ? `The next pointer stores the reference to Node ${nextLabel} (${node.next}).`
                          : `The next pointer is NULL, marking the end of the Linked List.`,
                      })
                    }
                    className={`flex w-full items-center justify-between px-2.5 py-1.5 text-left transition-colors hover:bg-[#F3EEFF] ${
                      isPointedByActive && isPointerMove
                        ? 'cv-field-active bg-[#F3EEFF] font-bold ring-1 ring-inset ring-[#7C3AED]'
                        : ''
                    }`}
                  >
                    <span className="font-mono text-[10px] text-[#475467] dark:text-slate-400">next:</span>
                    <span className="font-mono text-[10.5px] font-bold text-[#7C3AED] dark:text-purple-300">
                      {node.next ? (isReversedLink ? `← ${nextLabel}` : `${nextLabel} →`) : 'NULL'}
                    </span>
                  </button>
                </div>
              </div>

              {node.next && !isReversedLink && idx < heapNodes.length - 1 && (
                <ArrowRight className="mt-5 h-4 w-4 shrink-0 text-[#7C3AED] dark:text-sky-300" />
              )}
              {isReversedLink && (
                <ArrowLeft className="mt-5 h-4 w-4 shrink-0 text-[#FF7A00]" title="Reversed link" />
              )}
            </React.Fragment>
          );
        })}

        {/* Show NULL pill when current becomes NULL */}
        {Object.entries(varsAfter).some(([k, v]) => v === null && varsBefore[k]?.__ptr) && (
          <div className="mt-5 rounded-xl border border-rose-300 bg-rose-50 px-2.5 py-1 font-mono text-[10.5px] font-extrabold text-rose-700">
            current ───► NULL
          </div>
        )}
      </div>

      {/* Click-to-Inspect Memory Field Explanation */}
      {inspectedField && (
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#7C3AED]/30 bg-[#F8F6FF] px-3 py-2 text-[11px] text-[#101828] dark:bg-slate-800 dark:text-slate-200">
          <div>
            <strong className="text-[#7C3AED] dark:text-purple-300">{inspectedField.title}: </strong>
            <span>{inspectedField.desc}</span>
          </div>
          <button
            type="button"
            onClick={() => setInspectedField(null)}
            className="shrink-0 font-bold text-slate-400 hover:text-slate-700"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export function RecursionStackVisualizer({ stackFrames, step, qualityMode = 'beginner' }) {
  const stackRef = useRef(null);

  useEffect(() => {
    if (!stackRef.current || !stackFrames || stackFrames.length <= 1) return;
    const dur = qualityMode === 'beginner' ? 0.52 : 0.32;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cv-stack-top',
        { y: -10, scale: 0.95, opacity: 0.6 },
        { y: 0, scale: 1, opacity: 1, duration: dur, ease: 'power2.out' }
      );
    }, stackRef);
    return () => ctx.revert();
  }, [stackFrames?.length, step?.stepIndex, qualityMode]);

  if (!stackFrames || stackFrames.length <= 1) return null;

  return (
    <div
      ref={stackRef}
      className="flex w-full flex-col gap-1.5 rounded-2xl border border-[#7C3AED]/25 bg-[#F3EEFF]/60 p-2.5 dark:bg-purple-950/40"
    >
      <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-[#7C3AED] dark:text-purple-300">
        <span className="flex items-center gap-1">
          <Layers className="h-3.5 w-3.5" />
          Vertical Call Stack (Depth {stackFrames.length})
        </span>
        {step?.operation === 'return' && (
          <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] text-white shadow-sm">
            return {String(step.resultValue ?? '')} ↑
          </span>
        )}
      </div>

      {/* Vertical Stack: newest active frame on top */}
      <div className="flex flex-col-reverse gap-1">
        {stackFrames.map((f, i) => {
          const isTop = i === stackFrames.length - 1;
          return (
            <div
              key={f.id}
              className={`flex items-center justify-between rounded-xl px-3 py-1 font-mono text-[11px] font-bold transition-all ${
                isTop
                  ? 'cv-stack-top gradient-brand text-white shadow-sm'
                  : 'bg-white text-[#475467] opacity-75 ring-1 ring-[#E5E7F5] dark:bg-white/10 dark:text-slate-300'
              }`}
            >
              <span>{f.name}</span>
              <span className="text-[9.5px] opacity-85">Depth {f.depth}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
