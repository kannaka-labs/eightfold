"""The arm council: the Eightfold's eight arms choose a course together.

An octopus keeps about two thirds of its neurons in its arms, and its arms
make many of their own decisions. The Eightfold works the same way. Each arm
listens for the beacons ahead and how strongly it hears them becomes one
qubit, turned towards 1 the louder the signal on that arm's side. Then every
arm whispers to the arms beside it (a small entangling turn around the ring),
the council is measured, and the course is where the arms that said "this
way" point, on average.

It runs on Qiskit's statevector simulator, which needs no network. The same
circuit can be sent to a real quantum computer; see README.md.
"""
import math

from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector

ARMS = 8
WHISPER = 0.25  # how strongly neighbouring arms sway each other, radians


def arm_angles():
    return [i * 2 * math.pi / ARMS for i in range(ARMS)]


def hearing(beacons, ship=(0.0, 0.0)):
    """How loudly each arm hears the beacons: 0 (silence) to 1."""
    loud = [0.0] * ARMS
    for bx, by, power in beacons:
        dx, dy = bx - ship[0], by - ship[1]
        dist = math.hypot(dx, dy) or 1.0
        bearing = math.atan2(dy, dx)
        for i, a in enumerate(arm_angles()):
            facing = math.cos(bearing - a)
            if facing > 0:
                loud[i] += power * facing ** 2 / (1 + dist / 25)
    top = max(loud) or 1.0
    return [v / top * 0.92 + 0.04 for v in loud]  # never certain either way


def circuit(loudness):
    qc = QuantumCircuit(ARMS)
    for i, p in enumerate(loudness):
        qc.ry(2 * math.asin(math.sqrt(p)), i)
    for i in range(ARMS):  # each arm whispers to its neighbour, around the ring
        qc.cry(WHISPER, i, (i + 1) % ARMS)
    return qc


def convene(beacons, shots=4096, seed=8):
    """Returns (course in radians, each arm's vote, the circuit)."""
    qc = circuit(hearing(beacons))
    state = Statevector(qc)
    state.seed(seed)
    counts = state.sample_counts(shots)
    votes = [0.0] * ARMS
    for bits, n in counts.items():
        for i in range(ARMS):
            if bits[ARMS - 1 - i] == "1":  # qiskit writes qubit 0 last
                votes[i] += n
    votes = [v / shots for v in votes]
    x = sum(v * math.cos(a) for v, a in zip(votes, arm_angles()))
    y = sum(v * math.sin(a) for v, a in zip(votes, arm_angles()))
    return math.atan2(y, x), votes, qc
