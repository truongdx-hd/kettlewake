// Time on the ground: choosing sites, walking to them, filling the kettle, and playing the tune at the Pilot Light.
import { findsOn } from './finds.js';
import { visitSite, fillKettle, landOn, dayNumber, playTune, NOTES, has } from './voyage.js';
import { paintSurface, STAGE, KETTLE_SPOT, SITE_SPOTS } from './paint-surface.js';
import { showFind } from './logbook.js';
import { plateSvg } from './paint-finds.js';
import { soundFind, soundSplash, soundNote } from './sound.js';

const card = document.getElementById('landing-card'), findCard = document.getElementById('find-card');
const HOME = { x: KETTLE_SPOT.x + 130, y: KETTLE_SPOT.y + 68 };
let stay = null;

export const isLanded = () => stay !== null;
export const atPilotLight = () => stay !== null && !stay.world;

export function touchDown(v, body, onLeave) {
  const world = body === v.pilot ? null : body;
  if (world) landOn(v, world.id);
  stay = { v, world, onLeave, hover: -1, mate: { ...HOME, step: 0, carrying: false }, errand: null, reading: false, notes: [], reply: '' };
  card.hidden = false;
  writeCard();
}

function writeCard() {
  const { v, world } = stay;
  if (!world) return writeTuneCard();
  const sites = findsOn(world.id).map((f, i) => {
    const done = v.found.includes(f.id), dear = f.days > v.daysLeft;
    return `<button class="site ${f.gift === 'verse' && !done ? 'song' : ''}" data-site="${i}" ${done || dear ? 'disabled' : ''}>${plateSvg(f.id)}<div><h3>${f.site}</h3><p>${done ? f.title : `<kbd>${i + 1}</kbd> Walk there, <b>${f.days} day${f.days > 1 ? 's' : ''}</b>${f.gift === 'verse' ? '. Something is singing' : ''}`}</p></div></button>`;
  }).join('');
  const full = v.water >= v.basin;
  card.innerHTML = `<h2>${world.name}</h2><p>${world.hail}</p>${sites}
    ${world.spring ? `<button class="deed" data-fill ${full ? 'disabled' : ''}><span><kbd>F</kbd> ${full ? 'Kettle is full' : 'Fill the kettle'}</span><span>${full ? '' : '1 day'}</span></button>` : '<p>No spring here. The kettle leaves with what it has.</p>'}
    <button class="deed leave" data-leave><span><kbd>L</kbd> Lift off</span><span>${Math.round(v.water)} cups aboard</span></button>`;
  card.querySelectorAll('[data-site]').forEach((b) => { b.onclick = () => sendMate(+b.dataset.site); b.onmouseenter = () => { if (stay) stay.hover = +b.dataset.site; }; b.onmouseleave = () => { if (stay) stay.hover = -1; }; });
  if (world.spring) card.querySelector('[data-fill]').onclick = fill;
  card.querySelector('[data-leave]').onclick = liftOff;
}

function writeTuneCard() {
  const { v, notes, reply } = stay;
  card.innerHTML = `<h2>The Pilot Light</h2><p>${reply || 'The first flame, turned down low. Whistle the Waking Tune and every sun will catch.'}</p>
    <p><b>What the log says</b></p><div class="played">${v.tune.map((p, i) => `<i class="${v.verses.includes(i) ? 'on' : ''}">${v.verses.includes(i) ? NOTES[p] : '?'}</i>`).join('')}</div>
    <p><b>What you whistle</b></p><div class="played">${[0, 1, 2, 3].map((i) => `<i class="${notes[i] != null ? 'on' : ''}">${notes[i] != null ? NOTES[notes[i]] : ''}</i>`).join('')}</div>
    <div class="pitches">${NOTES.map((n, i) => `<button data-pitch="${i}"><kbd>${i + 1}</kbd> ${n}</button>`).join('')}</div>
    <button class="deed leave" data-leave><span><kbd>L</kbd> Lift off</span><span>A wrong tune costs a day</span></button>`;
  card.querySelectorAll('[data-pitch]').forEach((b) => { b.onclick = () => whistleNote(+b.dataset.pitch); });
  card.querySelector('[data-leave]').onclick = liftOff;
}

function whistleNote(pitch) {
  const { v, notes } = stay;
  soundNote(pitch); notes.push(pitch);
  if (notes.length === 4) {
    const right = playTune(v, notes);
    if (right === 4) return liftOff();
    stay.reply = `The flame leans in, then settles. ${right} of 4 notes were right.`; stay.notes = [];
  }
  writeCard();
}

function sendMate(i) {
  const { v, world, errand, reading } = stay, find = findsOn(world.id)[i];
  if (errand || reading || !find || v.found.includes(find.id) || find.days > v.daysLeft) return;
  stay.errand = { find, to: { x: SITE_SPOTS[i].x - 70, y: SITE_SPOTS[i].y + 10 }, back: false };
}

function fill() { if (!stay.errand && fillKettle(stay.v, stay.world.id)) { soundSplash(); writeCard(); } }

export function liftOff() {
  if (!stay || stay.reading || stay.errand) return;
  const { onLeave } = stay; stay = null; card.hidden = true; onLeave();
}

export function landingKey(code) {
  const digit = /^(?:Digit|Numpad)([1-4])$/.exec(code);
  if (stay.reading) { if (['Enter', 'NumpadEnter', 'Space', 'KeyE'].includes(code)) keepFind(); }
  else if (code === 'KeyL') liftOff();
  else if (digit && stay.world) sendMate(digit[1] - 1);
  else if (digit) whistleNote(digit[1] - 1);
  else if (code === 'KeyF' && stay.world?.spring) fill();
}

function keepFind() { stay.reading = false; findCard.hidden = true; stay.errand = { to: HOME, back: true }; writeCard(); }

export function walkMate(seconds) {
  const { mate, errand, v } = stay;
  if (!errand || stay.reading) return;
  const dx = errand.to.x - mate.x, dy = errand.to.y - mate.y, d = Math.hypot(dx, dy), stride = 330 * seconds;
  mate.step += seconds;
  if (d > stride) { mate.x += (dx / d) * stride; mate.y += (dy / d) * stride; return; }
  Object.assign(mate, errand.to, { step: 0 });
  stay.errand = null;
  if (errand.back) { mate.carrying = false; return; }
  const day = dayNumber(v), find = visitSite(v, errand.find.id);
  mate.carrying = true; stay.reading = true;
  soundFind(); showFind(v, find, day, keepFind); writeCard();
}

/** The surface is composed for 1280 by 800 and scaled to cover any window. */
export function paintLanding(g, w, h, time) {
  const k = Math.max(w / STAGE.w, h / STAGE.h), { v, world, mate, hover } = stay;
  g.save(); g.translate((w - STAGE.w * k) / 2, (h - STAGE.h * k) / 2); g.scale(k, k);
  paintSurface(g, { world, mate, hover, time, look: { cosy: has(v, 'cosy'), spouts: has(v, 'spout') ? 2 : 1 }, sites: findsOn(world.id).map((find) => ({ find, done: v.found.includes(find.id) })) });
  g.restore();
}
