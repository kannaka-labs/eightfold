# The Eightfold

An eight-armed ship, built like an octopus: each arm is both a jet and a
sense organ. One voyage takes five languages, each doing the part it is
good at.

| Part | Language | What it does |
| --- | --- | --- |
| `navigator/` | Python + Qiskit | The arm council: 8 qubits, one per arm, vote on which beacon to fly to. Then mission control finds a route through 46 asteroids and writes it as waypoints. |
| `flight/` | Rust | The flight core: shares thrust between the eight arms and flies the waypoints, writing a flight log. |
| `navigator/report.py` | Python | Checks the ship arrived and touched no rock, and seals the log (its SHA-256). |
| `navigator/mind.py` | Python + NumPy | Measures how much the brain and the eight arms act as one mind during the voyage (integrated information, Φ). |
| `charter/` | Solidity | The crew charter: eight berths, a captain, and the voyage log's seal recorded on chain. Tested with Foundry. |
| `hull/` | KHDL | Grows the hull: a mantle, a ring nerve, and 64 colour-cell suckers. |
| `brain/` | Rattle | The reflexes, with proved limits on arm thrust. |

## Run it

Press **Run** in the builder: it runs `make` on a Space Child build machine,
which flies the whole voyage. Type other commands in the terminal:

```
make          # the voyage: plan, fly, report, anchor the seal, grow the hull, prove the brain
make test     # every part's own tests (Rust, Python, Solidity, KHDL, Rattle)
make plan     # only the course
```

On your own computer you need Rust, Python 3 with `qiskit` and `pytest`,
Foundry (`forge`) and `kannaka-hdl`.

## The mind

An octopus keeps about two thirds of its neurons in its arms. The Eightfold's
flight writes its nervous system to `build/nerves.csv`, twenty steps a second:
the turn the brain (the autopilot) asks for, and each arm's effort. Then
`navigator/mind.py` measures integrated information, Φ: how much the nine
channels act as one system rather than as separate parts.

It tries all 255 ways to cut the nine channels in two. For each cut, each
part predicts its own next step from its own past alone; Φ for the cut is how
much less certain those predictions are than the whole ship's prediction of
itself. Φ is the score at the weakest cut, so it also names where the ship is
least joined up. This is integrated information as *stochastic interaction*
(Ay 2015; Barrett and Seth 2011) for Gaussian signals, with a small noise
floor so a perfectly predictable machine does not score infinity.

`build/mind.json` has Φ for the whole voyage, the weakest cut, Φ for every
four-second window, and the SHA-256 of the nerves log. When an arm rests the
whole window, or pushes flat out, it carries no information and the weakest
cut takes it off on its own: Φ falls to zero there. The tests check that
channels which run on their own score about zero, that arms which follow
the brain score well above it, and that cutting an arm's nerve drops Φ to
nothing and names that arm.

Φ measures integration in these signals. It does not measure, and is no
evidence of, consciousness.

## The Rattle part

`make brain` builds the crate in `brain/`, and the build is the proof: that
`limit_effort` never asks an arm for more than it can give, that the ring
nerve only names one of the eight arms, and that a pair's effort never
overflows. Both `make` and `make test` run it.

`MODULE.bazel` finds Rattle where Space Child's build machines keep it, with
Rattle's libraries already proved, so the brain takes about a minute there.
Keep it at the top of the project: that is where the proved libraries are
found. To build elsewhere, point it at your own Rattle checkout.

## Change it

- Move the beacons or add asteroids in `navigator/plan.py`.
- Make the ship heavier or its arms weaker in `flight/src/lib.rs` (`EIGHTFOLD`).
- Give the charter more berths in `charter/src/CrewCharter.sol`.
- Grow more suckers in `hull/hull.khdl` (`grow Mantle(8)`).
