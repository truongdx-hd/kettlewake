// Hands Kettlewake in: copies the game and its screenshots to the output folder and writes the dossier beside them.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const limits = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

mkdirSync(output, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(path.join(import.meta.dirname, folder), path.join(output, folder), { recursive: true });
}
writeFileSync(path.join(output, 'dossier.json'), buildDossier(output, limits));
