// Entry builder for the Neon Striker soccer submission.
//
// The playable part is a plain static site under game/ — open its
// index.html locally and it runs offline. This script is only the
// packaging step: it stages game/ plus screenshots/ into the output
// folder and asks the bundled make.fun helper to produce dossier.json
// for that staged copy.
//
// Try it by hand:
//   MAKEFUN_OUTPUT_DIR=/tmp/soccer-out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Size limits handed to the dossier builder. Screenshots are capped at
// four files of 256 KiB each; the game tree may hold up to 993 entries
// totalling 48 MiB.
const LIMITS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const sourceDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function stageFolder(name: string): void {
  const from = join(sourceDir, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true });
  }
}

mkdirSync(outputDir, { recursive: true });

// game/ is required, so copy it directly and let a missing folder throw.
cpSync(join(sourceDir, 'game'), join(outputDir, 'game'), { recursive: true });

// screenshots/ is optional; still create the folder in the output so the
// dossier builder always sees the expected layout.
stageFolder('screenshots');

try {
  const dossier = buildDossier(outputDir, LIMITS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier.json written to ${outputDir}`);
} catch (error) {
  if (!(error instanceof DossierError)) {
    throw error;
  }
  console.error(`buildDossier refused this entry: ${error.message}`);
  process.exitCode = 1;
}
