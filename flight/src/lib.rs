//! The Eightfold's flight core.
//!
//! The ship is a mantle with eight arms spaced evenly around it. Every arm
//! is a jet: it pushes the mantle away from the arm's tip, a little to one
//! side, so arms that sweep one way turn the ship left and the others turn
//! it right. No arm can pull, and none can push harder than its muscle
//! allows. The flight core's job is to share what the autopilot asks for
//! (a push and a turn) between the eight arms, then move the ship.

use std::f64::consts::PI;

pub const ARMS: usize = 8;
/// How far each arm's jet is swept off the arm's own line, in radians.
pub const SWEEP: f64 = 0.35;

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Vec2 {
    pub x: f64,
    pub y: f64,
}

impl Vec2 {
    pub const ZERO: Vec2 = Vec2 { x: 0.0, y: 0.0 };
    pub fn new(x: f64, y: f64) -> Self {
        Vec2 { x, y }
    }
    pub fn add(self, o: Vec2) -> Vec2 {
        Vec2::new(self.x + o.x, self.y + o.y)
    }
    pub fn sub(self, o: Vec2) -> Vec2 {
        Vec2::new(self.x - o.x, self.y - o.y)
    }
    pub fn scale(self, k: f64) -> Vec2 {
        Vec2::new(self.x * k, self.y * k)
    }
    pub fn len(self) -> f64 {
        self.x.hypot(self.y)
    }
    pub fn rotate(self, a: f64) -> Vec2 {
        let (s, c) = a.sin_cos();
        Vec2::new(c * self.x - s * self.y, s * self.x + c * self.y)
    }
    pub fn clamp_len(self, max: f64) -> Vec2 {
        let l = self.len();
        if l > max && l > 0.0 {
            self.scale(max / l)
        } else {
            self
        }
    }
}

/// Where an arm sits and which way its jet pushes, in the ship's own frame.
#[derive(Clone, Copy, Debug)]
pub struct Arm {
    pub angle: f64,
    pub sweep: f64,
}

impl Arm {
    /// The push one unit of this arm's effort gives the mantle (ship frame).
    pub fn push(&self) -> Vec2 {
        Vec2::new(-(self.angle + self.sweep).cos(), -(self.angle + self.sweep).sin())
    }
    /// The turn one unit of effort gives, per metre of arm reach.
    pub fn turn(&self) -> f64 {
        -self.sweep.sin()
    }
}

/// The eight arms: evenly spaced, sweeps alternating so turns can cancel.
pub fn arms() -> [Arm; ARMS] {
    let mut a = [Arm { angle: 0.0, sweep: 0.0 }; ARMS];
    for (i, arm) in a.iter_mut().enumerate() {
        arm.angle = i as f64 * 2.0 * PI / ARMS as f64;
        arm.sweep = if i % 2 == 0 { SWEEP } else { -SWEEP };
    }
    a
}

#[derive(Clone, Copy, Debug)]
pub struct Body {
    pub mass: f64,
    pub inertia: f64,
    pub reach: f64,
    /// The most one arm can push, in newtons.
    pub max_thrust: f64,
}

pub const EIGHTFOLD: Body = Body { mass: 120.0, inertia: 60.0, reach: 1.5, max_thrust: 60.0 };

/// Shares a wanted push (ship frame, newtons) and turn (newton-metres)
/// between the arms. Each arm's share is an effort from 0 (resting) to 1
/// (full strength). When the wish is more than the arms can give, the
/// result is the closest they can come.
pub fn share(body: &Body, want_push: Vec2, want_turn: f64) -> [f64; ARMS] {
    let arms = arms();
    // columns: what one unit of each arm's effort does, scaled to newtons
    let cols: Vec<[f64; 3]> = arms
        .iter()
        .map(|a| {
            let p = a.push().scale(body.max_thrust);
            [p.x, p.y, a.turn() * body.reach * body.max_thrust]
        })
        .collect();
    let want = [want_push.x, want_push.y, want_turn];
    // The turn row is weighted so a newton-metre counts like a newton.
    let w = [1.0, 1.0, 1.0 / body.reach];
    let rest = 1e-3; // a little preference for resting arms
    // step size from a bound on the largest eigenvalue of the normal matrix
    let mut norm = 0.0;
    for c in &cols {
        for r in 0..3 {
            norm += (c[r] * w[r]).powi(2);
        }
    }
    let step = 1.0 / (norm + rest);
    let mut effort = [0.0f64; ARMS];
    for _ in 0..400 {
        let mut miss = [0.0; 3];
        for r in 0..3 {
            let got: f64 = (0..ARMS).map(|i| cols[i][r] * effort[i]).sum();
            miss[r] = (got - want[r]) * w[r] * w[r];
        }
        for i in 0..ARMS {
            let grad: f64 = (0..3).map(|r| cols[i][r] * miss[r]).sum::<f64>() + rest * effort[i];
            effort[i] = (effort[i] - step * grad).clamp(0.0, 1.0);
        }
    }
    effort
}

/// What the arms' efforts actually do: the push (ship frame) and the turn.
pub fn result_of(body: &Body, effort: &[f64; ARMS]) -> (Vec2, f64) {
    let mut push = Vec2::ZERO;
    let mut turn = 0.0;
    for (a, e) in arms().iter().zip(effort) {
        push = push.add(a.push().scale(e * body.max_thrust));
        turn += a.turn() * body.reach * e * body.max_thrust;
    }
    (push, turn)
}

#[derive(Clone, Copy, Debug)]
pub struct Ship {
    pub pos: Vec2,
    pub vel: Vec2,
    pub heading: f64,
    pub spin: f64,
    /// Ink spent so far: the jets run on it.
    pub ink: f64,
}

impl Ship {
    pub fn at_rest(pos: Vec2) -> Self {
        Ship { pos, vel: Vec2::ZERO, heading: 0.0, spin: 0.0, ink: 0.0 }
    }

    /// Moves the ship one step with the arms at the given efforts.
    pub fn step(&mut self, body: &Body, effort: &[f64; ARMS], dt: f64) {
        let (push, turn) = result_of(body, effort);
        let world_push = push.rotate(self.heading);
        self.vel = self.vel.add(world_push.scale(dt / body.mass));
        self.pos = self.pos.add(self.vel.scale(dt));
        self.spin += turn / body.inertia * dt;
        self.heading = wrap(self.heading + self.spin * dt);
        self.ink += effort.iter().sum::<f64>() * dt;
    }
}

/// An angle brought back into -pi..pi.
pub fn wrap(a: f64) -> f64 {
    let mut a = (a + PI) % (2.0 * PI);
    if a < 0.0 {
        a += 2.0 * PI;
    }
    a - PI
}

/// The autopilot: what to ask of the arms to reach `target`. The ship
/// swims mantle first, so it turns its tail (arm 0's side) away from where
/// it is going.
pub fn autopilot(body: &Body, ship: &Ship, target: Vec2) -> (Vec2, f64) {
    let to = target.sub(ship.pos);
    let want_accel = to.scale(0.6).sub(ship.vel.scale(1.6)).clamp_len(1.6);
    let want_world = want_accel.scale(body.mass);
    let face = if to.len() > 1.0 { to.y.atan2(to.x) + PI } else { ship.heading };
    let want_turn = -8.0 * wrap(ship.heading - face) - 14.0 * ship.spin;
    (want_world.rotate(-ship.heading), want_turn.clamp(-60.0, 60.0))
}

pub struct Sample {
    pub t: f64,
    pub ship: Ship,
    pub leg: usize,
    pub effort: [f64; ARMS],
}

/// One physics step of the ship's nervous system: what the brain (the
/// autopilot) asked for as a turn, scaled to -1..1, then each arm's effort.
pub type Nerves = [f64; ARMS + 1];

pub struct Voyage {
    pub samples: Vec<Sample>,
    /// Every step's nerves, 20 a second, for navigator/mind.py.
    pub nerves: Vec<Nerves>,
    pub arrived: bool,
    pub time: f64,
    pub ship: Ship,
}

/// Flies through every waypoint in turn. A waypoint counts as reached
/// within `near` metres; the last one only when the ship has also slowed.
pub fn fly(body: &Body, start: Vec2, waypoints: &[Vec2], near: f64, max_time: f64) -> Voyage {
    let dt = 0.05;
    let mut ship = Ship::at_rest(start);
    let mut leg = 0;
    let mut t = 0.0;
    let mut samples = Vec::new();
    let mut nerves = Vec::new();
    let mut n = 0u64;
    while leg < waypoints.len() && t < max_time {
        let last = leg + 1 == waypoints.len();
        let target = waypoints[leg];
        let (push, turn) = autopilot(body, &ship, target);
        let effort = share(body, push, turn);
        let mut step = [0.0; ARMS + 1];
        step[0] = turn / 60.0;
        step[1..].copy_from_slice(&effort);
        nerves.push(step);
        if n % 10 == 0 {
            samples.push(Sample { t, ship, leg, effort });
        }
        ship.step(body, &effort, dt);
        t += dt;
        n += 1;
        let d = ship.pos.sub(target).len();
        if d < near && (!last || ship.vel.len() < 0.4) {
            leg += 1;
        }
    }
    samples.push(Sample { t, ship, leg, effort: [0.0; ARMS] });
    Voyage { samples, nerves, arrived: leg == waypoints.len(), time: t, ship }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn efforts_stay_between_rest_and_full_strength() {
        for (fx, fy, tq) in [(500.0, 0.0, 0.0), (-9000.0, 9000.0, 500.0), (0.0, 0.0, -80.0), (30.0, -10.0, 4.0)] {
            for e in share(&EIGHTFOLD, Vec2::new(fx, fy), tq) {
                assert!((0.0..=1.0).contains(&e), "effort {e}");
            }
        }
    }

    #[test]
    fn a_reachable_wish_is_met() {
        let want = Vec2::new(40.0, -25.0);
        let e = share(&EIGHTFOLD, want, 6.0);
        let (push, turn) = result_of(&EIGHTFOLD, &e);
        assert!(push.sub(want).len() < 1.0, "push {push:?}");
        assert!((turn - 6.0).abs() < 1.0, "turn {turn}");
    }

    #[test]
    fn a_pure_turn_barely_moves_the_ship() {
        let e = share(&EIGHTFOLD, Vec2::ZERO, 20.0);
        let (push, turn) = result_of(&EIGHTFOLD, &e);
        assert!(push.len() < 1.0, "push {push:?}");
        assert!(turn > 15.0, "turn {turn}");
    }

    #[test]
    fn arms_cannot_pull() {
        // every arm resting: nothing happens
        let (push, turn) = result_of(&EIGHTFOLD, &[0.0; ARMS]);
        assert_eq!(push, Vec2::ZERO);
        assert_eq!(turn, 0.0);
    }

    #[test]
    fn the_ship_reaches_its_waypoints_and_stops() {
        let route = [Vec2::new(20.0, 0.0), Vec2::new(20.0, 15.0), Vec2::new(0.0, 15.0)];
        let v = fly(&EIGHTFOLD, Vec2::ZERO, &route, 0.8, 300.0);
        assert!(v.arrived, "stopped at {:?} after {}s", v.ship.pos, v.time);
        assert!(v.ship.vel.len() < 0.4);
    }

    #[test]
    fn wrap_keeps_angles_in_range() {
        for a in [-10.0, -PI, 0.0, PI, 7.0, 100.0] {
            let w = wrap(a);
            assert!((-PI..=PI).contains(&w));
            assert!(((w - a) / (2.0 * PI)).fract().abs() < 1e-9 || (((w - a) / (2.0 * PI)).fract().abs() - 1.0).abs() < 1e-9);
        }
    }
}
