import React from 'react';
import { Play, BookOpen, GitBranch, Sparkles, Cpu, Globe, Code2 } from 'lucide-react';
import { CODE_PRESETS } from '../engine/presets';

const TUTORIAL_CARDS = {
  en: [
    {
      title: 'Variables & Memory Allocation',
      desc: 'Learn how integers like a = 5 and b = 10 are stored in RAM blocks.',
      presetId: 'c-addition',
      level: 'Beginner',
    },
    {
      title: 'Loops & Accumulators',
      desc: 'See how a for-loop updates a running total across iterations.',
      presetId: 'python-loop-sum',
      level: 'Beginner',
    },
    {
      title: 'Expressions & Operators',
      desc: 'Visualize multiplication and subtraction in JavaScript & Java.',
      presetId: 'js-multiply',
      level: 'Intermediate',
    },
  ],
  bn: [
    {
      title: 'ভেরিয়েবল ও মেমোরি অ্যালোকেশন',
      desc: 'a = 5 এবং b = 10 কিভাবে মেমোরি ব্লকে সংরক্ষিত হয় তা দেখুন।',
      presetId: 'c-addition',
      level: 'শুরু',
    },
    {
      title: 'লুপ ও যোগফল নির্ণয়',
      desc: 'প্রতিটি ধাপে লুপ কিভাবে মোট মান পরিবর্তন করে তা বুঝুন।',
      presetId: 'python-loop-sum',
      level: 'শুরু',
    },
    {
      title: 'এক্সপ্রেশন ও অপারেটর',
      desc: 'JavaScript এবং Java-তে গুণ ও বিয়োগের ভিজ্যুয়ালাইজেশন।',
      presetId: 'js-multiply',
      level: 'মাঝারি',
    },
  ],
  hi: [
    {
      title: 'वेरिएबल्स और मेमोरी आवंटन',
      desc: 'जानें कि a = 5 और b = 10 मेमोरी ब्लॉक में कैसे स्टोर होते हैं।',
      presetId: 'c-addition',
      level: 'शुरुआती',
    },
    {
      title: 'लूप और संचायक',
      desc: 'देखें कि फॉर-लूप हर चरण में कुल मान को कैसे अपडेट करता है।',
      presetId: 'python-loop-sum',
      level: 'शुरुआती',
    },
    {
      title: 'एक्सप्रेशन और ऑपरेटर्स',
      desc: 'JavaScript और Java में गुणा और घटाव को विज़ुअलाइज़ करें।',
      presetId: 'js-multiply',
      level: 'मध्यम',
    },
  ],
};

export default function SecondaryPages({ page, expLang, onLoadPreset }) {
  if (page === 'explore' || page === 'algorithms') {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-6">
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EEFF] px-3 py-1 text-xs font-semibold text-[#7C3AED]">
            <GitBranch className="h-3.5 w-3.5" />
            {page === 'explore' ? 'Explore Visualizations' : 'Algorithm Library'}
          </span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#101828] dark:text-white">
            Interactive 3D Code Examples
          </h2>
          <p className="mt-1 text-sm text-[#475467] dark:text-slate-300">
            Select any program below to launch it inside the 3D Visualization Studio.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CODE_PRESETS.map((preset) => (
            <div
              key={preset.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E5E7F5] bg-white p-5 shadow-soft transition-transform hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="rounded-lg bg-[#FFF3E6] px-2.5 py-1 text-xs font-bold uppercase text-[#C85300]">
                    {preset.language}
                  </span>
                  <span className="text-xs font-medium text-[#667085] dark:text-slate-400">
                    {preset.difficulty}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#101828] dark:text-white">
                  {preset.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475467] dark:text-slate-300">
                  {preset.description}
                </p>
                <pre className="mt-3 overflow-x-auto rounded-xl bg-[#F8F9FC] p-3 font-mono text-[11px] text-[#334155] dark:bg-slate-800 dark:text-slate-300">
                  {preset.code}
                </pre>
              </div>
              <button
                type="button"
                onClick={() => onLoadPreset(preset)}
                className="gradient-brand mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white shadow-sm"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Visualize in 3D</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (page === 'tutorials') {
    const cards = TUTORIAL_CARDS[expLang] || TUTORIAL_CARDS.en;
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-6">
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E6] px-3 py-1 text-xs font-semibold text-[#C85300]">
            <BookOpen className="h-3.5 w-3.5" />
            Multilingual Tutorials ({expLang.toUpperCase()})
          </span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#101828] dark:text-white">
            Guided 3D Learning Paths
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {cards.map((card) => {
            const preset = CODE_PRESETS.find((p) => p.id === card.presetId) || CODE_PRESETS[0];
            return (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-3xl border border-[#E5E7F5] bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <span className="rounded-lg bg-[#F3EEFF] px-2.5 py-1 text-xs font-bold text-[#7C3AED]">
                    {card.level}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold text-[#101828] dark:text-white">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#475467] dark:text-slate-300">{card.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onLoadPreset(preset)}
                  className="gradient-brand mt-5 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Open Lesson</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (page === 'tools') {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-6">
        <h2 className="font-display text-2xl font-extrabold text-[#101828] dark:text-white">
          CodeVision Developer Tools
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: 'Auto Language Detector',
              desc: 'Identifies C, C++, Python, Java, and JavaScript syntax patterns automatically.',
            },
            {
              icon: Cpu,
              title: 'Execution Trace Engine',
              desc: 'Builds synchronized memory snapshots, variable deltas, and complexity metrics.',
            },
            {
              icon: Globe,
              title: 'Multilingual Narrator',
              desc: 'Generates step-by-step explanations and voice narration in English, বাংলা, and हिंदी.',
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.title}
                className="rounded-3xl border border-[#E5E7F5] bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EEFF] text-[#7C3AED]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#101828] dark:text-white">
                  {tool.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#475467] dark:text-slate-300">{tool.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // About
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 lg:px-6">
      <div className="rounded-3xl border border-[#E5E7F5] bg-white p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#FFF3E6] px-3 py-1 text-xs font-bold text-[#C85300]">
          <Code2 className="h-4 w-4" />
          About CodeVision
        </div>
        <h2 className="font-display text-3xl font-extrabold text-[#101828] dark:text-white">
          See the Code. <span className="gradient-brand-text">Understand It.</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#475467] dark:text-slate-300">
          CodeVision transforms abstract code execution into an intuitive, video-like 3D visual
          learning experience. Built with React, Monaco Editor, React Three Fiber, and multilingual
          explanations in English, Bengali, and Hindi, it helps students and developers grasp how
          variables, memory, and control flow work under the hood.
        </p>
      </div>
    </div>
  );
}
