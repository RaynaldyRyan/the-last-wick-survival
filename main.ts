// Hands in The Last Wick: copies game/ and screenshots/ to the output
// directory and writes dossier.json with the kit's buildDossier.
import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function listFilesSorted(rootDir: string, relativeDir: string): string[] {
  const absoluteDir = join(rootDir, relativeDir);
  const entries = readdirSync(absoluteDir).sort();
  const files: string[] = [];
  for (const entry of entries) {
    const relativePath = relativeDir ? relativeDir + '/' + entry : entry;
    if (statSync(join(rootDir, relativePath)).isDirectory()) {
      files.push(...listFilesSorted(rootDir, relativePath));
    } else {
      files.push(relativePath);
    }
  }
  return files;
}

function copyTreeSorted(treeName: string): number {
  let copiedCount = 0;
  for (const relativePath of listFilesSorted(repoRoot, treeName)) {
    const targetPath = join(outputDir, relativePath);
    mkdirSync(dirname(targetPath), { recursive: true });
    copyFileSync(join(repoRoot, relativePath), targetPath);
    copiedCount += 1;
  }
  return copiedCount;
}

function requireRepoFile(relativePath: string): void {
  if (!statSync(join(repoRoot, relativePath)).isFile()) {
    throw new Error('required entry file is missing: ' + relativePath);
  }
}

requireRepoFile('game/index.html');
requireRepoFile('vendor/makefun-game.ts');

mkdirSync(outputDir, { recursive: true });
const copiedGameFiles = copyTreeSorted('game');
const copiedScreenshots = copyTreeSorted('screenshots');
if (copiedGameFiles === 0 || copiedScreenshots === 0) {
  throw new Error('entry trees must not be empty');
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
