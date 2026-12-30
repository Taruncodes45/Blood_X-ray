import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { computeMemorySnapshotAtStep, DEMO_PROGRAMS } from './demos';
import { parseCodeToSimulation } from './codeParser';
import { SimulationContext, type SimulationContextValue } from './useSimulation';
import type {
  CodeFile,
  ConsoleEntry,
  DemoProgram,
  PageId,
  QualityPreset,
  ThemeVariant,
  ToastMessage,
} from './types';

export const SimulationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('obsidian');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [activeDemo, setActiveDemo] = useState<DemoProgram>(DEMO_PROGRAMS[0]);

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);

  const [selectedFunctionId, setSelectedFunctionId] = useState<string | null>(
    DEMO_PROGRAMS[0].functions[0]?.id ?? null
  );
  const [selectedMemoryId, setSelectedMemoryId] = useState<string | null>(null);

  const [studioFiles, setStudioFiles] = useState<CodeFile[]>(DEMO_PROGRAMS[0].files);
  const [activeFilePath, setActiveFilePath] = useState<string>(DEMO_PROGRAMS[0].entryFile);

  const [quality, setQuality] = useState<QualityPreset>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) return 'lite';
    return 'high';
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    document.body.classList.toggle('theme-graphite', themeVariant === 'graphite');
  }, [themeVariant]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleThemeVariant = useCallback(() => {
    setThemeVariant((prev) => (prev === 'obsidian' ? 'graphite' : 'obsidian'));
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, detail?: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const loadDemo = useCallback(
    (demoId: string, navigateTo?: PageId) => {
      const found = DEMO_PROGRAMS.find((d) => d.id === demoId);
      if (!found) return;
      setActiveDemo(found);
      setStudioFiles(found.files.map((f) => ({ ...f })));
      setActiveFilePath(found.entryFile);
      setCurrentStepIndex(0);
      setIsPlaying(false);
      setIsPaused(false);
      setSelectedFunctionId(found.functions[0]?.id ?? null);
      setSelectedMemoryId(null);
      if (navigateTo) {
        setActivePage(navigateTo);
      }
      pushToast(`Loaded ${found.title}`, `${found.steps.length} execution steps ready`, 'success');
    },
    [pushToast]
  );

  // Playback loop
  useEffect(() => {
    if (!isPlaying || isPaused) return;
    const total = activeDemo.steps.length;
    if (total === 0) return;

    const intervalMs = Math.max(220, Math.round(1150 / playbackSpeed));
    const timer = window.setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= total - 1) {
          setIsPlaying(false);
          setIsPaused(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, isPaused, playbackSpeed, activeDemo.steps.length]);

  const startExecution = useCallback(() => {
    if (currentStepIndex >= activeDemo.steps.length - 1) {
      setCurrentStepIndex(0);
    }
    setIsPlaying(true);
    setIsPaused(false);
  }, [currentStepIndex, activeDemo.steps.length]);

  const pauseExecution = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resumeExecution = useCallback(() => {
    setIsPlaying(true);
    setIsPaused(false);
  }, []);

  const stopExecution = useCallback(() => {
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentStepIndex(0);
  }, []);

  const stepForward = useCallback(() => {
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentStepIndex((prev) => Math.min(activeDemo.steps.length - 1, prev + 1));
  }, [activeDemo.steps.length]);

  const stepBackward = useCallback(() => {
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const replayExecution = useCallback(() => {
    setCurrentStepIndex(0);
    setIsPlaying(true);
    setIsPaused(false);
  }, []);

  const updateFileContent = useCallback((path: string, content: string) => {
    setStudioFiles((prev) => prev.map((f) => (f.path === path ? { ...f, content } : f)));
  }, []);

  const addNewFile = useCallback(
    (rawPath: string) => {
      const cleaned = rawPath.trim().replace(/^\/+/, '');
      if (!cleaned) return;
      const finalPath = cleaned.includes('.') ? cleaned : `src/${cleaned}.bl`;
      setStudioFiles((prev) => {
        if (prev.some((f) => f.path === finalPath)) return prev;
        return [
          ...prev,
          {
            path: finalPath,
            language: 'blood',
            content: `// New Blood X-Ray Module\nfn main() -> i32 {\n    let buf = heap_alloc_bytes(256);\n    log("Custom module running");\n    release(buf);\n    return 0;\n}\n`,
          },
        ];
      });
      setActiveFilePath(finalPath);
      pushToast('Created file', finalPath, 'info');
    },
    [pushToast]
  );

  const runStudioCode = useCallback(() => {
    const parsed = parseCodeToSimulation(activeDemo, studioFiles, activeFilePath);
    setActiveDemo(parsed);
    setCurrentStepIndex(0);
    setSelectedFunctionId(parsed.functions[0]?.id ?? null);
    setSelectedMemoryId(null);
    setIsPlaying(true);
    setIsPaused(false);
    const hasErr = parsed.diagnostics.some((d) => d.severity === 'error');
    pushToast(
      hasErr ? 'Simulation Running (Warnings/Faults Detected)' : 'Simulation Trace Built',
      `${parsed.functions.length} functions • ${parsed.steps.length} steps`,
      hasErr ? 'warn' : 'success'
    );
  }, [activeDemo, studioFiles, activeFilePath, pushToast]);

  const resetStudioCode = useCallback(() => {
    const original = DEMO_PROGRAMS.find((d) => d.id === activeDemo.id) ?? DEMO_PROGRAMS[0];
    setActiveDemo(original);
    setStudioFiles(original.files.map((f) => ({ ...f })));
    setActiveFilePath(original.entryFile);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    setIsPaused(false);
    pushToast('Workspace Reset', `Restored ${original.title}`, 'info');
  }, [activeDemo.id, pushToast]);

  const memoryBlocks = useMemo(
    () => computeMemorySnapshotAtStep(activeDemo, currentStepIndex),
    [activeDemo, currentStepIndex]
  );

  const consoleEntries = useMemo<ConsoleEntry[]>(() => {
    const out: ConsoleEntry[] = [];
    for (let i = 0; i <= currentStepIndex && i < activeDemo.steps.length; i++) {
      const s = activeDemo.steps[i];
      if (s.consoleOutput) {
        out.push({
          step: i,
          level: s.consoleOutput.level,
          text: s.consoleOutput.text,
        });
      }
    }
    return out;
  }, [activeDemo.steps, currentStepIndex]);

  const value = useMemo<SimulationContextValue>(
    () => ({
      activePage,
      setActivePage,
      themeVariant,
      toggleThemeVariant,
      isSearchOpen,
      setIsSearchOpen,
      demos: DEMO_PROGRAMS,
      activeDemo,
      loadDemo,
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
      memoryBlocks,
      consoleEntries,
      selectedFunctionId,
      setSelectedFunctionId,
      selectedMemoryId,
      setSelectedMemoryId,
      studioFiles,
      activeFilePath,
      setActiveFilePath,
      updateFileContent,
      addNewFile,
      runStudioCode,
      resetStudioCode,
      quality,
      setQuality,
      reducedMotion,
      setReducedMotion,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      activePage,
      themeVariant,
      toggleThemeVariant,
      isSearchOpen,
      activeDemo,
      loadDemo,
      currentStepIndex,
      isPlaying,
      isPaused,
      playbackSpeed,
      startExecution,
      pauseExecution,
      resumeExecution,
      stopExecution,
      stepForward,
      stepBackward,
      replayExecution,
      memoryBlocks,
      consoleEntries,
      selectedFunctionId,
      selectedMemoryId,
      studioFiles,
      activeFilePath,
      updateFileContent,
      addNewFile,
      runStudioCode,
      resetStudioCode,
      quality,
      reducedMotion,
      toasts,
      pushToast,
      dismissToast,
    ]
  );

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
};
