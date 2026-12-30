# BLOOD X-RAY

**See the Invisible. Explore the hidden architecture of software.**

BLOOD X-RAY is an interactive 3D software visualization platform built with React, TypeScript, Three.js / React Three Fiber, Framer Motion, and Tailwind CSS. It turns simulated program execution, stack/heap memory activity, function call relationships, and performance telemetry into an interactive 3D workspace.

> **Note:** Code execution, memory tracing, and performance telemetry inside BLOOD X-RAY run on a deterministic browser-based simulation engine (`src/engine/demos.ts` and `src/engine/codeParser.ts`) rather than a native compiler binary.

---

## Features & Workspaces

- **Cinematic 3D Core (`HeroView`)**: Faceted crimson blood-drop crystal core with procedural studio IBL reflections, brushed chrome orbital rings, reflective obsidian floor, translucent holographic memory cubes, Live System Overview, and interactive feature cards.
- **BLOOD X-RAY Studio (`CodeStudioView`)**: Three-pane IDE with project file explorer, syntax-highlighted editable Blood-style code editor, line-to-3D mapping, live code parser, console output, memory inspector, and performance telemetry dock.
- **3D Program Explorer (`ExplorerView`)**: Interactive 3D function topology with layer filters (`core`, `memory`, `runtime`, `io`), search, camera orbit/pan/zoom/reset, execution sequence scrubber, and node inspector.
- **Memory X-Ray (`MemoryXRayView`)**: 3D LIFO Stack frames and Heap crystal allocations connected by animated pointer curves, with color-coded lifecycle states, timeline replay, leak detection, and Use-After-Free fault alerts.
- **Execution Engine (`SimulatorView`)**: Real-time deterministic step-by-step playback (`Start`, `Pause`, `Resume`, `Stop`, `Step`, `Replay`, `0.5x–4x` speed) synced with live call stack and console output.
- **Call Graph Visualizer (`CallGraphView`)**: Hierarchical 3D call tree with active call-stack highlighting, execution duration bars, and inter-function payload transfer logs.
- **Performance Lab & Verification Core (`ProfilerView`)**: 3D function duration bar graph, animated CPU and heap sparkline charts, bottleneck insights, live browser `requestAnimationFrame` FPS counter, and 3D crystalline safety verification audit.
- **Community & Demo Lab (`DemoLabView`) & Docs (`DocsView`)**: 6 curated ready-to-run traces (`Stack & Heap Architecture`, `Arena Memory Allocator`, `Compiler Pipeline Call Graph`, `Streaming Data Flow Engine`, `Memory Leak Simulation`, `Safe vs Unsafe Memory Access`, plus `Async Worker & Shared State`) and Spotlight search (`Ctrl/Cmd + K`).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8
- **3D Graphics**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **UI & Motion**: Tailwind CSS v4, Framer Motion, Lucide React
- **Quality**: Oxlint, TypeScript (`tsc -b`)

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run linter
npm run lint

# Type-check and build for production
npm run build
```

---

## Project Structure

```text
src/
├── components/
│   ├── three/          # 3D Blood core, studio environment, curves, primitives, SafeCanvas
│   └── ui/             # Floating navbar, Spotlight search, execution bar, glass cards, toasts
├── engine/             # Simulation types, deterministic demos, live code parser, state store
└── views/              # Home, Studio, Explorer, Memory X-Ray, Simulator, Call Graph, Profiler, Demo Lab, Docs
```
