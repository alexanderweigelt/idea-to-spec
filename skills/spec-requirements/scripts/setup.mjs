#!/usr/bin/env node
// Adds the spec structure to a project. Overwrites nothing but the check script, which belongs to the skills, so it can run again.
// Usage: node setup.mjs <project folder> [de|en]
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../assets/', import.meta.url));
const [folder, lang = 'en'] = process.argv.slice(2);
if (!folder || !existsSync(folder) || !statSync(folder).isDirectory() || !['de', 'en'].includes(lang)) {
  console.error('Usage: node setup.mjs <existing project folder> [de|en]');
  process.exit(1);
}
const root = resolve(folder);
const source = join(assets, 'project');

const copy = (from) => {
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const path = join(from, entry.name);
    if (entry.isDirectory()) { copy(path); continue; }
    const name = relative(source, path);
    const target = join(root, name);
    if (existsSync(target) && name !== join('scripts', 'spec-check.mjs')) { console.log(`kept   ${name}`); continue; }
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(path, target);
    console.log(`added  ${name}`);
  }
};
copy(source);

const readme = join(root, 'README.md');
if (!existsSync(readme)) writeFileSync(readme, `# ${basename(root)}\n`);
for (const section of readFileSync(join(assets, `README.${lang}.md`), 'utf8').split(/^(?=## )/m)) {
  const heading = section.split('\n')[0];
  const known = /^## (IDs lesen|Reading IDs)$/.test(heading) ? /^## (IDs lesen|Reading IDs)\s*$/m : /^## Specification\s*$/m;
  if (known.test(readFileSync(readme, 'utf8'))) { console.log(`kept   README.md "${heading}"`); continue; }
  appendFileSync(readme, `\n${section.trimEnd()}\n`);
  console.log(`added  README.md "${heading}"`);
}
