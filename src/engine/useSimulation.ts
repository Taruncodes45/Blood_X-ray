import { createContext, useContext } from 'react';
import type {
  CodeFile,
  ConsoleEntry,
  DemoProgram,
  MemoryBlock,
  PageId,
  QualityPreset,
  ThemeVariant,
  ToastMessage,
} from './types';

export interface SimulationContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;

  themeVariant: ThemeVariant;
  toggleThemeVariant: () => void;

  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  demos: DemoProgram[];
  activeDemo: DemoProgram;
  loadDemo: (demoId: string, navigateTo?: PageId) => void;

  currentStepIndex: number;
  setCurrentStepIndex: (idx: number) => void;
  isPlaying: boolean;
  isPaused: boolean;
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;
  startExecution: () => void;
  pauseExecution: () => void;
  resumeExecution: () => void;
  stopExecution: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  replayExecution: () => void;

  memoryBlocks: MemoryBlock[];
  consoleEntries: ConsoleEntry[];

  selectedFunctionId: string | null;
  setSelectedFunctionId: (id: string | null) => void;
  selectedMemoryId: string | null;
  setSelectedMemoryId: (id: string | null) => void;

  studioFiles: CodeFile[];
  activeFilePath: string;
  setActiveFilePath: (path: string) => void;
  updateFileContent: (path: string, content: string) => void;
  addNewFile: (path: string) => void;
  runStudioCode: () => void;
  resetStudioCode: () => void;

  quality: QualityPreset;
  setQuality: (q: QualityPreset) => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;

  toasts: ToastMessage[];
  pushToast: (title: string, detail?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

export const SimulationContext = createContext<SimulationContextValue | null>(null);

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) {
    throw new Error('useSimulation must be used inside SimulationProvider');
  }
  return ctx;
}
