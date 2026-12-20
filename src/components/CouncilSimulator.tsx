import React, { useState, useMemo } from 'react';
import { Cpu, RefreshCw, Radio, Sparkles } from 'lucide-react';

interface Beacon {
  id: string;
  name: string;
  x: number;
  y: number;
  power: number;
  color: string;
}

const INITIAL_BEACONS: Beacon[] = [
  { id: 'b1', name: 'Space Child Relay', x: 70, y: 42, power: 1.0, color: '#22d3ee' },
  { id: 'b2', name: 'Perseus Deep Buoy', x: 55, y: -38, power: 0.45, color: '#c084fc' },
  { id: 'b3', name: 'Siren Stray Pulse', x: -30, y: 60, power: 0.3, color: '#f59e0b' },
];

const ARMS = 8;
const WHISPER_RAD = 0.25;

export const CouncilSimulator: React.FC = () => {
  const [beacons, setBeacons] = useState<Beacon[]>(INITIAL_BEACONS);
  const [shots] = useState<number>(4096);
  const [seed, setSeed] = useState<number>(8);
  const [isComputing, setIsComputing] = useState<boolean>(false);

  // Arm angles in radians (0 to 2*PI)
  const armAngles = useMemo(() => {
    return Array.from({ length: ARMS }, (_, i) => (i * 2 * Math.PI) / ARMS);
  }, []);

  // Compute hearing per arm matching navigator/council.py
  const armLoudness = useMemo(() => {
    const loud = new Array(ARMS).fill(0);
    beacons.forEach((b) => {
      const dist = Math.hypot(b.x, b.y) || 1.0;
      const bearing = Math.atan2(b.y, b.x);
      armAngles.forEach((angle, i) => {
        const facing = Math.cos(bearing - angle);
        if (facing > 0) {
          loud[i] += (b.power * Math.pow(facing, 2)) / (1 + dist / 25);
        }
      });
    });

    const top = Math.max(...loud, 0.001);
    return loud.map((v) => (v / top) * 0.92 + 0.04);
  }, [beacons, armAngles]);

  // Quantum voting simulation: Ry rotations + CRY ring coupling + Monte Carlo sampling
  const councilResult = useMemo(() => {
    // Pseudo-random deterministic generator based on seed
    let s = seed * 16807 + 101;
    const pseudoRand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    // Qubit amplitudes after Ry(2 * asin(sqrt(p)))
    // Each qubit probability P(1) initially = p
    const votes = new Array(ARMS).fill(0);

    for (let shot = 0; shot < shots; shot++) {
      const bits: boolean[] = [];
      // Individual arm listening
      for (let i = 0; i < ARMS; i++) {
        bits.push(pseudoRand() < armLoudness[i]);
      }
      // Entangling whisper gate CRY(0.25): if arm i is |1>, it biases arm (i+1)%ARMS
      for (let i = 0; i < ARMS; i++) {
        const next = (i + 1) % ARMS;
        if (bits[i] && !bits[next]) {
          const flipProb = Math.sin(WHISPER_RAD / 2) ** 2 * 1.8;
          if (pseudoRand() < flipProb) {
            bits[next] = true;
          }
        }
      }
      // Tally
      bits.forEach((b, i) => {
        if (b) votes[i] += 1;
      });
    }

    const normVotes = votes.map((v) => v / shots);

    // Vector consensus
    let sumX = 0;
    let sumY = 0;
    normVotes.forEach((v, i) => {
      sumX += v * Math.cos(armAngles[i]);
      sumY += v * Math.sin(armAngles[i]);
    });

    const courseRad = Math.atan2(sumY, sumX);
    let courseDeg = (courseRad * 180) / Math.PI;
    if (courseDeg < 0) courseDeg += 360;

    // Which beacon is closest to this bearing
    let chosenBeacon = beacons[0];
    let minAngleDiff = Infinity;
    beacons.forEach((b) => {
      const bAngle = Math.atan2(b.y, b.x);
      let diff = Math.abs((bAngle - courseRad) % (Math.PI * 2));
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff < minAngleDiff) {
        minAngleDiff = diff;
        chosenBeacon = b;
      }
    });

    return {
      votes: normVotes,
      courseRad,
      courseDeg: Math.round(courseDeg * 10) / 10,
      chosenBeacon,
    };
  }, [armLoudness, shots, seed, armAngles, beacons]);

  const reDeliberate = () => {
    setIsComputing(true);
    setTimeout(() => {
      setSeed((prev) => prev + 1);
      setIsComputing(false);
    }, 300);
  };

  const adjustPower = (id: string, newPower: number) => {
    setBeacons((prev) =>
      prev.map((b) => (b.id === id ? { ...b, power: Math.max(0.1, Math.min(1.5, newPower)) } : b))
    );
  };

  return (
    <div className="rounded-2xl border border-purple-500/20 bg-ocean-900/90 backdrop-blur-md p-6 shadow-2xl relative overflow-hidden">
      {/* Background bioluminescent glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ocean-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-purple-400 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-purple-400">
              Quantum Arm Council
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-ocean-800 border border-purple-500/30 text-purple-200 font-mono">
              navigator/council.py [Qiskit 8-Qubit]
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-100 mt-1 flex items-center gap-2">
            Octopus Decentralized Nervous Deliberation
          </h3>
          <p className="text-xs text-slate-400 max-w-xl mt-1">
            Two-thirds of cephalopod neurons reside in its arms. Each arm listens for interstellar
            beacons as a statevector qubit and entangles with its adjacent siblings via{' '}
            <code className="text-purple-300 font-mono">CRY(0.25)</code> whispering gates.
          </p>
        </div>

        <button
          onClick={reDeliberate}
          disabled={isComputing}
          className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 font-mono text-xs flex items-center gap-2 transition-all shadow-lg hover:shadow-purple-500/20"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isComputing ? 'animate-spin' : ''}`} />
          <span>Convene Statevector</span>
        </button>
      </div>

      {/* Main Grid: Polar Council Radar & Qubit State Vector Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Polar Visualizer */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center p-4 rounded-xl bg-ocean-950/80 border border-ocean-800 relative">
          <div className="text-[11px] font-mono text-slate-400 mb-2 w-full flex justify-between">
            <span>RING NERVE QUANTUM CIRCUIT (8 QUBITS)</span>
            <span className="text-purple-400">CRY Entangled</span>
          </div>

          <svg viewBox="-110 -110 220 220" className="w-full max-w-[280px] sm:max-w-[320px] aspect-square">
            {/* Concentric distance rings */}
            <circle cx="0" cy="0" r="30" fill="none" stroke="#143358" strokeWidth="0.8" strokeDasharray="2,2" />
            <circle cx="0" cy="0" r="60" fill="none" stroke="#143358" strokeWidth="0.8" strokeDasharray="3,3" />
            <circle cx="0" cy="0" r="90" fill="none" stroke="#1e293b" strokeWidth="0.8" />

            {/* Whisper ring connecting arms */}
            <circle cx="0" cy="0" r="48" fill="none" stroke="rgba(192, 132, 252, 0.25)" strokeWidth="1.5" />

            {/* Consensus Course Bearing Arrow */}
            <line
              x1="0"
              y1="0"
              x2={Math.cos(councilResult.courseRad) * 85}
              y2={Math.sin(councilResult.courseRad) * 85}
              stroke="#22d3ee"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle
              cx={Math.cos(councilResult.courseRad) * 85}
              cy={Math.sin(councilResult.courseRad) * 85}
              r="4"
              fill="#22d3ee"
            />

            {/* Beacons indicators */}
            {beacons.map((b) => {
              const bRad = Math.atan2(b.y, b.x);
              const bx = Math.cos(bRad) * 92;
              const by = Math.sin(bRad) * 92;
              const isChosen = b.id === councilResult.chosenBeacon.id;
              return (
                <g key={b.id}>
                  <line x1="0" y1="0" x2={bx} y2={by} stroke={b.color} strokeWidth="0.8" strokeDasharray="2,4" opacity="0.6" />
                  <circle cx={bx} cy={by} r={isChosen ? 6 : 4} fill={b.color} />
                  {isChosen && (
                    <circle cx={bx} cy={by} r="9" fill="none" stroke={b.color} strokeWidth="1.5" className="animate-ping" opacity="0.8" />
                  )}
                  <text
                    x={bx * 1.15}
                    y={by * 1.15}
                    fill={b.color}
                    fontSize="7"
                    fontFamily="JetBrains Mono"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {b.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}

            {/* 8 Arms Nodes */}
            {armAngles.map((angle, i) => {
              const ax = Math.cos(angle) * 48;
              const ay = Math.sin(angle) * 48;
              const vote = councilResult.votes[i];
              const nodeRadius = 5 + vote * 8;

              return (
                <g key={i}>
                  {/* Arm ray from center */}
                  <line x1="0" y1="0" x2={ax} y2={ay} stroke="#334155" strokeWidth="1" />
                  {/* Qubit glow */}
                  <circle
                    cx={ax}
                    cy={ay}
                    r={nodeRadius}
                    fill={`rgba(192, 132, 252, ${0.2 + vote * 0.7})`}
                    stroke="#c084fc"
                    strokeWidth="1.5"
                  />
                  {/* Qubit label */}
                  <text
                    x={ax}
                    y={ay}
                    fill="#ffffff"
                    fontSize="6"
                    fontFamily="JetBrains Mono"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontWeight="bold"
                  >
                    q{i}
                  </text>
                </g>
              );
            })}

            {/* Center Eye */}
            <circle cx="0" cy="0" r="9" fill="#020617" stroke="#22d3ee" strokeWidth="2" />
            <circle cx="0" cy="0" r="3" fill="#22d3ee" />
          </svg>

          {/* Outcome banner */}
          <div className="mt-3 w-full bg-ocean-900 border border-purple-500/30 rounded-lg p-2.5 flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-cyan-400" />
              <span className="text-slate-300">Council Decision:</span>
              <span className="text-cyan-300 font-bold">{councilResult.chosenBeacon.name}</span>
            </div>
            <div className="text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800">
              Bearing: {councilResult.courseDeg}°
            </div>
          </div>
        </div>

        {/* Right column: Qubit Votes & Beacon Controls */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-4">
          {/* Qubit Probability Bars */}
          <div className="p-4 rounded-xl bg-ocean-950/80 border border-ocean-800">
            <div className="flex justify-between items-center text-xs font-mono text-slate-300 mb-2">
              <span className="flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-purple-400" />
                <span>Qubit Consensus Probability |1⟩</span>
              </span>
              <span className="text-slate-400">{shots} Shots / Sim</span>
            </div>

            <div className="space-y-2">
              {councilResult.votes.map((v, i) => (
                <div key={i} className="flex items-center gap-2 text-xs font-mono">
                  <span className="w-7 text-slate-400">Arm {i}</span>
                  <div className="flex-1 h-3.5 bg-ocean-900 rounded-sm overflow-hidden p-0.5 border border-ocean-800">
                    <div
                      className="h-full rounded-sm bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-300"
                      style={{ width: `${Math.round(v * 100)}%` }}
                    />
                  </div>
                  <span className="w-12 text-right text-purple-300 font-semibold">
                    {(v * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Beacon Tuning */}
          <div className="p-4 rounded-xl bg-ocean-950/80 border border-ocean-800">
            <div className="text-xs font-mono text-slate-300 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Beacon Acoustic Field Transmitters</span>
              </span>
              <span className="text-[10px] text-slate-400">Tweak signal gain</span>
            </div>

            <div className="space-y-3">
              {beacons.map((b) => (
                <div key={b.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="flex items-center gap-1.5" style={{ color: b.color }}>
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: b.color }} />
                      {b.name} ({b.x}, {b.y})
                    </span>
                    <span className="text-slate-300">{b.power.toFixed(2)}x gain</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.5"
                    step="0.05"
                    value={b.power}
                    onChange={(e) => adjustPower(b.id, parseFloat(e.target.value))}
                    className="w-full accent-purple-400 bg-ocean-900 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};