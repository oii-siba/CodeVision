import React, { useState, useRef, useEffect } from 'react';
import {
  Home,
  Compass,
  BookOpen,
  GitBranch,
  Wrench,
  Info,
  Search,
  Sun,
  Moon,
  User,
  Menu,
  X,
} from 'lucide-react';
import { CODE_PRESETS } from '../engine/presets';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'tutorials', label: 'Tutorials', icon: BookOpen },
  { id: 'algorithms', label: 'Algorithms', icon: GitBranch },
  { id: 'tools', label: 'Tools', icon: Wrench },
  { id: 'about', label: 'About', icon: Info },
];

export function CodeVisionLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 34 : 38}
        height={compact ? 34 : 38}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient id="cvLogoGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF7A00" />
            <stop offset="55%" stopColor="#E14B6A" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <path
          d="M9 7.5C9 5.5 11.2 4.3 12.9 5.3L33.4 17.8C35.1 18.8 35.1 21.2 33.4 22.2L12.9 34.7C11.2 35.7 9 34.5 9 32.5V7.5Z"
          fill="url(#cvLogoGrad)"
        />
        <path
          d="M17.5 15.2L14 20L17.5 24.8M22.5 15.2L26 20L22.5 24.8"
          stroke="white"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="leading-tight">
        <div className="font-display text-lg font-extrabold tracking-tight text-[#101828] dark:text-[#F1F5F9]">
          Code<span className="text-[#FF7A00]">Vision</span>
        </div>
        {!compact && (
          <div className="text-[10.5px] font-medium text-[#475467] dark:text-[#A1AEC2]">
            See the Code. Understand It.
          </div>
        )}
      </div>
    </div>
  );
}

export default function Navbar({
  activePage,
  onNavigate,
  darkMode,
  onToggleDark,
  onOpenSignIn,
  onSelectPreset,
  user,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredPresets = searchQuery.trim()
    ? CODE_PRESETS.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.language.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : CODE_PRESETS.slice(0, 4);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E6E8F6] bg-white/90 backdrop-blur-xl dark:border-[#303B50] dark:bg-[#0F172A]/95">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 lg:px-6">
        {/* Left: Logo */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-left transition-opacity hover:opacity-90 focus:outline-none"
          aria-label="CodeVision Home"
        >
          <CodeVisionLogo />
        </button>

        {/* Center: Navigation Links */}
        <nav className="hidden xl:flex items-center gap-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold transition-all duration-150 ${
                  isActive
                    ? 'btn-primary-gradient text-white'
                    : 'text-[#344054] hover:bg-white hover:text-[#101828] hover:shadow-sm dark:text-[#A1AEC2] dark:hover:bg-[#172033] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-white' : 'text-[#667085] dark:text-[#A1AEC2]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Search, Theme Toggle, Sign In */}
        <div className="flex items-center gap-2.5">
          {/* Search Bar */}
          <div ref={searchRef} className="relative hidden md:block">
            <div className="flex items-center gap-2 rounded-full border border-[#E5E7F5] bg-[#F8F9FC] px-3.5 py-1.5 text-sm transition-colors focus-within:border-[#7C3AED]/50 focus-within:bg-white dark:border-[#303B50] dark:bg-[#172033] dark:focus-within:border-[#7C3AED]/60 dark:focus-within:bg-[#202A3D]">
              <Search className="h-4 w-4 text-[#667085] dark:text-[#A1AEC2]" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search anything..."
                className="w-36 bg-transparent text-sm text-[#101828] placeholder-[#667085] focus:outline-none lg:w-44 dark:text-[#F1F5F9] dark:placeholder-[#A1AEC2]"
              />
            </div>

            {searchOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#E5E7F5] bg-white p-2 shadow-card dark:border-[#303B50] dark:bg-[#172033]">
                <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#667085] dark:text-[#A1AEC2]">
                  Quick Load Examples
                </div>
                {filteredPresets.length === 0 ? (
                  <div className="px-3 py-4 text-center text-xs text-[#667085] dark:text-[#A1AEC2]">
                    No matching examples found.
                  </div>
                ) : (
                  filteredPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onSelectPreset(preset);
                        onNavigate('home');
                        setSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="flex w-full items-start justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#F8F9FC] dark:hover:bg-[#202A3D]"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#101828] dark:text-[#F1F5F9]">
                          {preset.title}
                        </div>
                        <div className="text-[11px] text-[#667085] dark:text-[#A1AEC2]">
                          {preset.category} · {preset.difficulty}
                        </div>
                      </div>
                      <span className="rounded-md bg-[#7C3AED]/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#7C3AED]">
                        {preset.language}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleDark}
            aria-label="Toggle Light/Dark Theme"
            className="flex items-center gap-1.5 rounded-full border border-[#E5E7F5] bg-[#F8F9FC] p-1 transition-colors hover:border-[#7C3AED]/40 dark:border-[#303B50] dark:bg-[#172033]"
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full transition-all ${
                !darkMode ? 'bg-white text-[#FF7A00] shadow-sm' : 'text-slate-400'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
            </span>
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full transition-all ${
                darkMode ? 'bg-[#7C3AED] text-white shadow-sm' : 'text-slate-400'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
            </span>
          </button>

          {/* Sign In */}
          <button
            type="button"
            onClick={onOpenSignIn}
            className="btn-primary-gradient flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            <User className="h-3.5 w-3.5" />
            <span>{user ? user.name : 'Sign In'}</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7F5] bg-white text-[#344054] xl:hidden dark:border-[#303B50] dark:bg-[#172033] dark:text-[#F1F5F9]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5E7F5] bg-white px-4 py-3 xl:hidden dark:border-[#303B50] dark:bg-[#0F172A]">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-[#FFF3E6] text-[#C85300] dark:bg-[#202A3D] dark:text-[#FF9F43]'
                      : 'text-[#344054] hover:bg-[#F8F9FC] dark:text-[#A1AEC2] dark:hover:bg-[#172033] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
