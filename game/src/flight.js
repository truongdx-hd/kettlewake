// How a kettle flies: steam thrust, drift without friction, and the pull of every world nearby.
import { SUNS, WORLDS } from './worlds.js';
import { thrustPower } from './voyage.js';

export const LANDING_SPEED = 135;
const THIRST = 4.6;
const TOP_SPEED = 430;
const BODIES = [...SUNS, ...WORLDS];

export const ringOf = (body) => body.r * 2.05;

/** Gravity is felt out to a few radii, strong enough to bend a course and weak enough to escape. */
export function pullAt(x, y) {
  let ax = 0, ay = 0;
  for (const b of BODIES) {
    const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy), reach = b.r * 4.6;
    if (d > reach || d < 1) continue;
    const g = 64 * (b.r / 120) * ((b.r * 1.6) / Math.max(d, b.r)) ** 2 * (1 - d / reach);
    ax += (dx / d) * g; ay += (dy / d) * g;
  }
  return [ax, ay];
}

export function steerToward(ship, angle, seconds) {
  const turn = Math.atan2(Math.sin(angle - ship.heading), Math.cos(angle - ship.heading));
  ship.heading += Math.sign(turn) * Math.min(Math.abs(turn), 4.4 * seconds);
}

/** One step of flight. helm: {turn:-1..1, thrust, brake, aim}. Answers what happened. */
export function fly(v, helm, seconds) {
  const s = v.ship;
  if (helm.aim != null) steerToward(s, helm.aim, seconds);
  s.heading += helm.turn * 3.2 * seconds;
  const steaming = v.water > 0 && (helm.thrust || helm.brake);
  if (steaming) {
    const power = thrustPower(v);
    if (helm.thrust) { s.vx += Math.cos(s.heading) * power * seconds; s.vy += Math.sin(s.heading) * power * seconds; }
    else slow(s, power * 1.15 * seconds);
    v.water = Math.max(0, v.water - THIRST * seconds);
  }
  const [ax, ay] = pullAt(s.x, s.y);
  s.vx += ax * seconds; s.vy += ay * seconds;
  const speed = Math.hypot(s.vx, s.vy);
  if (speed > TOP_SPEED) { s.vx *= TOP_SPEED / speed; s.vy *= TOP_SPEED / speed; }
  s.x += s.vx * seconds; s.y += s.vy * seconds;
  return { steaming, bump: bounceOff(v) };
}

function slow(ship, amount) {
  const speed = Math.hypot(ship.vx, ship.vy);
  const k = Math.max(0, speed - amount) / (speed || 1);
  ship.vx *= k; ship.vy *= k;
}

function bounceOff(v) {
  const s = v.ship;
  for (const b of BODIES) {
    const dx = s.x - b.x, dy = s.y - b.y, d = Math.hypot(dx, dy), edge = b.r + 42;
    if (d >= edge) continue;
    const nx = dx / d, ny = dy / d, into = -(s.vx * nx + s.vy * ny);
    s.x = b.x + nx * edge; s.y = b.y + ny * edge;
    if (into > 0) { s.vx += nx * into * 1.5; s.vy += ny * into * 1.5; }
    const spilt = into > 70 ? Math.min(v.water, 8) : 0;
    v.water -= spilt;
    return { body: b, spilt };
  }
  return null;
}

/** The dotted course ahead if nobody touches the valve. */
export function courseAhead(ship, seconds = 7, step = 0.1) {
  const p = { ...ship }, dots = [];
  for (let t = 0; t < seconds; t += step) {
    const [ax, ay] = pullAt(p.x, p.y);
    p.vx += ax * step; p.vy += ay * step; p.x += p.vx * step; p.y += p.vy * step;
    const hit = BODIES.find((b) => Math.hypot(b.x - p.x, b.y - p.y) < b.r + 42);
    dots.push({ x: p.x, y: p.y, hit });
    if (hit) break;
  }
  return dots;
}

export function berthInReach(v) {
  const s = v.ship, bodies = v.pilot.seen ? [...WORLDS, v.pilot] : WORLDS;
  return bodies.find((b) => Math.hypot(b.x - s.x, b.y - s.y) < ringOf(b)) ?? null;
}

export const speedOf = (ship) => Math.hypot(ship.vx, ship.vy);
