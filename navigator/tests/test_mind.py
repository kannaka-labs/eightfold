import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from mind import phi, splits  # noqa: E402


def steps(n=600, seed=8):
    return np.random.default_rng(seed), n


def test_nine_channels_can_be_cut_255_ways():
    cuts = list(splits(9))
    assert len(cuts) == 255
    assert len({tuple(a) for a, _ in cuts}) == 255


def test_channels_that_run_on_their_own_are_not_integrated():
    rng, n = steps()
    x = np.zeros((n, 9))
    for t in range(1, n):
        x[t] = 0.9 * x[t - 1] + rng.normal(size=9)
    assert phi(x)["phi"] < 0.05


def ship_like(rng, n, cut=None):
    """A brain that wanders, and eight arms that follow it a step later."""
    x = np.zeros((n, 9))
    for t in range(1, n):
        x[t, 0] = 0.95 * x[t - 1, 0] + rng.normal()
        for arm in range(8):
            x[t, 1 + arm] = (1 + 0.5 * np.cos(arm * np.pi / 4)) * x[t - 1, 0] + 0.3 * rng.normal()
    if cut is not None:
        x[:, 1 + cut] = 0.0
    return x


def test_arms_that_follow_the_brain_are_integrated():
    rng, n = steps()
    assert phi(ship_like(rng, n))["phi"] > 0.5


def test_a_cut_arm_is_the_weakest_split_and_phi_falls_to_nothing():
    rng, n = steps()
    m = phi(ship_like(rng, n, cut=3))
    assert m["phi"] < 0.01
    assert [4] in m["split"]  # channel 4 is arm3
