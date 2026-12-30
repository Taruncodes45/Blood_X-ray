import React, { Component, useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { RotateCcw } from 'lucide-react';
import { useSimulation } from '../../engine/useSimulation';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallbackTitle?: string },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-rose-500/30 bg-slate-950/90 p-6 text-center">
          <p className="font-display text-sm font-semibold text-rose-300">
            {this.props.fallbackTitle ?? '3D Viewport Fallback'}
          </p>
          <p className="mt-1 text-xs text-slate-400 max-w-md">
            WebGL rendering encountered an environment limit ({this.state.message || 'context unavailable'}).
            Telemetry and simulation controls remain active.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface CameraControllerProps {
  resetSignal: number;
  initialPosition: [number, number, number];
  initialTarget: [number, number, number];
  enablePan?: boolean;
  enableZoom?: boolean;
  autoRotate?: boolean;
}

const CameraController: React.FC<CameraControllerProps> = ({
  resetSignal,
  initialPosition,
  initialTarget,
  enablePan = true,
  enableZoom = true,
  autoRotate = false,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(...initialPosition);
    if (controlsRef.current) {
      controlsRef.current.target.set(...initialTarget);
      controlsRef.current.update();
    }
  }, [resetSignal, camera, initialPosition, initialTarget]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      enablePan={enablePan}
      enableZoom={enableZoom}
      autoRotate={autoRotate}
      autoRotateSpeed={0.55}
      minDistance={3}
      maxDistance={26}
    />
  );
};

interface SafeCanvasProps {
  children: React.ReactNode;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  fov?: number;
  enableControls?: boolean;
  enablePan?: boolean;
  enableZoom?: boolean;
  autoRotate?: boolean;
  resetSignal?: number;
  onResetCamera?: () => void;
  className?: string;
  overlayLabel?: string;
}

export const SafeCanvas: React.FC<SafeCanvasProps> = ({
  children,
  cameraPosition = [0, 3.2, 9.5],
  cameraTarget = [0, 0.6, 0],
  fov = 46,
  enableControls = true,
  enablePan = true,
  enableZoom = true,
  autoRotate = false,
  resetSignal = 0,
  onResetCamera,
  className = '',
  overlayLabel,
}) => {
  const { quality, reducedMotion, themeVariant } = useSimulation();
  const dpr: [number, number] =
    quality === 'high' ? [1, 1.75] : quality === 'balanced' ? [1, 1.25] : [0.8, 1];
  const bgColor = themeVariant === 'graphite' ? '#0b0d13' : '#050609';

  return (
    <div className={`relative h-full w-full overflow-hidden rounded-2xl ${className}`}>
      <CanvasErrorBoundary>
        <Canvas
          dpr={dpr}
          camera={{ position: cameraPosition, fov, near: 0.1, far: 100 }}
          gl={{ antialias: quality !== 'lite', powerPreference: 'high-performance', alpha: true }}
        >
          <color attach="background" args={[bgColor]} />
          <fog attach="fog" args={[bgColor, 14, 34]} />
          {children}
          {enableControls && (
            <CameraController
              resetSignal={resetSignal}
              initialPosition={cameraPosition}
              initialTarget={cameraTarget}
              enablePan={enablePan}
              enableZoom={enableZoom}
              autoRotate={autoRotate && !reducedMotion}
            />
          )}
        </Canvas>
      </CanvasErrorBoundary>

      {overlayLabel && (
        <div className="pointer-events-none absolute top-3 left-3 rounded-full border border-white/10 bg-[#050609]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#42A5FF] backdrop-blur-md">
          {overlayLabel}
        </div>
      )}

      {onResetCamera && (
        <button
          type="button"
          onClick={onResetCamera}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#050609]/85 hover:bg-white/[0.08] hover:border-[#42A5FF]/50 px-3 py-1.5 text-[11px] font-mono text-slate-200 backdrop-blur-md transition cursor-pointer"
        >
          <RotateCcw className="w-3 h-3 text-[#42A5FF]" />
          Reset View
        </button>
      )}
    </div>
  );
};
