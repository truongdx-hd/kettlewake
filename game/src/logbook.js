// Everything written on paper: the running log, the almanac spread and the card for a new find.
import { FINDS, findById } from './finds.js';
import { worldById, WORLDS } from './worlds.js';
import { renown } from './voyage.js';
import { plateSvg } from './paint-finds.js';

const $ = (id) => document.getElementById(id);

function entryHtml(entry, fresh) {
  if (entry.tug) {
    return `<article class="entry ${fresh ? 'fresh' : ''}">${plateSvg('tug')}<div><h3>Towed to ${entry.sun}</h3><p>Day ${entry.day}. ${entry.tug}. <em>6 days lost</em></p></div></article>`;
  }
  const find = findById(entry.find);
  return `<article class="entry ${fresh ? 'fresh' : ''}">${plateSvg(find.id)}<div><h3>${find.title}</h3><p>Day ${entry.day}, ${worldById(find.world).name}. <em>${find.gift ? find.effect : `+${find.renown} renown`}</em></p></div></article>`;
}

let shown = '';
export function writeShipsLog(v) {
  const key = `${v.seed}:${v.log.length}:${v.charted.length}`;
  if (key === shown) return;
  const fresh = shown.split(':')[1] !== String(v.log.length);
  shown = key;
  const last = v.log.slice(-4).reverse();
  $('ships-log').innerHTML = `<h2>Ship's log <span>${v.found.length} of ${FINDS.length}</span></h2>` +
    (last.map((e, i) => entryHtml(e, fresh && !i)).join('') || '<p class="empty-log">Day 1. Boiler lit, lid down, nothing found yet. Nettlewick is close by and has fresh water.</p>');
}

export function openAlmanac(v) {
  $('almanac').innerHTML = `<canvas id="chart" width="1020" height="940"></canvas><div class="leaf"><h2>Found so far</h2>
    <p class="tally">${v.found.length} of ${FINDS.length} finds, ${v.visited.length} of ${WORLDS.length} worlds, renown ${renown(v)}</p>
    <div class="entries">${[...v.log].reverse().map((e) => entryHtml(e)).join('') || '<p>The pages are still blank.</p>'}</div><p><kbd>Tab</kbd> back to the helm</p></div>`;
  $('almanac').hidden = false;
  return $('chart').getContext('2d');
}

export function showFind(find, day, onKeep) {
  const card = $('find-card');
  card.innerHTML = `<div class="when"><span>${worldById(find.world).name}</span><span>Day ${day}</span></div><div class="burst">${plateSvg(find.id)}</div><h2>${find.title}</h2><p>${find.note}</p>
    <div class="effect">${find.gift ? find.effect : `+${find.renown} renown`}</div><button>Write it in the log <kbd>Enter</kbd></button>`;
  card.hidden = false;
  card.querySelector('button').onclick = onKeep;
}
