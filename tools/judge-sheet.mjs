// Lays screenshots out the way the judge sees them (cover fitted in 768x480, the rest small in a row beneath) to compare sets.
// Usage: node tools/judge-sheet.mjs out.jpg cover.jpg other.jpg ...  For checking only; never a screenshot of the game.
import fs from 'node:fs';
import path from 'node:path';
import { openCabin, pause } from './cabin-driver.mjs';

const [out, cover, ...rest] = process.argv.slice(2);
const uri = (f) => `data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}`;
const cell = Math.floor(768 / Math.max(rest.length, 1));
const html = `<body style="margin:0;background:#fff;width:768px"><img src="${uri(cover)}" style="display:block;width:768px;height:480px;object-fit:contain"><div style="display:flex">${rest.map((f) => `<img src="${uri(f)}" style="width:${cell}px;height:${Math.round(cell * 0.625)}px;object-fit:contain">`).join('')}</div></body>`;
const cabin = await openCabin({ width: 768, height: 480 + Math.round(cell * 0.625) });
await cabin.open(); await cabin.js(`document.open(); document.write(${JSON.stringify(html)}); document.close(); new Promise((r) => setTimeout(r, 300))`);
await pause(300); console.log(path.resolve(out), await cabin.shoot(path.resolve(out), 80));
await cabin.close();
