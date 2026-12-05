// Plays from voyages the rules themselves produced, with real key presses, and takes the four screenshots.
import path from 'node:path';
import { openCabin, pause } from './cabin-driver.mjs';
import { voyageAfter } from './staged-voyages.mjs';
import { playTune } from '../game/src/voyage.js';

const out = path.resolve(import.meta.dirname, '..', 'screenshots');
const cabin = await openCabin();
const shoot = async (name) => { let q = 92, size; do { size = await cabin.shoot(path.join(out, name), q); q -= 4; } while (size > 262144); console.log(name, size, q + 4); };

// 1. Under steam past Old Marm. The whistle is out and the Loom is singing back.
const flight = voyageAfter(['postbox', 'verse1', 'whale', 'keeper', 'bell', 'basin', 'clock']);
Object.assign(flight, { water: 108, warmth: 84 });
flight.ship = { x: 1895, y: -590, vx: 45, vy: 55, heading: 1.15 };
await cabin.open(flight); await cabin.press('Space');
await cabin.down('KeyW'); await pause(420); await cabin.down('KeyA'); await pause(330); await cabin.up('KeyA'); await pause(1030);
await shoot('1-flight.jpg'); await cabin.up('KeyW');

// 2. A verse of the Waking Tune, found among the moths.
const moths = voyageAfter(['postbox', 'verse1', 'whale', 'keeper', 'bell', 'basin', 'verse2']);
moths.ship = { x: -1190, y: 720, vx: 0, vy: 0, heading: 0 }; moths.water = 96;
await cabin.open(moths); await cabin.press('KeyE'); await pause(400); await cabin.press('Digit1'); await pause(2300); await shoot('2-discovery.jpg');

// 3. The almanac, with the next leg to plan.
const chart = voyageAfter(['postbox', 'verse1', 'whale', 'keeper', 'bell', 'basin', 'verse2', 'spout', 'verse3', 'mothmap'], 15);
chart.ship = { x: -1180, y: 900, vx: 0, vy: 0, heading: 0 };
await cabin.open(chart); await cabin.press('Tab'); await pause(700); await shoot('3-almanac.jpg');

// 4. The tune whistled at the Pilot Light: every sun caught, and the almanac's last page.
const lit = voyageAfter(['postbox', 'verse1', 'whale', 'keeper', 'bell', 'basin', 'verse2', 'spout', 'verse3', 'mothmap', 'verse4'], 15);
lit.pilot.seen = true; // the light can only be landed on once the whistle has found it
if (playTune(lit, lit.tune) !== 4) throw new Error('the tune did not wake the light');
lit.ship = { ...lit.ship, x: lit.pilot.x + 40, y: lit.pilot.y, vx: 0, vy: 0 };
await cabin.open(lit); await pause(2500); await shoot('4-ending.jpg');

console.log('problems', cabin.problems);
await cabin.close();
process.exitCode = cabin.problems.length ? 1 : 0;
