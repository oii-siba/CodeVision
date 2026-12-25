import React, { useState } from 'react';
import { X, Cloud, History, Sparkles, CheckCircle2, Download, Loader2, AlertCircle } from 'lucide-react';
import { signInWithGoogle, mapAuthError } from '../engine/firebase';

export default function SmartAuthPromptModal({
  open,
  onClose,
  onGoogleSuccess,
  onOpenEmailAuth,
  onContinueAsGuestDownload,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      const account = await signInWithGoogle();
      onGoogleSuccess(account, false);
      onClose();
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl border border-[#E6E8F6] bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close prompt"
          className="absolute right-4 top-4 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex items-center gap-3">
          <div className="btn-primary-gradient flex h-10 w-10 items-center justify-center rounded-2xl shadow-sm">
            <Cloud className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#0F172A] dark:text-white">
              Save Your Code & Progress
            </h3>
            <p className="text-xs text-[#475467] dark:text-slate-400">
              Create a free account — your current code stays safe!
            </p>
          </div>
        </div>

        <div className="mb-4 space-y-2 rounded-2xl border border-[#E6E8F6] bg-[#F7F8FC] p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/70">
          {[
            { icon: Cloud, text: 'Save projects permanently to your CodeVision account' },
            { icon: History, text: 'Access code history & saved algorithms across devices' },
            { icon: Sparkles, text: 'Track your learning progress in Bengali, Hindi & English' },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.text} className="flex items-center gap-2 text-[#344054] dark:text-slate-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#12B76A]" />
                <span>{b.text}</span>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E6E8F6] bg-white py-2.5 text-sm font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-[#F7F8FC] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z" />
              </svg>
            )}
            <span>Continue with Google</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenEmailAuth();
            }}
            className="btn-primary-gradient w-full rounded-xl py-2.5 text-sm font-bold"
          >
            Sign Up / Sign In with Email
          </button>

          <div className="flex items-center gap-2 pt-1">
            {onContinueAsGuestDownload && (
              <button
                type="button"
                onClick={() => {
                  onContinueAsGuestDownload();
                  onClose();
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E6E8F6] bg-[#F7F8FC] py-2 text-xs font-semibold text-[#344054] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download as Guest</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl py-2 text-xs font-semibold text-[#667085] hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Not Now (Continue as Guest)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
