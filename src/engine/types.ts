export type PageId =
  | 'home'
  | 'studio'
  | 'explorer'
  | 'memory'
  | 'simulator'
  | 'callgraph'
  | 'profiler'
  | 'demolab'
  | 'docs';

export type ThemeVariant = 'obsidian' | 'graphite';

export type QualityPreset = 'high' | 'balanced' | 'lite';

export type ProgramLayer = 'core' | 'runtime' | 'memory' | 'io';

export type MemoryRegion = 'stack' | 'heap';

export type MemoryState = 'allocated' | 'active' | 'released' | 'leaked' | 'unsafe';

export type SafetyStatus = 'safe' | 'warning' | 'critical';

export interface CodeFile {
  path: string;
  language: 'blood' | 'ir' | 'config';
  content: string;
}

export interface FunctionNode {
  id: string;
  name: string;
  module: string;
  layer: ProgramLayer;
  position: [number, number, number];
  avgDurationMs: number;
  callCount: number;
  codeRange: [number, number];
  signature: string;
  description: string;
  file: string;
}

export interface CallEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  weight: number;
}

export interface MemoryEvent {
  type: 'alloc' | 'access' | 'release' | 'leak_warn' | 'unsafe_access';
  blockId: string;
  label: string;
  region: MemoryRegion;
  address: string;
  sizeBytes: number;
  ownerFn: string;
  pointerTo?: string;
  valuePreview: string;
}

export interface MemoryBlock {
  id: string;
  label: string;
  region: MemoryRegion;
  address: string;
  sizeBytes: number;
  state: MemoryState;
  ownerFn: string;
  pointerTo?: string;
  valuePreview: string;
  allocatedAtStep: number;
  lastAccessStep: number;
  releasedAtStep?: number;
}

export interface ConsoleEntry {
  step: number;
  level: 'sys' | 'info' | 'warn' | 'error';
  text: string;
}

export interface DataFlowPacket {
  from: string;
  to: string;
  label: string;
  payload: string;
}

export interface ExecutionStep {
  stepIndex: number;
  line: number;
  file: string;
  activeFunctionId: string;
  callStack: string[];
  instruction: string;
  consoleOutput?: {
    level: 'sys' | 'info' | 'warn' | 'error';
    text: string;
  };
  dataFlow?: DataFlowPacket;
  memoryEvents: MemoryEvent[];
  cpuPct: number;
  heapBytes: number;
  stackBytes: number;
  durationMs: number;
}

export interface CodeDiagnostic {
  id: string;
  severity: 'info' | 'warn' | 'error';
  line: number;
  file: string;
  title: string;
  detail: string;
}

export interface DemoProgram {
  id: string;
  title: string;
  subtitle: string;
  category: 'Memory' | 'Execution' | 'Architecture' | 'Safety';
  safetyStatus: SafetyStatus;
  estimatedDurationMs: number;
  entryFile: string;
  description: string;
  highlights: string[];
  files: CodeFile[];
  functions: FunctionNode[];
  edges: CallEdge[];
  steps: ExecutionStep[];
  diagnostics: CodeDiagnostic[];
  isCustomParsed?: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'info' | 'success' | 'warn' | 'error';
}
