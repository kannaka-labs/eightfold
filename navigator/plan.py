"""Mission control: the arm council picks a beacon, then a route is found
through the asteroid field and written as waypoints for the flight core.

  python plan.py --out build/waypoints.txt [--seed 8]
"""
import argparse
import heapq
import json
import math
import os
import random

from council import convene

# Three faint signals ahead. Only one is the Space Child beacon; the arms
# decide which one sounds most like home.
BEACONS = [(70.0, 42.0, 1.0), (55.0, -38.0, 0.45), (-30.0, 60.0, 0.3)]
FIELD = 100  # the chart is 100 x 100 metres, the ship starts in the middle
CELL = 2.0


def rendezvous(beacon):
    """Where the ship meets a beacon's signal: on its line, inside the chart."""
    return (beacon[0] * 0.6, beacon[1] * 0.6)


def asteroids(seed):
    """The field: rocks everywhere except close to the start and the meeting points."""
    rng = random.Random(seed)
    keep_clear = [(0.0, 0.0)] + [rendezvous(b) for b in BEACONS]
    rocks = []
    while len(rocks) < 46:
        x, y, r = rng.uniform(-45, 45), rng.uniform(-45, 45), rng.uniform(1.5, 4.5)
        if all(math.hypot(x - cx, y - cy) > r + 6 for cx, cy in keep_clear):
            rocks.append((round(x, 2), round(y, 2), round(r, 2)))
    return rocks


def blocked(x, y, rocks, margin=2.5):
    return any(math.hypot(x - rx, y - ry) < rr + margin for rx, ry, rr in rocks)


def clear_line(a, b, rocks):
    steps = max(1, int(math.dist(a, b) / 0.5))
    return all(not blocked(a[0] + (b[0] - a[0]) * k / steps, a[1] + (b[1] - a[1]) * k / steps, rocks) for k in range(steps + 1))


def route(start, goal, rocks):
    """A* over a grid of cells, then shortened wherever the line is clear."""
    def cell(p):
        return (round(p[0] / CELL), round(p[1] / CELL))

    def point(c):
        return (c[0] * CELL, c[1] * CELL)

    s, g = cell(start), cell(goal)
    lim = int(FIELD / CELL)
    frontier = [(0.0, s)]
    came = {s: None}
    cost = {s: 0.0}
    moves = [(dx, dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
    while frontier:
        _, c = heapq.heappop(frontier)
        if c == g:
            break
        for dx, dy in moves:
            n = (c[0] + dx, c[1] + dy)
            if abs(n[0]) > lim or abs(n[1]) > lim or blocked(*point(n), rocks):
                continue
            new = cost[c] + math.hypot(dx, dy)
            if new < cost.get(n, math.inf):
                cost[n] = new
                came[n] = c
                heapq.heappush(frontier, (new + math.dist(n, g), n))
    if g not in came:
        raise SystemExit("no way through the field")
    path = []
    c = g
    while c is not None:
        path.append(point(c))
        c = came[c]
    path.reverse()
    path[-1] = goal
    short = [path[0]]
    i = 0
    while i < len(path) - 1:
        j = len(path) - 1
        while j > i + 1 and not clear_line(path[i], path[j], rocks):
            j -= 1
        short.append(path[j])
        i = j
    return short[1:]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="build/waypoints.txt")
    ap.add_argument("--seed", type=int, default=8)
    a = ap.parse_args()

    course, votes, _ = convene(BEACONS, seed=a.seed)
    chosen = min(BEACONS, key=lambda b: abs(math.remainder(math.atan2(b[1], b[0]) - course, 2 * math.pi)))
    rocks = asteroids(a.seed)
    goal = rendezvous(chosen)
    waypoints = route((0.0, 0.0), goal, rocks)

    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    with open(a.out, "w") as f:
        f.write(f"# the arm council chose the beacon at {chosen[0]:.0f},{chosen[1]:.0f}\n")
        for x, y in waypoints:
            f.write(f"{x:.2f} {y:.2f}\n")
    with open(os.path.join(os.path.dirname(a.out) or ".", "chart.json"), "w") as f:
        json.dump({"beacons": BEACONS, "chosen": chosen, "rocks": rocks, "course_deg": math.degrees(course), "votes": votes, "waypoints": waypoints}, f)

    print("council: arm votes " + " ".join(f"{v:.2f}" for v in votes))
    print(f"council: course {math.degrees(course):.1f} degrees, beacon at ({chosen[0]:.0f}, {chosen[1]:.0f})")
    print(f"plan: {len(waypoints)} waypoints around {len(rocks)} asteroids to ({goal[0]:.1f}, {goal[1]:.1f})")


if __name__ == "__main__":
    main()
