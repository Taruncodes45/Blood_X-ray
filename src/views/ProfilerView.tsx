import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Html, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Database,
  Gauge,
  ShieldAlert,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import { SafeCanvas } from '../components/three/SafeCanvas';
import { CyberEnvironment } from '../components/three/CyberEnvironment';
import { ExecutionControlsBar } from '../components/ui/ExecutionControlsBar';
import { GlassCard, StatusBadge } from '../components/ui/GlassCard';
import { useSimulation } from '../engine/useSimulation';

const Bar3D: React.FC<{
  x: number;
  height: number;
  color: string;
  label: string;
  valueLabel: string;
  active: boolean;
}> = ({ x, height, color, label, valueLabel, active }) => {
  const groupRef = useRef<THREE.Group>(null);
  const { reducedMotion } = useSimulation();

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const pulse = !reducedMotion && active ? 1 + Math.sin(clock.getElapsedTime() * 4) * 0.04 : 1;
    groupRef.current.scale.y = THREE.MathUtils.lerp(groupRef.current.scale.y, height * pulse, 0.14);
    groupRef.current.position.y = -1.6 + groupRef.current.scale.y / 2;
  });

  return (
    <group position={[x, 0, 0]}>
      <group ref={groupRef} position={[0, -1.6 + height / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.82, 1, 0.82]} />
          <meshPhysicalMaterial
            color={color}
            emissive={color}
            emissiveIntensity={active ? 0.85 : 0.35}
            transparent
            opacity={0.55}
            roughness={0.08}
            metalness={0.18}
            clearcoat={1}
            envMapIntensity={2.1}
          />
        </mesh>
        <mesh scale={1.01}>
          <boxGeometry args={[0.82, 1, 0.82]} />
          <meshBasicMaterial color={active ? '#ffd1dc' : '#e2e8f0'} wireframe transparent opacity={0.55} />
        </mesh>
        <mesh scale={[0.28, 0.92, 0.28]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      </group>
      <Html position={[0, -1.6 + height + 0.52, 0]} center distanceFactor={11}>
        <div className="pointer-events-none whitespace-nowrap rounded-full border border-white/15 bg-[#050609]/90 px-2.5 py-0.5 font-mono text-[9px] text-slate-200 text-center">
          <span className="text-[#42A5FF]">{label}()</span>{' '}
          <span className="text-[#FF1744]">{valueLabel}</span>
        </div>
      </Html>
    </group>
  );
};

const VerificationCrystal3D: React.FC<{ status: 'safe' | 'warning' | 'critical' }> = ({
  status,
}) => {
  const { reducedMotion } = useSimulation();
  const crystalRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const color = status === 'safe' ? '#10b981' : status === 'warning' ? '#f59e0b' : '#FF1744';

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (crystalRef.current) {
      crystalRef.current.rotation.y = t * 0.45;
      crystalRef.current.position.y = 0.1 + Math.sin(t * 1.4) * 0.08;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.35;
    }
  });

  return (
    <>
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ffffff" scale={[8, 2, 1]} position={[0, 5, -3]} />
        <Lightformer form="rect" intensity={2} color={color} scale={[6, 2, 1]} position={[4, -2, 3]} />
      </Environment>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 4]} intensity={2.2} color="#ffffff" />
      <pointLight position={[0, 0, 2.2]} intensity={2.4} color={color} distance={10} />

      <group ref={crystalRef} position={[0, 0.1, 0]}>
        <mesh>
          <octahedronGeometry args={[1.08, 0]} />
          <meshPhysicalMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.45}
            roughness={0.08}
            metalness={0.2}
            clearcoat={1}
            envMapIntensity={2.2}
            transparent
            opacity={0.78}
          />
        </mesh>
        <mesh scale={1.015}>
          <octahedronGeometry args={[1.08, 0]} />
          <meshBasicMaterial color="#e2e8f0" wireframe transparent opacity={0.55} />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.4, 0]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      </group>

      <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.25, 0]}>
        <torusGeometry args={[1.65, 0.032, 14, 64]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.14} envMapIntensity={2.3} />
      </mesh>
      <mesh position={[0, -1.35, 0]}>
        <cylinderGeometry args={[1.35, 1.55, 0.12, 48]} />
        <meshStandardMaterial color="#161b26" metalness={0.9} roughness={0.2} envMapIntensity={2} />
      </mesh>
    </>
  );
};

export const ProfilerView: React.FC = () => {
  const { activeDemo, currentStepIndex, memoryBlocks, setActivePage } = useSimulation();
  const [resetSignal, setResetSignal] = useState(0);
  const [clientFps, setClientFps] = useState<number>(60);

  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      frames++;
      if (now - last >= 1000) {
        setClientFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const steps = activeDemo.steps;
  const currentStep = steps[currentStepIndex];

  const stats = useMemo(() => {
    const peakCpu = Math.max(0, ...steps.map((s) => s.cpuPct));
    const peakHeap = Math.max(0, ...steps.map((s) => s.heapBytes));
    const allocEvents = steps.reduce(
      (sum, s) => sum + s.memoryEvents.filter((e) => e.type === 'alloc').length,
      0
    );
    const slowestFn = [...activeDemo.functions].sort(
      (a, b) => b.avgDurationMs - a.avgDurationMs
    )[0];
    return { peakCpu, peakHeap, allocEvents, slowestFn };
  }, [steps, activeDemo.functions]);

  const maxFnDuration = useMemo(
    () => Math.max(1, ...activeDemo.functions.map((f) => f.avgDurationMs)),
    [activeDemo.functions]
  );

  const { cpuPath, heapPath } = useMemo(() => {
    const w = 340;
    const h = 100;
    const n = Math.max(2, steps.length);
    const maxHeap = Math.max(128, stats.peakHeap);

    const cpuPts = steps.map((s, i) => {
      const x = (i / (n - 1)) * w;
      const y = h - (s.cpuPct / 100) * (h - 12) - 6;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const heapPts = steps.map((s, i) => {
      const x = (i / (n - 1)) * w;
      const y = h - (s.heapBytes / maxHeap) * (h - 12) - 6;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return { cpuPath: cpuPts.join(' '), heapPath: heapPts.join(' ') };
  }, [steps, stats.peakHeap]);

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
              Performance Lab & Verification Core
            </h1>
            <StatusBadge tone="purple">SIMULATED TRACE TELEMETRY</StatusBadge>
            <StatusBadge tone="safe">RENDER FPS: {clientFps}</StatusBadge>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            CPU utilization, heap footprint, bottleneck profiling, and crystalline safety verification for{' '}
            <span className="text-[#42A5FF]">{activeDemo.title}</span>.
          </p>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>PEAK CPU (SIM)</span>
            <Cpu className="w-4 h-4 text-[#FF1744]" />
          </div>
          <p className="font-display text-2xl font-bold text-white mt-1">{stats.peakCpu}%</p>
          <p className="font-mono text-[10px] text-slate-400 mt-0.5">
            Current: {currentStep?.cpuPct ?? 0}%
          </p>
        </GlassCard>

        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>PEAK HEAP (SIM)</span>
            <Database className="w-4 h-4 text-[#873CFF]" />
          </div>
          <p className="font-display text-2xl font-bold text-white mt-1">{stats.peakHeap} B</p>
          <p className="font-mono text-[10px] text-slate-400 mt-0.5">
            Live Blocks: {memoryBlocks.filter((b) => b.state !== 'released').length}
          </p>
        </GlassCard>

        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>TOTAL DURATION</span>
            <Timer className="w-4 h-4 text-[#42A5FF]" />
          </div>
          <p className="font-display text-2xl font-bold text-white mt-1">
            {activeDemo.estimatedDurationMs} ms
          </p>
          <p className="font-mono text-[10px] text-slate-400 mt-0.5">
            At step: {currentStep?.durationMs ?? 0} ms
          </p>
        </GlassCard>

        <GlassCard className="p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>ALLOCATIONS</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-display text-2xl font-bold text-white mt-1">{stats.allocEvents}</p>
          <p className="font-mono text-[10px] text-slate-400 mt-0.5">Across {steps.length} steps</p>
        </GlassCard>

        <GlassCard className="p-3.5 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>RENDER FPS (LIVE)</span>
            <Gauge className="w-4 h-4 text-[#42A5FF]" />
          </div>
          <p className="font-display text-2xl font-bold text-emerald-400 mt-1">{clientFps} FPS</p>
          <p className="font-mono text-[10px] text-slate-400 mt-0.5">Browser rAF metric</p>
        </GlassCard>
      </div>

      <ExecutionControlsBar compact />

      {/* 3D Bar Graph + CPU/Heap Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 h-[380px] lg:h-[420px] glass-panel rounded-2xl p-1.5">
          <SafeCanvas
            cameraPosition={[0, 2.8, 9.2]}
            cameraTarget={[0, 0.2, 0]}
            resetSignal={resetSignal}
            onResetCamera={() => setResetSignal((s) => s + 1)}
            overlayLabel="3D FUNCTION DURATION GRAPH (MS)"
          >
            <CyberEnvironment gridY={-1.65} />
            {activeDemo.functions.map((fn, idx) => {
              const spacing = 1.65;
              const x = -((activeDemo.functions.length - 1) * spacing) / 2 + idx * spacing;
              const h = Math.max(0.6, (fn.avgDurationMs / maxFnDuration) * 3.4);
              const isHot = stats.slowestFn?.id === fn.id;
              const isActive = currentStep?.activeFunctionId === fn.id;
              const color = isActive ? '#FF1744' : isHot ? '#873CFF' : '#42A5FF';
              return (
                <Bar3D
                  key={fn.id}
                  x={x}
                  height={h}
                  color={color}
                  label={fn.name}
                  valueLabel={`${fn.avgDurationMs}ms`}
                  active={isActive || isHot}
                />
              );
            })}
          </SafeCanvas>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4">
          <GlassCard className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white">
                CPU & Heap Timeline (Simulated)
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                Crimson = CPU % • Violet = Heap B
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div className="rounded-xl bg-[#050609]/90 border border-white/[0.06] p-3">
                <div className="flex justify-between font-mono text-[10px] text-[#FF1744] mb-1">
                  <span>CPU UTILIZATION (%)</span>
                  <span>{currentStep?.cpuPct ?? 0}%</span>
                </div>
                <svg viewBox="0 0 340 100" className="w-full h-20 overflow-visible">
                  <polyline
                    fill="none"
                    stroke="#FF1744"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    points={cpuPath}
                  />
                </svg>
              </div>

              <div className="rounded-xl bg-[#050609]/90 border border-white/[0.06] p-3">
                <div className="flex justify-between font-mono text-[10px] text-[#873CFF] mb-1">
                  <span>HEAP FOOTPRINT (BYTES)</span>
                  <span>{currentStep?.heapBytes ?? 0} B</span>
                </div>
                <svg viewBox="0 0 340 100" className="w-full h-20 overflow-visible">
                  <polyline
                    fill="none"
                    stroke="#873CFF"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    points={heapPath}
                  />
                </svg>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-4 space-y-2.5 flex-1">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Bottleneck Insights
            </span>
            {stats.slowestFn && (
              <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs">
                <p className="font-semibold text-amber-200">
                  Primary Hotspot: {stats.slowestFn.name}() ({stats.slowestFn.avgDurationMs} ms)
                </p>
                <p className="text-slate-300 mt-1 text-[11px] leading-relaxed">
                  {stats.slowestFn.description}
                </p>
              </div>
            )}
          </GlassCard>
        </div>
      </div>

      {/* VERIFICATION CORE SECTION */}
      <GlassCard className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-4 h-[220px] rounded-2xl overflow-hidden border border-white/[0.07] bg-[#050609]">
          <SafeCanvas
            cameraPosition={[0, 0.5, 4.4]}
            cameraTarget={[0, 0, 0]}
            enablePan={false}
            enableZoom={false}
            autoRotate
            overlayLabel="VERIFICATION CRYSTAL"
          >
            <VerificationCrystal3D status={activeDemo.safetyStatus} />
          </SafeCanvas>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              {activeDemo.safetyStatus === 'safe' ? (
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
              ) : (
                <ShieldAlert className="w-6 h-6 text-[#FF1744]" />
              )}
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Verification Core Audit
                </h2>
                <p className="text-xs text-slate-400">
                  Continuous static & trace verification across memory, types, and execution bounds.
                </p>
              </div>
            </div>

            <StatusBadge
              tone={
                activeDemo.safetyStatus === 'safe'
                  ? 'safe'
                  : activeDemo.safetyStatus === 'warning'
                    ? 'warning'
                    : 'critical'
              }
            >
              {activeDemo.safetyStatus === 'safe' ? 'VERIFIED SAFE' : activeDemo.safetyStatus}
            </StatusBadge>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <span className="text-slate-500 font-mono text-[10px]">MEMORY SAFETY</span>
              <p className="font-semibold text-white mt-1">
                {activeDemo.safetyStatus === 'safe' ? 'Passed' : 'Attention Required'}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <span className="text-slate-500 font-mono text-[10px]">TYPE SAFETY</span>
              <p className="font-semibold text-emerald-400 mt-1">Verified</p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <span className="text-slate-500 font-mono text-[10px]">EXECUTION STATUS</span>
              <p className="font-semibold text-[#42A5FF] mt-1">Deterministic</p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <span className="text-slate-500 font-mono text-[10px]">POTENTIAL ISSUES</span>
              <p className="font-semibold text-white mt-1">{activeDemo.diagnostics.length} Item(s)</p>
            </div>
          </div>

          <div className="space-y-1.5">
            {activeDemo.diagnostics.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2 text-slate-200">
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${
                      d.severity === 'error'
                        ? 'text-[#FF1744]'
                        : d.severity === 'warn'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }`}
                  />
                  {d.title} — <span className="text-slate-400">{d.detail}</span>
                </span>
                <span className="font-mono text-[10px] text-slate-500 shrink-0">L{d.line}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActivePage('memory')}
              className="rounded-full border border-[#873CFF]/40 bg-[#873CFF]/15 hover:bg-[#873CFF]/25 px-4 py-1.5 text-xs font-semibold text-purple-200 cursor-pointer"
            >
              Inspect Memory X-Ray
            </button>
            <button
              type="button"
              onClick={() => setActivePage('studio')}
              className="rounded-full border border-white/10 bg-white/[0.04] hover:bg-white/[0.09] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Open in Code Studio
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
