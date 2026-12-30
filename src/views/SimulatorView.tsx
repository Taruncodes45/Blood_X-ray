import React, { useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import { Activity, Layers, Terminal } from 'lucide-react';
import { SafeCanvas } from '../components/three/SafeCanvas';
import { CyberEnvironment } from '../components/three/CyberEnvironment';
import { DataFlowCurve } from '../components/three/DataFlowCurve';
import { HoloNodeCrystal } from '../components/three/HolographicPrimitives';
import { ExecutionControlsBar } from '../components/ui/ExecutionControlsBar';
import { GlassCard, StatusBadge } from '../components/ui/GlassCard';
import { WorkspaceSubNav } from '../components/ui/WorkspaceSubNav';
import { useSimulation } from '../engine/useSimulation';

export const SimulatorView: React.FC = () => {
  const {
    activeDemo,
    currentStepIndex,
    setCurrentStepIndex,
    memoryBlocks,
    consoleEntries,
    setSelectedFunctionId,
    isPlaying,
    isPaused,
  } = useSimulation();
  const [resetSignal, setResetSignal] = useState(0);

  const activeStep = activeDemo.steps[currentStepIndex];
  const nodeMap = useMemo(
    () => new Map(activeDemo.functions.map((f) => [f.id, f])),
    [activeDemo.functions]
  );

  const activeMemory = memoryBlocks.filter((b) => b.state !== 'released');

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5">
          <WorkspaceSubNav />
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
              Execution Engine
            </h1>
            <StatusBadge
              tone={isPlaying && !isPaused ? 'crimson' : 'cyan'}
              pulse={isPlaying && !isPaused}
            >
              {isPlaying && !isPaused ? 'SIMULATING' : isPaused ? 'PAUSED' : 'DETERMINISTIC TRACE'}
            </StatusBadge>
          </div>
          <p className="text-xs text-slate-400">
            Real-time deterministic simulation animating holographic nodes, memory blocks, and data packets.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="rounded-full border border-white/10 bg-[#10131A] px-3.5 py-1.5 text-slate-300">
            Program: <span className="text-[#42A5FF]">{activeDemo.title}</span>
          </span>
        </div>
      </div>

      <ExecutionControlsBar />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        <div className="lg:col-span-8 h-[430px] lg:h-[520px] glass-panel rounded-2xl p-1.5">
          <SafeCanvas
            cameraPosition={[0, 3.4, 10]}
            cameraTarget={[0, 0.4, 0]}
            resetSignal={resetSignal}
            onResetCamera={() => setResetSignal((s) => s + 1)}
            overlayLabel={`ACTIVE FN: ${nodeMap.get(activeStep?.activeFunctionId ?? '')?.name ?? 'main'}()`}
          >
            <CyberEnvironment gridY={-2.1} />

            {activeDemo.edges.map((edge) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              const isFlow =
                activeStep?.dataFlow?.from === edge.from && activeStep?.dataFlow?.to === edge.to;
              return (
                <DataFlowCurve
                  key={edge.id}
                  start={from.position}
                  end={to.position}
                  color="#42A5FF"
                  active={isFlow}
                  showPacket={isFlow}
                  arcHeight={0.85}
                />
              );
            })}

            {activeDemo.functions.map((fn) => {
              const isActive = activeStep?.activeFunctionId === fn.id;
              return (
                <group key={fn.id}>
                  <HoloNodeCrystal
                    position={fn.position}
                    color={isActive ? '#FF1744' : '#42A5FF'}
                    active={isActive}
                    shape={isActive ? 'crystal' : 'sphere'}
                    size={0.68}
                    onClick={() => setSelectedFunctionId(fn.id)}
                  />
                  <Html position={[fn.position[0], fn.position[1] + 0.78, fn.position[2]]} center distanceFactor={11}>
                    <div
                      className={`pointer-events-none whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] backdrop-blur-md ${
                        isActive
                          ? 'border-[#FF1744] bg-[#FF1744]/25 text-white shadow-[0_0_12px_rgba(255,23,68,0.5)]'
                          : 'border-white/15 bg-[#050609]/85 text-slate-300'
                      }`}
                    >
                      {fn.name}()
                    </div>
                  </Html>
                </group>
              );
            })}

            {/* Live Holographic Glass Memory Cubes Arrayed Along Front Floor */}
            {activeMemory.map((blk, i) => {
              const x = -((activeMemory.length - 1) * 0.95) / 2 + i * 0.95;
              const color =
                blk.state === 'active'
                  ? '#FF1744'
                  : blk.state === 'leaked'
                    ? '#f59e0b'
                    : blk.state === 'unsafe'
                      ? '#FF1744'
                      : blk.region === 'stack'
                        ? '#42A5FF'
                        : '#873CFF';
              return (
                <HoloNodeCrystal
                  key={blk.id}
                  position={[x, -1.55, 2.8]}
                  color={color}
                  active={blk.state === 'active'}
                  shape="cube"
                  size={0.52}
                />
              );
            })}
          </SafeCanvas>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-4">
          <GlassCard className="p-4 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#42A5FF]" />
                Live Call Stack
              </span>
              <span className="font-mono text-[11px] text-[#FF1744]">
                CPU {activeStep?.cpuPct ?? 0}%
              </span>
            </div>
            <div className="space-y-1.5">
              {[...(activeStep?.callStack ?? [])].reverse().map((fnName, idx) => (
                <div
                  key={`${fnName}_${idx}`}
                  className={`flex items-center justify-between rounded-xl border px-3 py-1.5 font-mono text-xs ${
                    idx === 0
                      ? 'border-[#FF1744]/50 bg-[#FF1744]/15 text-white'
                      : 'border-white/[0.07] bg-white/[0.03] text-slate-300'
                  }`}
                >
                  <span>{fnName}()</span>
                  <span className="text-[10px] text-slate-400">
                    {idx === 0 ? 'TOP FRAME' : `DEPTH -${idx}`}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-4 rounded-2xl space-y-2 flex-1">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-[#873CFF]" />
              Instruction Trace
            </span>
            <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
              {activeDemo.steps.map((s) => (
                <button
                  key={s.stepIndex}
                  type="button"
                  onClick={() => setCurrentStepIndex(s.stepIndex)}
                  className={`w-full text-left rounded-xl border px-2.5 py-1.5 font-mono text-[11px] transition cursor-pointer ${
                    s.stepIndex === currentStepIndex
                      ? 'border-[#FF1744]/55 bg-[#FF1744]/15 text-white'
                      : s.stepIndex < currentStepIndex
                        ? 'border-white/[0.07] bg-white/[0.02] text-slate-300'
                        : 'border-white/[0.04] bg-[#050609]/60 text-slate-500'
                  }`}
                >
                  <span className="text-[#42A5FF] mr-1.5">#{s.stepIndex + 1}</span>
                  {s.instruction}
                </button>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-4 rounded-2xl space-y-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-emerald-400" />
              Execution Console
            </span>
            <div className="rounded-xl bg-[#050609]/90 border border-white/[0.06] p-2.5 font-mono text-[11px] space-y-1 max-h-32 overflow-y-auto">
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
                  <span className="text-slate-600 mr-1.5">[S{entry.step + 1}]</span>
                  {entry.text}
                </div>
              ))}
              {consoleEntries.length === 0 && (
                <div className="text-slate-500">Press Start or Step to capture output...</div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
