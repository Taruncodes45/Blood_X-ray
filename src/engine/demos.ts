import type { DemoProgram, MemoryBlock } from './types';

export const DEMO_PROGRAMS: DemoProgram[] = [
  {
    id: 'stack-heap',
    title: 'Stack & Heap Architecture',
    subtitle: 'LIFO Stack Frames + Heap Object Pointers',
    category: 'Memory',
    safetyStatus: 'safe',
    estimatedDurationMs: 14.8,
    entryFile: 'src/stack_heap.bl',
    description:
      'Visualizes vertical LIFO stack frames holding deterministic pointers into translucent heap allocations, complete with dereference tracking and automatic scope cleanup.',
    highlights: ['3 Stack Frames', '4 Heap Allocations', 'Live Pointer Curves', 'Zero Leaks'],
    files: [
      {
        path: 'src/stack_heap.bl',
        language: 'blood',
        content: `// BLOOD X-RAY — Stack & Heap Pointer Trace (Simulated)
module runtime::stack_heap;

struct UserProfile {
    name: str,
    role: str,
    clearance: u8,
}

fn main() -> i32 {
    let session_id: u64 = 0x7F10_A92C;
    let user_ptr: Box<UserProfile> = alloc_profile("Alice", "Dev");
    let buf_ptr: Box<[u8; 256]> = alloc_ring_buffer(256);

    inspect_session(session_id, &user_ptr, &buf_ptr);

    release(buf_ptr);
    release(user_ptr);
    return 0;
}

fn alloc_profile(name: str, role: str) -> Box<UserProfile> {
    let profile = heap_alloc(UserProfile { name, role, clearance: 4 });
    log("Allocated UserProfile on heap");
    return profile;
}

fn alloc_ring_buffer(cap: usize) -> Box<[u8; 256]> {
    let ring = heap_alloc_bytes(cap);
    return ring;
}

fn inspect_session(id: u64, user: &UserProfile, buf: &[u8; 256]) {
    let checksum: u32 = compute_crc(id, buf);
    emit_telemetry(user.name, checksum);
}`,
      },
      {
        path: 'ir/memory_map.ir',
        language: 'ir',
        content: `; Simulated Blood IR Memory Layout
%frame_0 = stack.frame @main [size: 48B]
%frame_1 = stack.frame @alloc_profile [size: 32B]
%heap_0  = heap.alloc UserProfile [addr: 0x6000_1040, 64B]
%heap_1  = heap.alloc RingBuffer  [addr: 0x6000_1200, 256B]
%frame_2 = stack.frame @inspect_session [size: 40B]
ret.clean %frame_0 -> all heap handles released`,
      },
    ],
    functions: [
      {
        id: 'fn_main',
        name: 'main',
        module: 'stack_heap',
        layer: 'core',
        position: [-3.2, 1.4, 0],
        avgDurationMs: 4.2,
        callCount: 1,
        codeRange: [10, 20],
        signature: 'fn main() -> i32',
        description: 'Entry coordinator allocating stack descriptors and orchestrating heap lifecycles.',
        file: 'src/stack_heap.bl',
      },
      {
        id: 'fn_alloc_profile',
        name: 'alloc_profile',
        module: 'allocator',
        layer: 'memory',
        position: [-0.4, 2.2, -1.6],
        avgDurationMs: 3.1,
        callCount: 1,
        codeRange: [22, 26],
        signature: 'fn alloc_profile(name: str, role: str) -> Box<UserProfile>',
        description: 'Requests 64-byte heap slot and returns an owned Box pointer to main.',
        file: 'src/stack_heap.bl',
      },
      {
        id: 'fn_alloc_ring',
        name: 'alloc_ring_buffer',
        module: 'allocator',
        layer: 'memory',
        position: [0.4, 0.2, 1.8],
        avgDurationMs: 2.8,
        callCount: 1,
        codeRange: [28, 31],
        signature: 'fn alloc_ring_buffer(cap: usize) -> Box<[u8; 256]>',
        description: 'Reserves 256-byte contiguous ring buffer on the managed heap.',
        file: 'src/stack_heap.bl',
      },
      {
        id: 'fn_inspect',
        name: 'inspect_session',
        module: 'telemetry',
        layer: 'runtime',
        position: [2.8, 1.6, 0.2],
        avgDurationMs: 3.4,
        callCount: 1,
        codeRange: [33, 36],
        signature: 'fn inspect_session(id: u64, user: &UserProfile, buf: &[u8; 256])',
        description: 'Borrows immutable references to heap objects and computes session CRC.',
        file: 'src/stack_heap.bl',
      },
      {
        id: 'fn_crc',
        name: 'compute_crc',
        module: 'crypto',
        layer: 'io',
        position: [4.2, -0.8, -1.2],
        avgDurationMs: 1.3,
        callCount: 1,
        codeRange: [34, 34],
        signature: 'fn compute_crc(id: u64, buf: &[u8; 256]) -> u32',
        description: 'Leaf checksum pass reading borrowed ring buffer bytes.',
        file: 'src/stack_heap.bl',
      },
    ],
    edges: [
      { id: 'e1', from: 'fn_main', to: 'fn_alloc_profile', label: 'alloc Box<UserProfile>', weight: 2 },
      { id: 'e2', from: 'fn_main', to: 'fn_alloc_ring', label: 'alloc [u8; 256]', weight: 2 },
      { id: 'e3', from: 'fn_main', to: 'fn_inspect', label: '&user_ptr, &buf_ptr', weight: 3 },
      { id: 'e4', from: 'fn_inspect', to: 'fn_crc', label: 'u64 + &[u8]', weight: 1 },
    ],
    diagnostics: [
      {
        id: 'd_sh_1',
        severity: 'info',
        line: 17,
        file: 'src/stack_heap.bl',
        title: 'Deterministic Cleanup Verified',
        detail: 'Both heap allocations (0x6000_1040, 0x6000_1200) are released in reverse LIFO order.',
      },
    ],
    steps: [
      {
        stepIndex: 0,
        line: 10,
        file: 'src/stack_heap.bl',
        activeFunctionId: 'fn_main',
        callStack: ['main'],
        instruction: 'PUSH stack frame main() [48B]',
        consoleOutput: { level: 'sys', text: '[SIM] Booting Blood X-Ray trace: stack_heap.bl' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'stk_main',
            label: 'frame::main',
            region: 'stack',
            address: '0x7FFF_0100',
            sizeBytes: 48,
            ownerFn: 'main',
            valuePreview: 'ret: 0x0040_10A0',
          },
        ],
        cpuPct: 14,
        heapBytes: 0,
        stackBytes: 48,
        durationMs: 0.8,
      },
      {
        stepIndex: 1,
        line: 11,
        file: 'src/stack_heap.bl',
        activeFunctionId: 'fn_main',
        callStack: ['main'],
        instruction: 'STORE session_id = 0x7F10_A92C on stack',
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'stk_sid',
            label: 'session_id: u64',
            region: 'stack',
            address: '0x7FFF_0120',
            sizeBytes: 8,
            ownerFn: 'main',
            valuePreview: '0x7F10_A92C',
          },
        ],
        cpuPct: 19,
        heapBytes: 0,
        stackBytes: 56,
        durationMs: 1.9,
      },
      {
        stepIndex: 2,
        line: 22,
        file: 'src/stack_heap.bl',
        activeFunctionId: 'fn_alloc_profile',
        callStack: ['main', 'alloc_profile'],
        instruction: 'CALL alloc_profile("Alice", "Dev") -> PUSH frame',
        dataFlow: {
          from: 'fn_main',
          to: 'fn_alloc_profile',
          label: 'args',
          payload: '("Alice", "Dev")',
        },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'stk_alloc_p',
            label: 'frame::alloc_profile',
            region: 'stack',
            address: '0x7FFF_0160',
            sizeBytes: 32,
            ownerFn: 'alloc_profile',
            valuePreview: 'name="Alice", role="Dev"',
          },
        ],
        cpuPct: 36,
        heapBytes: 0,
        stackBytes: 88,
        durationMs: 3.4,
      },
      {
        stepIndex: 3,
        line: 23,
        file: 'src/stack_heap.bl',
        activeFunctionId: 'fn_alloc_profile',
        callStack: ['main', 'alloc_profile'],
        instruction: 'HEAP_ALLOC UserProfile (64B) @ 0x6000_1040',
        consoleOutput: { level: 'info', text: 'Allocated UserProfile { name: "Alice", role: "Dev" }' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_user',
            label: 'UserProfile',
            region: 'heap',
            address: '0x6000_1040',
            sizeBytes: 64,
            ownerFn: 'alloc_profile',
            valuePreview: '{ name: "Alice", role: "Dev" }',
          },
          {
            type: 'alloc',
            blockId: 'stk_user_ptr',
            label: 'user_ptr: Box<User>',
            region: 'stack',
            address: '0x7FFF_0130',
            sizeBytes: 16,
            ownerFn: 'main',
            pointerTo: 'heap_user',
            valuePreview: '*0x6000_1040',
          },
        ],
        cpuPct: 48,
        heapBytes: 64,
        stackBytes: 104,
        durationMs: 5.5,
      },
      {
        stepIndex: 4,
        line: 28,
        file: 'src/stack_heap.bl',
        activeFunctionId: 'fn_alloc_ring',
        callStack: ['main', 'alloc_ring_buffer'],
        instruction: 'POP alloc_profile; CALL alloc_ring_buffer(256)',
        dataFlow: {
          from: 'fn_main',
          to: 'fn_alloc_ring',
          label: 'cap',
          payload: '256 bytes',
        },
        memoryEvents: [
          {
            type: 'release',
            blockId: 'stk_alloc_p',
            label: 'frame::alloc_profile',
            region: 'stack',
            address: '0x7FFF_0160',
            sizeBytes: 32,
            ownerFn: 'alloc_profile',
            valuePreview: 'popped',
          },
          {
            type: 'alloc',
            blockId: 'heap_ring',
            label: 'RingBuffer[256]',
            region: 'heap',
            address: '0x6000_1200',
            sizeBytes: 256,
            ownerFn: 'main',
            valuePreview: '[0x00, 0x1A, ... 256B]',
          },
          {
            type: 'alloc',
            blockId: 'stk_buf_ptr',
            label: 'buf_ptr: Box<[u8]>',
            region: 'stack',
            address: '0x7FFF_0140',
            sizeBytes: 16,
            ownerFn: 'main',
            pointerTo: 'heap_ring',
            valuePreview: '*0x6000_1200',
          },
        ],
        cpuPct: 62,
        heapBytes: 320,
        stackBytes: 88,
        durationMs: 7.9,
      },
      {
        stepIndex: 5,
        line: 33,
        file: 'src/stack_heap.bl',
        activeFunctionId: 'fn_inspect',
        callStack: ['main', 'inspect_session'],
        instruction: 'BORROW &user_ptr, &buf_ptr -> inspect_session',
        dataFlow: {
          from: 'fn_main',
          to: 'fn_inspect',
          label: 'borrows',
          payload: '&UserProfile, &[u8;256]',
        },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'stk_inspect',
            label: 'frame::inspect_session',
            region: 'stack',
            address: '0x7FFF_0180',
            sizeBytes: 40,
            ownerFn: 'inspect_session',
            pointerTo: 'heap_user',
            valuePreview: 'refs: 2 active',
          },
          {
            type: 'access',
            blockId: 'heap_user',
            label: 'UserProfile',
            region: 'heap',
            address: '0x6000_1040',
            sizeBytes: 64,
            ownerFn: 'inspect_session',
            valuePreview: 'READ user.name="Alice"',
          },
        ],
        cpuPct: 74,
        heapBytes: 320,
        stackBytes: 128,
        durationMs: 10.2,
      },
      {
        stepIndex: 6,
        line: 34,
        file: 'src/stack_heap.bl',
        activeFunctionId: 'fn_crc',
        callStack: ['main', 'inspect_session', 'compute_crc'],
        instruction: 'READ heap_ring -> CRC32 = 0x9E37_79B9',
        dataFlow: {
          from: 'fn_inspect',
          to: 'fn_crc',
          label: 'slice',
          payload: '256B -> 0x9E37_79B9',
        },
        consoleOutput: { level: 'info', text: 'Telemetry emitted: user=Alice crc=0x9E3779B9' },
        memoryEvents: [
          {
            type: 'access',
            blockId: 'heap_ring',
            label: 'RingBuffer[256]',
            region: 'heap',
            address: '0x6000_1200',
            sizeBytes: 256,
            ownerFn: 'compute_crc',
            valuePreview: 'CRC32=0x9E3779B9',
          },
        ],
        cpuPct: 68,
        heapBytes: 320,
        stackBytes: 128,
        durationMs: 12.1,
      },
      {
        stepIndex: 7,
        line: 17,
        file: 'src/stack_heap.bl',
        activeFunctionId: 'fn_main',
        callStack: ['main'],
        instruction: 'RELEASE heap_ring @ 0x6000_1200 & heap_user @ 0x6000_1040',
        consoleOutput: { level: 'sys', text: '[SIM] Scope exit: 2/2 heap blocks freed cleanly.' },
        memoryEvents: [
          {
            type: 'release',
            blockId: 'stk_inspect',
            label: 'frame::inspect_session',
            region: 'stack',
            address: '0x7FFF_0180',
            sizeBytes: 40,
            ownerFn: 'inspect_session',
            valuePreview: 'popped',
          },
          {
            type: 'release',
            blockId: 'heap_ring',
            label: 'RingBuffer[256]',
            region: 'heap',
            address: '0x6000_1200',
            sizeBytes: 256,
            ownerFn: 'main',
            valuePreview: 'freed',
          },
          {
            type: 'release',
            blockId: 'heap_user',
            label: 'UserProfile',
            region: 'heap',
            address: '0x6000_1040',
            sizeBytes: 64,
            ownerFn: 'main',
            valuePreview: 'freed',
          },
        ],
        cpuPct: 12,
        heapBytes: 0,
        stackBytes: 56,
        durationMs: 14.8,
      },
    ],
  },

  {
    id: 'memory-allocation',
    title: 'Arena Memory Allocator',
    subtitle: 'Slab Reservation, Active Mutation & Bulk Release',
    category: 'Memory',
    safetyStatus: 'safe',
    estimatedDurationMs: 11.4,
    entryFile: 'src/arena_alloc.bl',
    description:
      'Demonstrates Blood region/arena allocation where multiple vertex and index buffers live inside a single tracked arena and release deterministically together.',
    highlights: ['Region Arena', 'Zero Fragmentation', 'Bulk Deallocation', 'Address Map'],
    files: [
      {
        path: 'src/arena_alloc.bl',
        language: 'blood',
        content: `// BLOOD X-RAY — Arena Allocation Demo (Simulated)
module memory::arena;

fn main() -> i32 {
    let arena = Arena::new(4096);
    let verts = arena.alloc_slice::<f32>(512);
    let indices = arena.alloc_slice::<u32>(256);

    populate_mesh(&mut verts, &mut indices);
    upload_gpu_staging(&verts, &indices);

    arena.reset();
    return 0;
}

fn populate_mesh(v: &mut [f32], i: &mut [u32]) {
    write_quad_geometry(v, i);
}

fn upload_gpu_staging(v: &[f32], i: &[u32]) {
    dma_transfer(v.len() + i.len());
}`,
      },
    ],
    functions: [
      {
        id: 'fn_main',
        name: 'main',
        module: 'arena',
        layer: 'core',
        position: [-3.0, 1.0, 0.4],
        avgDurationMs: 2.6,
        callCount: 1,
        codeRange: [4, 14],
        signature: 'fn main() -> i32',
        description: 'Creates 4KB linear arena and orchestrates mesh staging.',
        file: 'src/arena_alloc.bl',
      },
      {
        id: 'fn_arena_new',
        name: 'Arena::new',
        module: 'allocator',
        layer: 'memory',
        position: [-0.8, 2.4, -1.5],
        avgDurationMs: 1.9,
        callCount: 1,
        codeRange: [5, 5],
        signature: 'fn Arena::new(capacity: usize) -> Arena',
        description: 'Reserves aligned 4096-byte slab from page allocator.',
        file: 'src/arena_alloc.bl',
      },
      {
        id: 'fn_populate',
        name: 'populate_mesh',
        module: 'geometry',
        layer: 'runtime',
        position: [1.2, 0.6, 1.6],
        avgDurationMs: 3.8,
        callCount: 1,
        codeRange: [16, 18],
        signature: 'fn populate_mesh(v: &mut [f32], i: &mut [u32])',
        description: 'Mutates vertex and index buffers in-place inside arena.',
        file: 'src/arena_alloc.bl',
      },
      {
        id: 'fn_upload',
        name: 'upload_gpu_staging',
        module: 'dma',
        layer: 'io',
        position: [3.4, 1.5, -0.6],
        avgDurationMs: 3.1,
        callCount: 1,
        codeRange: [20, 22],
        signature: 'fn upload_gpu_staging(v: &[f32], i: &[u32])',
        description: 'Streams vertex/index slabs to staging bus.',
        file: 'src/arena_alloc.bl',
      },
    ],
    edges: [
      { id: 'ae1', from: 'fn_main', to: 'fn_arena_new', label: 'reserve 4096B', weight: 2 },
      { id: 'ae2', from: 'fn_main', to: 'fn_populate', label: '&mut verts, &mut idx', weight: 3 },
      { id: 'ae3', from: 'fn_main', to: 'fn_upload', label: '&verts, &idx', weight: 2 },
    ],
    diagnostics: [
      {
        id: 'd_ar_1',
        severity: 'info',
        line: 12,
        file: 'src/arena_alloc.bl',
        title: 'Linear Arena Reset',
        detail: 'Single O(1) pointer rewind reclaims 3072 allocated bytes with zero leaks.',
      },
    ],
    steps: [
      {
        stepIndex: 0,
        line: 5,
        file: 'src/arena_alloc.bl',
        activeFunctionId: 'fn_arena_new',
        callStack: ['main', 'Arena::new'],
        instruction: 'MMAP linear slab 4096B @ 0x6200_0000',
        consoleOutput: { level: 'sys', text: '[ARENA] Reserved 4096B contiguous slab' },
        dataFlow: { from: 'fn_main', to: 'fn_arena_new', label: 'cap', payload: '4096B' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'stk_arena_hdr',
            label: 'arena: ArenaHeader',
            region: 'stack',
            address: '0x7FFF_0400',
            sizeBytes: 24,
            ownerFn: 'main',
            pointerTo: 'heap_slab',
            valuePreview: 'offset=0, cap=4096',
          },
          {
            type: 'alloc',
            blockId: 'heap_slab',
            label: 'ArenaSlab[4096]',
            region: 'heap',
            address: '0x6200_0000',
            sizeBytes: 4096,
            ownerFn: 'Arena::new',
            valuePreview: 'free=4096B',
          },
        ],
        cpuPct: 24,
        heapBytes: 4096,
        stackBytes: 24,
        durationMs: 1.8,
      },
      {
        stepIndex: 1,
        line: 6,
        file: 'src/arena_alloc.bl',
        activeFunctionId: 'fn_main',
        callStack: ['main'],
        instruction: 'BUMP_ALLOC verts: [f32; 512] (2048B)',
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_verts',
            label: 'verts: [f32; 512]',
            region: 'heap',
            address: '0x6200_0000',
            sizeBytes: 2048,
            ownerFn: 'main',
            valuePreview: '512 floats (0x000..0x800)',
          },
          {
            type: 'alloc',
            blockId: 'stk_verts_ptr',
            label: 'verts_slice',
            region: 'stack',
            address: '0x7FFF_0420',
            sizeBytes: 16,
            ownerFn: 'main',
            pointerTo: 'heap_verts',
            valuePreview: 'len=512',
          },
        ],
        cpuPct: 35,
        heapBytes: 4096,
        stackBytes: 40,
        durationMs: 3.4,
      },
      {
        stepIndex: 2,
        line: 7,
        file: 'src/arena_alloc.bl',
        activeFunctionId: 'fn_main',
        callStack: ['main'],
        instruction: 'BUMP_ALLOC indices: [u32; 256] (1024B)',
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_idx',
            label: 'indices: [u32; 256]',
            region: 'heap',
            address: '0x6200_0800',
            sizeBytes: 1024,
            ownerFn: 'main',
            valuePreview: '256 u32s',
          },
          {
            type: 'alloc',
            blockId: 'stk_idx_ptr',
            label: 'idx_slice',
            region: 'stack',
            address: '0x7FFF_0430',
            sizeBytes: 16,
            ownerFn: 'main',
            pointerTo: 'heap_idx',
            valuePreview: 'len=256',
          },
        ],
        cpuPct: 42,
        heapBytes: 4096,
        stackBytes: 56,
        durationMs: 5.0,
      },
      {
        stepIndex: 3,
        line: 16,
        file: 'src/arena_alloc.bl',
        activeFunctionId: 'fn_populate',
        callStack: ['main', 'populate_mesh'],
        instruction: 'WRITE geometry into verts & indices',
        dataFlow: { from: 'fn_main', to: 'fn_populate', label: 'mut slices', payload: '3072B' },
        consoleOutput: { level: 'info', text: 'Populated 512 vertices & 256 indices in arena' },
        memoryEvents: [
          {
            type: 'access',
            blockId: 'heap_verts',
            label: 'verts: [f32; 512]',
            region: 'heap',
            address: '0x6200_0000',
            sizeBytes: 2048,
            ownerFn: 'populate_mesh',
            valuePreview: 'MUTATED [0.0, 1.0, -1.0...]',
          },
          {
            type: 'access',
            blockId: 'heap_idx',
            label: 'indices: [u32; 256]',
            region: 'heap',
            address: '0x6200_0800',
            sizeBytes: 1024,
            ownerFn: 'populate_mesh',
            valuePreview: 'MUTATED [0, 1, 2, ...]',
          },
        ],
        cpuPct: 76,
        heapBytes: 4096,
        stackBytes: 80,
        durationMs: 7.6,
      },
      {
        stepIndex: 4,
        line: 20,
        file: 'src/arena_alloc.bl',
        activeFunctionId: 'fn_upload',
        callStack: ['main', 'upload_gpu_staging'],
        instruction: 'DMA_TRANSFER 3072B -> staging channel',
        dataFlow: { from: 'fn_main', to: 'fn_upload', label: 'dma', payload: '3072B staging' },
        consoleOutput: { level: 'info', text: 'DMA staging transfer complete (3.0 KB)' },
        memoryEvents: [
          {
            type: 'access',
            blockId: 'heap_slab',
            label: 'ArenaSlab[4096]',
            region: 'heap',
            address: '0x6200_0000',
            sizeBytes: 4096,
            ownerFn: 'upload_gpu_staging',
            valuePreview: 'DMA read 3072B',
          },
        ],
        cpuPct: 65,
        heapBytes: 4096,
        stackBytes: 72,
        durationMs: 9.7,
      },
      {
        stepIndex: 5,
        line: 12,
        file: 'src/arena_alloc.bl',
        activeFunctionId: 'fn_main',
        callStack: ['main'],
        instruction: 'ARENA_RESET -> O(1) bulk deallocation',
        consoleOutput: { level: 'sys', text: '[ARENA] Bulk release complete. 0B retained.' },
        memoryEvents: [
          {
            type: 'release',
            blockId: 'heap_verts',
            label: 'verts: [f32; 512]',
            region: 'heap',
            address: '0x6200_0000',
            sizeBytes: 2048,
            ownerFn: 'main',
            valuePreview: 'released',
          },
          {
            type: 'release',
            blockId: 'heap_idx',
            label: 'indices: [u32; 256]',
            region: 'heap',
            address: '0x6200_0800',
            sizeBytes: 1024,
            ownerFn: 'main',
            valuePreview: 'released',
          },
          {
            type: 'release',
            blockId: 'heap_slab',
            label: 'ArenaSlab[4096]',
            region: 'heap',
            address: '0x6200_0000',
            sizeBytes: 4096,
            ownerFn: 'main',
            valuePreview: 'freed',
          },
        ],
        cpuPct: 10,
        heapBytes: 0,
        stackBytes: 24,
        durationMs: 11.4,
      },
    ],
  },

  {
    id: 'function-call',
    title: 'Compiler Pipeline Call Graph',
    subtitle: 'Multi-Stage Recursive & Nested Call Stack Trace',
    category: 'Execution',
    safetyStatus: 'safe',
    estimatedDurationMs: 22.6,
    entryFile: 'src/pipeline.bl',
    description:
      'Traces a multi-stage software pipeline from lexer through AST parsing, type resolution, IR emission, and CFG optimization with animated parent-child calls.',
    highlights: ['5 Pipeline Stages', 'Deep Call Stack', 'Timing Bottleneck', 'AST -> IR Flow'],
    files: [
      {
        path: 'src/pipeline.bl',
        language: 'blood',
        content: `// BLOOD X-RAY — Compiler Pipeline Call Graph (Simulated)
module compiler::pipeline;

fn main() -> i32 {
    let src = load_source("kernel.bl");
    let tokens = tokenize(&src);
    let ast = parse_ast(&tokens);
    let typed = resolve_types(ast);
    let ir = emit_ir(typed);
    optimize_cfg(ir);
    return 0;
}

fn tokenize(src: &str) -> Vec<Token> {
    return scan_lexemes(src);
}

fn parse_ast(tokens: &Vec<Token>) -> AstTree {
    return build_nodes(tokens);
}

fn resolve_types(ast: AstTree) -> TypedAst {
    return unify_constraints(ast);
}

fn emit_ir(typed: TypedAst) -> IrModule {
    return lower_to_ssa(typed);
}

fn optimize_cfg(ir: IrModule) {
    dead_code_eliminate(ir);
}`,
      },
    ],
    functions: [
      {
        id: 'fn_main',
        name: 'main',
        module: 'driver',
        layer: 'core',
        position: [-4.0, 2.0, 0],
        avgDurationMs: 2.1,
        callCount: 1,
        codeRange: [4, 12],
        signature: 'fn main() -> i32',
        description: 'Driver orchestrating each compiler phase sequentially.',
        file: 'src/pipeline.bl',
      },
      {
        id: 'fn_tokenize',
        name: 'tokenize',
        module: 'lexer',
        layer: 'io',
        position: [-2.0, 0.4, 2.0],
        avgDurationMs: 3.4,
        callCount: 1,
        codeRange: [14, 16],
        signature: 'fn tokenize(src: &str) -> Vec<Token>',
        description: 'Converts raw UTF-8 source buffer into structured lexeme tokens.',
        file: 'src/pipeline.bl',
      },
      {
        id: 'fn_parse',
        name: 'parse_ast',
        module: 'parser',
        layer: 'runtime',
        position: [0.0, 1.8, -1.6],
        avgDurationMs: 5.2,
        callCount: 1,
        codeRange: [18, 20],
        signature: 'fn parse_ast(tokens: &Vec<Token>) -> AstTree',
        description: 'Builds recursive-descent abstract syntax tree in arena memory.',
        file: 'src/pipeline.bl',
      },
      {
        id: 'fn_resolve',
        name: 'resolve_types',
        module: 'typeck',
        layer: 'core',
        position: [2.0, -0.4, 1.5],
        avgDurationMs: 6.8,
        callCount: 1,
        codeRange: [22, 24],
        signature: 'fn resolve_types(ast: AstTree) -> TypedAst',
        description: 'Runs Hindley-Milner constraint unification across AST nodes (hotspot).',
        file: 'src/pipeline.bl',
      },
      {
        id: 'fn_emit',
        name: 'emit_ir',
        module: 'codegen',
        layer: 'memory',
        position: [3.6, 1.8, -0.8],
        avgDurationMs: 2.9,
        callCount: 1,
        codeRange: [26, 28],
        signature: 'fn emit_ir(typed: TypedAst) -> IrModule',
        description: 'Lowers typed expressions into SSA register blocks.',
        file: 'src/pipeline.bl',
      },
      {
        id: 'fn_opt',
        name: 'optimize_cfg',
        module: 'opt',
        layer: 'runtime',
        position: [4.8, -0.6, 0.4],
        avgDurationMs: 2.2,
        callCount: 1,
        codeRange: [30, 32],
        signature: 'fn optimize_cfg(ir: IrModule)',
        description: 'Prunes unreachable basic blocks from control-flow graph.',
        file: 'src/pipeline.bl',
      },
    ],
    edges: [
      { id: 'pe1', from: 'fn_main', to: 'fn_tokenize', label: 'source str', weight: 2 },
      { id: 'pe2', from: 'fn_main', to: 'fn_parse', label: 'Vec<Token>', weight: 3 },
      { id: 'pe3', from: 'fn_main', to: 'fn_resolve', label: 'AstTree', weight: 4 },
      { id: 'pe4', from: 'fn_main', to: 'fn_emit', label: 'TypedAst', weight: 3 },
      { id: 'pe5', from: 'fn_main', to: 'fn_opt', label: 'IrModule', weight: 2 },
    ],
    diagnostics: [
      {
        id: 'd_fc_1',
        severity: 'warn',
        line: 23,
        file: 'src/pipeline.bl',
        title: 'Compute Hotspot: resolve_types',
        detail: 'Type unification accounts for 30.1% of total simulated pipeline duration.',
      },
    ],
    steps: [
      {
        stepIndex: 0,
        line: 5,
        file: 'src/pipeline.bl',
        activeFunctionId: 'fn_main',
        callStack: ['main'],
        instruction: 'LOAD source "kernel.bl" (1.4 KB)',
        consoleOutput: { level: 'sys', text: '[PIPELINE] Starting simulated frontend pass' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_src',
            label: 'SourceBuffer',
            region: 'heap',
            address: '0x6400_0100',
            sizeBytes: 1440,
            ownerFn: 'main',
            valuePreview: '"fn kernel_tick()..."',
          },
        ],
        cpuPct: 18,
        heapBytes: 1440,
        stackBytes: 48,
        durationMs: 2.1,
      },
      {
        stepIndex: 1,
        line: 14,
        file: 'src/pipeline.bl',
        activeFunctionId: 'fn_tokenize',
        callStack: ['main', 'tokenize'],
        instruction: 'SCAN 184 tokens from SourceBuffer',
        dataFlow: { from: 'fn_main', to: 'fn_tokenize', label: '&str', payload: '1440 chars' },
        consoleOutput: { level: 'info', text: 'Lexer emitted 184 tokens' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_tok',
            label: 'Vec<Token>',
            region: 'heap',
            address: '0x6400_0900',
            sizeBytes: 736,
            ownerFn: 'tokenize',
            valuePreview: '184 tokens',
          },
        ],
        cpuPct: 44,
        heapBytes: 2176,
        stackBytes: 80,
        durationMs: 5.5,
      },
      {
        stepIndex: 2,
        line: 18,
        file: 'src/pipeline.bl',
        activeFunctionId: 'fn_parse',
        callStack: ['main', 'parse_ast'],
        instruction: 'BUILD AstTree (62 nodes)',
        dataFlow: { from: 'fn_main', to: 'fn_parse', label: 'tokens', payload: '184 tokens' },
        consoleOutput: { level: 'info', text: 'AST constructed (62 syntax nodes)' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_ast',
            label: 'AstTree[62]',
            region: 'heap',
            address: '0x6400_1200',
            sizeBytes: 1984,
            ownerFn: 'parse_ast',
            valuePreview: 'Program -> 4 FnDecls',
          },
        ],
        cpuPct: 68,
        heapBytes: 4160,
        stackBytes: 112,
        durationMs: 10.7,
      },
      {
        stepIndex: 3,
        line: 22,
        file: 'src/pipeline.bl',
        activeFunctionId: 'fn_resolve',
        callStack: ['main', 'resolve_types'],
        instruction: 'UNIFY 94 type constraints (HOTSPOT)',
        dataFlow: { from: 'fn_main', to: 'fn_resolve', label: 'AstTree', payload: '62 nodes' },
        consoleOutput: { level: 'warn', text: 'Type inference peak CPU utilization (89%)' },
        memoryEvents: [
          {
            type: 'access',
            blockId: 'heap_ast',
            label: 'AstTree[62]',
            region: 'heap',
            address: '0x6400_1200',
            sizeBytes: 1984,
            ownerFn: 'resolve_types',
            valuePreview: 'TypedAst annotated',
          },
        ],
        cpuPct: 89,
        heapBytes: 4160,
        stackBytes: 128,
        durationMs: 17.5,
      },
      {
        stepIndex: 4,
        line: 26,
        file: 'src/pipeline.bl',
        activeFunctionId: 'fn_emit',
        callStack: ['main', 'emit_ir'],
        instruction: 'LOWER TypedAst -> SSA IR blocks',
        dataFlow: { from: 'fn_main', to: 'fn_emit', label: 'TypedAst', payload: 'SSA Lowering' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_ir',
            label: 'IrModule[SSA]',
            region: 'heap',
            address: '0x6400_2000',
            sizeBytes: 1024,
            ownerFn: 'emit_ir',
            valuePreview: '14 basic blocks',
          },
          {
            type: 'release',
            blockId: 'heap_tok',
            label: 'Vec<Token>',
            region: 'heap',
            address: '0x6400_0900',
            sizeBytes: 736,
            ownerFn: 'main',
            valuePreview: 'freed',
          },
        ],
        cpuPct: 54,
        heapBytes: 4448,
        stackBytes: 96,
        durationMs: 20.4,
      },
      {
        stepIndex: 5,
        line: 30,
        file: 'src/pipeline.bl',
        activeFunctionId: 'fn_opt',
        callStack: ['main', 'optimize_cfg'],
        instruction: 'DCE prune 3 dead basic blocks -> Complete',
        dataFlow: { from: 'fn_main', to: 'fn_opt', label: 'IrModule', payload: '14 -> 11 blocks' },
        consoleOutput: { level: 'sys', text: '[PIPELINE] Complete: 11 optimized IR blocks emitted' },
        memoryEvents: [
          {
            type: 'access',
            blockId: 'heap_ir',
            label: 'IrModule[SSA]',
            region: 'heap',
            address: '0x6400_2000',
            sizeBytes: 1024,
            ownerFn: 'optimize_cfg',
            valuePreview: '11 optimized blocks',
          },
          {
            type: 'release',
            blockId: 'heap_ast',
            label: 'AstTree[62]',
            region: 'heap',
            address: '0x6400_1200',
            sizeBytes: 1984,
            ownerFn: 'main',
            valuePreview: 'freed',
          },
        ],
        cpuPct: 32,
        heapBytes: 2464,
        stackBytes: 48,
        durationMs: 22.6,
      },
    ],
  },

  {
    id: 'data-flow',
    title: 'Streaming Data Flow Engine',
    subtitle: 'Channel Conduits, Transforms & Sink Backpressure',
    category: 'Architecture',
    safetyStatus: 'safe',
    estimatedDurationMs: 16.0,
    entryFile: 'src/stream_flow.bl',
    description:
      'Visualizes real-time telemetry packets moving from an ingress producer through normalization, anomaly filtering, and multi-sink dispatch.',
    highlights: ['Live Packet Streams', '4 Pipeline Nodes', 'Zero-Copy Slices', 'Backpressure Safe'],
    files: [
      {
        path: 'src/stream_flow.bl',
        language: 'blood',
        content: `// BLOOD X-RAY — Streaming Data Flow (Simulated)
module stream::router;

fn main() -> i32 {
    let raw = ingest_packets(128);
    let normalized = normalize_frames(raw);
    let alerts = filter_anomalies(&normalized);
    dispatch_sink(&normalized, &alerts);
    return 0;
}

fn ingest_packets(count: usize) -> PacketBatch {
    return read_nic_ring(count);
}

fn normalize_frames(batch: PacketBatch) -> FrameSlice {
    return decode_headers(batch);
}

fn filter_anomalies(frames: &FrameSlice) -> AlertList {
    return scan_thresholds(frames);
}

fn dispatch_sink(frames: &FrameSlice, alerts: &AlertList) {
    flush_telemetry(frames, alerts);
}`,
      },
    ],
    functions: [
      {
        id: 'fn_ingest',
        name: 'ingest_packets',
        module: 'ingress',
        layer: 'io',
        position: [-4.2, 0.8, 0.6],
        avgDurationMs: 3.0,
        callCount: 1,
        codeRange: [12, 14],
        signature: 'fn ingest_packets(count: usize) -> PacketBatch',
        description: 'Reads 128 incoming binary frames from NIC ring buffer.',
        file: 'src/stream_flow.bl',
      },
      {
        id: 'fn_norm',
        name: 'normalize_frames',
        module: 'transform',
        layer: 'runtime',
        position: [-1.4, 2.0, -1.2],
        avgDurationMs: 4.5,
        callCount: 1,
        codeRange: [16, 18],
        signature: 'fn normalize_frames(batch: PacketBatch) -> FrameSlice',
        description: 'Decodes wire headers into aligned memory slices.',
        file: 'src/stream_flow.bl',
      },
      {
        id: 'fn_filter',
        name: 'filter_anomalies',
        module: 'inspector',
        layer: 'core',
        position: [1.5, -0.4, 1.4],
        avgDurationMs: 5.1,
        callCount: 1,
        codeRange: [20, 22],
        signature: 'fn filter_anomalies(frames: &FrameSlice) -> AlertList',
        description: 'Scans normalized payloads against latency and integrity thresholds.',
        file: 'src/stream_flow.bl',
      },
      {
        id: 'fn_sink',
        name: 'dispatch_sink',
        module: 'egress',
        layer: 'io',
        position: [4.0, 1.2, -0.4],
        avgDurationMs: 3.4,
        callCount: 1,
        codeRange: [24, 26],
        signature: 'fn dispatch_sink(frames: &FrameSlice, alerts: &AlertList)',
        description: 'Flushes clean batches and priority alerts to storage bus.',
        file: 'src/stream_flow.bl',
      },
    ],
    edges: [
      { id: 'df1', from: 'fn_ingest', to: 'fn_norm', label: 'PacketBatch (4KB)', weight: 3 },
      { id: 'df2', from: 'fn_norm', to: 'fn_filter', label: 'FrameSlice', weight: 4 },
      { id: 'df3', from: 'fn_filter', to: 'fn_sink', label: 'AlertList', weight: 2 },
      { id: 'df4', from: 'fn_norm', to: 'fn_sink', label: 'Zero-Copy Frames', weight: 3 },
    ],
    diagnostics: [
      {
        id: 'd_df_1',
        severity: 'info',
        line: 7,
        file: 'src/stream_flow.bl',
        title: 'Zero-Copy Borrow Active',
        detail: 'filter_anomalies borrows FrameSlice without duplicating the 4KB heap buffer.',
      },
    ],
    steps: [
      {
        stepIndex: 0,
        line: 12,
        file: 'src/stream_flow.bl',
        activeFunctionId: 'fn_ingest',
        callStack: ['main', 'ingest_packets'],
        instruction: 'INGEST 128 packets -> PacketBatch (4096B)',
        consoleOutput: { level: 'sys', text: '[STREAM] Ingested 128 raw network packets' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_pkt',
            label: 'PacketBatch[128]',
            region: 'heap',
            address: '0x6800_0000',
            sizeBytes: 4096,
            ownerFn: 'ingest_packets',
            valuePreview: '128 raw frames',
          },
        ],
        cpuPct: 31,
        heapBytes: 4096,
        stackBytes: 48,
        durationMs: 3.0,
      },
      {
        stepIndex: 1,
        line: 16,
        file: 'src/stream_flow.bl',
        activeFunctionId: 'fn_norm',
        callStack: ['main', 'normalize_frames'],
        instruction: 'DECODE wire headers -> FrameSlice',
        dataFlow: { from: 'fn_ingest', to: 'fn_norm', label: 'PacketBatch', payload: '4096B raw' },
        consoleOutput: { level: 'info', text: 'Normalized 128 frames (zero-copy view ready)' },
        memoryEvents: [
          {
            type: 'access',
            blockId: 'heap_pkt',
            label: 'PacketBatch[128]',
            region: 'heap',
            address: '0x6800_0000',
            sizeBytes: 4096,
            ownerFn: 'normalize_frames',
            valuePreview: 'aligned FrameSlice',
          },
          {
            type: 'alloc',
            blockId: 'stk_slice',
            label: 'FrameSlice ptr',
            region: 'stack',
            address: '0x7FFF_0800',
            sizeBytes: 16,
            ownerFn: 'main',
            pointerTo: 'heap_pkt',
            valuePreview: 'ptr=0x6800_0000, len=128',
          },
        ],
        cpuPct: 58,
        heapBytes: 4096,
        stackBytes: 64,
        durationMs: 7.5,
      },
      {
        stepIndex: 2,
        line: 20,
        file: 'src/stream_flow.bl',
        activeFunctionId: 'fn_filter',
        callStack: ['main', 'filter_anomalies'],
        instruction: 'SCAN FrameSlice -> 2 anomaly spikes flagged',
        dataFlow: { from: 'fn_norm', to: 'fn_filter', label: '&FrameSlice', payload: '128 frames' },
        consoleOutput: { level: 'warn', text: 'Anomaly filter flagged 2 latency spikes (>12ms)' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_alerts',
            label: 'AlertList[2]',
            region: 'heap',
            address: '0x6800_1200',
            sizeBytes: 128,
            ownerFn: 'filter_anomalies',
            valuePreview: '[spike#42, spike#99]',
          },
        ],
        cpuPct: 72,
        heapBytes: 4224,
        stackBytes: 88,
        durationMs: 12.6,
      },
      {
        stepIndex: 3,
        line: 24,
        file: 'src/stream_flow.bl',
        activeFunctionId: 'fn_sink',
        callStack: ['main', 'dispatch_sink'],
        instruction: 'FLUSH FrameSlice + AlertList to telemetry sink',
        dataFlow: { from: 'fn_filter', to: 'fn_sink', label: '&AlertList', payload: '2 alerts flushed' },
        consoleOutput: { level: 'sys', text: '[STREAM] Dispatch complete; buffers reclaimed' },
        memoryEvents: [
          {
            type: 'release',
            blockId: 'heap_pkt',
            label: 'PacketBatch[128]',
            region: 'heap',
            address: '0x6800_0000',
            sizeBytes: 4096,
            ownerFn: 'main',
            valuePreview: 'freed',
          },
          {
            type: 'release',
            blockId: 'heap_alerts',
            label: 'AlertList[2]',
            region: 'heap',
            address: '0x6800_1200',
            sizeBytes: 128,
            ownerFn: 'main',
            valuePreview: 'freed',
          },
        ],
        cpuPct: 26,
        heapBytes: 0,
        stackBytes: 48,
        durationMs: 16.0,
      },
    ],
  },

  {
    id: 'memory-leak',
    title: 'Memory Leak Simulation',
    subtitle: 'Orphaned Heap Allocations & Leak Detector Alert',
    category: 'Safety',
    safetyStatus: 'warning',
    estimatedDurationMs: 18.2,
    entryFile: 'src/leak_sim.bl',
    description:
      'Simulates a classic session cache bug where temporary buffers are heap-allocated inside a loop while only one handle is freed, leaving orphaned blocks.',
    highlights: ['Leak Detection', 'Orphaned Blocks', 'Heap Growth Curve', 'Fix Guidance'],
    files: [
      {
        path: 'src/leak_sim.bl',
        language: 'blood',
        content: `// BLOOD X-RAY — Memory Leak Detection Demo (Simulated)
module diagnostics::leak_sim;

fn main() -> i32 {
    let cache_ctrl = init_cache();
    process_batch(1);
    process_batch(2);
    process_batch(3); // Forgot to release intermediate cache!
    cleanup_partial(cache_ctrl);
    return 0;
}

fn init_cache() -> Box<CacheHeader> {
    return heap_alloc(CacheHeader { entries: 0 });
}

fn process_batch(batch_id: u32) {
    let scratch = heap_alloc_bytes(512); // LEAK: handle dropped at scope exit!
    fill_scratch(scratch, batch_id);
    // Missing: release(scratch);
}

fn cleanup_partial(ctrl: Box<CacheHeader>) {
    release(ctrl);
}`,
      },
    ],
    functions: [
      {
        id: 'fn_main',
        name: 'main',
        module: 'leak_sim',
        layer: 'core',
        position: [-3.2, 1.4, 0],
        avgDurationMs: 2.4,
        callCount: 1,
        codeRange: [4, 11],
        signature: 'fn main() -> i32',
        description: 'Runs 3 batch cycles that silently accumulate unfreed heap slabs.',
        file: 'src/leak_sim.bl',
      },
      {
        id: 'fn_init',
        name: 'init_cache',
        module: 'cache',
        layer: 'memory',
        position: [-0.6, 2.2, -1.4],
        avgDurationMs: 1.8,
        callCount: 1,
        codeRange: [13, 15],
        signature: 'fn init_cache() -> Box<CacheHeader>',
        description: 'Allocates primary CacheHeader (properly released at exit).',
        file: 'src/leak_sim.bl',
      },
      {
        id: 'fn_batch',
        name: 'process_batch',
        module: 'worker',
        layer: 'runtime',
        position: [1.6, 0.2, 1.6],
        avgDurationMs: 12.2,
        callCount: 3,
        codeRange: [17, 21],
        signature: 'fn process_batch(batch_id: u32)',
        description: 'Allocates 512B scratch buffer on every call without releasing.',
        file: 'src/leak_sim.bl',
      },
      {
        id: 'fn_cleanup',
        name: 'cleanup_partial',
        module: 'cache',
        layer: 'memory',
        position: [3.6, 1.6, -0.6],
        avgDurationMs: 1.8,
        callCount: 1,
        codeRange: [23, 25],
        signature: 'fn cleanup_partial(ctrl: Box<CacheHeader>)',
        description: 'Releases CacheHeader while 1,536B of scratch blocks remain leaked.',
        file: 'src/leak_sim.bl',
      },
    ],
    edges: [
      { id: 'le1', from: 'fn_main', to: 'fn_init', label: 'alloc header', weight: 1 },
      { id: 'le2', from: 'fn_main', to: 'fn_batch', label: '3x batch_id', weight: 4 },
      { id: 'le3', from: 'fn_main', to: 'fn_cleanup', label: 'partial free', weight: 1 },
    ],
    diagnostics: [
      {
        id: 'd_lk_1',
        severity: 'error',
        line: 18,
        file: 'src/leak_sim.bl',
        title: '3 Orphaned Heap Allocations (1,536 B)',
        detail: 'scratch buffers @ 0x6A00_0200, 0x6A00_0500, 0x6A00_0800 lost all stack references.',
      },
      {
        id: 'd_lk_2',
        severity: 'warn',
        line: 20,
        file: 'src/leak_sim.bl',
        title: 'Missing release(scratch)',
        detail: 'Add deterministic release(scratch) or use a scoped Arena to eliminate leaks.',
      },
    ],
    steps: [
      {
        stepIndex: 0,
        line: 13,
        file: 'src/leak_sim.bl',
        activeFunctionId: 'fn_init',
        callStack: ['main', 'init_cache'],
        instruction: 'ALLOC CacheHeader (64B) @ 0x6A00_0040',
        consoleOutput: { level: 'sys', text: '[LEAK_SIM] CacheHeader initialized' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_ctrl',
            label: 'CacheHeader',
            region: 'heap',
            address: '0x6A00_0040',
            sizeBytes: 64,
            ownerFn: 'init_cache',
            valuePreview: 'entries=0',
          },
          {
            type: 'alloc',
            blockId: 'stk_ctrl',
            label: 'cache_ctrl',
            region: 'stack',
            address: '0x7FFF_0A00',
            sizeBytes: 16,
            ownerFn: 'main',
            pointerTo: 'heap_ctrl',
            valuePreview: '*0x6A00_0040',
          },
        ],
        cpuPct: 20,
        heapBytes: 64,
        stackBytes: 32,
        durationMs: 2.2,
      },
      {
        stepIndex: 1,
        line: 18,
        file: 'src/leak_sim.bl',
        activeFunctionId: 'fn_batch',
        callStack: ['main', 'process_batch(1)'],
        instruction: 'ALLOC scratch_1 (512B) -> handle dropped on return!',
        dataFlow: { from: 'fn_main', to: 'fn_batch', label: 'batch', payload: 'id=1' },
        consoleOutput: { level: 'warn', text: '[DETECTOR] Unfreed block scratch_1 @ 0x6A00_0200' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_leak_1',
            label: 'scratch_1 [LEAK]',
            region: 'heap',
            address: '0x6A00_0200',
            sizeBytes: 512,
            ownerFn: 'process_batch',
            valuePreview: 'batch=1 (unreachable)',
          },
          {
            type: 'leak_warn',
            blockId: 'heap_leak_1',
            label: 'scratch_1 [LEAK]',
            region: 'heap',
            address: '0x6A00_0200',
            sizeBytes: 512,
            ownerFn: 'process_batch',
            valuePreview: 'ORPHANED 512B',
          },
        ],
        cpuPct: 52,
        heapBytes: 576,
        stackBytes: 48,
        durationMs: 6.4,
      },
      {
        stepIndex: 2,
        line: 18,
        file: 'src/leak_sim.bl',
        activeFunctionId: 'fn_batch',
        callStack: ['main', 'process_batch(2)'],
        instruction: 'ALLOC scratch_2 (512B) -> orphaned!',
        dataFlow: { from: 'fn_main', to: 'fn_batch', label: 'batch', payload: 'id=2' },
        consoleOutput: { level: 'warn', text: '[DETECTOR] Unfreed block scratch_2 @ 0x6A00_0500' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_leak_2',
            label: 'scratch_2 [LEAK]',
            region: 'heap',
            address: '0x6A00_0500',
            sizeBytes: 512,
            ownerFn: 'process_batch',
            valuePreview: 'batch=2 (unreachable)',
          },
          {
            type: 'leak_warn',
            blockId: 'heap_leak_2',
            label: 'scratch_2 [LEAK]',
            region: 'heap',
            address: '0x6A00_0500',
            sizeBytes: 512,
            ownerFn: 'process_batch',
            valuePreview: 'ORPHANED 512B',
          },
        ],
        cpuPct: 68,
        heapBytes: 1088,
        stackBytes: 48,
        durationMs: 10.8,
      },
      {
        stepIndex: 3,
        line: 18,
        file: 'src/leak_sim.bl',
        activeFunctionId: 'fn_batch',
        callStack: ['main', 'process_batch(3)'],
        instruction: 'ALLOC scratch_3 (512B) -> orphaned!',
        dataFlow: { from: 'fn_main', to: 'fn_batch', label: 'batch', payload: 'id=3' },
        consoleOutput: { level: 'error', text: '[DETECTOR] Heap leak threshold exceeded: 1,536B orphaned' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_leak_3',
            label: 'scratch_3 [LEAK]',
            region: 'heap',
            address: '0x6A00_0800',
            sizeBytes: 512,
            ownerFn: 'process_batch',
            valuePreview: 'batch=3 (unreachable)',
          },
          {
            type: 'leak_warn',
            blockId: 'heap_leak_3',
            label: 'scratch_3 [LEAK]',
            region: 'heap',
            address: '0x6A00_0800',
            sizeBytes: 512,
            ownerFn: 'process_batch',
            valuePreview: 'ORPHANED 512B',
          },
        ],
        cpuPct: 79,
        heapBytes: 1600,
        stackBytes: 48,
        durationMs: 15.1,
      },
      {
        stepIndex: 4,
        line: 23,
        file: 'src/leak_sim.bl',
        activeFunctionId: 'fn_cleanup',
        callStack: ['main', 'cleanup_partial'],
        instruction: 'FREE CacheHeader only -> 3 heap blocks leaked!',
        dataFlow: { from: 'fn_main', to: 'fn_cleanup', label: 'ctrl', payload: '64B freed' },
        consoleOutput: {
          level: 'error',
          text: '[SUMMARY] Process exited with 1,536B leaked across 3 heap blocks.',
        },
        memoryEvents: [
          {
            type: 'release',
            blockId: 'heap_ctrl',
            label: 'CacheHeader',
            region: 'heap',
            address: '0x6A00_0040',
            sizeBytes: 64,
            ownerFn: 'cleanup_partial',
            valuePreview: 'freed',
          },
        ],
        cpuPct: 22,
        heapBytes: 1536,
        stackBytes: 16,
        durationMs: 18.2,
      },
    ],
  },

  {
    id: 'safe-vs-unsafe',
    title: 'Safe vs Unsafe Memory Access',
    subtitle: 'Bounds-Checked Slice vs Raw Pointer Use-After-Free',
    category: 'Safety',
    safetyStatus: 'critical',
    estimatedDurationMs: 13.5,
    entryFile: 'src/safety_audit.bl',
    description:
      'Compares a bounds-checked Blood safe buffer read against an unchecked unsafe raw pointer dereference after deallocation.',
    highlights: ['Safety Guardrails', 'Use-After-Free Trap', 'Unsafe Block Highlight', 'Sanitizer'],
    files: [
      {
        path: 'src/safety_audit.bl',
        language: 'blood',
        content: `// BLOOD X-RAY — Safe vs Unsafe Memory Audit (Simulated)
module security::audit;

fn main() -> i32 {
    safe_slice_read();
    unsafe_dangling_read();
    return 0;
}

fn safe_slice_read() {
    let vault = heap_alloc_array([10, 20, 30, 40]);
    let val = vault.get_checked(2); // Bounds verified
    log("Safe read OK");
    release(vault);
}

fn unsafe_dangling_read() {
    let raw_buf = heap_alloc_bytes(128);
    let raw_ptr = raw_buf.as_raw_ptr();
    release(raw_buf); // Freed prematurely!

    unsafe {
        let corrupted = *raw_ptr; // FAULT: Use-after-free!
        log_fault(corrupted);
    }
}`,
      },
    ],
    functions: [
      {
        id: 'fn_main',
        name: 'main',
        module: 'audit',
        layer: 'core',
        position: [-3.2, 1.4, 0],
        avgDurationMs: 2.0,
        callCount: 1,
        codeRange: [4, 8],
        signature: 'fn main() -> i32',
        description: 'Executes verified safe path followed by unsafe pointer path.',
        file: 'src/safety_audit.bl',
      },
      {
        id: 'fn_safe',
        name: 'safe_slice_read',
        module: 'safe_mem',
        layer: 'memory',
        position: [0.2, 2.2, -1.6],
        avgDurationMs: 5.1,
        callCount: 1,
        codeRange: [10, 15],
        signature: 'fn safe_slice_read()',
        description: 'Performs bounds-checked read and clean RAII release.',
        file: 'src/safety_audit.bl',
      },
      {
        id: 'fn_unsafe',
        name: 'unsafe_dangling_read',
        module: 'raw_ptr',
        layer: 'runtime',
        position: [2.2, -0.5, 1.4],
        avgDurationMs: 6.4,
        callCount: 1,
        codeRange: [17, 26],
        signature: 'fn unsafe_dangling_read()',
        description: 'Enters unsafe block and dereferences freed heap pointer (UAF fault).',
        file: 'src/safety_audit.bl',
      },
    ],
    edges: [
      { id: 'se1', from: 'fn_main', to: 'fn_safe', label: 'verified path', weight: 2 },
      { id: 'se2', from: 'fn_main', to: 'fn_unsafe', label: 'unsafe raw ptr', weight: 4 },
    ],
    diagnostics: [
      {
        id: 'd_su_1',
        severity: 'error',
        line: 23,
        file: 'src/safety_audit.bl',
        title: 'Use-After-Free in unsafe block',
        detail: 'raw_ptr dereferences 0x6E00_0400 after release(raw_buf) on line 20.',
      },
      {
        id: 'd_su_2',
        severity: 'info',
        line: 12,
        file: 'src/safety_audit.bl',
        title: 'Safe Slice Bounds Check Passed',
        detail: 'vault.get_checked(2) verified index < len(4) before heap read.',
      },
    ],
    steps: [
      {
        stepIndex: 0,
        line: 11,
        file: 'src/safety_audit.bl',
        activeFunctionId: 'fn_safe',
        callStack: ['main', 'safe_slice_read'],
        instruction: 'ALLOC safe vault [10, 20, 30, 40] @ 0x6E00_0100',
        dataFlow: { from: 'fn_main', to: 'fn_safe', label: 'safe', payload: 'checked slice' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_vault',
            label: 'vault: [i32; 4]',
            region: 'heap',
            address: '0x6E00_0100',
            sizeBytes: 16,
            ownerFn: 'safe_slice_read',
            valuePreview: '[10, 20, 30, 40]',
          },
          {
            type: 'alloc',
            blockId: 'stk_vault',
            label: 'vault_handle',
            region: 'stack',
            address: '0x7FFF_0C10',
            sizeBytes: 16,
            ownerFn: 'safe_slice_read',
            pointerTo: 'heap_vault',
            valuePreview: 'bounds: 0..4',
          },
        ],
        cpuPct: 28,
        heapBytes: 16,
        stackBytes: 32,
        durationMs: 2.8,
      },
      {
        stepIndex: 1,
        line: 12,
        file: 'src/safety_audit.bl',
        activeFunctionId: 'fn_safe',
        callStack: ['main', 'safe_slice_read'],
        instruction: 'CHECKED_READ vault[2] == 30 -> FREE vault',
        consoleOutput: { level: 'info', text: 'Safe read OK: vault[2] = 30 (bounds verified)' },
        memoryEvents: [
          {
            type: 'access',
            blockId: 'heap_vault',
            label: 'vault: [i32; 4]',
            region: 'heap',
            address: '0x6E00_0100',
            sizeBytes: 16,
            ownerFn: 'safe_slice_read',
            valuePreview: 'READ idx=2 -> 30',
          },
          {
            type: 'release',
            blockId: 'heap_vault',
            label: 'vault: [i32; 4]',
            region: 'heap',
            address: '0x6E00_0100',
            sizeBytes: 16,
            ownerFn: 'safe_slice_read',
            valuePreview: 'freed cleanly',
          },
        ],
        cpuPct: 34,
        heapBytes: 0,
        stackBytes: 32,
        durationMs: 6.2,
      },
      {
        stepIndex: 2,
        line: 18,
        file: 'src/safety_audit.bl',
        activeFunctionId: 'fn_unsafe',
        callStack: ['main', 'unsafe_dangling_read'],
        instruction: 'ALLOC raw_buf (128B) + create raw_ptr',
        dataFlow: { from: 'fn_main', to: 'fn_unsafe', label: 'unsafe', payload: '*mut u8' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_raw',
            label: 'raw_buf[128]',
            region: 'heap',
            address: '0x6E00_0400',
            sizeBytes: 128,
            ownerFn: 'unsafe_dangling_read',
            valuePreview: '0xCAFE_BABE...',
          },
          {
            type: 'alloc',
            blockId: 'stk_raw_ptr',
            label: 'raw_ptr: *u8',
            region: 'stack',
            address: '0x7FFF_0C60',
            sizeBytes: 8,
            ownerFn: 'unsafe_dangling_read',
            pointerTo: 'heap_raw',
            valuePreview: '*0x6E00_0400 (UNCHECKED)',
          },
        ],
        cpuPct: 50,
        heapBytes: 128,
        stackBytes: 40,
        durationMs: 9.4,
      },
      {
        stepIndex: 3,
        line: 20,
        file: 'src/safety_audit.bl',
        activeFunctionId: 'fn_unsafe',
        callStack: ['main', 'unsafe_dangling_read'],
        instruction: 'FREE raw_buf while raw_ptr still dangles!',
        consoleOutput: { level: 'warn', text: 'raw_buf freed; raw_ptr now dangling @ 0x6E00_0400' },
        memoryEvents: [
          {
            type: 'release',
            blockId: 'heap_raw',
            label: 'raw_buf[128]',
            region: 'heap',
            address: '0x6E00_0400',
            sizeBytes: 128,
            ownerFn: 'unsafe_dangling_read',
            valuePreview: 'FREED (DANGLING REF!)',
          },
        ],
        cpuPct: 56,
        heapBytes: 0,
        stackBytes: 40,
        durationMs: 11.2,
      },
      {
        stepIndex: 4,
        line: 23,
        file: 'src/safety_audit.bl',
        activeFunctionId: 'fn_unsafe',
        callStack: ['main', 'unsafe_dangling_read'],
        instruction: 'FAULT: *raw_ptr dereferenced after free!',
        consoleOutput: {
          level: 'error',
          text: '[SANITIZER] CRITICAL: Use-After-Free detected at 0x6E00_0400 inside unsafe block!',
        },
        memoryEvents: [
          {
            type: 'unsafe_access',
            blockId: 'heap_raw',
            label: 'raw_buf [UAF FAULT]',
            region: 'heap',
            address: '0x6E00_0400',
            sizeBytes: 128,
            ownerFn: 'unsafe_dangling_read',
            valuePreview: 'FAULT: USE-AFTER-FREE!',
          },
        ],
        cpuPct: 92,
        heapBytes: 0,
        stackBytes: 40,
        durationMs: 13.5,
      },
    ],
  },

  {
    id: 'concurrency-mesh',
    title: 'Async Worker & Shared State',
    subtitle: 'Task Dispatch, Lock-Free Queue & Reference Counting',
    category: 'Execution',
    safetyStatus: 'safe',
    estimatedDurationMs: 15.2,
    entryFile: 'src/worker_mesh.bl',
    description:
      'Illustrates a multi-worker task scheduler sharing reference-counted job descriptors across execution nodes with clean atomic teardown.',
    highlights: ['Shared Arc<Job>', 'Task Scheduler', 'Worker Topology', 'Atomic Teardown'],
    files: [
      {
        path: 'src/worker_mesh.bl',
        language: 'blood',
        content: `// BLOOD X-RAY — Async Worker Mesh (Simulated)
module async::mesh;

fn main() -> i32 {
    let job = arc_new(JobPayload { id: 77, weight: 8 });
    spawn_worker("worker-a", job.clone());
    spawn_worker("worker-b", job.clone());
    await_barrier();
    drop(job);
    return 0;
}

fn spawn_worker(name: str, job: Arc<JobPayload>) {
    execute_task(name, &job);
    drop(job);
}

fn execute_task(name: str, job: &JobPayload) {
    hash_payload(job.id, job.weight);
}`,
      },
    ],
    functions: [
      {
        id: 'fn_main',
        name: 'main',
        module: 'scheduler',
        layer: 'core',
        position: [-3.0, 1.8, 0],
        avgDurationMs: 2.5,
        callCount: 1,
        codeRange: [4, 11],
        signature: 'fn main() -> i32',
        description: 'Creates Arc<JobPayload> and dispatches concurrent worker clones.',
        file: 'src/worker_mesh.bl',
      },
      {
        id: 'fn_spawn_a',
        name: 'spawn_worker("a")',
        module: 'pool',
        layer: 'runtime',
        position: [0.0, 2.0, -1.8],
        avgDurationMs: 4.4,
        callCount: 1,
        codeRange: [13, 16],
        signature: 'fn spawn_worker(name: str, job: Arc<JobPayload>)',
        description: 'Worker A increments refcount to 2 and runs execute_task.',
        file: 'src/worker_mesh.bl',
      },
      {
        id: 'fn_spawn_b',
        name: 'spawn_worker("b")',
        module: 'pool',
        layer: 'runtime',
        position: [0.4, -0.4, 1.8],
        avgDurationMs: 4.6,
        callCount: 1,
        codeRange: [13, 16],
        signature: 'fn spawn_worker(name: str, job: Arc<JobPayload>)',
        description: 'Worker B increments refcount to 3 and runs execute_task.',
        file: 'src/worker_mesh.bl',
      },
      {
        id: 'fn_exec',
        name: 'execute_task',
        module: 'compute',
        layer: 'io',
        position: [3.6, 1.0, 0.0],
        avgDurationMs: 3.7,
        callCount: 2,
        codeRange: [18, 20],
        signature: 'fn execute_task(name: str, job: &JobPayload)',
        description: 'Hashes job payload and decrements refcount on completion.',
        file: 'src/worker_mesh.bl',
      },
    ],
    edges: [
      { id: 'wm1', from: 'fn_main', to: 'fn_spawn_a', label: 'Arc clone (+1)', weight: 2 },
      { id: 'wm2', from: 'fn_main', to: 'fn_spawn_b', label: 'Arc clone (+1)', weight: 2 },
      { id: 'wm3', from: 'fn_spawn_a', to: 'fn_exec', label: '&JobPayload', weight: 3 },
      { id: 'wm4', from: 'fn_spawn_b', to: 'fn_exec', label: '&JobPayload', weight: 3 },
    ],
    diagnostics: [
      {
        id: 'd_wm_1',
        severity: 'info',
        line: 9,
        file: 'src/worker_mesh.bl',
        title: 'Atomic RefCount Reached Zero',
        detail: 'Arc<JobPayload> reached strong_count=0 on final drop and deallocated cleanly.',
      },
    ],
    steps: [
      {
        stepIndex: 0,
        line: 5,
        file: 'src/worker_mesh.bl',
        activeFunctionId: 'fn_main',
        callStack: ['main'],
        instruction: 'ARC_NEW JobPayload (96B, strong=1)',
        consoleOutput: { level: 'sys', text: '[MESH] Created Arc<JobPayload> strong=1' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'heap_arc',
            label: 'Arc<JobPayload>',
            region: 'heap',
            address: '0x6F00_0100',
            sizeBytes: 96,
            ownerFn: 'main',
            valuePreview: 'strong=1, id=77',
          },
          {
            type: 'alloc',
            blockId: 'stk_job0',
            label: 'job (main)',
            region: 'stack',
            address: '0x7FFF_0E00',
            sizeBytes: 16,
            ownerFn: 'main',
            pointerTo: 'heap_arc',
            valuePreview: 'Arc*0x6F00_0100',
          },
        ],
        cpuPct: 24,
        heapBytes: 96,
        stackBytes: 32,
        durationMs: 2.5,
      },
      {
        stepIndex: 1,
        line: 6,
        file: 'src/worker_mesh.bl',
        activeFunctionId: 'fn_spawn_a',
        callStack: ['main', 'spawn_worker("a")'],
        instruction: 'CLONE Arc -> worker-a (strong=2)',
        dataFlow: { from: 'fn_main', to: 'fn_spawn_a', label: 'Arc::clone', payload: 'strong=2' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'stk_job_a',
            label: 'job (worker-a)',
            region: 'stack',
            address: '0x7FFF_0E40',
            sizeBytes: 16,
            ownerFn: 'spawn_worker("a")',
            pointerTo: 'heap_arc',
            valuePreview: 'Arc*0x6F00_0100',
          },
          {
            type: 'access',
            blockId: 'heap_arc',
            label: 'Arc<JobPayload>',
            region: 'heap',
            address: '0x6F00_0100',
            sizeBytes: 96,
            ownerFn: 'spawn_worker("a")',
            valuePreview: 'strong=2, id=77',
          },
        ],
        cpuPct: 52,
        heapBytes: 96,
        stackBytes: 48,
        durationMs: 6.1,
      },
      {
        stepIndex: 2,
        line: 7,
        file: 'src/worker_mesh.bl',
        activeFunctionId: 'fn_spawn_b',
        callStack: ['main', 'spawn_worker("b")'],
        instruction: 'CLONE Arc -> worker-b (strong=3)',
        dataFlow: { from: 'fn_main', to: 'fn_spawn_b', label: 'Arc::clone', payload: 'strong=3' },
        memoryEvents: [
          {
            type: 'alloc',
            blockId: 'stk_job_b',
            label: 'job (worker-b)',
            region: 'stack',
            address: '0x7FFF_0E80',
            sizeBytes: 16,
            ownerFn: 'spawn_worker("b")',
            pointerTo: 'heap_arc',
            valuePreview: 'Arc*0x6F00_0100',
          },
          {
            type: 'access',
            blockId: 'heap_arc',
            label: 'Arc<JobPayload>',
            region: 'heap',
            address: '0x6F00_0100',
            sizeBytes: 96,
            ownerFn: 'spawn_worker("b")',
            valuePreview: 'strong=3, id=77',
          },
        ],
        cpuPct: 74,
        heapBytes: 96,
        stackBytes: 64,
        durationMs: 9.8,
      },
      {
        stepIndex: 3,
        line: 18,
        file: 'src/worker_mesh.bl',
        activeFunctionId: 'fn_exec',
        callStack: ['main', 'spawn_worker', 'execute_task'],
        instruction: 'HASH JobPayload -> workers drop Arc (strong=1)',
        dataFlow: { from: 'fn_spawn_a', to: 'fn_exec', label: '&Job', payload: 'id=77 hash' },
        consoleOutput: { level: 'info', text: 'Workers A & B completed; strong_count=1' },
        memoryEvents: [
          {
            type: 'release',
            blockId: 'stk_job_a',
            label: 'job (worker-a)',
            region: 'stack',
            address: '0x7FFF_0E40',
            sizeBytes: 16,
            ownerFn: 'spawn_worker("a")',
            valuePreview: 'dropped',
          },
          {
            type: 'release',
            blockId: 'stk_job_b',
            label: 'job (worker-b)',
            region: 'stack',
            address: '0x7FFF_0E80',
            sizeBytes: 16,
            ownerFn: 'spawn_worker("b")',
            valuePreview: 'dropped',
          },
          {
            type: 'access',
            blockId: 'heap_arc',
            label: 'Arc<JobPayload>',
            region: 'heap',
            address: '0x6F00_0100',
            sizeBytes: 96,
            ownerFn: 'main',
            valuePreview: 'strong=1',
          },
        ],
        cpuPct: 48,
        heapBytes: 96,
        stackBytes: 32,
        durationMs: 13.0,
      },
      {
        stepIndex: 4,
        line: 9,
        file: 'src/worker_mesh.bl',
        activeFunctionId: 'fn_main',
        callStack: ['main'],
        instruction: 'DROP final Arc handle (strong=0) -> freed',
        consoleOutput: { level: 'sys', text: '[MESH] Arc strong=0 -> heap freed cleanly.' },
        memoryEvents: [
          {
            type: 'release',
            blockId: 'heap_arc',
            label: 'Arc<JobPayload>',
            region: 'heap',
            address: '0x6F00_0100',
            sizeBytes: 96,
            ownerFn: 'main',
            valuePreview: 'freed (strong=0)',
          },
        ],
        cpuPct: 14,
        heapBytes: 0,
        stackBytes: 16,
        durationMs: 15.2,
      },
    ],
  },
];

/**
 * Deterministically derives all memory blocks and their states up to `stepIndex`.
 */
export function computeMemorySnapshotAtStep(
  program: DemoProgram,
  stepIndex: number
): MemoryBlock[] {
  const clamped = Math.max(0, Math.min(stepIndex, program.steps.length - 1));
  const map = new Map<string, MemoryBlock>();

  for (let i = 0; i <= clamped; i++) {
    const step = program.steps[i];
    if (!step) continue;

    // Demote previous step's 'active' blocks back to 'allocated'
    for (const block of map.values()) {
      if (block.state === 'active') {
        block.state = 'allocated';
      }
    }

    for (const ev of step.memoryEvents) {
      const existing = map.get(ev.blockId);
      if (ev.type === 'alloc') {
        map.set(ev.blockId, {
          id: ev.blockId,
          label: ev.label,
          region: ev.region,
          address: ev.address,
          sizeBytes: ev.sizeBytes,
          state: i === clamped ? 'active' : 'allocated',
          ownerFn: ev.ownerFn,
          pointerTo: ev.pointerTo,
          valuePreview: ev.valuePreview,
          allocatedAtStep: i,
          lastAccessStep: i,
        });
      } else if (ev.type === 'access' && existing) {
        existing.state = i === clamped ? 'active' : existing.state;
        existing.valuePreview = ev.valuePreview;
        existing.lastAccessStep = i;
      } else if (ev.type === 'release' && existing) {
        existing.state = 'released';
        existing.releasedAtStep = i;
        existing.valuePreview = ev.valuePreview;
      } else if (ev.type === 'leak_warn' && existing) {
        existing.state = 'leaked';
        existing.valuePreview = ev.valuePreview;
      } else if (ev.type === 'unsafe_access') {
        if (existing) {
          existing.state = 'unsafe';
          existing.label = ev.label;
          existing.valuePreview = ev.valuePreview;
        } else {
          map.set(ev.blockId, {
            id: ev.blockId,
            label: ev.label,
            region: ev.region,
            address: ev.address,
            sizeBytes: ev.sizeBytes,
            state: 'unsafe',
            ownerFn: ev.ownerFn,
            valuePreview: ev.valuePreview,
            allocatedAtStep: i,
            lastAccessStep: i,
          });
        }
      }
    }
  }

  return Array.from(map.values());
}
