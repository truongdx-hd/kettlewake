// The rules of one voyage: water, warmth, days, the log and the Waking Tune. No drawing, no input.
import { SUNS, WORLDS, COMETS, PILOT_BERTHS, worldById } from './worlds.js';
import { findById, findsOn } from './finds.js';

export const SECONDS_PER_DAY = 4;
export const NOTES = ['low', 'mid', 'high', 'top'];
const SEARCH_RADIUS = [2300, 1700, 1100, 560, 0];
const DRAWN_IN_BY_GLASS = 0.6;

export function newVoyage(seed = (Math.random() * 1e9) | 0) {
  const roll = seededRandom(seed);
  const [bx, by] = PILOT_BERTHS[(roll() * PILOT_BERTHS.length) | 0];
  const lean = roll() * Math.PI * 2;
  return {
    seed, daysLeft: 60, dayClock: 0, water: 80, basin: 100, warmth: 100,
    ship: { x: -330, y: 60, vx: 0, vy: 0, heading: 2.28 },
    charted: ['nettlewick', 'puddle'], visited: [], found: [], gifts: [], log: [],
    tune: Array.from({ length: 4 }, () => (roll() * 4) | 0), verses: [],
    pilot: { x: bx + (roll() - 0.5) * 300, y: by + (roll() - 0.5) * 300, r: 120, seen: false, lit: false },
    lean: [Math.cos(lean), Math.sin(lean)],
    comets: COMETS.map((c) => ({ ...c, spent: false })),
    over: null,
  };
}

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const has = (v, gift) => v.gifts.includes(gift);
export const dayNumber = (v) => Math.max(1, 61 - v.daysLeft + v.log.reduce((n, e) => n + (e.gained ?? 0), 0));
export const renown = (v) => v.found.reduce((sum, id) => sum + findById(id).renown, 0) + (v.pilot.lit ? 30 + v.daysLeft : 0);
export const whistleRange = (v) => (has(v, 'whistle') ? 1700 : 950);
export const thrustPower = (v) => (has(v, 'spout') ? 215 : 160);

export const CRUISE_PER_DAY = 1000;
/** Days of easy drifting from the ship to a world, for planning a route. */
export const daysAway = (v, body) => Math.max(1, Math.round(Math.hypot(body.x - v.ship.x, body.y - v.ship.y) / CRUISE_PER_DAY));

/** How hard the Cold bites here: below zero means a sun is warming the boiler. */
export function chillAt(v, x, y) {
  const edge = Math.min(...SUNS.map((s) => Math.hypot(s.x - x, s.y - y) - s.heat));
  if (edge < 0) return -14;
  return (3 + Math.min(edge / 700, 1) * 4.5) * (has(v, 'cosy') ? 0.5 : 1) * (has(v, 'coal') ? 0.75 : 1);
}

export function feelTheCold(v, seconds) {
  const floor = has(v, 'ember') ? 30 : 0;
  v.warmth = clamp(v.warmth - chillAt(v, v.ship.x, v.ship.y) * seconds, floor, 100);
}

export function passTime(v, seconds) {
  v.dayClock += seconds;
  while (v.dayClock >= SECONDS_PER_DAY) { v.dayClock -= SECONDS_PER_DAY; spendDays(v, 1); }
}

export function spendDays(v, days) {
  v.daysLeft = Math.max(0, v.daysLeft - days);
  if (!v.daysLeft && !v.over) v.over = 'dusk';
}

export function chart(v, id) { if (!v.charted.includes(id)) v.charted.push(id); }

export function landOn(v, id) {
  chart(v, id);
  if (!v.visited.includes(id)) v.visited.push(id);
}

export const sitesLeft = (v, worldId) => findsOn(worldId).filter((f) => !v.found.includes(f.id));

export function fillKettle(v, worldId) {
  if (!worldById(worldId).spring || v.water >= v.basin) return false;
  v.water = v.basin;
  spendDays(v, 1);
  return true;
}

export function visitSite(v, findId) {
  const find = findById(findId);
  if (v.found.includes(findId) || v.daysLeft < find.days) return null;
  const day = dayNumber(v);
  spendDays(v, find.days);
  v.found.push(findId);
  const entry = { day, find: findId };
  if (find.gift === 'days') { v.daysLeft += find.amount; entry.gained = find.amount; v.over = null; }
  else if (find.gift === 'warmth') v.warmth = 100;
  else if (find.gift === 'chart') find.charts.forEach((id) => chart(v, id));
  else if (find.gift === 'basin') { v.basin = 150; v.water += 50; }
  else if (find.gift === 'verse') v.verses.push([0, 1, 2, 3].filter((i) => !v.verses.includes(i))[0]);
  if (find.gift) v.gifts.push(find.gift);
  v.log.push(entry);
  return find;
}

/** The ring on the chart where the Pilot Light must be. Each verse draws it in. */
export function searchRing(v) {
  const r = SEARCH_RADIUS[v.verses.length] * (has(v, 'glass') ? DRAWN_IN_BY_GLASS : 1);
  return { x: v.pilot.x + v.lean[0] * r * 0.55, y: v.pilot.y + v.lean[1] * r * 0.55, r };
}

/** Whistle four notes at the Pilot Light. A wrong tune costs a day and says how many notes were right. */
export function playTune(v, notes) {
  const right = notes.filter((n, i) => n === v.tune[i]).length;
  if (right === 4) { v.pilot.lit = true; v.over = 'lit'; } else spendDays(v, 1);
  return right;
}

export function skimComet(v, comet) {
  if (comet.spent) return 0;
  comet.spent = true;
  const gain = Math.min(v.basin - v.water, has(v, 'sieve') ? 60 : 30);
  v.water += gain;
  return gain;
}

/** Dry or frozen, the tugs always come. They charge in days. */
export function callTug(v, why) {
  const sun = SUNS.reduce((a, b) => (Math.hypot(a.x - v.ship.x, a.y - v.ship.y) < Math.hypot(b.x - v.ship.x, b.y - v.ship.y) ? a : b));
  const away = Math.atan2(v.ship.y - sun.y, v.ship.x - sun.x);
  Object.assign(v.ship, { x: sun.x + Math.cos(away) * (sun.r + 230), y: sun.y + Math.sin(away) * (sun.r + 230), vx: 0, vy: 0 });
  v.water = Math.max(v.water, 45);
  v.warmth = Math.max(v.warmth, 60);
  v.log.push({ day: dayNumber(v), tug: why, sun: sun.name });
  spendDays(v, 6);
  return sun;
}

export function rankOf(v) {
  const r = renown(v);
  if (r >= 120) return 'Almanac Keeper';
  if (r >= 85) return 'Master of the Reach';
  if (r >= 55) return 'Far Surveyor';
  if (r >= 30) return 'Steam Pilot';
  return 'Kitchen Sailor';
}

export const worldsLeft = (v) => WORLDS.filter((w) => !v.visited.includes(w.id)).length;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
