#!/usr/bin/env node
// Checks the form of docs/ and computes what nobody should maintain by hand:
// which packages are ready or blocked, and which requirements are covered.
// Usage: node scripts/spec-check.mjs   Exit code 1 = errors, 0 = fine (warnings allowed).
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAX_PACKAGE = 2500; // bytes
const MAX_RULES = 4000; // bytes per AGENTS.md
const MAX_TOPIC = 12000; // bytes per requirements or decision file
const SECTIONS = ['Goal', 'Result', 'Decision'];

const errors = [];
const warnings = [];
const read = (file) => readFileSync(file, 'utf8');
const list = (dir) => (existsSync(dir)
  ? readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'AGENTS.md').sort().map((f) => join(dir, f))
  : []);
const tooBig = (file, max, report, hint) => {
  const { size } = statSync(file);
  if (size > max) report.push(`${file}: ${size} bytes, at most ${max}. ${hint}`);
};

// Requirements
const requirements = new Map();
for (const file of list('docs/requirements')) {
  tooBig(file, MAX_TOPIC, warnings, 'Shorten or split by topic.');
  if (file.endsWith('open.md')) continue;
  for (const part of read(file).split(/^(?=##? )/m)) {
    const id = part.match(/^## (FR-[A-Z0-9]+-\d+)\b/)?.[1];
    if (!id) {
      if (/^## FR/.test(part)) errors.push(`${file}: malformed requirement heading "${part.split('\n')[0]}"`);
      continue;
    }
    if (requirements.has(id)) errors.push(`${file}: ${id} exists twice`);
    if (!/^- Check: \S/m.test(part)) errors.push(`${file}: ${id} has no "- Check:" line`);
    requirements.set(id, file);
  }
}
const openFile = 'docs/requirements/open.md';
const questions = existsSync(openFile) ? (read(openFile).match(/^- OQ-\d+/gm) ?? []).length : 0;

// Decisions and rules
for (const file of list('docs/decisions')) tooBig(file, MAX_TOPIC, warnings, 'Half a page is enough.');
for (const file of ['AGENTS.md', ...['requirements', 'decisions', 'packages'].map((d) => `docs/${d}/AGENTS.md`)]) {
  if (existsSync(file)) tooBig(file, MAX_RULES, warnings, 'Remove rules that are self-evident.');
}

// Packages
const packages = new Map();
for (const file of list('docs/packages')) {
  const text = read(file);
  const id = file.match(/(WP-\d+)[^/\\]*\.md$/)?.[1];
  const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
  if (!id || !front) {
    errors.push(`${file}: needs a name like WP-01-short-name.md and a front matter block`);
    continue;
  }
  const field = (name) => front.match(new RegExp(`^${name}:[ \\t]*(.*)$`, 'm'))?.[1].trim();
  const ids = (name) => field(name)?.match(/[A-Z]+(?:-[A-Z0-9]+)*-\d+/g) ?? [];
  const p = {
    file, status: field('status'), kind: field('kind'), needs: ids('needs'), covers: ids('covers'),
    title: text.match(/^# (?:WP-\d+ – )?(.*)$/m)?.[1] ?? '',
  };
  if (packages.has(id)) errors.push(`${file}: ${id} exists twice`);
  if (!['open', 'done', 'dropped'].includes(p.status)) errors.push(`${file}: status must be open, done or dropped`);
  if (!['build', 'clarify'].includes(p.kind)) errors.push(`${file}: kind must be build or clarify`);
  for (const name of ['needs', 'covers']) {
    if (!/^\[.*\]$/.test(field(name) ?? '')) errors.push(`${file}: "${name}" must be a list on one line, e.g. []`);
  }
  if (p.kind === 'build' && !p.covers.length) errors.push(`${file}: covers no requirement`);
  // A finished package may mention a requirement that was dropped later.
  if (p.status === 'open') {
    for (const c of p.covers) if (!requirements.has(c)) errors.push(`${file}: ${c} does not exist`);
  }
  for (const [, h] of text.matchAll(/^## (.*?)\s*$/gm)) {
    if (!SECTIONS.includes(h)) errors.push(`${file}: section "${h}" does not belong here, only ${SECTIONS.join(', ')}`);
  }
  if (p.status === 'done' && !/^## Result\s*\n+(?!## )\S/m.test(text)) errors.push(`${file}: done, but Result is empty`);
  tooBig(file, MAX_PACKAGE, errors, 'Only goal, result, decision; the rest belongs in the pull request.');
  packages.set(id, p);
}

const all = [...packages];
const open = all.filter(([, p]) => p.status === 'open');
for (const [, p] of open) {
  for (const n of p.needs) {
    if (!packages.has(n)) errors.push(`${p.file}: needs ${n}, which does not exist`);
    else if (packages.get(n).status === 'dropped') errors.push(`${p.file}: needs ${n}, which was dropped`);
  }
}
const waitsFor = (p) => p.needs.filter((n) => packages.get(n)?.status !== 'done');
const reaches = (from, target, seen = new Set()) => waitsFor(packages.get(from) ?? { needs: [] }).some((n) => {
  if (n === target) return true;
  if (seen.has(n)) return false;
  seen.add(n);
  return reaches(n, target, seen);
});
for (const [id, p] of open) if (reaches(id, id)) errors.push(`${p.file}: waits for itself through its "needs"`);

if (all.length) {
  if (questions) errors.push(`${openFile}: ${questions} open question(s); planning turns them into packages or answers`);
  const covered = new Set(all.filter(([, p]) => p.status !== 'dropped').flatMap(([, p]) => p.covers));
  const missing = [...requirements.keys()].filter((id) => !covered.has(id));
  if (missing.length) errors.push(`no package covers ${missing.join(', ')}`);
  const builds = open.filter(([, p]) => p.kind === 'build');
  const toBuild = new Set(builds.flatMap(([, p]) => p.covers)).size;
  if (builds.length > 4 && builds.length * 2 > toBuild) {
    warnings.push(`${builds.length} open build packages for ${toBuild} requirements: cut too small, merge what is tried out together`);
  }
}

// Names of people (roles only). Only finds names that git knows as authors.
try {
  const authors = new Set(execFileSync('git', ['log', '--format=%an'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    .split('\n').map((n) => n.trim()).filter((n) => n.includes(' ')));
  for (const file of ['requirements', 'decisions', 'packages'].flatMap((d) => list(`docs/${d}`))) {
    for (const name of authors) if (read(file).includes(name)) errors.push(`${file}: contains the name of a person, use the role`);
  }
} catch { /* no git history yet */ }

// Next free IDs, including those only the history knows, so that none is reused.
const highest = new Map();
const note = (text) => {
  for (const [, prefix, n] of text.matchAll(/\b((?:FR-[A-Z0-9]+)|WP|ADR|OQ)-(\d+)\b/g)) {
    highest.set(prefix, Math.max(highest.get(prefix) ?? 0, Number(n)));
  }
};
for (const f of ['requirements', 'decisions', 'packages'].flatMap((d) => list(`docs/${d}`))) note(`${f}\n${read(f)}`);
try {
  note(execFileSync('git', ['log', '-p', '--format=', '--', 'docs/requirements', 'docs/decisions', 'docs/packages', ':!*AGENTS.md'],
    { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }));
} catch { /* no git history yet */ }

// Report
if (all.length) {
  const line = ([id, p]) => `  ${id} ${p.title}${p.kind === 'clarify' ? ' (clarify)' : ''}`;
  const ready = open.filter(([, p]) => !waitsFor(p).length);
  const blocked = open.filter(([, p]) => waitsFor(p).length);
  console.log(`Ready (${ready.length})\n${ready.map(line).join('\n')}`);
  if (blocked.length) console.log(`Blocked (${blocked.length})\n${blocked.map((e) => `${line(e)} ← ${waitsFor(e[1]).join(', ')}`).join('\n')}`);
  console.log(`Done ${all.filter(([, p]) => p.status === 'done').length} of ${all.filter(([, p]) => p.status !== 'dropped').length}`);
}
console.log(`${requirements.size} requirements, ${questions} open questions`);
if (highest.size) console.log(`Next free IDs: ${[...highest].sort().map(([p, n]) => `${p}-${String(n + 1).padStart(2, '0')}`).join(', ')}`);
for (const w of warnings) console.log(`WARNING ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
process.exit(errors.length ? 1 : 0);
