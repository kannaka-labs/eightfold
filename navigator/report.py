"""The voyage report: reads the flight log, checks the ship arrived without
touching an asteroid, and seals the log with its SHA-256. The seal is what
the captain anchors in the crew charter.

  python report.py build/flightlog.csv
"""
import csv
import hashlib
import json
import math
import os
import sys

from plan import blocked


def main(path):
    with open(path, newline="") as f:
        rows = list(csv.DictReader(f))
    chart_path = os.path.join(os.path.dirname(path), "chart.json")
    with open(chart_path) as f:
        chart = json.load(f)
    rocks = [tuple(r) for r in chart["rocks"]]
    goal = chart["waypoints"][-1]

    pts = [(float(r["x"]), float(r["y"])) for r in rows]
    travelled = sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))
    end = pts[-1]
    miss = math.dist(end, goal)
    scrapes = sum(1 for p in pts if blocked(p[0], p[1], rocks, margin=0.8))
    ink = float(rows[-1]["ink"])
    seconds = float(rows[-1]["t"])
    with open(path, "rb") as f:
        seal = hashlib.sha256(f.read()).hexdigest()
    with open(os.path.join(os.path.dirname(path), "voyage.hash"), "w") as f:
        f.write("0x" + seal)

    print(f"report: {travelled:.1f} m in {seconds:.1f} s, {ink:.1f} units of ink, ended {miss:.2f} m from the rendezvous")
    print(f"report: {'no asteroid touched' if scrapes == 0 else f'{scrapes} log points inside an asteroid'}")
    print(f"report: log sealed 0x{seal}")
    if miss > 1.5 or scrapes:
        sys.exit(1)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "build/flightlog.csv")
