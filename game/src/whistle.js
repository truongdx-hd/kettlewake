// The whistle is the scanner: a ring of sound goes out, and every world it touches sings back.
import { WORLDS } from './worlds.js';
import { chart, whistleRange, sitesLeft } from './voyage.js';
import { ring, musicNote, rgb } from './brush.js';

const RING_SPEED = 620, REST = 2.2;
export const whistle = { calls: [], answers: [], rest: 0 };

export function blowWhistle(v) {
  if (whistle.rest > 0) return false;
  whistle.rest = REST;
  whistle.calls.push({ x: v.ship.x, y: v.ship.y, r: 40, range: whistleRange(v), asked: new Set() });
  return true;
}

/** Move the rings on. Answers the worlds that sang back this step. */
export function carrySound(v, seconds) {
  whistle.rest = Math.max(0, whistle.rest - seconds);
  const heard = [];
  for (const call of whistle.calls) {
    call.r += RING_SPEED * seconds;
    for (const body of [...WORLDS, v.pilot]) {
      if (call.asked.has(body) || Math.hypot(body.x - call.x, body.y - call.y) > Math.min(call.r, call.range)) continue;
      call.asked.add(body);
      const fresh = body === v.pilot ? !v.pilot.seen : !v.charted.includes(body.id);
      if (body === v.pilot) v.pilot.seen = true; else chart(v, body.id);
      whistle.answers.push({ body, age: 0, fresh, sings: body.sings && sitesLeft(v, body.id).some((f) => f.gift === 'verse') });
      heard.push({ body, fresh });
    }
  }
  whistle.calls = whistle.calls.filter((c) => c.r < c.range);
  for (const a of whistle.answers) a.age += seconds;
  whistle.answers = whistle.answers.filter((a) => a.age < 3.4);
  return heard;
}

export function paintSound(g, v) {
  for (const c of whistle.calls) {
    const fade = 1 - c.r / c.range;
    g.save(); g.globalAlpha = 0.25 + fade * 0.75;
    ring(g, c.x, c.y, c.r, '#fff1d6', 9); ring(g, c.x, c.y, c.r - 26, '#ffcf6a', 5); ring(g, c.x, c.y, c.r - 48, '#ff9d6a', 3); g.restore();
  }
  for (const a of whistle.answers) paintAnswer(g, v, a);
}

function paintAnswer(g, v, { body, age, sings }) {
  const tint = body === v.pilot ? '#8fd0ff' : sings ? '#ffe08a' : body.colours[2], fade = Math.max(0, 1 - age / 3.4);
  g.save(); g.globalAlpha = fade;
  for (const lag of [0, 0.3, 0.6]) if (age > lag) ring(g, body.x, body.y, body.r + 30 + (age - lag) * 95, tint, 8 - lag * 6);
  const dx = v.ship.x - body.x, dy = v.ship.y - body.y, d = Math.hypot(dx, dy), count = sings ? 6 : 3;
  for (let i = 0; i < count; i++) {
    const along = Math.min(1, age * 0.42 + i * 0.08), from = body.r + 50, reach = from + (d - from - 70) * along;
    const sway = Math.sin(age * 4 + i * 1.6) * 24, x = body.x + (dx / d) * reach - (dy / d) * sway, y = body.y + (dy / d) * reach + (dx / d) * sway;
    musicNote(g, x + 3, y + 4, 40, `rgba(${rgb('#2b1533').join(',')},0.6)`); musicNote(g, x, y, 40, tint);
  }
  g.restore();
}
