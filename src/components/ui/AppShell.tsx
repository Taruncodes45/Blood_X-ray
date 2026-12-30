import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Box,
  Code2,
  Home,
  Menu,
  Search,
  SunMedium,
  Users,
  X,
} from 'lucide-react';
import type { PageId, QualityPreset } from '../../engine/types';
import { useSimulation } from '../../engine/useSimulation';
import { SearchModal } from './SearchModal';

interface TopNavItem {
  id: PageId;
  label: string;
  matchPages: PageId[];
  icon: React.ComponentType<{ className?: string }>;
}

const TOP_NAV: TopNavItem[] = [
  { id: 'home', label: 'Home', matchPages: ['home'], icon: Home },
  { id: 'studio', label: 'Studio', matchPages: ['studio'], icon: Code2 },
  {
    id: 'explorer',
    label: 'Explorer',
    matchPages: ['explorer', 'memory', 'simulator', 'callgraph'],
    icon: Box,
  },
  { id: 'profiler', label: 'Analytics', matchPages: ['profiler'], icon: Activity },
  { id: 'docs', label: 'Docs', matchPages: ['docs'], icon: BookOpen },
  { id: 'demolab', label: 'Community', matchPages: ['demolab'], icon: Users },
];

export const BloodDropLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="bloodDropGrad" cx="38%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FF6B81" />
        <stop offset="55%" stopColor="#FF1744" />
        <stop offset="100%" stopColor="#8F0021" />
      </radialGradient>
    </defs>
    <path
      d="M16 3C16 3 6.5 14.2 6.5 20.5C6.5 25.7 10.75 29.5 16 29.5C21.25 29.5 25.5 25.7 25.5 20.5C25.5 14.2 16 3 16 3Z"
      fill="url(#bloodDropGrad)"
      stroke="rgba(255,255,255,0.35)"
      strokeWidth="1"
    />
    <path
      d="M12.5 19.5C12.5 17.4 14.2 14.4 15.8 12.2"
      stroke="rgba(255,255,255,0.55)"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    setActivePage,
    themeVariant,
    toggleThemeVariant,
    setIsSearchOpen,
    quality,
    setQuality,
    reducedMotion,
    setReducedMotion,
    activeDemo,
    pushToast,
  } = useSimulation();

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col text-slate-100 relative overflow-x-hidden">
      {/* Atmospheric subtle deep-space lighting */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -top-48 left-1/2 -translate-x-1/2 h-[520px] w-[820px] rounded-full blur-[150px] transition-colors duration-700"
          style={{
            background:
              themeVariant === 'obsidian'
                ? 'radial-gradient(circle, rgba(255,23,68,0.09), rgba(135,60,255,0.05) 55%, transparent 75%)'
                : 'radial-gradient(circle, rgba(66,165,255,0.11), rgba(135,60,255,0.06) 55%, transparent 75%)',
          }}
        />
      </div>

      {/* Floating Minimal Apple x NVIDIA Navigation Bar */}
      <header className="sticky top-0 z-40 px-4 sm:px-8 py-3 bg-gradient-to-b from-[#050609]/90 via-[#050609]/65 to-transparent backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] flex items-center justify-between gap-4">
          {/* Left: Brand Logo */}
          <button
            type="button"
            onClick={() => setActivePage('home')}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
          >
            <BloodDropLogo className="w-7 h-7 drop-shadow-[0_0_14px_rgba(255,23,68,0.75)] group-hover:scale-105 transition-transform" />
            <span className="font-display text-base sm:text-lg font-bold tracking-wider text-white">
              BLOOD <span className="text-[#FF1744]">X-RAY</span>
            </span>
          </button>

          {/* Center: Minimal Floating Links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-2">
            {TOP_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = item.matchPages.includes(activePage);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePage(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FF1744]/12 text-white border border-[#FF1744]/55 shadow-[0_0_20px_rgba(255,23,68,0.28)]'
                      : 'text-slate-300/80 hover:text-white hover:bg-white/[0.05] border border-transparent'
                  }`}
                >
                  {isActive && <Icon className="w-3.5 h-3.5 text-[#FF1744]" />}
                  <span>{item.label}</span>
                  {item.id === 'demolab' && !isActive && (
                    <Users className="w-3 h-3 text-slate-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Search + Theme Control + Launch Studio */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="hidden sm:inline-flex items-center gap-5 rounded-full border border-white/12 bg-[#0b0d14]/85 hover:bg-white/[0.08] px-4 py-1.5 text-xs text-slate-400 hover:text-slate-200 transition cursor-pointer backdrop-blur-xl"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Search anything...</span>
              </span>
              <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                toggleThemeVariant();
                pushToast(
                  `Lighting Mode: ${themeVariant === 'obsidian' ? 'Titanium Graphite' : 'Obsidian Black'}`,
                  'Atmospheric studio palette updated',
                  'info'
                );
              }}
              title="Toggle Obsidian / Graphite lighting"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-[#0b0d14]/85 hover:bg-white/[0.1] text-slate-300 hover:text-white transition cursor-pointer"
              aria-label="Toggle theme lighting"
            >
              <SunMedium className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setActivePage('studio')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full btn-crimson-glow px-4 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
            >
              <span>Launch Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-slate-200 cursor-pointer"
              aria-label="Toggle mobile menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileOpen && (
          <div className="lg:hidden mx-auto max-w-[1440px] mt-2 glass-panel rounded-2xl p-4 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TOP_NAV.map((item) => {
                const Icon = item.icon;
                const isActive = item.matchPages.includes(activePage);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActivePage(item.id);
                      setMobileOpen(false);
                    }}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition cursor-pointer ${
                      isActive
                        ? 'bg-[#FF1744]/20 text-white border border-[#FF1744]/45'
                        : 'bg-white/[0.03] text-slate-300 border border-white/10'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#FF1744]' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setIsSearchOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300"
              >
                <Search className="w-3.5 h-3.5" />
                Search (⌘K)
              </button>

              <div className="flex items-center gap-1.5">
                {(['high', 'balanced', 'lite'] as QualityPreset[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuality(q)}
                    className={`px-2 py-1 rounded text-[10px] font-mono uppercase border ${
                      quality === q
                        ? 'border-[#873CFF] bg-[#873CFF]/20 text-white'
                        : 'border-white/10 text-slate-400'
                    }`}
                  >
                    {q}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setReducedMotion(!reducedMotion)}
                  className={`px-2 py-1 rounded text-[10px] font-mono uppercase border ${
                    reducedMotion
                      ? 'border-[#42A5FF] bg-[#42A5FF]/20 text-white'
                      : 'border-white/10 text-slate-400'
                  }`}
                >
                  {reducedMotion ? 'Low Motion' : 'Motion'}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col">{children}</main>

      {/* Minimal Architectural Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] bg-[#050609]/80 px-4 sm:px-8 py-4 mt-auto">
        <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-slate-500">
          <div className="flex items-center gap-3">
            <span className="text-slate-300 font-semibold tracking-wider">
              CODE • VISUALIZE • VERIFY
            </span>
            <span className="hidden sm:inline">WITH BLOOD X-RAY</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden sm:flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-0.5">
              {(['high', 'balanced', 'lite'] as QualityPreset[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuality(q)}
                  className={`rounded-full px-2 py-0.5 text-[10px] uppercase transition cursor-pointer ${
                    quality === q ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setReducedMotion(!reducedMotion)}
              className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[10px] text-slate-400 hover:text-white cursor-pointer"
            >
              {reducedMotion ? 'Motion: Reduced' : 'Motion: Smooth'}
            </button>

            <span className="text-slate-400">
              Trace: <span className="text-[#42A5FF]">{activeDemo.entryFile}</span> (Simulated)
            </span>
          </div>
        </div>
      </footer>

      <SearchModal />
    </div>
  );
};
