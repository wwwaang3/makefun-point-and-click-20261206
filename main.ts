// Entry packager for "The Salt-Glass Bell" (make.fun point-and-click bounty, Node 22).
// Copies static game/ files and screenshots/ into MAKEFUN_OUTPUT_DIR (or /output) and
// generates canonical dossier.json via the unchanged vendored makefun-game.ts library.
//
// Local play:   node serve.ts
// Local build:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  closeSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const REPO_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function packageEntry(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  cpSync(join(REPO_DIR, 'game'), join(OUTPUT_DIR, 'game'), { recursive: true });

  const shotsOut = join(OUTPUT_DIR, 'screenshots');
  mkdirSync(shotsOut, { recursive: true });
  if (existsSync(join(REPO_DIR, 'screenshots'))) {
    cpSync(join(REPO_DIR, 'screenshots'), shotsOut, { recursive: true });
  }

  try {
    const dossierBytes = buildDossier(OUTPUT_DIR, GATE_CAPS);
    writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierBytes);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(formatRefusalReport(OUTPUT_DIR, GATE_CAPS, err));
    process.exitCode = 1;
  }
}

function collectGateDiagnostics(dir: string, caps: DossierCaps): string[] {
  const issues: string[] = [];
  const fmt = (v: number): string => v.toLocaleString('en-US');

  const gameDir = join(dir, 'game');
  if (!safeIsDir(gameDir)) {
    issues.push('dossier: game/ is missing or not a directory');
  } else {
    const files: { path: string; bytes: number }[] = [];
    const dirs: string[] = [];
    let count = 0;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const abs = rel === '' ? gameDir : join(gameDir, rel);
      for (const entry of safeReadDir(abs, `game/${rel}`, issues)) {
        const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
        const pathBytes = Buffer.byteLength(relPath);
        const maxPath = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;
        if (pathBytes > maxPath) {
          issues.push(`dossier cap: game/${relPath} is ${fmt(pathBytes)} bytes (max ${fmt(maxPath)})`);
        }
        count++;
        const st = lstatSync(join(gameDir, relPath));
        if (st.isDirectory()) {
          dirs.push(relPath);
          stack.push(relPath);
        } else if (st.isFile()) {
          files.push({ path: relPath, bytes: st.size });
        } else {
          issues.push(`dossier: game/${relPath} must be a regular file or directory`);
        }
      }
    }
    if (caps.game_max_files !== undefined && count > caps.game_max_files) {
      issues.push(`dossier cap: game/ has ${fmt(count)} entries (max ${fmt(caps.game_max_files)})`);
    }
    const totalBytes = files.reduce((sum, f) => sum + f.bytes, 0);
    if (caps.game_max_bytes !== undefined && totalBytes > caps.game_max_bytes) {
      issues.push(`dossier cap: game/ totals ${fmt(totalBytes)} bytes (max ${fmt(caps.game_max_bytes)})`);
    }
    const index = files.find((f) => f.path === 'index.html');
    if (dirs.includes('index.html') || !index) {
      issues.push('dossier: game/index.html is missing');
    } else if (index.bytes > INDEX_HTML_MAX_BYTES) {
      issues.push(`dossier cap: game/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!safeIsDir(shotsDir)) {
    issues.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const names = safeReadDir(shotsDir, 'screenshots/', issues)
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (names.length === 0) issues.push('dossier: screenshots/ contains no images');
    if (names.length > maxShots) issues.push(`dossier cap: screenshots/ has ${fmt(names.length)} files (max ${fmt(maxShots)})`);
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of names) {
      const p = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        issues.push(`dossier: invalid screenshot filename screenshots/${name}`);
      }
      const size = lstatSync(p).size;
      if (size > maxShotBytes) {
        issues.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const header = Buffer.alloc(8);
      const fd = openSync(p, 'r');
      try {
        readSync(fd, header, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isJpg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
      if (!header.equals(pngSig) && !isJpg) {
        issues.push(`dossier: screenshots/${name} is not a PNG or JPEG image`);
      }
    }
  }
  return issues;
}

function safeIsDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function safeReadDir(path: string, label: string, issues: string[]) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    issues.push(`dossier: ${label} cannot be read`);
    return [];
  }
}

function formatRefusalReport(dir: string, caps: DossierCaps, err: Error): string {
  let issues: string[] = [];
  try {
    issues = collectGateDiagnostics(dir, caps);
  } catch {
    // Fallback to DossierError message alone.
  }
  if (issues.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written (${issues.length} issue${issues.length === 1 ? '' : 's'}):`,
    ...issues.map((line) => `  ${line}`),
    `(first error: ${err.message})`,
  ].join('\n');
}

packageEntry();
