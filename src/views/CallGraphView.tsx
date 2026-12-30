import React, { useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import { ArrowRight, Clock, GitBranch, Layers } from 'lucide-react';
import { SafeCanvas } from '../components/three/SafeCanvas';
import { CyberEnvironment } from '../components/three/CyberEnvironment';
import { DataFlowCurve } from '../components/three/DataFlowCurve';
import { HoloNodeCrystal } from '../components/three/HolographicPrimitives';
import { ExecutionControlsBar } from '../components/ui/ExecutionControlsBar';
import { GlassCard, StatusBadge } from '../components/ui/GlassCard';
import { WorkspaceSubNav } from '../components/ui/WorkspaceSubNav';
import { useSimulation } from '../engine/useSimulation';

export const CallGraphView: React.FC = () => {
  const {
    activeDemo,
    currentStepIndex,
    selectedFunctionId,
    setSelectedFunctionId,
  } = useSimulation();
  const [resetSignal, setResetSignal] = useState(0);

  const activeStep = activeDemo.steps[currentStepIndex];

  const treePositions = useMemo(() => {
    const pos = new Map<string, [number, number, number]>();
    const fns = activeDemo.functions;
    if (fns.length === 0) return pos;

    const root = fns[0];
    const depths = new Map<string, number>();
    depths.set(root.id, 0);
    const queue = [root.id];

    while (queue.length > 0) {
      const cur = queue.shift()!;
      const curDepth = depths.get(cur) ?? 0;
      for (const edge of activeDemo.edges) {
        if (edge.from === cur && !depths.has(edge.to)) {
          depths.set(edge.to, curDepth + 1);
          queue.push(edge.to);
        }
      }
    }

    fns.forEach((f) => {
      if (!depths.has(f.id)) depths.set(f.id, 1);
    });

    const byDepth = new Map<number, string[]>();
    depths.forEach((d, id) => {
      const arr = byDepth.get(d) ?? [];
      arr.push(id);
      byDepth.set(d, arr);
    });

    byDepth.forEach((ids, d) => {
      ids.forEach((id, idx) => {
        const x = (idx - (ids.length - 1) / 2) * 2.9;
        const y = 2.4 - d * 2.0;
        const z = (idx % 2 === 0 ? -0.5 : 0.5) * d;
        pos.set(id, [x, y, z]);
      });
    });

    return pos;
  }, [activeDemo.functions, activeDemo.edges]);

  const nodeMap = useMemo(
    () => new Map(activeDemo.functions.map((f) => [f.id, f])),
    [activeDemo.functions]
  );

  const inspectedFn =
    nodeMap.get(selectedFunctionId ?? '') ??
    nodeMap.get(activeStep?.activeFunctionId ?? '') ??
    activeDemo.functions[0];

  const maxDuration = useMemo(
    () => Math.max(1, ...activeDemo.functions.map((f) => f.avgDurationMs)),
    [activeDemo.functions]
  );

  const dataTransfers = useMemo(
    () => activeDemo.steps.filter((s) => s.dataFlow).map((s) => ({ step: s.stepIndex, ...s.dataFlow! })),
    [activeDemo.steps]
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5">
          <WorkspaceSubNav />
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
              Function Call Visualizer
            </h1>
            <StatusBadge tone="purple">{activeDemo.functions.length} Nodes</StatusBadge>
          </div>
          <p className="text-xs text-slate-400">
            Parent-child call hierarchy, animated execution path lines, data transfer payloads, and call-stack depth.
          </p>
        </div>
      </div>

      <ExecutionControlsBar />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        <div className="lg:col-span-8 h-[440px] lg:h-[540px] glass-panel rounded-2xl p-1.5">
          <SafeCanvas
            cameraPosition={[0, 1.5, 10.5]}
            cameraTarget={[0, 0.5, 0]}
            resetSignal={resetSignal}
            onResetCamera={() => setResetSignal((s) => s + 1)}
            overlayLabel="HIERARCHICAL CALL TREE  •  CRIMSON = ACTIVE CALL PATH"
          >
            <CyberEnvironment gridY={-2.3} />

            {activeDemo.edges.map((edge) => {
              const start = treePositions.get(edge.from);
              const end = treePositions.get(edge.to);
              if (!start || !end) return null;
              const isActiveFlow =
                activeStep?.dataFlow?.from === edge.from && activeStep?.dataFlow?.to === edge.to;
              const fromFn = nodeMap.get(edge.from);
              const toFn = nodeMap.get(edge.to);
              const inCurrentStack =
                fromFn &&
                toFn &&
                activeStep?.callStack.includes(fromFn.name) &&
                activeStep?.callStack.includes(toFn.name);

              return (
                <DataFlowCurve
                  key={edge.id}
                  start={start}
                  end={end}
                  color={inCurrentStack ? '#873CFF' : '#42A5FF'}
                  active={Boolean(isActiveFlow || inCurrentStack)}
                  showPacket={Boolean(isActiveFlow || inCurrentStack)}
                  arcHeight={0.35}
                />
              );
            })}

            {activeDemo.functions.map((fn) => {
              const p = treePositions.get(fn.id) ?? fn.position;
              const isActive = activeStep?.activeFunctionId === fn.id;
              const isInStack = activeStep?.callStack.includes(fn.name);
              const isSelected = inspectedFn?.id === fn.id;
              const color = isActive ? '#FF1744' : isInStack ? '#873CFF' : '#42A5FF';

              return (
                <group key={fn.id}>
                  <HoloNodeCrystal
                    position={p}
                    color={color}
                    active={isActive}
                    selected={isSelected}
                    shape={isActive ? 'crystal' : 'sphere'}
                    size={0.68}
                    onClick={() => setSelectedFunctionId(fn.id)}
                  />
                  <Html position={[p[0], p[1] + 0.72, p[2]]} center distanceFactor={11}>
                    <button
                      type="button"
                      onClick={() => setSelectedFunctionId(fn.id)}
                      className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] backdrop-blur-md cursor-pointer ${
                        isActive
                          ? 'border-[#FF1744] bg-[#FF1744]/25 text-white'
                          : isSelected
                            ? 'border-[#42A5FF] bg-[#42A5FF]/20 text-white'
                            : 'border-white/15 bg-[#050609]/85 text-slate-200'
                      }`}
                    >
                      {fn.name}() • {fn.avgDurationMs}ms
                    </button>
                  </Html>
                </group>
              );
            })}
          </SafeCanvas>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-4">
          <GlassCard className="p-4 rounded-2xl space-y-2.5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#FF1744]" />
              Active Call Stack
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(activeStep?.callStack ?? []).map((fnName, idx) => (
                <React.Fragment key={`${fnName}_${idx}`}>
                  <span
                    className={`rounded-full border px-3 py-1 font-mono text-xs ${
                      idx === (activeStep?.callStack.length ?? 1) - 1
                        ? 'border-[#FF1744]/50 bg-[#FF1744]/15 text-white'
                        : 'border-white/10 bg-white/[0.04] text-slate-300'
                    }`}
                  >
                    {fnName}()
                  </span>
                  {idx < (activeStep?.callStack.length ?? 1) - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-[#42A5FF]" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-4 rounded-2xl space-y-2.5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#42A5FF]" />
              Execution Duration by Function
            </span>
            <div className="space-y-2">
              {activeDemo.functions.map((fn) => {
                const pct = Math.round((fn.avgDurationMs / maxDuration) * 100);
                const isSel = inspectedFn?.id === fn.id;
                return (
                  <button
                    key={fn.id}
                    type="button"
                    onClick={() => setSelectedFunctionId(fn.id)}
                    className={`w-full text-left rounded-xl border p-2.5 transition cursor-pointer ${
                      isSel
                        ? 'border-[#42A5FF]/50 bg-[#42A5FF]/10'
                        : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20'
                    }`}
                  >
                    <div className="flex justify-between font-mono text-[11px] mb-1">
                      <span className="text-slate-200">{fn.name}()</span>
                      <span className="text-[#FF1744]">
                        {fn.avgDurationMs} ms ({fn.callCount}x)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#42A5FF] via-[#873CFF] to-[#FF1744]"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </GlassCard>

          <GlassCard className="p-4 rounded-2xl space-y-2 flex-1">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
              <GitBranch className="w-4 h-4 text-[#873CFF]" />
              Data Transfers ({dataTransfers.length})
            </span>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {dataTransfers.map((dt) => (
                <div
                  key={`${dt.step}_${dt.from}_${dt.to}`}
                  className={`rounded-xl border px-2.5 py-1.5 font-mono text-[11px] ${
                    dt.step === currentStepIndex
                      ? 'border-[#FF1744]/50 bg-[#FF1744]/15 text-white'
                      : 'border-white/[0.06] bg-white/[0.02] text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>
                      {nodeMap.get(dt.from)?.name ?? dt.from} →{' '}
                      {nodeMap.get(dt.to)?.name ?? dt.to}
                    </span>
                    <span className="text-[#42A5FF]">{dt.label}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">payload: {dt.payload}</div>
                </div>
              ))}
              {dataTransfers.length === 0 && (
                <p className="text-xs text-slate-500">No inter-function transfers in this trace.</p>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
