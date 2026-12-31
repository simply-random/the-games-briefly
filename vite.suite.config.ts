import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const root = process.cwd();
const games = fs.readdirSync(path.join(root, 'games'));

/** Builds pages from hub/ and games/<id>/ but serves them from / and /<id>/. */
function suitePages(): Plugin {
  return {
    name: 'suite-pages',
    enforce: 'post',
    transformIndexHtml: {
      order: 'pre',
      // Icons and manifests are copied from the public folders, so their links must stay as written.
      handler: (html) =>
        html.replace('src="/main.tsx"', 'src="./main.tsx"').replaceAll(' href="./', ' vite-ignore href="./'),
    },
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.fileName.endsWith('.html')) file.fileName = file.fileName.replace(/^(hub|games)\//, '');
      }
    },
  };
}

/** The hub and every game in one build, so that they share one copy of React, the shell and the languages. */
export default defineConfig({
  base: process.env.VITE_HUB_BASE_PATH || '/',
  root,
  publicDir: false,
  plugins: [react(), suitePages()],
  define: { 'import.meta.env.VITE_IN_SUITE': 'true' },
  build: {
    outDir: path.join(root, 'dist-hub'),
    emptyOutDir: true,
    rollupOptions: {
      input: Object.fromEntries([
        ['hub', path.join(root, 'hub/index.html')],
        ...games.map((id) => [id, path.join(root, `games/${id}/index.html`)]),
      ]),
      output: {
        manualChunks: (id) => (/node_modules\/(react|scheduler)/.test(id) ? 'react-vendor' : undefined),
      },
    },
  },
});
