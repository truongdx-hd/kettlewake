// The instruments: the day, the Waking Tune so far, water in the kettle, warmth in the boiler and what to do next.
import { dayNumber, chillAt } from './voyage.js';
import { nearestSun } from './worlds.js';
import { whistle } from './whistle.js';
import { berthInReach, speedOf, LANDING_SPEED } from './flight.js';

const deck = document.getElementById('flight-deck');
const KETTLE = 'M22 78 Q10 78 10 64 Q8 34 30 26 Q34 20 50 20 Q66 20 70 26 Q92 34 90 64 Q90 78 78 78Z';

export function fitInstruments() {
  deck.innerHTML = `
    <div class="day-plate"><b data-days></b><div><h2 data-where></h2><p data-day></p></div></div>
    <div class="tune-plate"><h3>Waking Tune</h3><div class="staff" data-staff></div></div>
    <div class="gauges"><svg viewBox="0 0 112 90"><defs><clipPath id="belly"><path d="${KETTLE}"/></clipPath></defs>
      <path d="M26 30 Q24 4 50 4 Q76 4 74 30" fill="none" stroke="#f4d9b0" stroke-width="7"/><path d="M86 58 Q98 54 100 36 L110 32" fill="none" stroke="#e07a42" stroke-width="10" stroke-linejoin="round"/>
      <path d="${KETTLE}" fill="#5a3350"/><g clip-path="url(#belly)"><path data-water fill="#56c3cf" d=""/><path data-foam fill="none" stroke="#d9fbf5" stroke-width="3" d=""/></g><path d="${KETTLE}" fill="none" stroke="#e07a42" stroke-width="5"/></svg>
      <div class="gauge-words"><div data-water-box><b data-cups></b><span>cups of water</span></div><div data-heat-box style="margin-top:.5rem"><span data-heat-word></span><div class="heat" data-heat><i></i></div></div></div></div>
    <div class="prompt" data-prompt></div>`;
}

const part = (name) => deck.querySelector(`[data-${name}]`);
const put = (name, html) => { const el = part(name); if (el.dataset.now !== html) { el.innerHTML = html; el.dataset.now = html; } };

export function staffHtml(v) {
  return v.tune.map((pitch, i) => (v.verses.includes(i) ? `<i class="known" style="--pitch:${pitch}"></i>` : '<i>?</i>')).join('');
}

export function readInstruments(v, time, landed) {
  const s = v.ship, sun = nearestSun(s.x, s.y), chill = chillAt(v, s.x, s.y);
  put('days', String(v.daysLeft)); put('where', chill < 0 ? `Near ${sun.name}` : 'Out in the Cold'); put('day', `days of light left. Day ${dayNumber(v)}`);
  put('staff', staffHtml(v));
  put('cups', `${Math.round(v.water)}<small style="font-size:.5em"> / ${v.basin}</small>`);
  part('water-box').className = v.water < 25 ? 'low' : '';
  const y = 78 - (v.water / v.basin) * 56, tilt = Math.sin(time * 2.4) * 2.4;
  part('water').setAttribute('d', `M0 90 V${y + tilt} Q25 ${y - 4} 50 ${y} T100 ${y - tilt} V90Z`);
  part('foam').setAttribute('d', `M0 ${y + tilt} Q25 ${y - 4} 50 ${y} T100 ${y - tilt}`);
  put('heat-word', v.warmth < 30 ? 'Boiler freezing' : chill < 0 ? 'Boiler warming' : 'Boiler cooling');
  part('heat').className = `heat ${v.warmth < 30 ? 'cold' : ''}`; part('heat').firstElementChild.style.width = `${v.warmth}%`;
  const [text, loud] = landed ? ['', false] : adviceFor(v);
  deck.classList.toggle('landed', landed);
  put('prompt', text); part('prompt').className = `prompt ${loud ? '' : 'quiet'}`; part('prompt').hidden = !text;
}

function adviceFor(v) {
  const berth = berthInReach(v);
  const answer = whoAnswered(v);
  if (answer && !(berth && speedOf(v.ship) < LANDING_SPEED)) return [answer, true];
  if (berth) return speedOf(v.ship) < LANDING_SPEED ? [`<kbd>E</kbd> Land on ${berth.name ?? 'the Pilot Light'}`, true] : ['Too fast to land. Hold <kbd>S</kbd> to brake', true];
  if (v.water < 1) return ['Out of water. <kbd>T</kbd> whistle for a tug, 6 days', true];
  return ['<kbd>W</kbd> steam <kbd>A</kbd> <kbd>D</kbd> turn <kbd>S</kbd> brake <kbd>Space</kbd> whistle <kbd>Tab</kbd> almanac', false];
}

/** What the last whistle learned, said in one line while the answers are still in the air. */
function whoAnswered(v) {
  const heard = whistle.answers;
  if (!heard.length) return '';
  if (heard.some((a) => a.body === v.pilot)) return 'A low blue hum. The Pilot Light answered';
  const singer = heard.find((a) => a.sings), fresh = heard.filter((a) => a.fresh).length;
  if (singer) return `♪ ${singer.body.name} is singing. A verse is hidden there`;
  return fresh ? `${fresh} new world${fresh > 1 ? 's' : ''} on the chart` : `${heard.length} world${heard.length > 1 ? 's' : ''} answered, all charted already`;
}
