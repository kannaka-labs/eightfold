"""The ship's mind: how much the brain and the eight arms act as one.

An octopus keeps about two thirds of its neurons in its arms. So does the
Eightfold, in its way: the brain (the autopilot) asks for a turn and a push,
and the eight arms share the work. This measures how much those nine
channels behave as one system rather than as separate parts.

The measure is integrated information as stochastic interaction (Ay,
"Information geometry on complexity and stochastic interaction", Entropy 17
(2015) 2432; in the form of Barrett and Seth, PLoS Computational Biology 7
(2011) e1001052), for signals treated as Gaussian. Cut the nine channels into
two parts and let each part predict its own next step from its own past
only. Phi for that cut is how much less certain those predictions are than
the whole system's prediction of itself:

  phi(A|B) = H(A now | A before) + H(B now | B before) - H(all now | all before)

It is never below zero, and it is zero exactly when the two parts run on
their own. Phi is phi at the weakest cut, the one that loses least; each
cut's phi is divided by the size of its smaller part, so cutting off one
channel does not win just for being small.

Every reading is treated as carrying a little noise (NOISE below). Without
it, a machine whose past fixes its present exactly would score infinity on
any measure of information, and the number would only reflect rounding.

Phi measures integration in these signals. It does not measure, and is no
evidence of, consciousness.

  python mind.py build/nerves.csv      writes build/mind.json and prints it
"""
import csv
import hashlib
import itertools
import json
import os
import sys

import numpy as np

NOISE = 1e-3  # variance added to every standardised channel
LAG = 1  # steps between "past" and "present" (one step is 1/20 s)
WINDOW = 80  # steps per window for the Phi-over-time series (4 s)
STRIDE = 20  # steps between windows (1 s)
NAMES = ["brain"] + [f"arm{i}" for i in range(8)]


def standardise(x):
    """Centre each channel and scale it to unit spread; a channel that never
    changes becomes all zeros (it carries no information)."""
    x = np.asarray(x, dtype=float)
    x = x - x.mean(axis=0)
    sd = x.std(axis=0)
    out = np.zeros_like(x)
    live = sd > 1e-9
    out[:, live] = x[:, live] / sd[live]
    return out


def _logdet(m):
    sign, value = np.linalg.slogdet(m)
    if sign <= 0:
        raise ValueError("covariance is not positive definite")
    return value


def surprise(z, parts):
    """2 x H(S now | S before), less constants, for channels `parts` of
    standardised data z (steps x channels): the log det of what is left
    uncertain about their present once their own past is known."""
    now = z[LAG:, parts]
    past = z[:-LAG, parts]
    k = len(parts)
    joint = np.cov(np.hstack([now, past]), rowvar=False).reshape(2 * k, 2 * k)
    joint += NOISE * np.eye(2 * k)
    c_now, c_cross, c_past = joint[:k, :k], joint[:k, k:], joint[k:, k:]
    given = c_now - c_cross @ np.linalg.solve(c_past, c_cross.T)
    return _logdet(given)


def splits(n):
    """Every way to cut n channels into two non-empty parts, each once."""
    rest = list(range(1, n))
    for size in range(0, n - 1):
        for picked in itertools.combinations(rest, size):
            a = [0, *picked]
            b = [i for i in range(n) if i not in a]
            yield a, b


def phi(x):
    """Phi and the weakest split for raw readings x (steps x channels)."""
    z = standardise(x)
    n = z.shape[1]
    whole = surprise(z, list(range(n)))
    best = None
    for a, b in splits(n):
        phi = 0.5 * (surprise(z, a) + surprise(z, b) - whole)
        score = phi / min(len(a), len(b))
        if best is None or score < best[0]:
            best = (score, phi, a, b)
    _, value, a, b = best
    return {"phi": max(value, 0.0), "split": [a, b]}


def read(path):
    with open(path, newline="") as f:
        rows = list(csv.reader(f))
    if rows[0] != NAMES:
        raise ValueError(f"{path}: expected columns {','.join(NAMES)}")
    return np.array([[float(v) for v in r] for r in rows[1:]])


def named(split):
    return [[NAMES[i] for i in part] for part in split]


def measure(path):
    x = read(path)
    overall = phi(x)
    series = []
    for start in range(0, len(x) - WINDOW + 1, STRIDE):
        w = phi(x[start:start + WINDOW])
        series.append({
            "t": round((start + WINDOW / 2) / 20, 2),
            "phi": round(w["phi"], 4),
            "split": named(w["split"]),
        })
    with open(path, "rb") as f:
        seal = hashlib.sha256(f.read()).hexdigest()
    return {
        "measure": "integrated information as stochastic interaction, Gaussian, lag 1 step, noise 1e-3",
        "nerves": "0x" + seal,
        "steps": len(x),
        "phi": round(overall["phi"], 4),
        "split": named(overall["split"]),
        "series": series,
    }


def main(path):
    mind = measure(path)
    out = os.path.join(os.path.dirname(path), "mind.json")
    with open(out, "w") as f:
        json.dump(mind, f, indent=1)
    a, b = mind["split"]
    print(f"mind: Phi {mind['phi']:.3f} over {mind['steps']} steps; weakest split {'+'.join(a)} | {'+'.join(b)}")
    low = min(mind["series"], key=lambda s: s["phi"]) if mind["series"] else None
    if low:
        print(f"mind: least integrated at t={low['t']} s (Phi {low['phi']:.3f}); nerves sealed {mind['nerves']}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "build/nerves.csv")
