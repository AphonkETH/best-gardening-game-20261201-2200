// Mira's Meadow — make.fun best-gardening-game entry hand-in.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22, standard library only. Deterministic: both runs write the same bytes.
import { buildDossier } from './vendor/makefun-game.ts';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const REPO_DIR = new URL('.', import.meta.url).pathname;

function copyTree(srcDir: string, dstDir: string): void {
  mkdirSync(dstDir, { recursive: true });
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    const src = join(srcDir, entry.name);
    const dst = join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyTree(src, dst);
    } else if (entry.isFile()) {
      copyFileSync(src, dst);
    }
  }
}

function main(): void {
  const gameOut = join(OUT_DIR, 'game');
  const shotsOut = join(OUT_DIR, 'screenshots');
  rmSync(gameOut, { recursive: true, force: true });
  rmSync(shotsOut, { recursive: true, force: true });
  copyTree(join(REPO_DIR, 'game'), gameOut);
  copyTree(join(REPO_DIR, 'screenshots'), shotsOut);
  const dossier = buildDossier(OUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);
  // A short, deterministic summary on stdout (not part of /output).
  console.log(`miras-meadow: wrote game/ + screenshots/ + dossier.json (${dossier.length} bytes) to ${OUT_DIR}`);
}

main();
