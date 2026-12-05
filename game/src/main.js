// Kettlewake: ties the rules, the helm, the window and the paper together, sixty times a second.
import { newVoyage, passTime, feelTheCold, skimComet, callTug } from './voyage.js';
import { fly, berthInReach, speedOf, LANDING_SPEED } from './flight.js';
import { takeTheHelm, readHelm } from './helm.js';
import { prepareSky } from './paint-sky.js';
import { prepareGlobes } from './paint-worlds.js';
import { puffSteam, driftSteam } from './paint-kettle.js';
import { paintSpace, followShip, toScreen, camera } from './space-view.js';
import { blowWhistle, carrySound } from './whistle.js';
import { fitInstruments, readInstruments } from './flight-deck.js';
import { writeShipsLog, openAlmanac } from './logbook.js';
import { paintChart } from './star-chart.js';
import { isLanded, atPilotLight, touchDown, landingKey, walkMate, paintLanding } from './landing.js';
import { openTitle, closeTitle, openLastPage } from './pages.js';
import { keepVoyage, keptVoyage, forgetVoyage } from './voyage-save.js';
import { wakeSound, toggleMute, hissSteam, soundWhistle, soundAnswer, soundBump, soundSplash, soundWaking, playDrift } from './sound.js';

const $ = (id) => document.getElementById(id);
const canvas = $('window'), g = canvas.getContext('2d');
let voyage = newVoyage(), page = 'title', chart = null, time = 0, then = 0, steaming = false, puffDue = 0, trackDue = 0;

function fitWindow() {
  const sharp = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * sharp; canvas.height = innerHeight * sharp;
  g.setTransform(sharp, 0, 0, sharp, 0, 0);
}

function showPage(next) {
  page = next;
  $('flight-deck').hidden = !['flight', 'landed'].includes(page);
  $('ships-log').hidden = page !== 'flight';
  if (page !== 'almanac') $('almanac').hidden = true;
}

function setOff(kept) {
  voyage = kept ?? newVoyage();
  voyage.track ??= [[voyage.ship.x, voyage.ship.y]];
  wakeSound(); closeTitle(); followShip(voyage.ship, 0, innerWidth, innerHeight, true); showPage('flight');
}

function endVoyage() {
  forgetVoyage(); hissSteam(false);
  if (voyage.pilot.lit) soundWaking();
  $('landing-card').hidden = true; showPage('end');
  openLastPage(voyage, () => setOff());
}

function land() {
  const berth = berthInReach(voyage);
  if (!berth || speedOf(voyage.ship) >= LANDING_SPEED) return;
  hissSteam(false); steaming = false; voyage.ship.vx = voyage.ship.vy = 0;
  touchDown(voyage, berth, () => { keepVoyage(voyage); if (voyage.over) endVoyage(); else showPage('flight'); });
  showPage('landed');
}

function tow(why) { callTug(voyage, why); voyage.track.push([voyage.ship.x, voyage.ship.y]); followShip(voyage.ship, 0, innerWidth, innerHeight, true); keepVoyage(voyage); }

function onKey(code) {
  if (code === 'KeyM') return void toggleMute();
  if (page === 'title') { if (code === 'Enter') setOff(); return; }
  if (code === 'Tab' && page === 'almanac') return showPage(isLanded() ? 'landed' : 'flight');
  if (code === 'Tab' && ['flight', 'landed'].includes(page)) { hissSteam(false); chart = openAlmanac(voyage); return showPage('almanac'); }
  if (page === 'landed') return landingKey(code);
  if (page !== 'flight') return;
  if (code === 'Space' && blowWhistle(voyage)) soundWhistle();
  else if (code === 'KeyE') land();
  else if (code === 'KeyT' && voyage.water < 1) tow('The kettle boiled dry');
}

function flyOn(seconds) {
  const told = fly(voyage, readHelm(toScreen(voyage.ship, innerWidth, innerHeight)), seconds);
  steaming = told.steaming; hissSteam(steaming);
  puffDue -= seconds;
  if (steaming && puffDue <= 0) { puffSteam(voyage.ship, 2); puffDue = 0.045; }
  if (told.bump?.spilt) { soundBump(); puffSteam(voyage.ship, 14, 0.3); }
  for (const c of voyage.comets) {
    c.x += c.vx * seconds; c.y += c.vy * seconds;
    if (Math.hypot(c.x - voyage.ship.x, c.y - voyage.ship.y) < c.r + 70 && skimComet(voyage, c)) { soundSplash(); puffSteam(voyage.ship, 10, 0.5); }
  }
  for (const { body, fresh } of carrySound(voyage, seconds)) if (body.name || fresh) soundAnswer(Math.abs(body.x | 0), body.sings);
  trackDue -= seconds;
  if (trackDue <= 0) { voyage.track.push([voyage.ship.x | 0, voyage.ship.y | 0]); trackDue = 0.7; keepVoyage(voyage); }
  passTime(voyage, seconds); feelTheCold(voyage, seconds);
  if (voyage.warmth <= 0) tow('The boiler froze');
  if (voyage.over) endVoyage();
}

function tick(now) {
  const seconds = Math.min(0.04, (now - then) / 1000), w = innerWidth, h = innerHeight; then = now; time += seconds;
  if (page === 'flight') { flyOn(seconds); followShip(voyage.ship, seconds, w, h); }
  if (page === 'title') driftPastTitle(seconds);
  if (page === 'landed') walkMate(seconds);
  if (page === 'end') showTheBurner(seconds);
  driftSteam(seconds); playDrift();
  if (page === 'almanac') paintChart(chart, voyage, 1020, 940, time);
  else if (page === 'landed' && !atPilotLight()) paintLanding(g, w, h, time);
  else paintSpace(g, voyage, w, h, time, steaming || page === 'title');
  if (page === 'flight' || page === 'landed') { readInstruments(voyage, time, page === 'landed'); writeShipsLog(voyage); }
  requestAnimationFrame(tick);
}

/** The last page leaves the left of the window free for the Pilot Light, or for the ship at dusk. */
function showTheBurner(seconds) {
  const at = voyage.pilot.lit ? voyage.pilot : voyage.ship, t = 1 - Math.exp(-seconds * 3);
  camera.zoom += (0.95 * Math.min(innerWidth / 1280, innerHeight / 800) - camera.zoom) * t;
  camera.x += (at.x + (innerWidth * 0.31) / camera.zoom - camera.x) * t; camera.y += (at.y - camera.y) * t;
}

function driftPastTitle(seconds) {
  const s = voyage.ship; s.heading = -0.22; s.x = -60 + Math.sin(time * 0.4) * 26; s.y = 340 + Math.cos(time * 0.5) * 16;
  camera.zoom = 0.82 * Math.min(innerWidth / 1280, innerHeight / 800); camera.x = -330; camera.y = 40;
  if ((puffDue -= seconds) <= 0) { puffSteam(s, 2, 1.6); puffDue = 0.06; }
}

await Promise.all(['40px Caprasimo', '500 20px Alegreya', '800 20px Alegreya'].map((f) => document.fonts.load(f)));
fitWindow(); addEventListener('resize', fitWindow);
prepareSky(); prepareGlobes(); fitInstruments();
takeTheHelm(canvas, onKey);
const kept = keptVoyage();
openTitle({ canResume: !!kept, onStart: () => setOff(), onResume: () => setOff(kept) });
showPage('title');
requestAnimationFrame((now) => { then = now; tick(now); });
