import { mkdir, readFile, writeFile } from 'node:fs/promises';

const textFiles = ['index.html','style.css','app.js','plan.js','storage.js','views.js','news.js','manifest.webmanifest'];
const icons = ['icone-plano-48.png','icone-plano-192.png','icone-plano-512.png','apple-touch-icon.png'];
const assets = Object.fromEntries(await Promise.all([...textFiles,...icons].map(async name => [
  '/' + name, await readFile(new URL('../dist/' + name, import.meta.url),name.endsWith('.png')?'base64':'utf8')
])));
const worker = await readFile(new URL('../worker/news-worker.js',import.meta.url),'utf8');
const output = new URL('../dist/server/',import.meta.url);
await mkdir(output,{recursive:true});
await writeFile(new URL('index.js',output),`const assets = ${JSON.stringify(assets)};\n${worker}`);
