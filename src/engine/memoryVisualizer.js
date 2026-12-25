/**
 * Memory Visualization Engine
 * Converts an ExecutionStep into a structured 3D/2D MemorySceneModel
 * representing Call Stack Frames, Heap Nodes, Arrays, and Pointer Links.
 */

export function buildMemorySceneModel(step) {
  if (!step) {
    return {
      stackFrames: [],
      heapNodes: [],
      pointerLinks: [],
      activeVars: [],
      operation: null,
      targetVar: null,
      operator: null,
      activeIndex: null,
      activeArray: null,
    };
  }

  const stackFrames = (step.stackFrames || []).map((frame) => {
    const items = Object.entries(frame.vars || {})
      .filter(([, val]) => !(val && typeof val === 'object' && val.isStruct))
      .map(([name, val]) => {
        const meta = frame.varMeta?.[name] || { addr: '0x1000', kind: 'scalar' };
        const isPtr = Boolean(val && typeof val === 'object' && val.__ptr);
        const isArr = Array.isArray(val);
        return {
          name,
          value: val,
          displayValue: val === null ? 'NULL' : isPtr ? `${val.targetName || val.__ptr}` : isArr ? `[${val.join(', ')}]` : String(val),
          addr: meta.addr,
          kind: val === null && meta.kind === 'pointer' ? 'pointer' : isPtr ? 'pointer' : isArr ? 'array' : meta.kind,
          targetPtr: isPtr ? val.__ptr : null,
          targetName: isPtr ? val.targetName : null,
          isActive: (step.activeVars || []).includes(name),
          isTarget: name === step.targetVar || step.targetVar?.startsWith(`${name}->`) || step.targetVar?.startsWith(`${name}.`) || step.targetVar?.startsWith(`${name}[`),
        };
      });

    return {
      id: frame.id,
      name: frame.name,
      depth: frame.depth,
      items,
    };
  });

  const heapNodes = Object.values(step.heap || {}).map((node) => ({
    ...node,
    isActive: stackFrames.some((f) =>
      f.items.some((it) => it.isActive && it.targetPtr === node.addr)
    ),
  }));

  const pointerLinks = [];
  for (const frame of stackFrames) {
    for (const item of frame.items) {
      if (item.targetPtr) {
        pointerLinks.push({
          fromType: 'stack',
          fromName: item.name,
          fromAddr: item.addr,
          toAddr: item.targetPtr,
          toName: item.targetName,
        });
      }
    }
  }
  for (const node of heapNodes) {
    if (node.next && !node.freed) {
      pointerLinks.push({
        fromType: 'heap',
        fromName: node.label,
        fromAddr: node.addr,
        toAddr: node.next,
        toName: step.heap?.[node.next]?.label || node.next,
      });
    }
  }

  return {
    stackFrames,
    heapNodes,
    pointerLinks,
    activeVars: step.activeVars || [],
    operation: step.operation,
    targetVar: step.targetVar,
    operator: step.operator,
    activeIndex: step.activeIndex ?? null,
    activeArray: step.activeArray ?? null,
  };
}
