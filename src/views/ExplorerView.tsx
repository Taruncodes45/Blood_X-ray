import React, { useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import { Code2, Filter, Layers, Play, Search, Sparkles } from 'lucide-react';
import { SafeCanvas } from '../components/three/SafeCanvas';
import { CyberEnvironment } from '../components/three/CyberEnvironment';
import { DataFlowCurve } from '../components/three/DataFlowCurve';
import { HoloNodeCrystal } from '../components/three/HolographicPrimitives';
import { GlassCard, StatusBadge } from '../components/ui/GlassCard';
import { WorkspaceSubNav } from '../components/ui/WorkspaceSubNav';
import { useSimulation } from '../engine/useSimulation';
import type { FunctionNode, ProgramLayer } from '../engine/types';

const LAYER_COLORS: Record<ProgramLayer, string> = {
  core: '#FF1744',
  memory: '#873CFF',
  runtime: '#42A5FF',
  io: '#c084fc',
};

const FunctionNode3D: React.FC<{
  node: FunctionNode;
  isSelected: boolean;
  isActiveStep: boolean;
  dimmed: boolean;
  onSelect: (id: string) => void;
}> = ({ node, isSelected, isActiveStep, dimmed, onSelect }) => {
  const color = isActiveStep ? '#FF1744' : LAYER_COLORS[node.layer];
  const shape = node.layer === 'core' ? 'crystal' : node.layer === 'memory' ? 'cube' : 'sphere';

  return (
    <group>
      <HoloNodeCrystal
        position={node.position}
        color={color}
        active={isActiveStep}
        selected={isSelected}
        dimmed={dimmed}
        shape={shape}
        size={0.68}
        onClick={() => onSelect(node.id)}
      />

      <Html position={[node.position[0], node.position[1] + 0.78, node.position[2]]} center distanceFactor={11}>
        <button
          type="button"
          onClick={() => onSelect(node.id)}
          className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] backdrop-blur-md transition cursor-pointer ${
            isActiveStep
              ? 'border-[#FF1744] bg-[#FF1744]/25 text-white shadow-[0_0_14px_rgba(255,23,68,0.5)]'
              : isSelected
                ? 'border-[#42A5FF] bg-[#42A5FF]/20 text-white'
                : 'border-white/15 bg-[#050609]/85 text-slate-300 hover:border-white/35'
          } ${dimmed ? 'opacity-30' : 'opacity-100'}`}
        >
          {node.name}()
        </button>
      </Html>
    </group>
  );
};

export const ExplorerView: React.FC = () => {
  const {
    activeDemo,
    currentStepIndex,
    setCurrentStepIndex,
    selectedFunctionId,
    setSelectedFunctionId,
    setActivePage,
    startExecution,
    isPlaying,
  } = useSimulation();

  const [layerFilter, setLayerFilter] = useState<'all' | ProgramLayer>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [resetSignal, setResetSignal] = useState(0);

  const activeStep = activeDemo.steps[currentStepIndex];
  const nodeMap = useMemo(
    () => new Map(activeDemo.functions.map((f) => [f.id, f])),
    [activeDemo.functions]
  );

  const filteredIds = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return new Set(
      activeDemo.functions
        .filter((f) => {
          const layerOk = layerFilter === 'all' || f.layer === layerFilter;
          const queryOk = !q || f.name.toLowerCase().includes(q) || f.module.toLowerCase().includes(q);
          return layerOk && queryOk;
        })
        .map((f) => f.id)
    );
  }, [activeDemo.functions, layerFilter, searchTerm]);

  const selectedNode =
    nodeMap.get(selectedFunctionId ?? '') ??
    nodeMap.get(activeStep?.activeFunctionId ?? '') ??
    activeDemo.functions[0];

  const incomingEdges = useMemo(
    () => activeDemo.edges.filter((e) => e.to === selectedNode?.id),
    [activeDemo.edges, selectedNode]
  );
  const outgoingEdges = useMemo(
    () => activeDemo.edges.filter((e) => e.from === selectedNode?.id),
    [activeDemo.edges, selectedNode]
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5">
          <WorkspaceSubNav />
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
              3D Program Explorer
            </h1>
            <StatusBadge tone="cyan">{activeDemo.title}</StatusBadge>
          </div>
          <p className="text-xs text-slate-400">
            Orbit, pan, zoom, and inspect holographic function crystals and execution pathways.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter functions..."
              className="rounded-full border border-white/10 bg-[#10131A] pl-8 pr-3.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-[#42A5FF] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-full glass-pill p-1">
            <Filter className="w-3.5 h-3.5 text-slate-400 mx-1.5" />
            {(['all', 'core', 'memory', 'runtime', 'io'] as const).map((layer) => (
              <button
                key={layer}
                type="button"
                onClick={() => setLayerFilter(layer)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-mono uppercase transition cursor-pointer ${
                  layerFilter === layer
                    ? 'bg-[#FF1744]/20 text-white border border-[#FF1744]/45'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {layer}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (!isPlaying) startExecution();
            }}
            className="inline-flex items-center gap-1.5 rounded-full btn-crimson-glow px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Animate Trace
          </button>
        </div>
      </div>

      {/* Main 3D Stage + Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-[520px]">
        <div className="lg:col-span-8 xl:col-span-9 h-[460px] lg:h-[560px] glass-panel rounded-2xl p-1.5">
          <SafeCanvas
            cameraPosition={[0, 3.6, 10.2]}
            cameraTarget={[0, 0.7, 0]}
            resetSignal={resetSignal}
            onResetCamera={() => setResetSignal((s) => s + 1)}
            overlayLabel="DRAG: ORBIT • RIGHT-DRAG: PAN • SCROLL: ZOOM"
          >
            <CyberEnvironment gridY={-2.0} />

            {activeDemo.edges.map((edge) => {
              const fromNode = nodeMap.get(edge.from);
              const toNode = nodeMap.get(edge.to);
              if (!fromNode || !toNode) return null;
              const isFlowActive =
                activeStep?.dataFlow?.from === edge.from && activeStep?.dataFlow?.to === edge.to;

              return (
                <DataFlowCurve
                  key={edge.id}
                  start={fromNode.position}
                  end={toNode.position}
                  color="#42A5FF"
                  active={isFlowActive}
                  showPacket={isFlowActive || selectedNode?.id === edge.from}
                  arcHeight={0.75}
                />
              );
            })}

            {activeDemo.functions.map((fn) => (
              <FunctionNode3D
                key={fn.id}
                node={fn}
                isSelected={selectedNode?.id === fn.id}
                isActiveStep={activeStep?.activeFunctionId === fn.id}
                dimmed={!filteredIds.has(fn.id)}
                onSelect={(id) => setSelectedFunctionId(id)}
              />
            ))}
          </SafeCanvas>
        </div>

        {/* Detailed Component Inspector */}
        <GlassCard className="lg:col-span-4 xl:col-span-3 p-4 rounded-2xl flex flex-col justify-between gap-4">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-white/[0.08] pb-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    {selectedNode.module} • {selectedNode.layer}
                  </span>
                  <h2 className="font-display text-lg font-bold text-white mt-0.5">
                    {selectedNode.name}()
                  </h2>
                </div>
                <StatusBadge tone="purple">{selectedNode.layer}</StatusBadge>
              </div>

              <div className="rounded-xl bg-[#050609]/90 border border-white/[0.07] p-2.5 font-mono text-[11px] text-[#42A5FF] overflow-x-auto">
                {selectedNode.signature}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{selectedNode.description}</p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-2.5">
                  <p className="font-mono text-[10px] text-slate-400">AVG DURATION</p>
                  <p className="font-mono text-sm font-semibold text-[#FF1744] mt-0.5">
                    {selectedNode.avgDurationMs} ms
                  </p>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-2.5">
                  <p className="font-mono text-[10px] text-slate-400">CODE RANGE</p>
                  <p className="font-mono text-sm font-semibold text-[#42A5FF] mt-0.5">
                    L{selectedNode.codeRange[0]}–L{selectedNode.codeRange[1]}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3 h-3 text-[#873CFF]" />
                  Connections ({incomingEdges.length} in / {outgoingEdges.length} out)
                </p>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {incomingEdges.map((e) => (
                    <div
                      key={e.id}
                      className="flex items-center justify-between rounded-lg bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-mono"
                    >
                      <span className="text-slate-400">← {nodeMap.get(e.from)?.name}</span>
                      <span className="text-[#42A5FF]">{e.label}</span>
                    </div>
                  ))}
                  {outgoingEdges.map((e) => (
                    <div
                      key={e.id}
                      className="flex items-center justify-between rounded-lg bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-mono"
                    >
                      <span className="text-slate-200">→ {nodeMap.get(e.to)?.name}</span>
                      <span className="text-[#a78bfa]">{e.label}</span>
                    </div>
                  ))}
                  {incomingEdges.length === 0 && outgoingEdges.length === 0 && (
                    <p className="text-[11px] text-slate-500">Isolated entry or leaf node.</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400">Select any 3D node to inspect details.</div>
          )}

          <div className="pt-3 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={() => setActivePage('studio')}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-[#42A5FF]/35 bg-[#42A5FF]/12 hover:bg-[#42A5FF]/22 py-2 text-xs font-semibold text-white cursor-pointer transition"
            >
              <Code2 className="w-3.5 h-3.5 text-[#42A5FF]" />
              Inspect Source in Studio
            </button>
          </div>
        </GlassCard>
      </div>

      {/* Execution Sequence Strip */}
      <GlassCard className="p-3.5 rounded-2xl">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#FF1744]" />
            Execution Sequence ({activeDemo.steps.length} Steps)
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            Click any step to focus crystal node
          </span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {activeDemo.steps.map((step) => {
            const fn = nodeMap.get(step.activeFunctionId);
            const isCurrent = step.stepIndex === currentStepIndex;
            return (
              <button
                key={step.stepIndex}
                type="button"
                onClick={() => {
                  setCurrentStepIndex(step.stepIndex);
                  setSelectedFunctionId(step.activeFunctionId);
                }}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-left transition cursor-pointer ${
                  isCurrent
                    ? 'border-[#FF1744]/55 bg-[#FF1744]/15 text-white'
                    : 'border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-white'
                }`}
              >
                <div className="font-mono text-[10px] text-[#42A5FF]">
                  #{step.stepIndex + 1} • {fn?.name ?? 'fn'}()
                </div>
                <div className="font-mono text-[11px] truncate max-w-[190px]">
                  {step.instruction}
                </div>
              </button>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};
