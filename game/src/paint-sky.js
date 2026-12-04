// The backdrop: a seamless painted nebula in flat tones, stars that drift by depth, and frost in the Cold.
import { canvasOf, noiseField, layered, rgb, disc, shape } from './brush.js';
import { seededRandom } from './voyage.js';

const TILE = 1280;
const ROSE = ['#170f36', '#211646', '#32205f', '#502b72', '#7d3d7c', '#b35a78'].map(rgb);
const TEAL = ['#10133a', '#13204c', '#173260', '#1d4a73', '#2a6a84', '#4c9492'].map(rgb);
let nebula, stars;

export function prepareSky() {
  const n = TILE / 2, [canvas, g] = canvasOf(n), pixels = g.createImageData(n, n);
  const broad = noiseField(11, 5), warp = noiseField(23, 5), grain = noiseField(31, 128), hue = noiseField(57, 3);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x / n) * 5, v = (y / n) * 5, bend = layered(warp, u, v, 3) * 3;
    const h = layered(broad, u + bend, v + bend, 5) + (grain(x / 5, y / 5) - 0.5) * 0.035;
    const tone = (layered(hue, (u / 5) * 3, (v / 5) * 3, 3) + (h - 0.5) * 0.3 > 0.52 ? TEAL : ROSE)[h < 0.42 ? 0 : h < 0.5 ? 1 : h < 0.57 ? 2 : h < 0.635 ? 3 : h < 0.69 ? 4 : 5];
    pixels.data.set([...tone, 255], (y * n + x) * 4);
  }
  g.putImageData(pixels, 0, 0);
  nebula = canvas;
  const roll = seededRandom(8);
  stars = Array.from({ length: 150 }, () => ({ x: roll() * TILE, y: roll() * TILE, depth: 0.18 + roll() * 0.4, size: 1 + roll() ** 4 * 8, tint: ['#fff1d6', '#ffd28a', '#bfeef0', '#f7b6b0'][(roll() * 4) | 0] }));
}

export function paintSky(g, w, h, cam, time) {
  const k = 1.25, side = TILE * k, ox = -mod(cam.x * 0.12, side), oy = -mod(cam.y * 0.12, side);
  for (let x = ox; x < w; x += side) for (let y = oy; y < h; y += side) g.drawImage(nebula, x, y, side + 1, side + 1);
  for (const s of stars) for (let x = mod(s.x - cam.x * s.depth, TILE); x < w + 10; x += TILE) for (let y = mod(s.y - cam.y * s.depth, TILE); y < h + 10; y += TILE) {
    const r = s.size * (1 + Math.sin(time * 2 + s.x) * 0.15);
    if (r < 2.4) disc(g, x, y, r, s.tint); else spark(g, x, y, r * 1.7, s.tint);
  }
}

export function spark(g, x, y, r, colour) {
  const q = r * 0.16;
  shape(g, colour, `M${x} ${y - r} L${x + q} ${y - q} L${x + r} ${y} L${x + q} ${y + q} L${x} ${y + r} L${x - q} ${y + q} L${x - r} ${y} L${x - q} ${y - q}Z`);
}

/** Frost creeps in from the corners of the window as the boiler cools. */
export function paintFrost(g, w, h, amount) {
  if (amount <= 0) return;
  const roll = seededRandom(5); g.save(); g.globalAlpha = Math.min(0.85, amount);
  for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) for (let i = 0; i < 13; i++) {
    const a = roll() * 1.57, len = (60 + roll() * 230) * amount, q = 7 + roll() * 12, ex = cx + sx * Math.cos(a) * len, ey = cy + sy * Math.sin(a) * len;
    shape(g, i % 2 ? '#dff6f5' : '#a9dbe6', `M${cx - sx * q} ${cy + sy * q * 2} L${ex} ${ey} L${cx + sx * q * 2} ${cy - sy * q}Z`);
  }
  g.restore();
}

const mod = (a, n) => ((a % n) + n) % n;
