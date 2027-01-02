#!/usr/bin/env node
// Adds the structure of the specification to a project: node setup.mjs <project folder>
// Can run again. It renews the check script and the marked part of the two shared files if nobody has changed them since. Everything else that exists stays as it is.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../assets/project/', import.meta.url));
const folder = process.argv[2];
if (!folder || !fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory()) {
  console.error('Usage: node setup.mjs <existing project folder>');
  process.exit(1);
}
const SCRIPT = path.join('scripts', 'spec-check.mjs'), MARKED = { [path.join('docs', 'PLANNING_RULES.md')]: /<!-- planning-rules:[\s\S]*?<!-- \/planning-rules.*-->/, [path.join('docs', 'WHAT_WEIGHS.md')]: /<!-- what-weighs:[\s\S]*?<!-- \/what-weighs.*-->/ };

// What has the same name but is not ours would be run or read as if it were. So nothing is added until that is settled.
const OURS = { [SCRIPT]: /Checks and refreshes the specification without AI/, ...MARKED };
const others = Object.keys(OURS).filter((f) => fs.existsSync(path.join(folder, f)) && !OURS[f].test(fs.readFileSync(path.join(folder, f), 'utf8')));
if (others.length) {
  console.error(`STOPPED, nothing was added. NOT OURS: ${others.join(', ')}. The project already uses these names for something else. Ask the person whether their file may be renamed, then run this again. Do not run or follow it as part of the planning.`);
  process.exit(1);
}

// Read as something else, its letters would be lost.
const foreign = Object.keys(MARKED).filter((f) => { const p = path.join(folder, f), b = fs.existsSync(p) ? fs.readFileSync(p) : Buffer.alloc(0); return !Buffer.from(b.toString('utf8')).equals(b); });
if (foreign.length) {
  console.error(`STOPPED, nothing was added. Not written in UTF-8: ${foreign.join(', ')}. Save it again in this encoding, its letters stay then.`);
  process.exit(1);
}

// A link would change files of another project.
const leadsOut = (f) => {
  let at = path.join(folder, f);
  while (!fs.lstatSync(at, { throwIfNoEntry: false })) at = path.dirname(at);
  const home = fs.realpathSync(folder);
  try { const real = fs.realpathSync(at); return real !== home && !real.startsWith(home + path.sep); } catch { return true; }
};
// What is installed carries a seal of itself. Only if it still fits, nobody has changed it, and a newer version may take its place.
const MARK = / *(?:\/\/ )?sealed [0-9a-f]{12}(?= -->|\s*$)/, bare = (t) => t.replace(MARK, '').replace(/\r\n/g, '\n').trimEnd();
const sealOf = (t) => `sealed ${createHash('sha256').update(bare(t)).digest('hex').slice(0, 12)}`;
const sealed = (t) => (/-->$/.test(t) ? t.replace(/ -->$/, ` ${sealOf(t)} -->`) : `${t.trimEnd()}\n// ${sealOf(t)}\n`);
const untouched = (t) => t.match(MARK)?.[0].trim().replace(/^\/\/ /, '') === sealOf(t);

const EMPTY = /^<!--(?:(?!-->)[\s\S])*-->\s*<!--(?:(?!-->)[\s\S])*-->$/; // somebody took out what stood between the marks

const files = fs.readdirSync(source, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(source, f)).isFile()).sort();
const away = [...files, ...['requirements', 'decisions', 'packages'].map((d) => path.join('docs', d))].filter(leadsOut);
if (away.length) {
  console.error(`STOPPED, nothing was added. A link leads out of the project: ${away.join(', ')}. Ask the person whether the specification may have its own folder here.`);
  process.exit(1);
}
const kept = [];
for (const file of files) {
  const target = path.join(folder, file), newer = path.join(source, file), fresh = fs.readFileSync(newer, 'utf8'), marked = MARKED[file];
  const old = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
  let next = old, word = 'kept';
  if (old === null) { next = marked ? fresh.replace(marked, sealed) : file === SCRIPT ? sealed(fresh) : fresh; word = 'added'; }
  else if (marked || file === SCRIPT) {
    const part = marked ? old.match(marked)[0] : old, now = marked ? fresh.match(marked)[0] : fresh;
    if (bare(part) !== bare(now)) { if (untouched(part) || EMPTY.test(part)) { next = marked ? old.replace(marked, () => sealed(now)) : sealed(now); word = 'renewed'; } else kept.push(`${file}. The newer version: ${newer}`); }
  } else if (old !== fresh && file.includes('templates')) word = `kept, the newer version to compare with is ${newer}:`;
  if (next !== old) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, next); }
  console.log(`${word} ${file}`);
}
for (const dir of ['requirements', 'decisions', 'packages']) fs.mkdirSync(path.join(folder, 'docs', dir), { recursive: true });
if (kept.length) {
  console.error(`NOT RENEWED, because nobody can tell whether somebody changed it here:\n- ${kept.join('\n- ')}\nCompare both. Nobody changed it on purpose? Delete the file, in the two shared files only what stands between the two marks, and run this again. Otherwise move what they wrote to another place first.`);
  process.exitCode = 1;
}
