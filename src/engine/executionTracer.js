import { parseCodeToAST } from './parserEngine.js';

const MAX_EXECUTION_STEPS = 600;

/**
 * Deterministic AST-driven Execution Trace Engine.
 * Tracks Call Stack Frames, Simulated Memory Addresses, Heap Nodes,
 * Arrays, Pointers, Recursion Depth, Loops, and Conditional Branching.
 */
export function traceCodeExecution(code, languageId = 'c') {
  const parsed = parseCodeToAST(code, languageId);
  if (!parsed.ok) {
    return {
      ok: false,
      errors: parsed.errors,
      languageId,
      steps: [],
      finalVariables: {},
      finalOutput: '',
      timeComplexity: '—',
      spaceComplexity: '—',
      memoryBytes: 0,
      totalDurationMs: 0,
    };
  }

  const { ast } = parsed;
  const steps = [];
  const outputBuffer = [];
  const stackFrames = [];
  const heap = {}; // addr -> { addr, label, kind: 'node'|'block', data, next }
  const addressMap = {}; // frameId:varName -> hex address
  let nextStackAddr = 0x1000;
  let nextHeapAddr = 0x2000;
  let maxDepth = 1;
  let hasLoop = false;
  let hasRecursion = false;
  let haltedInfinite = false;
  let comparisonsCount = 0;
  let swapsCount = 0;
  const loopStack = [];

  const allocStackAddr = (frameId, varName) => {
    const key = `${frameId}:${varName}`;
    if (!addressMap[key]) {
      addressMap[key] = `0x${nextStackAddr.toString(16).toUpperCase()}`;
      nextStackAddr += 4;
    }
    return addressMap[key];
  };

  const allocHeapNode = (label, data = null) => {
    const addr = `0x${nextHeapAddr.toString(16).toUpperCase()}`;
    nextHeapAddr += 16;
    heap[addr] = { addr, label, kind: 'node', data, next: null, freed: false };
    return addr;
  };

  const currentFrame = () => stackFrames[stackFrames.length - 1];

  const snapshotFrames = () =>
    stackFrames.map((f) => ({
      id: f.id,
      name: f.name,
      depth: f.depth,
      vars: { ...f.vars },
      varMeta: { ...f.varMeta },
    }));

  const snapshotHeap = () =>
    Object.fromEntries(Object.entries(heap).map(([k, v]) => [k, { ...v }]));

  const computeMemoryBytes = () => {
    let total = 0;
    for (const f of stackFrames) {
      for (const [k, v] of Object.entries(f.vars)) {
        total += Array.isArray(v) ? v.length * 4 : 4;
      }
    }
    for (const h of Object.values(heap)) {
      if (!h.freed) total += 16;
    }
    return Math.max(4, total);
  };

  let lastVarsSnapshot = {};

  const recordStep = (payload) => {
    if (steps.length >= MAX_EXECUTION_STEPS) {
      haltedInfinite = true;
      return;
    }
    const frame = currentFrame();
    const varsAfter = frame ? { ...frame.vars } : {};
    const varsBefore = { ...lastVarsSnapshot };
    lastVarsSnapshot = { ...varsAfter };

    const changedVariables = Object.keys(varsAfter).filter(
      (k) => JSON.stringify(varsBefore[k]) !== JSON.stringify(varsAfter[k])
    );

    const durationMs = payload.operation === 'binary_op' ? 5500 : 4500;
    const stepIndex = steps.length;
    steps.push({
      stepId: `step-${stepIndex}`,
      stepIndex,
      eventType: payload.operation,
      ...payload,
      variablesBefore: varsBefore,
      variables: varsAfter,
      changedVariables,
      memoryChanges: changedVariables.length
        ? changedVariables.map((v) => `${v}: ${JSON.stringify(varsBefore[v] ?? 'uninit')} -> ${JSON.stringify(varsAfter[v])}`).join(', ')
        : 'No variable mutation',
      stackFrames: snapshotFrames(),
      heap: snapshotHeap(),
      recursionDepth: stackFrames.length,
      loopStack: loopStack.map((l) => ({ ...l })),
      comparisonsCount,
      swapsCount,
      output: outputBuffer.join('\n'),
      memoryBytes: computeMemoryBytes(),
      durationMs,
      animationDurationMs: durationMs,
      narrationDurationMs: durationMs,
    });
  };

  const evalExpr = (expr, frame) => {
    const cleaned = String(expr).trim().replace(/;$/, '');
    if (cleaned === 'NULL' || cleaned === 'nullptr' || cleaned === 'None' || cleaned === 'null') {
      return null;
    }
    if (cleaned === 'true' || cleaned === 'True') return true;
    if (cleaned === 'false' || cleaned === 'False') return false;

    // sizeof(arr) / sizeof(arr[0])
    const sizeofRatio = cleaned.match(/^sizeof\s*\(\s*(\w+)\s*\)\s*\/\s*sizeof\s*\(\s*\1\s*\[\s*0\s*\]\s*\)$/);
    if (sizeofRatio) {
      const arr = frame.vars[sizeofRatio[1]];
      if (Array.isArray(arr)) return arr.length;
    }

    // Direct variable lookup preserves pointer objects { __ptr, targetName } and arrays
    if (Object.prototype.hasOwnProperty.call(frame.vars, cleaned)) {
      return frame.vars[cleaned];
    }

    // Address-of operator &x (checks both stack vars and struct nodes)
    const addrOf = cleaned.match(/^&(\w+)$/);
    if (addrOf) {
      const targetName = addrOf[1];
      const existingNode = Object.values(heap).find((h) => h.label === targetName);
      if (existingNode) {
        return { __ptr: existingNode.addr, targetName };
      }
      const addr = allocStackAddr(frame.id, targetName);
      return { __ptr: addr, targetName };
    }

    // Field access curr->data, curr->next, a.data, a.next
    const fieldAcc = cleaned.match(/^(\w+)(?:->|\.)(\w+)$/);
    if (fieldAcc) {
      const varVal = frame.vars[fieldAcc[1]];
      const targetAddr = varVal?.__ptr || varVal;
      const node = heap[targetAddr] || Object.values(heap).find((h) => h.label === fieldAcc[1]);
      if (!node) return null;
      if (fieldAcc[2] === 'next') {
        return node.next ? { __ptr: node.next, targetName: heap[node.next]?.label } : null;
      }
      return node[fieldAcc[2]];
    }

    // 2D Matrix indexing dp[r][c]
    const matAcc = cleaned.match(/^(\w+)\[([^\]]+)\]\[([^\]]+)\]$/);
    if (matAcc) {
      const mat = frame.vars[matAcc[1]];
      const r = evalExpr(matAcc[2], frame);
      const c = evalExpr(matAcc[3], frame);
      if (Array.isArray(mat) && typeof r === 'number' && typeof c === 'number' && Array.isArray(mat[r])) {
        return mat[r][c];
      }
    }

    // Array indexing arr[i]
    const arrAcc = cleaned.match(/^(\w+)\[([^\]]+)\]$/);
    if (arrAcc) {
      const arr = frame.vars[arrAcc[1]];
      const idx = evalExpr(arrAcc[2], frame);
      if (Array.isArray(arr) && typeof idx === 'number') {
        return arr[idx];
      }
    }

    // Recursive or function call inside expression: n * fact(n - 1) or fact(3)
    const callInExpr = cleaned.match(/(\w+)\s*\(([^()]*)\)/);
    if (callInExpr && ast.functions[callInExpr[1]]) {
      const fnName = callInExpr[1];
      const argVals = callInExpr[2]
        ? callInExpr[2].split(',').map((a) => evalExpr(a.trim(), frame))
        : [];
      const retVal = executeFunction(fnName, argVals, frame.depth + 1);
      const replaced = cleaned.replace(callInExpr[0], String(retVal ?? 0));
      return evalExpr(replaced, frame);
    }

    // String literal
    const strMatch = cleaned.match(/^["'](.*)["']$/);
    if (strMatch) return strMatch[1];

    // Resolve embedded 2D matrix indexing dp[r][c] (including nested arr[i - 1] inside col index)
    let withArraysResolved = cleaned;
    for (let pass = 0; pass < 3; pass++) {
      withArraysResolved = withArraysResolved.replace(/(\w+)\[([^\[\]]+)\]\[([^\[\]]+)\]/g, (full, matName, rRaw, cRaw) => {
        const mat = frame.vars[matName];
        if (!Array.isArray(mat)) return full;
        const r = evalExpr(rRaw, frame);
        const c = evalExpr(cRaw, frame);
        if (typeof r === 'number' && typeof c === 'number' && Array.isArray(mat[r]) && c >= 0 && c < mat[r].length) {
          return String(mat[r][c]);
        }
        return full;
      });
      withArraysResolved = withArraysResolved.replace(/(\w+)\[([^\[\]]+)\]/g, (full, arrName, idxRaw) => {
        const arr = frame.vars[arrName];
        if (!Array.isArray(arr) || Array.isArray(arr[0])) return full;
        const idx = evalExpr(idxRaw, frame);
        return typeof idx === 'number' && idx >= 0 && idx < arr.length ? String(arr[idx]) : full;
      });
    }

    // Replace variables with values
    const tokens = withArraysResolved.split(/(\s+|[+\-*/%()<>!=&|]+)/).filter(Boolean);
    const resolved = tokens
      .map((tok) => {
        if (Object.prototype.hasOwnProperty.call(frame.vars, tok)) {
          const v = frame.vars[tok];
          if (v === null) return 'null';
          if (v && typeof v === 'object' && v.__ptr) return JSON.stringify(v.__ptr);
          return typeof v === 'string' ? JSON.stringify(v) : String(v);
        }
        if (tok === 'NULL' || tok === 'nullptr' || tok === 'None') return 'null';
        if (tok === 'True') return 'true';
        if (tok === 'False') return 'false';
        return tok;
      })
      .join('');

    if (/^(?:true|false|null|\d|\s|[+\-*/%().<>!=&|"xA-Fa-f])+$/.test(resolved)) {
      try {
        const val = new Function(`return (${resolved});`)();
        if (typeof val === 'number' && !Number.isNaN(val)) {
          return Number.isInteger(val) ? val : Number(val.toFixed(2));
        }
        if (typeof val === 'boolean') return val;
      } catch {
        // ignore
      }
    }
    return cleaned;
  };

  const formatOutput = (line, frame) => {
    const printfMatch = line.match(/printf\s*\(\s*["']([^"']*)["']\s*(?:,\s*([^)]+))?\)/);
    if (printfMatch) {
      let fmt = printfMatch[1].replace(/\\n/g, '');
      const args = printfMatch[2]
        ? printfMatch[2].split(',').map((a) => evalExpr(a.trim(), frame))
        : [];
      let idx = 0;
      return fmt.replace(/%[dfs]/g, () => (idx < args.length ? String(args[idx++]) : ''));
    }

    const genMatch = line.match(/(?:console\.log|System\.out\.print(?:ln)?|print)\s*\((.*)\)\s*;?$/);
    if (genMatch) {
      return genMatch[1]
        .split(',')
        .map((part) => {
          const p = part.trim();
          if (/^["'].*["']$/.test(p)) return p.slice(1, -1);
          if (p.includes('+') && /["']/.test(p)) {
            return p
              .split('+')
              .map((seg) => {
                const s = seg.trim();
                if (/^["'].*["']$/.test(s)) return s.slice(1, -1);
                return String(evalExpr(s, frame));
              })
              .join('');
          }
          return String(evalExpr(p, frame));
        })
        .join(' ');
    }

    const coutMatch = line.match(/cout\s*<<\s*(.+?)\s*;?$/);
    if (coutMatch) {
      return coutMatch[1]
        .split('<<')
        .map((seg) => {
          const s = seg.trim();
          if (s === 'endl' || s === '"\\n"') return '';
          if (/^["'].*["']$/.test(s)) return s.slice(1, -1);
          return String(evalExpr(s, frame));
        })
        .join('');
    }
    return '';
  };

  function executeBlock(nodes, frame) {
    for (const node of nodes) {
      if (haltedInfinite) return { returned: false };
      const res = executeNode(node, frame);
      if (res?.returned) return res;
    }
    return { returned: false };
  }

  function executeNode(node, frame) {
    if (haltedInfinite) return { returned: false };

    switch (node.type) {
      case 'Assign': {
        const bin = node.rhs.match(/^(\w+|\w+\[[^\]]+\]|\d+(?:\.\d+)?)\s*([+\-*/%])\s*(\w+|\w+\[[^\]]+\]|\d+(?:\.\d+)?)$/);
        const val = evalExpr(node.rhs, frame);
        const addr = allocStackAddr(frame.id, node.name);
        frame.vars[node.name] = val;
        frame.varMeta[node.name] = { addr, kind: 'scalar' };
        const arrRead = node.rhs.match(/(\w+)\[([^\]]+)\]/);
        const activeArray = arrRead ? arrRead[1] : null;
        const activeIndex = arrRead ? evalExpr(arrRead[2], frame) : null;

        if (bin) {
          const leftVal = evalExpr(bin[1], frame);
          const rightVal = evalExpr(bin[3], frame);
          recordStep({
            lineNumber: node.line,
            codeLine: node.raw,
            operation: 'binary_op',
            targetVar: node.name,
            resultValue: val,
            activeArray,
            activeIndex,
            calculation: {
              targetVar: node.name,
              prevTargetVal: lastVarsSnapshot[node.name],
              leftName: bin[1],
              leftVal,
              operator: bin[2],
              rightName: bin[3],
              rightVal,
              newTargetVal: val,
            },
            operands: [
              { name: bin[1], value: leftVal },
              { name: bin[3], value: rightVal },
            ],
            operator: bin[2],
            activeVars: [node.name, bin[1].split('[')[0], bin[3].split('[')[0]],
          });
        } else {
          recordStep({
            lineNumber: node.line,
            codeLine: node.raw,
            operation: 'assign',
            targetVar: node.name,
            resultValue: val,
            activeArray,
            activeIndex,
            operands: [],
            operator: null,
            activeVars: [node.name],
          });
        }
        return { returned: false };
      }

      case 'CompoundAssign': {
        const prev = frame.vars[node.name] ?? 0;
        const rhsVal = evalExpr(node.rhs, frame);
        const newVal = evalExpr(`${prev} ${node.operator} ${rhsVal}`, frame);
        frame.vars[node.name] = newVal;
        const arrRead = node.rhs.match(/(\w+)\[([^\]]+)\]/);
        const activeArray = arrRead ? arrRead[1] : null;
        const activeIndex = arrRead ? evalExpr(arrRead[2], frame) : null;
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'binary_op',
          targetVar: node.name,
          resultValue: newVal,
          activeArray,
          activeIndex,
          calculation: {
            targetVar: node.name,
            prevTargetVal: prev,
            leftName: node.name,
            leftVal: prev,
            operator: node.operator,
            rightName: node.rhs,
            rightVal: rhsVal,
            newTargetVal: newVal,
          },
          operands: [
            { name: node.name, value: prev },
            { name: node.rhs, value: rhsVal },
          ],
          operator: node.operator,
          activeVars: [node.name, node.rhs.split('[')[0]],
        });
        return { returned: false };
      }

      case 'ArrayDecl': {
        const elements = node.elementsRaw.map((e) => evalExpr(e, frame));
        const addr = allocStackAddr(frame.id, node.name);
        frame.vars[node.name] = elements;
        frame.varMeta[node.name] = { addr, kind: 'array' };
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'array_alloc',
          targetVar: node.name,
          resultValue: `[${elements.join(', ')}]`,
          operands: [],
          operator: null,
          activeVars: [node.name],
        });
        return { returned: false };
      }

      case 'ArraySet': {
        const idx = evalExpr(node.indexExpr, frame);
        const val = evalExpr(node.rhs, frame);
        if (Array.isArray(frame.vars[node.name])) {
          frame.vars[node.name][idx] = val;
          swapsCount++;
        }
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'array_update',
          targetVar: `${node.name}[${idx}]`,
          resultValue: val,
          activeIndex: idx,
          activeArray: node.name,
          operands: [],
          operator: null,
          activeVars: [node.name],
        });
        return { returned: false };
      }

      case 'PointerDecl': {
        const addr = allocStackAddr(frame.id, node.name);
        let val;
        if (/malloc|new\s+\w+/.test(node.rhs)) {
          const newArg = node.rhs.match(/new\s+\w+\s*\(([^)]*)\)/);
          const initData = newArg && newArg[1] ? evalExpr(newArg[1], frame) : 0;
          const heapAddr = allocHeapNode(node.name, initData);
          val = { __ptr: heapAddr, targetName: node.name };
          frame.vars[node.name] = val;
          frame.varMeta[node.name] = { addr, kind: 'pointer' };
          recordStep({
            lineNumber: node.line,
            codeLine: node.raw,
            operation: 'heap_alloc',
            targetVar: node.name,
            resultValue: heapAddr,
            operands: [],
            operator: null,
            activeVars: [node.name],
          });
        } else {
          val = evalExpr(node.rhs, frame);
          frame.vars[node.name] = val;
          frame.varMeta[node.name] = { addr, kind: 'pointer' };
          recordStep({
            lineNumber: node.line,
            codeLine: node.raw,
            operation: 'pointer_link',
            targetVar: node.name,
            resultValue: val?.__ptr || 'NULL',
            operands: [],
            operator: null,
            activeVars: [node.name, val?.targetName].filter(Boolean),
          });
        }
        return { returned: false };
      }

      case 'DerefAssign': {
        const ptrObj = frame.vars[node.pointerName];
        const newVal = evalExpr(node.rhs, frame);
        if (ptrObj?.targetName && Object.prototype.hasOwnProperty.call(frame.vars, ptrObj.targetName)) {
          frame.vars[ptrObj.targetName] = newVal;
        }
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'deref_write',
          targetVar: ptrObj?.targetName || node.pointerName,
          resultValue: newVal,
          operands: [{ name: node.pointerName, value: ptrObj?.__ptr }],
          operator: '*',
          activeVars: [node.pointerName, ptrObj?.targetName].filter(Boolean),
        });
        return { returned: false };
      }

      case 'StructNodesDecl': {
        const allocated = [];
        for (const nName of node.names) {
          const hAddr = allocHeapNode(nName, null);
          frame.vars[nName] = { __ptr: hAddr, targetName: nName, isStruct: true };
          frame.varMeta[nName] = { addr: hAddr, kind: 'struct_node' };
          allocated.push(`${nName}(${hAddr})`);
        }
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'heap_alloc',
          targetVar: node.names.join(', '),
          resultValue: allocated.join(', '),
          operands: [],
          operator: null,
          activeVars: node.names,
        });
        return { returned: false };
      }

      case 'FieldAssign': {
        const ptrObj = frame.vars[node.objectName];
        const heapAddr = ptrObj?.__ptr;
        const hNode = heap[heapAddr] || Object.values(heap).find((h) => h.label === node.objectName);
        const val = evalExpr(node.rhs, frame);
        if (hNode) {
          if (node.fieldName === 'next') {
            hNode.next = val?.__ptr || null;
          } else {
            hNode[node.fieldName] = val;
          }
        }
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: node.fieldName === 'next' ? 'pointer_link' : 'heap_write',
          targetVar: `${node.objectName}.${node.fieldName}`,
          resultValue: val?.targetName ? `${val.targetName} (${val.__ptr})` : val?.__ptr ?? val ?? 'NULL',
          operands: [],
          operator: null,
          activeVars: [node.objectName],
        });
        return { returned: false };
      }

      case 'IncludeDirective': {
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'include',
          targetVar: node.raw,
          resultValue: 'header loaded',
          operands: [],
          operator: null,
          activeVars: [],
        });
        return { returned: false };
      }

      case 'MatrixDecl': {
        const rows = Math.max(1, Math.min(12, Number(evalExpr(node.rowsExpr, frame)) || 1));
        const cols = Math.max(1, Math.min(20, Number(evalExpr(node.colsExpr, frame)) || 1));
        const isBool = /\bbool\b/.test(node.raw);
        const initVal = isBool ? false : 0;
        const matrix = Array.from({ length: rows }, () => Array(cols).fill(initVal));
        const addr = allocStackAddr(frame.id, node.name);
        frame.vars[node.name] = matrix;
        frame.varMeta[node.name] = { addr, kind: 'matrix', rows, cols };
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'matrix_alloc',
          targetVar: node.name,
          resultValue: `${rows}×${cols} table`,
          operands: [],
          operator: null,
          activeArray: node.name,
          activeVars: [node.name],
        });
        return { returned: false };
      }

      case 'MatrixSet': {
        const mat = frame.vars[node.name];
        const r = Number(evalExpr(node.rowExpr, frame));
        const c = Number(evalExpr(node.colExpr, frame));
        const val = evalExpr(node.rhs, frame);
        if (Array.isArray(mat) && Array.isArray(mat[r]) && c >= 0 && c < mat[r].length) {
          mat[r][c] = val;
        }
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'matrix_set',
          targetVar: `${node.name}[${r}][${c}]`,
          resultValue: val,
          operands: [],
          operator: '=',
          activeArray: node.name,
          activeRow: r,
          activeCol: c,
          activeVars: [node.name],
        });
        return { returned: false };
      }

      case 'HeapFree': {
        const ptrObj = frame.vars[node.target];
        if (ptrObj?.__ptr && heap[ptrObj.__ptr]) {
          heap[ptrObj.__ptr].freed = true;
        }
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'heap_free',
          targetVar: node.target,
          resultValue: 'freed',
          operands: [],
          operator: null,
          activeVars: [node.target],
        });
        return { returned: false };
      }

      case 'ForRange': {
        hasLoop = true;
        const args = node.rangeArgs.map((a) => Number(evalExpr(a, frame)));
        const start = args.length >= 2 ? args[0] : 0;
        const end = args.length >= 2 ? args[1] : args[0];
        const addr = allocStackAddr(frame.id, node.varName);
        frame.varMeta[node.varName] = { addr, kind: 'scalar' };

        for (let val = start; val < end; val++) {
          if (haltedInfinite) break;
          frame.vars[node.varName] = val;
          recordStep({
            lineNumber: node.line,
            codeLine: node.raw,
            operation: 'loop',
            targetVar: node.varName,
            resultValue: val,
            operands: [],
            operator: null,
            activeVars: [node.varName],
          });
          const res = executeBlock(node.body, frame);
          if (res?.returned) return res;
        }
        return { returned: false };
      }

      case 'CForLoop': {
        hasLoop = true;
        const initVal = evalExpr(node.initExpr, frame);
        const addr = allocStackAddr(frame.id, node.varName);
        frame.vars[node.varName] = initVal;
        frame.varMeta[node.varName] = { addr, kind: 'scalar' };

        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'loop_init',
          targetVar: node.varName,
          resultValue: initVal,
          operands: [],
          operator: null,
          activeVars: [node.varName],
        });

        let guard = 0;
        let iter = 1;
        const loopEntry = { level: loopStack.length + 1, varName: node.varName, condExpr: node.condExpr, iteration: 0, value: initVal };
        loopStack.push(loopEntry);
        while (guard < 12 && !haltedInfinite) {
          const condOk = Boolean(evalExpr(node.condExpr, frame));
          loopEntry.iteration = iter;
          loopEntry.value = frame.vars[node.varName];
          recordStep({
            lineNumber: node.line,
            codeLine: node.raw,
            operation: 'loop',
            targetVar: node.varName,
            resultValue: frame.vars[node.varName],
            conditionResult: condOk,
            loopIteration: iter,
            operands: [],
            operator: node.condExpr,
            activeVars: [node.varName],
          });
          if (!condOk) break;

          guard++;
          iter++;
          const res = executeBlock(node.body, frame);
          if (res?.returned) {
            loopStack.pop();
            return res;
          }

          if (node.updateExpr.endsWith('++')) {
            frame.vars[node.varName] += 1;
          } else if (node.updateExpr.endsWith('--')) {
            frame.vars[node.varName] -= 1;
          }
        }
        loopStack.pop();
        return { returned: false };
      }

      case 'DoWhileLoop': {
        hasLoop = true;
        let guard = 0;
        do {
          guard++;
          const res = executeBlock(node.body, frame);
          if (res?.returned) return res;
          const condOk = Boolean(evalExpr(node.condition, frame));
          recordStep({
            lineNumber: node.line,
            codeLine: node.raw,
            operation: 'loop',
            targetVar: null,
            resultValue: condOk,
            conditionResult: condOk,
            loopIteration: guard,
            operands: [],
            operator: node.condition,
            activeVars: Object.keys(frame.vars),
          });
          if (!condOk) break;
        } while (guard < 12 && !haltedInfinite);
        return { returned: false };
      }

      case 'WhileLoop': {
        hasLoop = true;
        let guard = 0;
        let iter = 1;
        while (guard < 15 && !haltedInfinite) {
          const condOk = Boolean(evalExpr(node.condition, frame));
          recordStep({
            lineNumber: node.line,
            codeLine: node.raw,
            operation: 'loop',
            targetVar: null,
            resultValue: condOk,
            conditionResult: condOk,
            loopIteration: iter,
            operands: [],
            operator: node.condition,
            activeVars: Object.keys(frame.vars).filter((k) => new RegExp(`\\b${k}\\b`).test(node.condition)),
          });
          if (!condOk) break;
          guard++;
          iter++;
          const res = executeBlock(node.body, frame);
          if (res?.returned) return res;
        }
        return { returned: false };
      }

      case 'IfStatement': {
        const condResult = Boolean(evalExpr(node.condition, frame));
        comparisonsCount++;
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'condition',
          targetVar: null,
          resultValue: condResult,
          operands: [],
          operator: node.condition,
          activeVars: Object.keys(frame.vars).filter((k) => new RegExp(`\\b${k}\\b`).test(node.condition)),
        });
        if (condResult) {
          return executeBlock(node.thenBranch, frame);
        } else if (node.elseBranch.length > 0) {
          return executeBlock(node.elseBranch, frame);
        }
        return { returned: false };
      }

      case 'Output': {
        const text = formatOutput(node.raw, frame);
        if (text !== '') outputBuffer.push(text);
        const referenced = Object.keys(frame.vars).filter((k) => new RegExp(`\\b${k}\\b`).test(node.raw));
        const derefMatch = node.raw.match(/(\w+)->data/);
        const derefPtr = derefMatch ? derefMatch[1] : null;
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'output',
          targetVar: derefPtr || referenced[0] || null,
          derefField: derefMatch ? 'data' : null,
          resultValue: text,
          operands: referenced,
          operator: null,
          activeVars: referenced,
        });
        return { returned: false };
      }

      case 'CallStmt': {
        if (ast.functions[node.callee]) {
          const argVals = node.args.map((a) => evalExpr(a, frame));
          executeFunction(node.callee, argVals, frame.depth + 1);
        }
        return { returned: false };
      }

      case 'Return': {
        const val = node.expr ? evalExpr(node.expr, frame) : undefined;
        recordStep({
          lineNumber: node.line,
          codeLine: node.raw,
          operation: 'return',
          targetVar: frame.name,
          resultValue: val,
          operands: [],
          operator: null,
          activeVars: [],
        });
        return { returned: true, value: val };
      }

      default:
        return { returned: false };
    }
  }

  function executeFunction(fnName, argVals = [], depth = 1) {
    if (depth > 12) {
      haltedInfinite = true;
      return 0;
    }
    if (depth > 1) hasRecursion = true;
    maxDepth = Math.max(maxDepth, depth);

    const fnDef = ast.functions[fnName];
    const frameId = `${fnName}_${depth}_${steps.length}`;
    const frame = {
      id: frameId,
      name: `${fnName}(${argVals.join(', ')})`,
      depth,
      vars: {},
      varMeta: {},
    };

    fnDef.params.forEach((param, idx) => {
      const addr = allocStackAddr(frameId, param);
      frame.vars[param] = argVals[idx];
      frame.varMeta[param] = { addr, kind: 'scalar' };
    });

    stackFrames.push(frame);
    recordStep({
      lineNumber: fnDef.line,
      codeLine: fnDef.raw,
      operation: 'call_push',
      targetVar: frame.name,
      resultValue: depth === 1 ? 'Entry' : `Depth ${depth}`,
      operands: [],
      operator: null,
      activeVars: fnDef.params,
    });

    const res = executeBlock(fnDef.body, frame);
    stackFrames.pop();
    return res?.value;
  }

  // Entry point: record top-level #include directives first, then run main() or topStatements
  if (ast.functions.main) {
    const includes = ast.topStatements.filter((n) => n.type === 'IncludeDirective');
    if (includes.length > 0) {
      const setupFrame = { id: 'setup_0', name: 'setup', depth: 1, vars: {}, varMeta: {} };
      stackFrames.push(setupFrame);
      executeBlock(includes, setupFrame);
      stackFrames.pop();
    }
    executeFunction('main', [], 1);
  } else {
    const rootFrame = {
      id: 'global_1',
      name: 'global',
      depth: 1,
      vars: {},
      varMeta: {},
    };
    stackFrames.push(rootFrame);
    executeBlock(ast.topStatements, rootFrame);
  }

  const timeComplexity = hasRecursion ? 'O(n)' : hasLoop ? 'O(n)' : 'O(1)';
  const spaceComplexity = hasRecursion ? `O(${maxDepth})` : Object.keys(heap).length > 0 ? 'O(n)' : 'O(1)';

  let elapsed = 0;
  const timelineSteps = steps.map((s) => {
    const startMs = elapsed;
    elapsed += s.durationMs;
    return {
      ...s,
      startMs,
      endMs: elapsed,
      narrationStartMs: startMs,
      timeComplexity,
      spaceComplexity,
    };
  });

  const lastStep = timelineSteps[timelineSteps.length - 1];

  return {
    ok: true,
    errors: haltedInfinite
      ? [{ line: 1, message: 'Execution stopped after 600 steps to prevent an infinite loop.' }]
      : [],
    languageId,
    ast,
    steps: timelineSteps,
    finalVariables: lastStep?.variables || {},
    finalOutput: outputBuffer.join('\n') || '—',
    timeComplexity,
    spaceComplexity,
    memoryBytes: lastStep?.memoryBytes || 0,
    totalDurationMs: elapsed || 5000,
    maxDepth,
    hasHeap: Object.keys(heap).length > 0,
  };
}
