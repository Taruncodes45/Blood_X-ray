import type {
  CallEdge,
  CodeDiagnostic,
  CodeFile,
  DemoProgram,
  ExecutionStep,
  FunctionNode,
  MemoryEvent,
  ProgramLayer,
  SafetyStatus,
} from './types';

function inferLayer(fnName: string): ProgramLayer {
  const lower = fnName.toLowerCase();
  if (lower.includes('alloc') || lower.includes('mem') || lower.includes('arena') || lower.includes('heap')) {
    return 'memory';
  }
  if (lower.includes('io') || lower.includes('log') || lower.includes('emit') || lower.includes('send') || lower.includes('sink')) {
    return 'io';
  }
  if (lower === 'main' || lower.includes('core') || lower.includes('init')) {
    return 'core';
  }
  return 'runtime';
}

/**
 * Parses editable Blood-style code into a deterministic simulated DemoProgram trace
 * so users can edit functions, allocations, releases, and unsafe blocks in 3D Code Studio.
 */
export function parseCodeToSimulation(
  baseProgram: DemoProgram,
  files: CodeFile[],
  activeFilePath: string
): DemoProgram {
  const targetFile = files.find((f) => f.path === activeFilePath) ?? files[0];
  if (!targetFile) return baseProgram;

  const lines = targetFile.content.split(/\r?\n/);
  const fnDecls: {
    id: string;
    name: string;
    signature: string;
    startLine: number;
    endLine: number;
    bodyLines: { lineNum: number; text: string }[];
  }[] = [];

  let currentFn: (typeof fnDecls)[number] | null = null;
  let braceDepth = 0;

  for (let idx = 0; idx < lines.length; idx++) {
    const raw = lines[idx];
    const trimmed = raw.trim();
    const lineNum = idx + 1;

    const fnMatch = trimmed.match(/^fn\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)/);
    if (fnMatch && !currentFn) {
      const name = fnMatch[1];
      currentFn = {
        id: `fn_${name}_${lineNum}`,
        name,
        signature: trimmed.replace(/\{.*$/, '').trim(),
        startLine: lineNum,
        endLine: lineNum,
        bodyLines: [],
      };
      braceDepth = (raw.match(/\{/g)?.length ?? 0) - (raw.match(/\}/g)?.length ?? 0);
      if (braceDepth <= 0 && trimmed.includes('{') && trimmed.includes('}')) {
        fnDecls.push(currentFn);
        currentFn = null;
      }
      continue;
    }

    if (currentFn) {
      currentFn.bodyLines.push({ lineNum, text: trimmed });
      braceDepth += (raw.match(/\{/g)?.length ?? 0) - (raw.match(/\}/g)?.length ?? 0);
      currentFn.endLine = lineNum;
      if (braceDepth <= 0) {
        fnDecls.push(currentFn);
        currentFn = null;
      }
    }
  }

  if (currentFn) {
    fnDecls.push(currentFn);
  }

  // Fallback if user cleared all functions
  if (fnDecls.length === 0) {
    return {
      ...baseProgram,
      files,
      isCustomParsed: true,
      diagnostics: [
        {
          id: 'parse_empty',
          severity: 'warn',
          line: 1,
          file: targetFile.path,
          title: 'No fn declarations found',
          detail: 'Add at least one `fn main() { ... }` block to synthesize a 3D execution trace.',
        },
      ],
    };
  }

  // Position nodes in an even 3D elliptical spiral
  const functions: FunctionNode[] = fnDecls.map((fn, index) => {
    const angle = (index / Math.max(1, fnDecls.length)) * Math.PI * 2 - Math.PI * 0.75;
    const radius = fnDecls.length === 1 ? 0 : 3.1;
    const x = Number((Math.cos(angle) * radius).toFixed(2));
    const z = Number((Math.sin(angle) * (radius * 0.65)).toFixed(2));
    const y = Number((Math.sin(index * 1.4) * 1.3 + 0.8).toFixed(2));

    return {
      id: fn.id,
      name: fn.name,
      module: targetFile.path.split('/').pop()?.replace(/\.\w+$/, '') || 'module',
      layer: inferLayer(fn.name),
      position: [x, y, z],
      avgDurationMs: Number((2.0 + fn.bodyLines.length * 0.65).toFixed(1)),
      callCount: 1,
      codeRange: [fn.startLine, fn.endLine],
      signature: fn.signature,
      description: `Parsed from ${targetFile.path}:${fn.startLine}-${fn.endLine} (${fn.bodyLines.length} lines).`,
      file: targetFile.path,
    };
  });

  const fnByName = new Map(functions.map((f) => [f.name, f]));
  const edges: CallEdge[] = [];
  const edgeKeys = new Set<string>();
  const steps: ExecutionStep[] = [];
  const diagnostics: CodeDiagnostic[] = [];

  const allocatedHeapVars = new Map<string, { blockId: string; addr: string; size: number; line: number; released: boolean }>();
  let stepCounter = 0;
  let heapBytes = 0;
  let stackBytes = 32;
  let elapsedMs = 0;
  let heapAddrCounter = 0x6100;
  let stackAddrCounter = 0x7fff0100;

  const entryFn = fnByName.get('main') ?? functions[0];

  // Push initial entry step
  steps.push({
    stepIndex: stepCounter++,
    line: entryFn.codeRange[0],
    file: targetFile.path,
    activeFunctionId: entryFn.id,
    callStack: [entryFn.name],
    instruction: `ENTER ${entryFn.name}() [Simulated Studio Run]`,
    consoleOutput: {
      level: 'sys',
      text: `[STUDIO] Synthesized trace from ${targetFile.path} (${functions.length} functions)`,
    },
    memoryEvents: [
      {
        type: 'alloc',
        blockId: `stk_${entryFn.name}`,
        label: `frame::${entryFn.name}`,
        region: 'stack',
        address: `0x${stackAddrCounter.toString(16).toUpperCase()}`,
        sizeBytes: 32,
        ownerFn: entryFn.name,
        valuePreview: 'entry frame',
      },
    ],
    cpuPct: 22,
    heapBytes,
    stackBytes,
    durationMs: 1.0,
  });
  elapsedMs = 1.0;

  const visitFn = (fnDecl: (typeof fnDecls)[number], stack: string[], depth: number) => {
    if (depth > 4) return;
    const callerNode = fnByName.get(fnDecl.name)!;
    let inUnsafe = false;

    for (const item of fnDecl.bodyLines) {
      const txt = item.text;
      if (!txt || txt.startsWith('//')) continue;

      if (txt.includes('unsafe')) {
        inUnsafe = true;
        diagnostics.push({
          id: `diag_unsafe_${item.lineNum}`,
          severity: 'warn',
          line: item.lineNum,
          file: targetFile.path,
          title: 'Unsafe Block Entered',
          detail: 'Manual memory safety verification required inside unsafe { ... } scope.',
        });
      }

      const memoryEvents: MemoryEvent[] = [];
      let consoleOutput: ExecutionStep['consoleOutput'] | undefined;
      let dataFlow: ExecutionStep['dataFlow'] | undefined;

      // Detect variable & heap allocation
      const letMatch = txt.match(/^let\s+(?:mut\s+)?([a-zA-Z_][a-zA-Z0-9_]*)\s*(?::[^=]+)?=\s*(.+);?$/);
      if (letMatch) {
        const varName = letMatch[1];
        const rhs = letMatch[2];
        const isHeap = /alloc|heap|Box::new|Arena|vec|arc_new/i.test(rhs);

        if (isHeap) {
          const sizeMatch = rhs.match(/\((\d+)\)/);
          const sizeBytes = sizeMatch ? Math.min(4096, Math.max(32, parseInt(sizeMatch[1], 10))) : 128;
          const addr = `0x${heapAddrCounter.toString(16).toUpperCase()}_00`;
          heapAddrCounter += 4;
          const blockId = `heap_${varName}_${item.lineNum}`;
          allocatedHeapVars.set(varName, { blockId, addr, size: sizeBytes, line: item.lineNum, released: false });
          heapBytes += sizeBytes;

          memoryEvents.push({
            type: 'alloc',
            blockId,
            label: varName,
            region: 'heap',
            address: addr,
            sizeBytes,
            ownerFn: fnDecl.name,
            valuePreview: rhs.slice(0, 32),
          });

          stackAddrCounter += 16;
          stackBytes += 16;
          memoryEvents.push({
            type: 'alloc',
            blockId: `stk_${varName}`,
            label: `${varName}_ptr`,
            region: 'stack',
            address: `0x${stackAddrCounter.toString(16).toUpperCase()}`,
            sizeBytes: 16,
            ownerFn: fnDecl.name,
            pointerTo: blockId,
            valuePreview: `*${addr}`,
          });
        } else {
          stackAddrCounter += 16;
          stackBytes += 16;
          memoryEvents.push({
            type: 'alloc',
            blockId: `stk_${varName}_${item.lineNum}`,
            label: varName,
            region: 'stack',
            address: `0x${stackAddrCounter.toString(16).toUpperCase()}`,
            sizeBytes: 16,
            ownerFn: fnDecl.name,
            valuePreview: rhs.slice(0, 28),
          });
        }
      }

      // Detect release / free / drop
      const relMatch = txt.match(/(?:release|free|drop|reset)\s*\(\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\)/);
      if (relMatch) {
        const targetVar = relMatch[1];
        const info = allocatedHeapVars.get(targetVar);
        if (info && !info.released) {
          info.released = true;
          heapBytes = Math.max(0, heapBytes - info.size);
          memoryEvents.push({
            type: 'release',
            blockId: info.blockId,
            label: targetVar,
            region: 'heap',
            address: info.addr,
            sizeBytes: info.size,
            ownerFn: fnDecl.name,
            valuePreview: 'freed',
          });
        }
      }

      // Detect unsafe pointer dereference
      if (inUnsafe && txt.includes('*')) {
        const firstReleased = Array.from(allocatedHeapVars.entries()).find(([, v]) => v.released);
        if (firstReleased) {
          const [vName, info] = firstReleased;
          memoryEvents.push({
            type: 'unsafe_access',
            blockId: info.blockId,
            label: `${vName} [UAF FAULT]`,
            region: 'heap',
            address: info.addr,
            sizeBytes: info.size,
            ownerFn: fnDecl.name,
            valuePreview: 'FAULT: USE-AFTER-FREE',
          });
          consoleOutput = {
            level: 'error',
            text: `[SANITIZER] Unsafe dereference on freed '${vName}' at line ${item.lineNum}`,
          };
          diagnostics.push({
            id: `diag_uaf_${item.lineNum}`,
            severity: 'error',
            line: item.lineNum,
            file: targetFile.path,
            title: 'Use-After-Free Fault Detected',
            detail: `Pointer access inside unsafe block targets already-released '${vName}'.`,
          });
        }
      }

      // Detect log / print
      const logMatch = txt.match(/(?:log|println|print|emit_telemetry)\s*\(\s*"([^"]*)"/);
      if (logMatch && !consoleOutput) {
        consoleOutput = { level: 'info', text: logMatch[1] };
      }

      // Detect call to another declared function
      const callMatch = txt.match(/([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)/);
      let calleeDecl: (typeof fnDecls)[number] | undefined;
      if (callMatch) {
        const calleeName = callMatch[1];
        if (calleeName !== fnDecl.name && fnByName.has(calleeName)) {
          const calleeNode = fnByName.get(calleeName)!;
          calleeNode.callCount += 1;
          const ek = `${callerNode.id}->${calleeNode.id}`;
          if (!edgeKeys.has(ek)) {
            edgeKeys.add(ek);
            edges.push({
              id: `e_${edges.length + 1}`,
              from: callerNode.id,
              to: calleeNode.id,
              label: callMatch[2].trim() || 'call',
              weight: 2,
            });
          }
          dataFlow = {
            from: callerNode.id,
            to: calleeNode.id,
            label: 'call',
            payload: callMatch[2].trim() || '()',
          };
          calleeDecl = fnDecls.find((d) => d.name === calleeName);
        }
      }

      elapsedMs = Number((elapsedMs + 1.9).toFixed(1));
      steps.push({
        stepIndex: stepCounter++,
        line: item.lineNum,
        file: targetFile.path,
        activeFunctionId: callerNode.id,
        callStack: [...stack],
        instruction: txt.slice(0, 68),
        consoleOutput,
        dataFlow,
        memoryEvents,
        cpuPct: Math.min(95, 25 + stack.length * 14 + (inUnsafe ? 25 : 0)),
        heapBytes,
        stackBytes,
        durationMs: elapsedMs,
      });

      if (calleeDecl) {
        visitFn(calleeDecl, [...stack, calleeDecl.name], depth + 1);
      }

      if (inUnsafe && txt === '}') {
        inUnsafe = false;
      }
    }
  };

  const entryDecl = fnDecls.find((f) => f.name === entryFn.name) ?? fnDecls[0];
  visitFn(entryDecl, [entryDecl.name], 0);

  // Flag any unfreed heap allocations as leaks
  let leakCount = 0;
  for (const [varName, info] of allocatedHeapVars.entries()) {
    if (!info.released) {
      leakCount++;
      diagnostics.push({
        id: `diag_leak_${varName}_${info.line}`,
        severity: 'error',
        line: info.line,
        file: targetFile.path,
        title: `Unfreed Heap Allocation: ${varName}`,
        detail: `${info.size}B allocated at ${info.addr} has no matching release(${varName}) call.`,
      });
      if (steps.length > 0) {
        const last = steps[steps.length - 1];
        last.memoryEvents.push({
          type: 'leak_warn',
          blockId: info.blockId,
          label: `${varName} [LEAK]`,
          region: 'heap',
          address: info.addr,
          sizeBytes: info.size,
          ownerFn: entryDecl.name,
          valuePreview: `ORPHANED ${info.size}B`,
        });
      }
    }
  }

  if (diagnostics.length === 0) {
    diagnostics.push({
      id: 'diag_clean',
      severity: 'info',
      line: entryDecl.startLine,
      file: targetFile.path,
      title: 'Clean Trace Verified',
      detail: `Parsed ${functions.length} functions across ${steps.length} simulated steps with 0 leaks.`,
    });
  }

  let safetyStatus: SafetyStatus = 'safe';
  if (diagnostics.some((d) => d.severity === 'error')) {
    safetyStatus = leakCount > 0 && !diagnostics.some((d) => d.title.includes('Use-After-Free'))
      ? 'warning'
      : 'critical';
  } else if (diagnostics.some((d) => d.severity === 'warn')) {
    safetyStatus = 'warning';
  }

  return {
    ...baseProgram,
    files,
    entryFile: targetFile.path,
    functions,
    edges,
    steps,
    diagnostics,
    safetyStatus,
    estimatedDurationMs: elapsedMs,
    isCustomParsed: true,
  };
}
