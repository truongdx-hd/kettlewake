// The almanac chart: suns and their warmth, charted worlds, the Cold, and the ring where the Pilot Light hides.
import { SUNS, WORLDS } from './worlds.js';
import { searchRing, sitesLeft, whistleRange } from './voyage.js';
import { paintWorld } from './paint-worlds.js';
import { disc, ring, oval, shape, noiseField, layered, canvasOf, INK } from './brush.js';

const PAPER = '#f8e6c2', CRUISE_PER_DAY = 1000, BOUNDS = { x: -3380, y: -2900, w: 6760, h: 6230 };

let paper;
function paintPaper(w, h) {
  if (paper?.width === w) return paper;
  const [canvas, g] = canvasOf(w, h), noise = noiseField(3, 64);
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const n = layered(noise, x / 90, y / 90, 4); if (n > 0.56) { g.fillStyle = `rgba(200,150,96,${(n - 0.56) * 0.9})`; g.fillRect(x, y, 4, 4); } }
  g.strokeStyle = 'rgba(120,70,80,0.16)'; g.lineWidth = 2;
  for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo((i * w) / 12, 0); g.lineTo((i * w) / 12, h); g.moveTo(0, (i * h) / 12); g.lineTo(w, (i * h) / 12); g.stroke(); }
  return (paper = canvas);
}

export function chartScale(w, h) {
  const k = Math.min(w / BOUNDS.w, h / BOUNDS.h), ox = (w - BOUNDS.w * k) / 2 - BOUNDS.x * k, oy = (h - BOUNDS.h * k) / 2 - BOUNDS.y * k;
  return { k, at: (p) => [p.x * k + ox, p.y * k + oy] };
}

export function paintChart(g, v, w, h, time) {
  const { k, at } = chartScale(w, h);
  g.drawImage(paintPaper(w, h), 0, 0);
  paintTheCold(g, w, h, k, at);
  label(g, 'THE COLD', ...at({ x: 1000, y: 2750 }), 25, 'rgba(84,96,140,0.75)'); label(g, 'THE COLD', ...at({ x: -2250, y: -2650 }), 25, 'rgba(84,96,140,0.75)');
  paintSearchRing(g, v, k, at, time);
  for (const s of SUNS) { const [x, y] = at(s); paintRays(g, x, y, s.r * k * 1.9, s.edge); disc(g, x, y, s.r * k * 1.6, s.mid); disc(g, x, y, s.r * k * 1.35, s.core); label(g, s.name, x, y + s.r * k * 2 + 16, 19, '#8a3a3c'); }
  for (const w2 of WORLDS) paintChartedWorld(g, v, w2, at(w2));
  paintTrackAndShip(g, v, at, k);
}

/** Everything outside a sun's warmth is washed blue and snowed on. */
function paintTheCold(g, w, h, k, at) {
  g.fillStyle = 'rgba(92,132,178,0.42)'; g.beginPath(); g.rect(0, 0, w, h);
  for (const s of SUNS) { const [x, y] = at(s); g.moveTo(x + s.heat * k, y); g.arc(x, y, s.heat * k, 0, Math.PI * 2, true); }
  g.fill('evenodd');
  for (const s of SUNS) { const [x, y] = at(s); disc(g, x, y, s.heat * k, `rgba(${s.halo},0.28)`); disc(g, x, y, s.heat * k * 0.62, `rgba(${s.halo},0.26)`); ring(g, x, y, s.heat * k, `rgba(${s.halo},0.9)`, 4); }
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2.5; g.lineCap = 'round';
  for (let i = 0; i < 60; i++) {
    const x = (i * 271) % w, y = (i * 163) % h, r = 6 + (i % 3) * 3;
    if (SUNS.some((s) => { const [sx, sy] = at(s); return Math.hypot(sx - x, sy - y) < s.heat * k + 16; })) continue;
    g.beginPath(); for (let a = 0; a < 3; a++) { const c = Math.cos(a * 1.047) * r, d = Math.sin(a * 1.047) * r; g.moveTo(x - c, y - d); g.lineTo(x + c, y + d); } g.stroke();
  }
}

function paintRays(g, x, y, r, colour) {
  g.strokeStyle = colour; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35); g.stroke(); }
}

function paintSearchRing(g, v, k, at, time) {
  const area = searchRing(v), [x, y] = at(area), r = Math.max(area.r * k, 20);
  disc(g, x, y, r, 'rgba(63,143,232,0.16)');
  g.setLineDash([12, 9]); g.lineDashOffset = -time * 8; ring(g, x, y, r, '#2f6fc0', 4); g.setLineDash([]);
  shape(g, '#2f7fdc', `M${x} ${y - 20} Q${x + 14} ${y - 2} ${x + 7} ${y + 9} H${x - 7} Q${x - 14} ${y - 2} ${x} ${y - 20}Z`);
  label(g, v.verses.length === 4 ? 'The Pilot Light' : 'Pilot Light, somewhere here', x, y + 30, 19, '#245a9c');
}

function paintChartedWorld(g, v, world, [x, y]) {
  if (!v.charted.includes(world.id)) { disc(g, x, y, 17, 'rgba(60,40,90,0.35)'); label(g, '?', x, y + 1, 21, INK); return; }
  const left = sitesLeft(v, world.id), size = 27 / world.r;
  g.save(); g.translate(x, y); g.scale(size, size); g.translate(-world.x, -world.y); paintWorld(g, world, 0); g.restore();
  if (left.some((f) => f.gift === 'verse')) label(g, '♪', x + 36, y - 22, 36, '#c9503f');
  label(g, world.name, x, y + 50, 20, INK);
  const days = Math.max(1, Math.round(Math.hypot(world.x - v.ship.x, world.y - v.ship.y) / CRUISE_PER_DAY));
  small(g, left.length ? `${days} day${days > 1 ? 's' : ''}${world.spring ? ', water' : ''}` : 'all found', x, y + 71, left.length ? '#a83a2c' : '#4c7a4a');
}

function paintTrackAndShip(g, v, at, k) {
  g.strokeStyle = '#b3372f'; g.lineWidth = 3.5; g.lineCap = 'round'; g.setLineDash([2, 8]); g.beginPath();
  for (const p of v.track ?? []) g.lineTo(...at({ x: p[0], y: p[1] }));
  g.lineTo(...at(v.ship)); g.stroke(); g.setLineDash([]);
  const [x, y] = at(v.ship);
  ring(g, x, y, whistleRange(v) * k, 'rgba(179,55,47,0.35)', 2);
  shape(g, INK, `M${x - 17} ${y + 10} Q${x - 19} ${y - 12} ${x} ${y - 12} Q${x + 19} ${y - 12} ${x + 17} ${y + 10}Z`); shape(g, '#e07a42', `M${x - 13} ${y + 7} Q${x - 14} ${y - 8} ${x} ${y - 8} Q${x + 14} ${y - 8} ${x + 13} ${y + 7}Z`);
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(x, y - 12, 10, Math.PI, 0); g.stroke();
}

function label(g, text, x, y, size, colour) {
  g.font = `${size}px Caprasimo`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(248,230,194,0.85)'; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y);
}

function small(g, text, x, y, colour) {
  g.font = '800 18px Alegreya'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 5; g.strokeStyle = 'rgba(248,230,194,0.85)'; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y);
}
