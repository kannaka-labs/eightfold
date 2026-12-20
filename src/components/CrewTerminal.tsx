import React, { useState } from 'react';
import { Anchor, UserCheck, Key, FileCode, CheckCircle2 } from 'lucide-react';

interface Berth {
  arm: number;
  callSign: string | null;
  address: string | null;
}

interface VoyageRecord {
  number: number;
  seal: string;
  metres: number;
  timestamp: string;
  blockNumber: number;
}

const INITIAL_BERTHS: Berth[] = [
  { arm: 0, callSign: 'Nautilus', address: '0x71C...a49B' },
  { arm: 1, callSign: 'CuttleNet', address: '0x8b3...12F0' },
  { arm: 2, callSign: null, address: null },
  { arm: 3, callSign: 'Chromata', address: '0x992...c44d' },
  { arm: 4, callSign: null, address: null },
  { arm: 5, callSign: 'KrakenCore', address: '0x43e...9a01' },
  { arm: 6, callSign: null, address: null },
  { arm: 7, callSign: 'DeepEcho', address: '0x15b...87Ce' },
];

const INITIAL_VOYAGES: VoyageRecord[] = [
  {
    number: 1,
    seal: '0x79469e3346d03cf4e0d9b43176d6ec1daeec46536006f1d97fef7b5a1b32ae1f',
    metres: 49,
    timestamp: '2026-03-29 04:12:00 UTC',
    blockNumber: 19823412,
  },
];

export const CrewTerminal: React.FC = () => {
  const [berths, setBerths] = useState<Berth[]>(INITIAL_BERTHS);
  const [voyages, setVoyages] = useState<VoyageRecord[]>(INITIAL_VOYAGES);
  const [selectedArm, setSelectedArm] = useState<number>(2);
  const [callSignInput, setCallSignInput] = useState<string>('');
  const [myBerth, setMyBerth] = useState<number | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const captainAddress = '0xSpaceChild8888888888888888888888888888';

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const handleSignOn = (armIndex: number) => {
    if (!callSignInput.trim()) {
      showNotice('Error: Call sign is required (1-32 bytes).');
      return;
    }
    if (myBerth !== null) {
      showNotice(`Already aboard berth Arm ${myBerth}. Step down first.`);
      return;
    }
    if (berths[armIndex].address !== null) {
      showNotice(`Berth ${armIndex} is already occupied.`);
      return;
    }

    const updated = [...berths];
    updated[armIndex] = {
      arm: armIndex,
      callSign: callSignInput.trim(),
      address: '0xYou...8F42',
    };
    setBerths(updated);
    setMyBerth(armIndex);
    setCallSignInput('');
    showNotice(`Signed on to Arm ${armIndex} with call sign "${callSignInput.trim()}"!`);
  };

  const handleStepDown = () => {
    if (myBerth === null) return;
    const arm = myBerth;
    const updated = [...berths];
    updated[arm] = { arm, callSign: null, address: null };
    setBerths(updated);
    setMyBerth(null);
    showNotice(`Stepped down from Arm ${arm}. Berth is now open.`);
  };

  const anchorNewVoyage = () => {
    // Generate simulated SHA-256 seal from new flight log
    const randomHex = Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    const newVoyage: VoyageRecord = {
      number: voyages.length + 1,
      seal: `0x${randomHex}`,
      metres: Math.floor(45 + Math.random() * 20),
      timestamp: new Date().toUTCString(),
      blockNumber: voyages[voyages.length - 1].blockNumber + 120,
    };
    setVoyages([newVoyage, ...voyages]);
    showNotice(`Voyage #${newVoyage.number} sealed & anchored with hash 0x${newVoyage.seal.slice(2, 10)}...`);
  };

  const occupiedCount = berths.filter((b) => b.address !== null).length;

  return (
    <div className="rounded-2xl border border-amber-500/20 bg-ocean-900/90 backdrop-blur-md p-6 shadow-2xl relative overflow-hidden">
      {/* Background bioluminescent glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ocean-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
              On-Chain Crew Charter
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-ocean-800 border border-amber-500/30 text-amber-200 font-mono">
              charter/src/CrewCharter.sol [Solidity 0.8.28]
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-100 mt-1 flex items-center gap-2">
            Decentralized 8-Berth Registry & Voyage Sealing
          </h3>
          <p className="text-xs text-slate-400 max-w-xl mt-1">
            Eight arms, eight berths. Anyone can claim an unoccupied arm limb berth. The captain
            cryptographically anchors the voyage flight log seal (SHA-256) immutable on-chain.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={anchorNewVoyage}
            className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-mono text-xs flex items-center gap-1.5 transition-all shadow-md"
          >
            <Anchor className="w-3.5 h-3.5" />
            <span>Anchor Voyage Hash</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {notification && (
        <div className="mt-4 p-3 rounded-xl bg-ocean-950 border border-amber-500/40 text-amber-200 text-xs font-mono flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Grid: 8 Berths roster & Sign-on panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left: 8 Berths Visual Grid */}
        <div className="lg:col-span-7 bg-ocean-950/80 border border-ocean-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs font-mono text-slate-400 mb-3">
            <span className="flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span>BERTH MANIFEST [{occupiedCount}/8 SIGNED ON]</span>
            </span>
            <span className="text-amber-300 font-mono">Captain: {captainAddress.slice(0, 10)}...</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {berths.map((b) => {
              const isOccupied = b.address !== null;
              const isMe = myBerth === b.arm;
              const isSelected = selectedArm === b.arm;

              return (
                <div
                  key={b.arm}
                  onClick={() => setSelectedArm(b.arm)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-amber-400 bg-amber-950/30 ring-1 ring-amber-400/40'
                      : isOccupied
                      ? 'border-ocean-800 bg-ocean-900/60 hover:border-slate-700'
                      : 'border-dashed border-ocean-700 bg-ocean-950/40 hover:border-amber-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isOccupied ? 'bg-amber-400' : 'bg-slate-600'
                        }`}
                      />
                      Arm {b.arm} Berth
                    </span>
                    {isMe && (
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.5 rounded font-mono">
                        You
                      </span>
                    )}
                  </div>

                  <div className="mt-2 text-xs font-mono">
                    {isOccupied ? (
                      <>
                        <div className="text-amber-200 font-semibold">{b.callSign}</div>
                        <div className="text-[10px] text-slate-500 truncate">{b.address}</div>
                      </>
                    ) : (
                      <div className="text-slate-500 italic">Empty & Available</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Stepping Down CTA */}
          {myBerth !== null && (
            <div className="mt-4 pt-3 border-t border-ocean-800 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-400">
                Aboard Arm {myBerth}: <span className="text-amber-300">{berths[myBerth].callSign}</span>
              </span>
              <button
                onClick={handleStepDown}
                className="px-3 py-1 rounded-lg bg-rose-950/60 text-rose-300 border border-rose-500/40 hover:bg-rose-900/50 font-mono text-xs transition-colors"
              >
                Step Down (Relinquish Berth)
              </button>
            </div>
          )}
        </div>

        {/* Right: Sign-On Form & Immutable Voyage Ledger */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          {/* Sign On Form */}
          <div className="p-4 rounded-xl bg-ocean-950/80 border border-ocean-800">
            <h4 className="text-xs font-mono text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Claim Berth Arm {selectedArm}</span>
            </h4>

            {berths[selectedArm].address !== null ? (
              <div className="p-3 rounded-lg bg-ocean-900 border border-ocean-800 text-xs font-mono text-slate-400">
                This berth is currently taken by{' '}
                <span className="text-amber-300">{berths[selectedArm].callSign}</span>. Select an
                empty berth or wait until they step down.
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    Crew Call Sign (bytes32):
                  </label>
                  <input
                    type="text"
                    maxLength={32}
                    value={callSignInput}
                    onChange={(e) => setCallSignInput(e.target.value)}
                    placeholder="e.g. StarSquid, InkJet, OctoFlyer"
                    className="w-full bg-ocean-900 border border-ocean-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  onClick={() => handleSignOn(selectedArm)}
                  className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-ocean-950 font-bold font-mono text-xs transition-all shadow-md"
                >
                  signOn(uint8 arm: {selectedArm}, string sign)
                </button>
              </div>
            )}
          </div>

          {/* Cryptographic Voyage Anchors */}
          <div className="p-4 rounded-xl bg-ocean-950 border border-ocean-800">
            <div className="flex justify-between items-center text-xs font-mono text-slate-400 mb-2 border-b border-ocean-800 pb-2">
              <span className="flex items-center gap-1.5">
                <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                <span>On-Chain Voyage Seals</span>
              </span>
              <span className="text-amber-300 font-bold">{voyages.length} Logged</span>
            </div>

            <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
              {voyages.map((v) => (
                <div key={v.number} className="p-2 rounded bg-ocean-900 border border-ocean-800 text-[11px] font-mono">
                  <div className="flex justify-between text-slate-300">
                    <span className="text-cyan-300 font-bold">Voyage #{v.number}</span>
                    <span className="text-slate-400">{v.metres}m flown</span>
                  </div>
                  <div className="text-[10px] text-amber-200/90 truncate mt-0.5">
                    Seal: {v.seal}
                  </div>
                  <div className="text-[9px] text-slate-500 flex justify-between mt-1">
                    <span>Block #{v.blockNumber}</span>
                    <span>Verified in Foundry</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};