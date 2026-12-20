import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Compass, Gauge, Zap, Target } from 'lucide-react';

interface ShipState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number; // radians
  spin: number;
  ink: number;
}

const ARMS = 8;
const SWEEP = 0.35; // radians offset per arm

export const ShipCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<'autopilot' | 'manual'>('autopilot');
  const [thrustMode, setThrustMode] = useState<'normal' | 'boost'>('normal');
  const [activeWaypoints, setActiveWaypoints] = useState<[number, number][]>([
    [180, 80],
    [320, 160],
    [480, 100],
    [520, 260],
    [340, 320],
    [160, 260],
  ]);
  const [currentWaypointIdx, setCurrentWaypointIdx] = useState<number>(0);
  const [efforts, setEfforts] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0]);
  const [telemetry, setTelemetry] = useState<{ speed: number; headingDeg: number; ink: number }>({
    speed: 0,
    headingDeg: 0,
    ink: 100,
  });

  const shipRef = useRef<ShipState>({
    x: 200,
    y: 200,
    vx: 0,
    vy: 0,
    heading: 0,
    spin: 0,
    ink: 100,
  });

  const mouseTargetRef = useRef<{ x: number; y: number } | null>(null);
  const keysRef = useRef<{ [k: string]: boolean }>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();
    const particles: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string }[] = [];

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (canvas.width / rect.width);
      const y = (e.clientY - rect.top) * (canvas.height / rect.height);
      mouseTargetRef.current = { x, y };
      if (mode === 'manual') {
        setActiveWaypoints((prev) => [...prev.slice(0, 5), [x, y]]);
      }
    };

    canvas.addEventListener('click', handleCanvasClick);

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const ship = shipRef.current;

      // Autopilot or manual inputs
      let targetX = 0;
      let targetY = 0;

      if (mode === 'autopilot') {
        const wp = activeWaypoints[currentWaypointIdx % activeWaypoints.length];
        targetX = wp[0];
        targetY = wp[1];
        const dist = Math.hypot(targetX - ship.x, targetY - ship.y);
        if (dist < 35) {
          setCurrentWaypointIdx((idx) => (idx + 1) % activeWaypoints.length);
        }
      } else {
        if (mouseTargetRef.current) {
          targetX = mouseTargetRef.current.x;
          targetY = mouseTargetRef.current.y;
        } else {
          targetX = ship.x;
          targetY = ship.y;
        }
      }

      // Desired acceleration & heading toward target (or arrow key controls)
      let wantPushX = 0;
      let wantPushY = 0;
      let wantTurn = 0;

      if (mode === 'manual' && (keysRef.current['w'] || keysRef.current['arrowup'] || keysRef.current['a'] || keysRef.current['arrowleft'] || keysRef.current['d'] || keysRef.current['arrowright'] || keysRef.current['s'] || keysRef.current['arrowdown'])) {
        if (keysRef.current['a'] || keysRef.current['arrowleft']) wantTurn -= 8.0;
        if (keysRef.current['d'] || keysRef.current['arrowright']) wantTurn += 8.0;
        let forward = 0;
        if (keysRef.current['w'] || keysRef.current['arrowup']) forward += 1;
        if (keysRef.current['s'] || keysRef.current['arrowdown']) forward -= 0.5;

        // Mantle moves tail-first when swimming like an octopus
        const mantleDir = ship.heading;
        wantPushX = Math.cos(mantleDir) * forward * 90;
        wantPushY = Math.sin(mantleDir) * forward * 90;
      } else {
        const dx = targetX - ship.x;
        const dy = targetY - ship.y;
        const dist = Math.hypot(dx, dy);

        // Autopilot formula matching flight/src/lib.rs
        const wantWorldX = Math.min(Math.max((dx * 0.7 - ship.vx * 1.5) * 1.2, -100), 100);
        const wantWorldY = Math.min(Math.max((dy * 0.7 - ship.vy * 1.5) * 1.2, -100), 100);

        // Ship frame rotation
        const cosH = Math.cos(-ship.heading);
        const sinH = Math.sin(-ship.heading);
        wantPushX = cosH * wantWorldX - sinH * wantWorldY;
        wantPushY = sinH * wantWorldX + cosH * wantWorldY;

        // Desired face angle: octopus swims mantle forward (tail faces target)
        if (dist > 15) {
          const face = Math.atan2(dy, dx) + Math.PI;
          let diff = (ship.heading - face) % (Math.PI * 2);
          if (diff > Math.PI) diff -= Math.PI * 2;
          if (diff < -Math.PI) diff += Math.PI * 2;
          wantTurn = -5.0 * diff - 8.0 * ship.spin;
        } else {
          wantTurn = -4.0 * ship.spin;
        }
      }

      // Calculate 8 arm efforts (simplex-like matching flight/src/lib.rs)
      const currentEfforts = new Array(ARMS).fill(0);
      const mult = thrustMode === 'boost' ? 1.4 : 1.0;

      for (let i = 0; i < ARMS; i++) {
        const armAngle = (i * 2 * Math.PI) / ARMS;
        const armSweep = i % 2 === 0 ? SWEEP : -SWEEP;
        const jetAngle = armAngle + armSweep;
        // push vector of arm in ship frame:
        const pushX = -Math.cos(jetAngle);
        const pushY = -Math.sin(jetAngle);
        const turnEffect = -Math.sin(armSweep);

        // Dot product with wanted push + turn contribution
        const alignment = pushX * (wantPushX / 100) + pushY * (wantPushY / 100) + turnEffect * (wantTurn / 15);
        currentEfforts[i] = Math.max(0, Math.min(1, alignment * mult));
      }

      // Physics update
      let netPushX = 0;
      let netPushY = 0;
      let netTurn = 0;
      const armStrength = 75; // N equivalent
      const mass = 120;
      const inertia = 60;

      for (let i = 0; i < ARMS; i++) {
        const eff = currentEfforts[i];
        if (eff > 0.05) {
          const armAngle = (i * 2 * Math.PI) / ARMS;
          const armSweep = i % 2 === 0 ? SWEEP : -SWEEP;
          const jetAngle = armAngle + armSweep;
          netPushX += -Math.cos(jetAngle) * eff * armStrength;
          netPushY += -Math.sin(jetAngle) * eff * armStrength;
          netTurn += -Math.sin(armSweep) * eff * armStrength * 1.5;

          // Spawn ink jet particles
          if (Math.random() < eff * 0.8) {
            const worldArmAngle = ship.heading + armAngle;
            const armEndX = ship.x + Math.cos(worldArmAngle) * 36;
            const armEndY = ship.y + Math.sin(worldArmAngle) * 36;
            const jetEmitAngle = ship.heading + jetAngle;
            const pSpeed = 60 * eff + Math.random() * 20;
            particles.push({
              x: armEndX,
              y: armEndY,
              vx: Math.cos(jetEmitAngle) * pSpeed + (Math.random() - 0.5) * 15,
              vy: Math.sin(jetEmitAngle) * pSpeed + (Math.random() - 0.5) * 15,
              life: 1.0,
              maxLife: 0.6 + Math.random() * 0.4,
              color: i % 2 === 0 ? '#22d3ee' : '#c084fc',
            });
          }
        }
      }

      // Rotate net push into world frame
      const cosWorld = Math.cos(ship.heading);
      const sinWorld = Math.sin(ship.heading);
      const worldFx = cosWorld * netPushX - sinWorld * netPushY;
      const worldFy = sinWorld * netPushX + cosWorld * netPushY;

      ship.vx += (worldFx / mass) * dt;
      ship.vy += (worldFy / mass) * dt;
      ship.vx *= 0.992; // vacuum damping
      ship.vy *= 0.992;

      ship.x += ship.vx * dt * 45;
      ship.y += ship.vy * dt * 45;

      ship.spin += (netTurn / inertia) * dt;
      ship.spin *= 0.95;
      ship.heading += ship.spin * dt;

      // Keep in canvas bounds with bounce
      if (ship.x < 30) { ship.x = 30; ship.vx = Math.abs(ship.vx) * 0.5; }
      if (ship.x > canvas.width - 30) { ship.x = canvas.width - 30; ship.vx = -Math.abs(ship.vx) * 0.5; }
      if (ship.y < 30) { ship.y = 30; ship.vy = Math.abs(ship.vy) * 0.5; }
      if (ship.y > canvas.height - 30) { ship.y = canvas.height - 30; ship.vy = -Math.abs(ship.vy) * 0.5; }

      // Ink consumption
      const inkBurn = currentEfforts.reduce((a, b) => a + b, 0) * dt * 0.6;
      ship.ink = Math.max(0, ship.ink - inkBurn);

      // Render
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw starry grid
      ctx.strokeStyle = '#0e233d';
      ctx.lineWidth = 1;
      const gridStep = 40;
      for (let x = 0; x < canvas.width; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw waypoints
      activeWaypoints.forEach((wp, idx) => {
        const isCurrent = idx === currentWaypointIdx % activeWaypoints.length;
        ctx.beginPath();
        ctx.arc(wp[0], wp[1], isCurrent ? 14 : 7, 0, Math.PI * 2);
        ctx.fillStyle = isCurrent ? 'rgba(34, 211, 238, 0.25)' : 'rgba(56, 189, 248, 0.1)';
        ctx.fill();
        ctx.lineWidth = isCurrent ? 2 : 1;
        ctx.strokeStyle = isCurrent ? '#22d3ee' : '#334155';
        ctx.stroke();

        ctx.fillStyle = isCurrent ? '#22d3ee' : '#64748b';
        ctx.font = '10px JetBrains Mono';
        ctx.fillText(`WP-${idx + 1}`, wp[0] - 12, wp[1] - 14);
      });

      // Draw flight line
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.15)';
      ctx.setLineDash([4, 6]);
      activeWaypoints.forEach((wp, i) => {
        if (i === 0) ctx.moveTo(wp[0], wp[1]);
        else ctx.lineTo(wp[0], wp[1]);
      });
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Ink Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        const alpha = p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5 * alpha + 1, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
        ctx.fill();
      }

      // Draw Target Crosshair
      if (mode === 'manual' && mouseTargetRef.current) {
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.7)';
        ctx.lineWidth = 1.5;
        const tx = mouseTargetRef.current.x;
        const ty = mouseTargetRef.current.y;
        ctx.beginPath();
        ctx.arc(tx, ty, 8, 0, Math.PI * 2);
        ctx.moveTo(tx - 12, ty);
        ctx.lineTo(tx + 12, ty);
        ctx.moveTo(tx, ty - 12);
        ctx.lineTo(tx, ty + 12);
        ctx.stroke();
      }

      // Draw Cephalopod Vessel
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(ship.heading);

      // Bioluminescent field aura
      const auraGradient = ctx.createRadialGradient(0, 0, 10, 0, 0, 65);
      auraGradient.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
      auraGradient.addColorStop(0.5, 'rgba(192, 132, 252, 0.12)');
      auraGradient.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = auraGradient;
      ctx.beginPath();
      ctx.arc(0, 0, 65, 0, Math.PI * 2);
      ctx.fill();

      // Draw the Ring Nerve (KHDL bridge ring)
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw 8 Arms with individual sweep and suckers (Chromatophores)
      for (let i = 0; i < ARMS; i++) {
        const armAngle = (i * 2 * Math.PI) / ARMS;
        const armSweep = i % 2 === 0 ? SWEEP : -SWEEP;
        const eff = currentEfforts[i];

        ctx.save();
        ctx.rotate(armAngle);

        // Tentacle Bezier curve swept sideways
        ctx.beginPath();
        ctx.moveTo(14, 0);
        const cpX = 26;
        const cpY = armSweep * 24;
        const endX = 40;
        const endY = armSweep * 32;
        ctx.quadraticCurveTo(cpX, cpY, endX, endY);

        ctx.lineWidth = 3.5;
        ctx.strokeStyle = eff > 0.3 ? '#38bdf8' : '#1e3a5f';
        ctx.lineCap = 'round';
        ctx.stroke();

        // Suckers (Chromatophores) along arm (KHDL 4 suckers split)
        for (let s = 1; s <= 4; s++) {
          const ratio = s / 4.5;
          const sx = 14 + (endX - 14) * ratio;
          const sy = (endY) * ratio;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          // Luminescence glows when arm exerts thrust
          ctx.fillStyle = eff > 0.2 ? (i % 2 === 0 ? '#22d3ee' : '#e879f9') : '#0e2a4a';
          ctx.fill();
        }

        // Arm tip jet nozzle
        ctx.beginPath();
        ctx.arc(endX, endY, eff > 0.2 ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = eff > 0.3 ? '#facc15' : '#0369a1';
        ctx.fill();

        // Arm Index tag
        ctx.fillStyle = '#94a3b8';
        ctx.font = '8px JetBrains Mono';
        ctx.fillText(`${i}`, endX + 4, endY + 2);

        ctx.restore();
      }

      // Draw Mantle (Elongated cephalopod body)
      ctx.beginPath();
      // Tail / Mantle dome
      ctx.ellipse(-10, 0, 24, 15, 0, 0, Math.PI * 2);
      const mantleGrad = ctx.createLinearGradient(-30, 0, 15, 0);
      mantleGrad.addColorStop(0, '#09233f');
      mantleGrad.addColorStop(0.5, '#0c355e');
      mantleGrad.addColorStop(1, '#0e4a82');
      ctx.fillStyle = mantleGrad;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#38bdf8';
      ctx.stroke();

      // Formal Reflex Core Eye (Rattle verified brain center)
      ctx.beginPath();
      ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = '#020617';
      ctx.fill();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Central pupil
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#22d3ee';
      ctx.fill();

      // Directional mantle jet intake
      ctx.beginPath();
      ctx.moveTo(10, -4);
      ctx.lineTo(16, 0);
      ctx.lineTo(10, 4);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();

      // Sync state for React UI telemetry
      setEfforts([...currentEfforts]);
      const currentSpeed = Math.hypot(ship.vx, ship.vy);
      let deg = Math.round((ship.heading * 180) / Math.PI) % 360;
      if (deg < 0) deg += 360;
      setTelemetry({
        speed: parseFloat(currentSpeed.toFixed(2)),
        headingDeg: deg,
        ink: parseFloat(ship.ink.toFixed(1)),
      });

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('click', handleCanvasClick);
    };
  }, [mode, thrustMode, activeWaypoints, currentWaypointIdx]);

  const resetVessel = () => {
    shipRef.current = {
      x: 200,
      y: 200,
      vx: 0,
      vy: 0,
      heading: 0,
      spin: 0,
      ink: 100,
    };
    setCurrentWaypointIdx(0);
  };

  return (
    <div className="relative rounded-2xl border border-cyan-500/20 bg-ocean-900/90 backdrop-blur-md p-4 overflow-hidden shadow-2xl">
      {/* Top Header & Telemetry HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ocean-700/60">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              Flight Core Simulation
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-ocean-800 border border-cyan-500/30 text-slate-300 font-mono">
              flight/src/lib.rs [Rust]
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2 mt-0.5">
            Mantle & 8 Swept Jet Dynamics
          </h3>
        </div>

        {/* Telemetry chips */}
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="px-3 py-1.5 rounded-lg bg-ocean-950 border border-ocean-700 flex items-center gap-2">
            <Gauge className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Vel:</span>
            <span className="text-cyan-300 font-bold">{telemetry.speed} m/s</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-ocean-950 border border-ocean-700 flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-slate-400">Head:</span>
            <span className="text-purple-300 font-bold">{telemetry.headingDeg}°</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-ocean-950 border border-ocean-700 flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Ink:</span>
            <span className="text-amber-300 font-bold">{telemetry.ink}%</span>
          </div>
        </div>
      </div>

      {/* Main Canvas Viewport */}
      <div className="relative mt-3 rounded-xl overflow-hidden border border-ocean-800 bg-ocean-950">
        <canvas
          ref={canvasRef}
          width={700}
          height={380}
          className="w-full h-[320px] sm:h-[380px] cursor-crosshair block"
        />

        {/* Overlay instructions */}
        <div className="absolute top-3 left-3 pointer-events-none text-[11px] font-mono text-slate-400 bg-ocean-950/80 px-2.5 py-1.5 rounded-md border border-ocean-800 backdrop-blur-sm">
          {mode === 'autopilot' ? (
            <span className="text-cyan-300">Autopilot targeting Waypoint {currentWaypointIdx + 1}</span>
          ) : (
            <span>Use <kbd className="text-cyan-300 bg-ocean-800 px-1 rounded">WASD</kbd> or click to steer</span>
          )}
        </div>

        {/* 8-Arm Effort Bar graph HUD */}
        <div className="absolute bottom-3 left-3 right-3 pointer-events-none bg-ocean-950/85 backdrop-blur-sm p-2 rounded-lg border border-ocean-800">
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mb-1">
            <span>ARM THRUST HARMONICS (EIGHTFOLD RING NERVE)</span>
            <span>MAX THRUST: 60N / ARM</span>
          </div>
          <div className="grid grid-cols-8 gap-1.5">
            {efforts.map((eff, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className="w-full bg-ocean-800 h-8 rounded-sm overflow-hidden flex flex-col justify-end p-0.5">
                  <div
                    className={`w-full rounded-sm transition-all duration-75 ${
                      i % 2 === 0 ? 'bg-cyan-400' : 'bg-purple-400'
                    }`}
                    style={{ height: `${Math.min(100, Math.round(eff * 100))}%` }}
                  />
                </div>
                <span className="text-[9px] font-mono text-slate-400">A{i}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode(mode === 'autopilot' ? 'manual' : 'autopilot')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors border ${
              mode === 'autopilot'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : 'bg-ocean-800 text-slate-300 border-ocean-700 hover:border-slate-500'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            {mode === 'autopilot' ? 'Autopilot Active' : 'Manual Control'}
          </button>

          <button
            onClick={() => setThrustMode(thrustMode === 'normal' ? 'boost' : 'normal')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors border ${
              thrustMode === 'boost'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                : 'bg-ocean-800 text-slate-400 border-ocean-700 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            {thrustMode === 'boost' ? 'Overdrive (140%)' : 'Nominal Power'}
          </button>
        </div>

        <button
          onClick={resetVessel}
          className="px-3 py-1.5 rounded-lg bg-ocean-800 hover:bg-ocean-700 text-slate-300 border border-ocean-700 flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Vector
        </button>
      </div>
    </div>
  );
};