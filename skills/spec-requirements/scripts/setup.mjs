#!/usr/bin/env node
// Adds the structure of the specification to a project: node setup.mjs <project folder>
// Can run again. It renews the check script and the marked part of the two shared files, each after a copy of what is not in Git. Everything else that exists stays as it is.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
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

// Read as something else, its letters would be lost.
const foreign = Object.keys(MARKED).filter((f) => { const p = path.join(folder, f), b = fs.existsSync(p) ? fs.readFileSync(p) : Buffer.alloc(0); return !Buffer.from(b.toString('utf8')).equals(b); });
if (foreign.length) {
  console.error(`STOPPED, nothing was added. Not written in UTF-8: ${foreign.join(', ')}. Save it again in this encoding, its letters stay then.`);
  process.exit(1);
}

const git = (...a) => { try { return execFileSync('git', ['-C', folder, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }); } catch { return null; } };
// A link would change files of another project.
const leadsOut = (f) => {
  let at = path.join(folder, f);
  while (!fs.lstatSync(at, { throwIfNoEntry: false })) at = path.dirname(at);
  const home = fs.realpathSync(folder);
  try { const real = fs.realpathSync(at); return real !== home && !real.startsWith(home + path.sep); } catch { return true; }
};
// Where the version before can be found, if somebody had changed it here.
const keepCopy = (f, now) => {
  if (git('show', `HEAD:./${f.split(path.sep).join('/')}`) === now) return 'it is in Git';
  const inGit = git('rev-parse', '--git-common-dir')?.trim(), dir = inGit ? path.resolve(folder, inGit, 'spec-backup') : path.join(folder, '.spec-backup'), to = path.join(dir, `${createHash('sha256').update(now).digest('hex').slice(0, 10)}-${path.basename(f)}`);
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(to)) fs.copyFileSync(path.join(folder, f), to);
  return path.relative(folder, to);
};

const files = fs.readdirSync(source, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(source, f)).isFile()).sort();
const away = [...files, ...['requirements', 'decisions', 'packages'].map((d) => path.join('docs', d))].filter(leadsOut);
if (away.length) {
  console.error(`STOPPED, nothing was added. A link leads out of the project: ${away.join(', ')}. Ask the person whether the specification may have its own folder here.`);
  process.exit(1);
}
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
  if (old !== null && next !== old) word = `renewed (before: ${keepCopy(file, old)}; had somebody changed it here? Then tell them)`;
  if (next !== old) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, next); }
  console.log(`${word} ${file}`);
}
for (const dir of ['requirements', 'decisions', 'packages']) fs.mkdirSync(path.join(folder, 'docs', dir), { recursive: true });
