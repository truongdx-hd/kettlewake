// Standing on a world: its sky, its hills, its landmarks, the kettle at rest and the sites to walk to.
import { canvasOf, disc, oval, shape, glow, mix, noiseField, layered, CREAM, INK } from './brush.js';
import { paintLandmark } from './paint-landmarks.js';
import { paintKettle, paintMate } from './paint-kettle.js';
import { paintPlate } from './paint-finds.js';
import { paintWorld } from './paint-worlds.js';
import { spark } from './paint-sky.js';
import { nearestSun, WORLDS } from './worlds.js';

export const STAGE = { w: 1280, h: 800 };
export const KETTLE_SPOT = { x: 235, y: 600 };
export const SITE_SPOTS = [{ x: 560, y: 560 }, { x: 815, y: 620 }];
const backdrops = new Map();

/** Hills and sky never move, so each world's view is painted once. */
function backdropOf(world) {
  if (backdrops.has(world.id)) return backdrops.get(world.id);
  const [canvas, g] = canvasOf(STAGE.w * 1.5, STAGE.h * 1.5); g.scale(1.5, 1.5);
  paintAir(g, world); paintHills(g, world);
  backdrops.set(world.id, canvas);
  return canvas;
}

function paintAir(g, world) {
  const { w, h } = STAGE, sun = nearestSun(world.x, world.y), [low, mid, high] = world.sky;
  const bands = 9;
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    g.fillStyle = t < 0.5 ? mix(high, mid, t * 2) : mix(mid, low, t * 2 - 1);
    g.beginPath(); g.moveTo(0, h); g.lineTo(0, i * 62 - 40);
    for (let x = 0; x <= w; x += 40) g.lineTo(x, i * 62 - 40 + Math.sin(x / 170 + i * 1.3) * 14);
    g.lineTo(w, h); g.fill();
  }
  for (let i = 0; i < 26; i++) spark(g, (i * 331) % w, (i * 97) % 250, 3 + (i % 5) * 1.6, CREAM);
  const far = Math.hypot(sun.x - world.x, sun.y - world.y), size = Math.max(46, 130 - far / 22), at = { x: 700, y: 190 };
  glow(g, at.x, at.y, size * 3.4, sun.halo, 0.6);
  disc(g, at.x, at.y, size * 1.18, sun.mid); disc(g, at.x, at.y, size, sun.core);
  const next = WORLDS.filter((o) => o !== world).sort((a, b) => Math.hypot(a.x - world.x, a.y - world.y) - Math.hypot(b.x - world.x, b.y - world.y))[0];
  g.save(); g.translate(395, 170); g.scale(0.52, 0.52); g.translate(-next.x, -next.y); paintWorld(g, next, 2); g.restore();
}

function paintHills(g, world) {
  const { w, h } = STAGE, [ground, patch, light, dark] = world.colours, noise = noiseField(world.r, 64);
  const layers = [
    { y: 420, sway: 70, fill: mix(world.sky[1], patch, 0.42), scale: 0.95, step: 150, rim: mix(world.sky[0], patch, 0.2) },
    { y: 500, sway: 60, fill: mix(world.sky[1], patch, 0.78), scale: 1.75, step: 250, rim: mix(light, patch, 0.4) },
    { y: 585, sway: 34, fill: ground, scale: 0, rim: light },
    { y: 690, sway: 30, fill: mix(ground, dark, 0.6), scale: 0, rim: mix(ground, light, 0.3) },
  ];
  layers.forEach((l, n) => {
    const top = (x) => l.y - layered(noise, x / 260 + n * 7, n * 3.1, 3) * l.sway * 2 + l.sway;
    if (l.scale) for (let x = 40 + n * 90, i = n; x < w; x += l.step, i++) {
      g.save(); g.translate(x, top(x) + 8); g.rotate(Math.sin(x) * 0.05); g.scale(l.scale, l.scale); g.globalAlpha = n ? 1 : 0.72;
      paintLandmark(g, world, i); g.restore();
    }
    for (const [lift, fill] of [[0, l.rim], [9, l.fill]]) {
      g.fillStyle = fill; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 10) g.lineTo(x, top(x) + lift);
      g.lineTo(w, h); g.fill();
    }
    for (let i = 0; n > 1 && i < 46; i++) { const x = (i * 197 + n * 60) % w, y = top(x) + 24 + ((i * 53) % 120); oval(g, x, y, 10 + (i % 5) * 9, 3 + (i % 3), i % 2 ? mix(l.fill, light, 0.35) : mix(l.fill, dark, 0.35)); }
  });
}

/** scene: {world, sites:[{find, done}], hover, mate:{x,y,step,carrying}, time, look} */
export function paintSurface(g, scene) {
  g.drawImage(backdropOf(scene.world), 0, 0, STAGE.w, STAGE.h);
  const { x, y } = KETTLE_SPOT;
  oval(g, x, y + 62, 128, 17, 'rgba(43,21,51,0.4)');
  for (let i = 0; i < 6; i++) { const t = (scene.time * 0.22 + i / 6) % 1; disc(g, x - 132 - t * 46 + Math.sin(t * 5 + i) * 9, y - 72 - t * 190, 9 + t * 32, `rgba(255,246,232,${0.95 * (1 - t)})`); }
  g.save(); g.translate(x, y); g.scale(1.6, 1.6); paintKettle(g, scene.look); g.restore();
  scene.sites.forEach((site, i) => paintSite(g, SITE_SPOTS[i], site, scene.hover === i, scene.time));
  g.save(); g.translate(scene.mate.x, scene.mate.y); oval(g, 0, 2, 22, 5, 'rgba(43,21,51,0.4)'); g.scale(1.25, 1.25); paintMate(g, scene.mate.step, scene.mate.carrying); g.restore();
}

function paintSite(g, spot, site, hover, time) {
  const { x, y } = spot, lift = hover ? 8 : Math.sin(time * 2 + x) * 3;
  oval(g, x, y + 6, 62, 14, 'rgba(43,21,51,0.35)');
  if (site.done) { shape(g, INK, `M${x - 3} ${y + 4} V${y - 62} H${x + 3} V${y + 4}Z`); shape(g, '#e0563f', `M${x + 3} ${y - 62} L${x + 46} ${y - 48} L${x + 3} ${y - 33}Z`); return; }
  glow(g, x, y - 60, hover ? 150 : 115, '255,236,170', 0.75);
  shape(g, 'rgba(255,241,214,0.28)', `M${x - 50} ${y + 6} L${x - 22} ${y - 150} H${x + 22} L${x + 50} ${y + 6}Z`);
  disc(g, x, y - 66 - lift, 55, INK); disc(g, x, y - 66 - lift, 50, CREAM);
  paintPlate(g, site.find.id, x, y - 66 - lift, 78);
}
