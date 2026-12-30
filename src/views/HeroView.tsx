import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Box,
  Cpu,
  LayoutGrid,
  Play,
  Rocket,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { SafeCanvas } from '../components/three/SafeCanvas';
import { BloodDropCore3D } from '../components/three/BloodDropCore3D';
import { BloodDropLogo } from '../components/ui/AppShell';
import { useSimulation } from '../engine/useSimulation';
import type { PageId } from '../engine/types';

/* Isometric 3D-styled feature visuals positioned on right half of each feature card */
const ExplorerFeatureVisual: React.FC = () => (
  <svg viewBox="0 0 130 92" className="w-28 h-20 shrink-0" aria-hidden="true">
    <defs>
      <radialGradient id="expGlow" cx="50%" cy="65%" r="55%">
        <stop offset="0%" stopColor="#42A5FF" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#42A5FF" stopOpacity="0" />
      </radialGradient>
    </defs>
    <ellipse cx="66" cy="74" rx="46" ry="12" fill="url(#expGlow)" />
    {/* Bottom left cube */}
    <g stroke="#42A5FF" strokeWidth="1.2" fill="#42A5FF" fillOpacity="0.22">
      <polygon points="44,44 60,52 44,60 28,52" />
      <polygon points="28,52 44,60 44,76 28,68" />
      <polygon points="60,52 44,60 44,76 60,68" />
    </g>
    {/* Bottom right cube */}
    <g stroke="#873CFF" strokeWidth="1.2" fill="#873CFF" fillOpacity="0.24">
      <polygon points="88,46 104,54 88,62 72,54" />
      <polygon points="72,54 88,62 88,78 72,70" />
      <polygon points="104,54 88,62 88,78 104,70" />
    </g>
    {/* Top floating cube */}
    <g stroke="#93c5fd" strokeWidth="1.3" fill="#42A5FF" fillOpacity="0.34">
      <polygon points="66,14 84,23 66,32 48,23" />
      <polygon points="48,23 66,32 66,50 48,41" />
      <polygon points="84,23 66,32 66,50 84,41" />
    </g>
    <circle cx="66" cy="32" r="2.5" fill="#fff" />
  </svg>
);

const MemoryFeatureVisual: React.FC = () => (
  <svg viewBox="0 0 130 92" className="w-28 h-20 shrink-0" aria-hidden="true">
    <defs>
      <radialGradient id="memGlow" cx="50%" cy="55%" r="55%">
        <stop offset="0%" stopColor="#873CFF" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#873CFF" stopOpacity="0" />
      </radialGradient>
    </defs>
    <ellipse cx="66" cy="60" rx="50" ry="22" fill="url(#memGlow)" />
    <polygon points="66,50 108,66 66,82 24,66" fill="#42A5FF" fillOpacity="0.24" stroke="#42A5FF" strokeWidth="1.2" />
    <polygon points="66,38 108,54 66,70 24,54" fill="#873CFF" fillOpacity="0.34" stroke="#a78bfa" strokeWidth="1.2" />
    <polygon points="66,25 108,41 66,57 24,41" fill="#FF1744" fillOpacity="0.45" stroke="#ff6b8b" strokeWidth="1.4" />
    <polygon points="66,12 108,28 66,44 24,28" fill="#873CFF" fillOpacity="0.32" stroke="#c084fc" strokeWidth="1.2" />
  </svg>
);

const ExecutionFeatureVisual: React.FC = () => (
  <svg viewBox="0 0 130 92" className="w-28 h-20 shrink-0" aria-hidden="true">
    <defs>
      <radialGradient id="execGlow" cx="50%" cy="52%" r="50%">
        <stop offset="0%" stopColor="#FF1744" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#FF1744" stopOpacity="0" />
      </radialGradient>
    </defs>
    <ellipse cx="66" cy="50" rx="52" ry="28" fill="url(#execGlow)" />
    <ellipse cx="66" cy="52" rx="46" ry="18" fill="none" stroke="#873CFF" strokeOpacity="0.55" strokeWidth="1.2" />
    <ellipse cx="66" cy="52" rx="32" ry="12" fill="none" stroke="#FF1744" strokeOpacity="0.85" strokeWidth="1.5" />
    <polygon points="58,34 84,48 58,62" fill="#FF1744" fillOpacity="0.92" stroke="#ffd1dc" strokeWidth="1.2" />
  </svg>
);

const PerformanceFeatureVisual: React.FC = () => (
  <svg viewBox="0 0 130 92" className="w-28 h-20 shrink-0" aria-hidden="true">
    <defs>
      <linearGradient id="perfBar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FF1744" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#873CFF" stopOpacity="0.25" />
      </linearGradient>
    </defs>
    {[
      { x: 16, h: 18, c: '#42A5FF' },
      { x: 32, h: 28, c: '#42A5FF' },
      { x: 48, h: 38, c: '#873CFF' },
      { x: 64, h: 32, c: '#873CFF' },
      { x: 80, h: 52, c: '#FF1744' },
      { x: 96, h: 66, c: '#FF1744' },
    ].map((bar) => (
      <rect
        key={bar.x}
        x={bar.x}
        y={80 - bar.h}
        width="11"
        height={bar.h}
        rx="2"
        fill={bar.c === '#FF1744' ? 'url(#perfBar)' : bar.c}
        fillOpacity={bar.c === '#FF1744' ? 0.9 : 0.35}
        stroke={bar.c}
        strokeWidth="1.1"
      />
    ))}
    <polyline
      points="21,62 37,50 53,40 69,46 85,26 101,12"
      fill="none"
      stroke="#ffffff"
      strokeOpacity="0.7"
      strokeWidth="1.3"
    />
  </svg>
);

export const HeroView: React.FC = () => {
  const {
    activeDemo,
    currentStepIndex,
    isPlaying,
    isPaused,
    setActivePage,
    runStudioCode,
    studioFiles,
    activeFilePath,
    memoryBlocks,
  } = useSimulation();

  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setScrollProgress(Math.min(1, window.scrollY / 650));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const activeStep = activeDemo.steps[currentStepIndex];
  const cpuPct = activeStep?.cpuPct ?? 28;
  const memPct = useMemo(() => {
    const liveBytes = memoryBlocks
      .filter((b) => b.state !== 'released')
      .reduce((acc, b) => acc + b.sizeBytes, 0);
    return Math.min(96, Math.max(42, Math.round((liveBytes / 4096) * 100) || 42));
  }, [memoryBlocks]);

  const execStatusText = isPlaying ? (isPaused ? 'Paused' : 'Running') : 'Running';

  const studioPreviewLines = useMemo(() => {
    const file = studioFiles.find((f) => f.path === activeFilePath) ?? studioFiles[0];
    return (file?.content ?? '').split(/\r?\n/).slice(0, 6);
  }, [studioFiles, activeFilePath]);

  const scrollToFeatures = () => {
    const el = document.getElementById('feature-grid-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const featureCards: {
    id: PageId;
    title: string;
    desc: string;
    visual: React.ReactNode;
  }[] = [
    {
      id: 'explorer',
      title: '3D Program Explorer',
      desc: 'Visualize your code in stunning 3D.',
      visual: <ExplorerFeatureVisual />,
    },
    {
      id: 'memory',
      title: 'Memory X-Ray',
      desc: 'Inspect stack, heap and memory leaks.',
      visual: <MemoryFeatureVisual />,
    },
    {
      id: 'simulator',
      title: 'Execution Engine',
      desc: 'Watch your program come to life.',
      visual: <ExecutionFeatureVisual />,
    },
    {
      id: 'profiler',
      title: 'Performance Lab',
      desc: 'Analyze. Optimize. Benchmark.',
      visual: <PerformanceFeatureVisual />,
    },
  ];

  return (
    <div className="flex flex-col pb-10">
      {/* HERO SECTION */}
      <section className="relative min-h-[500px] lg:min-h-[545px] flex items-center overflow-hidden">
        {/* Interactive 3D Canvas Backdrop */}
        <div className="absolute inset-0 z-0">
          <SafeCanvas
            cameraPosition={[0.1, 1.15, 7.2]}
            cameraTarget={[0.05, 0.05, 0]}
            fov={42}
            enablePan={false}
            enableZoom={false}
            autoRotate
            className="rounded-none"
          >
            <BloodDropCore3D scrollProgress={scrollProgress} />
          </SafeCanvas>
          {/* Controlled studio contrast gradient */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050609]/92 via-[#050609]/25 to-[#050609]/65" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050609] to-transparent" />
        </div>

        {/* Hero Foreground Grid */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 space-y-4"
          >
            <div className="inline-flex items-center gap-2 rounded-full glass-pill px-3.5 py-1 text-[11px] font-medium text-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF1744] shadow-[0_0_8px_#FF1744]" />
              The Next-Gen Software Intelligence Platform
            </div>

            <div className="space-y-1">
              <h1 className="font-display italic text-4xl sm:text-5xl xl:text-[54px] font-bold tracking-tight leading-none">
                <span className="bg-gradient-to-b from-white to-slate-300 bg-clip-text text-transparent">
                  BLOOD{' '}
                </span>
                <span className="text-[#FF1744] drop-shadow-[0_0_24px_rgba(255,23,68,0.45)]">
                  X-RAY
                </span>
              </h1>
              <p className="font-display text-3xl sm:text-4xl xl:text-[42px] font-medium tracking-tight text-white leading-[1.08]">
                See the{' '}
                <span className="italic bg-gradient-to-r from-[#a855f7] via-[#c084fc] to-[#42A5FF] bg-clip-text text-transparent">
                  Invisible.
                </span>
              </p>
            </div>

            <p className="max-w-md text-xs sm:text-sm text-slate-300/90 leading-relaxed">
              Explore the hidden architecture of software.
              <br />
              Turn code into a living 3D experience.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActivePage('studio')}
                className="inline-flex items-center gap-2 rounded-full btn-crimson-glow px-5 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/20">
                  <Play className="w-2.5 h-2.5 fill-current" />
                </span>
                Enter X-Ray Studio
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={scrollToFeatures}
                className="inline-flex items-center gap-2 rounded-full glass-pill hover:bg-white/[0.08] px-5 py-2.5 text-xs font-medium text-slate-200 transition cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-slate-400" />
                Explore Features
              </button>
            </div>

            {/* 4 Clean Capability Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 max-w-lg border-t border-white/[0.06]">
              {[
                { icon: Zap, top: '10x', sub: 'Faster', tint: 'text-[#FF1744]' },
                { icon: ShieldCheck, top: '100%', sub: 'Memory Safe', tint: 'text-[#FF1744]' },
                { icon: Box, top: 'Zero', sub: 'Undefined Behavior', tint: 'text-[#873CFF]' },
                { icon: Rocket, top: 'Built for', sub: 'Tomorrow', tint: 'text-[#FF1744]' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.sub} className="flex items-start gap-2 pt-1">
                    <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${item.tint}`} />
                    <div>
                      <p className="text-[11px] font-semibold text-white leading-tight">{item.top}</p>
                      <p className="text-[10px] text-slate-400 leading-tight">{item.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Center spacer over 3D Blood Core */}
          <div className="lg:col-span-4 hidden lg:block" />

          {/* Right: Live System Overview + Isometric Program Flow Cards */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-3 flex flex-col gap-3"
          >
            {/* Live System Overview */}
            <div className="glass-panel rounded-2xl p-4 space-y-3 border border-white/15">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#42A5FF] shadow-[0_0_8px_#42A5FF]" />
                  Live System Overview
                </span>
                <span className="font-mono text-[9px] text-slate-500">SIM</span>
              </div>

              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <Cpu className="w-3 h-3 text-[#42A5FF]" /> Memory Usage
                    </span>
                    <span className="font-mono font-semibold text-white">{memPct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      style={{ width: `${memPct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#42A5FF] to-[#873CFF] transition-all duration-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <Activity className="w-3 h-3 text-[#FF1744]" /> CPU Usage
                    </span>
                    <span className="font-mono font-semibold text-white">{cpuPct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      style={{ width: `${cpuPct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#FF1744] to-[#ff6b81] transition-all duration-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.07] text-[11px]">
                  <span className="text-slate-400">Execution Status</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {execStatusText}
                  </span>
                </div>
              </div>
            </div>

            {/* Isometric Program Flow Card */}
            <button
              type="button"
              onClick={() => setActivePage('explorer')}
              className="glass-panel rounded-2xl p-3.5 text-left border border-white/15 hover:border-[#873CFF]/50 transition cursor-pointer group"
            >
              <svg viewBox="0 0 220 112" className="w-full h-24" aria-hidden="true">
                <defs>
                  <radialGradient id="pfGlow" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#873CFF" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#050609" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect x="0" y="0" width="220" height="112" fill="url(#pfGlow)" rx="10" />
                {/* Isometric stacked cube cluster */}
                {[
                  { x: 110, y: 18, c: '#873CFF' },
                  { x: 84, y: 31, c: '#873CFF' },
                  { x: 136, y: 31, c: '#42A5FF' },
                  { x: 60, y: 44, c: '#873CFF' },
                  { x: 160, y: 44, c: '#873CFF' },
                  { x: 84, y: 56, c: '#873CFF' },
                  { x: 136, y: 56, c: '#873CFF' },
                  { x: 110, y: 42, c: '#FF1744' },
                ].map((c, idx) => (
                  <g key={idx} stroke={c.c} strokeWidth="1" fill={c.c} fillOpacity={c.c === '#FF1744' ? 0.55 : 0.25}>
                    <polygon points={`${c.x},${c.y - 10} ${c.x + 14},${c.y - 3} ${c.x},${c.y + 4} ${c.x - 14},${c.y - 3}`} />
                    <polygon points={`${c.x - 14},${c.y - 3} ${c.x},${c.y + 4} ${c.x},${c.y + 18} ${c.x - 14},${c.y + 11}`} />
                    <polygon points={`${c.x + 14},${c.y - 3} ${c.x},${c.y + 4} ${c.x},${c.y + 18} ${c.x + 14},${c.y + 11}`} />
                  </g>
                ))}
                {/* Sparkline */}
                <polyline
                  points="134,100 156,92 174,95 194,76 210,70"
                  fill="none"
                  stroke="#42A5FF"
                  strokeOpacity="0.8"
                  strokeWidth="1.4"
                />
              </svg>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-medium text-slate-300 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#873CFF]" />
                  Program Flow
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition" />
              </div>
            </button>
          </motion.div>
        </div>
      </section>

      {/* FEATURE SECTIONS (4 Horizontal Cards with 3D Visuals on Right) */}
      <section
        id="feature-grid-section"
        className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 pt-2 pb-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {featureCards.map((card, i) => (
            <motion.button
              key={card.id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.32, delay: i * 0.04 }}
              onClick={() => setActivePage(card.id)}
              className="glass-panel group rounded-2xl p-4 text-left hover:border-white/25 hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-2 min-h-[118px]"
            >
              <div className="space-y-1.5 min-w-0">
                <h2 className="font-display text-sm sm:text-[15px] font-semibold text-white flex items-center gap-1.5">
                  <span className="truncate">{card.title}</span>
                  <span className="flex h-4 w-4 items-center justify-center rounded-full border border-white/20 text-[10px] text-slate-300 group-hover:border-[#FF1744] group-hover:text-[#FF1744] shrink-0 transition">
                    →
                  </span>
                </h2>
                <p className="text-[11px] text-slate-400 leading-snug">{card.desc}</p>
              </div>
              {card.visual}
            </motion.button>
          ))}
        </div>
      </section>

      {/* STUDIO PREVIEW + VERIFICATION CORE + BRAND MOTTO */}
      <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 pt-1 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left: BLOOD X-RAY Studio Interactive Preview */}
        <div className="lg:col-span-7 glass-panel rounded-2xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5 bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <BloodDropLogo className="w-4 h-4" />
              <span className="font-display text-xs font-semibold text-white">
                BLOOD X-RAY Studio
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  runStudioCode();
                  setActivePage('studio');
                }}
                className="inline-flex items-center gap-1.5 rounded-full btn-crimson-glow px-3.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
              >
                Run
                <Play className="w-2.5 h-2.5 fill-current" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 flex-1 min-h-[168px]">
            {/* Mini File Tree */}
            <div className="md:col-span-3 border-b md:border-b-0 md:border-r border-white/[0.06] p-3 font-mono text-[11px] space-y-1 text-slate-400">
              <div className="text-slate-300">project/</div>
              <div className="pl-2 text-slate-400">src/</div>
              {studioFiles.map((f) => (
                <div
                  key={f.path}
                  className={`pl-4 py-1 px-2 rounded-md truncate ${
                    f.path === activeFilePath
                      ? 'bg-[#FF1744]/15 text-white border border-[#FF1744]/35'
                      : 'text-slate-500'
                  }`}
                >
                  {f.path.split('/').pop()}
                </div>
              ))}
            </div>

            {/* Code Snippet */}
            <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-white/[0.06] p-3.5 font-mono text-[11px] leading-relaxed bg-[#06070c]/85">
              {studioPreviewLines.map((line, i) => (
                <div key={i} className="flex gap-2.5">
                  <span className="text-slate-600 select-none w-3 text-right">{i + 1}</span>
                  <span className="text-slate-200 truncate">{line || ' '}</span>
                </div>
              ))}
            </div>

            {/* Mini 3D Perspective Cube Grid */}
            <div
              onClick={() => setActivePage('studio')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setActivePage('studio');
              }}
              className="md:col-span-4 p-3 flex flex-col items-center justify-center bg-gradient-to-br from-[#090c16] to-[#050609] cursor-pointer hover:brightness-110 transition"
            >
              <svg viewBox="0 0 180 120" className="w-full h-28" aria-hidden="true">
                <ellipse cx="90" cy="86" rx="68" ry="18" fill="#873CFF" fillOpacity="0.14" stroke="#42A5FF" strokeOpacity="0.28" strokeWidth="1" />
                <line x1="90" y1="60" x2="36" y2="76" stroke="#42A5FF" strokeOpacity="0.7" strokeWidth="1.2" />
                <line x1="90" y1="60" x2="144" y2="76" stroke="#873CFF" strokeOpacity="0.7" strokeWidth="1.2" />
                <line x1="90" y1="60" x2="54" y2="38" stroke="#873CFF" strokeOpacity="0.7" strokeWidth="1.2" />
                <line x1="90" y1="60" x2="126" y2="38" stroke="#42A5FF" strokeOpacity="0.7" strokeWidth="1.2" />
                {/* Center Glowing Crimson Cube */}
                <g stroke="#ff8fa3" strokeWidth="1.2" fill="#FF1744" fillOpacity="0.72">
                  <polygon points="90,34 112,45 90,56 68,45" />
                  <polygon points="68,45 90,56 90,80 68,69" />
                  <polygon points="112,45 90,56 90,80 112,69" />
                </g>
                {/* Satellite Cubes */}
                {[
                  { x: 36, y: 74, c: '#42A5FF' },
                  { x: 144, y: 74, c: '#873CFF' },
                  { x: 54, y: 36, c: '#873CFF' },
                  { x: 126, y: 36, c: '#42A5FF' },
                ].map((s, idx) => (
                  <g key={idx} stroke={s.c} strokeWidth="1" fill={s.c} fillOpacity="0.32">
                    <polygon points={`${s.x},${s.y - 8} ${s.x + 11},${s.y - 2} ${s.x},${s.y + 4} ${s.x - 11},${s.y - 2}`} />
                    <polygon points={`${s.x - 11},${s.y - 2} ${s.x},${s.y + 4} ${s.x},${s.y + 15} ${s.x - 11},${s.y + 9}`} />
                    <polygon points={`${s.x + 11},${s.y - 2} ${s.x},${s.y + 4} ${s.x},${s.y + 15} ${s.x + 11},${s.y + 9}`} />
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* Middle-Right: Verification Core Shield */}
        <div className="lg:col-span-3 glass-panel rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/12 shadow-[0_0_24px_rgba(16,185,129,0.28)] shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-white">Verification</h2>
              <p className="text-xs font-medium text-emerald-400 mt-1">
                {activeDemo.safetyStatus === 'safe'
                  ? 'Code is Safe & Verified'
                  : activeDemo.safetyStatus === 'warning'
                    ? 'Memory Leak Flagged'
                    : 'Safety Fault Detected'}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {activeDemo.safetyStatus === 'safe'
                  ? 'No memory issues detected.'
                  : `${activeDemo.diagnostics.length} diagnostic(s) flagged.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActivePage('profiler')}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] py-2 text-xs font-medium text-white transition cursor-pointer"
          >
            View Report →
          </button>
        </div>

        {/* Far Right: CODE • VISUALIZE • VERIFY Horizon Card */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#050609] p-4 flex flex-col items-center justify-center text-center min-h-[168px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 inset-x-0 h-24 rounded-full bg-[#FF1744]/35 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 w-56 h-16 rounded-full border-t border-[#FF1744]/70 bg-gradient-to-t from-[#FF1744]/25 to-transparent"
          />
          <p className="relative z-10 font-mono text-[10px] tracking-[0.22em] text-slate-300 uppercase">
            CODE • VISUALIZE • VERIFY
          </p>
          <p className="relative z-10 font-display text-xs tracking-wider text-slate-400 mt-1.5">
            WITH <span className="text-[#FF1744] font-bold">BLOOD X-RAY</span>
          </p>
        </div>
      </section>
    </div>
  );
};
