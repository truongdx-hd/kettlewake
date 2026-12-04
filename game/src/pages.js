// The first page and the last: setting off, and what the almanac says when the voyage is done.
import { FINDS } from './finds.js';
import { WORLDS } from './worlds.js';
import { renown, rankOf, dayNumber } from './voyage.js';
import { plateSvg } from './paint-finds.js';

const first = document.getElementById('title-page'), last = document.getElementById('last-page');

export function openTitle({ canResume, onStart, onResume }) {
  first.innerHTML = `<h1>Kettlewake</h1><p>The suns of the Saucer Reach are going out. Somewhere in the Cold an old flame still burns, and it only wakes for a tune nobody remembers. You have a kettle, a whistle and sixty days.</p>
    <button class="start" data-start>Put the kettle on</button>${canResume ? '<button class="start second" data-resume>Back to the voyage</button>' : ''}
    <div class="keys"><span><kbd>W</kbd> or hold the mouse</span><span>Steam ahead. Steam is water, and so is braking.</span><span><kbd>A</kbd> <kbd>D</kbd> turn, <kbd>S</kbd> brake</span><span>Drift costs nothing but days.</span><span><kbd>Space</kbd></span><span>Whistle. Worlds sing back, and go on the chart.</span><span><kbd>E</kbd></span><span>Land, when slow and close.</span></div>`;
  first.hidden = false;
  first.querySelector('[data-start]').onclick = onStart;
  const resume = first.querySelector('[data-resume]'); if (resume) resume.onclick = onResume;
}
export function closeTitle() { first.hidden = true; }

export function openLastPage(v, onAgain) {
  const lit = v.pilot.lit;
  last.innerHTML = `<div class="last-leaf"><h1>${lit ? 'Every sun caught' : 'The long dusk'}</h1>
    <p>${lit ? `On day ${dayNumber(v)} the Pilot Light roared up gold, and one by one the suns of the Reach remembered how. The almanac names you <b>${rankOf(v)}</b>.` : `The light ran out with ${4 - v.verses.length ? `${4 - v.verses.length} of the four verses unheard` : 'the whole tune in your pocket'}. The log goes to the next crew. The almanac names you <b>${rankOf(v)}</b>.`}</p>
    <div class="sums"><span><b>${renown(v)}</b>renown</span><span><b>${v.found.length}/${FINDS.length}</b>finds</span><span><b>${v.visited.length}/${WORLDS.length}</b>worlds walked</span><span><b>${v.daysLeft}</b>days to spare</span></div>
    <div class="shelf">${FINDS.map((f) => `<div class="${v.found.includes(f.id) ? '' : 'missing'}" title="${v.found.includes(f.id) ? f.title : 'Not found'}">${plateSvg(f.id)}</div>`).join('')}</div>
    <button class="start">Fill it up again</button></div>`;
  last.hidden = false;
  last.querySelector('button').onclick = () => { last.hidden = true; onAgain(); };
}
