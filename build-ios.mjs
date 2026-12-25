import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import path from 'node:path';

const root = process.cwd();
const webSource = path.join(root, 'www');
const webOutput = path.join(root, 'dist');

const htmlPath = path.join(webSource, 'index.html');
const html = await readFile(htmlPath, 'utf8');
const match = html.match(/<script type="module">([\\s\\S]*?)<\\/script>/);

if (!match) {
  throw new Error('لم يتم العثور على وحدة JavaScript الرئيسية داخل www/index.html');
}

await rm(webOutput, { recursive: true, force: true });
await cp(webSource, webOutput, { recursive: true });
await mkdir(webOutput, { recursive: true });

const bundled = await build({
  stdin: {
    contents: match[1],
    resolveDir: root,
    sourcefile: 'www/app-entry.js',
    loader: 'js'
  },
  bundle: true,
  platform: 'browser',
  format: 'esm',
  target: ['safari15'],
  write: false,
  minify: true
});

await writeFile(path.join(webOutput, 'app.bundle.js'), bundled.outputFiles[0].contents);

const finalHtml = html.replace(
  match[0],
  '<script type="module" src="./app.bundle.js"></script>'
);

await writeFile(path.join(webOutput, 'index.html'), finalHtml, 'utf8');
console.log('iOS web assets bundled successfully into dist/.');
