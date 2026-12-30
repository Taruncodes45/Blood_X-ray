import React from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  Zap,
} from 'lucide-react';
import { useSimulation } from '../../engine/useSimulation';

const SPEEDS = [0.5, 1, 2, 4];

export const ExecutionControlsBar: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const {
    activeDemo,
    currentStepIndex,
    setCurrentStepIndex,
    isPlaying,
    isPaused,
    playbackSpeed,
    setPlaybackSpeed,
    startExecution,
    pauseExecution,
    resumeExecution,
    stopExecution,
    stepForward,
    stepBackward,
    replayExecution,
  } = useSimulation();

  const totalSteps = activeDemo.steps.length;
  const activeStep = activeDemo.steps[currentStepIndex];

  const statusLabel = isPlaying
    ? isPaused
      ? 'PAUSED'
      : 'EXECUTING'
    : currentStepIndex >= totalSteps - 1 && totalSteps > 1
      ? 'COMPLETED'
      : 'READY';

  const statusColor =
    statusLabel === 'EXECUTING'
      ? 'text-rose-400 border-rose-500/40 bg-rose-500/15'
      : statusLabel === 'PAUSED'
        ? 'text-amber-300 border-amber-400/35 bg-amber-500/10'
        : statusLabel === 'COMPLETED'
          ? 'text-emerald-300 border-emerald-400/35 bg-emerald-500/10'
          : 'text-cyan-300 border-cyan-400/30 bg-cyan-500/10';

  return (
    <div className="glass-panel rounded-2xl p-3 sm:p-3.5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {!isPlaying ? (
            <button
              type="button"
              onClick={startExecution}
              className="inline-flex items-center gap-1.5 rounded-full btn-crimson-glow px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Start
            </button>
          ) : isPaused ? (
            <button
              type="button"
              onClick={resumeExecution}
              className="inline-flex items-center gap-1.5 rounded-full btn-crimson-glow px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Resume
            </button>
          ) : (
            <button
              type="button"
              onClick={pauseExecution}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 px-3.5 py-1.5 text-xs font-semibold text-amber-200 transition cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              Pause
            </button>
          )}

          <button
            type="button"
            onClick={stopExecution}
            title="Stop & reset to step 0"
            className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 px-2.5 py-1.5 text-xs text-slate-200 transition cursor-pointer"
          >
            <Square className="w-3.5 h-3.5" />
            {!compact && <span>Stop</span>}
          </button>

          <button
            type="button"
            onClick={stepBackward}
            disabled={currentStepIndex <= 0}
            title="Step backward"
            className="inline-flex items-center justify-center rounded-full bg-white/[0.05] hover:bg-white/[0.1] disabled:opacity-40 border border-white/10 px-2.5 py-1.5 text-xs text-slate-200 transition cursor-pointer disabled:cursor-not-allowed"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={stepForward}
            disabled={currentStepIndex >= totalSteps - 1}
            title="Step forward"
            className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] hover:bg-white/[0.1] disabled:opacity-40 border border-white/10 px-2.5 py-1.5 text-xs text-slate-200 transition cursor-pointer disabled:cursor-not-allowed"
          >
            <SkipForward className="w-3.5 h-3.5" />
            {!compact && <span>Step</span>}
          </button>

          <button
            type="button"
            onClick={replayExecution}
            title="Replay from beginning"
            className="inline-flex items-center gap-1 rounded-full bg-[#873CFF]/15 hover:bg-[#873CFF]/25 border border-[#873CFF]/35 px-3 py-1.5 text-xs text-purple-200 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {!compact && <span>Replay</span>}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full border border-white/10 bg-[#050609]/80 p-0.5">
            {SPEEDS.map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setPlaybackSpeed(spd)}
                className={`px-2.5 py-0.5 text-[11px] font-mono rounded-full transition cursor-pointer ${
                  playbackSpeed === spd
                    ? 'bg-[#42A5FF]/20 text-white border border-[#42A5FF]/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-mono font-semibold ${statusColor}`}
          >
            <Zap className="w-3 h-3" />
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Timeline scrubber */}
      <div className="flex items-center gap-3">
        <span className="text-[11px] font-mono text-slate-400 shrink-0">
          STEP {currentStepIndex + 1}/{Math.max(1, totalSteps)}
        </span>
        <input
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={currentStepIndex}
          onChange={(e) => {
            pauseExecution();
            setCurrentStepIndex(Number(e.target.value));
          }}
          aria-label="Execution timeline step"
          className="w-full accent-[#FF1744] cursor-pointer h-1.5 bg-white/10 rounded-lg"
        />
        <span className="text-[11px] font-mono text-[#42A5FF] shrink-0">
          {activeStep ? `${activeStep.durationMs.toFixed(1)} ms` : '0.0 ms'}
        </span>
      </div>

      {activeStep && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#050609]/80 border border-white/[0.06] px-3 py-1.5 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-[11px] text-[#FF1744] shrink-0">
              L{activeStep.line}
            </span>
            <span className="font-mono text-slate-200 truncate">{activeStep.instruction}</span>
          </div>
          <span className="font-mono text-[11px] text-[#a78bfa] shrink-0">
            stack: [{activeStep.callStack.join(' → ')}]
          </span>
        </div>
      )}
    </div>
  );
};
