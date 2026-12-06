// The almanac chart: suns and their warmth, charted worlds, the Cold, and the ring where the Pilot Light hides.
import { SUNS, WORLDS } from './worlds.js';
import { has, daysAway, searchRing, sitesLeft, whistleRange } from './voyage.js';
import { paintKettle } from './paint-kettle.js';
import { paintWorld } from './paint-worlds.js';
import { disc, ring, oval, shape, noiseField, layered, canvasOf, INK, CREAM } from './brush.js';

const PAPER = '#223a72', BOUNDS = { x: -3380, y: -2900, w: 6760, h: 6230 };

let paper;
function paintPaper(w, h) {
  if (paper?.width === w) return paper;
  const [canvas, g] = canvasOf(w, h), noise = noiseField(3, 64);
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const n = layered(noise, x / 90, y / 90, 4); if (n > 0.56) { g.fillStyle = `rgba(70,120,165,${(n - 0.56) * 1.5})`; g.fillRect(x, y, 4, 4); } }
  g.strokeStyle = 'rgba(190,225,240,0.13)'; g.lineWidth = 2;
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
  label(g, 'THE COLD', ...at({ x: 1000, y: 2750 }), 25, 'rgba(190,225,240,0.7)'); label(g, 'THE COLD', ...at({ x: -2250, y: -2650 }), 25, 'rgba(190,225,240,0.7)');
  paintSearchRing(g, v, k, at, time);
  for (const s of SUNS) { const [x, y] = at(s); paintRays(g, x, y, s.r * k * 1.9, s.edge); disc(g, x, y, s.r * k * 1.6, s.mid); disc(g, x, y, s.r * k * 1.35, s.core); }
  for (const world of WORLDS) paintChartedWorld(g, v, world, at(world));
  paintTrackAndShip(g, v, at, k);
  for (const world of WORLDS) if (v.charted.includes(world.id)) nameWorld(g, v, world, at(world));
  for (const s of SUNS) { const [x, y] = at(s); label(g, s.name, x, s.id === 'aunt' ? y + s.r * k * 2.6 + 26 : y - s.r * k * 2.6 - 14, 21, '#ffe08a'); }
}

/** Everything outside a sun's warmth is washed blue and snowed on. */
function paintTheCold(g, w, h, k, at) {
  g.fillStyle = 'rgba(20,18,62,0.5)'; g.beginPath(); g.rect(0, 0, w, h);
  for (const s of SUNS) { const [x, y] = at(s); g.moveTo(x + s.heat * k, y); g.arc(x, y, s.heat * k, 0, Math.PI * 2, true); }
  g.fill('evenodd');
  for (const s of SUNS) { const [x, y] = at(s); disc(g, x, y, s.heat * k, `rgba(${s.halo},0.42)`); disc(g, x, y, s.heat * k * 0.62, `rgba(${s.halo},0.38)`); ring(g, x, y, s.heat * k, `rgba(${s.halo},0.9)`, 4); }
  g.strokeStyle = 'rgba(190,225,240,0.5)'; g.lineWidth = 2.5; g.lineCap = 'round';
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
  disc(g, x, y, r, 'rgba(90,190,255,0.2)');
  g.setLineDash([12, 9]); g.lineDashOffset = -time * 8; ring(g, x, y, r, '#8fd8ff', 4); g.setLineDash([]);
  shape(g, '#8fd8ff', `M${x} ${y - 20} Q${x + 14} ${y - 2} ${x + 7} ${y + 9} H${x - 7} Q${x - 14} ${y - 2} ${x} ${y - 20}Z`);
  label(g, v.verses.length === 4 ? 'The Pilot Light' : 'Pilot Light, somewhere here', x, y + 30, 19, '#c5ecff');
}

function paintChartedWorld(g, v, world, [x, y]) {
  if (!v.charted.includes(world.id)) { disc(g, x, y, 17, 'rgba(20,14,50,0.8)'); label(g, '?', x, y + 1, 21, CREAM); return; }
  const size = 32 / world.r;
  g.save(); g.translate(x, y); g.scale(size, size); g.translate(-world.x, -world.y); paintWorld(g, world, 0); g.restore();
}

function nameWorld(g, v, world, [x, y]) {
  const left = sitesLeft(v, world.id);
  if (left.some((f) => f.gift === 'verse')) label(g, '♪', x + 36, y - 22, 38, '#ffcf6a');
  label(g, world.name, x, y + 53, 22, CREAM);
  const days = daysAway(v, world);
  small(g, left.length ? `${days} day${days > 1 ? 's' : ''}${world.spring ? ', water' : ''}` : 'all found', x, y + 75, left.length ? '#ffcf6a' : '#b7e07a');
}

function paintTrackAndShip(g, v, at, k) {
  // The way already steamed: a bold dashed wake over a dark edge, so the route reads even when the page is small.
  const wake = () => { g.beginPath(); for (const p of v.track ?? []) g.lineTo(...at({ x: p[0], y: p[1] })); g.lineTo(...at(v.ship)); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  wake(); g.strokeStyle = 'rgba(34,20,58,0.75)'; g.lineWidth = 11; g.setLineDash([]); g.stroke();
  wake(); g.strokeStyle = '#ffb27a'; g.lineWidth = 6; g.setLineDash([16, 10]); g.stroke(); g.setLineDash([]);
  const [x, y] = at(v.ship);
  ring(g, x, y, whistleRange(v) * k, 'rgba(255,241,214,0.4)', 2);
  g.save(); g.translate(x, y - 6); g.scale(0.62, 0.62); paintKettle(g, { cosy: has(v, 'cosy'), spouts: has(v, 'spout') ? 2 : 1 }); g.restore();
}

function label(g, text, x, y, size, colour) {
  g.font = `${size}px Caprasimo`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(34,20,58,0.85)'; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y);
}

function small(g, text, x, y, colour) {
  g.font = '800 18px Alegreya'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 5; g.strokeStyle = 'rgba(34,20,58,0.85)'; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y);
}
