// DealBeacon — Black Friday 2026 deal finder, round 2 entry.
// main.ts (Node 22, standard library only) hands the site in: it copies
// app/ and screenshots/ from beside this file into the output directory and
// writes dossier.json with the vendored make.fun library. The grader runs
// this twice and both runs must write identical bytes, so nothing here reads
// the clock, the network or any environment value except MAKEFUN_OUTPUT_DIR,
// which outside the grader stands in for /output.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function freshDir(path: string): void {
  // Never delete the output folder: the grader may have mounted files
  // there. Just make sure it exists; the copies below overwrite our own
  // files, and the grader starts from an empty output directory.
  mkdirSync(path, { recursive: true });
}

function copyTree(from: string, to: string): void {
  if (!existsSync(from)) return;
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

freshDir(outputDir);
copyTree(join(repoRoot, 'app'), join(outputDir, 'app'));
copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

// Same caps the scorer enforces: 4 screenshots at most 256 KiB each, app/
// at most 993 files and 16 MiB, dossier text at most 160 KiB.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
