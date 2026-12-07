// Neon Striker — entry program for make.fun soccer bounty (Node 22).
// The game itself is the static site in game/ (open game/index.html in a desktop
// browser; it plays offline with keyboard and mouse, no network request). This
// program hands the entry in: it copies game/ and screenshots/ beside this file
// into the output directory and writes dossier.json there with the vendored
// make.fun library.
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: at most 4 screenshots, each at most
// 256 KiB; game/ at most 993 entries and 48 MiB in all.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to ' + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('buildDossier refused this entry: ' + err.message);
  process.exitCode = 1;
}
