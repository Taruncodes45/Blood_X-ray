import React from 'react';
import { BookOpen, Code2, Cpu, Layers, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { GlassCard, StatusBadge } from '../components/ui/GlassCard';
import { useSimulation } from '../engine/useSimulation';

const SAMPLE_SNIPPET = `fn main() -> i32 {
    let buffer = heap_alloc_bytes(512);
    process_frame(&buffer);
    release(buffer);
    return 0;
}

fn process_frame(buf: &[u8]) {
    log("Frame verified with zero leaks");
}`;

export const DocsView: React.FC = () => {
  const { setActivePage, loadDemo, setIsSearchOpen } = useSimulation();

  return (
    <div className="mx-auto w-full max-w-[1200px] flex-1 px-4 sm:px-6 py-8 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#42A5FF]">
          <BookOpen className="w-3.5 h-3.5" />
          BLOOD X-RAY ARCHITECTURE & REFERENCE
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
          Documentation
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Understand how BLOOD X-RAY translates simulated program traces into 3D spatial graphs,
          stack-to-heap memory topologies, and real-time verification diagnostics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <Layers className="w-4 h-4 text-[#873CFF]" />
              3D Memory Model
            </span>
            <StatusBadge tone="purple">STACK + HEAP</StatusBadge>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Stack frames render vertically in LIFO order on the left axis, connected by luminous
            pointer curves to translucent heap allocations on the right. Color states immediately
            communicate lifecycle:
          </p>
          <ul className="space-y-1.5 font-mono text-[11px] text-slate-300">
            <li>• <span className="text-[#42A5FF]">Holographic Blue</span> — Stack frame / pointer</li>
            <li>• <span className="text-[#873CFF]">Electric Violet</span> — Allocated heap object</li>
            <li>• <span className="text-[#FF1744]">BLOOD Crimson</span> — Active read/write or fault</li>
            <li>• <span className="text-amber-300">Amber</span> — Orphaned / leaked allocation</li>
          </ul>
        </GlassCard>

        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Verification Core
            </span>
            <StatusBadge tone="safe">SAFETY AUDIT</StatusBadge>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Every simulated run checks for unfreed heap handles, use-after-free dereferences inside{' '}
            <code className="text-[#FF1744]">unsafe</code> blocks, and execution hotspots. Note that
            code execution uses a deterministic browser simulation engine rather than a native
            Blood compiler binary.
          </p>
          <button
            type="button"
            onClick={() => loadDemo('safe-vs-unsafe', 'profiler')}
            className="rounded-full border border-white/10 bg-white/[0.05] hover:bg-white/[0.1] px-3.5 py-1.5 text-xs font-medium text-white cursor-pointer"
          >
            Load Safe vs Unsafe Audit →
          </button>
        </GlassCard>
      </div>

      {/* Studio Parser Guide */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-[#FF1744]" />
            <h2 className="font-display text-lg font-semibold text-white">
              Supported Studio Simulation Syntax
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('studio')}
            className="rounded-full btn-crimson-glow px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            Try in Studio →
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          In <strong>BLOOD X-RAY Studio</strong>, editing code and pressing <strong>Run</strong>{' '}
          parses <code className="text-[#FF1744]">fn</code> blocks,{' '}
          <code className="text-[#42A5FF]">heap_alloc</code> /{' '}
          <code className="text-[#42A5FF]">heap_alloc_bytes</code> /{' '}
          <code className="text-[#42A5FF]">Box::new</code> allocations,{' '}
          <code className="text-[#42A5FF]">release()</code> /{' '}
          <code className="text-[#42A5FF]">drop()</code> calls,{' '}
          <code className="text-[#42A5FF]">log()</code> statements, and{' '}
          <code className="text-[#FF1744]">unsafe</code> blocks directly into the 3D scene.
        </p>

        <pre className="rounded-xl border border-white/[0.08] bg-[#050609] p-4 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">
          {SAMPLE_SNIPPET}
        </pre>
      </GlassCard>

      {/* Navigation & Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard className="p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <Terminal className="w-4 h-4 text-[#42A5FF]" />
            Spotlight Search
          </div>
          <p className="text-xs text-slate-400">
            Press <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-white">⌘K</kbd> or{' '}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-white">Ctrl+K</kbd> anywhere.
          </p>
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="text-xs text-[#42A5FF] hover:underline pt-1 cursor-pointer"
          >
            Open Search Palette →
          </button>
        </GlassCard>

        <GlassCard className="p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <Cpu className="w-4 h-4 text-[#873CFF]" />
            Adaptive 3D Quality
          </div>
          <p className="text-xs text-slate-400">
            Switch between High, Balanced, and Lite presets in the footer or mobile drawer for 60 FPS on any device.
          </p>
        </GlassCard>

        <GlassCard className="p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <Sparkles className="w-4 h-4 text-[#FF1744]" />
            Reduced Motion
          </div>
          <p className="text-xs text-slate-400">
            Respects OS prefers-reduced-motion automatically and includes a manual toggle in the footer.
          </p>
        </GlassCard>
      </div>
    </div>
  );
};
