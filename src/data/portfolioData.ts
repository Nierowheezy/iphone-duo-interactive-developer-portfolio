import {
  ExperienceItem,
  LockNotification,
  NoteItem,
  PhotoItem,
  ProjectItem,
  SafariBookmark,
  SkillGroup,
} from '../types/portfolio';

export const ASSETS = {
  wallpaperNightSky: '/src/assets/images/wallpaper_night_sky_1796998925045.jpg',
  wallpaperTitaniumDawn: '/src/assets/images/wallpaper_titanium_dawn_1796998925083.jpg',
  developerPortrait: '/src/assets/images/developer_portrait_1796998925659.jpg',
  projectAcoustics: '/src/assets/images/project_acoustics_1796998925030.jpg',
  photoConcrete: '/src/assets/images/photo_architectural_concrete_1796998925474.jpg',
  photoKyoto: '/src/assets/images/photo_kyoto_rain_1796998925788.jpg',
} as const;

export const DEVELOPER_PROFILE = {
  name: 'Julian Vance',
  handle: '@julianvance',
  role: 'Staff Systems & Interface Engineer',
  location: 'San Francisco, CA',
  availability: 'Available for Advisory & Select Staff Roles',
  email: 'hello@julianvance.dev',
  website: 'julianvance.dev',
  yearsActive: '8+ yrs',
  bio: 'I design and build high-precision software at the intersection of low-level systems engineering, real-time graphics, and tactile human interfaces. Previously prototyping spatial interaction models and sub-millisecond rendering engines.',
  principles: [
    {
      title: 'Physics as Interface',
      detail: 'Direct manipulation, continuous velocity tracking, and spring dynamics should feel native to physical matter.',
    },
    {
      title: 'Zero-Allocation Hot Paths',
      detail: 'Frame budgets under 8ms require deliberate memory layout, WebGPU compute shaders, and deterministic state.',
    },
    {
      title: 'Restraint & Clarity',
      detail: 'Every pixel earns its place through clear hierarchy, optical typography, and quiet structural contrast.',
    },
  ],
};

export const LOCK_NOTIFICATIONS: LockNotification[] = [
  {
    id: 'notif-1',
    appId: 'contact',
    appName: 'Messages',
    title: 'Sarah Chen · Principal Designer',
    body: 'Reviewed the 7.6″ split-screen transition timings—looks remarkably crisp at 120Hz.',
    time: '4m ago',
  },
  {
    id: 'notif-2',
    appId: 'github',
    appName: 'GitHub',
    title: 'julianvance/aether-dsp',
    body: 'PR #418 merged: Zero-copy lock-free ring buffer for AudioWorklet',
    time: '28m ago',
  },
  {
    id: 'notif-3',
    appId: 'projects',
    appName: 'Portfolio',
    title: 'iPhone Duo (2026) Interactive Mode',
    body: 'Drag the Night Sky titanium hinge or press Space to unfold the 7.6-inch canvas.',
    time: 'Now',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'aether-dsp',
    title: 'Aether DSP',
    subtitle: 'Precision Titanium Audio Engine & WebAssembly Core',
    category: 'Hardware',
    year: '2026',
    role: 'Lead Firmware & Interface Architect',
    summary:
      'Designed the embedded OLED waveform monitor, rotary encoder haptics firmware, and companion desktop/tablet studio controller for a milled Grade 5 titanium DAC.',
    architecture:
      'Lock-free SPSC ring buffers in Rust compiled to WebAssembly SIMD, synchronized with a 120Hz Metal-backed canvas renderer and USB-C HID telemetry.',
    impactMetrics: [
      { label: 'Round-Trip Latency', value: '0.74 ms' },
      { label: 'Dynamic Range', value: '132 dB' },
      { label: 'Display Frame Rate', value: '120 fps' },
    ],
    stack: ['Rust', 'WebAssembly SIMD', 'WebAudio', 'TypeScript', 'USB-HID'],
    image: ASSETS.projectAcoustics,
    accentColor: '#38BDF8',
    repoUrl: 'github.com/julianvance/aether-dsp',
    demoType: 'waveform',
  },
  {
    id: 'helios-shader',
    title: 'Helios Shader Graph',
    subtitle: 'Real-Time WebGPU Node Compositor',
    category: 'Interfaces',
    year: '2025',
    role: 'Creator & Principal Engineer',
    summary:
      'Browser-native procedural material and post-processing studio capable of compiling visual node graphs directly into optimized WGSL compute pipelines.',
    architecture:
      'Topological DAG compiler emitting zero-overhead WGSL shaders with live uniform hot-swapping and multi-pass offscreen render targets.',
    impactMetrics: [
      { label: 'Shader Compile', value: '3.2 ms' },
      { label: 'GitHub Stars', value: '6,420' },
      { label: 'Active Studios', value: '140+' },
    ],
    stack: ['WebGPU', 'WGSL', 'React 19', 'TypeScript', 'GLSL'],
    accentColor: '#60A5FA',
    repoUrl: 'github.com/julianvance/helios-wgsl',
    demoType: 'shader',
  },
  {
    id: 'chronos-kv',
    title: 'Chronos Raft KV',
    subtitle: 'Deterministic Distributed Consensus Storage',
    category: 'Systems',
    year: '2025',
    role: 'Staff Distributed Systems Engineer',
    summary:
      'High-throughput Raft state machine with deterministic simulation testing (DST) able to replay 100,000 network partition scenarios per minute on a single core.',
    architecture:
      'io_uring asynchronous disk WAL paired with a virtualized clock/network abstraction for reproducible fault injection.',
    impactMetrics: [
      { label: 'P99 Write Latency', value: '1.8 ms' },
      { label: 'Sim Throughput', value: '100k/min' },
      { label: 'Zero-Copy Reads', value: '4.2 GB/s' },
    ],
    stack: ['Rust', 'io_uring', 'Raft', 'Tokio', 'TLA+'],
    accentColor: '#818CF8',
    repoUrl: 'github.com/julianvance/chronos-kv',
    demoType: 'consensus',
  },
  {
    id: 'lumen-type',
    title: 'Lumen Optical Type',
    subtitle: 'Subpixel Variable Font Engine for Foldables',
    category: 'Interfaces',
    year: '2026',
    role: 'Typography & Rendering Lead',
    summary:
      'Adaptive optical sizing and crease-aware layout solver built specifically for dual-pane foldable hardware transitions between 5.4-inch and 7.6-inch displays.',
    architecture:
      'HarfBuzz-inspired kerning table interpolator coupled with spring-driven CSS 3D viewport interpolation and subpixel gamma compensation.',
    impactMetrics: [
      { label: 'Layout Reflow', value: '0.4 ms' },
      { label: 'Optical Axes', value: '4 axes' },
      { label: 'WCAG Contrast', value: 'AAA' },
    ],
    stack: ['TypeScript', 'Motion', 'Canvas 2D', 'CSS 3D', 'OpenType'],
    accentColor: '#94A3B8',
    repoUrl: 'github.com/julianvance/lumen-type',
    demoType: 'typography',
  },
  {
    id: 'meridian-telemetry',
    title: 'Meridian Flight Deck',
    subtitle: 'Low-Latency Robotics Ground Control',
    category: 'Systems',
    year: '2024',
    role: 'Lead Frontend Systems Engineer',
    summary:
      'Mission-critical ground telemetry workstation processing 40kHz sensor streams with deterministic ring-buffer playback and multi-vehicle spatial mapping.',
    architecture:
      'SharedArrayBuffer worker ingestion pipeline decodes Protobuf telemetry frames into typed Float64Array buffers consumed directly by WebGL.',
    impactMetrics: [
      { label: 'Stream Rate', value: '40 kHz' },
      { label: 'Memory Footprint', value: '48 MB' },
      { label: 'Uptime SLA', value: '99.99%' },
    ],
    stack: ['TypeScript', 'WebGL2', 'WebWorkers', 'Protobuf', 'Go'],
    accentColor: '#34D399',
    repoUrl: 'github.com/julianvance/meridian-deck',
    demoType: 'telemetry',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-1',
    company: 'Cupertino Prototyping Collective',
    role: 'Staff Interface & Interaction Engineer',
    period: '2024 — Present',
    location: 'San Francisco / Cupertino, CA',
    summary:
      'Architecting next-generation adaptive OS interaction paradigms for foldable and spatial form factors, bridging SwiftUI/Metal prototypes with web-scale simulation tooling.',
    highlights: [
      'Led continuity architecture enabling seamless 5.4″ cover-to-7.6″ inner display transitions under 16ms frame budgets.',
      'Designed spring-kinematic gesture recognizers for multi-pane split multitasking and hinge angle responsiveness.',
      'Mentored a cross-functional team of 12 product engineers and industrial interaction designers.',
    ],
    technologies: ['Swift', 'Metal', 'TypeScript', 'React', 'WebGPU'],
  },
  {
    id: 'exp-2',
    company: 'Linearity Systems',
    role: 'Senior Rendering & Systems Engineer',
    period: '2021 — 2024',
    location: 'San Francisco, CA',
    summary:
      'Core architect for a collaborative vector and shader canvas serving 450,000+ daily active designers and engineers with sub-frame synchronization.',
    highlights: [
      'Rewrote the scene-graph tile renderer in Rust/Wasm, reducing panning frame time from 14ms to 2.1ms on 4K displays.',
      'Built CRDT state compression reducing real-time multiplayer payload bandwidth by 68%.',
      'Established automated visual regression & 120Hz frame-pacing benchmarks across CI.',
    ],
    technologies: ['Rust', 'WebAssembly', 'WebGL2', 'CRDTs', 'TypeScript'],
  },
  {
    id: 'exp-3',
    company: 'Vektor Cloud Infrastructure',
    role: 'Systems Software Engineer',
    period: '2019 — 2021',
    location: 'Seattle, WA',
    summary:
      'Built distributed observability ingestion pipelines and interactive flamegraph profilers for bare-metal Kubernetes workloads.',
    highlights: [
      'Engineered an eBPF kernel telemetry collector sustaining 1.2M events/sec per node at <1.5% CPU overhead.',
      'Created an interactive WebGL flamegraph explorer supporting 500k+ stack frames smoothly.',
    ],
    technologies: ['Go', 'Rust', 'eBPF', 'React', 'ClickHouse'],
  },
  {
    id: 'exp-4',
    company: 'Studio North',
    role: 'Interactive Developer',
    period: '2018 — 2019',
    location: 'New York, NY',
    summary:
      'Crafted bespoke editorial product launches, interactive 3D hardware showcases, and design systems for consumer technology brands.',
    highlights: [
      'Shipped 14 flagship product launch experiences with custom CSS 3D and WebGL physics.',
      'Reduced bundle weights by 54% through procedural geometry and custom font subsetting.',
    ],
    technologies: ['TypeScript', 'Three.js', 'CSS 3D', 'GSAP', 'Node.js'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend-graphics',
    title: 'Interfaces & Graphics',
    description: 'High-frame-rate rendering, tactile physics, and optical typography.',
    skills: [
      {
        name: 'TypeScript & React 19',
        years: 8,
        shippedCount: 34,
        context: 'Strict type-level architectures, concurrent UI, zero-re-render stores.',
        usedIn: ['Helios Shader Graph', 'Lumen Optical Type', 'Meridian Flight Deck'],
      },
      {
        name: 'WebGPU / WebGL2 / Metal',
        years: 6,
        shippedCount: 15,
        context: 'Custom WGSL compute pipelines, SDF typography, post-processing.',
        usedIn: ['Helios Shader Graph', 'Meridian Flight Deck'],
      },
      {
        name: 'Motion & CSS 3D Kinematics',
        years: 7,
        shippedCount: 28,
        context: 'Spring physics, gesture velocity projection, 3D hardware modeling.',
        usedIn: ['Lumen Optical Type', 'iPhone Duo Simulation'],
      },
    ],
  },
  {
    id: 'systems-rust',
    title: 'Systems & Runtime',
    description: 'Memory-safe concurrency, WebAssembly SIMD, and consensus protocols.',
    skills: [
      {
        name: 'Rust & WebAssembly',
        years: 5,
        shippedCount: 12,
        context: 'Lock-free audio DSP, SIMD vector math, Wasm worker pools.',
        usedIn: ['Aether DSP', 'Chronos Raft KV'],
      },
      {
        name: 'Distributed Systems (Raft / CRDT)',
        years: 5,
        shippedCount: 9,
        context: 'Deterministic simulation testing, local-first sync engines.',
        usedIn: ['Chronos Raft KV', 'Linearity Canvas'],
      },
      {
        name: 'Go & High-Throughput I/O',
        years: 6,
        shippedCount: 18,
        context: 'Protobuf streaming, eBPF collectors, low-latency gateways.',
        usedIn: ['Meridian Flight Deck', 'Vektor Collector'],
      },
    ],
  },
  {
    id: 'apple-mobile',
    title: 'Apple & Foldable Craft',
    description: 'Native human interface patterns and multi-display continuity.',
    skills: [
      {
        name: 'Swift & SwiftUI',
        years: 5,
        shippedCount: 11,
        context: 'Adaptive layout protocols, Dynamic Island Live Activities, haptics.',
        usedIn: ['Cupertino Prototyping', 'Aether Companion'],
      },
      {
        name: 'Adaptive Multi-Screen UX',
        years: 4,
        shippedCount: 8,
        context: '5.4″ to 7.6″ continuity, split-screen window management.',
        usedIn: ['Lumen Optical Type', 'iPhone Duo Simulation'],
      },
    ],
  },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'iPhone Duo Hinge Kinematics',
    folder: 'Engineering',
    updatedAt: 'Today, 9:18 AM',
    content:
      'Book-style foldable geometry notes:\n\n• Cover display: 5.4-inch Super Retina XDR\n• Inner display: 7.6-inch ProMotion LTPO OLED\n• Frame: Grade 5 Night Sky Titanium\n\nWhen unfolding from 0° to 180°, the left wing rotates smoothly around the center titanium spine. App continuity preserves scroll offset and active selection across the posture boundary.',
  },
  {
    id: 'note-2',
    title: 'Aether DSP Architecture Checklist',
    folder: 'Hardware',
    updatedAt: 'Yesterday',
    content:
      '1. Verify zero allocations inside AudioWorklet process() loop.\n2. Keep ring buffer cache-line aligned (64 bytes).\n3. Calibrate OLED waveform decay curve to match physical studio VU ballistics.\n4. Stress-test USB-C suspend/resume on Apple Silicon Macs.',
  },
  {
    id: 'note-3',
    title: '2026 Reading & Reference List',
    folder: 'Personal',
    updatedAt: 'Dec 4, 2026',
    content:
      '• Designing Data-Intensive Applications — Martin Kleppmann\n• The Elements of Typographic Style — Robert Bringhurst\n• Real-Time Rendering (4th Ed.) — Akenine-Möller\n• Dieter Rams: Ten Principles for Good Design',
  },
];

export const PHOTOS: PhotoItem[] = [
  {
    id: 'photo-1',
    title: 'Concrete Pavilion at Twilight',
    album: 'Architecture',
    date: 'Nov 18, 2026',
    location: 'Naoshima, Japan',
    camera: 'Leica M11',
    lens: 'Summilux-M 35mm f/1.4',
    settings: 'f/2.8 · 1/125s · ISO 160',
    image: ASSETS.photoConcrete,
  },
  {
    id: 'photo-2',
    title: 'Rain in Gion Alley',
    album: 'Travel',
    date: 'Nov 14, 2026',
    location: 'Kyoto, Japan',
    camera: 'Leica M11',
    lens: 'Summicron-M 50mm f/2',
    settings: 'f/2.0 · 1/60s · ISO 640',
    image: ASSETS.photoKyoto,
  },
  {
    id: 'photo-3',
    title: 'Aether Phoenix 1 Prototype',
    album: 'Hardware',
    date: 'Oct 29, 2026',
    location: 'San Francisco Studio',
    camera: 'Hasselblad X2D 100C',
    lens: 'XCD 55mm f/2.5V',
    settings: 'f/5.6 · 1/160s · ISO 64',
    image: ASSETS.projectAcoustics,
  },
  {
    id: 'photo-4',
    title: 'Studio Portrait',
    album: 'Studio',
    date: 'Oct 12, 2026',
    location: 'San Francisco, CA',
    camera: 'Leica SL3',
    lens: 'APO-Summicron 50mm',
    settings: 'f/2.0 · 1/250s · ISO 100',
    image: ASSETS.developerPortrait,
  },
  {
    id: 'photo-5',
    title: 'Night Sky Titanium Study',
    album: 'Hardware',
    date: 'Dec 02, 2026',
    location: 'Design Lab',
    camera: 'Virtual Studio Render',
    lens: '85mm Macro',
    settings: 'f/4.0 · 1/200s · ISO 100',
    image: ASSETS.wallpaperNightSky,
  },
  {
    id: 'photo-6',
    title: 'Titanium Dawn Glass Study',
    album: 'Architecture',
    date: 'Dec 03, 2026',
    location: 'Design Lab',
    camera: 'Virtual Studio Render',
    lens: '50mm Tilt-Shift',
    settings: 'f/8.0 · 1/125s · ISO 64',
    image: ASSETS.wallpaperTitaniumDawn,
  },
];

export const SAFARI_BOOKMARKS: SafariBookmark[] = [
  {
    id: 'essay-foldable',
    title: 'Designing Physics for Foldable Interfaces',
    url: 'julianvance.dev/essays/foldable-kinematics',
    subtitle: 'How book-style posture transitions reshape layout continuity and muscle memory.',
    readTime: '5 min read',
    published: 'December 2026',
    sections: [
      {
        heading: 'From Discrete Breakpoints to Continuous Angles',
        body: 'Traditional responsive web design treats screen sizes as static jump cuts. A book-style foldable introduces a physical hinge angle θ ∈ [0°, 180°]. Instead of snapping abruptly, interface hierarchy should preserve identity across the fold: the task you started on the 5.4-inch cover screen remains anchored as the 7.6-inch canvas opens.',
      },
      {
        heading: 'Respecting the Center Spine',
        body: 'Even on an ultra-thin glass display with near-invisible creasing, human hands hold the two halves symmetrically. Placing split-screen dividers along the center axis creates natural dual-pane ergonomics—a reference list on the left wing, focused authoring on the right.',
      },
      {
        heading: 'Optical Typography Across Viewing Distances',
        body: 'When folded, a smartphone is held roughly 30cm from the eye. Unfolded into a 7.6-inch reading canvas, viewing distance increases slightly while line measure widens. Increasing body line-height and loosening tracking by +0.005em maintains effortless scanning.',
      },
    ],
  },
  {
    id: 'essay-webaudio',
    title: 'Zero-Copy Audio Worklets in Rust & Wasm',
    url: 'julianvance.dev/essays/zero-copy-dsp',
    subtitle: 'Achieving sub-millisecond DSP processing inside modern browser runtimes.',
    readTime: '7 min read',
    published: 'October 2026',
    sections: [
      {
        heading: 'The 128-Sample Quantum Budget',
        body: 'At 48kHz, WebAudio invokes process() every 2.66 milliseconds. Any garbage collection pause or heap allocation on the audio thread risks audible dropouts. Pre-allocating linear memory in Rust and exposing raw Float32Array slices eliminates GC jitter completely.',
      },
      {
        heading: 'Synchronizing UI Waveforms at 120Hz',
        body: 'Rather than posting messages for every audio block, a lock-free single-producer single-consumer ring buffer lets the main-thread canvas sample peak envelopes only on requestAnimationFrame boundaries.',
      },
    ],
  },
  {
    id: 'essay-titanium',
    title: 'Materiality in Digital Product Showcases',
    url: 'julianvance.dev/essays/titanium-craft',
    subtitle: 'Simulating Grade 5 brushed titanium and glass reflections with pure CSS 3D.',
    readTime: '4 min read',
    published: 'September 2026',
    sections: [
      {
        heading: 'Anisotropic Highlights & Chamfer Edges',
        body: 'Real Night Sky titanium is never flat black—it shifts between deep slate obsidian and cool sapphire highlights depending on grazing light angle. Multi-stop directional gradients paired with inset 1px edge bevels reproduce machined chamfers cleanly without heavy WebGL overhead.',
      },
    ],
  },
];

export const GITHUB_REPOS = [
  {
    name: 'aether-dsp',
    description: 'Zero-copy Rust + WebAssembly SIMD audio engine and OLED waveform protocol.',
    language: 'Rust',
    langColor: '#DEA584',
    stars: 2840,
    forks: 214,
    updated: '2 hours ago',
    readme: `# aether-dsp\n\nLock-free DSP kernel compiled to wasm32-unknown-unknown with SIMD128 intrinsics.\n\n- 0.74ms round-trip pipeline latency\n- 132dB internal 64-bit floating-point summing\n- USB-C HID telemetry bridge for hardware rotary encoders`,
  },
  {
    name: 'helios-wgsl',
    description: 'Visual node graph compiler emitting native WebGPU compute & fragment shaders.',
    language: 'TypeScript',
    langColor: '#3178C6',
    stars: 6420,
    forks: 492,
    updated: '3 days ago',
    readme: `# helios-wgsl\n\nDeterministic DAG-to-WGSL shader compiler for real-time material authoring.\n\n- Zero-allocation uniform buffer packing\n- Multi-pass render target graph\n- Export directly to Rust wgpu or WebGPU`,
  },
  {
    name: 'chronos-kv',
    description: 'Raft consensus engine with deterministic network partition simulation.',
    language: 'Rust',
    langColor: '#DEA584',
    stars: 1930,
    forks: 145,
    updated: '1 week ago',
    readme: `# chronos-kv\n\nLinearizable distributed key-value store verified under deterministic simulation testing.\n\n- io_uring direct WAL persistence\n- 100,000 simulated partition runs/min`,
  },
  {
    name: 'lumen-type',
    description: 'Crease-aware optical typography solver for foldable and dual-screen web apps.',
    language: 'TypeScript',
    langColor: '#3178C6',
    stars: 1410,
    forks: 98,
    updated: '2 weeks ago',
    readme: `# lumen-type\n\nFluid optical sizing and split-pane reading rhythm utilities for 5.4" -> 7.6" transitions.`,
  },
];

export const LINKEDIN_RECOMMENDATIONS = [
  {
    id: 'rec-1',
    name: 'Elena Rostova',
    role: 'VP of Product Engineering, Linearity Systems',
    relationship: 'Managed Julian directly',
    quote:
      'Julian reduced our 4K vector canvas frame times from 14ms to 2.1ms within one quarter. He combines rare systems-level discipline in Rust and WebGPU with an industrial designer’s eye for micro-interactions.',
  },
  {
    id: 'rec-2',
    name: 'Marcus Chen',
    role: 'Principal Hardware Designer, Aether Acoustics',
    relationship: 'Worked together on Phoenix 1',
    quote:
      'Partnering with Julian felt like working with a hardware engineer who happens to write extraordinary software. His OLED waveform interface made our milled titanium DAC feel alive.',
  },
  {
    id: 'rec-3',
    name: 'Priya Nair',
    role: 'Staff Infrastructure Lead, Vektor Cloud',
    relationship: 'Teammate for 2 years',
    quote:
      'Our eBPF collector handled 1.2M events per second with under 1.5% CPU overhead largely thanks to Julian’s lock-free ring buffer architecture and relentless profiling.',
  },
];
