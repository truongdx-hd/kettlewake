// The Kettlewake herself, the steam she leaves behind and the mate who walks the surface.
import { disc, oval, shape, stroke, glow, INK, CREAM } from './brush.js';

/** Drawn nose to the right, spout astern, lid always up. About 120 units long. */
export function paintKettle(g, { steaming = false, lit = true, cosy = false, spouts = 1, wobble = 0 } = {}) {
  if (lit) glow(g, 66, 2, 70, '255,214,130', 0.6);
  stroke(g, INK, 17, 'M-28 -26 Q-30 -70 0 -70 Q32 -70 30 -28'); // handle
  stroke(g, '#f4d9b0', 9, 'M-28 -26 Q-30 -70 0 -70 Q32 -70 30 -28');
  const spout = 'M-36 4 Q-58 2 -62 -20 L-82 -30 L-76 -40 L-50 -32 Q-42 -16 -28 -14Z';
  stroke(g, INK, 8, spout); shape(g, '#c4623a', spout);
  stroke(g, '#ffc27a', 4, 'M-70 -34 L-54 -27 Q-48 -10 -36 -8');
  if (spouts > 1) { const low = 'M-34 14 Q-60 20 -78 10 L-82 20 Q-60 36 -30 28Z'; stroke(g, INK, 8, low); shape(g, '#d9a05a', low); }
  const body = 'M-44 18 Q-52 -30 0 -34 Q52 -30 46 18 Q42 36 0 37 Q-42 36 -44 18Z';
  stroke(g, INK, 9, body); shape(g, '#e07a42', body);
  shape(g, '#a8432f', 'M-44 18 Q-42 36 0 37 Q42 36 46 18 Q47 10 46 2 Q36 24 0 24 Q-34 24 -45 4Z');
  shape(g, '#ffb56e', 'M-36 -6 Q-32 -24 -4 -28 Q-24 -18 -28 -2Z');
  if (cosy) paintCosy(g);
  shape(g, INK, 'M-30 33 H30 L24 45 H-24Z'); shape(g, '#d9a05a', 'M-25 35 H25 L21 41 H-21Z');
  shape(g, INK, 'M-27 -29 Q0 -50 27 -29 L27 -24 Q0 -34 -27 -24Z'); shape(g, '#ffd28a', 'M-22 -31 Q0 -45 22 -31 Q0 -36 -22 -31Z'); // lid
  disc(g, 0, -47 - wobble, 8, INK); disc(g, 0, -47 - wobble, 5, '#e0563f');
  disc(g, 17, -3, 17, INK); disc(g, 17, -3, 13, '#ffe9ae'); // porthole and mate
  disc(g, 18, 1, 7.5, '#8a4a35'); shape(g, '#e8c34a', 'M9 8 Q18 4 28 8 L25 10 Q18 13 11 10Z'); shape(g, '#38243f', 'M10 -1 Q18 -13 26 -1 Q18 -5 10 -1Z');
  disc(g, -14, 0, 7, INK); disc(g, -14, 0, 4.5, '#8fdcd0');
  disc(g, 50, 4, 9, INK); disc(g, 51, 4, 6, lit ? '#fffbe0' : '#8f6a5c'); // lamp
  if (steaming) { disc(g, -84, -38, 10, '#fff8ea'); if (spouts > 1) disc(g, -86, 16, 9, '#fff8ea'); }
}

function paintCosy(g) {
  shape(g, '#3a8f94', 'M-45 10 Q-45 -2 -44 -6 Q0 8 47 -6 Q47 4 46 16 Q0 32 -45 14Z');
  for (let x = -36; x < 40; x += 13) stroke(g, '#ffe08a', 3, `M${x} 8 l5 6 l5 -6`);
}

export function paintShip(g, ship, look) {
  g.save(); g.translate(ship.x, ship.y); g.rotate(ship.heading);
  if (Math.cos(ship.heading) < 0) g.scale(1, -1);
  g.scale(1.22, 1.22); paintKettle(g, look); g.restore();
}

const puffs = [];
export function puffSteam(ship, count = 1, spread = 1) {
  const up = Math.cos(ship.heading) < 0 ? -1 : 1, c = Math.cos(ship.heading), s = Math.sin(ship.heading);
  for (let i = 0; i < count; i++) {
    const lx = -104, ly = -46 * up;
    puffs.push({
      x: ship.x + lx * c - ly * s, y: ship.y + lx * s + ly * c, age: 0, life: 2.4 + Math.random() * 2.6, size: 9 + Math.random() ** 2 * 30,
      vx: ship.vx * 0.25 - c * 95 * spread + (Math.random() - 0.5) * 70, vy: ship.vy * 0.25 - s * 95 * spread + (Math.random() - 0.5) * 70,
    });
  }
}

export function driftSteam(seconds) {
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i]; p.age += seconds;
    if (p.age > p.life) { puffs.splice(i, 1); continue; }
    p.x += p.vx * seconds; p.y += p.vy * seconds; p.vx *= 1 - seconds * 0.9; p.vy *= 1 - seconds * 0.9;
  }
}

/** Cut-paper steam: a violet underside, a cream cloud, and white where the light catches. */
export function paintSteam(g) {
  const radius = (p) => p.size * (0.55 + 1.5 * Math.sqrt(p.age / p.life)) * Math.min(1, (p.life - p.age) * 1.1);
  for (const p of puffs) disc(g, p.x + 5, p.y + 10, radius(p) + 2, '#8a5f9c');
  for (const p of puffs) disc(g, p.x, p.y, radius(p), '#f3cfc4');
  for (const p of puffs) disc(g, p.x - 2, p.y - radius(p) * 0.2, radius(p) * 0.8, '#fff3e2');
}

/** The mate: yellow scarf, round helmet, lantern. Feet at (0,0), sixty units tall. */
export function paintMate(g, step, carrying) {
  const swing = Math.sin(step * 9) * 7;
  stroke(g, INK, 8, `M-4 -18 L${-4 - swing} 0 M4 -18 L${4 + swing} 0`);
  shape(g, INK, 'M-15 -14 Q-16 -42 0 -42 Q16 -42 15 -14Z'); shape(g, '#e0563f', 'M-11 -17 Q-12 -38 0 -38 Q12 -38 11 -17Z');
  disc(g, 0, -50, 17, INK); disc(g, 0, -50, 13.5, '#ffe9ae'); disc(g, 2, -48, 8, '#8a4a35'); shape(g, '#38243f', 'M-7 -50 Q2 -64 11 -50 Q2 -55 -7 -50Z');
  stroke(g, INK, 10, `M-9 -36 Q-26 -38 ${-32} ${-30 + swing * 0.6}`); stroke(g, '#ffcf4a', 7, `M9 -36 Q-20 -36 ${-32} ${-30 + swing * 0.6}`);
  glow(g, 25, -16, 46, '255,224,138', 0.8); stroke(g, INK, 4, 'M10 -30 L24 -28 V-22'); shape(g, '#ffe08a', 'M18 -22 H30 L28 -8 H20Z');
  if (carrying) { disc(g, 0, -84, 15, CREAM); disc(g, 0, -84, 9, '#ffb56e'); }
}
