<h1 align="center">🐙 THE EIGHTFOLD</h1>

<p align="center">
  <strong>An Autonomous Deep-Space Cephalopod Vessel Built Like An Octopus.</strong><br>
  <em>One interstellar voyage, five native languages, zero central nervous bottleneck.</em>
</p>

<p align="center">
  <a href="https://eightfold.spacechild.love"><strong>Open the live ship</strong></a>
</p>

<p align="center">
  <a href="#the-polyglot-architecture"><img src="https://img.shields.io/badge/Architecture-5--Language%20Polyglot-06b6d4?style=for-the-badge&logo=codepen" alt="Polyglot Architecture"/></a>
  <a href="#1-navigator--quantum-arm-council-python--qiskit"><img src="https://img.shields.io/badge/Council-Qiskit%208--Qubit-a855f7?style=for-the-badge&logo=qiskit" alt="Qiskit Qubit Council"/></a>
  <a href="#2-flight--simplex-thrust-kinematics-rust"><img src="https://img.shields.io/badge/Flight%20Core-Rust%20Zero--Network-14b8a6?style=for-the-badge&logo=rust" alt="Rust Flight Core"/></a>
  <a href="#3-charter--8-berth-on-chain-registry-solidity"><img src="https://img.shields.io/badge/Crew%20Charter-Solidity%200.8.28-f59e0b?style=for-the-badge&logo=solidity" alt="Solidity Charter"/></a>
  <a href="#4-hull--morphogenetic-biological-skin-khdl"><img src="https://img.shields.io/badge/Hull-KHDL%20Biological%20HDL-10b981?style=for-the-badge" alt="KHDL Hull"/></a>
  <a href="#5-brain--formal-muscle-reflexes-rattle"><img src="https://img.shields.io/badge/Formal%20Reflexes-Rattle%20%2B%20Antt-f43f5e?style=for-the-badge" alt="Rattle Formal Proofs"/></a>
</p>

---

## 🌌 Overview

Cephalopods distribute over **two-thirds of their neurons directly into their eight arms**, enabling each limb to touch, taste, decide, and propel without central brain latency. 

**The Eightfold** maps this biological paradigm into an autonomous spacecraft architecture:
- **Every arm is both a directional swept-jet thruster and a quantum sensing organ.**
- An **8-qubit Qiskit quantum circuit** deliberates on faint interstellar beacons by whispering statevector angles around an entangled ring nerve.
- A **Rust flight physics core** executes convex optimization across alternating $\pm 0.35\text{ rad}$ thruster sweeps to share propulsion and torque while conserving ink propellant.
- An immutable **Solidity smart contract** provides an 8-berth crew manifest and cryptographically anchors each voyage log's SHA-256 seal.
- A biological skin grown recursively in **Kannaka HDL (KHDL)** sprouts 64 noise-robust chromatophores along an interconnected sucker chain.
- Mathematical safety invariants are **formally proved in Rattle & Antt** so thruster limits can never overflow or breach muscle capacity.

```
                              [ Interstellar Beacons ]
                                         │
                                         ▼
                 ┌───────────────────────────────────────────────┐
                 │       navigator/council.py (Python + Qiskit)   │
                 │   8-Qubit Statevector Deliberation & CRY Ring │
                 └───────────────────────┬───────────────────────┘
                                         │ Course Angle θ
                                         ▼
                 ┌───────────────────────────────────────────────┐
                 │         navigator/plan.py (A* Routing)        │
                 │   Safe Pathfinding Around 46 Asteroid Fields  │
                 └───────────────────────┬───────────────────────┘
                                         │ Waypoint Vector [x, y]
                                         ▼
                 ┌───────────────────────────────────────────────┐
                 │           flight/src/lib.rs (Rust Core)       │
                 │   Simplex Thrust Sharing & Swept-Jet Physics  │
                 └──────┬─────────────────────────────────┬──────┘
                        │ Telemetry Log                   │
                        ▼                                 ▼
      ┌─────────────────────────────────┐   ┌─────────────────────────────┐
      │   navigator/report.py (Python)  │   │   brain/src/lib.rt (Rattle) │
      │   Asteroid Safety & SHA-256 Seal│   │  Proved Bound: effort ≤ max │
      └─────────────────┬───────────────┘   └─────────────────────────────┘
                        │ Hash Digest
                        ▼
      ┌─────────────────────────────────┐   ┌─────────────────────────────┐
      │   charter/CrewCharter.sol (EVM) │   │    hull/hull.khdl (KHDL)    │
      │ 8-Berth Manifest & On-Chain Log │   │  64 Chromatophores Grown    │
      └─────────────────────────────────┘   └─────────────────────────────┘
```

---

## 💎 The Polyglot Architecture

| Subsystem | Language & Tooling | Biological Analogy | Technical Function |
| :--- | :--- | :--- | :--- |
| **`navigator/`** | Python 3 + Qiskit | Decentralized arm ganglia | 8-qubit quantum statevector circuit with entangling `CRY(0.25)` ring gates voting on beacon bearing |
| **`flight/`** | Rust 2021 (Zero-Network) | Mantle & 8 swept siphon jets | Gradient descent convex thrust allocator balancing 60N max push and turning moments across alternating $\pm 0.35\text{ rad}$ arm sweep |
| **`charter/`** | Solidity 0.8.28 + Foundry | Ship manifest & logbook | 8-berth arm registry and immutable SHA-256 flight log anchoring with unit-tested gas benchmarks |
| **`hull/`** | Kannaka HDL (`kannaka-hdl`) | Living skin & chromatophores | Morphogenetic recursive cell division: Mantle(8) splits down the Ring Nerve into 64 resilient chromatophores |
| **`navigator/mind.py`** | Python 3 + NumPy | The ship's mind | Integrated information Φ across the brain and eight arms, from a 20-steps-a-second nerves log, over all 255 ways to cut them in two |
| **`brain/`** | Rattle + Antt + Bazel | Inviolable biological reflexes | Formal theorem proofs (`limit_effort`, ring pointer safety, non-overflow) checked at compile time |

---

## ⚡ Quickstart

### Prerequisites

To run the full suite on your workstation, you'll need:
- **Rust** (`cargo >= 1.75`)
- **Python 3.10+** (`pip install qiskit pytest`)
- **Foundry** (`forge` for Solidity testing)
- **Kannaka HDL** (`kannaka-hdl`)
- **Bazel** and a **Rattle** checkout for the brain (`MODULE.bazel` points at Rattle; Space Child's build machines already have it)

### Complete Mission Pipeline

Run the end-to-end voyage with one command:

```bash
make voyage
```

This sequentially executes:
1. `navigator/plan.py`: Arm council convenes, chooses beacon, plans collision-free path around 46 asteroids.
2. `flight/src/main.rs`: High-precision Rust flight core propels the ship through all waypoints and records `flightlog.csv`.
3. `navigator/report.py`: Validates obstacle clearance, prints ink consumption, and generates `voyage.hash` (SHA-256).
   `navigator/mind.py`: Measures how much the brain and the eight arms acted as one during the flight and writes `mind.json`.
4. `charter/test/CrewCharter.t.sol`: Invokes Foundry test suite with `VOYAGE_HASH` to seal the flight record in the smart contract.
5. `hull/hull.khdl`: Verifies cell capacity $\ge 64$ chromatophores and compiles the biological skin manifest.
6. `brain/src/lib.rt`: Proves the reflexes with Rattle; the build fails if a proof does not hold.

In SpaceChildDev, the **Build** button runs `make voyage` on a build machine, all five languages included, in about a minute and a half.

### Unit Tests Across All Languages

```bash
make test
```

Or test subsystems independently:

```bash
make test-flight       # Run Rust unit tests
make test-navigator    # Run Pytest quantum council tests
make test-charter      # Run Foundry EVM tests
make brain             # Compile & verify Rattle formal proof contracts
```

---

## 🔬 Subsystem Deep Dive

### 1. Navigator — Quantum Arm Council (Python + Qiskit)
Located in [`navigator/council.py`](navigator/council.py):

Each arm perceives beacon signals based on its angle $\theta_i = \frac{2\pi i}{8}$ and relative bearing:
$$\text{Loudness}_i = \sum_{b \in \text{Beacons}} \frac{P_b \cos^2(\phi_b - \theta_i)}{1 + \frac{D_b}{25}}$$

State vector initialization applies single-qubit $R_y(\alpha)$ rotations where $\alpha = 2\arcsin(\sqrt{p_i})$, followed by ring-whisper entangling gates:
```python
qc = QuantumCircuit(ARMS)
for i, p in enumerate(loudness):
    qc.ry(2 * math.asin(math.sqrt(p)), i)
for i in range(ARMS):
    qc.cry(WHISPER, i, (i + 1) % ARMS) # Entangles arm with neighbour
```

### 2. Flight — Simplex Thrust Kinematics (Rust)
Located in [`flight/src/lib.rs`](flight/src/lib.rs):

Because jet thrust is unidirectional (an arm cannot pull, only push away from its tip with alternating $\pm 0.35\text{ rad}$ sweep), the core solves a constrained convex optimization over effort vector $\mathbf{e} \in [0, 1]^8$:
```rust
let step = 1.0 / (norm + rest);
for _ in 0..400 {
    for r in 0..3 {
        let got: f64 = (0..ARMS).map(|i| cols[i][r] * effort[i]).sum();
        miss[r] = (got - want[r]) * w[r] * w[r];
    }
    for i in 0..ARMS {
        let grad: f64 = (0..3).map(|r| cols[i][r] * miss[r]).sum::<f64>() + rest * effort[i];
        effort[i] = (effort[i] - step * grad).clamp(0.0, 1.0);
    }
}
```

### 3. Charter — 8-Berth On-Chain Registry (Solidity)
Located in [`charter/src/CrewCharter.sol`](charter/src/CrewCharter.sol):

```solidity
function logVoyage(bytes32 seal, uint32 metres) external returns (uint256 number) {
    if (msg.sender != captain) revert NotCaptain();
    if (seal == bytes32(0)) revert EmptySeal();
    voyages.push(Voyage(seal, metres, uint64(block.timestamp)));
    number = voyages.length;
    emit VoyageLogged(number, seal, metres);
}
```

### 4. Hull — Morphogenetic Biological Skin (KHDL)
Located in [`hull/hull.khdl`](hull/hull.khdl):

```khdl
cell Mantle(arms) {
    when arms > 1 => split Mantle(arms / 2), Mantle(arms / 2) bridge "Ring Nerve"
    when always   => split Arm(4), Arm(4) bridge "Sucker Chain"
}

cell Arm(suckers) {
    when suckers > 1 => split Arm(suckers / 2), Arm(suckers / 2) bridge "Sucker Chain"
    when always      => base "Chromatophore" min_persistence 0.25 strategy robust
}

grow Mantle(8)
expect capacity >= 64
```

### 5. Brain — Formal Muscle Reflexes (Rattle)
Located in [`brain/src/lib.rt`](brain/src/lib.rt):

```rust
#[total]
pub fn limit_effort(want: u8, strength: u8) -> u8
    ensures { result ≡ specs.smaller want strength }
{
    if want < strength { want } else { strength }
}
```

### 6. Mind — Integrated Information (Python + NumPy)
Located in [`navigator/mind.py`](navigator/mind.py). An octopus keeps about two thirds of its neurons in its arms. The flight writes its nervous system to `build/nerves.csv`: the turn the brain asks for and each arm's effort, twenty times a second. `mind.py` cuts the nine channels in two every possible way (255 cuts), lets each part predict its own next step from its own past alone, and scores how much worse that is than the whole ship predicting itself. Φ is the score at the weakest cut. This is integrated information as stochastic interaction (Ay 2015; Barrett and Seth 2011) for Gaussian signals. An arm that rests through a window tells the others nothing, and Φ there falls to zero. Φ measures how integrated these signals are; it does not measure, and is no evidence of, consciousness.

---

## 🌐 Interactive Web Showcase

This repository includes a standalone React + Vite + Tailwind web application that simulates the vessel's multi-lingual cybernetics directly inside your browser:
- **Rust Kinematic Jet Simulation**: Interactive canvas with real-time vector forces, trajectory trails, and manual autopilot overrides.
- **Quantum Council Visualizer**: Live polar radar showing Qiskit $R_y$ angles and $CRY$ entangling probability bars.
- **KHDL Living Skin Explorer**: Interactive tree division view switching between 8-arm and 16-arm hyper-mantle morphologies.
- **Crew Terminal**: Claim empty arm berths with custom call signs and verify SHA-256 voyage logs against smart contract records.
- **Ship's Mind**: Φ over a real voyage, measured by `navigator/mind.py`, with the weakest cut of the brain and arms for every moment (`src/data/mind.json` is that voyage's `build/mind.json`).

To run the web preview locally:
```bash
npm install
npm run dev
```

---

## 📜 License & Citation

Licensed under the [Space Child License](https://legal.spacechild.love/license), Version 1.0: free for peaceful use, accountable for harm. See [LICENSE](LICENSE) and [NOTICE](NOTICE). Built from [the Eightfold](https://github.com/kannaka-labs/eightfold) starter, made with SpaceChildDev.

```bibtex
@software{eightfold2026,
  author = {The Eightfold crew},
  title = {The Eightfold: An Autonomous Deep-Space Cephalopod Vessel},
  year = {2026},
  url = {https://eightfold.spacechild.love}
}
```