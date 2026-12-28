/**
 * Structured Parser / AST Engine for C, C++, Java, JavaScript, and Python.
 * Produces a validated AST or explicit syntax/unsupported error diagnostics.
 * Never fabricates execution for unparseable or unsupported code.
 */

export function parseCodeToAST(code, languageId) {
  const rawLines = (code || '').split(/\r?\n/);
  const errors = [];
  const warnings = [];

  if (!code || !code.trim()) {
    return { ok: false, errors: [{ line: 1, message: 'Code editor is empty.' }], ast: null };
  }

  // Check for unsupported external libraries or constructs
  for (let i = 0; i < rawLines.length; i++) {
    const trimmed = rawLines[i].trim();
    if (/\b(thread|pthread|async\s+def|await|fork\s*\(|socket\s*\()\b/.test(trimmed)) {
      errors.push({
        line: i + 1,
        message: `Unsupported concurrency/system construct on line ${i + 1}: "${trimmed}". Accurate step-by-step visualization is unavailable for this structure.`,
      });
    }
  }

  // Brace balance check for C-family languages
  if (languageId !== 'python') {
    let balance = 0;
    for (let i = 0; i < rawLines.length; i++) {
      for (const ch of rawLines[i]) {
        if (ch === '{') balance++;
        if (ch === '}') balance--;
        if (balance < 0) {
          errors.push({ line: i + 1, message: `Unexpected closing brace '}' on line ${i + 1}.` });
          break;
        }
      }
    }
    if (balance > 0) {
      errors.push({ line: rawLines.length, message: 'Unclosed opening brace "{" detected.' });
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors, warnings, ast: null };
  }

  // Parse into functions + top-level statements
  const functions = {};
  const topStatements = [];

  if (languageId === 'python') {
    const parsed = parsePythonBlock(rawLines, 0, 0);
    for (const node of parsed.nodes) {
      if (node.type === 'FunctionDef') {
        functions[node.name] = node;
      } else {
        topStatements.push(node);
      }
    }
  } else {
    const parsed = parseCFamilyBlock(rawLines, 0);
    for (const node of parsed.nodes) {
      if (node.type === 'FunctionDef') {
        functions[node.name] = node;
      } else {
        topStatements.push(node);
      }
    }
  }

  return {
    ok: true,
    errors: [],
    warnings,
    ast: {
      languageId,
      functions,
      topStatements,
      totalLines: rawLines.length,
    },
  };
}

function parsePythonBlock(lines, startIdx, baseIndent) {
  const nodes = [];
  let i = startIdx;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      i++;
      continue;
    }
    const indent = raw.search(/\S/);
    if (indent < baseIndent) break;

    // Function definition: def fact(n):
    const fnMatch = trimmed.match(/^def\s+(\w+)\s*\(([^)]*)\)\s*:$/);
    if (fnMatch) {
      const bodyIndent = findNextIndent(lines, i + 1, indent);
      const body = parsePythonBlock(lines, i + 1, bodyIndent);
      nodes.push({
        type: 'FunctionDef',
        name: fnMatch[1],
        params: fnMatch[2].split(',').map((s) => s.trim()).filter(Boolean),
        body: body.nodes,
        line: i + 1,
        raw: trimmed,
      });
      i = body.nextIdx;
      continue;
    }

    // For loop: for i in range(a, b): or for x in arr:
    const forRange = trimmed.match(/^for\s+(\w+)\s+in\s+range\s*\(([^)]+)\)\s*:$/);
    if (forRange) {
      const bodyIndent = findNextIndent(lines, i + 1, indent);
      const body = parsePythonBlock(lines, i + 1, bodyIndent);
      nodes.push({
        type: 'ForRange',
        varName: forRange[1],
        rangeArgs: forRange[2].split(',').map((s) => s.trim()),
        body: body.nodes,
        line: i + 1,
        raw: trimmed,
      });
      i = body.nextIdx;
      continue;
    }

    // While loop
    const whileMatch = trimmed.match(/^while\s+(.+?)\s*:$/);
    if (whileMatch) {
      const bodyIndent = findNextIndent(lines, i + 1, indent);
      const body = parsePythonBlock(lines, i + 1, bodyIndent);
      nodes.push({
        type: 'WhileLoop',
        condition: whileMatch[1],
        body: body.nodes,
        line: i + 1,
        raw: trimmed,
      });
      i = body.nextIdx;
      continue;
    }

    // If / Else
    const ifMatch = trimmed.match(/^if\s+(.+?)\s*:$/);
    if (ifMatch) {
      const bodyIndent = findNextIndent(lines, i + 1, indent);
      const thenBranch = parsePythonBlock(lines, i + 1, bodyIndent);
      let elseBranch = [];
      let nextIdx = thenBranch.nextIdx;
      if (nextIdx < lines.length && lines[nextIdx].trim() === 'else:') {
        const elseIndent = findNextIndent(lines, nextIdx + 1, indent);
        const elseParsed = parsePythonBlock(lines, nextIdx + 1, elseIndent);
        elseBranch = elseParsed.nodes;
        nextIdx = elseParsed.nextIdx;
      }
      nodes.push({
        type: 'IfStatement',
        condition: ifMatch[1],
        thenBranch: thenBranch.nodes,
        elseBranch,
        line: i + 1,
        raw: trimmed,
      });
      i = nextIdx;
      continue;
    }

    nodes.push(parseSingleStatementAST(trimmed, i + 1));
    i++;
  }

  return { nodes, nextIdx: i };
}

function findNextIndent(lines, idx, fallback) {
  for (let k = idx; k < lines.length; k++) {
    if (lines[k].trim() && !lines[k].trim().startsWith('#')) {
      return lines[k].search(/\S/);
    }
  }
  return fallback + 4;
}

function parseStatementOrBlock(lines, startIdx) {
  let idx = startIdx;
  while (idx < lines.length && (!lines[idx].trim() || lines[idx].trim().startsWith('//'))) {
    idx++;
  }
  if (idx >= lines.length) return { nodes: [], nextIdx: idx };
  if (lines[idx].trim() === '{') {
    return parseCFamilyBlock(lines, idx + 1);
  }
  // Single statement (including nested single-line for/while/if)
  return parseCFamilyBlock(lines, idx, true);
}

function parseCFamilyBlock(lines, startIdx, singleStmtOnly = false) {
  const nodes = [];
  let i = startIdx;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith('#include')) {
      nodes.push({ type: 'IncludeDirective', raw: trimmed, line: i + 1 });
      i++;
      if (singleStmtOnly) return { nodes, nextIdx: i };
      continue;
    }
    if (
      !trimmed ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('#') ||
      trimmed.startsWith('using namespace') ||
      /^public\s+class\b/.test(trimmed) ||
      /^struct\s+\w+\s*\{/.test(trimmed) ||
      /^(int\s+data;|struct\s+Node\s*\*\w+;|Node\s+next;)/.test(trimmed)
    ) {
      // Skip struct field declarations inside struct { ... }
      if (/^struct\s+\w+\s*\{/.test(trimmed)) {
        while (i < lines.length && !lines[i].includes('};')) i++;
      }
      i++;
      continue;
    }

    if (trimmed === '}' || trimmed === '};') {
      return { nodes, nextIdx: i + 1 };
    }
    if (/^\}\s*else\b/.test(trimmed)) {
      return { nodes, nextIdx: i };
    }
    if (trimmed === '{') {
      i++;
      continue;
    }

    // Function definition: int main() { or bool isSubsetSum(...) { or public static int fact(int n) {
    const fnMatch = trimmed.match(
      /^(?:public\s+static\s+)?(?:int|void|bool|boolean|double|float|long|char|size_t|String|Node\*?)\s+(\w+)\s*\(([^)]*)\)\s*\{?$/
    );
    if (fnMatch) {
      let bodyStart = i + 1;
      if (!trimmed.endsWith('{') && lines[bodyStart]?.trim() === '{') bodyStart++;
      const body = parseCFamilyBlock(lines, bodyStart);
      nodes.push({
        type: 'FunctionDef',
        name: fnMatch[1],
        params: fnMatch[2]
          .split(',')
          .map((p) => p.trim().split(/\s+/).pop()?.replace(/\[\s*\]$/, '').replace('*', ''))
          .filter(Boolean),
        body: body.nodes,
        line: i + 1,
        raw: trimmed,
      });
      i = body.nextIdx;
      if (singleStmtOnly) return { nodes, nextIdx: i };
      continue;
    }

    // For loop: for (int i = 0; i < 4; i++) { or single-line for (...) stmt;
    const forMatch = trimmed.match(
      /^for\s*\(\s*(?:int|let|var|size_t)?\s*(\w+)\s*=\s*([^;]+);\s*([^;]+);\s*([^)]+)\)\s*\{?$/
    );
    if (forMatch) {
      const body = trimmed.endsWith('{')
        ? parseCFamilyBlock(lines, i + 1)
        : parseStatementOrBlock(lines, i + 1);
      nodes.push({
        type: 'CForLoop',
        varName: forMatch[1],
        initExpr: forMatch[2].trim(),
        condExpr: forMatch[3].trim(),
        updateExpr: forMatch[4].trim(),
        body: body.nodes,
        line: i + 1,
        raw: trimmed,
      });
      i = body.nextIdx;
      if (singleStmtOnly) return { nodes, nextIdx: i };
      continue;
    }

    // Do-while loop: do { ... } while (cond);
    if (/^do\s*\{?$/.test(trimmed)) {
      const body = trimmed.endsWith('{')
        ? parseCFamilyBlock(lines, i + 1)
        : parseStatementOrBlock(lines, i + 1);
      const afterIdx = body.nextIdx;
      const condLine = (lines[afterIdx - 1] || lines[afterIdx] || '').trim();
      const condMatch = condLine.match(/while\s*\((.+?)\)\s*;?$/);
      nodes.push({
        type: 'DoWhileLoop',
        condition: condMatch ? condMatch[1].trim() : 'false',
        body: body.nodes,
        line: i + 1,
        raw: trimmed,
      });
      i = condMatch && lines[afterIdx]?.includes('while') ? afterIdx + 1 : afterIdx;
      if (singleStmtOnly) return { nodes, nextIdx: i };
      continue;
    }

    // While loop: while (curr != NULL) { or single-line
    const whileMatch = trimmed.match(/^while\s*\((.+)\)\s*\{?$/);
    if (whileMatch) {
      const body = trimmed.endsWith('{')
        ? parseCFamilyBlock(lines, i + 1)
        : parseStatementOrBlock(lines, i + 1);
      nodes.push({
        type: 'WhileLoop',
        condition: whileMatch[1].trim(),
        body: body.nodes,
        line: i + 1,
        raw: trimmed,
      });
      i = body.nextIdx;
      if (singleStmtOnly) return { nodes, nextIdx: i };
      continue;
    }

    // If / Else (supports braced and single-line bodies)
    const ifMatch = trimmed.match(/^if\s*\((.+)\)\s*\{?$/);
    if (ifMatch) {
      const thenBranch = trimmed.endsWith('{')
        ? parseCFamilyBlock(lines, i + 1)
        : parseStatementOrBlock(lines, i + 1);
      let elseBranch = [];
      let nextIdx = thenBranch.nextIdx;
      if (nextIdx < lines.length && /^(?:\}\s*)?else\b/.test(lines[nextIdx].trim())) {
        const elseLine = lines[nextIdx].trim();
        const elseParsed = elseLine.includes('{')
          ? parseCFamilyBlock(lines, nextIdx + 1)
          : parseStatementOrBlock(lines, nextIdx + 1);
        elseBranch = elseParsed.nodes;
        nextIdx = elseParsed.nextIdx;
      }
      nodes.push({
        type: 'IfStatement',
        condition: ifMatch[1].trim(),
        thenBranch: thenBranch.nodes,
        elseBranch,
        line: i + 1,
        raw: trimmed,
      });
      i = nextIdx;
      if (singleStmtOnly) return { nodes, nextIdx: i };
      continue;
    }

    nodes.push(parseSingleStatementAST(trimmed, i + 1));
    i++;
    if (singleStmtOnly) return { nodes, nextIdx: i };
  }

  return { nodes, nextIdx: i };
}

function parseSingleStatementAST(stmt, line) {
  const clean = stmt.replace(/;$/, '').trim();

  // Output statement
  if (/\b(printf|console\.log|System\.out\.print(?:ln)?|print|cout)\b/.test(clean)) {
    return { type: 'Output', raw: stmt, line };
  }

  // Return statement
  const retMatch = clean.match(/^return\s*(.*)$/);
  if (retMatch) {
    return { type: 'Return', expr: retMatch[1].trim(), raw: stmt, line };
  }

  // Free / delete statement
  const freeMatch = clean.match(/^(?:free\s*\(\s*(\w+)\s*\)|delete\s+(\w+))$/);
  if (freeMatch) {
    return { type: 'HeapFree', target: freeMatch[1] || freeMatch[2], raw: stmt, line };
  }

  // Struct instance declaration: struct Node a, b, c;
  const structDeclMatch = clean.match(/^struct\s+\w+\s+([^*][^=]*)$/);
  if (structDeclMatch) {
    return {
      type: 'StructNodesDecl',
      names: structDeclMatch[1].split(',').map((s) => s.trim()).filter(Boolean),
      raw: stmt,
      line,
    };
  }

  // Pointer/node field assignment: head->data = 10 or a.data = 10 or a.next = &b
  const fieldMatch = clean.match(/^(\w+)(?:->|\.)(\w+)\s*=\s*(.+)$/);
  if (fieldMatch) {
    return {
      type: 'FieldAssign',
      objectName: fieldMatch[1],
      fieldName: fieldMatch[2],
      rhs: fieldMatch[3].trim(),
      raw: stmt,
      line,
    };
  }

  // Dereference assignment: *p = 25
  const derefMatch = clean.match(/^\*(\w+)\s*=\s*(.+)$/);
  if (derefMatch) {
    return {
      type: 'DerefAssign',
      pointerName: derefMatch[1],
      rhs: derefMatch[2].trim(),
      raw: stmt,
      line,
    };
  }

  // 2D Array / DP Table declaration: bool dp[n + 1][sum + 1]; or int grid[3][4];
  const matrixDeclMatch = clean.match(
    /^(?:(?:int|float|double|long|bool|boolean|char)\s+)?(\w+)\[([^\]]+)\]\[([^\]]+)\]$/
  );
  if (matrixDeclMatch) {
    return {
      type: 'MatrixDecl',
      name: matrixDeclMatch[1],
      rowsExpr: matrixDeclMatch[2].trim(),
      colsExpr: matrixDeclMatch[3].trim(),
      raw: stmt,
      line,
    };
  }

  // 2D Array / DP Table element assignment: dp[i][j] = ...
  const matrixSetMatch = clean.match(/^(\w+)\[([^\]]+)\]\[([^\]]+)\]\s*=\s*(.+)$/);
  if (matrixSetMatch) {
    return {
      type: 'MatrixSet',
      name: matrixSetMatch[1],
      rowExpr: matrixSetMatch[2].trim(),
      colExpr: matrixSetMatch[3].trim(),
      rhs: matrixSetMatch[4].trim(),
      raw: stmt,
      line,
    };
  }

  // Array declaration: int arr[] = {4, 7, 2}; or let nums = [4, 7, 2, 9];
  const arrMatch = clean.match(
    /^(?:(?:int|float|double|long|bool|boolean|char|let|const|var)\s+)?(\w+)(?:\[\s*\d*\s*\])?\s*=\s*[\[{]\s*([^\}\]]+)\s*[\]}]$/
  );
  if (arrMatch) {
    return {
      type: 'ArrayDecl',
      name: arrMatch[1],
      elementsRaw: arrMatch[2].split(',').map((s) => s.trim()),
      raw: stmt,
      line,
    };
  }

  // Array element assignment: arr[i] = val
  const arrSetMatch = clean.match(/^(\w+)\[([^\]]+)\]\s*=\s*(.+)$/);
  if (arrSetMatch) {
    return {
      type: 'ArraySet',
      name: arrSetMatch[1],
      indexExpr: arrSetMatch[2].trim(),
      rhs: arrSetMatch[3].trim(),
      raw: stmt,
      line,
    };
  }

  // Pointer declaration: int *p = &a; or Node *head = malloc(...) or new Node(10)
  const ptrDeclMatch = clean.match(
    /^(?:(?:struct\s+)?\w+\s*\*|\w+\*)\s*(\w+)\s*=\s*(.+)$/
  );
  if (ptrDeclMatch) {
    return {
      type: 'PointerDecl',
      name: ptrDeclMatch[1],
      rhs: ptrDeclMatch[2].trim(),
      raw: stmt,
      line,
    };
  }

  // Compound assignment: sum += i
  const compMatch = clean.match(
    /^(?:(?:int|float|double|long|let|const|var)\s+)?(\w+)\s*([+\-*/])=\s*(.+)$/
  );
  if (compMatch) {
    return {
      type: 'CompoundAssign',
      name: compMatch[1],
      operator: compMatch[2],
      rhs: compMatch[3].trim(),
      raw: stmt,
      line,
    };
  }

  // Increment / Decrement: i++ or i--
  const incMatch = clean.match(/^(\w+)(\+\+|--)$/);
  if (incMatch) {
    return {
      type: 'CompoundAssign',
      name: incMatch[1],
      operator: incMatch[2] === '++' ? '+' : '-',
      rhs: '1',
      raw: stmt,
      line,
    };
  }

  // Standard variable declaration/assignment
  const assignMatch = clean.match(
    /^(?:(?:int|float|double|long|char|String|string|boolean|bool|let|const|var)\s+)?(\w+)\s*=\s*(.+)$/
  );
  if (assignMatch) {
    return {
      type: 'Assign',
      name: assignMatch[1],
      rhs: assignMatch[2].trim(),
      raw: stmt,
      line,
    };
  }

  // Standalone function call
  const callMatch = clean.match(/^(\w+)\s*\(([^)]*)\)$/);
  if (callMatch) {
    return {
      type: 'CallStmt',
      callee: callMatch[1],
      args: callMatch[2] ? callMatch[2].split(',').map((s) => s.trim()) : [],
      raw: stmt,
      line,
    };
  }

  return { type: 'Statement', raw: stmt, line };
}
