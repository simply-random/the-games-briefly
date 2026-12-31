import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildServiceWorkerSource } from './sw_template.mjs';

const root = process.cwd();
const games = fs.readdirSync(path.join(root, 'games'));

// Run Vite's own script with Node: Windows refuses to spawn npx.cmd without a shell.
const viteBin = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));
const rawBase = process.env.VITE_HUB_BASE_PATH || '/';
const hubBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

console.log(`Building the hub and ${games.length} games (base=${hubBase}) -> dist-hub/`);
execFileSync(process.execPath, [viteBin, 'build', '--config', 'vite.suite.config.ts'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_HUB_BASE_PATH: hubBase },
});

const distRoot = path.join(root, 'dist-hub');
fs.cpSync(path.join(root, 'hub/public'), distRoot, { recursive: true });
for (const id of games) {
  fs.cpSync(path.join(root, `games/${id}/public`), path.join(distRoot, id), { recursive: true });
}

// Generate unified offline Service Worker pre-caching all built assets
function walkFiles(dir, rootDir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, rootDir));
    } else if (entry.name !== 'sw.js') {
      const rel = path.relative(rootDir, full).split(path.sep).join('/');
      out.push(rel);
    }
  }
  return out;
}

const relFiles = walkFiles(distRoot, distRoot).sort();
const precacheUrls = [
  hubBase,
  ...games.map((id) => `${hubBase}${id}/`),
  ...relFiles.map((f) => `${hubBase}${f}`),
];
const uniqueUrls = [...new Set(precacheUrls)];
const versionHash = crypto
  .createHash('sha256')
  .update(uniqueUrls.join('\n'))
  .digest('hex')
  .slice(0, 10);

const swSource = buildServiceWorkerSource({ version: versionHash, precacheUrls: uniqueUrls, hubBase });

fs.writeFileSync(path.join(distRoot, 'sw.js'), swSource);
console.log(`Generated offline Service Worker dist-hub/sw.js (${uniqueUrls.length} cached URLs, cache=${versionHash})`);
console.log('Unified The Games, Briefly Hub bundle built cleanly in dist-hub/');
