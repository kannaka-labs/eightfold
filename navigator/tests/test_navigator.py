import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from council import ARMS, arm_angles, circuit, convene, hearing  # noqa: E402
from plan import BEACONS, asteroids, blocked, clear_line, route  # noqa: E402


def test_the_arm_facing_the_beacon_hears_it_loudest():
    loud = hearing([(50.0, 0.0, 1.0)])
    assert max(range(ARMS), key=lambda i: loud[i]) == 0
    assert all(0 < v < 1 for v in loud)


def test_the_council_is_eight_qubits_and_whispers_round_the_ring():
    qc = circuit(hearing(BEACONS))
    assert qc.num_qubits == 8
    assert qc.count_ops()["cry"] == 8


def test_the_council_points_at_a_lone_beacon():
    for bearing in (0, 1.2, 2.7, -2.0):
        course, _, _ = convene([(40 * math.cos(bearing), 40 * math.sin(bearing), 1.0)])
        assert abs(math.remainder(course - bearing, 2 * math.pi)) < 0.3


def test_the_same_seed_gives_the_same_decision():
    assert convene(BEACONS, seed=3)[0] == convene(BEACONS, seed=3)[0]


def test_the_route_never_passes_through_rock():
    rocks = asteroids(8)
    pts = [(0.0, 0.0)] + route((0.0, 0.0), (40.0, 25.0), rocks)
    assert all(clear_line(a, b, rocks) for a, b in zip(pts, pts[1:]))
    assert not blocked(*pts[-1], rocks)


def test_arms_are_evenly_spaced():
    a = arm_angles()
    assert all(math.isclose(a[i + 1] - a[i], math.pi / 4) for i in range(ARMS - 1))
