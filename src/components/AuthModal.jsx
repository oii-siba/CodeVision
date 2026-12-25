import React, { useState } from 'react';
import {
  X,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User as UserIcon,
  ArrowLeft,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { CodeVisionLogo } from './Navbar';
import {
  signInWithGoogle,
  signInWithEmail,
  signUpWithEmail,
  sendPasswordReset,
  signOutUser,
  mapAuthError,
} from '../engine/firebase';

function GoogleButton({ onClick, loading }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#E6E8F6] bg-white py-2.5 text-sm font-semibold text-[#0F172A] shadow-sm transition-all hover:bg-[#F7F8FC] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
    >
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z" />
      </svg>
      <span>Continue with Google</span>
    </button>
  );
}

function OrDivider() {
  return (
    <div className="relative my-2 flex items-center">
      <div className="flex-1 border-t border-[#E6E8F6] dark:border-slate-700" />
      <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#98A2B3]">OR</span>
      <div className="flex-1 border-t border-[#E6E8F6] dark:border-slate-700" />
    </div>
  );
}

export default function AuthModal({ open, onClose, user, onSignIn, onSignOut }) {
  const [mode, setMode] = useState('signin'); // signin | signup | forgot
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (!open) return null;

  const resetFeedback = () => {
    setError('');
    setNotice('');
  };

  const switchMode = (nextMode) => {
    resetFeedback();
    setMode(nextMode);
  };

  const handleGoogleAuth = async () => {
    resetFeedback();
    setLoading(true);
    try {
      const account = await signInWithGoogle();
      onSignIn(account, false);
      onClose();
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    resetFeedback();
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    setLoading(true);
    try {
      const account = await signInWithEmail(email.trim(), password, rememberMe);
      onSignIn(account, false);
      onClose();
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    resetFeedback();
    if (!name.trim() || !email.trim() || !password) {
      setError('All fields are required to create your account.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const account = await signUpWithEmail(name.trim(), email.trim(), password);
      onSignIn(account, true);
      onClose();
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    resetFeedback();
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordReset(email.trim());
      setNotice(`Password reset link sent to ${email.trim()}. Check your inbox.`);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await signOutUser();
      onSignOut();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#F3EEFF]/85 via-[#FFF3E6]/75 to-[#FCE7F3]/85 p-4 backdrop-blur-md dark:from-slate-950/85 dark:via-slate-900/90 dark:to-purple-950/85">
      <div className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border border-[#E6E8F6] bg-white shadow-2xl md:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm transition-colors hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Panel: Clean White Form */}
        <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-7">
          <div className="mb-4">
            <CodeVisionLogo compact />
          </div>

          {user ? (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#0F172A] dark:text-white">
                  Signed in
                </h2>
                <p className="mt-1 text-sm text-[#475467] dark:text-slate-300">
                  Your CodeVision Firebase session is active.
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-[#E6E8F6] bg-[#F7F8FC] p-4 dark:border-slate-800 dark:bg-slate-800">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.name} className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <div className="btn-primary-gradient flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold">
                    {(user.name || 'U')[0].toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-sm font-bold text-[#0F172A] dark:text-white">{user.name}</div>
                  <div className="text-xs text-[#475467] dark:text-slate-400">{user.email}</div>
                </div>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={handleSignOut}
                className="w-full rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100 disabled:opacity-60"
              >
                Sign Out
              </button>
            </div>
          ) : mode === 'signin' ? (
            <form onSubmit={handleSignInSubmit} className="space-y-3">
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                  Welcome back to CodeVision
                </h2>
                <p className="mt-0.5 text-xs text-[#475467] sm:text-sm dark:text-slate-400">
                  Continue your coding journey
                </p>
              </div>

              <GoogleButton onClick={handleGoogleAuth} loading={loading} />
              <OrDivider />

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#344054] dark:text-slate-300">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-2.5 h-4 w-4 text-[#98A2B3]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#E6E8F6] bg-[#F7F8FC] py-2 pl-10 pr-3.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#344054] dark:text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-2.5 h-4 w-4 text-[#98A2B3]" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E6E8F6] bg-[#F7F8FC] py-2 pl-10 pr-10 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-2.5 text-[#667085] hover:text-[#0F172A] dark:text-slate-400"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex cursor-pointer items-center gap-2 font-medium text-[#475467] dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#7C3AED]"
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="font-semibold text-[#7C3AED] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`btn-primary-gradient flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold disabled:opacity-80 ${
                  loading ? 'btn-shimmer' : ''
                }`}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              </button>

              <p className="pt-1 text-center text-xs text-[#475467] dark:text-slate-400">
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-bold text-[#FF7A00] hover:underline"
                >
                  Create account
                </button>
              </p>
            </form>
          ) : mode === 'signup' ? (
            <form onSubmit={handleSignUpSubmit} className="space-y-2.5">
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                  Create your CodeVision account
                </h2>
                <p className="mt-0.5 text-xs text-[#475467] sm:text-sm dark:text-slate-400">
                  Start visualizing code and learning smarter
                </p>
              </div>

              <GoogleButton onClick={handleGoogleAuth} loading={loading} />
              <OrDivider />

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#344054] dark:text-slate-300">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-2.5 h-4 w-4 text-[#98A2B3]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-[#E6E8F6] bg-[#F7F8FC] py-2 pl-10 pr-3.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#344054] dark:text-slate-300">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-2.5 h-4 w-4 text-[#98A2B3]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#E6E8F6] bg-[#F7F8FC] py-2 pl-10 pr-3.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#344054] dark:text-slate-300">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full rounded-xl border border-[#E6E8F6] bg-[#F7F8FC] py-2 pl-3.5 pr-9 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label="Toggle password"
                      className="absolute right-2.5 top-2.5 text-[#667085]"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#344054] dark:text-slate-300">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPass ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full rounded-xl border border-[#E6E8F6] bg-[#F7F8FC] py-2 pl-3.5 pr-9 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass((v) => !v)}
                      aria-label="Toggle confirm password"
                      className="absolute right-2.5 top-2.5 text-[#667085]"
                    >
                      {showConfirmPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`btn-primary-gradient flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold disabled:opacity-80 ${
                  loading ? 'btn-shimmer' : ''
                }`}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{loading ? 'Creating account...' : 'Create Account'}</span>
              </button>

              <p className="pt-1 text-center text-xs text-[#475467] dark:text-slate-400">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="font-bold text-[#7C3AED] hover:underline"
                >
                  Sign in
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                  Reset your password
                </h2>
                <p className="mt-1 text-xs text-[#475467] sm:text-sm dark:text-slate-400">
                  Enter your email to receive a password reset link
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {notice && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{notice}</span>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#344054] dark:text-slate-300">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-2.5 h-4 w-4 text-[#98A2B3]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#E6E8F6] bg-[#F7F8FC] py-2 pl-10 pr-3.5 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary-gradient flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Send Reset Link</span>
              </button>

              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-[#475467] hover:text-[#0F172A] dark:text-slate-300"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Sign In</span>
              </button>
            </form>
          )}
        </div>

        {/* Right Panel: Purple Gradient Illustration */}
        <div className="relative hidden flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#4C1D95] p-8 text-white md:col-span-5 md:flex">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#FF7A00]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-pink-500/25 blur-3xl" />

          <div className="relative z-10 flex items-center gap-2 self-start rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
            <span>Interactive Coding Classroom</span>
          </div>

          <div className="relative z-10 my-6 flex items-center justify-center">
            <svg
              width="240"
              height="160"
              viewBox="0 0 260 170"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-2xl"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="authLaptopScreen" x1="45" y1="20" x2="215" y2="120" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#1E1B4B" />
                  <stop offset="100%" stopColor="#0F172A" />
                </linearGradient>
                <linearGradient id="authGlyph" x1="95" y1="45" x2="165" y2="95" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FF7A00" />
                  <stop offset="55%" stopColor="#F43F5E" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </defs>
              <rect x="44" y="18" width="172" height="108" rx="12" fill="#E2E8F0" fillOpacity="0.2" stroke="white" strokeOpacity="0.3" />
              <rect x="52" y="26" width="156" height="92" rx="8" fill="url(#authLaptopScreen)" />
              <path d="M108 58L88 72L108 86" stroke="url(#authGlyph)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M137 52L123 92" stroke="url(#authGlyph)" strokeWidth="5.5" strokeLinecap="round" />
              <path d="M152 58L172 72L152 86" stroke="url(#authGlyph)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M22 130H238L224 146H36L22 130Z" fill="#FFFFFF" fillOpacity="0.88" />
            </svg>

            <span className="absolute -left-2 top-2 rounded-xl bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#2563EB] shadow-lg">
              C
            </span>
            <span className="absolute -right-2 top-4 rounded-xl bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#3776AB] shadow-lg">
              Py
            </span>
            <span className="absolute -left-3 bottom-6 rounded-xl bg-[#F7DF1E] px-2.5 py-1 text-[11px] font-extrabold text-[#101828] shadow-lg">
              JS
            </span>
            <span className="absolute -right-2 bottom-6 rounded-xl bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#EA2D2E] shadow-lg">
              Java
            </span>
          </div>

          <div className="relative z-10 text-center">
            <h3 className="font-display text-lg font-extrabold tracking-tight">
              Learn. Visualize. Master Code.
            </h3>
            <p className="mt-1 text-xs text-purple-100/90">
              Your personal interactive coding classroom.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
