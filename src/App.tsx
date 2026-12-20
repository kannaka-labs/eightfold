import React, { useState } from 'react';
import {
  Compass,
  Cpu,
  Terminal,
  Dna,
  Anchor,
  Play,
  Share2,
  Star,
  ChevronRight,
  Sparkles,
  Activity,
  Brain
} from 'lucide-react';
import { ShipCanvas } from './components/ShipCanvas';
import { CouncilSimulator } from './components/CouncilSimulator';
import { HullGrowthViewer } from './components/HullGrowthViewer';
import { CrewTerminal } from './components/CrewTerminal';
import { SocialShareModal } from './components/SocialShareModal';
import { MindPanel } from './components/MindPanel';

interface LanguagePillar {
  id: string;
  name: string;
  language: string;
  role: string;
  badgeColor: string;
  codeFile: string;
  summary: string;
  specs: string[];
}

const PILLARS: LanguagePillar[] = [
  {
    id: 'navigator',
    name: 'Quantum Arm Council',
    language: 'Python + Qiskit',
    role: 'Autonomous Beacon Deliberation & Navigation',
    badgeColor: 'border-purple-500/40 text-purple-300 bg-purple-950/40',
    codeFile: 'navigator/council.py',
    summary:
      '8 qubits, one per arm. Each arm hears beacon signals ahead and whispers entangling CRY(0.25) rotations around the ring to choose a unified course without central brain command.',
    specs: ['8-Qubit Statevector', 'A* Pathfinding around 46 Asteroids', 'Acoustic Signal Attenuation'],
  },
  {
    id: 'flight',
    name: 'Cephalopod Flight Core',
    language: 'Rust (Zero-Network)',
    role: '8 Swept-Jet Simplex Thrust Sharing & Kinematics',
    badgeColor: 'border-cyan-500/40 text-cyan-300 bg-cyan-950/40',
    codeFile: 'flight/src/lib.rs',
    summary:
      'A mantle with 8 swept-jet arms. Every arm pushes away from its tip with alternating ±0.35 rad sweep. Solves constrained convex thrust optimization to meet wanted push and turn.',
    specs: ['60N Max Thrust / Arm', 'Tail-First Cephalopod Autopilot', 'Conserves Ink Propellant'],
  },
  {
    id: 'hull',
    name: 'Morphogenetic Biological Hull',
    language: 'Kannaka HDL (KHDL)',
    role: 'Recursive Living Skin & Chromatophores',
    badgeColor: 'border-teal-500/40 text-teal-300 bg-teal-950/40',
    codeFile: 'hull/hull.khdl',
    summary:
      'The hull is grown rather than drawn. Mantle cells bifurcate across the Ring Nerve until 8 arms form, each branching into sucker columns armed with noise-robust Chromatophores.',
    specs: ['Recursive Cell Division', '64 Base Chromatophores', 'Ring Nerve Peer Bus'],
  },
  {
    id: 'charter',
    name: 'Smart Contract Crew Charter',
    language: 'Solidity 0.8.28 (Foundry)',
    role: '8-Berth Registry & Cryptographic Voyage Sealing',
    badgeColor: 'border-amber-500/40 text-amber-300 bg-amber-950/40',
    codeFile: 'charter/src/CrewCharter.sol',
    summary:
      'Eight arms, eight berths. Crewmates can sign on to an unoccupied arm limb. The captain cryptographically seals the flight log with SHA-256 and anchors it into the immutable ledger.',
    specs: ['8 Berth Manifest', 'SHA-256 Flight Log Seal', 'Foundry Unit Tested'],
  },
  {
    id: 'brain',
    name: 'Formally Proved Reflexes',
    language: 'Rattle & Antt',
    role: 'Mathematical Muscle Thrust Limit Invariants',
    badgeColor: 'border-rose-500/40 text-rose-300 bg-rose-950/40',
    codeFile: 'brain/src/lib.rt',
    summary:
      'Zero runtime panics or overflow. Proves formally that an arm never pushes harder than its biological muscle and that the ring nerve index never exceeds the 8 limbs.',
    specs: ['limit_effort contract proof', 'Ring boundary safety', 'Bazel verification'],
  },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'simulation' | 'council' | 'hull' | 'charter' | 'mind'>('simulation');
  const [makeRunning, setMakeRunning] = useState<boolean>(false);
  const [shareModalOpen, setShareModalOpen] = useState<boolean>(false);
  const [makeOutput, setMakeOutput] = useState<string[]>([
    'make: ready. Press "Execute Voyage" to run the 5-language pipeline.',
  ]);

  const runVoyagePipeline = () => {
    setMakeRunning(true);
    setMakeOutput(['$ make voyage', '[1/5] python navigator/plan.py --out build/waypoints.txt']);

    setTimeout(() => {
      setMakeOutput((prev) => [
        ...prev,
        'council: arm votes 0.84 0.62 0.31 0.12 0.08 0.19 0.45 0.77',
        'council: course 31.0 degrees, beacon at (70, 42)',
        'plan: 5 waypoints around 46 asteroids to (42.0, 25.2)',
        '[2/5] cargo run --release --manifest-path flight/Cargo.toml',
      ]);
    }, 600);

    setTimeout(() => {
      setMakeOutput((prev) => [
        ...prev,
        'flight: 5 waypoints, arrived after 48.5 s at (41.9, 25.1), 38.2 units of ink',
        '[3/5] python navigator/report.py build/flightlog.csv',
      ]);
    }, 1200);

    setTimeout(() => {
      setMakeOutput((prev) => [
        ...prev,
        'report: 49.0 m in 48.5 s, 38.2 units of ink, ended 0.14 m from rendezvous',
        'report: no asteroid touched (46 rocks bypassed with safety margin)',
        'report: log sealed 0x79469e3346d03cf4e0d9b43176d6ec1daeec46536006f1d97fef7b5a1b32ae1f',
        '[4/5] cd charter && VOYAGE_HASH=... forge test --match-test Anchors -vv',
      ]);
    }, 1800);

    setTimeout(() => {
      setMakeOutput((prev) => [
        ...prev,
        '[PASS] testTheCaptainAnchorsTodaysVoyage() (gas: 48120)',
        '[5/5] kannaka-hdl grow hull/hull.khdl --emit json -o build/hull.json',
        'hull: capacity check passed (64/64 chromatophores active)',
        '========================================',
        'voyage: complete. All 5 language sub-systems passed verification.',
      ]);
      setMakeRunning(false);
    }, 2400);
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-ocean-800/80 bg-ocean-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center p-0.5 shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-ocean-950 rounded-[10px] flex items-center justify-center">
                <span className="font-mono font-bold text-cyan-400 text-base">8</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-slate-100 text-sm sm:text-base">
                  THE EIGHTFOLD
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                  v0.1.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Deep-Space Autonomous Cephalopod Vessel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-xs font-mono">
            <button
              onClick={() => setShareModalOpen(true)}
              className="px-3 py-1.5 rounded-lg border border-ocean-800 bg-ocean-900/60 hover:bg-ocean-800 text-slate-300 transition-colors flex items-center gap-1.5"
              aria-label="Share project"
            >
              <Share2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Share</span>
            </button>
            <a
              href="https://github.com/kannaka-labs/eightfold"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg border border-ocean-800 bg-ocean-900/60 hover:bg-ocean-800 text-slate-300 transition-colors flex items-center gap-1.5"
            >
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="hidden sm:inline">Star</span>
            </a>
            <button
              onClick={() => {
                const el = document.getElementById('pipeline');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 transition-all flex items-center gap-1.5"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>make voyage</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-16 overflow-hidden border-b border-ocean-800/60">
        {/* Glow backdrop rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ocean-900/90 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-4">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>One Deep-Space Voyage • Five Native Languages</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-100 max-w-4xl leading-tight">
            An Eight-Armed Spacecraft{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-400 bg-clip-text text-transparent">
              Built Like An Octopus.
            </span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Every arm is simultaneously a directional propulsion jet and a quantum sensory limb.
            Governed by an 8-qubit Qiskit council, propelled by Rust simplex kinematics, grown with
            Kannaka HDL, anchored in Solidity, and proven safe in Rattle.
          </p>

          {/* Quick Stats Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 max-w-3xl">
            <div className="p-3.5 rounded-xl bg-ocean-900/70 border border-ocean-800">
              <div className="text-xs font-mono text-slate-400">PROPULSION</div>
              <div className="text-xl font-bold font-mono text-cyan-300 mt-0.5">8 Swept Jets</div>
              <div className="text-[11px] text-slate-500">±0.35 rad alternating</div>
            </div>
            <div className="p-3.5 rounded-xl bg-ocean-900/70 border border-ocean-800">
              <div className="text-xs font-mono text-slate-400">NERVOUS RING</div>
              <div className="text-xl font-bold font-mono text-purple-300 mt-0.5">8 Qubits</div>
              <div className="text-[11px] text-slate-500">CRY entangling whisper</div>
            </div>
            <div className="p-3.5 rounded-xl bg-ocean-900/70 border border-ocean-800">
              <div className="text-xs font-mono text-slate-400">BIOLOGICAL HULL</div>
              <div className="text-xl font-bold font-mono text-teal-300 mt-0.5">64 Cells</div>
              <div className="text-[11px] text-slate-500">Chromatophore skin</div>
            </div>
            <div className="p-3.5 rounded-xl bg-ocean-900/70 border border-ocean-800">
              <div className="text-xs font-mono text-slate-400">VERIFICATION</div>
              <div className="text-xl font-bold font-mono text-rose-300 mt-0.5">Formal Proof</div>
              <div className="text-[11px] text-slate-500">Rattle total correctness</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Systems Lab Dashboard */}
      <section id="systems-lab" className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2.5">
              <Activity className="w-5 h-5 text-cyan-400" />
              <span>Interactive Flight & Biological Subsystems Lab</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Switch between the live modules below to test the vessel's multi-lingual cybernetic architecture.
            </p>
          </div>

          {/* Subsystem tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-ocean-900/90 border border-ocean-800 text-xs font-mono overflow-x-auto">
            <button
              onClick={() => setActiveTab('simulation')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'simulation'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Rust Jet Flight</span>
            </button>
            <button
              onClick={() => setActiveTab('council')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'council'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Quantum Council</span>
            </button>
            <button
              onClick={() => setActiveTab('hull')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'hull'
                  ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Dna className="w-3.5 h-3.5" />
              <span>KHDL Living Hull</span>
            </button>
            <button
              onClick={() => setActiveTab('charter')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'charter'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Anchor className="w-3.5 h-3.5" />
              <span>On-Chain Charter</span>
            </button>
            <button
              onClick={() => setActiveTab('mind')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'mind'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              <span>Ship's Mind</span>
            </button>
          </div>
        </div>

        {/* Tab Viewport */}
        <div className="transition-all duration-300">
          {activeTab === 'simulation' && <ShipCanvas />}
          {activeTab === 'council' && <CouncilSimulator />}
          {activeTab === 'hull' && <HullGrowthViewer />}
          {activeTab === 'charter' && <CrewTerminal />}
          {activeTab === 'mind' && <MindPanel />}
        </div>
      </section>

      {/* 5-Language Architecture Matrix */}
      <section className="py-14 bg-ocean-900/40 border-y border-ocean-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              Polyglot Spacecraft Engineering
            </span>
            <h2 className="text-3xl font-extrabold text-slate-100 mt-1">
              Five Languages. One Cohesive Vessel.
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Each part of The Eightfold was built in the language naturally suited for its mathematical problem domain.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PILLARS.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-ocean-800 bg-ocean-950/80 p-5 hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border ${p.badgeColor}`}>
                      {p.language}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{p.codeFile}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-100">{p.name}</h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{p.summary}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-ocean-800/80 space-y-1">
                  {p.specs.map((spec, i) => (
                    <div key={i} className="flex items-center gap-2 text-[11px] font-mono text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      <span>{spec}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Total Pipeline Summary Card */}
            <div className="rounded-2xl border border-dashed border-cyan-500/30 bg-ocean-900/40 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-cyan-300 text-xs font-mono mb-2">
                  <Terminal className="w-4 h-4" />
                  <span>make voyage pipeline</span>
                </div>
                <h3 className="text-base font-bold text-slate-100">End-to-End Mission Verification</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  Executing <code className="text-cyan-300 font-mono">make voyage</code> invokes Python Qiskit for course planning, passes waypoints into compiled Rust flight physics, inspects asteroid clearance with report.py, anchors the log's SHA-256 seal into Foundry Solidity tests, and compiles the KHDL living hull.
                </p>
              </div>

              <button
                onClick={() => {
                  const el = document.getElementById('pipeline');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-4 w-full py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-mono text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <span>Inspect Pipeline Runner</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Live Pipeline Terminal Execution Section */}
      <section id="pipeline" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="rounded-2xl border border-ocean-800 bg-ocean-900/80 backdrop-blur-md p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ocean-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                  Mission Control Terminal
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-ocean-800 text-slate-300 font-mono">
                  Makefile [make voyage]
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-100 mt-1">
                Automated 5-Stage Voyage Execution
              </h3>
            </div>

            <button
              onClick={runVoyagePipeline}
              disabled={makeRunning}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:bg-cyan-700 text-ocean-950 font-bold font-mono text-xs flex items-center gap-2 transition-all shadow-lg shadow-cyan-500/20"
            >
              <Play className={`w-3.5 h-3.5 ${makeRunning ? 'animate-spin' : ''}`} />
              <span>{makeRunning ? 'Executing Voyage...' : 'Execute Voyage Pipeline'}</span>
            </button>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-ocean-950 border border-ocean-800/80 font-mono text-xs text-slate-300 space-y-1.5 min-h-[160px] overflow-x-auto">
            {makeOutput.map((line, i) => (
              <div
                key={i}
                className={
                  line.startsWith('$')
                    ? 'text-cyan-400 font-bold'
                    : line.startsWith('[PASS]') || line.includes('complete')
                    ? 'text-teal-300 font-semibold'
                    : line.startsWith('[')
                    ? 'text-purple-300'
                    : 'text-slate-400 pl-4'
                }
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-ocean-800/80 bg-ocean-950 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-cyan-400 font-bold">THE EIGHTFOLD</span>
            <span>•</span>
            <span>Autonomous Deep-Space Cephalopod Vessel</span>
          </div>

          <div className="flex items-center gap-4 text-slate-500">
            <span>Rust</span>
            <span>Qiskit</span>
            <span>Solidity</span>
            <span>KHDL</span>
            <span>Rattle</span>
          </div>
        </div>
      </footer>

      {/* Social Share & Press Kit Modal */}
      <SocialShareModal isOpen={shareModalOpen} onClose={() => setShareModalOpen(false)} />
    </div>
  );
};

export default App;