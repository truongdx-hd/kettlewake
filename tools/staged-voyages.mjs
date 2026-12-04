// Voyages part-way through, built only with the game's own rules, so every picture is a state a player can reach.
import { newVoyage, landOn, visitSite, fillKettle, chart, passTime } from '../game/src/voyage.js';
import { worldById } from '../game/src/worlds.js';
import { findById } from '../game/src/finds.js';

/** Walk a list of finds in order, landing on each world and topping up where there is a spring. */
export function voyageAfter(findIds, seed = 7) {
  const v = newVoyage(seed); v.track = [[v.ship.x, v.ship.y]];
  let last = null;
  for (const id of findIds) {
    const world = worldById(findById(id).world);
    if (world !== last) {
      const days = last ? Math.hypot(world.x - last.x, world.y - last.y) / 1000 : 0.4;
      passTime(v, days * 4); v.track.push([world.x + 150, world.y - 60]); landOn(v, world.id); last = world;
      if (world.spring) fillKettle(v, world.id);
    }
    if (!visitSite(v, id)) throw new Error(`no time for ${id}`);
  }
  v.ship = { ...v.ship, x: last.x + 150, y: last.y - 60 };
  return v;
}
export { chart };
