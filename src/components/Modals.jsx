import React, { useState } from 'react';
import { X, Upload, Code2, User, BookOpen } from 'lucide-react';
import { CODE_PRESETS } from '../engine/presets';
import { generateFullTutorialReport } from '../engine/explanationGenerator';

export function LoadCodeModal({ open, onClose, onSelectPreset, onLoadFileText }) {
  if (!open) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onLoadFileText(String(reader.result || ''), file.name);
      onClose();
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-[#E5E7F5] bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-[#7C3AED]" />
            <h3 className="font-display text-lg font-bold text-[#101828] dark:text-white">
              Load Code Example or File
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Upload local file */}
        <label className="mb-4 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#E5E7F5] bg-[#F8F9FC] px-4 py-3 text-xs font-semibold text-[#344054] transition-colors hover:border-[#7C3AED] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <Upload className="h-4 w-4 text-[#FF7A00]" />
          <span>Upload local code file (.c, .cpp, .py, .js, .java)</span>
          <input
            type="file"
            accept=".c,.cpp,.h,.py,.js,.jsx,.java,.txt"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {CODE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onSelectPreset(preset);
                onClose();
              }}
              className="flex w-full items-center justify-between rounded-2xl border border-[#E5E7F5] p-3 text-left transition-colors hover:border-[#7C3AED]/40 hover:bg-[#F8F9FC] dark:border-slate-800 dark:hover:bg-slate-800"
            >
              <div>
                <div className="text-sm font-semibold text-[#101828] dark:text-white">
                  {preset.title}
                </div>
                <div className="text-xs text-[#667085] dark:text-slate-400">
                  {preset.description}
                </div>
              </div>
              <span className="ml-2 shrink-0 rounded-lg bg-[#FFF3E6] px-2 py-0.5 text-[11px] font-bold uppercase text-[#C85300]">
                {preset.language}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SignInModal({ open, onClose, user, onSignIn, onSignOut }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    onSignIn({
      name: name.trim() || email.split('@')[0],
      email: email.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-[#E5E7F5] bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF3E6] text-[#FF7A00]">
              <User className="h-4 w-4" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#101828] dark:text-white">
              {user ? 'Account' : 'Sign In to CodeVision'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#F8F9FC] p-4 dark:bg-slate-800">
              <div className="text-sm font-bold text-[#101828] dark:text-white">{user.name}</div>
              <div className="text-xs text-[#667085] dark:text-slate-400">{user.email}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                onSignOut();
                onClose();
              }}
              className="w-full rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#344054] dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full rounded-xl border border-[#E5E7F5] bg-[#F8F9FC] px-3.5 py-2 text-sm text-[#101828] focus:border-[#7C3AED] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#344054] dark:text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@codevision.dev"
                className="w-full rounded-xl border border-[#E5E7F5] bg-[#F8F9FC] px-3.5 py-2 text-sm text-[#101828] focus:border-[#7C3AED] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="gradient-brand mt-2 w-full rounded-xl py-2.5 text-sm font-bold text-white shadow-glow"
            >
              Continue
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function FullGuideModal({ open, onClose, trace, expLang }) {
  if (!open) return null;
  const report = generateFullTutorialReport(trace, expLang);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-3xl border border-[#E5E7F5] bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F3EEFF] text-[#7C3AED]">
              <BookOpen className="h-4 w-4" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#101828] dark:text-white">
              Complete 13-Point Code Explanation
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {!report ? (
            <div className="rounded-2xl bg-[#F8F9FC] p-6 text-center text-sm text-[#475467] dark:bg-slate-800 dark:text-slate-300">
              Generate a valid execution trace first to view the 13-point educational breakdown.
            </div>
          ) : (
            report.map((item) => (
              <div
                key={item.num}
                className="rounded-2xl border border-[#E5E7F5] bg-[#F8F9FC] p-3.5 dark:border-slate-800 dark:bg-slate-800/70"
              >
                <div className="flex items-center gap-2">
                  <span className="gradient-brand flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white">
                    {item.num}
                  </span>
                  <h4 className="text-xs font-bold text-[#101828] dark:text-white">
                    {item.title}
                  </h4>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475467] dark:text-slate-300">
                  {item.body}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
