import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import {
  Code2,
  Trash2,
  FolderOpen,
  Sparkles,
  CheckCircle2,
  Play,
  ClipboardPaste,
  Save,
} from 'lucide-react';
import { LANGUAGES, UI_TEXT } from '../engine/i18nExplanations';

const CODE_LANG_OPTIONS = [
  { id: 'c', label: 'C', badge: 'C', badgeColor: 'bg-[#2563EB] text-white' },
  { id: 'cpp', label: 'C++', badge: 'C++', badgeColor: 'bg-[#4F46E5] text-white' },
  { id: 'python', label: 'Python', badge: 'Py', badgeColor: 'bg-[#3776AB] text-white' },
  { id: 'javascript', label: 'JavaScript', badge: 'JS', badgeColor: 'bg-[#F7DF1E] text-[#101828]' },
  { id: 'java', label: 'Java', badge: 'Jv', badgeColor: 'bg-[#EA2D2E] text-white' },
];

export default function CodeEditorPanel({
  code,
  onChangeCode,
  selectedLang,
  onChangeLang,
  detectedInfo,
  expLang,
  onChangeExpLang,
  activeLineNumber,
  darkMode,
  onGenerate,
  onClear,
  onOpenLoadModal,
  onSaveProject,
}) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorationsRef = useRef([]);

  const t = UI_TEXT[expLang] || UI_TEXT.en;
  const currentLangMeta = CODE_LANG_OPTIONS.find((l) => l.id === selectedLang) || CODE_LANG_OPTIONS[0];

  useEffect(() => {
    if (!editorRef.current || !monacoRef.current || !activeLineNumber) return;
    const monaco = monacoRef.current;
    decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, [
      {
        range: new monaco.Range(activeLineNumber, 1, activeLineNumber, 1),
        options: {
          isWholeLine: true,
          className: 'cv-active-line-highlight',
          linesDecorationsClassName: 'cv-active-line-gutter',
        },
      },
    ]);
  }, [activeLineNumber, code]);

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onChangeCode(text);
    } catch {
      // Clipboard permission may be denied; editor supports Ctrl+V directly
    }
  };

  const handleSaveFile = () => {
    if (onSaveProject) {
      onSaveProject();
      return;
    }
    const extMap = { c: 'c', cpp: 'cpp', python: 'py', javascript: 'js', java: 'java' };
    const ext = extMap[selectedLang] || 'txt';
    const blob = new Blob([code || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codevision.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="card-premium flex flex-col rounded-3xl bg-white/95 p-4 dark:border-[#303B50] dark:bg-[#172033]">
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex shrink-0 items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3EEFF] text-[#7C3AED] dark:bg-[#202A3D] dark:text-[#A78BFA]">
            <Code2 className="h-4 w-4" />
          </div>
          <h2 className="font-display text-[15px] font-bold text-[#101828] dark:text-[#F1F5F9]">
            {t.codeEditor}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handlePasteClipboard}
            title="Paste from Clipboard"
            aria-label="Paste from Clipboard"
            className="flex shrink-0 items-center gap-1 rounded-xl border border-[#E5E7F5] bg-[#F8F9FC] px-2 py-1 text-xs font-medium text-[#344054] transition-colors hover:border-[#7C3AED]/40 dark:border-[#303B50] dark:bg-[#202A3D] dark:text-[#F1F5F9] dark:hover:border-[#475569]"
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClear}
            className="flex shrink-0 items-center gap-1 rounded-xl border border-[#E5E7F5] bg-[#F8F9FC] px-2 py-1 text-xs font-medium text-[#344054] transition-colors hover:border-rose-300 hover:text-rose-600 dark:border-[#303B50] dark:bg-[#202A3D] dark:text-[#F1F5F9] dark:hover:border-rose-400/60 dark:hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.clear}</span>
          </button>
          <button
            type="button"
            onClick={onOpenLoadModal}
            className="flex shrink-0 items-center gap-1 rounded-xl border border-[#E6E8F6] bg-[#F7F8FC] px-2 py-1 text-xs font-medium text-[#344054] transition-colors hover:border-[#7C3AED]/40 dark:border-[#303B50] dark:bg-[#202A3D] dark:text-[#F1F5F9] dark:hover:border-[#475569]"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Open</span>
          </button>
          <button
            type="button"
            onClick={handleSaveFile}
            title="Save code file"
            className="flex shrink-0 items-center gap-1 rounded-xl border border-[#E6E8F6] bg-[#F7F8FC] px-2 py-1 text-xs font-medium text-[#344054] transition-colors hover:border-[#7C3AED]/40 dark:border-[#303B50] dark:bg-[#202A3D] dark:text-[#F1F5F9] dark:hover:border-[#475569]"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Language Selector */}
      <div className="mb-3 flex items-center gap-2 rounded-2xl border border-[#E5E7F5] bg-[#F8F9FC] px-3 py-2 dark:border-[#303B50] dark:bg-[#202A3D]">
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${currentLangMeta.badgeColor}`}
        >
          {currentLangMeta.badge}
        </span>
        <select
          value={selectedLang}
          onChange={(e) => onChangeLang(e.target.value)}
          aria-label="Programming Language"
          className="w-full bg-transparent text-sm font-semibold text-[#101828] focus:outline-none dark:text-[#F1F5F9]"
        >
          {CODE_LANG_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id} className="dark:bg-[#172033]">
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Monaco Editor */}
      <div className="mb-3 overflow-hidden rounded-2xl border border-[#E5E7F5] dark:border-[#303B50]">
        <Editor
          height="215px"
          language={currentLangMeta.id === 'cpp' ? 'cpp' : currentLangMeta.id}
          value={code}
          theme={darkMode ? 'codevision-dark' : 'light'}
          onChange={(val) => onChangeCode(val ?? '')}
          beforeMount={(monaco) => {
            monaco.editor.defineTheme('codevision-dark', {
              base: 'vs-dark',
              inherit: true,
              rules: [
                { token: 'comment', foreground: '7B8A9E', fontStyle: 'italic' },
                { token: 'keyword', foreground: 'C084FC' },
                { token: 'type', foreground: '60A5FA' },
                { token: 'string', foreground: '6EE7B7' },
                { token: 'number', foreground: 'FDBA74' },
                { token: 'delimiter', foreground: 'CBD5E1' },
              ],
              colors: {
                'editor.background': '#1C2333',
                'editor.foreground': '#F1F5F9',
                'editor.lineHighlightBackground': '#202A3D',
                'editorLineNumber.foreground': '#64748B',
                'editorLineNumber.activeForeground': '#F1F5F9',
                'editor.selectionBackground': '#334155',
                'editorGutter.background': '#1C2333',
              },
            });
          }}
          onMount={(editor, monaco) => {
            editorRef.current = editor;
            monacoRef.current = monaco;
          }}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: 'JetBrains Mono, monospace',
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 10, bottom: 10 },
            renderLineHighlight: 'all',
            overviewRulerBorder: false,
            hideCursorInOverviewRuler: true,
          }}
        />
      </div>

      {/* Auto Language Detection Card */}
      <div className="mb-3 flex items-center justify-between rounded-2xl border border-[#E5E7F5] bg-[#F8F9FC] px-3.5 py-2.5 dark:border-[#303B50] dark:bg-[#202A3D]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F3EEFF] text-[#7C3AED] dark:bg-[#172033] dark:text-[#A78BFA]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-[11px] font-medium text-[#475467] dark:text-[#A1AEC2]">
              {t.languageDetected}:{' '}
              <span className="font-bold text-[#101828] dark:text-[#F1F5F9]">
                {detectedInfo.label}
              </span>
            </div>
            <div className="text-[10.5px] font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
              {detectedInfo.codeType}
            </div>
          </div>
        </div>
        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#12B76A]" />
      </div>

      {/* Explanation Language Selector */}
      <div className="mb-3.5">
        <div className="mb-1.5 text-xs font-semibold text-[#344054] dark:text-[#A1AEC2]">
          {t.explanationLanguage}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {LANGUAGES.map((lang) => {
            const active = expLang === lang.id;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => onChangeExpLang(lang.id)}
                className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'border-transparent bg-gradient-to-r from-[#7C3AED] to-[#6366F1] text-white shadow-sm'
                    : 'border-[#E5E7F5] bg-white text-[#344054] hover:bg-[#F8F9FC] dark:border-[#303B50] dark:bg-[#202A3D] dark:text-[#F1F5F9] dark:hover:border-[#475469]'
                }`}
              >
                <span>{lang.flag}</span>
                <span>{lang.nativeLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Generate Visualization CTA */}
      <button
        type="button"
        onClick={onGenerate}
        className="btn-primary-gradient flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold"
      >
        <Play className="h-4 w-4 fill-current" />
        <span>{t.generateBtn}</span>
      </button>
    </div>
  );
}
