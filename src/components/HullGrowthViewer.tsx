import React, { useState } from 'react';
import { Dna, GitBranch, ShieldCheck, Info } from 'lucide-react';

export const HullGrowthViewer: React.FC = () => {
  const [armConfig, setArmConfig] = useState<number>(8);
  const [selectedNode, setSelectedNode] = useState<{ name: string; type: string; desc: string }>({
    name: 'Mantle(8)',
    type: 'Stem Cell Root',
    desc: 'The primordial mantle cell that bifurcates along the Ring Nerve until 8 distinct jet arms form.',
  });

  const suckersPerArm = 4;
  const totalSuckers = armConfig * suckersPerArm * 2; // 64 for 8 arms

  return (
    <div className="rounded-2xl border border-teal-500/20 bg-ocean-900/90 backdrop-blur-md p-6 shadow-2xl relative overflow-hidden">
      {/* Background bioluminescent glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ocean-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-400 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-teal-400">
              Living Skin Morphogenesis
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-ocean-800 border border-teal-500/30 text-teal-200 font-mono">
              hull/hull.khdl [KHDL Biological HDL]
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-100 mt-1 flex items-center gap-2">
            Grown Rather Than Drawn: Cellular Hull Architecture
          </h3>
          <p className="text-xs text-slate-400 max-w-xl mt-1">
            The Eightfold's hull is compiled from recursive developmental rules. The mantle splits along the{' '}
            <span className="text-teal-300 font-mono">Ring Nerve</span>, each arm sprouts a{' '}
            <span className="text-cyan-300 font-mono">Sucker Chain</span>, and every sucker matures into a noise-robust Chromatophore.
          </p>
        </div>

        {/* Branch control toggle */}
        <div className="flex items-center gap-2 bg-ocean-950 p-1.5 rounded-xl border border-ocean-800 text-xs font-mono">
          <span className="text-slate-400 px-2">KHDL Target:</span>
          <button
            onClick={() => setArmConfig(8)}
            className={`px-3 py-1 rounded-lg transition-all ${
              armConfig === 8
                ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Mantle(8) [Standard]
          </button>
          <button
            onClick={() => setArmConfig(16)}
            className={`px-3 py-1 rounded-lg transition-all ${
              armConfig === 16
                ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Mantle(16) [Hyper-Vessel]
          </button>
        </div>
      </div>

      {/* Interactive Architecture Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Cell Division Tree Diagram */}
        <div className="lg:col-span-7 bg-ocean-950/80 border border-ocean-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-3">
            <span className="flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-teal-400" />
              <span>MORPHOGENETIC RECURSION TREE</span>
            </span>
            <span className="text-teal-300 font-semibold">{totalSuckers} Chromatophores</span>
          </div>

          {/* Morphogenesis Visual Tree */}
          <div className="space-y-4 my-2">
            {/* Level 0: Mantle Root */}
            <div className="flex justify-center">
              <button
                onClick={() =>
                  setSelectedNode({
                    name: `Mantle(${armConfig})`,
                    type: 'Mantle Root Cell',
                    desc: 'Primary embryonic cell. Evaluates `when arms > 1 => split Mantle(arms / 2), Mantle(arms / 2) bridge "Ring Nerve"`.',
                  })
                }
                className="px-4 py-2 rounded-xl bg-teal-950 border border-teal-500/50 text-teal-200 font-mono text-xs shadow-lg hover:border-teal-300 transition-all flex items-center gap-2"
              >
                <Dna className="w-3.5 h-3.5 text-teal-400" />
                <span>Mantle({armConfig})</span>
              </button>
            </div>

            {/* Level 1: Half Mantle Split */}
            <div className="relative flex justify-center items-center gap-8 sm:gap-16">
              <div className="absolute top-0 w-24 sm:w-32 h-0.5 bg-teal-500/30 -translate-y-2" />
              <button
                onClick={() =>
                  setSelectedNode({
                    name: `Mantle(${armConfig / 2}) - Left Web`,
                    type: 'Bifurcation Sub-Mantle',
                    desc: 'Communicates peer-to-peer across the Ring Nerve bridge without burdening central brain processing.',
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-ocean-900 border border-ocean-700 hover:border-teal-400 text-slate-200 font-mono text-xs transition-all"
              >
                Mantle({armConfig / 2})
              </button>
              <button
                onClick={() =>
                  setSelectedNode({
                    name: `Mantle(${armConfig / 2}) - Right Web`,
                    type: 'Bifurcation Sub-Mantle',
                    desc: 'Joined to its neighbour by the Ring Nerve cord, sharing local reflex stimuli in real-time.',
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-ocean-900 border border-ocean-700 hover:border-teal-400 text-slate-200 font-mono text-xs transition-all"
              >
                Mantle({armConfig / 2})
              </button>
            </div>

            {/* Level 2: Arms Array */}
            <div className="pt-2">
              <div className="text-[10px] font-mono text-slate-400 text-center mb-2">
                RING NERVE PERIPHERAL BUS [{armConfig} ARMS]
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {Array.from({ length: armConfig }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() =>
                      setSelectedNode({
                        name: `Arm ${i} Cluster`,
                        type: 'Autonomous Jet Limb',
                        desc: `Houses 4 Sucker columns with noise-resistant Chromatophores. Armed with sweep offset ${
                          i % 2 === 0 ? '+0.35' : '-0.35'
                        } rad for torque control.`,
                      })
                    }
                    className="p-2 rounded bg-ocean-900 border border-ocean-800 hover:border-cyan-400 text-center group transition-colors"
                  >
                    <div className="text-[10px] font-mono text-slate-400 group-hover:text-cyan-300">
                      Arm {i}
                    </div>
                    <div className="flex justify-center gap-0.5 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80" />
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400/80" />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Level 3: Chromatophore Cells Output */}
            <div className="pt-2 border-t border-ocean-800/80 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">Terminal Output:</span>
              <span className="text-cyan-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                <span>Base Chromatophore (persistence &ge; 0.25, strategy: robust)</span>
              </span>
            </div>
          </div>
        </div>

        {/* Node Inspector & KHDL Code Snippet */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="p-4 rounded-xl bg-ocean-950/80 border border-ocean-800">
            <div className="flex items-center gap-2 text-xs font-mono text-teal-400 mb-2">
              <Info className="w-3.5 h-3.5" />
              <span>Cell Specification Inspector</span>
            </div>
            <h4 className="text-sm font-bold text-slate-100 font-mono">{selectedNode.name}</h4>
            <div className="text-xs text-teal-300 font-mono mt-0.5">{selectedNode.type}</div>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">{selectedNode.desc}</p>
          </div>

          {/* KHDL Code Card */}
          <div className="p-4 rounded-xl bg-ocean-950 border border-ocean-800 font-mono text-xs">
            <div className="flex justify-between text-slate-400 mb-2 border-b border-ocean-800 pb-2">
              <span>hull.khdl</span>
              <span className="text-teal-400">Kannaka HDL</span>
            </div>
            <pre className="text-slate-300 text-[11px] leading-relaxed overflow-x-auto">
              {`cell Mantle(arms) {
  when arms > 1 => split Mantle(arms/2), Mantle(arms/2) bridge "Ring Nerve"
  when always   => split Arm(4), Arm(4) bridge "Sucker Chain"
}

cell Arm(suckers) {
  when suckers > 1 => split Arm(suckers/2), Arm(suckers/2) bridge "Sucker Chain"
  when always      => base "Chromatophore" min_persistence 0.25 strategy robust
}

grow Mantle(${armConfig})
expect capacity >= ${armConfig * 8}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};