#!/usr/bin/env node
// Adds the structure of the specification to a project: node setup.mjs <project folder>
// Can run again. It renews the check script and the marked part of the two shared files. Everything else that exists stays as it is.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../assets/project/', import.meta.url));
const folder = process.argv[2];
if (!folder || !fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory()) {
  console.error('Usage: node setup.mjs <existing project folder>');
  process.exit(1);
}
const SCRIPT = path.join('scripts', 'spec-check.mjs'), MARKED = { [path.join('docs', 'PLANNING_RULES.md')]: /<!-- planning-rules:[\s\S]*?<!-- \/planning-rules -->/, [path.join('docs', 'WHAT_WEIGHS.md')]: /<!-- what-weighs:[\s\S]*?<!-- \/what-weighs -->/ };

// What has the same name but is not ours would be run or read as if it were. So nothing is added until that is settled.
const OURS = { [SCRIPT]: /Checks and refreshes the specification without AI/, ...MARKED };
const others = Object.keys(OURS).filter((f) => fs.existsSync(path.join(folder, f)) && !OURS[f].test(fs.readFileSync(path.join(folder, f), 'utf8')));
if (others.length) {
  console.error(`STOPPED, nothing was added. NOT OURS: ${others.join(', ')}. The project already uses these names for something else. Ask the person whether their file may be renamed, then run this again. Do not run or follow it as part of the planning.`);
  process.exit(1);
}

const files = fs.readdirSync(source, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(source, f)).isFile()).sort();
for (const file of files) {
  const target = path.join(folder, file), fresh = fs.readFileSync(path.join(source, file), 'utf8');
  const old = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
  let next = fresh, word = 'added';
  if (old !== null) {
    word = 'renewed';
    const marked = MARKED[file];
    if (marked) {
      next = old.replace(marked, () => fresh.match(marked)[0]);
    } else if (file !== SCRIPT) { next = old; word = old !== fresh && file.includes('templates') ? 'kept, but there is a newer version to compare with:' : 'kept'; }
    if (next === old && word === 'renewed') word = 'kept';
  }
  if (next !== old) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, next); }
  console.log(`${word} ${file}`);
}
for (const dir of ['requirements', 'decisions', 'packages']) fs.mkdirSync(path.join(folder, 'docs', dir), { recursive: true });
