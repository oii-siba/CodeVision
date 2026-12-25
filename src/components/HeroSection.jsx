import React from 'react';
import { Zap, Box, Globe, ChevronRight, Play } from 'lucide-react';
import { motion } from 'framer-motion';

const FEATURE_BADGES = [
  {
    icon: Zap,
    title: 'Auto Language',
    subtitle: 'Detection',
    iconBg: 'bg-gradient-to-br from-[#FF7A00] to-[#F59E0B] text-white',
  },
  {
    icon: Box,
    title: '3D Visual Learning',
    subtitle: null,
    iconBg: 'bg-gradient-to-br from-[#7C3AED] to-[#6366F1] text-white',
  },
  {
    icon: Globe,
    title: 'Multi-Language',
    subtitle: '(EN / বাংলা / हिंदी)',
    iconBg: 'bg-gradient-to-br from-[#10B981] to-[#059669] text-white',
  },
];

export default function HeroSection() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-5 pb-4 lg:px-6">
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Left Headline */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="lg:col-span-5"
        >
          <h1 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-[#0F172A] sm:text-4xl xl:text-[42px] dark:text-[#F1F5F9]">
            Visualize Code
            <span className="block">
              with{' '}
              <span className="gradient-brand-text">3D Animation</span>
            </span>
          </h1>
          <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#475467] sm:text-[15px] dark:text-[#A1AEC2]">
            Paste your code, <strong className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">watch it work</strong>, and understand it with beautiful 3D visualization!
          </p>
          <svg
            width="138"
            height="10"
            viewBox="0 0 138 10"
            fill="none"
            className="mt-1.5"
            aria-hidden="true"
          >
            <path
              d="M2 7.5C38 2 90 2 136 5.5"
              stroke="url(#heroUnderline)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="heroUnderline" x1="2" y1="5" x2="136" y2="5" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FF7A00" />
                <stop offset="1" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>

        {/* Center Feature Badges */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1"
        >
          {FEATURE_BADGES.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.title}
                className="card-premium flex items-center justify-between gap-3 rounded-2xl bg-white/95 px-4 py-2.5 hover:-translate-y-0.5 dark:border-[#303B50] dark:bg-[#172033] dark:hover:border-[#475569]"
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm ${badge.iconBg}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="leading-snug">
                    <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      {badge.title}
                    </div>
                    {badge.subtitle && (
                      <div className="text-[11px] font-medium text-[#475467] dark:text-[#A1AEC2]">
                        {badge.subtitle}
                      </div>
                    )}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#98A2B3] dark:text-[#A1AEC2]" />
              </div>
            );
          })}
        </motion.div>

        {/* Right 3D Laptop Illustration with Floating Code & Language Badges */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="hidden items-center justify-end lg:col-span-3 lg:flex"
        >
          <div className="relative flex items-center justify-center pr-2">
            {/* Soft orange-purple ambient glow */}
            <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-[#FF7A00]/20 via-[#F43F5E]/15 to-[#7C3AED]/25 blur-2xl" />

            {/* Floating mini code window on the left */}
            <div className="absolute -left-10 top-4 z-20 hidden w-24 rounded-xl border border-white/25 bg-slate-900/90 p-2 font-mono text-[7px] leading-relaxed text-sky-200 shadow-xl backdrop-blur-md xl:block">
              <div className="mb-1 flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </div>
              <div className="text-orange-300">int main() &#123;</div>
              <div className="pl-1.5">arr[i] = 7;</div>
              <div className="pl-1.5 text-purple-300">return 0;</div>
              <div>&#125;</div>
            </div>

            {/* Premium 3D Laptop SVG */}
            <svg
              width="255"
              height="162"
              viewBox="0 0 260 165"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="relative z-10 drop-shadow-xl"
              aria-label="CodeVision 3D laptop preview"
            >
              <defs>
                <linearGradient id="laptopScreenGrad" x1="45" y1="20" x2="215" y2="118" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#1E1B4B" />
                  <stop offset="60%" stopColor="#0F172A" />
                  <stop offset="100%" stopColor="#1E293B" />
                </linearGradient>
                <linearGradient id="codeGlyphGrad" x1="95" y1="45" x2="165" y2="95" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FF7A00" />
                  <stop offset="50%" stopColor="#F43F5E" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
                <linearGradient id="ringGlow" x1="20" y1="140" x2="240" y2="140" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FF7A00" stopOpacity="0.65" />
                  <stop offset="50%" stopColor="#F43F5E" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.65" />
                </linearGradient>
              </defs>

              {/* Glowing desk ring */}
              <ellipse cx="130" cy="144" rx="112" ry="12" stroke="url(#ringGlow)" strokeWidth="2.5" />

              {/* Laptop Lid */}
              <rect x="44" y="14" width="172" height="108" rx="12" fill="#334155" />
              <rect x="50" y="20" width="160" height="96" rx="8" fill="url(#laptopScreenGrad)" />

              {/* Glowing < / > glyph */}
              <path d="M108 54L88 68L108 82" stroke="url(#codeGlyphGrad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M137 48L123 88" stroke="url(#codeGlyphGrad)" strokeWidth="5.5" strokeLinecap="round" />
              <path d="M152 54L172 68L152 82" stroke="url(#codeGlyphGrad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />

              {/* Laptop Base */}
              <path d="M18 124H242L228 140H32L18 124Z" fill="#E2E8F0" />
              <rect x="106" y="124" width="48" height="4" rx="2" fill="#94A3B8" />
            </svg>

            {/* Play Badge */}
            <div className="btn-primary-gradient absolute bottom-7 right-12 z-20 flex h-8 w-8 items-center justify-center rounded-full shadow-lg">
              <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
            </div>

            {/* Floating Language Badges */}
            <div className="absolute right-0 top-1 z-20 rounded-xl border border-white/60 bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#3776AB] shadow-md dark:border-slate-700 dark:bg-slate-800">
              Py
            </div>
            <div className="absolute -right-2 top-14 z-20 rounded-xl bg-[#F7DF1E] px-2.5 py-1 text-[11px] font-extrabold text-[#101828] shadow-md">
              JS
            </div>
            <div className="absolute -right-1 bottom-2 z-20 rounded-xl border border-[#E6E8F6] bg-white px-2.5 py-1 text-[10px] font-extrabold text-[#EA2D2E] shadow-md dark:border-slate-700 dark:bg-slate-800">
              Java
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
