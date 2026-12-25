import React, { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

const FLOATING_SYMBOLS = [
  { label: '</>', x: '-34%', y: '-26%', delay: 0.1, color: 'text-white bg-[#FF7A00] border-[#FDBA74]' },
  { label: '{ }', x: '34%', y: '-24%', delay: 0.18, color: 'text-white bg-[#7C3AED] border-[#C4B5FD]' },
  { label: 'C', x: '-38%', y: '18%', delay: 0.24, color: 'text-white bg-[#2563EB] border-[#93C5FD]' },
  { label: 'Py', x: '38%', y: '16%', delay: 0.3, color: 'text-[#3776AB] bg-white border-[#E6E8F6]' },
  { label: 'JS', x: '-22%', y: '34%', delay: 0.35, color: 'text-[#101828] bg-[#F7DF1E] border-amber-300' },
  { label: 'Java', x: '24%', y: '33%', delay: 0.4, color: 'text-[#EA2D2E] bg-white border-[#E6E8F6]' },
];

export default function WelcomeOverlay({ visible, userName, isNewUser, onComplete }) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!visible) return;
    const duration = shouldReduceMotion ? 600 : 1900;
    const timer = setTimeout(() => {
      onComplete && onComplete();
    }, duration);
    return () => clearTimeout(timer);
  }, [visible, shouldReduceMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -18 }}
          transition={{ duration: shouldReduceMotion ? 0.2 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          onClick={onComplete}
          className="fixed inset-0 z-[60] flex cursor-pointer items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#F6F3FF] to-[#FFF3E6] p-6 dark:from-[#0B0F19] dark:via-[#15132B] dark:to-[#1E1426]"
        >
          {/* Subtle Ambient Circular Glow */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={
              shouldReduceMotion
                ? { scale: 1, opacity: 0.6 }
                : { scale: [0.85, 1.08, 1], opacity: [0.35, 0.7, 0.55] }
            }
            transition={{ duration: 1.4, ease: 'easeOut' }}
            className="pointer-events-none absolute h-80 w-80 rounded-full bg-gradient-to-tr from-[#FF7A00]/25 via-[#F43F5E]/20 to-[#7C3AED]/30 blur-3xl sm:h-[420px] sm:w-[420px]"
          />

          {/* Center Content */}
          <div className="relative z-10 flex max-w-lg flex-col items-center text-center">
            {/* Floating Code Symbols */}
            {!shouldReduceMotion &&
              FLOATING_SYMBOLS.map((sym) => (
                <motion.span
                  key={sym.label}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: [0, -7, 0],
                  }}
                  transition={{
                    opacity: { duration: 0.4, delay: sym.delay },
                    scale: { duration: 0.4, delay: sym.delay },
                    y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: sym.delay },
                  }}
                  style={{ left: `calc(50% + ${sym.x})`, top: `calc(50% + ${sym.y})` }}
                  className={`pointer-events-none absolute hidden -translate-x-1/2 -translate-y-1/2 rounded-xl border px-2.5 py-1 font-mono text-xs font-extrabold shadow-sm sm:block ${sym.color}`}
                >
                  {sym.label}
                </motion.span>
              ))}

            {/* Animated CodeVision Logo */}
            <motion.div
              initial={{ scale: 0.65, opacity: 0, rotate: shouldReduceMotion ? 0 : -8 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-[#E6E8F6] bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
            >
              <svg width="48" height="48" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="welcomeLogoGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FF7A00" />
                    <stop offset="55%" stopColor="#E14B6A" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                </defs>
                <path
                  d="M9 7.5C9 5.5 11.2 4.3 12.9 5.3L33.4 17.8C35.1 18.8 35.1 21.2 33.4 22.2L12.9 34.7C11.2 35.7 9 34.5 9 32.5V7.5Z"
                  fill="url(#welcomeLogoGrad)"
                />
                <path
                  d="M17.5 15.2L14 20L17.5 24.8M22.5 15.2L26 20L22.5 24.8"
                  stroke="white"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>

            {/* Welcome Text Sequence */}
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="font-display text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl dark:text-white"
            >
              Welcome to <span className="gradient-brand-text">CodeVision</span>!
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.38 }}
              className="mt-2 text-base font-bold text-[#7C3AED] sm:text-lg dark:text-purple-300"
            >
              {isNewUser ? `Welcome, ${userName}!` : `Welcome back, ${userName}!`}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.56 }}
              className="mt-2 text-xs font-medium text-[#475467] sm:text-sm dark:text-slate-300"
            >
              Ready to visualize code and master programming?
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
