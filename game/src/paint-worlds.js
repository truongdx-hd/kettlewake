// Planets, suns, comets and the Pilot Light as seen from the flight deck.
import { canvasOf, noiseField, layered, rgb, mix, disc, oval, ring, shape, stroke, glow, INK } from './brush.js';
import { paintLandmark } from './paint-landmarks.js';
import { nearestSun, WORLDS } from './worlds.js';
import { seededRandom } from './voyage.js';

const SCALE = 1.5;
const globes = new Map();

export function prepareGlobes() { WORLDS.forEach((w, i) => globes.set(w.id, paintGlobe(w, i))); }

/** One planet, painted once: ground in flat tones, then its landmarks standing round the rim. */
function paintGlobe(world, index) {
  const half = world.r + 100, [canvas, g] = canvasOf(half * 2 * SCALE);
  g.scale(SCALE, SCALE); g.translate(half, half);
  const roll = seededRandom(index * 77 + 5), count = 9;
  for (let i = 0; i < count; i++) {
    const s = 0.52 + (i % 3 === 0 ? 0.3 : roll() * 0.12);
    g.save(); g.rotate((i / count) * Math.PI * 2 + (roll() - 0.5) * 0.3); g.translate(0, -world.r + 4); g.scale(s, s);
    paintLandmark(g, world, i); g.restore();
  }
  g.save(); g.beginPath(); g.arc(0, 0, world.r, 0, 7); g.clip();
  g.drawImage(paintGround(world, index), -world.r, -world.r, world.r * 2, world.r * 2);
  g.restore();
  ring(g, 0, 0, world.r - 4, world.colours[2], 8);
  return { canvas, half };
}

function paintGround(world, index) {
  const n = 300, [canvas, g] = canvasOf(n), pixels = g.createImageData(n, n), noise = noiseField(index + 40, 64);
  const tones = [world.colours[3], world.colours[1], world.colours[0], mix(world.colours[0], world.colours[2], 0.45), world.colours[2]].map(rgb);
  const banded = index % 3 === 2 ? 3 : 1;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x / n - 0.5) * 2, v = (y / n - 0.5) * 2, bulge = 1 + (u * u + v * v) * 0.5;
    const h = layered(noise, (u * bulge * 2.4) / banded + 9, v * bulge * 2.4 * banded ** 0.5 + 9, 4) + (noise(x / 3, y / 3) - 0.5) * 0.05;
    const tone = tones[h < 0.34 ? 0 : h < 0.45 ? 1 : h < 0.58 ? 2 : h < 0.66 ? 3 : 4];
    pixels.data.set([...tone, 255], (y * n + x) * 4);
  }
  g.putImageData(pixels, 0, 0);
  return canvas;
}

export function paintWorld(g, world, time) {
  const { canvas, half } = globes.get(world.id), sun = nearestSun(world.x, world.y);
  const toSun = Math.atan2(sun.y - world.y, sun.x - world.x);
  g.save(); g.translate(world.x, world.y);
  if (world.ring) paintRing(g, world, Math.PI, Math.PI * 2);
  glow(g, 0, 0, world.r * 1.55, rgb(world.colours[2]).join(','), 0.3);
  g.save(); g.rotate(time * 0.035 + world.x); g.drawImage(canvas, -half, -half, half * 2, half * 2); g.restore();
  paintNightSide(g, world.r, toSun);
  if (world.ring) paintRing(g, world, 0, Math.PI);
  g.restore();
}

/** Two flat steps of shadow on the side turned from the sun. */
function paintNightSide(g, r, toSun) {
  g.save(); g.rotate(toSun); g.beginPath(); g.arc(0, 0, r + 1, 0, 7); g.clip();
  for (const [shift, alpha] of [[0.34, 0.3], [0.72, 0.42]]) {
    g.fillStyle = `rgba(38,14,62,${alpha})`;
    g.beginPath(); g.arc(0, 0, r * 2, 0, 7); g.arc(r * shift, 0, r * 1.12, 0, 7, true); g.fill();
  }
  g.restore();
}

function paintRing(g, world, from, to) {
  g.save(); g.rotate(-0.3); g.scale(1, 0.3);
  world.ring.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 11; g.beginPath(); g.arc(0, 0, world.r * 1.42 + i * 15, from, to); g.stroke(); });
  g.restore();
}

/** Uncharted worlds are only a shape against the stars. */
export function paintUncharted(g, world, time) {
  const { canvas, half } = globes.get(world.id);
  g.save(); g.translate(world.x, world.y);
  g.save(); g.rotate(time * 0.035 + world.x); g.filter = 'brightness(0.32) saturate(0.55)'; g.drawImage(canvas, -half, -half, half * 2, half * 2); g.restore();
  g.fillStyle = '#f7d9a8'; g.font = '90px Caprasimo'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 6);
  g.restore();
}

export function paintSun(g, sun, time) {
  g.save(); g.translate(sun.x, sun.y);
  g.globalCompositeOperation = 'lighter';
  for (const [k, a] of [[1, 0.07], [0.74, 0.09], [0.5, 0.12]]) disc(g, 0, 0, sun.heat * k, `rgba(${sun.halo},${a})`);
  g.setLineDash([4, 18]); g.lineCap = 'round'; ring(g, 0, 0, sun.heat, `rgba(${sun.halo},0.6)`, 4); g.setLineDash([]);
  glow(g, 0, 0, sun.r * 2.6, sun.halo, 0.6);
  g.globalCompositeOperation = 'source-over';
  for (const [layer, colour, reach, count] of [[0, sun.edge, 1.36, 18], [1, sun.mid, 1.2, 18]]) {
    g.save(); g.rotate(time * (layer ? -0.03 : 0.04)); g.fillStyle = colour; g.beginPath();
    for (let i = 0; i <= count * 2; i++) {
      const a = (i / (count * 2)) * Math.PI * 2, lick = i % 2 ? reach + Math.sin(time * 1.3 + i * 2.1) * 0.05 : 1.02;
      g.lineTo(Math.cos(a) * sun.r * lick, Math.sin(a) * sun.r * lick);
    }
    g.fill(); g.restore();
  }
  disc(g, 0, 0, sun.r, sun.mid); disc(g, -sun.r * 0.06, -sun.r * 0.07, sun.r * 0.84, sun.core);
  paintSunFace(g, sun);
  g.restore();
}

function paintSunFace(g, sun) {
  const s = sun.r / 100; g.save(); g.scale(s, s); g.globalAlpha = 0.7;
  stroke(g, sun.edge, 6, 'M-44 -8 Q-31 4 -18 -8 M18 -8 Q31 4 44 -8 M-18 32 Q0 46 18 32');
  oval(g, -50, 18, 13, 8, sun.mid); oval(g, 50, 18, 13, 8, sun.mid); g.restore();
}

export function paintComet(g, c, time) {
  g.save(); g.translate(c.x, c.y);
  const away = Math.atan2(-c.vy, -c.vx); g.save(); g.rotate(away);
  if (!c.spent) for (const [len, w, a] of [[330, 1.1, 0.16], [240, 0.8, 0.26], [150, 0.5, 0.5]]) {
    g.fillStyle = `rgba(190,238,240,${a})`; g.beginPath(); g.moveTo(0, -c.r * w); g.quadraticCurveTo(len * 0.4, -c.r * w * 0.8, len, Math.sin(time * 2) * 8); g.quadraticCurveTo(len * 0.4, c.r * w * 0.8, 0, c.r * w); g.fill();
  }
  g.restore(); g.rotate(time * 0.4); const k = (c.spent ? 0.5 : 1) * c.r / 30; g.scale(k, k);
  shape(g, '#8fd0de', 'M-30 -6 L-16 -28 L10 -30 L30 -10 L26 18 L4 30 L-22 22Z'); shape(g, '#f3fdfb', 'M-30 -6 L-16 -28 L10 -30 L2 -6 L-12 6Z'); shape(g, '#5c9fc0', 'M4 30 L26 18 L30 -10 L14 4Z');
  g.restore();
}

/** The oldest burner in the sky: one small blue flame, or a full crown once it is woken. */
export function paintPilotLight(g, p, time) {
  g.save(); g.translate(p.x, p.y);
  g.globalCompositeOperation = 'lighter';
  glow(g, 0, 0, p.lit ? 760 : 330, p.lit ? '255,196,110' : '90,190,255', p.lit ? 0.7 : 0.5);
  g.globalCompositeOperation = 'source-over';
  const flames = 16;
  for (let i = 0; i < flames; i++) {
    if (!p.lit && i !== 12) continue;
    const a = (i / flames) * Math.PI * 2, h = (p.lit ? 120 : 74) * (1 + Math.sin(time * 7 + i * 1.7) * 0.1);
    g.save(); g.rotate(a + Math.PI / 2); g.translate(0, -p.r * 0.78);
    flame(g, h, p.lit ? '#ff9d4a' : '#3f8fe8', 1); flame(g, h * 0.62, p.lit ? '#ffe08a' : '#bff0ff', 0.6); g.restore();
  }
  disc(g, 0, 0, p.r, '#4a3350'); disc(g, -5, -6, p.r * 0.92, '#7c5a6a'); disc(g, 0, 0, p.r * 0.6, '#38243f');
  for (let i = 0; i < flames; i++) { const a = (i / flames) * Math.PI * 2; disc(g, Math.cos(a) * p.r * 0.78, Math.sin(a) * p.r * 0.78, 7, p.lit || i === 12 ? '#ffe08a' : INK); }
  ring(g, 0, 0, p.r * 0.42, '#d9a05a', 9); disc(g, 0, 0, p.r * 0.16, '#d9a05a');
  g.restore();
}

export function flame(g, h, colour, w) {
  shape(g, colour, `M0 ${-h} Q${h * 0.34 * w} ${-h * 0.4} ${h * 0.2 * w} ${-h * 0.1} Q0 ${h * 0.08} ${-h * 0.2 * w} ${-h * 0.1} Q${-h * 0.3 * w} ${-h * 0.42} 0 ${-h}Z`);
}
