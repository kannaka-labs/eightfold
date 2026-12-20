//! Flies the Eightfold through a list of waypoints and writes its log.
//!
//!   eightfold-flight <waypoints.txt> <flightlog.csv> [nerves.csv]
//!
//! waypoints.txt has one "x y" pair per line (metres); lines starting with
//! # are notes. The log has one row every half second of flight. nerves.csv,
//! if asked for, has every physics step: the brain's turn and each arm's
//! effort (navigator/mind.py reads it).

use eightfold_flight::{fly, Vec2, ARMS, EIGHTFOLD};
use std::fmt::Write as _;
use std::{env, fs, process};

fn main() {
    let args: Vec<String> = env::args().collect();
    if args.len() != 3 && args.len() != 4 {
        eprintln!("usage: eightfold-flight <waypoints.txt> <flightlog.csv> [nerves.csv]");
        process::exit(2);
    }
    let text = fs::read_to_string(&args[1]).unwrap_or_else(|e| {
        eprintln!("cannot read {}: {e}", args[1]);
        process::exit(2);
    });
    let mut route = Vec::new();
    for (n, line) in text.lines().enumerate() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let nums: Vec<f64> = line.split_whitespace().filter_map(|w| w.parse().ok()).collect();
        if nums.len() != 2 {
            eprintln!("{}:{}: expected \"x y\"", args[1], n + 1);
            process::exit(2);
        }
        route.push(Vec2::new(nums[0], nums[1]));
    }
    if route.is_empty() {
        eprintln!("no waypoints in {}", args[1]);
        process::exit(2);
    }

    let voyage = fly(&EIGHTFOLD, Vec2::ZERO, &route, 1.0, 900.0);

    let mut csv = String::from("t,x,y,vx,vy,heading,ink,leg");
    for i in 0..ARMS {
        write!(csv, ",arm{i}").unwrap();
    }
    csv.push('\n');
    for s in &voyage.samples {
        let p = &s.ship;
        write!(csv, "{:.2},{:.3},{:.3},{:.3},{:.3},{:.4},{:.3},{}", s.t, p.pos.x, p.pos.y, p.vel.x, p.vel.y, p.heading, p.ink, s.leg).unwrap();
        for e in s.effort {
            write!(csv, ",{e:.3}").unwrap();
        }
        csv.push('\n');
    }
    fs::write(&args[2], csv).unwrap_or_else(|e| {
        eprintln!("cannot write {}: {e}", args[2]);
        process::exit(2);
    });

    if let Some(path) = args.get(3) {
        let mut out = String::from("brain");
        for i in 0..ARMS {
            write!(out, ",arm{i}").unwrap();
        }
        out.push('\n');
        for step in &voyage.nerves {
            let row: Vec<String> = step.iter().map(|v| format!("{v:.5}")).collect();
            out.push_str(&row.join(","));
            out.push('\n');
        }
        fs::write(path, out).unwrap_or_else(|e| {
            eprintln!("cannot write {path}: {e}");
            process::exit(2);
        });
    }

    let end = voyage.ship;
    println!(
        "flight: {} waypoints, {} after {:.1} s at ({:.1}, {:.1}), {:.1} units of ink",
        route.len(),
        if voyage.arrived { "arrived" } else { "DID NOT ARRIVE" },
        voyage.time,
        end.pos.x,
        end.pos.y,
        end.ink
    );
    if !voyage.arrived {
        process::exit(1);
    }
}
