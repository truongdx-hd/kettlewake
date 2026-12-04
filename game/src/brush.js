// Shared brushwork: seeded noise, flat gouache tones and a few shapes every painter uses.
import { seededRandom } from './voyage.js';

export const INK = '#2b1533';
export const CREAM = '#fff1d6';

export function canvasOf(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export function mix(a, b, t) {
  const [p, q] = [rgb(a), rgb(b)];
  return '#' + p.map((n, i) => Math.round(n + (q[i] - n) * t).toString(16).padStart(2, '0')).join('');
}

/** Smooth noise that repeats every `period` cells, so painted tiles have no seam. */
export function noiseField(seed, period) {
  const roll = seededRandom(seed), grid = Float32Array.from({ length: period * period }, roll);
  const at = (x, y) => grid[(((y % period) + period) % period) * period + (((x % period) + period) % period)];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = ease(x - xi), fy = ease(y - yi);
    const top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * fx;
    const low = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * fx;
    return top + (low - top) * fy;
  };
}
const ease = (t) => t * t * (3 - 2 * t);

export function layered(noise, x, y, octaves) {
  let sum = 0, weight = 0.5, total = 0;
  for (let o = 0; o < octaves; o++) { sum += noise(x, y) * weight; total += weight; x *= 2; y *= 2; weight *= 0.5; }
  return sum / total;
}

export function disc(g, x, y, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); }
export function oval(g, x, y, rx, ry, fill, turn = 0) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, 7); g.fill(); }
export function ring(g, x, y, r, stroke, width) { g.strokeStyle = stroke; g.lineWidth = width; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.stroke(); }
export function shape(g, fill, d) { g.fillStyle = fill; g.fill(new Path2D(d)); }
export function stroke(g, colour, width, d) { g.strokeStyle = colour; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); }

export function glow(g, x, y, r, colour, strength) {
  const light = g.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, `rgba(${colour},${strength})`);
  light.addColorStop(1, `rgba(${colour},0)`);
  g.fillStyle = light;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

export function musicNote(g, x, y, size, colour) {
  g.save(); g.translate(x, y); g.scale(size / 20, size / 20);
  oval(g, -4, 8, 6, 4.4, colour, -0.4);
  g.fillStyle = colour; g.fillRect(0, -12, 2.6, 20);
  shape(g, colour, 'M0 -13 Q3 -7 10 -5 Q12 0 8 5 Q9 -1 0 -5Z');
  g.restore();
}
