import React, { useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  FileCode2,
  FolderOpen,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import { SafeCanvas } from '../components/three/SafeCanvas';
import { CyberEnvironment } from '../components/three/CyberEnvironment';
import { DataFlowCurve } from '../components/three/DataFlowCurve';
import { HoloNodeCrystal } from '../components/three/HolographicPrimitives';
import { ExecutionControlsBar } from '../components/ui/ExecutionControlsBar';
import { GlassCard, StatusBadge } from '../components/ui/GlassCard';
import { useSimulation } from '../engine/useSimulation';

const KEYWORDS = new Set(['fn', 'let', 'mut', 'struct', 'module', 'return', 'unsafe', 'if', 'else']);
const BUILTINS = new Set([
  'heap_alloc',
  'heap_alloc_bytes',
  'heap_alloc_array',
  'release',
  'drop',
  'free',
  'log',
  'log_fault',
  'arc_new',
  'Arena',
  'Box',
  'Arc',
  'Vec',
]);

function highlightLine(line: string): React.ReactNode {
  const commentIdx = line.indexOf('//');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';
  const tokens = codePart.split(/(\s+|[(){}[\],.:;*&<>]|"[^"]*")/g).filter(Boolean);

  return (
    <>
      {tokens.map((tok, i) => {
        if (tok.startsWith('"') && tok.endsWith('"')) {
          return (
            <span key={i} className="text-emerald-300">
              {tok}
            </span>
          );
        }
        if (KEYWORDS.has(tok)) {
          return (
            <span key={i} className="text-[#FF1744] font-semibold">
              {tok}
            </span>
          );
        }
        if (BUILTINS.has(tok)) {
          return (
            <span key={i} className="text-[#42A5FF]">
              {tok}
            </span>
          );
        }
        if (/^(0x[0-9a-fA-F_]+|\d+)$/.test(tok)) {
          return (
            <span key={i} className="text-amber-300">
              {tok}
            </span>
          );
        }
        if (/^(i32|u8|u32|u64|f32|usize|str)$/.test(tok)) {
          return (
            <span key={i} className="text-[#a78bfa]">
              {tok}
            </span>
          );
        }
        return (
          <span key={i} className="text-slate-200">
            {tok}
          </span>
        );
      })}
      {commentPart && <span className="text-slate-500 italic">{commentPart}</span>}
    </>
  );
}

export const CodeStudioView: React.FC = () => {
  const {
    demos,
    activeDemo,
    loadDemo,
    studioFiles,
    activeFilePath,
    setActiveFilePath,
    updateFileContent,
    addNewFile,
    runStudioCode,
    resetStudioCode,
    currentStepIndex,
    setCurrentStepIndex,
    memoryBlocks,
    consoleEntries,
    selectedFunctionId,
    setSelectedFunctionId,
  } = useSimulation();

  const [newFileName, setNewFileName] = useState('');
  const [showNewFileInput, setShowNewFileInput] = useState(false);
  const [resetCamSignal, setResetCamSignal] = useState(0);
  const [bottomTab, setBottomTab] = useState<'console' | 'memory' | 'performance'>('console');

  const activeFile = studioFiles.find((f) => f.path === activeFilePath) ?? studioFiles[0];
  const lines = useMemo(() => (activeFile?.content ?? '').split(/\r?\n/), [activeFile]);
  const activeStep = activeDemo.steps[currentStepIndex];

  const nodeMap = useMemo(
    () => new Map(activeDemo.functions.map((f) => [f.id, f])),
    [activeDemo.functions]
  );

  const handleLineClick = (lineNum: number) => {
    const matchingStep = activeDemo.steps.find(
      (s) => s.line === lineNum && s.file === activeFilePath
    );
    if (matchingStep) {
      setCurrentStepIndex(matchingStep.stepIndex);
      setSelectedFunctionId(matchingStep.activeFunctionId);
      return;
    }
    const matchingFn = activeDemo.functions.find(
      (f) => f.file === activeFilePath && lineNum >= f.codeRange[0] && lineNum <= f.codeRange[1]
    );
    if (matchingFn) {
      setSelectedFunctionId(matchingFn.id);
    }
  };

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;
    addNewFile(newFileName);
    setNewFileName('');
    setShowNewFileInput(false);
  };

  const activeHeapBlocks = memoryBlocks.filter((b) => b.state !== 'released');

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-4 flex flex-col gap-3.5">
      {/* Studio Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
            BLOOD X-RAY <span className="text-[#FF1744]">Studio</span>
          </h1>
          <StatusBadge tone="cyan">
            {activeDemo.isCustomParsed ? 'LIVE PARSED TRACE' : activeDemo.title}
          </StatusBadge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Load demo preset in studio"
            value={activeDemo.id}
            onChange={(e) => loadDemo(e.target.value)}
            className="rounded-full border border-white/10 bg-[#10131A] px-3.5 py-1.5 text-xs font-mono text-slate-200 focus:border-[#42A5FF] focus:outline-none cursor-pointer"
          >
            {demos.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={runStudioCode}
            className="inline-flex items-center gap-1.5 rounded-full btn-crimson-glow px-4 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Run
          </button>
          <button
            type="button"
            onClick={resetStudioCode}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Top 3-Column IDE Workspace: Left Explorer | Center Editor | Right 3D View */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5">
        {/* Left: Project File Explorer + Verification Diagnostics */}
        <div className="xl:col-span-3 flex flex-col gap-3.5">
          <GlassCard className="p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-[#42A5FF]" />
                Project Explorer
              </span>
              <button
                type="button"
                onClick={() => setShowNewFileInput((v) => !v)}
                className="rounded-lg border border-white/10 bg-white/[0.04] p-1 text-slate-300 hover:text-white cursor-pointer"
                title="Create new module"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {showNewFileInput && (
              <form onSubmit={handleCreateFile} className="flex gap-1.5">
                <input
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="src/module.bl"
                  className="flex-1 rounded-lg border border-white/15 bg-[#050609] px-2.5 py-1 font-mono text-[11px] text-white focus:border-[#42A5FF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#42A5FF] px-2.5 py-1 text-[11px] font-semibold text-slate-950 cursor-pointer"
                >
                  Add
                </button>
              </form>
            )}

            <div className="space-y-1">
              {studioFiles.map((file) => {
                const isActive = file.path === activeFilePath;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setActiveFilePath(file.path)}
                    className={`w-full flex items-center gap-2 rounded-xl border px-3 py-2 text-left font-mono text-xs transition cursor-pointer ${
                      isActive
                        ? 'border-[#FF1744]/45 bg-[#FF1744]/12 text-white'
                        : 'border-white/[0.05] bg-white/[0.02] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FileCode2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? 'text-[#FF1744]' : 'text-[#42A5FF]'
                      }`}
                    />
                    <span className="truncate">{file.path}</span>
                  </button>
                );
              })}
            </div>
          </GlassCard>

          <GlassCard className="p-3.5 flex-1 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                Verification ({activeDemo.diagnostics.length})
              </span>
              <StatusBadge
                tone={
                  activeDemo.safetyStatus === 'safe'
                    ? 'safe'
                    : activeDemo.safetyStatus === 'warning'
                      ? 'warning'
                      : 'critical'
                }
              >
                {activeDemo.safetyStatus}
              </StatusBadge>
            </div>

            <div className="space-y-2 overflow-y-auto max-h-[240px] pr-1">
              {activeDemo.diagnostics.map((diag) => {
                const Icon =
                  diag.severity === 'error'
                    ? ShieldAlert
                    : diag.severity === 'warn'
                      ? AlertTriangle
                      : CheckCircle2;
                const boxStyle =
                  diag.severity === 'error'
                    ? 'border-[#FF1744]/40 bg-[#FF1744]/10 text-rose-200'
                    : diag.severity === 'warn'
                      ? 'border-amber-400/35 bg-amber-500/10 text-amber-200'
                      : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200';

                return (
                  <button
                    key={diag.id}
                    type="button"
                    onClick={() => handleLineClick(diag.line)}
                    className={`w-full text-left rounded-xl border p-2.5 text-xs transition hover:brightness-110 cursor-pointer ${boxStyle}`}
                  >
                    <div className="flex items-center justify-between gap-2 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        {diag.title}
                      </span>
                      <span className="font-mono text-[10px] opacity-80">L{diag.line}</span>
                    </div>
                    <p className="mt-1 text-[11px] opacity-85 leading-relaxed">{diag.detail}</p>
                  </button>
                );
              })}
            </div>
          </GlassCard>
        </div>

        {/* Center: Code Editor */}
        <div className="xl:col-span-5 flex flex-col gap-3">
          <GlassCard className="flex flex-col overflow-hidden flex-1">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5 bg-white/[0.02]">
              <span className="font-mono text-xs text-white">{activeFile?.path}</span>
              <span className="font-mono text-[10px] text-slate-400">
                Edit & Run • Click line # to focus 3D
              </span>
            </div>

            <div className="relative h-[370px] overflow-auto bg-[#06070c] font-mono text-[12px] leading-[1.6]">
              <div className="min-w-[520px] relative flex">
                <div className="select-none border-r border-white/[0.06] bg-[#040508] py-3 px-2 text-right text-slate-600">
                  {lines.map((_, idx) => {
                    const lineNum = idx + 1;
                    const isExecLine =
                      activeStep?.line === lineNum && activeStep?.file === activeFilePath;
                    return (
                      <button
                        key={lineNum}
                        type="button"
                        onClick={() => handleLineClick(lineNum)}
                        className={`block w-8 pr-1 text-[11px] leading-[1.6] cursor-pointer ${
                          isExecLine
                            ? 'text-[#FF1744] font-bold bg-[#FF1744]/15 rounded'
                            : 'hover:text-[#42A5FF]'
                        }`}
                      >
                        {lineNum}
                      </button>
                    );
                  })}
                </div>

                <div className="relative flex-1 py-3 px-3">
                  {activeStep?.file === activeFilePath && (
                    <div
                      aria-hidden="true"
                      style={{
                        top: `${12 + (activeStep.line - 1) * 19.2}px`,
                        height: '19.2px',
                      }}
                      className="pointer-events-none absolute inset-x-0 bg-[#FF1744]/12 border-l-2 border-[#FF1744]"
                    />
                  )}

                  <pre
                    aria-hidden="true"
                    className="pointer-events-none m-0 whitespace-pre font-mono text-[12px] leading-[1.6]"
                  >
                    {lines.map((line, i) => (
                      <div key={i}>{line.length ? highlightLine(line) : ' '}</div>
                    ))}
                  </pre>

                  <textarea
                    value={activeFile?.content ?? ''}
                    onChange={(e) => {
                      if (activeFile) updateFileContent(activeFile.path, e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Tab') {
                        e.preventDefault();
                        const target = e.currentTarget;
                        const start = target.selectionStart;
                        const end = target.selectionEnd;
                        const val = target.value;
                        const next = `${val.slice(0, start)}    ${val.slice(end)}`;
                        if (activeFile) updateFileContent(activeFile.path, next);
                        requestAnimationFrame(() => {
                          target.selectionStart = target.selectionEnd = start + 4;
                        });
                      }
                    }}
                    spellCheck={false}
                    aria-label="Blood code editor"
                    className="code-input absolute inset-0 h-full w-full resize-none bg-transparent py-3 px-3 font-mono text-[12px] leading-[1.6] text-transparent caret-[#FF1744] focus:outline-none selection:bg-[#42A5FF]/25"
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          <ExecutionControlsBar compact />
        </div>

        {/* Right: Interactive 3D Visualization */}
        <div className="xl:col-span-4 h-[400px] xl:h-auto min-h-[400px] glass-panel rounded-2xl p-1.5">
          <SafeCanvas
            cameraPosition={[0, 3.2, 9.6]}
            cameraTarget={[0, 0.5, 0]}
            resetSignal={resetCamSignal}
            onResetCamera={() => setResetCamSignal((s) => s + 1)}
            overlayLabel="CODE → 3D LIVE SCENE"
          >
            <CyberEnvironment gridY={-2.0} />
            {activeDemo.edges.map((edge) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              const active =
                activeStep?.dataFlow?.from === edge.from && activeStep?.dataFlow?.to === edge.to;
              return (
                <DataFlowCurve
                  key={edge.id}
                  start={from.position}
                  end={to.position}
                  color="#42A5FF"
                  active={active}
                  showPacket={active}
                  arcHeight={0.7}
                />
              );
            })}

            {activeDemo.functions.map((fn) => {
              const isActive = activeStep?.activeFunctionId === fn.id;
              const isSel = selectedFunctionId === fn.id;
              const color = isActive ? '#FF1744' : isSel ? '#42A5FF' : '#873CFF';
              return (
                <group key={fn.id}>
                  <HoloNodeCrystal
                    position={fn.position}
                    color={color}
                    active={isActive}
                    selected={isSel}
                    shape="cube"
                    size={0.62}
                    onClick={() => {
                      setSelectedFunctionId(fn.id);
                      const match = activeDemo.steps.find((s) => s.activeFunctionId === fn.id);
                      if (match) setCurrentStepIndex(match.stepIndex);
                    }}
                  />
                  <Html position={[fn.position[0], fn.position[1] + 0.72, fn.position[2]]} center distanceFactor={11}>
                    <div
                      className={`pointer-events-none whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[9px] backdrop-blur-md ${
                        isActive
                          ? 'border-[#FF1744] bg-[#FF1744]/25 text-white'
                          : 'border-white/15 bg-[#050609]/85 text-slate-300'
                      }`}
                    >
                      {fn.name}()
                    </div>
                  </Html>
                </group>
              );
            })}
          </SafeCanvas>
        </div>
      </div>

      {/* Bottom Dock: Console | Memory Inspection | Performance Panels */}
      <GlassCard className="p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-2.5">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'console', label: 'Console Output', icon: Terminal },
                { id: 'memory', label: `Memory (${activeHeapBlocks.length} Live)`, icon: Database },
                { id: 'performance', label: 'Performance Telemetry', icon: Activity },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = bottomTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBottomTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#FF1744]/15 text-white border border-[#FF1744]/40'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#FF1744]' : ''}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Step {currentStepIndex + 1}/{activeDemo.steps.length} •{' '}
            {activeStep?.durationMs.toFixed(1) ?? '0.0'} ms
          </span>
        </div>

        {bottomTab === 'console' && (
          <div className="rounded-xl bg-[#050609]/90 border border-white/[0.06] p-3 font-mono text-xs space-y-1 max-h-36 overflow-y-auto">
            {consoleEntries.map((entry, idx) => (
              <div
                key={`${entry.step}_${idx}`}
                className={
                  entry.level === 'error'
                    ? 'text-[#FF1744]'
                    : entry.level === 'warn'
                      ? 'text-amber-300'
                      : entry.level === 'sys'
                        ? 'text-[#42A5FF]'
                        : 'text-emerald-300'
                }
              >
                <span className="text-slate-600 mr-2">[S{entry.step + 1}]</span>
                {entry.text}
              </div>
            ))}
            {consoleEntries.length === 0 && (
              <div className="text-slate-500">Click "Run" to execute the simulated Blood trace...</div>
            )}
          </div>
        )}

        {bottomTab === 'memory' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1">
            {memoryBlocks.map((blk) => (
              <div
                key={blk.id}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 font-mono text-[11px] ${
                  blk.state === 'active'
                    ? 'border-[#FF1744]/50 bg-[#FF1744]/12 text-white'
                    : blk.state === 'leaked' || blk.state === 'unsafe'
                      ? 'border-amber-400/45 bg-amber-500/10 text-amber-200'
                      : blk.state === 'released'
                        ? 'border-white/[0.05] bg-white/[0.02] text-slate-600 line-through'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-200'
                }`}
              >
                <span className="truncate max-w-[160px]">
                  <span className={blk.region === 'stack' ? 'text-[#42A5FF]' : 'text-[#873CFF]'}>
                    [{blk.region.toUpperCase()}]
                  </span>{' '}
                  {blk.label}
                </span>
                <span className="text-slate-400 shrink-0">
                  {blk.address} • {blk.sizeBytes}B
                </span>
              </div>
            ))}
            {memoryBlocks.length === 0 && (
              <p className="text-xs text-slate-500">No allocations at step {currentStepIndex + 1}.</p>
            )}
          </div>
        )}

        {bottomTab === 'performance' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <p className="font-mono text-[10px] text-slate-400">CPU LOAD (SIM)</p>
              <p className="font-display text-xl font-bold text-[#FF1744] mt-0.5">
                {activeStep?.cpuPct ?? 0}%
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <p className="font-mono text-[10px] text-slate-400">HEAP LIVE (SIM)</p>
              <p className="font-display text-xl font-bold text-[#873CFF] mt-0.5">
                {activeStep?.heapBytes ?? 0} B
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <p className="font-mono text-[10px] text-slate-400">STACK FRAME (SIM)</p>
              <p className="font-display text-xl font-bold text-[#42A5FF] mt-0.5">
                {activeStep?.stackBytes ?? 0} B
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <p className="font-mono text-[10px] text-slate-400">ELAPSED TRACE</p>
              <p className="font-display text-xl font-bold text-white mt-0.5">
                {activeStep?.durationMs.toFixed(1) ?? '0.0'} ms
              </p>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
};
