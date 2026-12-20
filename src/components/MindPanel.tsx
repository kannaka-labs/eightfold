import React, { useState } from 'react';
import { Brain, Info, ShieldCheck } from 'lucide-react';
import mind from '../data/mind.json';

// The ship's mind, as measured on a real voyage: navigator/mind.py read the
// flight's nerves log (the brain's turn and the eight arms' efforts, 20 steps
// a second) and wrote src/data/mind.json. Run `make` and copy
// build/mind.json here to show a new voyage.

interface PhiWindow {
  t: number;
  phi: number;
  split: string[][];
}

const NODES = ['brain', 'arm0', 'arm1', 'arm2', 'arm3', 'arm4', 'arm5', 'arm6', 'arm7'];
const label = (n: string) => (n === 'brain' ? 'Brain' : `Arm ${n.slice(3)}`);

function position(name: string, cx: number, cy: number, r: number) {
  if (name === 'brain') return { x: cx, y: cy };
  const i = Number(name.slice(3));
  const a = (i * Math.PI) / 4 - Math.PI / 2;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

/** The nine channels, coloured by which side of the weakest cut they fall. */
function CutDiagram({ split }: { split: string[][] }) {
  const side = (n: string) => (split[0].includes(n) ? 0 : 1);
  const cx = 110, cy = 110, r = 78;
  return (
    <svg viewBox="0 0 220 220" className="w-full max-w-[240px]" role="img" aria-label="The weakest cut of the brain and eight arms">
      {NODES.filter(n => n !== 'brain').map(n => {
        const p = position(n, cx, cy, r);
        const cut = side(n) !== side('brain');
        return (
          <line key={`l-${n}`} x1={cx} y1={cy} x2={p.x} y2={p.y}
            stroke={cut ? '#f43f5e' : '#22d3ee'} strokeOpacity={cut ? 0.5 : 0.35}
            strokeWidth={cut ? 1.5 : 2} strokeDasharray={cut ? '4 4' : undefined} />
        );
      })}
      {NODES.map(n => {
        const p = position(n, cx, cy, r);
        const s = side(n);
        return (
          <g key={n}>
            <circle cx={p.x} cy={p.y} r={n === 'brain' ? 18 : 13}
              fill={s === 0 ? 'rgba(34,211,238,0.18)' : 'rgba(167,139,250,0.18)'}
              stroke={s === 0 ? '#22d3ee' : '#a78bfa'} strokeWidth={1.5} />
            <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize={n === 'brain' ? 9 : 8} fill="#e2e8f0" fontFamily="monospace">
              {n === 'brain' ? 'brain' : n.slice(3)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Phi for every four-second window of the voyage. */
function PhiChart({ series, picked, onPick }: { series: PhiWindow[]; picked: number; onPick: (i: number) => void }) {
  const w = 560, h = 180, pad = 28;
  const top = Math.max(...series.map(s => s.phi), 0.5);
  const t0 = series[0].t, t1 = series[series.length - 1].t;
  const x = (t: number) => pad + ((t - t0) / Math.max(t1 - t0, 1)) * (w - 2 * pad);
  const y = (v: number) => h - pad - (v / top) * (h - 2 * pad);
  const line = series.map((s, i) => `${i ? 'L' : 'M'}${x(s.t).toFixed(1)},${y(s.phi).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Phi over the voyage">
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#334155" />
      <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="#334155" />
      <text x={pad} y={pad - 10} fontSize={10} fill="#94a3b8" fontFamily="monospace">Φ</text>
      <text x={w - pad} y={h - 8} fontSize={10} fill="#94a3b8" textAnchor="end" fontFamily="monospace">seconds into the voyage</text>
      {[0, top / 2, top].map(v => (
        <text key={v} x={pad - 6} y={y(v) + 3} fontSize={9} fill="#64748b" textAnchor="end" fontFamily="monospace">{v.toFixed(1)}</text>
      ))}
      <path d={line} fill="none" stroke="#22d3ee" strokeWidth={2} />
      {series.map((s, i) => (
        <circle key={s.t} cx={x(s.t)} cy={y(s.phi)} r={i === picked ? 6 : 4}
          fill={s.phi < 0.05 ? '#f43f5e' : '#22d3ee'} stroke={i === picked ? '#fff' : 'none'}
          className="cursor-pointer" onClick={() => onPick(i)}>
          <title>{`t = ${s.t} s, Φ = ${s.phi.toFixed(3)}`}</title>
        </circle>
      ))}
    </svg>
  );
}

export const MindPanel: React.FC = () => {
  const series = mind.series as PhiWindow[];
  const [picked, setPicked] = useState<number>(() => series.reduce((lo, s, i) => (s.phi < series[lo].phi ? i : lo), 0));
  const win = series[picked];
  const alone = win.split.find(part => part.length === 1 && part[0] !== 'brain');

  return (
    <div className="rounded-2xl border border-cyan-500/20 bg-ocean-900/90 backdrop-blur-md p-6 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ocean-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Integrated Information</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-ocean-800 border border-cyan-500/30 text-cyan-200 font-mono">
              navigator/mind.py [Python + NumPy]
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-100 mt-1 flex items-center gap-2">
            <Brain className="w-5 h-5 text-cyan-300" /> One Mind or Nine Parts?
          </h3>
          <p className="text-xs text-slate-400 max-w-2xl mt-1">
            An octopus keeps about two thirds of its neurons in its arms. On every voyage the Eightfold records its nervous
            system twenty times a second: the turn its brain asks for and the effort of each arm. Φ measures how much those
            nine channels act as one system: cut them in two, let each part predict its own next step alone, and see how
            much worse it does than the whole ship. Φ is the score at the weakest of all 255 cuts.
          </p>
        </div>
        <div className="text-right font-mono">
          <div className="text-3xl font-bold text-cyan-300">{mind.phi.toFixed(3)}</div>
          <div className="text-[11px] text-slate-400">Φ over the whole voyage ({mind.steps} steps)</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_260px] gap-6 pt-5">
        <div>
          <p className="text-xs font-mono text-slate-400 mb-2">Φ for each 4-second window. Click a point to see its weakest cut.</p>
          <PhiChart series={series} picked={picked} onPick={setPicked} />
          <div className="mt-3 rounded-lg bg-ocean-800/60 border border-ocean-700 p-3 text-xs text-slate-300 font-mono">
            <div>
              t = {win.t} s · Φ = {win.phi.toFixed(3)}
            </div>
            <div className="mt-1 text-slate-400">
              {alone && win.phi < 0.05
                ? `${label(alone[0])} stayed at one steady effort through this window (resting, or barely moving), so it told the rest of the ship almost nothing, and the weakest cut takes it off on its own.`
                : `Weakest cut: ${win.split.map(p => p.map(label).join(' + ')).join('  |  ')}`}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <CutDiagram split={win.split} />
          <p className="text-[11px] text-slate-400 text-center">
            The two colours are the two sides of the weakest cut. Dashed lines are the nerves it severs.
          </p>
        </div>
      </div>

      <div className="mt-5 grid sm:grid-cols-2 gap-3 text-[11px] text-slate-400">
        <div className="flex gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Measured on a real voyage, the same on a Space Child build machine and a desktop. The nerves log is sealed:{' '}
            <span className="font-mono text-slate-300 break-all">{mind.nerves.slice(0, 18)}…</span>
          </span>
        </div>
        <div className="flex gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            Integrated information as stochastic interaction (Ay 2015; Barrett and Seth 2011), for Gaussian signals. Φ
            measures how integrated these signals are. It does not measure, and is no evidence of, consciousness.
          </span>
        </div>
      </div>
    </div>
  );
};
