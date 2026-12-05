// The view out of the window: camera, sky, worlds, the dotted course ahead and the name plates.
import { SUNS, WORLDS } from './worlds.js';
import { has, daysAway, sitesLeft, chillAt } from './voyage.js';
import { courseAhead, ringOf, speedOf, LANDING_SPEED } from './flight.js';
import { paintSky, paintFrost } from './paint-sky.js';
import { paintSun, paintWorld, paintUncharted, paintComet, paintPilotLight } from './paint-worlds.js';
import { paintShip, paintSteam } from './paint-kettle.js';
import { paintSound } from './whistle.js';
import { disc, ring, INK, CREAM } from './brush.js';

export const camera = { x: 0, y: 0, zoom: 0.8 };

/** Look a little ahead of the ship and pull back as she gathers speed. */
export function followShip(ship, seconds, w, h, snap = false) {
  const t = snap ? 1 : 1 - Math.exp(-seconds * 2.2), speed = speedOf(ship), fit = Math.min(w / 1280, h / 800);
  camera.zoom += ((0.78 - Math.min(speed / 430, 1) * 0.14) * fit - camera.zoom) * t;
  camera.x += (ship.x + ship.vx * 0.55 + 90 - camera.x) * t;
  camera.y += (ship.y + ship.vy * 0.45 - camera.y) * t;
}
export const toScreen = (p, w, h) => ({ x: (p.x - camera.x) * camera.zoom + w / 2, y: (p.y - camera.y) * camera.zoom + h / 2 });

export function paintSpace(g, v, w, h, time, steaming) {
  paintSky(g, w, h, camera, time);
  g.save(); g.translate(w / 2, h / 2); g.scale(camera.zoom, camera.zoom); g.translate(-camera.x, -camera.y);
  const near = (b, reach) => Math.abs(b.x - camera.x) < w / 2 / camera.zoom + reach && Math.abs(b.y - camera.y) < h / 2 / camera.zoom + reach;
  SUNS.filter((s) => near(s, s.heat)).forEach((s) => paintSun(g, s, time));
  for (const c of v.comets) if (near(c, 400)) paintComet(g, c, time);
  for (const world of WORLDS.filter((b) => near(b, 260))) {
    if (v.charted.includes(world.id)) { paintBerthRing(g, v, world); paintWorld(g, world, time); } else paintUncharted(g, world, time);
  }
  if (v.pilot.seen && near(v.pilot, 800)) { paintBerthRing(g, v, v.pilot); paintPilotLight(g, v.pilot, time); }
  paintCourse(g, v);
  paintSound(g, v);
  paintSteam(g);
  paintShip(g, v.ship, { steaming, cosy: has(v, 'cosy'), spouts: has(v, 'spout') ? 2 : 1, wobble: steaming ? Math.abs(Math.sin(time * 30)) * 4 : 0 });
  for (const world of WORLDS) if (near(world, 100) && v.charted.includes(world.id)) paintNamePlate(g, v, world);
  g.restore();
  paintFrost(g, w, h, chillAt(v, v.ship.x, v.ship.y) > 0 ? (75 - v.warmth) / 75 : 0);
}

function paintBerthRing(g, v, body) {
  const d = Math.hypot(body.x - v.ship.x, body.y - v.ship.y), r = ringOf(body), inside = d < r;
  if (d > r * 3.5) return;
  g.save(); g.setLineDash([16, 14]); g.lineCap = 'round';
  ring(g, body.x, body.y, r, inside ? (speedOf(v.ship) < LANDING_SPEED ? '#b7e07a' : '#ff8f6b') : 'rgba(255,241,214,0.4)', inside ? 7 : 4); g.restore();
}

function paintCourse(g, v) {
  const dots = courseAhead(v.ship);
  dots.forEach((p, i) => { if (i > 5 && i % 3 === 0) disc(g, p.x, p.y, 6.5 - i * 0.055, `rgba(255,224,138,${1 - (i / 80) * 0.75})`); });
  const end = dots.at(-1);
  if (end?.hit) { ring(g, end.x, end.y, 18, '#ff8f6b', 6); }
}

function paintNamePlate(g, v, world) {
  const left = sitesLeft(v, world.id).length, y = world.y + world.r + 62;
  g.font = '34px Caprasimo'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const song = sitesLeft(v, world.id).some((f) => f.gift === 'verse'), text = (song ? '♪ ' : '') + world.name, width = g.measureText(text).width + 40;
  g.fillStyle = INK; g.beginPath(); g.roundRect(world.x - width / 2, y - 27, width, 54, 18); g.fill();
  g.fillStyle = song ? '#ffcf6a' : CREAM; g.fillText(text, world.x, y + 1);
  g.font = '800 25px Alegreya';
  const under = `${left ? `${left} site${left > 1 ? 's' : ''}` : 'all found'}${world.spring ? ', water' : ''}`;
  g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(under, world.x, y + 45); g.fillStyle = left ? '#ffcf6a' : '#b7e07a'; g.fillText(under, world.x, y + 45);
}
