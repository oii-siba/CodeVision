import React from 'react';
import { CodeVisionLogo } from './Navbar';

const QUICK_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'tutorials', label: 'Tutorials' },
  { id: 'algorithms', label: 'Algorithms' },
  { id: 'tools', label: 'Tools' },
  { id: 'about', label: 'About' },
];

const LEGAL_LINKS = [
  { id: 'privacy-policy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms & Conditions' },
];

export default function Footer({ onNavigate }) {
  return (
    <footer className="mt-16 border-t border-[#E5E7F5] bg-white/95 backdrop-blur-sm dark:border-[#303B50] dark:bg-[#0F172A]/95">
      {/* Subtle top gradient hairline */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#FF7A00]/40 via-[#EC4899]/35 to-[#7C3AED]/40" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-left cursor-pointer focus:outline-none group"
            >
              <CodeVisionLogo />
            </button>
            <p className="text-sm text-[#475467] leading-relaxed max-w-sm dark:text-[#A1AEC2]">
              Interactive programming visualization studio. Trace code execution step by step, explore live memory states, and learn with synchronized multilingual narration.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#101828] dark:text-[#F1F5F9]">
              Quick Links
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
              {QUICK_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-sm font-medium text-[#475467] hover:text-[#7C3AED] transition-colors cursor-pointer dark:text-[#A1AEC2] dark:hover:text-[#F1F5F9]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#101828] dark:text-[#F1F5F9]">
              Legal
            </h3>
            <ul className="space-y-2">
              {LEGAL_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-sm font-medium text-[#475467] hover:text-[#FF7A00] transition-colors cursor-pointer dark:text-[#A1AEC2] dark:hover:text-[#FF7A00]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-[#ECEEF7] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-[13px] text-[#667085] dark:border-[#303B50] dark:text-[#A1AEC2]">
          <p>© 2026 CodeVision. All rights reserved.</p>
          <p className="font-medium text-[#475467] dark:text-[#A1AEC2]">
            Made with <span aria-label="love">❤️</span> by{' '}
            <a
              href="https://github.com/oii-siba"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold bg-gradient-to-r from-[#FF7A00] via-[#EC4899] to-[#7C3AED] bg-clip-text text-transparent hover:opacity-80 underline decoration-[#7C3AED]/40 underline-offset-4 transition-opacity"
            >
              Siba
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
