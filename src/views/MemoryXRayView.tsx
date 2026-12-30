import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AlertTriangle, CheckCircle2, Cpu, Database, Layers, ShieldAlert } from 'lucide-react';
import { SafeCanvas } from '../components/three/SafeCanvas';
import { CyberEnvironment } from '../components/three/CyberEnvironment';
import { DataFlowCurve } from '../components/three/DataFlowCurve';
import { ExecutionControlsBar } from '../components/ui/ExecutionControlsBar';
import { GlassCard, StatusBadge } from '../components/ui/GlassCard';
import { WorkspaceSubNav } from '../components/ui/WorkspaceSubNav';
import { useSimulation } from '../engine/useSimulation';
import type { MemoryBlock, MemoryState } from '../engine/types';

function getBlockColor(state: MemoryState, region: 'stack' | 'heap'): string {
  if (state === 'active') return '#FF1744';
  if (state === 'unsafe') return '#FF1744';
  if (state === 'leaked') return '#f59e0b';
  if (state === 'released') return '#334155';
  return region === 'stack' ? '#42A5FF' : '#873CFF';
}

const MemoryBlock3D: React.FC<{
  block: MemoryBlock;
  position: [number, number, number];
  selected: boolean;
  onSelect: (id: string) => void;
}> = ({ block, position, selected, onSelect }) => {
  const { reducedMotion } = useSimulation();
  const groupRef = useRef<THREE.Group>(null);
  const color = getBlockColor(block.state, block.region);
  const isReleased = block.state === 'released';
  const isActive = block.state === 'active';
  const isDanger = block.state === 'leaked' || block.state === 'unsafe';

  const sizeScale = useMemo(() => {
    if (block.region === 'stack') return [1.7, 0.44, 1.08] as [number, number, number];
    const s = Math.min(1.38, 0.72 + Math.log2(Math.max(16, block.sizeBytes)) * 0.075);
    return [s, s * 0.84, s] as [number, number, number];
  }, [block.region, block.sizeBytes]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    if (!reducedMotion && block.region === 'heap' && !isReleased) {
      groupRef.current.rotation.y = Math.sin(t * 0.55 + position[0]) * 0.14;
      groupRef.current.position.y = Math.sin(t * 1.2 + position[2]) * 0.05;
    }
    const targetScale = selected ? 1.12 : isActive ? 1.08 : 1;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
  });

  return (
    <group position={position}>
      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(block.id);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Translucent Glass Memory Slab / Crystal */}
        <mesh scale={sizeScale}>
          {block.region === 'stack' ? (
            <boxGeometry args={[1, 1, 1]} />
          ) : (
            <icosahedronGeometry args={[0.64, 0]} />
          )}
          <meshPhysicalMaterial
            color={color}
            emissive={color}
            emissiveIntensity={isReleased ? 0.04 : isActive ? 0.95 : isDanger ? 0.8 : 0.42}
            transparent
            opacity={isReleased ? 0.12 : 0.48}
            roughness={0.08}
            metalness={0.18}
            clearcoat={1}
            envMapIntensity={2.1}
          />
        </mesh>

        {/* Crisp Specular Edge Highlight */}
        <mesh scale={[sizeScale[0] * 1.01, sizeScale[1] * 1.01, sizeScale[2] * 1.01]}>
          {block.region === 'stack' ? (
            <boxGeometry args={[1, 1, 1]} />
          ) : (
            <icosahedronGeometry args={[0.64, 0]} />
          )}
          <meshBasicMaterial
            color={isActive ? '#ffd1dc' : isDanger ? '#fde68a' : '#e2e8f0'}
            wireframe
            transparent
            opacity={isReleased ? 0.14 : 0.65}
          />
        </mesh>

        {/* Inner Core */}
        {!isReleased && (
          <mesh scale={[sizeScale[0] * 0.32, sizeScale[1] * 0.32, sizeScale[2] * 0.32]}>
            <octahedronGeometry args={[0.6, 0]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
        )}
      </group>

      {!isReleased && (
        <Html position={[0, block.region === 'stack' ? 0.44 : 0.82, 0]} center distanceFactor={11}>
          <button
            type="button"
            onClick={() => onSelect(block.id)}
            className={`whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[9px] backdrop-blur-md cursor-pointer transition ${
              selected
                ? 'border-white bg-[#050609]/95 text-white'
                : isDanger
                  ? 'border-amber-400 bg-rose-950/90 text-amber-200'
                  : isActive
                    ? 'border-[#FF1744] bg-[#FF1744]/25 text-white'
                    : 'border-white/15 bg-[#050609]/85 text-slate-200'
            }`}
          >
            {block.label}
          </button>
        </Html>
      )}
    </group>
  );
};

export const MemoryXRayView: React.FC = () => {
  const {
    activeDemo,
    memoryBlocks,
    selectedMemoryId,
    setSelectedMemoryId,
    currentStepIndex,
    loadDemo,
  } = useSimulation();
  const [resetSignal, setResetSignal] = useState(0);
  const [regionFilter, setRegionFilter] = useState<'all' | 'stack' | 'heap'>('all');

  const stackBlocks = useMemo(() => memoryBlocks.filter((b) => b.region === 'stack'), [memoryBlocks]);
  const heapBlocks = useMemo(() => memoryBlocks.filter((b) => b.region === 'heap'), [memoryBlocks]);

  const blockPositions = useMemo(() => {
    const posMap = new Map<string, [number, number, number]>();
    stackBlocks.forEach((b, idx) => {
      posMap.set(b.id, [-3.3, -1.0 + idx * 0.88, 0]);
    });
    heapBlocks.forEach((b, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 1.8 + col * 2.1;
      const y = -0.6 + row * 1.35;
      const z = col === 0 ? -0.9 + row * 0.45 : 0.9 - row * 0.45;
      posMap.set(b.id, [x, y, z]);
    });
    return posMap;
  }, [stackBlocks, heapBlocks]);

  const activeStep = activeDemo.steps[currentStepIndex];
  const leakedBlocks = memoryBlocks.filter((b) => b.state === 'leaked');
  const unsafeBlocks = memoryBlocks.filter((b) => b.state === 'unsafe');
  const activeHeapBytes = heapBlocks
    .filter((b) => b.state !== 'released')
    .reduce((acc, b) => acc + b.sizeBytes, 0);
  const activeStackBytes = stackBlocks
    .filter((b) => b.state !== 'released')
    .reduce((acc, b) => acc + b.sizeBytes, 0);

  const selectedBlock =
    memoryBlocks.find((b) => b.id === selectedMemoryId) ??
    memoryBlocks.find((b) => b.state === 'active') ??
    memoryBlocks[0];

  const visibleList = memoryBlocks.filter(
    (b) => regionFilter === 'all' || b.region === regionFilter
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5">
          <WorkspaceSubNav />
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
              Memory X-Ray Visualizer
            </h1>
            <StatusBadge
              tone={
                unsafeBlocks.length > 0
                  ? 'critical'
                  : leakedBlocks.length > 0
                    ? 'warning'
                    : 'safe'
              }
              pulse={unsafeBlocks.length > 0 || leakedBlocks.length > 0}
            >
              {unsafeBlocks.length > 0
                ? 'Memory Fault Detected'
                : leakedBlocks.length > 0
                  ? `${leakedBlocks.length} Leak(s) Flagged`
                  : 'Memory Integrity Safe'}
            </StatusBadge>
          </div>
          <p className="text-xs text-slate-400">
            Blue/Violet = Allocated • Crimson = Active • Faded = Released • Amber = Leak
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadDemo('stack-heap')}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-mono cursor-pointer transition ${
              activeDemo.id === 'stack-heap'
                ? 'border-[#42A5FF] bg-[#42A5FF]/15 text-white'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
            }`}
          >
            Stack & Heap Demo
          </button>
          <button
            type="button"
            onClick={() => loadDemo('memory-leak')}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-mono cursor-pointer transition ${
              activeDemo.id === 'memory-leak'
                ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
            }`}
          >
            Leak Simulation
          </button>
          <button
            type="button"
            onClick={() => loadDemo('safe-vs-unsafe')}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-mono cursor-pointer transition ${
              activeDemo.id === 'safe-vs-unsafe'
                ? 'border-[#FF1744] bg-[#FF1744]/15 text-white'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
            }`}
          >
            Safe vs Unsafe
          </button>
        </div>
      </div>

      <ExecutionControlsBar />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        <div className="lg:col-span-8 h-[440px] lg:h-[540px] glass-panel rounded-2xl p-1.5">
          <SafeCanvas
            cameraPosition={[0.2, 2.8, 10.6]}
            cameraTarget={[0.2, 0.5, 0]}
            resetSignal={resetSignal}
            onResetCamera={() => setResetSignal((s) => s + 1)}
            overlayLabel="LEFT: STACK (LIFO)  |  RIGHT: HEAP CRYSTALS"
          >
            <CyberEnvironment gridY={-2.0} />

            {/* Metallic Zone Pedestals */}
            <mesh position={[-3.3, -1.9, 0]}>
              <cylinderGeometry args={[1.45, 1.65, 0.14, 48]} />
              <meshStandardMaterial color="#161b26" metalness={0.9} roughness={0.2} envMapIntensity={2} />
            </mesh>
            <mesh position={[2.8, -1.9, 0]}>
              <cylinderGeometry args={[2.35, 2.6, 0.12, 48]} />
              <meshStandardMaterial color="#121622" metalness={0.9} roughness={0.22} envMapIntensity={2} />
            </mesh>

            <Html position={[-3.3, -1.75, 0]} center distanceFactor={12}>
              <div className="pointer-events-none whitespace-nowrap rounded-full border border-[#42A5FF]/40 bg-[#050609]/90 px-3 py-0.5 font-mono text-[10px] font-semibold text-[#42A5FF]">
                STACK (LIFO) • {activeStackBytes} B
              </div>
            </Html>
            <Html position={[2.8, -1.75, 0]} center distanceFactor={12}>
              <div className="pointer-events-none whitespace-nowrap rounded-full border border-[#873CFF]/40 bg-[#050609]/90 px-3 py-0.5 font-mono text-[10px] font-semibold text-[#a78bfa]">
                MANAGED HEAP • {activeHeapBytes} B
              </div>
            </Html>

            {memoryBlocks.map((b) => {
              if (!b.pointerTo || b.state === 'released') return null;
              const start = blockPositions.get(b.id);
              const end = blockPositions.get(b.pointerTo);
              const target = memoryBlocks.find((x) => x.id === b.pointerTo);
              if (!start || !end) return null;
              const isTargetDanger = target?.state === 'unsafe' || target?.state === 'leaked';
              return (
                <DataFlowCurve
                  key={`ptr_${b.id}_${b.pointerTo}`}
                  start={start}
                  end={end}
                  color={isTargetDanger ? '#FF1744' : '#42A5FF'}
                  active={b.state === 'active' || target?.state === 'active' || isTargetDanger}
                  showPacket
                  packetColor={isTargetDanger ? '#FF1744' : '#873CFF'}
                  arcHeight={1.1}
                />
              );
            })}

            {memoryBlocks.map((block) => {
              const pos = blockPositions.get(block.id);
              if (!pos) return null;
              return (
                <MemoryBlock3D
                  key={block.id}
                  block={block}
                  position={pos}
                  selected={selectedBlock?.id === block.id}
                  onSelect={(id) => setSelectedMemoryId(id)}
                />
              );
            })}
          </SafeCanvas>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-4">
          <GlassCard
            variant={unsafeBlocks.length > 0 || leakedBlocks.length > 0 ? 'crimson' : 'default'}
            className="p-4 rounded-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
                {unsafeBlocks.length > 0 ? (
                  <ShieldAlert className="w-4 h-4 text-[#FF1744]" />
                ) : leakedBlocks.length > 0 ? (
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                )}
                Safety & Leak Detector
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                Step {currentStepIndex + 1}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-[#050609]/85 border border-white/[0.06] p-2.5">
                <p className="font-mono text-[9px] text-slate-400">STACK</p>
                <p className="font-mono text-sm font-bold text-[#42A5FF]">{activeStackBytes} B</p>
              </div>
              <div className="rounded-xl bg-[#050609]/85 border border-white/[0.06] p-2.5">
                <p className="font-mono text-[9px] text-slate-400">HEAP LIVE</p>
                <p className="font-mono text-sm font-bold text-[#873CFF]">{activeHeapBytes} B</p>
              </div>
              <div className="rounded-xl bg-[#050609]/85 border border-white/[0.06] p-2.5">
                <p className="font-mono text-[9px] text-slate-400">LEAKS/FAULTS</p>
                <p
                  className={`font-mono text-sm font-bold ${
                    leakedBlocks.length + unsafeBlocks.length > 0
                      ? 'text-[#FF1744]'
                      : 'text-emerald-400'
                  }`}
                >
                  {leakedBlocks.length + unsafeBlocks.length}
                </p>
              </div>
            </div>

            {unsafeBlocks.length > 0 && (
              <div className="rounded-xl border border-[#FF1744]/40 bg-[#FF1744]/10 p-2.5 text-xs text-rose-200">
                <strong>CRITICAL:</strong> Use-After-Free detected on{' '}
                <code className="font-mono">{unsafeBlocks[0].address}</code> ({unsafeBlocks[0].label}).
              </div>
            )}
            {leakedBlocks.length > 0 && (
              <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                <strong>LEAK ALERT:</strong> {leakedBlocks.length} orphaned heap block(s) totaling{' '}
                {leakedBlocks.reduce((s, b) => s + b.sizeBytes, 0)} B remain unfreed.
              </div>
            )}
          </GlassCard>

          <GlassCard className="p-4 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-[#873CFF]" />
                Selected Allocation
              </span>
              {selectedBlock && (
                <StatusBadge
                  tone={
                    selectedBlock.state === 'active'
                      ? 'crimson'
                      : selectedBlock.state === 'leaked'
                        ? 'warning'
                        : selectedBlock.state === 'unsafe'
                          ? 'critical'
                          : selectedBlock.state === 'released'
                            ? 'purple'
                            : 'cyan'
                  }
                >
                  {selectedBlock.state}
                </StatusBadge>
              )}
            </div>

            {selectedBlock ? (
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-400">Label:</span>
                  <span className="text-white font-semibold">{selectedBlock.label}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Address:</span>
                  <span className="text-[#42A5FF]">{selectedBlock.address}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Region / Size:</span>
                  <span className="text-[#a78bfa]">
                    {selectedBlock.region.toUpperCase()} • {selectedBlock.sizeBytes} B
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Owner Fn:</span>
                  <span className="text-slate-200">{selectedBlock.ownerFn}()</span>
                </div>
                <div className="rounded-xl bg-[#050609]/90 border border-white/[0.06] px-2.5 py-1.5 text-[11px] text-emerald-300 break-all">
                  val: {selectedBlock.valuePreview}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Click Start or Step to allocate memory blocks.
              </p>
            )}
          </GlassCard>

          <GlassCard className="p-4 rounded-2xl flex-1 flex flex-col gap-2 min-h-[180px]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#42A5FF]" />
                Allocations ({visibleList.length})
              </span>
              <div className="flex gap-1">
                {(['all', 'stack', 'heap'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRegionFilter(r)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase cursor-pointer ${
                      regionFilter === r
                        ? 'bg-[#42A5FF]/20 text-white border border-[#42A5FF]/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
              {visibleList.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedMemoryId(b.id)}
                  className={`w-full flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-left text-[11px] font-mono transition cursor-pointer ${
                    selectedBlock?.id === b.id
                      ? 'border-[#42A5FF]/50 bg-[#42A5FF]/12 text-white'
                      : 'border-white/[0.06] bg-white/[0.02] text-slate-300 hover:border-white/20'
                  }`}
                >
                  <span className="truncate max-w-[140px]">
                    <span className={b.region === 'stack' ? 'text-[#42A5FF]' : 'text-[#873CFF]'}>
                      [{b.region[0].toUpperCase()}]
                    </span>{' '}
                    {b.label}
                  </span>
                  <span className="text-slate-400 shrink-0">{b.address}</span>
                </button>
              ))}
              {visibleList.length === 0 && (
                <div className="text-xs text-slate-500 py-4 text-center flex items-center justify-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>No blocks at step {activeStep?.stepIndex ?? 0}</span>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
