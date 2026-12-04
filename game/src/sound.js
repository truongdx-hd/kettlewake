// Everything heard aboard: hissing steam, the whistle, each world's answer and a slow tune under it all.
const SCALE = [261.6, 311.1, 392, 466.2];
const DRIFT = [[130.8, 196, 311.1], [116.5, 174.6, 293.7], [103.8, 155.6, 261.6], [98, 146.8, 246.9]];
let air, master, steam, muted = false, bar = 0, nextBar = 0;

export function wakeSound() {
  if (air) return void air.resume();
  air = new AudioContext();
  master = air.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(air.destination);
  const hiss = air.createBufferSource(), buffer = air.createBuffer(1, air.sampleRate * 2, air.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  hiss.buffer = buffer; hiss.loop = true;
  const band = air.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 1500; band.Q.value = 0.6;
  steam = air.createGain(); steam.gain.value = 0; hiss.connect(band).connect(steam).connect(master); hiss.start();
}

export function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }
export function hissSteam(on) { if (air) steam.gain.setTargetAtTime(on ? 0.16 : 0, air.currentTime, 0.08); }

function tone(freq, { at = 0, length = 0.5, type = 'sine', loud = 0.2, slideTo = freq } = {}) {
  if (!air) return;
  const t = air.currentTime + at, osc = air.createOscillator(), vol = air.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t); osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  vol.gain.setValueAtTime(0.0001, t); vol.gain.exponentialRampToValueAtTime(loud, t + 0.03); vol.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(vol).connect(master); osc.start(t); osc.stop(t + length + 0.05);
}

export function soundWhistle() { tone(620, { length: 0.7, slideTo: 1180, loud: 0.16 }); tone(930, { length: 0.7, slideTo: 1770, loud: 0.07, type: 'triangle' }); }
export function soundAnswer(seed, sings) { const root = SCALE[seed % 4]; [0, 0.16, 0.32].forEach((at, i) => tone(root * [1, 1.5, 2][(i + seed) % 3] * (sings ? 2 : 1), { at, length: 0.9, type: 'triangle', loud: 0.15 })); }
export function soundNote(pitch) { tone(SCALE[pitch] * 2, { length: 0.6, type: 'triangle', loud: 0.3 }); }
export function soundFind() { [0, 1, 2, 3, 2, 3].forEach((n, i) => tone(SCALE[n] * 2, { at: i * 0.11, length: 0.8, type: 'triangle', loud: 0.18 })); }
export function soundBump() { tone(150, { length: 0.35, slideTo: 50, type: 'square', loud: 0.22 }); }
export function soundSplash() { [900, 1200, 700, 1400].forEach((f, i) => tone(f, { at: i * 0.05, length: 0.16, slideTo: f * 0.6, loud: 0.12 })); }
export function soundWaking() { for (let i = 0; i < 12; i++) tone(SCALE[i % 4] * (1 + ((i / 4) | 0)), { at: i * 0.17, length: 2.4, type: 'triangle', loud: 0.16 }); }

/** Keep the slow drifting chords going a bar at a time. */
export function playDrift() {
  if (!air || air.currentTime < nextBar) return;
  nextBar = air.currentTime + 5.5;
  DRIFT[bar % 4].forEach((f, i) => tone(f, { at: i * 0.5, length: 6, type: 'sine', loud: 0.07 }));
  tone(SCALE[(bar * 3) % 4] * 2, { at: 2.2, length: 2, loud: 0.035 }); tone(SCALE[(bar * 5 + 1) % 4] * 2, { at: 3.6, length: 2, loud: 0.03 });
  bar++;
}
