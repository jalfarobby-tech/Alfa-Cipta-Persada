/* Bangun halaman demo kafe: npm install lalu npm run build (dari folder ini).
   Hasil: assets/template/kafe/kafe.js dan template/kafe.html (sudah berisi HTML jadi). */
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';

const root = new URL('../../../', import.meta.url).pathname;
const common = { bundle: true, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'eof' };
await build({ ...common, entryPoints: ['client.jsx'], minify: true, format: 'iife', target: 'es2019', outfile: root + 'assets/template/kafe/kafe.js' });
await build({ ...common, stdin: { contents: "import React from 'react';import {renderToString} from 'react-dom/server';import App from './App.jsx';export default renderToString(<App />);", resolveDir: '.', loader: 'jsx' }, platform: 'node', format: 'cjs', outfile: '.ssr.cjs' });
const body = createRequire(import.meta.url)('./.ssr.cjs').default;
rmSync('.ssr.cjs');
const v = (f) => createHash('md5').update(readFileSync(root + 'assets/template/kafe/' + f)).digest('hex').slice(0, 8);
const html = readFileSync('page.html', 'utf8')
  .replace('%CSS%', v('kafe.css')).replace('%JS%', v('kafe.js'))
  .replace('%APP%', () => body);
writeFileSync(root + 'template/kafe.html', html);
console.log('ok');
