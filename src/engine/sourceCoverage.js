/**
 * Source-Line Coverage & Program-Level Understanding Engine.
 * Accounts for every single line in the submitted source code (1..N),
 * classifying executed lines, static/unexecuted functions, declarations,
 * comments/blank lines, and unsupported constructs.
 */

export function analyzeSourceCoverage(code, trace, lang = 'en') {
  const lines = (code || '').split(/\r?\n/);
  const steps = trace?.steps || [];
  const executedLineSet = new Set(steps.map((s) => s.lineNumber));
  const errorLines = new Set((trace?.errors || []).map((e) => e.line));

  const sections = [];
  let currentSection = { id: 'sec-top', title: 'Setup & Declarations', startLine: 1 };

  const lineCoverage = lines.map((raw, idx) => {
    const lineNumber = idx + 1;
    const trimmed = raw.trim();

    if (/^(int|void)\s+main\s*\(/.test(trimmed)) {
      sections.push(currentSection);
      currentSection = { id: `sec-main-${lineNumber}`, title: 'main() Execution', startLine: lineNumber };
    } else if (/^def\s+\w+|^(?:public\s+static\s+)?(?:int|void|double|Node\*?)\s+\w+\s*\(/.test(trimmed)) {
      const fnName = trimmed.match(/(\w+)\s*\(/)?.[1] || 'function';
      if (lineNumber > 1) sections.push(currentSection);
      currentSection = { id: `sec-fn-${lineNumber}`, title: `Function ${fnName}()`, startLine: lineNumber };
    } else if (/^(for|while|do)\b/.test(trimmed)) {
      sections.push(currentSection);
      currentSection = { id: `sec-loop-${lineNumber}`, title: `Loop (Line ${lineNumber})`, startLine: lineNumber };
    }

    if (errorLines.has(lineNumber)) {
      return {
        lineNumber,
        raw,
        status: 'Unsupported',
        badgeColor: 'rose',
        staticExplanation:
          lang === 'bn'
            ? 'এই লাইনে একটি সিনট্যাক্স ত্রুটি বা অসমর্থিত কনস্ট্রাক্ট রয়েছে।'
            : lang === 'hi'
              ? 'इस लाइन में सिंटैक्स त्रुटि या असमर्थित संरचना है।'
              : 'This line contains a syntax error or unsupported construct.',
      };
    }

    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#') && !trimmed.startsWith('#include')) {
      return {
        lineNumber,
        raw,
        status: 'Comment / Blank',
        badgeColor: 'slate',
        staticExplanation:
          lang === 'bn'
            ? 'কোড পরিষ্কার ও পাঠযোগ্য রাখার জন্য ফাঁকা লাইন বা মন্তব্য।'
            : lang === 'hi'
              ? 'कोड को साफ और पठनीय रखने के लिए टिप्पणी या खाली लाइन।'
              : 'Blank line or comment used to organize and document code readability.',
      };
    }

    if (executedLineSet.has(lineNumber)) {
      const stepCount = steps.filter((s) => s.lineNumber === lineNumber).length;
      return {
        lineNumber,
        raw,
        status: 'Executed',
        stepCount,
        badgeColor: 'emerald',
        staticExplanation:
          lang === 'bn'
            ? `রানটাইমে এই লাইনটি ${stepCount} বার কার্যকর হয়েছে।`
            : lang === 'hi'
              ? `रनटाइम पर यह लाइन ${stepCount} बार निष्पादित हुई है।`
              : `Executed ${stepCount} time(s) during this program run.`,
      };
    }

    if (/^(#include|using\s+namespace|struct\s+\w+|public\s+class|\{|\}|};|else\s*\{?)$/.test(trimmed) || /^(int|void)\s+main\s*\(/.test(trimmed)) {
      return {
        lineNumber,
        raw,
        status: 'Structural',
        badgeColor: 'blue',
        staticExplanation:
          lang === 'bn'
            ? 'এটি প্রোগ্রামের কাঠামো, হেডার বা ব্লক সীমানা নির্ধারণ করে।'
            : lang === 'hi'
              ? 'यह प्रोग्राम की संरचना, हेडर या ब्लॉक सीमा तय करता है।'
              : 'Structural header, block boundary, or entry-point signature.',
      };
    }

    return {
      lineNumber,
      raw,
      status: 'Explained (Not Executed)',
      badgeColor: 'amber',
      staticExplanation:
        lang === 'bn'
          ? 'এই লাইনটি কোডে সংজ্ঞায়িত আছে (যেমন: অব্যবহৃত ফাংশন বা অ-গৃহীত else শাখা), তবে বর্তমান রানে কার্যকর হয়নি।'
          : lang === 'hi'
            ? 'यह लाइन कोड में परिभाषित है (जैसे अनकॉल फ़ंक्शन या अप्रयुक्त शाखा), लेकिन इस रन में निष्पादित नहीं हुई।'
            : 'Defined in source (e.g., uncalled helper function or untaken branch), not executed in this run.',
    };
  });

  sections.push(currentSection);
  const uniqueSections = sections.filter((s, idx) => idx === 0 || s.startLine !== sections[idx - 1].startLine);

  const executedCount = lineCoverage.filter((l) => l.status === 'Executed').length;
  const staticCount = lineCoverage.filter((l) => l.status === 'Explained (Not Executed)').length;
  const unsupportedCount = lineCoverage.filter((l) => l.status === 'Unsupported').length;
  const executableTotal = executedCount + staticCount + unsupportedCount;
  const codeCoveragePct = executableTotal ? Math.round((executedCount / executableTotal) * 100) : 100;
  const explanationCoveragePct = executableTotal
    ? Math.round(((executedCount + staticCount) / executableTotal) * 100)
    : 100;

  return {
    totalLines: lines.length,
    executableTotal,
    executedCount,
    staticCount,
    unsupportedCount,
    codeCoveragePct,
    explanationCoveragePct,
    coveragePct: explanationCoveragePct,
    lineCoverage,
    sections: uniqueSections,
  };
}
