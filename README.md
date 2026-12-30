# BLOOD X-RAY

**See the Invisible. Explore the hidden architecture of software.**

**Live Website:** [https://taruncodes45.github.io/Blood_X-ray/](https://taruncodes45.github.io/Blood_X-ray/)

**BLOOD X-RAY** is a futuristic 3D software intelligence and visualization platform built with React, TypeScript, Vite, Three.js / React Three Fiber, Drei, Framer Motion, and Tailwind CSS. It transforms invisible software execution—stack frames, heap allocations, pointer relationships, function call graphs, data flow, and performance telemetry—into an interactive 3D world.

> **Simulation Notice:** Program execution, memory events, and performance telemetry in BLOOD X-RAY are powered by a deterministic browser-side simulation and trace synthesis engine (`src/engine/demos.ts` and `src/engine/codeParser.ts`) rather than a native compiler binary.

---

## About the Program

Modern debugging tools force developers to read thousands of lines of code or flat text logs to understand what a program is doing in memory. **BLOOD X-RAY** solves that by turning code execution into a spatial, interactive 3D laboratory:

- **Visualizes Memory Lifecycle**: Separates LIFO Stack frames (`#42A5FF`) from Heap allocations (`#873CFF`), draws curved luminous pointer links between them, highlights active memory access in **BLOOD Crimson** (`#FF1744`), fades released blocks, and flags orphaned leaks (`#f59e0b`) or Use-After-Free faults (`#FF1744`).
- **Maps Code Directly to 3D**: Editing Blood-style functions and allocations in **BLOOD X-RAY Studio** parses the code live and updates the 3D topology, execution steps, diagnostics, and memory snapshot.
- **Built-in Demonstration Traces (7 Programs)**:
  1. `stack-heap` — **Stack & Heap Architecture** (`src/stack_heap.bl`)
  2. `memory-allocation` — **Arena Memory Allocator** (`src/arena_alloc.bl`)
  3. `function-call` — **Compiler Pipeline Call Graph** (`src/pipeline.bl`)
  4. `data-flow` — **Streaming Data Flow Engine** (`src/stream_flow.bl`)
  5. `memory-leak` — **Memory Leak Simulation** (`src/leak_sim.bl`)
  6. `safe-vs-unsafe` — **Safe vs Unsafe Memory Access** (`src/safety_audit.bl`)
  7. `concurrency-mesh` — **Async Worker & Shared State** (`src/worker_mesh.bl`)

---

## 3D Models & Scene Architecture

Every 3D scene in BLOOD X-RAY uses custom procedural Three.js geometry, physical clearcoat/metallic materials, procedural `<Environment>` + `<Lightformer>` studio reflections, and `InstancedMesh` particles for smooth 60 FPS rendering:

| 3D Model / Component | Source File | Geometry & Materials | Purpose |
| :--- | :--- | :--- | :--- |
| **BLOOD Drop Crystal Core** | `src/components/three/BloodDropCore3D.tsx` | Faceted `LatheGeometry` teardrop (`toNonIndexed`), wireframe edge overlay, inner `OctahedronGeometry` core, brushed titanium containment pedestal, tilted chrome `TorusGeometry` orbital rings, holographic memory cubes, and reflective `MeshReflectorMaterial` floor | Hero centerpiece reacting to mouse parallax & scroll |
| **HoloNodeCrystal** | `src/components/three/HolographicPrimitives.tsx` | Dual-layer translucent `meshPhysicalMaterial` (`cube` / `crystal` / `sphere`) + specular wireframe shell + inner core + rotating chrome orbital ring when active/selected | Function nodes & memory cubes across Explorer, Simulator, Studio, and Call Graph |
| **Stack & Heap 3D Blocks** | `src/views/MemoryXRayView.tsx` | Vertical LIFO Stack glass slabs (`BoxGeometry`) & clustered Heap polyhedra (`IcosahedronGeometry`) over brushed metallic Stack/Heap pedestals | Visualizes memory allocation, pointer targets, leaks, and Use-After-Free faults |
| **3D Performance Bars & Verification Crystal** | `src/views/ProfilerView.tsx` | Animated `Bar3D` glass telemetry columns with inner energy spines + faceted `VerificationCrystal3D` octahedron on a metallic pedestal | Function duration profiling and safety verification audit |
| **DataFlowCurve** | `src/components/three/DataFlowCurve.tsx` | `QuadraticBezierCurve3` luminous arcs with `useFrame`-animated traveling data packet spheres | Inter-function calls, data transfers, and stack-to-heap pointers |
| **CyberEnvironment** | `src/components/three/CyberEnvironment.tsx` | Procedural studio IBL `<Environment>`, key/rim lights, architectural `gridHelper`, reflective obsidian floor, and `InstancedMesh` particle field | Shared studio backdrop across all inner 3D workspaces |

---

## Entity-Relationship (ER) Diagram

The simulation engine models programs, source files, function nodes, execution steps, memory events, and derived memory snapshots with the following entity relationships (defined in [`src/engine/types.ts`](src/engine/types.ts)):

```mermaid
erDiagram
    DEMO_PROGRAM ||--|{ CODE_FILE : contains
    DEMO_PROGRAM ||--|{ FUNCTION_NODE : defines
    DEMO_PROGRAM ||--|{ CALL_EDGE : connects
    DEMO_PROGRAM ||--|{ EXECUTION_STEP : traces
    DEMO_PROGRAM ||--o{ CODE_DIAGNOSTIC : reports

    FUNCTION_NODE ||--o{ CALL_EDGE : "from / to"
    FUNCTION_NODE ||--o{ EXECUTION_STEP : "executes as activeFunctionId"

    EXECUTION_STEP ||--o{ MEMORY_EVENT : emits
    EXECUTION_STEP ||--o| DATA_FLOW_PACKET : transfers
    EXECUTION_STEP ||--o| CONSOLE_ENTRY : logs

    MEMORY_EVENT }o--|| MEMORY_BLOCK : "updates state of"
    MEMORY_BLOCK ||--o| MEMORY_BLOCK : "pointerTo (stack -> heap)"

    DEMO_PROGRAM {
        string id PK
        string title
        string category
        string safetyStatus
        number estimatedDurationMs
        string entryFile
    }

    CODE_FILE {
        string path PK
        string language
        string content
    }

    FUNCTION_NODE {
        string id PK
        string name
        string module
        string layer
        number avgDurationMs
        number callCount
    }

    CALL_EDGE {
        string id PK
        string from FK
        string to FK
        string label
        number weight
    }

    EXECUTION_STEP {
        number stepIndex PK
        number line
        string file
        string activeFunctionId FK
        string instruction
        number cpuPct
        number heapBytes
        number stackBytes
        number durationMs
    }

    MEMORY_EVENT {
        string type
        string blockId FK
        string region
        string address
        number sizeBytes
        string ownerFn
        string pointerTo
    }

    MEMORY_BLOCK {
        string id PK
        string label
        string region
        string address
        number sizeBytes
        string state
        string ownerFn
        string pointerTo FK
    }

    CODE_DIAGNOSTIC {
        string id PK
        string severity
        number line
        string title
        string detail
    }
```

---

## Guide to Use

### 1. Navigating the Platform
- Use the top floating bar to switch between **Home**, **Studio**, **Explorer**, **Analytics**, **Docs**, and **Community**.
- Press **`⌘K`** (macOS) or **`Ctrl+K`** (Windows/Linux) — or click **Search anything...** — to open the Spotlight Command Palette and jump to any workspace, demo program, or active function node.
- Click the **Theme** icon in the top-right to switch between **Obsidian Black** and **Titanium Graphite** studio lighting, or adjust **3D Quality (`high` / `balanced` / `lite`)** and **Motion** in the footer.

### 2. Using BLOOD X-RAY Studio (`Studio`)
1. Pick a preset from the top dropdown or edit code directly in the center editor (supports `fn`, `let`, `heap_alloc`, `heap_alloc_bytes`, `Box::new`, `release()`, `drop()`, `log()`, and `unsafe { ... }`).
2. Click **`+`** in **Project Explorer** to create a new `.bl` file if desired.
3. Click **`Run`** to parse your code into a live 3D trace and start execution.
4. Click any **line number** in the editor (or any item in **Verification**) to focus the corresponding 3D function node and execution step.
5. Switch between **Console Output**, **Memory**, and **Performance Telemetry** in the bottom dock.

### 3. Exploring 3D Architecture, Memory & Execution (`Explorer`)
Inside **Explorer**, use the sub-navigation pill to switch between four synchronized 3D views:
- **3D Topology**: Orbit (`drag`), pan (`right-drag`), zoom (`scroll`), filter by layer (`core`, `memory`, `runtime`, `io`), and click nodes to inspect signatures and connections.
- **Memory X-Ray**: Watch LIFO Stack frames point into Heap crystals. Scrub the timeline or switch between **Stack & Heap Demo**, **Leak Simulation**, and **Safe vs Unsafe** to inspect leak warnings and Use-After-Free traps.
- **Execution Engine**: Control playback with **Start**, **Pause**, **Resume**, **Stop**, **Step Back**, **Step**, **Replay**, and **`0.5x`–`4x`** speed while watching the live Call Stack and Console.
- **Call Graph**: View the hierarchical 3D parent-child call tree, execution duration bars, and data transfer payloads.

### 4. Analyzing Performance & Safety (`Analytics`)
- Inspect the **3D Function Duration Graph**, animated **CPU & Heap** timelines, **Bottleneck Insights**, real browser `requestAnimationFrame` **Render FPS**, and the **Verification Core Audit** crystal.

### 5. Loading Ready-to-Run Traces (`Community`)
- Browse all 7 ready-to-run traces by category (`Memory`, `Execution`, `Architecture`, `Safety`) and launch any program straight into **Studio**, **Memory**, or **Simulate**.

---

## Local Setup & Scripts

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Run Oxlint checks
npm run lint

# Type-check and create production build
npm run build
```

---

## Project Structure

```text
src/
├── components/
│   ├── three/
│   │   ├── BloodDropCore3D.tsx        # Hero faceted crimson core, chrome rings & reflective floor
│   │   ├── CyberEnvironment.tsx       # Studio IBL Environment, lights, grid & instanced particles
│   │   ├── DataFlowCurve.tsx          # Animated bezier conduits & traveling packets
│   │   ├── HolographicPrimitives.tsx  # Reusable HoloNodeCrystal (cube, crystal, sphere)
│   │   └── SafeCanvas.tsx             # WebGL error boundary, adaptive DPR & OrbitControls
│   └── ui/
│       ├── AppShell.tsx               # Floating navbar, mobile drawer & studio footer
│       ├── ExecutionControlsBar.tsx   # Transport controls, speed selector & timeline scrubber
│       ├── GlassCard.tsx              # Apple x NVIDIA glass panel & status badge primitives
│       ├── SearchModal.tsx            # Cmd/Ctrl+K Spotlight command palette
│       ├── ToastContainer.tsx         # Notification toast stack
│       └── WorkspaceSubNav.tsx        # Explorer sub-navigation pill
├── engine/
│   ├── codeParser.ts                  # Live Blood-style parser -> DemoProgram trace synthesizer
│   ├── demos.ts                       # 7 deterministic demo programs & memory snapshot reducer
│   ├── types.ts                       # TypeScript domain & ER entities
│   ├── useSimulation.ts               # Simulation React hook & context contract
│   └── useSimulationStore.tsx         # Playback loop, selection, studio & quality state provider
└── views/
    ├── HeroView.tsx                   # Cinematic 3D Hero, Live System Overview & Feature Cards
    ├── CodeStudioView.tsx             # 3D Code Studio IDE
    ├── ExplorerView.tsx               # 3D Program Topology Explorer
    ├── MemoryXRayView.tsx             # 3D Stack & Heap Memory Visualizer
    ├── SimulatorView.tsx              # Live Execution Engine
    ├── CallGraphView.tsx              # Hierarchical 3D Call Graph
    ├── ProfilerView.tsx               # Performance Lab & Verification Core
    ├── DemoLabView.tsx                # Community & Software X-Ray Demo Lab
    └── DocsView.tsx                   # Interactive Documentation, ER Diagram, 3D Models & Guide
```

---

## Author & Connect

Developed by **Tarun P Gowda**

- **Live Website**: [taruncodes45.github.io/Blood_X-ray](https://taruncodes45.github.io/Blood_X-ray/)
- **LinkedIn**: [linkedin.com/in/tarun-p-gowda-b25058333](https://www.linkedin.com/in/tarun-p-gowda-b25058333/)
- **GitHub**: [github.com/Taruncodes45](https://github.com/Taruncodes45)
- **Repository**: [github.com/Taruncodes45/Blood_X-ray](https://github.com/Taruncodes45/Blood_X-ray)
