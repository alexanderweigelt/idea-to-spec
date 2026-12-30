#!/usr/bin/env node
// Checks the specification without AI, renews every generated part (catalogs, WORK_PACKAGES.md, the criteria in the packages)
// and shows the current state. Run it after every change by hand.
// Usage: node scripts/spec-check.mjs   Exit code 1 = at least one ERROR.
//        node scripts/spec-check.mjs --same AC-GROUP-01   A changed criterion still means the same as in its finished package.
// Never raise the limits to get rid of an error, and never suggest it: shorten, or move scope to Later.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, normalize, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIMITS = {
  wordsPerStage: 5000, // documents, requirements and decisions; packages, AGENTS.md and generated parts do not count
  packagesHint: 5, packagesPerStage: 8, // open build packages of the current stage
  packageWords: 250, rounds: 3, // without generated parts and defects; the third round is the last one
  fileLines: 40, // without blank lines
  rulesFile: 4 * 1024, rulesAll: 12 * 1024, // bytes of AGENTS.md; the first one also of docs/PLANNING_RULES.md
};
const ROLES = ['user', 'given', 'standard', 'delegated'];
const OWNERS = { FR: ['REQUIREMENTS.md', 'LEGAL.md'], DES: ['DESIGN.md'], SEC: ['SECURITY.md'] };
const ARC42 = ['Introduction and Goals', 'Constraints', 'Context and Scope', 'Solution Strategy', 'Building Block View', 'Runtime View',
  'Deployment View', 'Crosscutting Concepts', 'Architecture Decisions', 'Quality Requirements', 'Risks and Technical Debt', 'Glossary'];
const DESIGN = ['Overview', 'Colors', 'Typography', 'Layout', 'Elevation & Depth', 'Shapes', 'Motion & Micro-interaction', 'Voice & Content Strategy', 'Components', "Do's and Don'ts"];
const SECTIONS = {
  requirement: ['Statement', 'Rationale', 'Acceptance criteria', 'Failure cases in real use'],
  decision: ['Context and Problem Statement', 'Decision Drivers', 'Considered Options', 'Decision Outcome', 'Pros and Cons of the Options', 'More Information'],
  package: ['Goal', 'What applies', 'Open defects', 'Acceptance criteria', 'Passed when', 'Result'],
};
const ID = /\b(?:FR|DES|SEC|AC|ADR|OQ|WP)-[A-Z][A-Z0-9]*-\d{2,}\b/g;

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const same = process.argv[2] === '--same' ? process.argv.slice(3) : [];
const errors = [];
const updated = new Set();
const write = (file, text) => { if (text !== read(file)) { writeFileSync(file, text); updated.add(file); } };
const fail = (file, message) => errors.push(`${file}: ${message}`);
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : '');
const list = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => `${dir}/${f}`) : []);
const deep = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).flatMap((e) => [...list(`${dir}/${e.name}`), ...deep(`${dir}/${e.name}`)]) : []);
const words = (text) => text.replace(new RegExp(`\\[[^\\]]*(?:${ID.source})\\)?\\]\\([^)]*\\)`, 'g'), 'link').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const prose = (text) => text.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]*`/g, '');
const generatedPart = /<!-- spec-check:(\w+) -->\n([\s\S]*?)<!-- \/spec-check:\1 -->/g;
const byHand = (text) => text.replace(generatedPart, '');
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

// IDs that exist, each with the place where it is defined, and what they are called
const defined = new Map();
const names = new Map();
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
  const [, id, name] = line.match(/^- ((?:FR|DES|SEC)-[A-Z][A-Z0-9]*-\d{2,}) [–—-] (\S.*)/) ?? [];
  if (id) { define(id, 'REQUIREMENTS.md, Later'); names.set(id, name); }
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
  names.set(id, r.title);
  if (!r.title) fail(file, `the first line must be "# ${id} – title"`);
  if (!head) fail(file, 'the second line must be "Owner: … · Stage: 1 · Status: draft" or "confirmed"');
  else if (!OWNERS[id.split('-')[0]].includes(r.owner)) fail(file, `the owner must be ${OWNERS[id.split('-')[0]].join(' or ')}`);
  if (r.stage > stage) fail(file, `belongs to stage ${r.stage}, but only stage ${stage} is planned; keep one line under Later`);
  onlySections(file, text, SECTIONS.requirement);
  maxLines(file, text);
  r.statement = section(text, 'Statement');
  if (section(text, 'Statement').split('\n').filter((l) => l.trim()).length !== 1) fail(file, 'Statement must be one sentence on one line');
  const source = text.match(/^source: (.*)$/m)?.[1];
  if (source === undefined ? !/^(?:- )?Assumption: \S/m.test(text) : !rolesOk(source)) fail(file, `needs "source: ${ROLES.join(' | ')}" or a line "Assumption: …"`);
  const criteria = section(text, 'Acceptance criteria').split(/^(?=### )/m).filter((p) => p.trim());
  if (!criteria.length) fail(file, 'has no acceptance criterion');
  const untitled = [];
  for (const part of criteria) {
    const [, ac, name] = part.match(/^### (AC-[A-Z][A-Z0-9]*-\d{2,})(?: [–—-] (\S.*?))?\s*\n/) ?? [];
    if (!ac) { fail(file, `"${part.split('\n')[0]}" must be a heading like \`### AC-GROUP-01 – title\``); continue; }
    if (!name) untitled.push(ac);
    define(ac, file);
    names.set(ac, name ?? r.title);
    r.criteria.push(ac);
    owner.set(ac, id);
    const steps = part.match(/^```gherkin\n([\s\S]*?)^```/m)?.[1].split('\n').map((l) => l.trim()).filter(Boolean) ?? [];
    if (!['Given', 'When', 'Then'].every((k) => steps.some((s) => s.startsWith(`${k} `)))) fail(file, `${ac} needs a gherkin block with Given, When and Then`);
    const odd = steps.find((s) => !/^(Given |When |Then |And |But |Scenario|Examples:|\|)/.test(s));
    if (odd) fail(file, `${ac}: "${odd.slice(0, 50)}" is not a Gherkin step; one step per line, English keywords`);
  }
  if (untitled.length) fail(file, `add a short title that says what is checked, like \`### ${untitled[0]} – title\`, to ${untitled.map((ac) => `\`${ac}\``).join(', ')}`);
}

// Decisions
const decisions = new Map();
for (const file of list('docs/decisions')) {
  const text = read(file);
  const id = ownId(file, 'ADR');
  if (!id) continue;
  const d = { file, title: title(text, id), status: front(text, 'status'), stays: /^No rebuild: \S/m.test(text) };
  decisions.set(id, d);
  names.set(id, d.title);
  if (!d.title) fail(file, `needs the heading "# ${id} – title"`);
  if (!/^(proposed|accepted|rejected|deprecated|superseded by ADR-[A-Z][A-Z0-9]*-\d{2,})$/.test(d.status ?? '')) fail(file, 'status must be proposed, accepted, rejected, deprecated or superseded by ADR-GROUP-01');
  if (!rolesOk(front(text, 'decision-makers'))) fail(file, `decision-makers must be a role: ${ROLES.join(', ')}`);
  onlySections(file, text, SECTIONS.decision);
  for (const s of ['Context and Problem Statement', 'Considered Options', 'Decision Outcome']) if (!section(text, s)) fail(file, `section "${s}" is missing or empty`);
  maxLines(file, text);
}

// Packages
// The wording of a criterion as it was copied into a package: requirement → its blocks
const copied = (text) => new Map([...text.matchAll(generatedPart)].filter((m) => m[1] === 'criteria').flatMap((m) => m[2].split(/^(?=### )/m).slice(1)).map((block) => {
  const [top, ...parts] = block.split(/^(?=#### )/m);
  return [top.match(ID)?.[0], { top, parts: new Map(parts.map((part) => [part.match(ID)?.[0], part])) }];
}));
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
  names.set(id, p.title);
  p.live = ['open', 'review'].includes(p.status);
  p.defects = section(text, 'Open defects');
  p.round = Number(front(text, 'round') ?? (p.defects ? 1 : 0));
  p.urgent = front(text, 'urgent');
  p.copy = copied(text);
  p.names = new Set(text.match(ID));
  if (!p.title) fail(file, `needs the heading "# ${id} – title"`);
  if (!['open', 'review', 'done', 'dropped'].includes(p.status)) fail(file, 'status must be open, review, done or dropped');
  if (p.status === 'review' && !p.round) fail(file, 'waits for acceptance, but the line "round: 1" is missing');
  if (!(p.round >= 0 && p.round <= LIMITS.rounds)) fail(file, `round must be a number up to ${LIMITS.rounds}; what the last round left unmet goes into a new package`);
  if (p.urgent === '') fail(file, '"urgent" must say which danger this package removes; leave the line out otherwise');
  if (!['build', 'clarify', 'trial'].includes(p.kind)) fail(file, 'kind must be build, clarify or trial');
  if (!(p.stage >= 1 && p.stage <= stage)) fail(file, `stage must be a number up to ${stage}`);
  if (!section(text, 'Goal')) fail(file, 'Goal is empty');
  onlySections(file, text, p.kind === 'build' ? SECTIONS.package.slice(0, 4) : SECTIONS.package);
  if (p.kind === 'build' && p.live && !section(text, 'What applies')) fail(file, '"What applies" is empty; say in one sentence each what design, architecture and security demand here, with a link');
  if (p.status === 'done' && p.defects) fail(file, 'is done, but has open defects; delete a defect only when it is fixed');
  // What the package promises: single criteria, or all criteria of a requirement
  // A finished package promised what a requirement held at that time, not what was added later.
  p.criteria = [...new Set(p.covers.flatMap((c) => (p.status === 'done' && p.copy.has(c) ? [...p.copy.get(c).parts.keys()].filter((ac) => owner.has(ac)) : requirements.get(c)?.criteria ?? (owner.has(c) ? [c] : []))))];
  const who = front(text, 'human');
  p.who = p.kind === 'build' ? undefined : who?.replace(/^\[|\]$/g, '').trim() || undefined;
  p.checks = p.kind === 'clarify' && p.who ? p.criteria : [];
  if (p.live) for (const id of p.checks) {
    if (!section(text, 'Passed when').split('\n').some((l) => l.includes(id) && / [–—-] \S/.test(l))) fail(file, `"Passed when" needs a line for ${id} like \`- ${id} – what counts as success\``);
  }
  if (who !== undefined && p.kind === 'build') fail(file, '"human" belongs only in a package of kind clarify or trial');
  if (who !== undefined && (!/^\[[^\]]*\]$/.test(who) || who.match(ID))) fail(file, '"human" names the role that checks, e.g. [user]; the criteria belong in "covers". Leave the line out if an agent can do it');
  if (p.kind === 'clarify' && p.who && p.live && !p.checks.length) fail(file, '"covers" must name the criteria a human checks here');
  p.answered = !!section(text, 'Result');
  p.goal = section(text, 'Goal').split('\n')[0];
  if (p.kind === 'build' && !p.covers.length) fail(file, '"covers" names no criterion or requirement');
  if (p.kind !== 'build' && !section(text, 'Passed when')) fail(file, '"Passed when" is empty');
  if (p.kind !== 'build' && p.status === 'done' && !section(text, 'Result')) fail(file, 'is done, but Result is empty');
  p.accepted = p.checks.filter((ac) => section(text, 'Result').split('\n').some((l) => /^- Risk accepted \((user|given)\): .* [–—-] \S/.test(l) && l.includes(ac)));
  if (p.checks.length && p.status === 'done' && !/^Passed: \S/.test(section(text, 'Result')) && p.accepted.length < p.checks.length) fail(file, 'is done only when a human has checked everything: Result must begin with "Passed: ", or a human accepts the risk: `- Risk accepted (user): AC-GROUP-01 – reason`');
  if (p.kind === 'trial' && p.status === 'done' && !/^(Passed|Failed): \S/.test(section(text, 'Result'))) fail(file, 'Result of a trial must begin with "Passed: " or "Failed: "');
  p.failed = p.kind === 'trial' && p.status === 'done' && /^Failed: /.test(section(text, 'Result'));
  const own = words(byHand(text)) - words(p.defects);
  if (own > LIMITS.packageWords) fail(file, `${own} words, at most ${LIMITS.packageWords}; evidence and progress belong in the pull request`);
}
const number = (id) => Number(id.match(/\d+$/)[0]);
const numbered = [...packages].sort(([a], [b]) => number(a) - number(b));
numbered.forEach(([id, p], i) => {
  if (i && number(numbered[i - 1][0]) === number(id)) fail(p.file, `has the same number as ${numbered[i - 1][0]}; packages are numbered across all groups, the number is the order`);
});
// A package that removes a danger comes before all others.
const first = ([, p]) => p.live && !!p.urgent;
const ordered = [...numbered.filter(first), ...numbered.filter((e) => !first(e))];
const open = ordered.filter(([, p]) => p.live);

// Planning goes on only with a valid answer to the biggest risk
const evidence = [...section(overview, 'Biggest risk').matchAll(/^(?:- )?Evidence:[ \t]*(.*)$/gm)].map((m) => m[1]);
const blocks = open.filter(([, p]) => p.kind === 'trial').map(([id, p]) => (p.answered ? `${id} has a result, set "status: done"` : p.who ? `${id} waits for a human (${p.who}), once an agent has prepared it: ${p.goal}` : `an agent must carry out ${id}`));
for (const e of evidence) {
  const [, kind, value] = e.match(/^(proven|trial|fallback|none): *(\S.*)$/) ?? [];
  const id = value?.match(ID)?.[0];
  if (packages.get(id)?.failed) blocks.push(`${id} failed; spec-requirements must agree with the project lead how goal or solution changes`);
  else if (kind === 'none' || (kind === 'proven' && /\]\(|https?:/.test(value)) || (kind === 'trial' && packages.get(id)?.kind === 'trial' && packages.get(id).status !== 'dropped')
    || (kind === 'fallback' && requirements.get(id)?.stage === stage)) continue;
  else blocks.push(`\`Evidence: ${e}\` is not valid; spec-requirements must write "proven: <link>", "trial: WP-…", "fallback: FR-…" (a requirement of stage ${stage}) or "none: <reason>"`);
}
for (const [id, p] of open.filter(([, x]) => x.kind === 'trial')) {
  if (!evidence.some((e) => e.startsWith('trial:') && e.includes(id))) fail(p.file, `is not named under "## Biggest risk"; add the line \`Evidence: trial: ${id}\``);
  for (const n of p.needs) if (packages.get(n)?.kind === 'build' && packages.get(n).status !== 'done') fail(p.file, `needs ${n}, which waits for this trial; a trial brings what it needs itself, throwaway code is fine`);
}
if (!evidence.length) blocks.push('"## Biggest risk" in REQUIREMENTS.md has no line "Evidence: …"; spec-requirements must complete it');
const waits = (p) => [...p.needs.filter((n) => packages.get(n)?.status !== 'done'),
  ...(p.kind !== 'trial' && !p.urgent && p.stage === stage && blocks.length ? ['the biggest risk'] : []),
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
const openBuilds = builds(stage).filter(([, p]) => p.live);
const tooMany = `${openBuilds.length} open build packages in stage ${stage}, usually at most ${LIMITS.packagesHint}, never more than ${LIMITS.packagesPerStage}; merge packages, or let spec-review move scope to Later`;
if (openBuilds.length > LIMITS.packagesPerStage) fail('docs/work-packages', tooMany);
if (openBuilds.length) {
  if (!approved(stage)) fail('README.md', `build packages exist, but the line "- Stage ${stage}: approved (user, YYYY-MM-DD)" is missing`);
  if (questions.length) fail('docs/work-packages', `build packages exist, but questions are open: ${questions.join(' | ')}`);
}
for (let n = 1; n <= stage; n += 1) {
  const checks = ordered.filter(([, p]) => p.stage === n && p.checks.length && p.live).map(([id]) => id);
  if (checks.length > 1) fail('docs/work-packages', `stage ${n} has more than one open package for human checks: ${checks.join(', ')}; merge them`);
}

// Nobody should have to look an ID up: a bare ID in a text becomes a link with its title.
const place = (id) => (owner.has(id) ? requirements.get(owner.get(id)) : requirements.get(id) ?? decisions.get(id) ?? packages.get(id))?.file;
const link = (id, from) => `[${names.get(id).replace(/[[\]|]/g, '')} (${id})](${posix.relative(posix.dirname(from), place(id))})`;
const linked = (text, from) => text.replace(new RegExp(`\\[(?!${ID.source}\\])[^\\]]*\\]\\([^)]*\\)|\`[^\`]*\`|<[^>]*>|\\[(${ID.source})\\]\\([^)]*\\)|(?<![\\w/\\[-])(${ID.source})(?![\\w\\]/-]|\\.md)`, 'g'),
  (all, a, b) => (place(a ?? b) && names.get(a ?? b) ? link(a ?? b, from) : all));
const linkFile = (file) => {
  let skip = '';
  const lines = read(file).split('\n').map((l, i) => {
    if (l === '---' && (i === 0 || skip === '---')) { skip = skip ? '' : '---'; return l; }
    if (l.startsWith('```') && ['', '```'].includes(skip)) { skip = skip ? '' : '```'; return l; }
    if (/^<!-- spec-check:/.test(l)) skip = 'generated';
    if (/^<!-- \/spec-check:/.test(l)) { skip = ''; return l; }
    if (skip || l.startsWith('#')) return l;
    const [, start, rest] = l.match(/^(- (?:OQ|FR|DES|SEC)-[A-Z][A-Z0-9]*-\d{2,} [–—-] )(.*)$/) ?? [, '', l];
    return start + linked(rest, file);
  });
  write(file, lines.join('\n'));
};
[...documents, ...[...requirements, ...decisions, ...[...packages].filter(([, p]) => p.live)].map(([, x]) => x.file)].forEach(linkFile);

// Each package holds the full wording of what it promises. In a finished one it stays as it was accepted.
const german = /^## IDs lesen/m.test(readme);
const say = (en, de) => (german ? de : en);
const plain = (text) => text.replace(/\]\([^)]*\)/g, ']').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const criterion = (text, ac) => section(text, 'Acceptance criteria').split(/^(?=### )/m).find((part) => part.match(ID)?.[0] === ac)?.trim() ?? '';
const body = (part) => part.split('\n').slice(1).join('\n');
const sentence = (id) => section(read(requirements.get(id).file), 'Statement').replace(/\]\((?!\.\.\/|#|[a-z]+:)/gi, '](../requirements/');
const allBuilds = ordered.filter(([, p]) => p.kind === 'build' && p.status !== 'dropped');
const kept = ordered.filter(([, p]) => p.status !== 'dropped');
const fresh = (ac) => `#### ${criterion(read(requirements.get(owner.get(ac)).file), ac).slice(4)}\n\n`;
const elsewhere = (p, id) => {
  const groups = new Map();
  for (const ac of requirements.get(id).criteria.filter((x) => !p.criteria.includes(x))) {
    const by = allBuilds.find(([, x]) => x.criteria.includes(ac))?.[0];
    if (by) groups.set(by, [...(groups.get(by) ?? []), names.get(ac)]);
  }
  return [...groups].map(([by, titles]) => `- ${packages.get(by).status === 'done' ? say('Works already, from', 'Gibt es schon, aus') : say('Not in this package but in', 'Nicht in diesem Paket, sondern in')} ${link(by, p.file)}: ${titles.join('; ')}\n`).join('');
};
const differs = (p, ac) => {
  const copy = p.copy.get(owner.get(ac));
  if (!copy?.parts.has(ac)) return 'criterion';
  if (plain(copy.top.split('\n')[1] ?? '') !== plain(sentence(owner.get(ac)))) return 'sentence';
  return plain(body(copy.parts.get(ac))) === plain(body(criterion(read(requirements.get(owner.get(ac)).file), ac))) ? '' : 'criterion';
};
for (const id of same) if (!requirements.has(id) && !owner.has(id)) fail('--same', `${id} is no requirement or criterion`);
for (const [, p] of kept) {
  const finished = p.status === 'done' && p.copy.size;
  if (finished) for (const id of same) for (const ac of p.criteria.filter((x) => x === id || owner.get(x) === id)) {
    const copy = p.copy.get(owner.get(ac));
    if (id === ac && differs(p, ac) === 'sentence') { fail(p.file, `the sentence above ${ac} changed as well; confirm the whole requirement: \`--same ${owner.get(ac)}\``); continue; }
    copy.parts.set(ac, fresh(ac));
    if (id !== ac && ac === p.criteria.filter((x) => owner.get(x) === id).at(-1)) copy.top = copy.top.replace(/\n.*/, () => `\n${sentence(id)}`);
  }
  if (!finished) p.copy = new Map([...new Set(p.criteria.map((ac) => owner.get(ac)))].map((id) => [id, {
    top: `### ${link(id, p.file)}\n${sentence(id)}\n${elsewhere(p, id).replace(/^(?=.)/, '\n')}\n`,
    parts: new Map(p.criteria.filter((ac) => owner.get(ac) === id).map((ac) => [ac, fresh(ac)])),
  }]));
  if (!p.copy.size) continue;
  const gone = (ac) => finished && !p.covers.includes(ac) && !p.covers.some((c) => p.copy.get(c)?.parts.has(ac));
  const content = [...p.copy.values()].map(({ top, parts }) => ({ top, left: [...parts].filter(([ac]) => !gone(ac)) })).filter((b) => b.left.length)
    .map((b) => b.top + b.left.map(([, part]) => part).join('')).join('');
  const note = finished || p.status === 'done' ? say('The wording that was accepted. The current one is in the linked requirement.', 'Der Wortlaut, der abgenommen wurde. Der aktuelle steht in der verlinkten Anforderung.')
    : say('Copied by the check script from the linked requirements. Change it only there; if the two differ, the requirement holds.', 'Vom Prüfskript aus den verlinkten Anforderungen übernommen. Nur dort ändern; bei Abweichung gilt die Anforderung.');
  const area = `<!-- spec-check:criteria -->\n_${note}_\n\n${content.trimEnd()}\n<!-- /spec-check:criteria -->`;
  const text = read(p.file);
  const old = [...text.matchAll(generatedPart)].find((m) => m[1] === 'criteria')?.[0];
  write(p.file, old ? text.replace(old, () => area) : `${text.trimEnd()}\n\n## Acceptance criteria\n${area}\n`);
}

// Coverage per criterion. A finished package counts only if the criterion and the sentence above it still read as accepted.
const outdated = (ac, by) => by.length > 0 && by.every(([, p]) => p.status === 'done' && differs(p, ac));
const checkedOpen = [...new Set(open.flatMap(([, p]) => p.checks))];
const recheck = []; // checked by a human, but in an older wording
const uncovered = [];
const built = new Map(); // requirement → number of its criteria that work
for (const [id, r] of requirements) {
  if (!allBuilds.length || r.status !== 'confirmed') continue;
  for (const ac of r.criteria) {
    const builders = allBuilds.filter(([, p]) => p.criteria.includes(ac));
    const checks = kept.filter(([, p]) => p.checks.includes(ac));
    if (builders.some(([, p]) => p.status === 'done' && !differs(p, ac))) built.set(id, (built.get(id) ?? 0) + 1);
    if (!builders.length && !checks.length) uncovered.push(ac);
    else if (outdated(ac, builders)) uncovered.push(`${ac} changed after it was built in ${builders.map(([w]) => w).join(', ')}. If it still means the same, someone other than the author of the change runs \`node scripts/spec-check.mjs --same ${differs(builders[0][1], ac) === 'sentence' ? id : ac}\``);
    if (outdated(ac, checks)) recheck.push(ac);
  }
}
const risky = [...new Set(kept.filter(([, p]) => p.status === 'done').flatMap(([, p]) => p.accepted))].filter((ac) => owner.has(ac) && !checkedOpen.includes(ac) && !recheck.includes(ac));
for (const [id, d] of decisions) {
  const next = d.status?.match(/^superseded by (\S+)$/)?.[1];
  if (next && allBuilds.some(([, p]) => p.status === 'done') && !decisions.get(next)?.stays && !kept.some(([, p]) => p.names.has(next))) uncovered.push(`${next} replaces ${id}, but no package names it. Add one for the rebuilding, or write \`No rebuild: <reason>\` into the new decision`);
}

// Criteria that changed since their open package was cut, so that nobody quietly makes the own criterion easier.
// Consent to a change shows in the requirement: it was set to draft and confirmed again.
const history = !!git('rev-parse', '--verify', 'HEAD') && git('rev-parse', '--is-shallow-repository').trim() === 'false';
const changed = [];
if (history) for (const [wp, p] of open.filter(([, x]) => x.kind === 'build')) {
  const cut = git('log', '--diff-filter=A', '-1', '--format=%H', '--', p.file).trim();
  if (!cut) continue;
  const then = copied(git('show', `${cut}:./${p.file}`).replace(/\r\n/g, '\n'));
  for (const id of new Set([...then.keys(), ...p.copy.keys()])) {
    const copy = then.get(id);
    if (copy && requirements.has(id) && plain(copy.top.split('\n')[1]) === plain(sentence(id))
      && [...copy.parts].every(([ac, part]) => owner.has(ac) && plain(body(part)) === plain(body(criterion(read(requirements.get(owner.get(ac)).file), ac))))) continue;
    const file = requirements.get(id)?.file ?? `docs/requirements/${id}.md`;
    const agreed = git('log', '-1', '--format=%H', '-G^Owner: .* Status: ', '--', file).trim();
    const text = agreed ? git('show', `${agreed}:./${file}`).replace(/\r\n/g, '\n') : '';
    const later = agreed !== cut && git('merge-base', cut, agreed || cut).trim() === cut && / · Status: confirmed$/m.test(text);
    if (!copy && !text) continue;
    const old = (ac) => (later || !copy ? criterion(text, ac) : copy.parts.get(ac)) ?? '';
    const before = later || !copy ? section(text, 'Statement') : copy.top.split('\n')[1];
    if (requirements.has(id) && plain(before) !== plain(sentence(id))) changed.push(`the sentence of ${id}, for ${wp}`);
    for (const ac of new Set([...(copy?.parts.keys() ?? []), ...(copy ? [] : p.covers.filter((c) => c.startsWith('AC-') && criterion(text, c))), ...p.criteria.filter((c) => owner.get(c) === id)])) {
      if (!old(ac)) continue;
      if (!owner.has(ac)) changed.push(`${ac} was removed${old(ac).split('\n')[0].replace(/^#+ \S+(?: [–—-] )?(.*)$/, (_, name) => (name ? `: ${name}` : ''))}, for ${wp}`);
      else if (plain(body(old(ac))) !== plain(body(criterion(read(requirements.get(owner.get(ac)).file), ac))) && p.criteria.includes(ac)) changed.push(`${ac}, for ${wp}`);
    }
  }
}

// Generated parts
const table = (head, rows) => [head, head.replace(/[^|]+/g, '---'), ...rows].join('\n');
const generate = (file, name, content) => {
  const text = read(file);
  const area = new RegExp(`(<!-- spec-check:${name} -->\\n)[\\s\\S]*?(<!-- /spec-check:${name} -->)`);
  if (!area.test(text)) { if (content) fail(file, `the markers <!-- spec-check:${name} --> and <!-- /spec-check:${name} --> are missing`); return; }
  write(file, text.replace(area, (_, a, b) => `${a}${content ? `${say('_Generated from the linked files, change it only there._', '_Aus den verlinkten Dateien erzeugt, nur dort ändern._')}\n\n${content}\n` : ''}${b}`));
};
const entry = (id) => `[${names.get(id)}](${place(id)}) | ${id}`;
const works = (id, r) => (!built.get(id) ? 'no' : built.get(id) < r.criteria.length ? 'partly' : 'yes');
for (const file of ['REQUIREMENTS.md', 'LEGAL.md', 'DESIGN.md', 'SECURITY.md']) {
  const rows = [...requirements].filter(([, r]) => r.owner === file).map(([id, r]) => `| ${entry(id)} | ${r.stage} | ${r.status} | ${works(id, r)} |`);
  if (rows.length || existsSync(file)) generate(file, 'catalog', rows.length ? table('| Requirement | ID | Stage | Status | Built |', rows) : '');
}
const rows = [...decisions].map(([id, d]) => `| ${entry(id)} | ${linked(d.status ?? '', 'ARCHITECTURE.md')} |`);
if (rows.length || existsSync('ARCHITECTURE.md')) generate('ARCHITECTURE.md', 'decisions', rows.length ? table('| Decision | ID | Status |', rows) : '');
// Where a begun package stands. Only the package file says so, on whichever branch it is worked on.
const progress = ({ status, round, defects }) => {
  if (status === 'review') return `waits for acceptance, round ${round}`;
  if (!round || status !== 'open') return '';
  if (!defects) return `being built, round ${round}`;
  if (round === 1) return 'rejected in round 1, defects to fix';
  if (round === 2) return /^(?:- )?Cause: \S/m.test(defects) ? 'rejected twice, cause known, one last round' : 'stopped after two rounds: find the cause first and add it as `- Cause: …` to the defects';
  return 'the last round is over: move the unmet criteria into a new package, about which the project lead decides, and finish this one';
};
if (packages.size) {
  const list = (acs) => acs.map((ac) => linked(ac, 'WORK_PACKAGES.md')).join(', ');
  const state = (p) => (!p.live ? p.status : waits(p).length ? `blocked by ${list(waits(p))}` : progress(p) || (p.who ? 'waits for a human' : 'ready'));
  const human = (p) => {
    if (p.kind !== 'build' || p.status === 'dropped') return '';
    const [no, risk] = [[...checkedOpen, ...recheck], risky].map((acs) => acs.filter((ac) => p.criteria.includes(ac)));
    return `${no.length ? `; not checked by a human: ${list(no)}` : ''}${risk.length ? `; never checked, risk accepted: ${list(risk)}` : ''}`;
  };
  write('WORK_PACKAGES.md', `# Work packages\n\n${say('Generated by `node scripts/spec-check.mjs` from the package files, do not edit. The order is from top to bottom.', 'Von `node scripts/spec-check.mjs` aus den Paketdateien erzeugt, nicht ändern. Die Reihenfolge gilt von oben nach unten.')}\n\n${
    table('| Package | ID | Kind | Stage | State |', ordered.map(([id, p]) => `| ${entry(id)} | ${p.kind} | ${p.stage} | ${p.live && p.urgent ? 'URGENT, ' : ''}${state(p)}${human(p)} |`))}\n`);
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
const sizes = [];
for (const file of files) {
  const text = read(file);
  if (!/^(WORK_PACKAGES|docs\/work-packages\/[^/]+)\.md$/.test(file) && !rules.includes(file)) sizes.push([file, words(byHand(text))]);
  total = sizes.reduce((sum, [, n]) => sum + n, 0);
  const pack = packages.get(file.match(/^docs\/work-packages\/([^/]*?)(?:\.md|\/)/)?.[1]);
  const finished = pack && !pack.live;
  if (/\{\{/.test(file.startsWith('docs/requirements/') ? text : prose(text))) fail(file, 'still contains a placeholder {{…}} of the template');
  if (/^```gherkin/m.test(byHand(text)) && !file.startsWith('docs/requirements/')) fail(file, 'Gherkin belongs only in the requirement; link it');
  for (const name of people) if (text.includes(name)) fail(file, 'contains the name of a person known from Git; use a role');
  for (const [hash] of prose(text).matchAll(/(?<![#\w-])(?=[0-9a-f]*\d)[0-9a-f]{7,40}(?![\w-])/g)) if (git('rev-parse', '--verify', '--quiet', `${hash}^{commit}`)) fail(file, `contains the commit hash ${hash}; Git keeps the history`);
  for (const [, link] of prose(text).matchAll(/\]\(<?([^)\s>]+)>?[^)]*\)/g)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(link)) continue;
    let [path, anchor] = link.split('#');
    try { path = decodeURIComponent(path); anchor = anchor && decodeURIComponent(anchor); } catch { /* keep as written */ }
    const target = path ? normalize(join(dirname(file), path)) : file;
    if (!existsSync(target)) { if (!finished) fail(file, `dead link ${link}`); } else if (anchor && target.endsWith('.md') && !slugs(read(target)).some((x) => x === anchor.toLowerCase() || x.startsWith(`${anchor.toLowerCase()}--`))) fail(file, `dead anchor ${link}`);
  }
  // A finished package may name a requirement that was deleted later.
  if (!finished) for (const id of new Set(text.match(ID))) if (!defined.has(id)) fail(file, `${id} does not exist${pack?.covers.includes(id) ? '; take it out of "covers", and if nothing is left, set `status: dropped`' : ''}`);
  for (const [, a] of text.matchAll(/^(?:- )?Assumption: (.*)$/gm)) assumptions.push(`${names.has(basename(file, '.md')) ? basename(file, '.md') : file}: ${a}`);
}
for (const group of new Set([...defined.keys()].map((id) => id.split('-')[1]))) {
  if (!new RegExp(`^\\| *${group} *\\| *[^| ]`, 'm').test(readme)) fail('README.md', `the group ${group} is not explained in the table of groups ("| ${group} | topic |")`);
}
const maxWords = LIMITS.wordsPerStage * Math.max(stage, 1);
const notes = [];
if (total > maxWords) {
  const text = `${total} words in documents, requirements and decisions, at most ${maxWords}. Largest: ${sizes.sort((a, b) => b[1] - a[1]).slice(0, 3).map(([f, n]) => `${f} (${n})`).join(', ')}`;
  if (builds(stage).length) notes.push(`${text}. This stops no package; the next stage has that much less`);
  else fail('specification', `${text}; shorten or move scope to Later`);
}
const planning = 'docs/PLANNING_RULES.md';
if (Buffer.byteLength(read(planning)) > LIMITS.rulesFile) fail(planning, `${Buffer.byteLength(read(planning))} bytes, at most ${LIMITS.rulesFile}; shorten the rules of this project below the end mark`);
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

// Is this copy up to date, and what is being built on other branches? Only reads, changes nothing in the repository.
const remote = [];
const away = new Map(); // package → where it is being built
if (git('rev-parse', '--verify', 'HEAD')) {
  const branch = git('branch', '--show-current').trim();
  const contains = (hash) => git('merge-base', hash, 'HEAD').trim() === hash;
  const refs = git('ls-remote', 'origin', 'HEAD', 'refs/heads/*').split('\n').filter(Boolean).map((l) => l.split('\t'));
  if (!refs.length) remote.push('Could not compare with the remote repository: make sure this copy is up to date and nobody else is building the same package.');
  const behind = refs.filter(([hash, ref]) => ['HEAD', `refs/heads/${branch}`].includes(ref) && !contains(hash)).map(([, ref]) => (ref === 'HEAD' ? 'the default branch' : branch));
  if (behind.length) remote.push(`OUTDATED: the remote repository has commits on ${behind.join(' and ')} that are missing here. Get them before deciding anything.`);
  const local = git('for-each-ref', '--format=%(objectname)\t%(refname)', 'refs/heads').split('\n').filter(Boolean).map((l) => l.split('\t'));
  const unseen = [];
  for (const [hash, ref] of new Map([...local, ...refs].filter(([, ref]) => ref !== 'HEAD' && ref !== `refs/heads/${branch}`).map((r) => [r.join(), r])).values()) {
    const name = ref.replace('refs/heads/', '');
    if (!git('cat-file', '-t', hash)) { unseen.push(name); continue; }
    if (contains(hash)) continue;
    for (const found of git('grep', '-l', '^round: ', hash, '--', 'docs/work-packages').split('\n').filter(Boolean)) {
      const file = found.slice(hash.length + 1);
      const id = basename(file, '.md');
      const text = git('show', `${hash}:./${file}`).replace(/\r\n/g, '\n');
      const there = { status: front(text, 'status'), round: Number(front(text, 'round')), defects: section(text, 'Open defects') };
      const here = packages.get(id);
      if (!there.round || there.status === 'dropped' || (here && (!here.live || (here.status === there.status && here.round === there.round)))) continue;
      if (!names.has(id)) names.set(id, title(text, id));
      away.set(id, `${id} on branch ${name}: ${progress(there) || 'done, but not merged yet'}`);
    }
  }
  if (unseen.length) remote.push(`Could not see what is being built on ${unseen.length} other branch(es), e.g. ${unseen.slice(0, 3).join(', ')}: run "git fetch origin" first.`);
}

// Criteria of finished packages that no test names
const tested = new Set((git('grep', '--untracked', '-hoE', 'AC-[A-Z][A-Z0-9]*-[0-9]{2,}', '--', '.', ':!*.md') || '').split('\n'));
const untested = git('rev-parse', '--verify', 'HEAD') ? [...new Set(allBuilds.filter(([, p]) => p.status === 'done').flatMap(([, p]) => p.criteria))].filter((ac) => !tested.has(ac) && !kept.some(([, p]) => p.checks.includes(ac))) : [];

// Report. An ID never stands alone: its title comes first.
for (const q of questions) names.set(q.match(ID)[0], q.replace(/^\S+ [–—-] /, ''));
const wordy = (text) => text.replace(new RegExp(`\`[^\`]*\`|\\]\\([^)]*\\)|(?<![\\w/(-])(${ID.source})(?![\\w)-]|\\.md| [–—] )`, 'g'), (all, id) => (id && names.get(id) ? `"${names.get(id)}" (${id})` : all));
const tell = (text) => console.log(wordy(text));
const print = (name, items) => { if (items.length) tell(`${name} (${items.length})\n${items.map((i) => `  ${i}`).join('\n')}`); };
console.log(`Stage ${stage}${overview.match(/^Current stage: \d+(.*)$/m)?.[1] ?? ''}`);
remote.forEach(tell);
console.log(`${requirements.size} requirements, ${decisions.size} decisions, ${total} of ${maxWords} words`);
for (const b of blocks) tell(`PLANNING BLOCKED: ${b}`);
const missing = [
  !existsSync(planning) && `${planning}, which spec-requirements sets up`, !requirements.size && 'requirements', !existsSync('ARCHITECTURE.md') && 'ARCHITECTURE.md', !existsSync('SECURITY.md') && 'SECURITY.md',
  drafts.length && `consent to the drafts ${drafts.join(', ')}`, proposed.length && `consent to the proposed ${proposed.join(', ')}`,
  questions.length && 'answers to the open questions', blocks.length && 'answer to the biggest risk', !approved(stage) && 'approval in README.md',
  errors.length && `repair of ${errors.length} error(s) below`,
].filter(Boolean);
tell(missing.length ? `Not ready for new packages, missing: ${missing.join('; ')}` : 'Ready for new packages');
if (updated.size) console.log(`Renewed by this run: ${[...updated].join(', ')}`);
print('Open questions', questions);
print('Assumptions', assumptions);
print('Needs a package', uncovered);
print('Changed since the package was cut; whoever accepts judges it, and only the project lead makes a criterion easier', changed);
if (!history && open.some(([, p]) => p.kind === 'build')) console.log('Could not check whether criteria of open packages were changed: the full Git history is missing.');
print('Not checked by a human', [...checkedOpen, ...recheck.map((ac) => `${ac} changed after the check and needs a new package for human checks`)]);
print('Never checked, risk accepted', risky);
const free = open.filter(([id, p]) => !waits(p).length && !away.has(id));
const line = ([id, p]) => `${id}${p.kind === 'build' ? '' : `, ${p.kind}`}${p.urgent ? `, URGENT: ${p.urgent}; may be published on its own` : ''}`;
print('Being built on another branch, do not begin', [...away.values()]);
print('Begun', free.filter(([, p]) => progress(p)).map((e) => `${line(e)}: ${progress(e[1])}`));
print('Ready', free.filter(([, p]) => !progress(p) && !p.who).map(line));
print('Waits for a human', free.filter(([, p]) => !progress(p) && p.who).map((e) => `${line(e)}, once an agent has prepared it: ${e[1].goal}`));
print('Blocked', open.filter(([id, p]) => waits(p).length && !away.has(id)).map((e) => `${line(e)} ← ${waits(e[1]).join(', ')}`));
if (packages.size) console.log(`Done ${kept.filter(([, p]) => p.status === 'done').length} of ${kept.length} packages`);
if (builds(stage).length) {
  const rest = open.some(([, p]) => p.stage === stage) || uncovered.length || recheck.length || missing.length;
  console.log(rest ? `Stage ${stage} is not finished: do not publish it as a whole and do not begin the next one.` : `Stage ${stage} is finished.`);
}
if (git('rev-parse', '--is-shallow-repository').trim() === 'true') console.log('Next free IDs: unknown, this copy lacks the Git history. Run "git fetch --unshallow" first.');
else if (highest.size) console.log(`Next free IDs: ${[...highest].sort().map(([p, n]) => `${p}-${String(n + 1).padStart(2, '0')}`).join(', ')}`);
if (openBuilds.length > LIMITS.packagesHint && openBuilds.length <= LIMITS.packagesPerStage) notes.push(tooMany);
if (untested.length) notes.push(`no test names these criteria of finished packages; fine only if they were tried out by hand: ${untested.join(', ')}`);
for (const n of notes) tell(`NOTE ${n}`);
for (const e of errors) {
  const id = basename(e.split(':')[0], '.md');
  tell(`ERROR ${names.get(id) ? `"${names.get(id)}", ` : ''}${e}`);
}
process.exit(errors.length ? 1 : 0);
