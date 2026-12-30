#!/usr/bin/env node
// Checks the specification without AI, writes the catalogs and WORK_PACKAGES.md, and shows the current state.
// Usage: node scripts/spec-check.mjs   Exit code 1 = at least one ERROR.
// Never raise the limits to get rid of an error, and never suggest it: shorten, or move scope to Later.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIMITS = {
  wordsPerStage: 6000, wordsReserved: 1000, // kept free for packages and AGENTS.md until the stage has packages
  packagesHint: 5, packagesPerStage: 8, packageWords: 250, // packages: open build packages of the current stage
  fileLines: 40, // without blank lines
  rulesFile: 4 * 1024, rulesAll: 12 * 1024, // bytes of AGENTS.md
};
const ROLES = ['user', 'given', 'standard', 'delegated'];
const OWNERS = { FR: ['REQUIREMENTS.md', 'LEGAL.md'], DES: ['DESIGN.md'], SEC: ['SECURITY.md'] };
const ARC42 = ['Introduction and Goals', 'Constraints', 'Context and Scope', 'Solution Strategy', 'Building Block View', 'Runtime View',
  'Deployment View', 'Crosscutting Concepts', 'Architecture Decisions', 'Quality Requirements', 'Risks and Technical Debt', 'Glossary'];
const DESIGN = ['Overview', 'Colors', 'Typography', 'Layout', 'Elevation & Depth', 'Shapes', 'Motion & Micro-interaction', 'Voice & Content Strategy', 'Components', "Do's and Don'ts"];
const SECTIONS = {
  requirement: ['Statement', 'Rationale', 'Acceptance criteria', 'Failure cases in real use', 'References'],
  decision: ['Context and Problem Statement', 'Decision Drivers', 'Considered Options', 'Decision Outcome', 'Pros and Cons of the Options', 'More Information'],
  package: ['Goal', 'Open defects', 'Passed when', 'Result'],
};
const ID = /\b(?:FR|DES|SEC|AC|ADR|OQ|WP)-[A-Z][A-Z0-9]*-\d{2,}\b/g;

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const errors = [];
const fail = (file, message) => errors.push(`${file}: ${message}`);
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : '');
const list = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => `${dir}/${f}`) : []);
const deep = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).flatMap((e) => [...list(`${dir}/${e.name}`), ...deep(`${dir}/${e.name}`)]) : []);
const words = (text) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const prose = (text) => text.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]*`/g, '');
const headings = (text, level) => [...prose(text).matchAll(new RegExp(`^#{${level}} (.*?)\\s*$`, 'gm'))].map((m) => m[1]);
const section = (text, name) => text.split(/^(?=## )/m).find((p) => p.startsWith(`## ${name}\n`))?.split('\n').slice(1).join('\n').trim() ?? '';
const front = (text, name) => text.match(/^---\n([\s\S]*?)\n---/)?.[1].match(new RegExp(`^${name}:[ \\t]*(.*?)[ \\t]*$`, 'm'))?.[1];
const title = (text, id) => text.match(new RegExp(`^# ${id} [–—-] (.+)$`, 'm'))?.[1];
const git = (...args) => {
  try {
    return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 10000, stdio: ['ignore', 'pipe', 'ignore'],
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_SSH_COMMAND: 'ssh -oBatchMode=yes' } });
  } catch { return ''; }
};
const onlySections = (file, text, allowed) => {
  for (const h of headings(text, 2)) if (!allowed.includes(h)) fail(file, `section "${h}" does not belong here, allowed: ${allowed.join(', ')}`);
};
const maxLines = (file, text) => {
  const n = text.split('\n').filter((l) => l.trim()).length;
  if (n > LIMITS.fileLines) fail(file, `${n} lines, at most ${LIMITS.fileLines}; split it`);
};
const rolesOk = (value) => value && value.split(',').every((r) => ROLES.includes(r.trim()));

// IDs that exist, each with the place where it is defined
const defined = new Map();
const define = (id, file) => {
  if (defined.has(id)) fail(file, `${id} is already defined in ${defined.get(id)}`);
  else defined.set(id, file);
};
const ownId = (file, kinds) => {
  const id = basename(file, '.md');
  if (new RegExp(`^(${kinds})-[A-Z][A-Z0-9]*-\\d{2,}$`).test(id)) { define(id, file); return id; }
  fail(file, `the file name must be an ID like ${kinds.split('|')[0]}-GROUP-01`);
  return null;
};

// Overview documents
const overview = read('REQUIREMENTS.md');
const stage = Number(overview.match(/^Current stage: (\d+)/m)?.[1] ?? 0);
if (!stage) fail('REQUIREMENTS.md', 'the line "Current stage: 1 – name" is missing');
const documents = ['REQUIREMENTS.md', 'LEGAL.md', 'DESIGN.md', 'ARCHITECTURE.md', 'SECURITY.md'].filter(existsSync);
for (const line of section(overview, 'Later').split('\n').filter((l) => l.trim())) {
  const id = line.match(/^- ((?:FR|DES|SEC)-[A-Z][A-Z0-9]*-\d{2,}) [–—-] \S/)?.[1];
  if (id) define(id, 'REQUIREMENTS.md, Later');
  else fail('REQUIREMENTS.md', `Later holds only lines like "- FR-GROUP-01 – title", not "${line.slice(0, 60)}"`);
}
const questions = [];
for (const file of documents) {
  for (const l of section(read(file), 'Open questions').split('\n')) if (l.trim() && !/^- OQ-[A-Z][A-Z0-9]*-\d{2,} [–—-] \S/.test(l)) fail(file, `Open questions holds only lines like "- OQ-GROUP-01 – question. Recommendation: …", not "${l.slice(0, 60)}"`);
  for (const [line, id] of prose(read(file)).matchAll(/^- (OQ-[A-Z][A-Z0-9]*-\d{2,}) .*$/gm)) { define(id, file); questions.push(line.slice(2)); }
}
for (const h of headings(read('ARCHITECTURE.md'), 2)) {
  const [, n, name] = h.match(/^(\d+)\. (.*)$/) ?? [];
  if (h !== 'Open questions' && (!n || ARC42[n - 1] !== name)) fail('ARCHITECTURE.md', `"${h}" is not an arc42 section, e.g. "5. Building Block View"`);
}

if (existsSync('DESIGN.md')) {
  const text = read('DESIGN.md');
  if (front(text, 'version') !== 'alpha') fail('DESIGN.md', 'the front matter must contain "version: alpha" (design.md format)');
  let last = -1;
  for (const h of headings(text, 2).filter((x) => !['Accessibility', 'Catalog', 'Open questions'].includes(x))) {
    if (!DESIGN.includes(h)) fail('DESIGN.md', `"${h}" is not a section of the design.md format: ${DESIGN.join(', ')}`);
    else if (DESIGN.indexOf(h) <= last) fail('DESIGN.md', `"${h}" is in the wrong place, order: ${DESIGN.join(', ')}`);
    last = Math.max(last, DESIGN.indexOf(h));
  }
}

// Requirements
const requirements = new Map();
const owner = new Map(); // criterion → its requirement
for (const file of list('docs/requirements')) {
  const text = read(file);
  const id = ownId(file, 'FR|DES|SEC');
  if (!id) continue;
  const head = text.match(/^Owner: (\S+) · Stage: (\d+) · Status: (draft|confirmed)$/m);
  const r = { file, title: title(text, id), owner: head?.[1], stage: Number(head?.[2]), status: head?.[3] };
  r.criteria = [];
  requirements.set(id, r);
  if (!r.title) fail(file, `the first line must be "# ${id} – title"`);
  if (!head) fail(file, 'the second line must be "Owner: … · Stage: 1 · Status: draft" or "confirmed"');
  else if (!OWNERS[id.split('-')[0]].includes(r.owner)) fail(file, `the owner must be ${OWNERS[id.split('-')[0]].join(' or ')}`);
  if (r.stage > stage) fail(file, `belongs to stage ${r.stage}, but only stage ${stage} is planned; keep one line under Later`);
  onlySections(file, text, SECTIONS.requirement);
  maxLines(file, text);
  if (section(text, 'Statement').split('\n').filter((l) => l.trim()).length !== 1) fail(file, 'Statement must be one sentence on one line');
  const source = text.match(/^source: (.*)$/m)?.[1];
  if (source === undefined ? !/^(?:- )?Assumption: \S/m.test(text) : !rolesOk(source)) fail(file, `needs "source: ${ROLES.join(' | ')}" or a line "Assumption: …"`);
  const criteria = section(text, 'Acceptance criteria').split(/^(?=### )/m).filter((p) => p.trim());
  if (!criteria.length) fail(file, 'has no acceptance criterion');
  for (const part of criteria) {
    const ac = part.match(/^### (AC-[A-Z][A-Z0-9]*-\d{2,})\s*$/m)?.[1];
    if (!ac) { fail(file, `"${part.split('\n')[0]}" must be a heading like "### AC-GROUP-01"`); continue; }
    define(ac, file);
    r.criteria.push(ac);
    owner.set(ac, id);
    const steps = part.match(/^```gherkin\n([\s\S]*?)^```/m)?.[1].split('\n').map((l) => l.trim()).filter(Boolean) ?? [];
    if (!['Given', 'When', 'Then'].every((k) => steps.some((s) => s.startsWith(`${k} `)))) fail(file, `${ac} needs a gherkin block with Given, When and Then`);
    const odd = steps.find((s) => !/^(Given |When |Then |And |But |Scenario|Examples:|\|)/.test(s));
    if (odd) fail(file, `${ac}: "${odd.slice(0, 50)}" is not a Gherkin step; one step per line, English keywords`);
  }
}

// Decisions
const decisions = new Map();
for (const file of list('docs/decisions')) {
  const text = read(file);
  const id = ownId(file, 'ADR');
  if (!id) continue;
  const d = { file, title: title(text, id), status: front(text, 'status') };
  decisions.set(id, d);
  if (!d.title) fail(file, `needs the heading "# ${id} – title"`);
  if (!/^(proposed|accepted|rejected|deprecated|superseded by ADR-[A-Z][A-Z0-9]*-\d{2,})$/.test(d.status ?? '')) fail(file, 'status must be proposed, accepted, rejected, deprecated or superseded by ADR-GROUP-01');
  if (!rolesOk(front(text, 'decision-makers'))) fail(file, `decision-makers must be a role: ${ROLES.join(', ')}`);
  onlySections(file, text, SECTIONS.decision);
  for (const s of ['Context and Problem Statement', 'Considered Options', 'Decision Outcome']) if (!section(text, s)) fail(file, `section "${s}" is missing or empty`);
  maxLines(file, text);
}

// Packages
const packages = new Map();
for (const file of list('docs/work-packages')) {
  const text = read(file);
  const id = ownId(file, 'WP');
  if (!id) continue;
  const ids = (name) => {
    const value = front(text, name) ?? '';
    if (!/^\[.*\]$/.test(value)) fail(file, `"${name}" must be a list on one line, e.g. []`);
    return value.match(ID) ?? [];
  };
  const p = { file, title: title(text, id), status: front(text, 'status'), kind: front(text, 'kind'), stage: Number(front(text, 'stage')), needs: ids('needs'), covers: ids('covers') };
  packages.set(id, p);
  if (!p.title) fail(file, `needs the heading "# ${id} – title"`);
  if (!['open', 'done', 'dropped'].includes(p.status)) fail(file, 'status must be open, done or dropped');
  if (!['build', 'clarify', 'trial'].includes(p.kind)) fail(file, 'kind must be build, clarify or trial');
  if (!(p.stage >= 1 && p.stage <= stage)) fail(file, `stage must be a number up to ${stage}`);
  if (!section(text, 'Goal')) fail(file, 'Goal is empty');
  onlySections(file, text, p.kind === 'build' ? SECTIONS.package.slice(0, 2) : SECTIONS.package);
  if (p.status === 'done' && section(text, 'Open defects')) fail(file, 'is done, but has open defects; delete a defect only when it is fixed');
  // What the package promises: single criteria, or all criteria of a requirement
  p.criteria = [...new Set(p.covers.flatMap((c) => requirements.get(c)?.criteria ?? (owner.has(c) ? [c] : [])))];
  const who = front(text, 'human');
  p.who = p.kind === 'build' ? undefined : who?.replace(/^\[|\]$/g, '').trim() || undefined;
  p.checks = p.kind === 'clarify' && p.who ? p.criteria : [];
  if (p.checks.length && p.status === 'open') for (const id of p.checks) {
    if (!section(text, 'Passed when').split('\n').some((l) => l.includes(id) && / [–—-] \S/.test(l))) fail(file, `"Passed when" needs a line for ${id} like "- [${id}](…) – what counts as success"`);
  }
  if (who !== undefined && p.kind === 'build') fail(file, '"human" belongs only in a package of kind clarify or trial');
  if (who !== undefined && (!/^\[[^\]]*\]$/.test(who) || who.match(ID))) fail(file, '"human" names the role that checks, e.g. [user]; the criteria belong in "covers". Leave the line out if an agent can do it');
  if (p.kind === 'clarify' && p.who && p.status === 'open' && !p.checks.length) fail(file, '"covers" must name the criteria a human checks here');
  p.answered = !!section(text, 'Result');
  p.goal = section(text, 'Goal').split('\n')[0];
  if (p.kind === 'build' && !p.covers.length) fail(file, '"covers" names no criterion or requirement');
  if (p.kind !== 'build' && !section(text, 'Passed when')) fail(file, '"Passed when" is empty');
  if (p.kind !== 'build' && p.status === 'done' && !section(text, 'Result')) fail(file, 'is done, but Result is empty');
  if (p.checks.length && p.status === 'done' && !/^Passed: \S/.test(section(text, 'Result'))) fail(file, 'is done only when a human has checked everything: Result must begin with "Passed: "');
  if (p.kind === 'trial' && p.status === 'done' && !/^(Passed|Failed): \S/.test(section(text, 'Result'))) fail(file, 'Result of a trial must begin with "Passed: " or "Failed: "');
  p.failed = p.kind === 'trial' && p.status === 'done' && /^Failed: /.test(section(text, 'Result'));
  if (words(text) > LIMITS.packageWords) fail(file, `${words(text)} words, at most ${LIMITS.packageWords}; evidence and progress belong in the pull request`);
}
const number = (id) => Number(id.match(/\d+$/)[0]);
const ordered = [...packages].sort(([a], [b]) => number(a) - number(b));
ordered.forEach(([id, p], i) => {
  if (i && number(ordered[i - 1][0]) === number(id)) fail(p.file, `has the same number as ${ordered[i - 1][0]}; packages are numbered across all groups, the number is the order`);
});
const open = ordered.filter(([, p]) => p.status === 'open');

// Planning goes on only with a valid answer to the biggest risk
const evidence = [...section(overview, 'Biggest risk').matchAll(/^(?:- )?Evidence:[ \t]*(.*)$/gm)].map((m) => m[1]);
const blocks = open.filter(([, p]) => p.kind === 'trial').map(([id, p]) => (p.answered ? `${id} has a result, set "status: done"` : p.who ? `${id} waits for a human (${p.who}), once an agent has prepared it: ${p.goal}` : `an agent must carry out ${id}`));
for (const e of evidence) {
  const [, kind, value] = e.match(/^(proven|trial|fallback|none): *(\S.*)$/) ?? [];
  const id = value?.match(ID)?.[0];
  if (packages.get(id)?.failed) blocks.push(`${id} failed; spec-requirements must agree with the project lead how goal or solution changes`);
  else if (kind === 'none' || (kind === 'proven' && /\]\(|https?:/.test(value)) || (kind === 'trial' && packages.get(id)?.kind === 'trial' && packages.get(id).status !== 'dropped')
    || (kind === 'fallback' && requirements.get(id)?.stage === stage)) continue;
  else blocks.push(`"Evidence: ${e}" is not valid; spec-requirements must write "proven: <link>", "trial: WP-…", "fallback: FR-…" (a requirement of stage ${stage}) or "none: <reason>"`);
}
for (const [id, p] of open.filter(([, x]) => x.kind === 'trial')) {
  if (!evidence.some((e) => e.startsWith('trial:') && e.includes(id))) fail(p.file, `is not named under "## Biggest risk"; add the line "Evidence: trial: ${id}"`);
  for (const n of p.needs) if (packages.get(n)?.kind === 'build' && packages.get(n).status !== 'done') fail(p.file, `needs ${n}, which waits for this trial; a trial brings what it needs itself, throwaway code is fine`);
}
if (!evidence.length) blocks.push('"## Biggest risk" in REQUIREMENTS.md has no line "Evidence: …"; spec-requirements must complete it');
const waits = (p) => [...p.needs.filter((n) => packages.get(n)?.status !== 'done'),
  ...(p.kind !== 'trial' && p.stage === stage && blocks.length ? ['the biggest risk'] : []),
  ...(p.kind === 'build' ? [...new Set(p.covers.map((c) => owner.get(c) ?? c))].filter((c) => requirements.get(c)?.status === 'draft').map((c) => `${c} (draft)`) : [])];
const reaches = (from, target, seen = new Set()) => (packages.get(from)?.needs ?? []).some((n) => {
  if (n === target) return true;
  if (seen.has(n)) return false;
  seen.add(n);
  return reaches(n, target, seen);
});
for (const [id, p] of open) {
  for (const n of p.needs) if (packages.get(n)?.status === 'dropped') fail(p.file, `needs ${n}, which was dropped`);
  for (const n of p.needs) if (p.kind === 'build' && packages.get(n)?.checks.length) fail(p.file, `waits for ${n}, which only a human can finish; build on the recommendation, or make it a trial if it can overturn the solution`);
  if (reaches(id, id)) fail(p.file, 'waits for itself through "needs"');
}

// Stages, approval and coverage
const readme = read('README.md');
const approved = (n) => new RegExp(`^- Stage ${n}: approved \\((${ROLES.join('|')}), \\d{4}-\\d{2}-\\d{2}\\)`, 'm').test(readme);
const drafts = [...requirements].filter(([, r]) => r.status !== 'confirmed').map(([id]) => id);
const proposed = [...decisions].filter(([, d]) => d.status === 'proposed').map(([id]) => id);
const builds = (n) => ordered.filter(([, p]) => p.kind === 'build' && p.stage === n && p.status !== 'dropped');
for (let n = 1; n < stage; n += 1) {
  const left = open.filter(([, p]) => p.stage === n).map(([id]) => id);
  if (left.length) fail('REQUIREMENTS.md', `stage ${stage} has begun, but stage ${n} is not finished: ${left.join(', ')}; build that first`);
  if (!builds(n).length) fail('REQUIREMENTS.md', `stage ${stage} has begun, but nothing of stage ${n} was built`);
}
const openBuilds = builds(stage).filter(([, p]) => p.status === 'open');
const tooMany = `${openBuilds.length} open build packages in stage ${stage}, usually at most ${LIMITS.packagesHint}, never more than ${LIMITS.packagesPerStage}; merge packages, or let spec-review move scope to Later`;
if (openBuilds.length > LIMITS.packagesPerStage) fail('docs/work-packages', tooMany);
if (openBuilds.length) {
  if (!approved(stage)) fail('README.md', `build packages exist, but the line "- Stage ${stage}: approved (user, YYYY-MM-DD)" is missing`);
  if (questions.length) fail('docs/work-packages', `build packages exist, but questions are open: ${questions.map((q) => q.match(ID)[0]).join(', ')}`);
}
for (let n = 1; n <= stage; n += 1) {
  const checks = ordered.filter(([, p]) => p.stage === n && p.checks.length && p.status === 'open').map(([id]) => id);
  if (checks.length > 1) fail('docs/work-packages', `stage ${n} has more than one open package for human checks: ${checks.join(', ')}; merge them`);
}

// Coverage per criterion. A finished package counts only if the criterion and the statement above it still read as they did then.
const history = !!git('rev-parse', '--verify', 'HEAD') && git('rev-parse', '--is-shallow-repository').trim() === 'false';
const plain = (text) => text.replace(/\]\([^)]*\)/g, ']').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const meaning = (text, ac) => plain(`${section(text, 'Statement')} ${text.split(/^(?=##)/m).find((p) => p.startsWith(`### ${ac}\n`)) ?? ''}`);
const finishedAt = (file) => {
  if (front(git('show', `HEAD:./${file}`), 'status') !== 'done') return ''; // finished just now, not committed yet
  return git('log', '-1', '--format=%H', '-G^status:', '--', file).trim();
};
const allBuilds = ordered.filter(([, p]) => p.kind === 'build' && p.status !== 'dropped');
const kept = ordered.filter(([, p]) => p.status !== 'dropped');
const finished = new Map(history ? kept.filter(([, p]) => p.status === 'done').map(([id, p]) => [id, finishedAt(p.file)]) : []);
const cache = new Map();
const readAt = (hash, file) => cache.get(hash + file) ?? cache.set(hash + file, git('show', `${hash}:./${file}`)).get(hash + file);
const outdated = (ac, by) => by.length && by.every(([id, p]) => p.status === 'done' && finished.get(id)
  && meaning(readAt(finished.get(id), requirements.get(owner.get(ac)).file), ac) !== meaning(read(requirements.get(owner.get(ac)).file), ac));
const unchecked = [...new Set(open.flatMap(([, p]) => p.checks))];
const recheck = []; // checked by a human, but in an older wording
const uncovered = [];
for (const [id, r] of requirements) {
  if (!allBuilds.length || r.status !== 'confirmed') continue;
  const lacking = [];
  for (const ac of r.criteria) {
    const builders = allBuilds.filter(([, p]) => p.criteria.includes(ac));
    const checks = kept.filter(([, p]) => p.checks.includes(ac));
    if (!builders.length && !checks.length) lacking.push(ac);
    else if (outdated(ac, builders)) lacking.push(`${ac} (changed after ${builders.map(([w]) => w).join(', ')})`);
    if (outdated(ac, checks)) recheck.push(ac);
  }
  if (lacking.length) uncovered.push(`${id}: ${lacking.join(', ')}`);
}

// Generated parts
const at = (id, from = '') => `[${id}](${from}${requirements.get(id)?.file ?? decisions.get(id)?.file ?? packages.get(id)?.file})`;
const table = (head, rows) => [head, head.replace(/[^|]+/g, '---'), ...rows].join('\n');
const generate = (file, name, content) => {
  const text = read(file);
  const area = new RegExp(`(<!-- spec-check:${name} -->\\n)[\\s\\S]*?(<!-- /spec-check:${name} -->)`);
  if (!area.test(text)) { if (content) fail(file, `the markers <!-- spec-check:${name} --> and <!-- /spec-check:${name} --> are missing`); return; }
  const next = text.replace(area, (_, a, b) => `${a}${content ? `${content}\n` : ''}${b}`);
  if (next !== text) writeFileSync(file, next);
};
for (const file of ['REQUIREMENTS.md', 'LEGAL.md', 'DESIGN.md', 'SECURITY.md']) {
  const rows = [...requirements].filter(([, r]) => r.owner === file).map(([id, r]) => `| ${at(id)} | ${r.title} | ${r.stage} | ${r.status} |`);
  if (rows.length || existsSync(file)) generate(file, 'catalog', rows.length ? table('| ID | Title | Stage | Status |', rows) : '');
}
const rows = [...decisions].map(([id, d]) => `| ${at(id)} | ${d.title} | ${d.status} |`);
if (rows.length || existsSync('ARCHITECTURE.md')) generate('ARCHITECTURE.md', 'decisions', rows.length ? table('| ID | Title | Status |', rows) : '');
if (packages.size) {
  const criteria = (p) => [...unchecked, ...recheck].filter((ac) => p.criteria.includes(ac));
  const state = (p) => {
    if (p.status === 'open') return waits(p).length ? `blocked by ${waits(p).join(', ')}` : p.who ? 'waits for a human' : 'ready';
    return p.status;
  };
  const human = (p) => (p.kind === 'build' && p.status !== 'dropped' && criteria(p).length ? `, not checked by a human: ${criteria(p).join(', ')}` : '');
  const next = `# Work packages\n\nGenerated by \`node scripts/spec-check.mjs\`, do not edit. Build them one after the other, from top to bottom.\n\n${
    table('| ID | Title | Kind | Stage | State |', ordered.map(([id, p]) => `| ${at(id)} | ${p.title} | ${p.kind} | ${p.stage} | ${state(p)}${human(p)} |`))}\n`;
  if (next !== read('WORK_PACKAGES.md')) writeFileSync('WORK_PACKAGES.md', next);
}

// All texts together: placeholders, links, dead IDs, groups, names, hashes, size
const rules = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() && !e.name.startsWith('.') && !['node_modules', 'vendor', 'dist', 'build', 'skills'].includes(e.name)) walk(join(dir, e.name));
    else if (e.isFile() && e.name === 'AGENTS.md') rules.push(join(dir, e.name).replaceAll('\\', '/'));
  }
};
walk('.');
const files = [...documents, ...(existsSync('WORK_PACKAGES.md') ? ['WORK_PACKAGES.md'] : []), ...list('docs/requirements'), ...list('docs/decisions'), ...list('docs/work-packages'),
  ...['docs/requirements', 'docs/decisions', 'docs/work-packages'].flatMap(deep), ...rules];
const slugs = (text) => headings(text, '1,6').map((h) => h.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-'));
const people = [...new Set([...git('log', '--format=%an%n%cn').split('\n'), git('config', 'user.name')].map((n) => n.trim()))]
  .filter((n) => n.includes(' ') && !/\bbot\b|claude|codex|copilot|github/i.test(n));
const assumptions = [];
let total = 0;
let generated = 0;
const sizes = [];
for (const file of files) {
  const text = read(file);
  sizes.push([file, words(text)]);
  total += words(text);
  generated += file === 'WORK_PACKAGES.md' ? words(text) : [...text.matchAll(/<!-- spec-check:\w+ -->([\s\S]*?)<!-- \/spec-check/g)].reduce((sum, [, t]) => sum + words(t), 0);
  const finished = packages.get(file.match(/^docs\/work-packages\/([^/]*?)(?:\.md|\/)/)?.[1])?.status;
  if (/\{\{/.test(file.startsWith('docs/requirements/') ? text : prose(text))) fail(file, 'still contains a placeholder {{…}} of the template');
  if (/^```gherkin/m.test(text) && !file.startsWith('docs/requirements/')) fail(file, 'Gherkin belongs only in the requirement; link it');
  for (const name of people) if (text.includes(name)) fail(file, 'contains the name of a person known from Git; use a role');
  for (const [hash] of prose(text).matchAll(/(?<![#\w-])(?=[0-9a-f]*\d)[0-9a-f]{7,40}(?![\w-])/g)) if (git('rev-parse', '--verify', '--quiet', `${hash}^{commit}`)) fail(file, `contains the commit hash ${hash}; Git keeps the history`);
  for (const [, link] of prose(text).matchAll(/\]\(<?([^)\s>]+)>?[^)]*\)/g)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(link)) continue;
    let [path, anchor] = link.split('#');
    try { path = decodeURIComponent(path); anchor = anchor && decodeURIComponent(anchor); } catch { /* keep as written */ }
    const target = path ? normalize(join(dirname(file), path)) : file;
    if (!existsSync(target)) { if (!finished || finished === 'open') fail(file, `dead link ${link}`); } else if (anchor && target.endsWith('.md') && !slugs(read(target)).includes(anchor.toLowerCase())) fail(file, `dead anchor ${link}`);
  }
  // A finished package may name a requirement that was deleted later.
  if (!finished || finished === 'open') for (const id of new Set(text.match(ID))) if (!defined.has(id)) fail(file, `${id} does not exist`);
  for (const [, a] of text.matchAll(/^(?:- )?Assumption: (.*)$/gm)) assumptions.push(`${basename(file, '.md')}: ${a}`);
}
for (const group of new Set([...defined.keys()].map((id) => id.split('-')[1]))) {
  if (!new RegExp(`^\\| *${group} *\\| *[^| ]`, 'm').test(readme)) fail('README.md', `the group ${group} is not explained in the table of groups ("| ${group} | topic |")`);
}
const reserve = !builds(stage).length;
const maxWords = LIMITS.wordsPerStage * Math.max(stage, 1) - (reserve ? LIMITS.wordsReserved : 0);
if (total > maxWords) {
  fail('specification', `${total} words (${generated} generated), at most ${maxWords}${reserve ? ' until the stage has packages' : ''}; shorten or move scope to Later. Largest: ${sizes.sort((a, b) => b[1] - a[1]).slice(0, 3).map(([f, n]) => `${f} (${n})`).join(', ')}`);
}
const bytes = rules.map((f) => [f, Buffer.byteLength(read(f))]);
for (const [f, n] of bytes) if (n > LIMITS.rulesFile) fail(f, `${n} bytes, at most ${LIMITS.rulesFile}`);
const allBytes = bytes.reduce((sum, [, n]) => sum + n, 0);
if (allBytes > LIMITS.rulesAll) fail('AGENTS.md', `all files together ${allBytes} bytes, at most ${LIMITS.rulesAll}`);

// Next free IDs, including those only the history knows, so that none is reused
const highest = new Map();
const past = git('log', '-p', '--format=', '--', 'REQUIREMENTS.md', 'LEGAL.md', 'DESIGN.md', 'ARCHITECTURE.md', 'SECURITY.md', 'docs/requirements', 'docs/decisions', 'docs/work-packages');
for (const id of [...(past.match(ID) ?? []), ...defined.keys()]) {
  const prefix = id.startsWith('WP-') ? 'WP-…' : id.replace(/-\d+$/, '');
  highest.set(prefix, Math.max(highest.get(prefix) ?? 0, number(id)));
}

// Is this copy up to date? Only reads, changes nothing in the repository.
const freshness = () => {
  if (!git('rev-parse', '--verify', 'HEAD')) return '';
  const branch = git('branch', '--show-current').trim();
  const refs = git('ls-remote', 'origin', 'HEAD', ...(branch ? [`refs/heads/${branch}`] : [])).split('\n').filter(Boolean).map((l) => l.split('\t'));
  if (!refs.length) return 'Could not compare with the remote repository; make sure this copy is up to date.';
  const behind = refs.filter(([hash]) => git('merge-base', hash, 'HEAD').trim() !== hash).map(([, ref]) => (ref === 'HEAD' ? 'the default branch' : branch));
  return behind.length ? `OUTDATED: the remote repository has commits on ${behind.join(' and ')} that are missing here. Get them before deciding anything.` : '';
};

// Report
const print = (name, items) => { if (items.length) console.log(`${name} (${items.length})\n${items.map((i) => `  ${i}`).join('\n')}`); };
console.log(`Stage ${stage}${overview.match(/^Current stage: \d+(.*)$/m)?.[1] ?? ''}`);
const age = freshness();
if (age) console.log(age);
console.log(`${requirements.size} requirements, ${decisions.size} decisions, ${total} of ${maxWords} words, ${generated} of them generated`);
for (const b of blocks) console.log(`PLANNING BLOCKED: ${b}`);
const missing = [
  !requirements.size && 'requirements', !existsSync('ARCHITECTURE.md') && 'ARCHITECTURE.md', !existsSync('SECURITY.md') && 'SECURITY.md',
  drafts.length && `drafts ${drafts.join(', ')}`, proposed.length && `proposed ${proposed.join(', ')}`,
  questions.length && 'open questions', blocks.length && 'answer to the biggest risk', !approved(stage) && 'approval in README.md',
  errors.length && `${errors.length} error(s) below`,
].filter(Boolean);
console.log(missing.length ? `Not free to build, missing: ${missing.join('; ')}` : 'Free to build');
print('Open questions', questions);
print('Assumptions', assumptions);
const line = ([id, p]) => `${id} ${p.title}${p.kind === 'build' ? '' : ` (${p.kind})`}`;
print('Needs a package', uncovered);
if (allBuilds.some(([, p]) => p.status === 'done') && !history) console.log('Could not check whether requirements changed after their package was finished: the full Git history is missing.');
print('Not checked by a human', [...unchecked, ...recheck.map((ac) => `${ac} (changed after the check, needs a new package for human checks)`)]);
print('Ready', open.filter(([, p]) => !waits(p).length && !p.who).map(line));
print('Waits for a human', open.filter(([, p]) => !waits(p).length && p.who).map((e) => `${line(e)}, once an agent has prepared it: ${e[1].goal}`));
print('Blocked', open.filter(([, p]) => waits(p).length).map((e) => `${line(e)} ← ${waits(e[1]).join(', ')}`));
if (packages.size) console.log(`Done ${ordered.filter(([, p]) => p.status === 'done').length} of ${ordered.filter(([, p]) => p.status !== 'dropped').length} packages`);
if (builds(stage).length) {
  const rest = open.some(([, p]) => p.stage === stage) || uncovered.length || recheck.length || missing.length;
  console.log(rest ? `Stage ${stage} is not finished: do not publish it and do not begin the next one.` : history ? `Stage ${stage} is finished.` : `Whether stage ${stage} is finished cannot be told without the full Git history. Do not publish yet.`);
}
if (git('rev-parse', '--is-shallow-repository').trim() === 'true') console.log('Next free IDs: unknown, this copy lacks the Git history. Run "git fetch --unshallow" first.');
else if (highest.size) console.log(`Next free IDs: ${[...highest].sort().map(([p, n]) => `${p}-${String(n + 1).padStart(2, '0')}`).join(', ')}`);
if (openBuilds.length > LIMITS.packagesHint && openBuilds.length <= LIMITS.packagesPerStage) console.log(`NOTE ${tooMany}`);
for (const e of errors) console.log(`ERROR ${e}`);
process.exit(errors.length ? 1 : 0);
