// What stands on each world. Every landmark grows up from (0,0), about a hundred units tall,
// so the same drawing serves the rim of a planet seen from space and the horizon seen on foot.
import { disc, oval, shape, stroke, glow, mix, INK } from './brush.js';

const GLOW = '#ffe08a';

const LANDMARKS = {
  nettle(g, [ground, patch, light, dark], i) {
    if (i % 3 === 1) return cottage(g, '#f6e3c0', '#c9503f');
    stroke(g, dark, 7, 'M0 4 Q4 -50 0 -100');
    for (let k = 0; k < 5; k++) {
      const y = -18 - k * 17, w = 34 - k * 5;
      shape(g, k % 2 ? light : mix(ground, light, 0.4), `M0 ${y} L${w * 0.45} ${y - 16} L${w} ${y - 10} L${w * 0.8} ${y + 2} L${w * 0.4} ${y + 6}Z`);
      shape(g, k % 2 ? ground : patch, `M0 ${y} L${-w * 0.45} ${y - 16} L${-w} ${y - 10} L${-w * 0.8} ${y + 2} L${-w * 0.4} ${y + 6}Z`);
    }
    disc(g, 0, -102, 7, '#f2a0b8');
  },
  lighthouse(g, c, i) {
    if (i % 3) { // a whale's tail, or a rowing boat
      if (i % 3 === 1) { shape(g, c[3], 'M-9 6 Q-6 -20 -4 -34 Q-30 -34 -42 -56 Q-16 -60 0 -44 Q16 -60 42 -56 Q30 -34 4 -34 Q6 -20 9 6Z'); return; }
      shape(g, '#c9503f', 'M-30 -14 L30 -14 L20 4 L-20 4Z'); stroke(g, '#f6e3c0', 4, 'M0 -14 V-54'); shape(g, '#fff1d6', 'M3 -54 L26 -22 L3 -22Z'); return;
    }
    shape(g, '#fff1d6', 'M-17 4 L-11 -78 H11 L17 4Z');
    shape(g, '#e0563f', 'M-15.5 -16 L-13.8 -36 H13.8 L15.5 -16Z M-12.6 -54 L-11.4 -70 H11.4 L12.6 -54Z');
    shape(g, INK, 'M-14 -78 H14 V-82 H-14Z M-10 -97 L0 -110 L10 -97Z');
    glow(g, 0, -90, 46, '255,224,138', 0.75);
    shape(g, GLOW, 'M-8 -82 H8 V-97 H-8Z');
  },
  bell(g, [ground, patch, light, dark], i) {
    g.save(); g.rotate([0.16, -0.28, 0.05][i % 3]); const s = [1, 0.62, 0.8][i % 3]; g.scale(s, s);
    shape(g, '#a8683a', 'M-46 12 Q-34 -8 -32 -46 Q-28 -84 0 -86 Q28 -84 32 -46 Q34 -8 46 12Z');
    shape(g, '#f0b552', 'M-46 12 Q-34 -8 -32 -46 Q-28 -84 0 -86 Q8 -84 6 -50 Q4 -10 10 12Z');
    stroke(g, '#8a4a35', 5, 'M-37 -14 Q0 -6 37 -14 M-31 -54 Q0 -48 31 -54');
    stroke(g, '#f0b552', 7, 'M-9 -90 Q-9 -104 0 -104 Q9 -104 9 -90');
    g.restore();
  },
  lantern(g, c, i) {
    const h = [94, 62, 78][i % 3];
    stroke(g, c[3], 7, `M0 4 V${-h} Q0 ${-h - 16} 18 ${-h - 14}`);
    glow(g, 20, -h + 8, 52, '255,207,106', 0.8);
    shape(g, '#ffcf6a', `M9 ${-h} H31 L27 ${-h + 24} H13Z`);
    shape(g, c[3], `M6 ${-h} L20 ${-h - 12} L34 ${-h}Z M12 ${-h + 24} H28 V${-h + 28} H12Z`);
    disc(g, 20, -h + 12, 5, '#fffbe6');
  },
  gear(g, [ground, patch, light, dark], i) {
    const r = [48, 30, 38][i % 3], teeth = 10;
    g.save(); g.translate(0, -r * 0.62); g.rotate(i);
    g.fillStyle = patch; g.beginPath();
    for (let k = 0; k < teeth * 4; k++) { const a = (k / (teeth * 4)) * Math.PI * 2, d = k % 4 < 2 ? r : r * 0.78; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
    g.fill();
    disc(g, 0, 0, r * 0.6, mix(patch, '#ffd28a', 0.45)); disc(g, 0, 0, r * 0.22, dark);
    g.restore();
    for (const x of [-r * 0.6, 0, r * 0.6]) oval(g, x, 2, r * 0.42, 9, light);
    if (i % 3 === 0) { stroke(g, dark, 4, 'M0 -78 V-96'); disc(g, 0, -100, 9, '#f2a0b8'); disc(g, 0, -100, 3.5, GLOW); }
  },
  volcano(g, [ground, patch, light, dark], i) {
    const s = [1, 0.6, 0.78][i % 3]; g.save(); g.scale(s, s);
    for (const [x, y, r] of [[4, -84, 13], [18, -102, 17], [38, -120, 21]]) disc(g, x, y, r, '#e8c7b8');
    shape(g, mix(ground, '#c9485a', 0.4), 'M-60 6 L-16 -70 H16 L60 6Z');
    shape(g, dark, 'M8 -70 H16 L60 6 H22Z');
    shape(g, light, 'M-16 -70 H16 L10 -50 L6 -62 L0 -30 L-5 -58 L-10 -46Z');
    g.restore();
  },
  spindle(g, [ground, patch, light, dark], i) {
    const h = [100, 66, 82][i % 3];
    stroke(g, dark, 6, `M0 6 V${-h}`);
    shape(g, light, `M0 ${-h + 8} Q24 ${-h * 0.55} 0 -12 Q-24 ${-h * 0.55} 0 ${-h + 8}Z`);
    for (let k = 1; k < 6; k++) stroke(g, k % 2 ? '#fff1d6' : patch, 2.5, `M-12 ${-12 - k * h * 0.13} Q0 ${-6 - k * h * 0.13} 12 ${-12 - k * h * 0.13}`);
    disc(g, 0, -h, 6, GLOW);
  },
  thimble(g, [ground, patch, light, dark], i) {
    const s = [1, 0.62, 0.8][i % 3]; g.save(); g.scale(s, s);
    shape(g, patch, 'M-32 5 L-24 -66 Q0 -92 24 -66 L32 5Z');
    shape(g, light, 'M-32 5 L-24 -66 Q-12 -82 2 -80 L4 5Z');
    for (let y = -60; y < -14; y += 14) for (let x = -14; x <= 14; x += 14) disc(g, x, y, 3.4, dark);
    shape(g, '#d9a05a', 'M-33 5 L-31.5 -8 H31.5 L33 5Z');
    g.restore();
  },
  crystal(g, [ground, patch, light, dark], i) {
    const h = [100, 64, 80][i % 3];
    shape(g, patch, `M-10 4 L-34 ${-h * 0.5} L-22 ${-h * 0.62} L4 4Z`);
    shape(g, dark, `M-2 4 L-12 ${-h * 0.8} L2 ${-h} L16 ${-h * 0.76} L14 4Z`);
    shape(g, light, `M-2 4 L-12 ${-h * 0.8} L2 ${-h} L3 4Z`);
    shape(g, '#d9f5f5', `M8 4 L30 ${-h * 0.42} L38 ${-h * 0.3} L24 4Z`);
  },
  pine(g, [ground, patch, light, dark], i) {
    const h = [104, 70, 86][i % 3];
    stroke(g, '#4a3a4c', 7, `M0 6 V${-h * 0.4}`);
    for (let k = 0; k < 3; k++) {
      const y = -h * (0.16 + k * 0.24), w = 30 - k * 7, up = h * 0.38;
      shape(g, dark, `M0 ${y - up} L${w} ${y} L0 ${y - 5}Z`);
      shape(g, '#ffffff', `M0 ${y - up} L${-w} ${y} L0 ${y - 5}Z`);
    }
    if (i % 4 === 2) { disc(g, 0, -h * 0.3, 4, GLOW); }
  },
  mothlamp(g, c, i) {
    if (i % 3) { // a moth at rest
      g.save(); g.translate(0, -30 - (i % 3) * 14); const s = 0.8 + (i % 2) * 0.3; g.scale(s, s);
      shape(g, '#f3d98a', 'M0 0 Q-14 -34 -40 -26 Q-40 0 -10 8 Q-26 12 -20 28 Q-4 26 0 8Z M0 0 Q14 -34 40 -26 Q40 0 10 8 Q26 12 20 28 Q4 26 0 8Z');
      disc(g, -23, -11, 5, '#b9506a'); disc(g, 23, -11, 5, '#b9506a'); oval(g, 0, 4, 4, 14, INK); g.restore(); return;
    }
    stroke(g, '#262b50', 8, 'M0 6 V-72'); glow(g, 0, -88, 70, '255,224,138', 0.85);
    disc(g, 0, -90, 18, '#fff3b8'); ring2(g, 0, -90, 18);
  },
  horn(g, [ground, patch, light, dark], i) {
    g.save(); if (i % 2) g.scale(-1, 1); const s = [1, 0.7, 0.85][i % 3]; g.scale(s, s);
    shape(g, light, 'M-18 6 Q-26 -50 22 -74 Q44 -84 48 -104 Q62 -70 34 -50 Q10 -32 16 6Z');
    shape(g, dark, 'M6 6 Q2 -36 30 -54 Q52 -68 48 -104 Q62 -70 34 -50 Q10 -32 16 6Z');
    stroke(g, patch, 4, 'M-18 -22 Q-4 -18 8 -22 M-8 -46 Q4 -38 16 -40 M14 -66 Q22 -58 30 -58');
    g.restore();
  },
  hull(g, [ground, patch, light, dark], i) {
    if (i % 3 === 0) { // funnel
      shape(g, dark, 'M-22 6 L-18 -82 H18 L22 6Z'); shape(g, '#c9503f', 'M-19 -56 L-18 -82 H18 L19 -56Z'); shape(g, light, 'M-18 -82 H18 V-88 H-18Z');
      for (let y = -42; y < 0; y += 18) { disc(g, 0, y, 5.5, GLOW); } return;
    }
    if (i % 3 === 1) { stroke(g, light, 8, 'M-30 6 Q-34 -60 8 -78'); stroke(g, patch, 8, 'M-6 6 Q-10 -46 24 -62'); stroke(g, light, 7, 'M18 6 Q16 -30 40 -44'); return; }
    stroke(g, '#4a3a4c', 6, 'M0 6 V-46'); disc(g, 0, -56, 24, '#6f8a4c'); disc(g, -8, -64, 15, '#a8b45c');
  },
  shell(g, [ground, patch, light, dark], i) {
    const s = [1, 0.6, 0.8][i % 3]; g.save(); g.scale(s, s);
    shape(g, dark, 'M-44 6 Q-50 -44 -30 -80 L-18 -56 L-4 -92 L8 -60 L26 -78 Q48 -40 44 6Z');
    shape(g, light, 'M-44 6 Q-50 -44 -30 -80 L-18 -56 L-4 -92 L2 -70 Q-14 -30 -10 6Z');
    disc(g, 14, -18, 4, '#d98a7a'); disc(g, 26, -34, 3, '#d98a7a'); disc(g, -30, -30, 3.5, '#d98a7a');
    g.restore();
  },
};

function cottage(g, wall, roof) {
  shape(g, wall, 'M-24 5 V-30 H24 V5Z'); shape(g, roof, 'M-32 -28 L0 -62 L32 -28Z'); shape(g, '#8a3a3c', 'M0 -62 L32 -28 H10Z');
  shape(g, roof, 'M12 -66 H22 V-42 H12Z'); shape(g, GLOW, 'M-15 -22 H-3 V-9 H-15Z'); shape(g, INK, 'M6 5 V-18 H16 V5Z');
  disc(g, 22, -78, 7, '#fff1d6'); disc(g, 30, -92, 10, '#fff1d6');
}

function ring2(g, x, y, r) { g.strokeStyle = '#262b50'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r + 2, 0, 7); g.stroke(); }

export function paintLandmark(g, world, index) {
  LANDMARKS[world.landmark](g, world.colours, index);
}
