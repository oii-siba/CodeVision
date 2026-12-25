/**
 * Automatic programming language and code-pattern detector.
 * Supports C, C++, Python, Java, and JavaScript.
 */

const LANGUAGE_RULES = [
  {
    id: 'c',
    label: 'C',
    monacoId: 'c',
    patterns: [
      /#include\s*<stdio\.h>/,
      /#include\s*<stdlib\.h>/,
      /\bprintf\s*\(/,
      /\bscanf\s*\(/,
      /\bint\s+main\s*\(/,
    ],
    antiPatterns: [/\bcout\s*<</, /\bstd::/, /\bSystem\.out/],
  },
  {
    id: 'cpp',
    label: 'C++',
    monacoId: 'cpp',
    patterns: [
      /#include\s*<iostream>/,
      /\bstd::/,
      /\busing\s+namespace\s+std\b/,
      /\bcout\s*<</,
      /\bcin\s*>>/,
      /\bvector\s*</,
    ],
  },
  {
    id: 'java',
    label: 'Java',
    monacoId: 'java',
    patterns: [
      /\bpublic\s+class\s+\w+/,
      /\bpublic\s+static\s+void\s+main\b/,
      /\bSystem\.out\.print(ln)?\s*\(/,
      /\bString\s*\[\s*\]\s*args\b/,
    ],
  },
  {
    id: 'python',
    label: 'Python',
    monacoId: 'python',
    patterns: [
      /^\s*def\s+\w+\s*\(/m,
      /\bprint\s*\(/,
      /\brange\s*\(/,
      /\belif\b/,
      /^\s*for\s+\w+\s+in\s+/m,
      /^\s*#.*$/m,
    ],
    antiPatterns: [/[;{}]\s*$/m],
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    monacoId: 'javascript',
    patterns: [
      /\bconsole\.log\s*\(/,
      /\b(const|let|var)\s+\w+\s*=/,
      /=>/,
      /\bfunction\s+\w+\s*\(/,
      /\bMath\.\w+/,
    ],
  },
];

export function detectLanguage(code) {
  const trimmed = (code || '').trim();
  if (!trimmed) {
    return {
      id: 'c',
      label: 'C',
      monacoId: 'c',
      confidence: 0,
      codeType: 'Empty Buffer',
    };
  }

  let best = { id: 'c', label: 'C', monacoId: 'c', score: 0 };

  for (const rule of LANGUAGE_RULES) {
    let score = 0;
    for (const pattern of rule.patterns) {
      if (pattern.test(trimmed)) score += 2;
    }
    if (rule.antiPatterns) {
      for (const anti of rule.antiPatterns) {
        if (anti.test(trimmed)) score -= 2;
      }
    }
    if (score > best.score) {
      best = { id: rule.id, label: rule.label, monacoId: rule.monacoId, score };
    }
  }

  // Fallback heuristics when few keywords are present
  if (best.score <= 0) {
    if (/\b(let|const|var)\b/.test(trimmed)) {
      best = { id: 'javascript', label: 'JavaScript', monacoId: 'javascript', score: 1 };
    } else if (/:\s*$/m.test(trimmed) && !/;/.test(trimmed)) {
      best = { id: 'python', label: 'Python', monacoId: 'python', score: 1 };
    } else if (/\bint\s+\w+\s*=/.test(trimmed)) {
      best = { id: 'c', label: 'C', monacoId: 'c', score: 1 };
    }
  }

  const codeType = classifyCodeType(trimmed);
  const confidence = Math.min(99, Math.max(68, 65 + best.score * 7));

  return {
    id: best.id,
    label: best.label,
    monacoId: best.monacoId,
    confidence,
    codeType,
  };
}

export function classifyCodeType(code) {
  if (/\b(for|while)\b/.test(code)) return 'Loop & Iteration';
  if (/\b(if|else|switch)\b/.test(code)) return 'Conditional Branching';
  if (/\[\s*\d*\s*\]/.test(code) && /=/.test(code)) return 'Array & Memory';
  if (/[+\-*/%]/.test(code)) return 'Arithmetic & Variables';
  if (/\b(printf|print|console\.log|cout|System\.out)\b/.test(code)) return 'Variables & Output';
  return 'Sequential Execution';
}
