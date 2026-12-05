// The rules of a voyage, and proof that a plain pilot can fly one to the end.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newVoyage, visitSite, fillKettle, landOn, playTune, searchRing, callTug, passTime, feelTheCold, has, renown, skimComet } from '../game/src/voyage.js';
import { fly, berthInReach, speedOf, LANDING_SPEED, ringOf } from '../game/src/flight.js';
import { WORLDS, SUNS, worldById } from '../game/src/worlds.js';
import { FINDS, findsOn, findById } from '../game/src/finds.js';

test('every world has two sites and every site has a world', () => {
  for (const w of WORLDS) assert.equal(findsOn(w.id).length, 2, w.id);
  for (const f of FINDS) assert.ok(worldById(f.world), f.id);
  assert.equal(FINDS.filter((f) => f.gift === 'verse').length, 4);
  for (const f of FINDS) for (const id of f.charts ?? []) assert.ok(worldById(id), id);
});

test('bodies keep clear of each other', () => {
  const all = [...WORLDS, ...SUNS];
  for (const a of all) for (const b of all) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r + 200, `${a.id} ${b.id}`);
});

test('the search ring always holds the Pilot Light and each verse draws it in', () => {
  for (let seed = 1; seed < 60; seed++) {
    const v = newVoyage(seed); let last = Infinity;
    for (const id of ['verse1', 'verse2', 'mirror', 'verse3', 'verse4']) {
      const a = searchRing(v); assert.ok(Math.hypot(a.x - v.pilot.x, a.y - v.pilot.y) <= a.r + 1); assert.ok(a.r < last); last = a.r; visitSite(v, id);
    }
    assert.equal(searchRing(v).r, 0); assert.deepEqual([...v.verses].sort(), [0, 1, 2, 3]);
    for (const b of [...WORLDS, ...SUNS]) assert.ok(Math.hypot(b.x - v.pilot.x, b.y - v.pilot.y) > b.r + 320, `pilot light too near ${b.id}`);
  }
});

test('a wrong tune costs a day, the right one wakes the suns', () => {
  const v = newVoyage(3), wrong = v.tune.map((n) => (n + 1) % 4);
  assert.equal(playTune(v, wrong), 0); assert.equal(v.daysLeft, 59);
  assert.equal(playTune(v, v.tune), 4); assert.equal(v.over, 'lit'); assert.ok(renown(v) >= 30);
});

test('no site can be taken twice or without the days to reach it, and tugs never strand anyone', () => {
  const v = newVoyage(1); assert.ok(visitSite(v, 'whale')); assert.equal(visitSite(v, 'whale'), null);
  v.daysLeft = 2; assert.equal(visitSite(v, 'hatch'), null);
  v.daysLeft = 20; v.water = 0; v.warmth = 0; callTug(v, 'dry'); assert.ok(v.water >= 45 && v.warmth >= 60 && v.daysLeft === 14);
  assert.ok(skimComet(v, v.comets[0]) > 0); assert.equal(skimComet(v, v.comets[0]), 0);
});

/** Point at the goal, cancel sideways drift, coast, brake late. */
function flyTo(v, goal, cruise = 240) {
  const start = { water: v.water, days: v.daysLeft }; let coldest = v.warmth;
  for (let t = 0; t < 120; t += 1 / 60) {
    const s = v.ship, dx = goal.x - s.x, dy = goal.y - s.y, d = Math.hypot(dx, dy);
    if (d < ringOf(goal) * 0.95 && speedOf(s) < LANDING_SPEED) return { t, water: start.water - v.water, days: start.days - v.daysLeft, coldest };
    const slow = d < ringOf(goal) + 130, want = slow ? 90 : cruise;
    let gx = dx / d, gy = dy / d;
    for (const b of SUNS) { const bx = b.x - s.x, by = b.y - s.y, bd = Math.hypot(bx, by); if (bd < b.r + 330) { const push = (b.r + 330 - bd) / 130; gx -= (bx / bd) * push; gy -= (by / bd) * push; } }
    const ex = gx * want - s.vx, ey = gy * want - s.vy, off = Math.hypot(ex, ey), aim = Math.atan2(ey, ex);
    const facing = Math.abs(Math.atan2(Math.sin(aim - s.heading), Math.cos(aim - s.heading))) < 0.35;
    fly(v, { turn: 0, aim: off > 45 ? aim : null, thrust: off > 45 && facing, brake: false }, 1 / 60);
    passTime(v, 1 / 60); feelTheCold(v, 1 / 60); coldest = Math.min(coldest, v.warmth);
    if (v.water <= 0 || v.warmth <= 0) return { failed: v.water <= 0 ? 'dry' : 'frozen', t, coldest };
  }
  return { failed: 'lost' };
}

test('a plain pilot can wake the Pilot Light with days to spare, for every place it hides', () => {
  const route = ['postbox', 'verse1', 'whale', 'keeper', 'bell', 'basin', 'verse2', 'spout', 'clock', 'cosy', 'verse3', 'verse4'];
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const v = newVoyage(seed); let here = null; const diary = [];
    for (const id of route) {
      const world = worldById(findById(id).world);
      if (world !== here) {
        const trip = flyTo(v, world); diary.push(`${world.id} ${JSON.stringify(trip)}`);
        if (trip.failed) { callTug(v, trip.failed); const again = flyTo(v, world); assert.ok(!again.failed, diary.join('\n')); }
        v.ship.vx = v.ship.vy = 0; landOn(v, world.id); fillKettle(v, world.id); here = world;
      }
      assert.ok(visitSite(v, id), `${id} with ${v.daysLeft} days left\n${diary.join('\n')}`);
    }
    v.pilot.seen = true; const last = flyTo(v, v.pilot); diary.push(`pilot ${JSON.stringify(last)}`);
    if (last.failed) { callTug(v, last.failed); assert.ok(!flyTo(v, v.pilot).failed, diary.join('\n')); }
    assert.equal(berthInReach(v), v.pilot);
    if (process.env.DIARY) console.log(seed, v.daysLeft, '\n' + diary.join('\n'));
    assert.ok(v.daysLeft > 0); assert.equal(playTune(v, v.tune), 4); assert.ok(has(v, 'verse'));
  }
});
