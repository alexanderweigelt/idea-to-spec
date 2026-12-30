#!/usr/bin/env node
// Checks the specification without AI, renews every generated part (catalogs, WORK_PACKAGES.md, the criteria in the packages)
// and shows the current state. Run it after every change by hand.
// Usage: node scripts/spec-check.mjs   Exit code 1 = at least one ERROR.
//        node scripts/spec-check.mjs --same AC-GROUP-01   A changed criterion or rule (DESIGN.md#colors) needs no change to what is built.
//        node scripts/spec-check.mjs --release   Exit code 1 as well while something built is not accepted or not checked by a human.
// Never raise the limits to get rid of an error, and never suggest it: shorten, or move scope to Later.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, normalize, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIMITS = {
  words: 1500, wordsPerRequirement: 200, // hint only, for documents, requirements and decisions together
  ruleWords: 120, // one section a package can choose
  packagesHint: 8, // open build packages of the current stage, hint only
  packageWords: 250, rounds: 3, // without generated parts and defects; the third round is the last one
  fileLines: 40, // without blank lines
  rulesFile: 4 * 1024, rulesAll: 12 * 1024, // bytes: one AGENTS.md, and all that apply in one folder; the first one also for what a project adds to docs/PLANNING_RULES.md
};
const ROLES = ['user', 'given', 'standard', 'delegated'];
const OWNERS = { FR: ['REQUIREMENTS.md', 'LEGAL.md'], DES: ['DESIGN.md'], SEC: ['SECURITY.md'] };
const ARC42 = ['Introduction and Goals', 'Constraints', 'Context and Scope', 'Solution Strategy', 'Building Block View', 'Runtime View',
  'Deployment View', 'Crosscutting Concepts', 'Architecture Decisions', 'Quality Requirements', 'Risks and Technical Debt', 'Glossary'];
const DESIGN = ['Overview', 'Colors', 'Typography', 'Layout', 'Elevation & Depth', 'Shapes', 'Motion & Micro-interaction', 'Voice & Content Strategy', 'Components', "Do's and Don'ts"];
const SECTIONS = {
  requirement: ['Statement', 'Rationale', 'Acceptance criteria', 'Failure cases in real use'],
  decision: ['Context and Problem Statement', 'Decision Drivers', 'Considered Options', 'Decision Outcome', 'Pros and Cons of the Options', 'More Information'],
  package: ['Goal', 'Not yet', 'Open defects', 'Acceptance criteria', 'What applies', 'Passed when', 'Result'],
};
// Sections that tell the builder something: all of their text sits under "### title", so that a package can choose it.
const RULES = {
  'DESIGN.md': ['Colors', 'Typography', 'Layout', 'Elevation & Depth', 'Shapes', 'Motion & Micro-interaction', 'Voice & Content Strategy', 'Components', "Do's and Don'ts", 'Accessibility'],
  'ARCHITECTURE.md': ['5. Building Block View', '6. Runtime View', '7. Deployment View', '8. Crosscutting Concepts'],
  'SECURITY.md': ['Rules for the code'],
};
const REF = /^(?:(?:DESIGN|ARCHITECTURE|SECURITY|LEGAL)\.md#\S+|ADR-[A-Z][A-Z0-9]*-\d{2,})$/;
const ID = /\b(?:FR|DES|SEC|AC|ADR|OQ|WP)-[A-Z][A-Z0-9]*-\d{2,}\b/g;

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const same = process.argv[2] === '--same' ? process.argv.slice(3) : [];
const errors = [];
const release = process.argv[2] === '--release';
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
const slug = (h) => h.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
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
// The same for rules: DESIGN.md#colors or ADR-GROUP-01 → wording
const copiedRules = (text) => {
  const part = [...text.matchAll(generatedPart)].find((m) => m[1] === 'rules')?.[2];
  return part === undefined ? undefined : new Map(part.split(/^(?=### \[)/m).slice(1).map((block) => {
    const target = block.match(/^### \[.*\]\(([^)]*)\)/)?.[1] ?? '';
    return [target.match(/(ADR-[A-Z0-9]+-\d+)\.md$/)?.[1] ?? basename(target), block.trim()];
  }));
};
const packages = new Map();
for (const file of list('docs/work-packages')) {
  const text = read(file);
  const id = ownId(file, 'WP');
  if (!id) continue;
  const ids = (name) => {
    const value = front(text, name) ?? '';
    if (!/^\[.*\]$/.test(value)) fail(file, `"${name}" must be a list on one line, e.g. []`);
    return value.replace(/^\[|\]$/g, '').split(',').map((v) => v.trim()).filter(Boolean);
  };
  const p = { file, title: title(text, id), status: front(text, 'status'), kind: front(text, 'kind'), stage: Number(front(text, 'stage')), needs: ids('needs'), covers: ids('covers') };
  // A covered rule holds everywhere once the package is done, an applied one only for what the package builds.
  p.rules = [...new Set([...(front(text, 'applies') === undefined ? [] : ids('applies')), ...p.covers])].filter((r) => REF.test(r));
  for (const x of [...p.needs, ...p.covers]) if (!REF.test(x) && x.replace(ID, '')) fail(file, `"${x}" is neither an ID nor a rule like DESIGN.md#colors`);
  packages.set(id, p);
  names.set(id, p.title);
  p.live = ['open', 'review'].includes(p.status);
  p.defects = section(text, 'Open defects');
  p.round = Number(front(text, 'round') ?? (p.defects ? 1 : 0));
  p.urgent = front(text, 'urgent');
  p.stuck = front(text, 'stuck');
  p.copy = copied(text);
  p.ruleCopy = copiedRules(text);
  if (!p.title) fail(file, `needs the heading "# ${id} – title"`);
  if (!['open', 'review', 'done', 'dropped'].includes(p.status)) fail(file, 'status must be open, review, done or dropped');
  if (p.status === 'review' && !p.round) fail(file, 'waits for acceptance, but the line "round: 1" is missing');
  if (!(p.round >= 0 && p.round <= LIMITS.rounds)) fail(file, `round must be a number up to ${LIMITS.rounds}; what the last round left unmet goes into a new package`);
  if (p.urgent === '') fail(file, '"urgent" must say which danger this package removes; leave the line out otherwise');
  if (p.stuck === '') fail(file, '"stuck" must say what was tried and why the plan does not hold; leave the line out otherwise');
  if (p.stuck && p.status === 'done') fail(file, 'is done, but "stuck"; delete the line once the plan is changed');
  if (!['build', 'clarify', 'trial'].includes(p.kind)) fail(file, 'kind must be build, clarify or trial');
  if (!(p.stage >= 1 && p.stage <= stage)) fail(file, `stage must be a number up to ${stage}`);
  if (!section(text, 'Goal')) fail(file, 'Goal is empty');
  onlySections(file, text, p.kind === 'build' ? SECTIONS.package.slice(0, 5) : SECTIONS.package);
  if (p.kind === 'build' && p.live && front(text, 'applies') === undefined) fail(file, 'the line "applies: [DESIGN.md#…, ARCHITECTURE.md#…, SECURITY.md#…, ADR-GROUP-01]" is missing; it chooses the rules this package needs');
  if (p.live) for (const l of section(byHand(text), 'What applies').split('\n')) if (l.trim()) fail(file, `"${l.slice(0, 60)}" is written by hand under "What applies", which the script fills. What another package brings goes under "## Not yet", all else into the document responsible, under a "### title" chosen in "applies"`);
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
  if (p.kind === 'build' && own > LIMITS.packageWords) fail(file, `${own} words, at most ${LIMITS.packageWords}; evidence and progress belong in the pull request`);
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

const readme = read('README.md');
const approved = (n) => new RegExp(`^- Stage ${n}: approved \\((${ROLES.join('|')}), \\d{4}-\\d{2}-\\d{2}\\)`, 'm').test(readme);

// Planning goes on only if each hidden difficulty has an answer that changes the plan. Older projects call the section "Biggest risk".
const evidence = [...(section(overview, 'Risks') || section(overview, 'Biggest risk')).matchAll(/^(?:- )?Evidence:[ \t]*(.*)$/gm)].map((m) => m[1]);
const blocks = open.filter(([, p]) => p.kind === 'trial').map(([id, p]) => (p.answered ? `${id} has a result, set "status: done"` : p.who ? `${id} waits for a human (${p.who}), once an agent has prepared it: ${p.goal}` : `an agent must carry out ${id}`));
const early = new Set(); // criteria checked under real conditions before anything builds on them
for (const e of evidence) {
  const [, kind, value] = e.match(/^(proven|trial|early|fallback|none): *(\S.*)$/) ?? [];
  const id = value?.match(ID)?.[0];
  const check = e.match(/early: *(.*)$/)?.[1].match(ID)?.[0];
  const inStage = !!check && requirements.get(owner.get(check))?.stage === stage;
  if (inStage) early.add(check);
  if (packages.get(id)?.failed) blocks.push(`${id} failed; spec-requirements must agree with the project lead how goal or solution changes`);
  else if (kind === 'none' || (kind === 'proven' && /\]\(|https?:/.test(value)) || (kind === 'trial' && packages.get(id)?.kind === 'trial' && packages.get(id).status !== 'dropped')
    || (kind === 'early' && inStage) || (kind === 'fallback' && requirements.get(id)?.stage === stage && (check ? inStage : approved(stage)))) continue;
  else blocks.push(`\`Evidence: ${e}\` is not valid; spec-requirements must write "proven: <link>", "trial: WP-…", "early: AC-…" or "fallback: FR-…, early: AC-…" (both of stage ${stage}) or "none: <reason>"`);
}
for (const [id, p] of open.filter(([, x]) => x.kind === 'trial')) {
  if (!evidence.some((e) => e.startsWith('trial:') && e.includes(id))) fail(p.file, `is not named under "## Risks"; add the line \`Evidence: trial: ${id}\``);
  for (const n of p.needs) if (packages.get(n)?.kind === 'build' && packages.get(n).status !== 'done') fail(p.file, `needs ${n}, which waits for this trial; a trial brings what it needs itself, throwaway code is fine`);
}
if (!evidence.length) blocks.push('"## Risks" in REQUIREMENTS.md has no line "Evidence: …"; spec-requirements must complete it');
const waits = (p) => [...p.needs.filter((n) => packages.get(n)?.status !== 'done'),
  ...(p.kind !== 'trial' && !p.urgent && p.stage === stage && blocks.length ? ['an unanswered risk'] : []),
  ...(p.stuck ? ['a change of the plan'] : []),
  ...(p.kind === 'build' ? [...new Set(p.covers.map((c) => owner.get(c) ?? c))].filter((c) => requirements.get(c)?.status === 'draft').map((c) => `${c} (draft)`) : [])];
const reaches = (from, target, seen = new Set()) => (packages.get(from)?.needs ?? []).some((n) => {
  if (n === target) return true;
  if (seen.has(n)) return false;
  seen.add(n);
  return reaches(n, target, seen);
});
for (const [id, p] of open) {
  for (const n of p.needs) if (packages.get(n)?.status === 'dropped') fail(p.file, `needs ${n}, which was dropped`);
  for (const n of p.needs) if (p.kind === 'build' && packages.get(n)?.checks.some((ac) => !early.has(ac))) fail(p.file, `waits for ${n}, which only a human can finish; build on the recommendation. Only a check named under "## Risks" with "early: AC-…" may hold others up, in a package of its own`);
  if (reaches(id, id)) fail(p.file, 'waits for itself through "needs"');
}

// What builds on a difficult result waits until humans have checked it.
for (const ac of early) {
  const makers = open.concat(ordered.filter(([, p]) => p.status === 'done')).filter(([, p]) => p.kind === 'build' && p.criteria.includes(ac)).map(([id]) => id);
  const checks = open.filter(([, p]) => p.checks.includes(ac)).map(([id]) => id);
  if (checks.length) for (const [id, p] of open) {
    if (p.kind === 'build' && !p.round && !makers.includes(id) && makers.some((m) => reaches(id, m)) && !checks.some((c) => reaches(id, c))) fail(p.file, `builds on ${ac}, a risk to be checked early; add ${checks[0]} to "needs"`);
  }
}

// Stages, approval and coverage
const readFirst = (n) => new RegExp(`^- Stage ${n}: approved \\(.*\\), read by (developer and tester|an outsider)`, 'm').test(readme);
const drafts = [...requirements].filter(([, r]) => r.status !== 'confirmed').map(([id]) => id);
const proposed = [...decisions].filter(([, d]) => d.status === 'proposed').map(([id]) => id);
const builds = (n) => ordered.filter(([, p]) => p.kind === 'build' && p.stage === n && p.status !== 'dropped');
for (let n = 1; n < stage; n += 1) {
  const left = open.filter(([, p]) => p.stage === n).map(([id]) => id);
  if (left.length) fail('REQUIREMENTS.md', `stage ${stage} has begun, but stage ${n} is not finished: ${left.join(', ')}; build that first`);
  if (!builds(n).length) fail('REQUIREMENTS.md', `stage ${stage} has begun, but nothing of stage ${n} was built`);
}
const openBuilds = builds(stage).filter(([, p]) => p.live);
if (openBuilds.length) {
  if (!approved(stage)) fail('README.md', `build packages exist, but the line "- Stage ${stage}: approved (user, YYYY-MM-DD)" is missing`);
  if (questions.length) fail('docs/work-packages', `build packages exist, but questions are open: ${questions.join(' | ')}`);
}
for (let n = 1; n <= stage; n += 1) {
  const checks = ordered.filter(([, p]) => p.stage === n && p.checks.some((ac) => !early.has(ac)) && p.live);
  for (const who of new Set(checks.map(([, p]) => p.who))) {
    const mine = checks.filter(([, p]) => p.who === who).map(([id]) => id);
    if (mine.length > 1) fail('docs/work-packages', `stage ${n} has more than one open package for human checks by ${who}: ${mine.join(', ')}; merge them`);
  }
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

const plain = (text) => text.replace(/\s+/g, ' ').trim();
const moved = (text, from, to) => text.replace(/\]\((?![a-z][a-z0-9+.-]*:)([^)\s#]*)(#[^)\s]*)?\)/gi, (_, path, anchor = '') => `](${posix.relative(posix.dirname(to), path ? posix.join(posix.dirname(from), path) : from)}${anchor})`);
const body = (part) => part.split('\n').slice(1).join('\n');
const PACK = 'docs/work-packages/x.md';

// Rules of design, architecture and security that a package can choose: each "### title", and the outcome of each decision
const rulebook = new Map(); // DESIGN.md#colors → { title, text, file, required }
const values = new Map(); // names in the head of DESIGN.md → values
{
  const path = [];
  for (const l of (read('DESIGN.md').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '').split('\n')) {
    const [, space, key, value] = l.match(/^( *)([\w-]+):\s*(.*?)\s*$/) ?? [];
    if (!key) continue;
    path.splice(space.length / 2, Infinity, key);
    if (value && path.length > 1) for (let n = 2; n <= path.length; n += 1) {
      const name = path.slice(0, n).join('.');
      values.set(name, [...(values.get(name) ?? []), `${path.slice(n).map((k) => `${k} `).join('')}${value.replace(/^"(.*)"$/, '$1')}`]);
    }
  }
}
for (const list of values.values()) list.forEach((v, i) => { list[i] = v.replace(/\{([\w.-]+)\}/g, (all, name) => values.get(name)?.join(', ') ?? all); });
const named = (text) => [...values.keys()].filter((name) => [...text.matchAll(/`\{?([\w.-]+)\}?`/g)].some(([, x]) => name === x || (name.split('.').length === 2 && name.endsWith(`.${x}`))));
const withValues = (text) => {
  const used = named(text);
  return used.length ? `${text}\n\n${readme.match(/^## IDs lesen/m) ? 'Werte' : 'Values'}: ${used.map((name) => `\`${name}\` = ${values.get(name).join(', ')}`).join('; ')}` : text;
};
for (const file of ['DESIGN.md', 'ARCHITECTURE.md', 'SECURITY.md', 'LEGAL.md'].filter(existsSync)) {
  for (const part of byHand(read(file)).split(/^(?=## )/m)) {
    const [head, ...rules] = part.split(/^(?=### )/m);
    const name = head.match(/^## (.*?)\s*$/m)?.[1];
    if (!name) continue;
    const loose = body(head).replace(/<!--[\s\S]*?-->/g, '').trim();
    if (RULES[file]?.includes(name) && loose) fail(file, `"${name}" has text outside a "### title", so no package can choose it: "${loose.slice(0, 50)}"; give each rule a short "### title"`);
    for (const rule of rules) {
      const called = rule.match(/^### (.*?)\s*\n/)?.[1] ?? '';
      const ref = `${file}#${slug(called)}`;
      const text = body(rule).trim();
      if (rulebook.has(ref)) fail(file, `two sections are called "${called}"; rename one`);
      if (!text) fail(file, `"${called}" is empty`);
      if (words(text) > LIMITS.ruleWords) fail(file, `"${called}" has ${words(text)} words, at most ${LIMITS.ruleWords}; split it, so that a package takes only what it needs`);
      rulebook.set(ref, { title: called, file, text: file === 'DESIGN.md' ? withValues(text) : text });
    }
  }
}
{
  const all = [...rulebook].filter(([, r]) => r.file === 'DESIGN.md').map(([, r]) => r.text).join('\n');
  const lost = [...values.keys()].filter((name) => name.split('.').length === 2 && !named(all).includes(name));
  if (lost.length) fail('DESIGN.md', `no rule names ${lost.map((name) => `\`${name}\``).join(', ')}, so no package gets the value; name it in the rule that uses it, or delete it`);
}
for (const [id, d] of decisions) if (d.status === 'accepted') rulebook.set(id, { title: d.title, file: d.file, text: section(read(d.file), 'Decision Outcome').split(/^### /m)[0].trim() });
const called = (ref) => (REF.test(ref) && !ref.startsWith('ADR-') ? `"${rulebook.get(ref)?.title ?? 'removed or renamed'}" (${ref})` : ref);
const ruleText = (ref) => moved(rulebook.get(ref).text, rulebook.get(ref).file, PACK);
const ruleBlock = (ref) => `### [${rulebook.get(ref).title.replace(/[[\]]/g, '')}${ref.startsWith('ADR-') ? ` (${ref})` : ''}](${posix.relative('docs/work-packages', rulebook.get(ref).file)}${ref.startsWith('ADR-') ? '' : `#${ref.split('#')[1]}`})\n${ruleText(ref)}`;
const ruleDiffers = (copy, ref) => !rulebook.has(ref) || plain(body(copy)) !== plain(ruleText(ref));

// Each package holds the full wording of what it promises. In a finished one it stays as it was accepted.
const german = /^## IDs lesen/m.test(readme);
const say = (en, de) => (german ? de : en);
const criterion = (text, ac) => section(text, 'Acceptance criteria').split(/^(?=### )/m).find((part) => part.match(ID)?.[0] === ac)?.trim() ?? '';
const sentenceOf = (text, file) => moved(section(text, 'Statement'), file, PACK);
const sentence = (id) => sentenceOf(read(requirements.get(id).file), requirements.get(id).file);
const allBuilds = ordered.filter(([, p]) => p.kind === 'build' && p.status !== 'dropped');
const kept = ordered.filter(([, p]) => p.status !== 'dropped');
const fresh = (ac) => `#### ${criterion(read(requirements.get(owner.get(ac)).file), ac).slice(4)}\n\n`;
// Says what a package does not deliver, before the sentence of the requirement that sounds as if it did.
const elsewhere = (p, id) => {
  const rest = requirements.get(id).criteria.filter((x) => !p.criteria.includes(x)).map((ac) => {
    const by = allBuilds.find(([, x]) => x.criteria.includes(ac))?.[0];
    return `- ${names.get(ac)}: ${!by ? say('in no package yet', 'noch in keinem Paket') : packages.get(by).status === 'done' ? say(`works already, from ${link(by, p.file)}`, `gibt es schon, aus ${link(by, p.file)}`) : say(`comes with ${link(by, p.file)}`, `kommt mit ${link(by, p.file)}`)}`;
  });
  return rest.length ? `${say('**Only in part.** This package owes only the criteria listed here. Not checked here:', '**Nur zum Teil.** Dieses Paket schuldet nur die hier aufgeführten Kriterien. Hier nicht geprüft wird:')}\n${rest.join('\n')}\n\n${say('The whole requirement:', 'Die ganze Anforderung:')}\n` : '';
};
const sentenceIn = (copy) => copy.top.trim().split('\n').at(-1).startsWith('- ') ? copy.top.split('\n')[1] : copy.top.trim().split('\n').at(-1); // older packages list the rest below the sentence
const differs = (p, ac) => {
  const copy = p.copy.get(owner.get(ac));
  if (!copy?.parts.has(ac)) return 'criterion';
  if (plain(sentenceIn(copy)) !== plain(sentence(owner.get(ac)))) return 'sentence';
  return plain(body(copy.parts.get(ac))) === plain(body(criterion(read(requirements.get(owner.get(ac)).file), ac))) ? '' : 'criterion';
};
for (const id of same) if (!requirements.has(id) && !owner.has(id) && !REF.test(id)) fail('--same', `${id} is no requirement, criterion or rule`);
const ruleArea = (blocks, done) => `<!-- spec-check:rules -->\n_${done ? say('The rules as they were when this was accepted. The current ones are behind the links.', 'Die Vorgaben, wie sie bei der Abnahme galten. Die aktuellen stehen hinter den Links.')
  : say('To look up. All of it holds for what this package builds and is checked with it, except what stands under "Not yet", even if a criterion for it comes later. Copied by the check script; change it only at the linked place.', 'Zum Nachschlagen. Alles gilt für das, was dieses Paket baut, und wird hier geprüft, auch wenn ein Kriterium dazu erst später kommt. Ausgenommen ist, was unter „Not yet“ steht. Vom Prüfskript übernommen; nur an der verlinkten Stelle ändern.')}_\n\n${blocks.join('\n\n')}\n<!-- /spec-check:rules -->`;
for (const [, p] of kept) {
  const finished = p.status === 'done' && p.copy.size;
  if (finished) for (const id of same) for (const ac of p.criteria.filter((x) => x === id || owner.get(x) === id)) {
    const copy = p.copy.get(owner.get(ac));
    if (id === ac && differs(p, ac) === 'sentence') { fail(p.file, `the sentence above ${ac} changed as well; confirm the whole requirement: \`--same ${owner.get(ac)}\``); continue; }
    copy.parts.set(ac, fresh(ac));
    if (id !== ac && ac === p.criteria.filter((x) => owner.get(x) === id).at(-1)) copy.top = copy.top.replace(sentenceIn(copy), () => sentence(id));
  }
  if (!finished) p.copy = new Map([...new Set(p.criteria.map((ac) => owner.get(ac)))].map((id) => [id, {
    top: `### ${link(id, p.file)}\n${elsewhere(p, id)}${sentence(id)}\n\n`,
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
// The rules follow at the end.
for (const [, p] of kept) {
  if (p.status === 'done' && p.ruleCopy) {
    for (const ref of same.filter((x) => p.ruleCopy.has(x))) if (rulebook.has(ref)) p.ruleCopy.set(ref, ruleBlock(ref)); else p.ruleCopy.delete(ref);
  } else {
    for (const ref of p.rules) if (!rulebook.has(ref)) {
      const next = decisions.get(ref)?.status?.match(/^superseded by (\S+)$/)?.[1];
      const near = [...rulebook.keys()].filter((r) => r.split('#')[0] === ref.split('#')[0]);
      if (p.live && !(decisions.get(ref)?.status === 'proposed')) fail(p.file, next ? `${ref} was replaced, choose ${next}` : `"${ref}" is no rule${near.length ? `; there are ${near.join(', ')}` : ''}`);
    }
    p.ruleCopy = new Map(p.rules.filter((ref) => rulebook.has(ref)).map((ref) => [ref, ruleBlock(ref)]));
  }
  if (!p.ruleCopy.size && !read(p.file).includes('<!-- spec-check:rules -->')) continue;
  const text = read(p.file);
  const area = ruleArea([...p.ruleCopy.values()], p.status === 'done');
  const old = [...text.matchAll(generatedPart)].find((m) => m[1] === 'rules')?.[0];
  // Last in the file: for looking up, after goal and criteria
  const rest = (old ? text.replace(old, '') : text).replace(/^## What applies\n\s*(?=## |(?![\s\S]))/m, '').replace(/\n{3,}/g, '\n\n').trimEnd();
  write(p.file, /^## What applies$/m.test(rest) ? `${rest}\n${area}\n` : `${rest}\n\n## What applies\n${area}\n`);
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
if (allBuilds.length) for (const ref of new Set([...rulebook.keys(), ...allBuilds.flatMap(([, p]) => [...p.ruleCopy.keys()])])) {
  const old = allBuilds.filter(([, p]) => p.status === 'done' && p.ruleCopy.has(ref) && ruleDiffers(p.ruleCopy.get(ref), ref));
  const rebuilt = allBuilds.some(([, p]) => p.covers.includes(ref) && (p.live || (p.ruleCopy.has(ref) && !ruleDiffers(p.ruleCopy.get(ref), ref))));
  if (old.length && !rebuilt && !(decisions.has(ref) && /^superseded/.test(decisions.get(ref).status))) {
    uncovered.push(`the rule ${called(ref)} changed after it was used in ${old.map(([w]) => w).join(', ')}. Add a package that has it in "covers"; if nothing built has to change, someone other than the author of the change runs \`node scripts/spec-check.mjs --same ${ref}\``);
  } else if (rulebook.has(ref) && !ref.startsWith('LEGAL.md') && ![...decisions.values()].some((d) => d.status === `superseded by ${ref}`) && !kept.some(([, p]) => p.ruleCopy.has(ref))) uncovered.push(`the rule ${called(ref)}: choose it in "applies" where it is needed`);
}
const risky = [...new Set(kept.filter(([, p]) => p.status === 'done').flatMap(([, p]) => p.accepted))].filter((ac) => owner.has(ac) && !checkedOpen.includes(ac) && !recheck.includes(ac));
for (const [id, d] of decisions) {
  const next = d.status?.match(/^superseded by (\S+)$/)?.[1];
  if (next && allBuilds.some(([, p]) => p.status === 'done') && !decisions.get(next)?.stays && !allBuilds.some(([, p]) => p.covers.includes(next))) uncovered.push(`${next} replaces ${id}, but no package has it in "covers". Add one for the rebuilding, or write \`No rebuild: <reason>\` into the new decision`);
}

// Criteria that changed since their open package was cut, so that nobody quietly makes the own criterion easier.
// Consent to a change shows in the requirement: it was set to draft and confirmed again.
const history = !!git('rev-parse', '--verify', 'HEAD') && git('rev-parse', '--is-shallow-repository').trim() === 'false';
const changed = [];
if (history) for (const [wp, p] of open.filter(([, x]) => x.kind === 'build')) {
  const cut = git('log', '--diff-filter=A', '-1', '--format=%H', '--', p.file).trim();
  if (!cut) continue;
  const atCut = git('show', `${cut}:./${p.file}`).replace(/\r\n/g, '\n');
  for (const [ref, copy] of copiedRules(atCut) ?? []) if (ruleDiffers(copy, ref)) changed.push(`the rule ${called(ref)}, for ${wp}`);
  const then = copied(atCut);
  for (const id of new Set([...then.keys(), ...p.copy.keys()])) {
    const copy = then.get(id);
    if (copy && requirements.has(id) && plain(sentenceIn(copy)) === plain(sentence(id))
      && [...copy.parts].every(([ac, part]) => owner.has(ac) && plain(body(part)) === plain(body(criterion(read(requirements.get(owner.get(ac)).file), ac))))) continue;
    const file = requirements.get(id)?.file ?? `docs/requirements/${id}.md`;
    const agreed = git('log', '-1', '--format=%H', '-G^Owner: .* Status: ', '--', file).trim();
    const text = agreed ? git('show', `${agreed}:./${file}`).replace(/\r\n/g, '\n') : '';
    const later = agreed !== cut && git('merge-base', cut, agreed || cut).trim() === cut && / · Status: confirmed$/m.test(text);
    if (!copy && !text) continue;
    const old = (ac) => (later || !copy ? criterion(text, ac) : copy.parts.get(ac)) ?? '';
    const before = later || !copy ? sentenceOf(text, file) : sentenceIn(copy);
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
const progress = ({ status, round, defects, stuck }) => {
  if (stuck) return `stuck, the plan must change first (spec-requirements, step 2): ${stuck}`;
  if (status === 'review') return `waits for acceptance, round ${round}`;
  if (!round || status !== 'open') return '';
  if (!defects) return `being built, round ${round}`;
  if (round === 1) return 'rejected in round 1, defects to fix';
  if (round === 2) return /^(?:- )?Cause: \S/m.test(defects) ? 'rejected twice, cause known, one last round' : 'stopped after two rounds: find the cause first and add it as `- Cause: …` to the defects';
  return 'the last round is over: move the unmet criteria into a new package, about which the project lead decides, and finish this one';
};
if (packages.size) {
  const list = (acs) => acs.map((ac) => linked(ac, 'WORK_PACKAGES.md')).join(', ');
  const state = (p) => (!p.live ? p.status : p.stuck ? progress(p) : waits(p).length ? `blocked by ${list(waits(p))}` : progress(p) || (p.who ? 'waits for a human' : 'ready'));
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
const slugs = (text) => headings(text, '1,6').map(slug);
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
const fitting = LIMITS.words + LIMITS.wordsPerRequirement * requirements.size;
const notes = [];
if (total > fitting) {
  const text = `${total} words in documents, requirements and decisions. Largest: ${sizes.sort((a, b) => b[1] - a[1]).slice(0, 3).map(([f, n]) => `${f} (${n})`).join(', ')}`;
  notes.push(`${text}. For ${requirements.size} requirements about ${fitting} are usual: shorten what nobody needs. This stops nothing`);
}
const planning = 'docs/PLANNING_RULES.md';
const added = Buffer.byteLength(read(planning).replace(/<!-- planning-rules:[\s\S]*<!-- \/planning-rules -->/, ''));
if (added > LIMITS.rulesFile) fail(planning, `${added} bytes, at most ${LIMITS.rulesFile} of your own; shorten the rules of this project below the end mark`);
const bytes = rules.map((f) => [f, Buffer.byteLength(read(f))]);
for (const [f, n] of bytes) if (n > LIMITS.rulesFile) fail(f, `${n} bytes, at most ${LIMITS.rulesFile}`);
for (const [f] of bytes) {
  const all = bytes.filter(([g]) => dirname(g) === '.' || `${dirname(f)}/`.startsWith(`${dirname(g)}/`)).reduce((sum, [, n]) => sum + n, 0);
  if (all > LIMITS.rulesAll) fail(f, `${all} bytes together with the files of the folders above it, at most ${LIMITS.rulesAll}`);
}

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
      const there = { status: front(text, 'status'), stuck: front(text, 'stuck'), round: Number(front(text, 'round')), defects: section(text, 'Open defects') };
      const here = packages.get(id);
      if (!there.round || there.status === 'dropped' || (here && (!here.live || (here.status === there.status && here.round === there.round && here.stuck === there.stuck)))) continue;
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
console.log(`${requirements.size} requirements, ${decisions.size} decisions, ${total} words`);
for (const b of blocks) tell(`PLANNING BLOCKED: ${b}`);
const missing = [
  !existsSync(planning) && `${planning}, which spec-requirements sets up`, !requirements.size && 'requirements', !existsSync('ARCHITECTURE.md') && 'ARCHITECTURE.md', !existsSync('SECURITY.md') && 'SECURITY.md',
  drafts.length && `consent to the drafts ${drafts.join(', ')}`, proposed.length && `consent to the proposed ${proposed.join(', ')}`,
  questions.length && 'answers to the open questions', blocks.length && 'answer to the risks', !builds(stage).length && approved(stage) && !readFirst(stage) && 'reading by two outsiders before the approval; spec-review does it and adds ", read by developer and tester" to the line in README.md', !approved(stage) && (new RegExp(`^- Stage ${stage}: ready for reading`, 'm').test(readme) ? 'reading by two outsiders, the next step of spec-review, then approval in README.md' : 'approval in README.md'),
  errors.length && `repair of ${errors.length} error(s) below`,
].filter(Boolean);
// Where planning goes on, also for somebody who comes back in a new conversation
const stuck = open.filter(([id, p]) => p.stuck && !away.has(id));
const next = () => {
  if (errors.length) return 'repair the errors below';
  if (stuck.length) return 'spec-requirements, step 2, for what is listed under "Stuck"';
  if (!requirements.size || !overview.match(/^## Goal\s*\n+(?!#)\S/m)) return 'spec-requirements';
  if (blocks.length) return 'the trial or answer to the risks, see above';
  if (!existsSync('ARCHITECTURE.md')) return existsSync('DESIGN.md') ? 'spec-architecture' : 'spec-design, or spec-architecture without a user interface';
  if (!existsSync('SECURITY.md')) return 'spec-security';
  if (!approved(stage) || drafts.length || proposed.length || questions.length) return `${stage > 1 && !approved(stage) ? 'the disciplines for which this stage changes something, then ' : ''}spec-review`;
  if (!builds(stage).length) return readFirst(stage) ? 'spec-packages' : 'spec-review, reading by outsiders';
  if (uncovered.length) return 'a package for what is listed under "Needs a package"';
  if (!existsSync('AGENTS.md')) return 'spec-rules';
  return '';
};
if (next()) console.log(`Next planning step: ${next()}`);
tell(missing.length ? `Not ready for new packages, missing: ${missing.join('; ')}` : 'Ready for new packages');
if (updated.size) console.log(`Renewed by this run: ${[...updated].join(', ')}`);
print('Open questions', questions);
print('Assumptions', assumptions);
print('Needs a package', uncovered);
print('Changed since the package was cut; whoever accepts judges it, and only the project lead makes a criterion or rule easier', changed);
if (!history && open.some(([, p]) => p.kind === 'build')) console.log('Could not check whether criteria of open packages were changed: the full Git history is missing.');
print('Not checked by a human', [...checkedOpen, ...recheck.map((ac) => `${ac} changed after the check and needs a new package for human checks`)]);
print('Never checked, risk accepted', risky);
const free = open.filter(([id, p]) => !waits(p).length && !away.has(id));
const line = ([id, p]) => `${id}${p.kind === 'build' ? '' : `, ${p.kind}`}${p.urgent ? `, URGENT: ${p.urgent}; may be published on its own` : ''}`;
print('Being built on another branch, do not begin', [...away.values()]);
print('Stuck', stuck.map((e) => `${line(e)}: ${progress(e[1])}`));
print('Begun', free.filter(([, p]) => progress(p)).map((e) => `${line(e)}: ${progress(e[1])}`));
print('Ready', free.filter(([, p]) => !progress(p) && !p.who).map(line));
print('Waits for a human', free.filter(([, p]) => !progress(p) && p.who).map((e) => `${line(e)}, once an agent has prepared it: ${e[1].goal}`));
print('Blocked', open.filter(([id, p]) => !p.stuck && waits(p).length && !away.has(id)).map((e) => `${line(e)} ← ${waits(e[1]).join(', ')}`));
if (packages.size) console.log(`Done ${kept.filter(([, p]) => p.status === 'done').length} of ${kept.length} packages`);
let finishedStage = false;
if (builds(stage).length) {
  const rest = open.some(([, p]) => p.stage === stage) || uncovered.length || recheck.length || missing.length;
  finishedStage = !rest;
  console.log(rest ? `Stage ${stage} is not finished: do not publish it as a whole and do not begin the next one.` : `Stage ${stage} is finished.`);
}
if (git('rev-parse', '--is-shallow-repository').trim() === 'true') console.log('Next free IDs: unknown, this copy lacks the Git history. Run "git fetch --unshallow" first.');
else if (highest.size) console.log(`Next free IDs: ${[...highest].sort().map(([p, n]) => `${p}-${String(n + 1).padStart(2, '0')}`).join(', ')}`);
if (openBuilds.length > LIMITS.packagesHint) notes.push(`${openBuilds.length} open build packages in stage ${stage}. Would a smaller part be useful already? With several teams this is fine`);
if (untested.length) notes.push(`no test names these criteria of finished packages; fine only if they were tried out by hand: ${untested.join(', ')}`);
for (const n of notes) tell(`NOTE ${n}`);
for (const e of errors) {
  const id = basename(e.split(':')[0], '.md');
  tell(`ERROR ${names.get(id) ? `"${names.get(id)}", ` : ''}${e}`);
}
if (release) console.log(finishedStage ? 'Free to publish' : 'NOT FREE TO PUBLISH: something is not finished, not accepted or not checked by a human, see above');
process.exit(errors.length || (release && !finishedStage) ? 1 : 0);
