import React, { useState } from 'react';
import {
  BookOpen,
  Box,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { SafeCanvas } from '../components/three/SafeCanvas';
import { CyberEnvironment } from '../components/three/CyberEnvironment';
import { HoloNodeCrystal } from '../components/three/HolographicPrimitives';
import { DataFlowCurve } from '../components/three/DataFlowCurve';
import { GlassCard, StatusBadge } from '../components/ui/GlassCard';
import { useSimulation } from '../engine/useSimulation';

type DocsTab = 'about' | 'guide' | 'models' | 'er';

const SAMPLE_SNIPPET = `fn main() -> i32 {
    let buffer = heap_alloc_bytes(512);
    process_frame(&buffer);
    release(buffer);
    return 0;
}

fn process_frame(buf: &[u8]) {
    log("Frame verified with zero leaks");
}`;

const MODEL_CATALOG = [
  {
    name: 'BLOOD Drop Crystal Core',
    file: 'BloodDropCore3D.tsx',
    geometry: 'LatheGeometry + Octahedron + Torus rings + MeshReflectorMaterial',
    role: 'Hero centerpiece with procedural studio IBL reflections, chrome orbital rings, and obsidian horizon floor.',
  },
  {
    name: 'HoloNodeCrystal',
    file: 'HolographicPrimitives.tsx',
    geometry: 'Dual-layer clearcoat glass + wireframe edge shell + chrome active ring',
    role: 'Unified crystal, cube, and sphere nodes across Explorer, Studio, Simulator, and Call Graph.',
  },
  {
    name: 'Stack & Heap 3D Blocks',
    file: 'MemoryXRayView.tsx',
    geometry: 'LIFO Box slabs + Icosahedron heap crystals + metallic zone pedestals',
    role: 'Visualizes stack frames, heap allocations, pointer curves, leaks, and Use-After-Free faults.',
  },
  {
    name: '3D Performance Bars & Verification Crystal',
    file: 'ProfilerView.tsx',
    geometry: 'Translucent Bar3D columns + faceted Octahedron VerificationCrystal3D',
    role: 'Displays function-level execution duration and crystalline safety audit status.',
  },
  {
    name: 'DataFlowCurve & CyberEnvironment',
    file: 'DataFlowCurve.tsx / CyberEnvironment.tsx',
    geometry: 'QuadraticBezierCurve3 + InstancedMesh ambient particles + studio floor',
    role: 'Animated packet conduits and shared 60 FPS studio environment across all workspaces.',
  },
];

export const DocsView: React.FC = () => {
  const { setActivePage, loadDemo, setIsSearchOpen, demos } = useSimulation();
  const [tab, setTab] = useState<DocsTab>('about');

  return (
    <div className="mx-auto w-full max-w-[1280px] flex-1 px-4 sm:px-6 py-7 space-y-6">
      {/* Header & Section Tabs */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#42A5FF]">
            <BookOpen className="w-3.5 h-3.5" />
            BLOOD X-RAY ARCHITECTURE, MODELS & GUIDE
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Documentation & System Blueprint
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Everything inside BLOOD X-RAY—about the platform, step-by-step usage guide, 3D model
            architecture, and the simulation engine Entity-Relationship diagram.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-full glass-pill p-1">
          {(
            [
              { id: 'about', label: 'About Program' },
              { id: 'guide', label: 'Guide to Use' },
              { id: 'models', label: '3D Models' },
              { id: 'er', label: 'ER Diagram' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                tab === item.id
                  ? 'bg-[#FF1744]/20 text-white border border-[#FF1744]/45'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: ABOUT PROGRAM */}
      {tab === 'about' && (
        <div className="space-y-5">
          <GlassCard className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-white">
                About BLOOD <span className="text-[#FF1744]">X-RAY</span>
              </h2>
              <StatusBadge tone="cyan">DETERMINISTIC 3D SIMULATOR</StatusBadge>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              <strong>BLOOD X-RAY</strong> is an interactive 3D software intelligence platform built
              with React 19, TypeScript, Vite, Three.js / React Three Fiber, Drei, Framer Motion,
              and Tailwind CSS. Instead of reading flat logs or thousands of lines of code,
              developers can inspect function topologies, LIFO stack frames, heap allocations,
              pointer relationships, data flow, and safety diagnostics in a unified 3D workspace.
            </p>
            <div className="rounded-xl border border-[#42A5FF]/25 bg-[#42A5FF]/10 p-3.5 text-xs text-sky-100">
              <strong>Honest Simulation Scope:</strong> Program execution, memory events, and CPU /
              heap telemetry run on a deterministic browser simulation engine and lightweight studio
              parser (<code>src/engine/demos.ts</code> & <code>src/engine/codeParser.ts</code>)
              rather than invoking a native Blood compiler binary.
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.07] text-xs text-slate-400">
              <span>
                Developed by <strong className="text-white">Tarun P Gowda</strong>
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://www.linkedin.com/in/tarun-p-gowda-b25058333/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#42A5FF] hover:underline"
                >
                  LinkedIn →
                </a>
                <a
                  href="https://github.com/Taruncodes45/Blood_X-ray"
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-300 hover:text-white hover:underline"
                >
                  GitHub Repo →
                </a>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-white">
                Built-in Demonstration Traces ({demos.length})
              </h3>
              <button
                type="button"
                onClick={() => setActivePage('demolab')}
                className="text-xs text-[#42A5FF] hover:underline cursor-pointer"
              >
                Open Community & Demo Lab →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {demos.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => loadDemo(d.id, 'studio')}
                  className="text-left rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-[#FF1744]/45 p-3 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-[#42A5FF]">{d.entryFile}</span>
                    <StatusBadge
                      tone={
                        d.safetyStatus === 'safe'
                          ? 'safe'
                          : d.safetyStatus === 'warning'
                            ? 'warning'
                            : 'critical'
                      }
                    >
                      {d.safetyStatus}
                    </StatusBadge>
                  </div>
                  <p className="font-display text-sm font-semibold text-white mt-1">{d.title}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{d.subtitle}</p>
                </button>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* TAB 2: GUIDE TO USE */}
      {tab === 'guide' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassCard className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-display text-base font-semibold text-white">
                  <Layers className="w-4 h-4 text-[#873CFF]" />
                  1. Memory X-Ray Color Guide
                </span>
                <StatusBadge tone="purple">STACK + HEAP</StatusBadge>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Stack frames render vertically in LIFO order on the left pedestal, pointing via
                curved conduits to Heap crystals on the right:
              </p>
              <ul className="space-y-1.5 font-mono text-[11px] text-slate-300">
                <li>• <span className="text-[#42A5FF]">Holographic Blue</span> — Stack frame / pointer</li>
                <li>• <span className="text-[#873CFF]">Electric Violet</span> — Allocated heap object</li>
                <li>• <span className="text-[#FF1744]">BLOOD Crimson</span> — Active access or UAF fault</li>
                <li>• <span className="text-amber-300">Amber</span> — Orphaned / leaked allocation</li>
              </ul>
            </GlassCard>

            <GlassCard className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-display text-base font-semibold text-white">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  2. Controls & Navigation
                </span>
                <StatusBadge tone="safe">WORKFLOW</StatusBadge>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                <li>• <strong>Orbit / Pan / Zoom:</strong> Drag to rotate, right-drag to pan, scroll to zoom, or click <em>Reset View</em>.</li>
                <li>• <strong>Playback Bar:</strong> Start, Pause, Resume, Stop, Step Back/Forward, Replay, and <code>0.5x–4x</code> speed.</li>
                <li>• <strong>Spotlight Search:</strong> Press <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-white">⌘K</kbd> / <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-white">Ctrl+K</kbd> to jump anywhere.</li>
              </ul>
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="text-xs text-[#42A5FF] hover:underline cursor-pointer"
              >
                Open Spotlight Search →
              </button>
            </GlassCard>
          </div>

          <GlassCard className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="w-5 h-5 text-[#FF1744]" />
                <h2 className="font-display text-lg font-semibold text-white">
                  3. Using BLOOD X-RAY Studio (Live Code-to-3D Syntax)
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
              Edit code in the center editor and press <strong>Run</strong>. The parser extracts{' '}
              <code className="text-[#FF1744]">fn</code> declarations,{' '}
              <code className="text-[#42A5FF]">heap_alloc</code> /{' '}
              <code className="text-[#42A5FF]">heap_alloc_bytes</code> /{' '}
              <code className="text-[#42A5FF]">Box::new</code> allocations,{' '}
              <code className="text-[#42A5FF]">release()</code> /{' '}
              <code className="text-[#42A5FF]">drop()</code> calls,{' '}
              <code className="text-[#42A5FF]">log()</code> statements, and{' '}
              <code className="text-[#FF1744]">unsafe</code> blocks into a live 3D execution trace.
              Click any line number to highlight its corresponding 3D node.
            </p>

            <pre className="rounded-xl border border-white/[0.08] bg-[#050609] p-4 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">
              {SAMPLE_SNIPPET}
            </pre>
          </GlassCard>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <GlassCard className="p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Terminal className="w-4 h-4 text-[#42A5FF]" />
                Theme Lighting
              </div>
              <p className="text-xs text-slate-400">
                Toggle between Obsidian Black and Titanium Graphite lighting in the top-right navbar.
              </p>
            </GlassCard>

            <GlassCard className="p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Cpu className="w-4 h-4 text-[#873CFF]" />
                Adaptive 3D Quality
              </div>
              <p className="text-xs text-slate-400">
                Switch High, Balanced, or Lite presets in the footer for smooth 60 FPS across devices.
              </p>
            </GlassCard>

            <GlassCard className="p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Sparkles className="w-4 h-4 text-[#FF1744]" />
                Reduced Motion
              </div>
              <p className="text-xs text-slate-400">
                Automatically honors OS reduced-motion preferences and offers a footer override toggle.
              </p>
            </GlassCard>
          </div>
        </div>
      )}

      {/* TAB 3: 3D MODELS */}
      {tab === 'models' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 h-[360px] lg:h-[430px] glass-panel rounded-2xl p-1.5">
            <SafeCanvas
              cameraPosition={[0, 1.8, 6.8]}
              cameraTarget={[0, 0.2, 0]}
              autoRotate
              overlayLabel="LIVE 3D HOLOGRAPHIC PRIMITIVES"
            >
              <CyberEnvironment gridY={-1.6} showParticles={false} />
              <DataFlowCurve start={[-1.7, 0.3, 0]} end={[0, 0.7, 0]} active showPacket arcHeight={0.5} />
              <DataFlowCurve start={[0, 0.7, 0]} end={[1.7, 0.3, 0]} color="#873CFF" showPacket arcHeight={0.5} />
              <HoloNodeCrystal position={[-1.7, 0.3, 0]} color="#42A5FF" shape="cube" size={0.62} />
              <HoloNodeCrystal position={[0, 0.7, 0]} color="#FF1744" active shape="crystal" size={0.78} />
              <HoloNodeCrystal position={[1.7, 0.3, 0]} color="#873CFF" selected shape="sphere" size={0.64} />
            </SafeCanvas>
          </div>

          <GlassCard className="lg:col-span-7 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-display text-base font-semibold text-white">
                <Box className="w-4 h-4 text-[#FF1744]" />
                3D Model & Shader Inventory
              </span>
              <StatusBadge tone="purple">{MODEL_CATALOG.length} Components</StatusBadge>
            </div>

            <div className="space-y-2.5">
              {MODEL_CATALOG.map((m) => (
                <div
                  key={m.name}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-white">{m.name}</span>
                    <span className="font-mono text-[10px] text-[#42A5FF]">{m.file}</span>
                  </div>
                  <p className="font-mono text-[10px] text-[#a78bfa]">{m.geometry}</p>
                  <p className="text-xs text-slate-400">{m.role}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* TAB 4: ER DIAGRAM */}
      {tab === 'er' && (
        <GlassCard className="p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-[#42A5FF]" />
                Simulation Engine Entity-Relationship (ER) Diagram
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Data model defined in <code className="text-[#42A5FF]">src/engine/types.ts</code>{' '}
                powering all 3D workspaces (also rendered in Mermaid in README.md).
              </p>
            </div>
            <StatusBadge tone="cyan">8 ENTITIES</StatusBadge>
          </div>

          {/* Clean Visual SVG ER Diagram */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#050609] p-4 overflow-x-auto">
            <svg viewBox="0 0 960 410" className="w-full min-w-[760px] h-auto" role="img" aria-label="BLOOD X-RAY Entity Relationship Diagram">
              {/* Relationship Lines */}
              <g stroke="#42A5FF" strokeOpacity="0.55" strokeWidth="1.5" fill="none">
                {/* DemoProgram -> CodeFile, FunctionNode, CallEdge, ExecutionStep, CodeDiagnostic */}
                <path d="M 220 95 L 330 55" />
                <path d="M 220 120 L 330 145" />
                <path d="M 220 145 L 330 235" />
                <path d="M 120 175 L 120 265" />
                <path d="M 220 165 L 330 330" />

                {/* ExecutionStep -> MemoryEvent, DataFlowPacket, ConsoleEntry */}
                <path d="M 220 315 L 550 235" stroke="#FF1744" strokeOpacity="0.7" />
                <path d="M 220 340 L 550 340" stroke="#873CFF" strokeOpacity="0.7" />

                {/* MemoryEvent -> MemoryBlock (self pointer) */}
                <path d="M 730 235 L 795 235" stroke="#FF1744" strokeOpacity="0.7" />
                <path d="M 880 315 C 930 315, 930 215, 880 215" stroke="#873CFF" strokeDasharray="4 3" />
              </g>

              {/* Cardinality Labels */}
              <g className="font-mono" fontSize="10" fill="#94a3b8">
                <text x="260" y="65">1 : N</text>
                <text x="260" y="128">1 : N</text>
                <text x="260" y="205">1 : N</text>
                <text x="128" y="225">1 : N</text>
                <text x="255" y="275">1 : 0..N</text>
                <text x="385" y="280" fill="#ff6b8b">1 : N</text>
                <text x="385" y="332" fill="#c084fc">1 : 0..1</text>
                <text x="742" y="226" fill="#ff6b8b">N : 1</text>
                <text x="896" y="268" fill="#c084fc">pointerTo</text>
              </g>

              {/* Entity Cards */}
              {[
                { x: 20, y: 40, w: 200, h: 135, title: 'DEMO_PROGRAM', color: '#FF1744', fields: ['PK id: string', 'title: string', 'category: string', 'safetyStatus: enum', 'entryFile: string'] },
                { x: 330, y: 15, w: 185, h: 80, title: 'CODE_FILE', color: '#42A5FF', fields: ['PK path: string', 'language: enum', 'content: string'] },
                { x: 330, y: 108, w: 185, h: 92, title: 'FUNCTION_NODE', color: '#42A5FF', fields: ['PK id: string', 'name, module, layer', 'avgDurationMs, codeRange'] },
                { x: 330, y: 212, w: 185, h: 80, title: 'CALL_EDGE', color: '#873CFF', fields: ['PK id: string', 'FK from, to -> FUNCTION_NODE', 'label, weight'] },
                { x: 330, y: 304, w: 185, h: 84, title: 'CODE_DIAGNOSTIC', color: '#f59e0b', fields: ['PK id: string', 'severity, line, file', 'title, detail'] },
                { x: 20, y: 265, w: 200, h: 122, title: 'EXECUTION_STEP', color: '#FF1744', fields: ['PK stepIndex: number', 'FK activeFunctionId', 'line, callStack[]', 'cpuPct, heapBytes, durationMs'] },
                { x: 550, y: 175, w: 180, h: 112, title: 'MEMORY_EVENT', color: '#FF1744', fields: ['type: alloc|access|release', 'FK blockId -> MEMORY_BLOCK', 'region, address, sizeBytes', 'pointerTo?: string'] },
                { x: 550, y: 305, w: 180, h: 84, title: 'DATA_FLOW_PACKET', color: '#873CFF', fields: ['FK from, to -> FUNCTION', 'label, payload'] },
                { x: 795, y: 175, w: 145, h: 148, title: 'MEMORY_BLOCK', color: '#873CFF', fields: ['PK id: string', 'region: stack|heap', 'state: active|leaked...', 'address, sizeBytes', 'FK pointerTo -> self'] },
              ].map((ent) => (
                <g key={ent.title}>
                  <rect x={ent.x} y={ent.y} width={ent.w} height={ent.h} rx="10" fill="#10131A" stroke={ent.color} strokeOpacity="0.65" strokeWidth="1.2" />
                  <rect x={ent.x} y={ent.y} width={ent.w} height="24" rx="10" fill={ent.color} fillOpacity="0.18" />
                  <text x={ent.x + 10} y={ent.y + 16} fontSize="11" fontWeight="700" fill="#ffffff" className="font-mono">
                    {ent.title}
                  </text>
                  {ent.fields.map((f, i) => (
                    <text key={f} x={ent.x + 10} y={ent.y + 42 + i * 16} fontSize="9.5" fill="#cbd5e1" className="font-mono">
                      {f}
                    </text>
                  ))}
                </g>
              ))}
            </svg>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Database className="w-4 h-4 text-[#873CFF]" />
            <span>
              Derived snapshots are computed deterministically at any timeline step via{' '}
              <code className="text-slate-200">computeMemorySnapshotAtStep(program, stepIndex)</code>.
            </span>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
