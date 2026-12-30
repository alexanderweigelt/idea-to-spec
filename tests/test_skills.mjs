// Offline tests, free and without AI: size and form of the skills, setup, and the check script with good and faulty documents.
// Usage: node --test tests/test_skills.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const skills = fileURLToPath(new URL('../skills/', import.meta.url));
const names = readdirSync(skills).filter((n) => n.startsWith('spec-'));
const setup = join(skills, 'spec-requirements/scripts/setup.mjs');
const git = (dir, ...args) => execFileSync('git', ['-c', 'user.name=Erika Muster', '-c', 'user.email=e@example.invalid', ...args], { cwd: dir, encoding: 'utf8' });

const fr = (n, { status = 'confirmed', stage = 1, source = 'source: user', more = '' } = {}) => `# FR-LOAN-0${n} – Titel ${n}
Owner: REQUIREMENTS.md · Stage: ${stage} · Status: ${status}
## Statement
Wenn jemand einen Gegenstand einträgt, muss die Liste ihn anzeigen.
## Rationale
Grund.
${source}
## Acceptance criteria
### AC-LOAN-0${n}
\`\`\`gherkin
Given eine leere Liste
When jemand „Bohrmaschine“ einträgt
Then steht sie in der Liste.
\`\`\`
${more}`;
const wp = (n, { status = 'open', kind = 'build', stage = 1, needs = '', covers = 'FR-LOAN-01', human, more = '' } = {}) => `---
status: ${status}
kind: ${kind}
stage: ${stage}
needs: [${needs}]
covers: [${covers}]${human ? `\nhuman: [${human}]` : ''}
---
# WP-LOAN-0${n} – Jemand trägt etwas ein
## Goal
Eintragen und in der Liste sehen.
${more}`;
const adr = `---
status: accepted
decision-makers: delegated
---
# ADR-STACK-01 – Browser-Speicher
## Context and Problem Statement
Siehe [FR-LOAN-01](../requirements/FR-LOAN-01.md#ac-loan-01).
## Considered Options
- Browser
- Server
## Decision Outcome
Chosen option: "Browser", because kein Server nötig.
`;
const R = 'docs/requirements/FR-LOAN-0';
const W = 'docs/work-packages/WP-LOAN-0';
const good = {
  [`${R}1.md`]: fr(1), [`${R}2.md`]: fr(2), 'docs/decisions/ADR-STACK-01.md': adr,
  'SECURITY.md': '# Security\n\n## Catalog\n<!-- spec-check:catalog -->\n<!-- /spec-check:catalog -->\n## Open questions\n',
  [`${W}1.md`]: wp(1, { status: 'done' }), [`${W}2.md`]: wp(2, { covers: 'FR-LOAN-02', needs: 'WP-LOAN-01' }), [`${W}3.md`]: wp(3, { needs: 'WP-LOAN-02' }),
};

// Sets up a project like the skill does, adds the files, runs the check.
function check(files = good, { approved = true, edit = {}, prepare } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'spec-'));
  try {
    execFileSync('node', [setup, dir, 'de']);
    const change = (file, fn) => writeFileSync(join(dir, file), fn(readFileSync(join(dir, file), 'utf8')));
    change('README.md', (t) => t.replace('| Gruppe | Thema |\n|---|---|', '$&\n| LOAN | Ausleihe |\n| STACK | Technik |') + (approved ? '- Stage 1: approved (user, 2026-01-31)\n' : ''));
    if (files['docs/decisions/ADR-STACK-01.md']) {
      writeFileSync(join(dir, 'ARCHITECTURE.md'), '# Architecture\n\n## 9. Architecture Decisions\n<!-- spec-check:decisions -->\n<!-- /spec-check:decisions -->\n\n## Open questions\n');
    }
    if (files[`${R}1.md`]) change('REQUIREMENTS.md', (t) => t.replace('## Biggest risk', '$&\nKeines.\nEvidence: none: Browser-Speicher ist erprobt.').replace('erprobt.\n\nEvidence:\n', 'erprobt.\n'));
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), text);
    }
    for (const [name, fn] of Object.entries(edit)) change(name, fn);
    prepare?.(dir);
    const r = spawnSync('node', [join(dir, 'scripts/spec-check.mjs')], { encoding: 'utf8' });
    const read = (f) => readFileSync(join(dir, f), 'utf8');
    return { code: r.status, out: r.stdout + r.stderr, requirements: read('REQUIREMENTS.md'), packages: files[`${W}1.md`] ? read('WORK_PACKAGES.md') : '' };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const fails = (message, files, options) => {
  const { code, out } = check({ ...good, ...files }, options);
  assert.match(out, message);
  assert.equal(code, 1);
};
const commitAll = (dir) => { git(dir, 'init', '-q'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'x', '--allow-empty'); };
const errorsOf = (out) => out.split('\n').filter((l) => l.startsWith('ERROR'));

test('skills are small and have a valid header', () => {
  assert.equal(names.length, 7);
  for (const name of names) {
    const text = readFileSync(join(skills, name, 'SKILL.md'), 'utf8');
    assert.ok(Buffer.byteLength(text) <= 4096, `${name}: ${Buffer.byteLength(text)} bytes`);
    for (const [, link] of text.matchAll(/\]\((references\/[^)]+)\)/g)) assert.ok(Buffer.byteLength(readFileSync(join(skills, name, link), 'utf8')) <= 4096, link);
    assert.match(text, new RegExp(`^---\\nname: ${name}\\ndescription: .{20,1024}\\n---\\n`));
  }
});

test('setup: a new project passes the check, existing files stay as they are', () => {
  assert.deepEqual(errorsOf(check({}, { approved: false }).out), []);
  const dir = mkdtempSync(join(tmpdir(), 'spec-'));
  writeFileSync(join(dir, 'README.md'), '# Mine\nText\n');
  writeFileSync(join(dir, 'REQUIREMENTS.md'), 'mine');
  execFileSync('node', [setup, dir, 'en']);
  const once = readFileSync(join(dir, 'README.md'), 'utf8');
  writeFileSync(join(dir, 'scripts/spec-check.mjs'), 'old');
  execFileSync('node', [setup, dir, 'de']);
  assert.equal(readFileSync(join(dir, 'README.md'), 'utf8'), once);
  assert.ok(once.startsWith('# Mine\nText\n'));
  assert.equal(readFileSync(join(dir, 'REQUIREMENTS.md'), 'utf8'), 'mine');
  assert.notEqual(readFileSync(join(dir, 'scripts/spec-check.mjs'), 'utf8'), 'old');
  rmSync(dir, { recursive: true });
});

test('good documents: catalogs, ready, blocked and free IDs are computed', () => {
  const { code, out, requirements, packages } = check();
  assert.equal(code, 0, out);
  assert.match(out, /Free to build/);
  assert.match(out, /Ready \(1\)\n {2}WP-LOAN-02/);
  assert.match(out, /Blocked \(1\)\n {2}WP-LOAN-03 .* ← WP-LOAN-02/);
  assert.match(out, /Next free IDs: .*FR-LOAN-03.*WP-…-04/);
  assert.match(requirements, /\| \[FR-LOAN-01\]\(docs\/requirements\/FR-LOAN-01\.md\) \| Titel 1 \| 1 \| confirmed \|/);
  assert.match(packages, /WP-LOAN-03.*blocked by WP-LOAN-02/);
});

test('the filled templates pass the check', () => {
  const t = (n) => readFileSync(join(skills, 'spec-requirements/assets/project/docs', n), 'utf8');
  const fill = (text) => text.replace(/\{\{[^}]*\}\}/g, 'Text');
  const requirement = fill(t('REQUIREMENT_TEMPLATE.md').replace('{{FR-GROUP-NN}}', 'FR-LOAN-01').replace('{{AC-GROUP-NN}}', 'AC-LOAN-01').replace('{{1}}', '1')
    .replace('{{draft | confirmed}}', 'confirmed').replace(/source: .*/, 'source: user'));
  const decision = fill(t('DECISION_TEMPLATE.md').replace(/status: .*/, 'status: accepted').replace(/decision-makers: .*/, 'decision-makers: user').replace('{{ADR-GROUP-NN}}', 'ADR-STACK-01'));
  const pack = fill(t('WORK_PACKAGE_TEMPLATE.md').replace(/status: .*/, 'status: open').replace(/kind: .*/, 'kind: trial').replace('{{1}}', '1').replace(/needs: .*/, 'needs: []')
    .replace(/covers: .*/, 'covers: [FR-LOAN-01]').replace(/human: .*/, 'human: [user]').replace('{{WP-GROUP-NN}}', 'WP-LOAN-01'));
  const { out } = check({ [`${R}1.md`]: requirement, 'docs/decisions/ADR-STACK-01.md': decision, [`${W}1.md`]: pack, 'ARCHITECTURE.md': fill(t('ARCHITECTURE_TEMPLATE.md')),
    'DESIGN.md': fill(t('DESIGN_TEMPLATE.md')), 'SECURITY.md': fill(t('SECURITY_TEMPLATE.md')),
    'docs/requirements/DES-LOAN-01.md': fr(3).replace('FR-LOAN-03', 'DES-LOAN-01').replace('REQUIREMENTS.md', 'DESIGN.md'),
    'docs/requirements/SEC-LOAN-01.md': fr(4).replace('FR-LOAN-04', 'SEC-LOAN-01').replace('REQUIREMENTS.md', 'SECURITY.md') });
  assert.deepEqual(errorsOf(out).filter((e) => !/not named under/.test(e)), []);
  assert.match(out, /PLANNING BLOCKED: WP-LOAN-01 has a result/);
});

test('the filled AGENTS.md template passes the check', () => {
  const text = readFileSync(join(skills, 'spec-rules/assets/AGENTS.md'), 'utf8').replace(/\{\{[^}]*\}\}/g, 'Text');
  assert.deepEqual(errorsOf(check({ ...good, 'AGENTS.md': text }).out), []);
});

test('faulty requirements', () => {
  fails(/second line must be/, { [`${R}2.md`]: fr(2, { status: 'fertig' }) });
  fails(/needs "source/, { [`${R}2.md`]: fr(2, { source: 'source: Erika' }) });
  fails(/needs "source/, { [`${R}2.md`]: fr(2, { source: '' }) });
  fails(/AC-LOAN-01 is already defined/, { [`${R}2.md`]: fr(2).replace('### AC-LOAN-02', '### AC-LOAN-01') });
  fails(/AC-LOAN-02 needs a gherkin block/, { [`${R}2.md`]: fr(2).replace('Then ', 'Dann ') });
  fails(/not a Gherkin step/, { [`${R}2.md`]: fr(2).replace('Then ', 'Und noch etwas\nThen ') });
  fails(/has no acceptance criterion/, { [`${R}2.md`]: fr(2).split('### AC')[0] });
  fails(/one sentence/, { [`${R}2.md`]: fr(2).replace('## Rationale', 'Noch einer.\n## Rationale') });
  fails(/section "Review" does not belong/, { [`${R}2.md`]: fr(2, { more: '## Review\nRunde 1\n' }) });
  fails(/lines, at most 40/, { [`${R}2.md`]: fr(2, { more: `## References\n${'- x\n'.repeat(30)}` }) });
  fails(/placeholder/, { [`${R}2.md`]: fr(2, { more: '## References\n{{links}}\n' }) });
  fails(/belongs to stage 2/, { [`${R}2.md`]: fr(2, { stage: 2 }) });
  fails(/file name must be an ID/, { 'docs/requirements/NFR-1.md': fr(2) });
  fails(/group AUTH is not explained/, { 'docs/requirements/FR-AUTH-01.md': fr(3).replace('FR-LOAN-03', 'FR-AUTH-01') });
});

test('checks only a human can do', () => {
  const human = (o = {}) => wp(4, { kind: 'clarify', human: 'user', covers: 'AC-LOAN-01', needs: 'WP-LOAN-01', more: '## Passed when\n- [AC-LOAN-01](../requirements/FR-LOAN-01.md#ac-loan-01) – steht nach einer Woche noch da\n', ...o });
  const done = { ...good, [`${W}2.md`]: wp(2, { status: 'done', covers: 'FR-LOAN-02' }), [`${W}3.md`]: wp(3, { status: 'done' }) };
  const { code, out, packages } = check({ ...done, [`${W}4.md`]: human() });
  assert.equal(code, 0, out);
  assert.match(out, /Not checked by a human \(1\)\n {2}AC-LOAN-01/);
  assert.match(out, /Stage 1 is not finished/);
  assert.doesNotMatch(out, /Ready/);
  assert.match(packages, /WP-LOAN-01\.md.*done, not checked by a human: AC-LOAN-01/);
  assert.match(packages, /WP-LOAN-04\.md.*waits for a human/);
  const closed = human({ status: 'done', more: `${human().split('---\n').pop().split('sehen.\n')[1]}## Result\nPassed: geprüft.\n` });
  assert.match(check({ ...done, [`${W}4.md`]: closed }, { prepare: commitAll }).out, /Stage 1 is finished/);
  const later = (edit) => check({ ...done, [`${W}4.md`]: closed }, { prepare: (dir) => { commitAll(dir); edit(dir); commitAll(dir); } }).out;
  const text = (dir, file, fn) => writeFileSync(join(dir, file), fn(readFileSync(join(dir, file), 'utf8')));
  const newer = (dir) => {
    text(dir, `${R}1.md`, (t) => t.replace('in der Liste.', 'ganz oben.'));
    writeFileSync(join(dir, `${W}5.md`), wp(5, { status: 'done' }));
  };
  assert.match(later(newer), /AC-LOAN-01 \(changed after the check[\s\S]*Stage 1 is not finished/);
  const again = later((dir) => { newer(dir); writeFileSync(join(dir, `${W}6.md`), human().replace('WP-LOAN-04', 'WP-LOAN-06')); });
  assert.deepEqual(errorsOf(again), []);
  assert.match(again, /Not checked by a human \(1\)\n {2}AC-LOAN-01\n/);
  const second = { edit: { 'REQUIREMENTS.md': (t) => t.replace('Current stage: 1', 'Current stage: 2') } };
  fails(/stage 1 is not finished: WP-LOAN-04/, { ...done, [`${W}4.md`]: human() }, second);
  fails(/which only a human can finish/, { [`${W}3.md`]: wp(3, { needs: 'WP-LOAN-04' }), [`${W}4.md`]: human() });
  fails(/more than one open package for human checks: WP-LOAN-04, WP-LOAN-05/, { [`${W}4.md`]: human(), [`${W}5.md`]: human().replace('WP-LOAN-04', 'WP-LOAN-05') });
  fails(/needs a line for AC-LOAN-01/, { [`${W}4.md`]: human({ more: '## Passed when\nAlles gut.\n' }) });
  fails(/Result must begin with "Passed: "/, { [`${W}4.md`]: closed.replace('Passed: geprüft', 'Fertig') });
  fails(/only in a package of kind clarify or trial/, { [`${W}3.md`]: wp(3, { human: 'user' }) });
  fails(/names the role that checks/, { [`${W}4.md`]: human({ human: 'AC-LOAN-01' }) });
  fails(/must name the criteria a human checks/, { [`${W}4.md`]: human({ covers: '' }) });
  // Only the human checks it: covered without a build package. Several roles are fine.
  assert.doesNotMatch(check({ ...good, [`${W}2.md`]: wp(2), [`${W}4.md`]: human({ covers: 'AC-LOAN-02', human: 'user, lawyer', more: '## Passed when\n- AC-LOAN-02 – ja\n' }) }).out, /Needs a package|ERROR/);
});

test('a package promises single criteria, each criterion needs one', () => {
  const two = fr(1).replace(/### AC-LOAN-01[\s\S]*/, (part) => `${part}${part.replace('AC-LOAN-01', 'AC-LOAN-11').replace('Liste.', 'Liste der zweiten Reise.')}`);
  const files = { ...good, [`${R}1.md`]: two, [`${W}1.md`]: wp(1, { status: 'done', covers: 'AC-LOAN-01' }), [`${W}3.md`]: wp(3, { covers: 'AC-LOAN-11' }) };
  assert.doesNotMatch(check(files).out, /Needs a package|ERROR/);
  assert.match(check({ ...files, [`${W}3.md`]: wp(3, { covers: 'AC-LOAN-01' }) }).out, /Needs a package \(1\)\n {2}FR-LOAN-01: AC-LOAN-11\n/);
  const later = (from, to) => check({ ...files, [`${W}3.md`]: wp(3, { status: 'done', covers: 'AC-LOAN-11' }) }, { prepare: (dir) => { commitAll(dir); writeFileSync(join(dir, `${R}1.md`), two.replace(from, to)); } }).out;
  assert.match(later('zweiten Reise', 'dritten Reise'), /FR-LOAN-01: AC-LOAN-11 \(changed after WP-LOAN-03\)\n/);
  assert.match(later('muss die Liste', 'muss jede Liste'), /FR-LOAN-01: AC-LOAN-01 \(changed after WP-LOAN-01\), AC-LOAN-11 \(changed/);
  assert.match(check({ ...files, [`${R}1.md`]: two.replace('confirmed', 'draft') }).out, /WP-LOAN-03 .*FR-LOAN-01 \(draft\)/);
});

test('no "Free to build" while there are errors', () => {
  const { out } = check({ ...good, 'AGENTS.md': 'x'.repeat(5000) });
  assert.match(out, /Not free to build, missing: 1 error/);
});

test('words: a reserve until the stage has packages, generated ones are measured', () => {
  const long = { edit: { 'REQUIREMENTS.md': (t) => t.replace('## Goal', `## Goal\n${'wort '.repeat(5300)}`) } };
  assert.equal(check(good, long).code, 0);
  const { [`${W}1.md`]: a, [`${W}2.md`]: b, [`${W}3.md`]: c, ...unbuilt } = good;
  const { code, out } = check(unbuilt, long);
  assert.equal(code, 1);
  assert.match(out, /at most 5000 until the stage has packages/);
  assert.match(out, /\(\d\d generated\)/);
});

test('a requirement changed after its package was finished needs a new one', () => {
  const commit = (dir) => { git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'x'); };
  const run = (edit, files = good) => check(files, { prepare: (dir) => { git(dir, 'init', '-q'); commit(dir); edit(dir); } }).out;
  const change = (dir, from, to, file = `${R}2.md`) => writeFileSync(join(dir, file), readFileSync(join(dir, file), 'utf8').replace(from, to));
  const done = { ...good, [`${W}2.md`]: wp(2, { status: 'done', covers: 'FR-LOAN-02' }) };
  assert.match(run((dir) => change(dir, 'in der Liste.', 'ganz oben.'), done), /Needs a package \(1\)\n {2}FR-LOAN-02: AC-LOAN-02 \(changed after WP-LOAN-02\)/);
  assert.match(run((dir) => { change(dir, 'in der Liste.', 'ganz oben.'); commit(dir); change(dir, '.\n', '!\n', `${W}2.md`); commit(dir); }, done), /changed after WP-LOAN-02/);
  assert.doesNotMatch(run((dir) => { change(dir, 'Grund.', 'Anderer Grund.'); change(dir, '„Bohrmaschine“', '"Bohrmaschine"'); }, done), /Needs a package/);
  assert.doesNotMatch(run((dir) => { change(dir, 'in der Liste.', 'ganz oben.'); change(dir, 'open', 'done', `${W}2.md`); }), /Needs a package/);
  assert.doesNotMatch(run((dir) => { change(dir, 'in der Liste.', 'ganz oben.'); writeFileSync(join(dir, `${W}4.md`), wp(4, { covers: 'FR-LOAN-02' })); }, done), /Needs a package/);
  assert.match(check(done).out, /Could not check whether requirements changed/);
});

test('each missing precondition alone keeps the stage from being built', () => {
  const without = (...files) => Object.fromEntries(Object.entries(good).filter(([f]) => !files.includes(f) && !f.includes('work-packages')));
  const state = (files, options) => check(files, options).out.split('\n').find((l) => /ree to build/.test(l));
  const only = (reason) => `Not free to build, missing: ${reason}`;
  assert.equal(state(without()), 'Free to build');
  assert.equal(state(without(), { approved: false }), only('approval in README.md'));
  assert.equal(state(without('SECURITY.md')), only('SECURITY.md'));
  assert.equal(state(without('docs/decisions/ADR-STACK-01.md')), only('ARCHITECTURE.md'));
  assert.equal(state({ ...without(), 'docs/decisions/ADR-STACK-01.md': adr.replace('accepted', 'proposed') }), only('proposed ADR-STACK-01'));
  assert.equal(state({ ...without(), [`${R}2.md`]: fr(2, { status: 'draft' }) }), only('drafts FR-LOAN-02'));
  assert.equal(state(without(), { edit: { 'REQUIREMENTS.md': (t) => `${t}- OQ-LOAN-01 – Wie lange? Recommendation: 14 Tage.\n` } }), only('open questions'));
  assert.equal(state({ ...without(), [`${W}1.md`]: wp(1, { kind: 'trial', more: '## Passed when\nx\n' }) }, { edit: { 'REQUIREMENTS.md': (t) => t.replace(/^Evidence:.*$/m, 'Evidence: trial: WP-LOAN-01') } }), only('answer to the biggest risk'));
});

test('a stage is finished only with everything covered and the full history', () => {
  const done = { ...good, [`${W}2.md`]: wp(2, { status: 'done', covers: 'FR-LOAN-02' }), [`${W}3.md`]: wp(3, { status: 'done' }) };
  assert.match(check(done, { prepare: commitAll }).out, /Stage 1 is finished/);
  assert.match(check({ ...done, [`${W}2.md`]: wp(2, { status: 'dropped', covers: 'FR-LOAN-02' }), [`${W}3.md`]: wp(3, { status: 'done', needs: '' }) }, { prepare: commitAll }).out, /Needs a package \(1\)\n {2}FR-LOAN-02[\s\S]*is not finished/);
  assert.match(check({ ...done, [`${R}2.md`]: fr(2, { status: 'draft' }) }, { prepare: commitAll }).out, /is not finished/);
  fails(/needs WP-LOAN-01, which was dropped/, { [`${W}1.md`]: wp(1, { status: 'dropped' }) });
  const shallow = check(done, { prepare: (dir) => { commitAll(dir); commitAll(dir); writeFileSync(join(dir, '.git/shallow'), git(dir, 'rev-parse', 'HEAD')); } }).out;
  assert.match(shallow, /cannot be told without the full Git history/);
  assert.match(shallow, /Next free IDs: unknown/);
});

test('faulty links and texts', () => {
  fails(/dead link FR-LOAN-09\.md/, { [`${R}2.md`]: fr(2, { more: '## References\n[x](FR-LOAN-09.md)\n' }) });
  fails(/dead anchor/, { [`${R}2.md`]: fr(2, { more: '## References\n[x](FR-LOAN-01.md#ac-loan-07)\n' }) });
  fails(/FR-LOAN-09 does not exist/, { [`${R}2.md`]: fr(2, { more: '## References\nFR-LOAN-09\n' }) });
  fails(/Gherkin belongs only/, { [`${W}3.md`]: wp(3, { more: '```gherkin\nGiven x\n```\n' }) });
  fails(/6\d\d\d words \(\d+ generated\), at most 6000;.*Largest: REQUIREMENTS\.md/, {}, { edit: { 'REQUIREMENTS.md': (t) => t.replace('## Goal', `## Goal\n${'wort '.repeat(6000)}`) } });
  fails(/AGENTS\.md: 5000 bytes/, { 'AGENTS.md': 'x'.repeat(5000) });
  fails(/all files together/, { 'AGENTS.md': 'x'.repeat(4000), 'a/AGENTS.md': 'x'.repeat(4000), 'b/AGENTS.md': 'x'.repeat(4000), 'c/AGENTS.md': 'x'.repeat(4000) });
  fails(/not an arc42 section/, {}, { edit: { 'ARCHITECTURE.md': (t) => `${t}\n## 5. Ordner\n` } });
  fails(/Later holds only lines/, {}, { edit: { 'REQUIREMENTS.md': (t) => t.replace('## Later', '## Later\nIrgendwas') } });
  fails(/FR-LOAN-02 is already defined/, {}, { edit: { 'REQUIREMENTS.md': (t) => t.replace('## Later', '## Later\n- FR-LOAN-02 – Erinnerung') } });
});

test('faulty design, risk and open questions', () => {
  const design = (body) => ({ 'DESIGN.md': `---\nversion: alpha\n---\n# Design\n${body}\n## Catalog\n<!-- spec-check:catalog -->\n<!-- /spec-check:catalog -->\n` });
  assert.equal(check({ ...good, ...design('## Overview\n## Colors') }).code, 0);
  fails(/wrong place/, design('## Colors\n## Overview'));
  fails(/"Farben" is not a section/, design('## Farben'));
  fails(/version: alpha/, { 'DESIGN.md': '# Design\n' });
  fails(/Open questions holds only lines/, {}, { edit: { 'REQUIREMENTS.md': (t) => `${t}- Wie lange?\n` } });
});

const risk = (line, files = {}) => check({ ...good, ...files }, { edit: { 'REQUIREMENTS.md': (t) => t.replace(/^Evidence:.*$/m, `Evidence: ${line}`) } }).out;
test('a trial says whether it passed', () => {
  const trial = (result) => ({ [`${W}3.md`]: wp(3, { kind: 'trial', status: 'done', more: `## Passed when\nx\n## Result\n${result}\n` }) });
  fails(/must begin with "Passed: " or "Failed: "/, trial('Fertig.'));
  assert.equal(check({ ...good, ...trial('Passed: geht.') }).code, 0);
  const failed = trial('Failed: geht nicht.');
  assert.match(risk('trial: WP-LOAN-03', failed), /PLANNING BLOCKED: WP-LOAN-03 failed; spec-requirements must agree[\s\S]*Not free to build, missing: answer to the biggest risk/);
  assert.doesNotMatch(risk('fallback: FR-LOAN-01', failed), /BLOCKED|Not free/);
});

test('planning is blocked without a valid answer to the biggest risk', () => {
  const trial = { [`${W}3.md`]: wp(3, { kind: 'trial', status: 'done', more: '## Passed when\nx\n## Result\nPassed: geht.\n' }) };
  for (const ok of ['none: alles erprobt', 'proven: [Test](https://example.org)', 'fallback: [FR-LOAN-01](docs/requirements/FR-LOAN-01.md)']) assert.doesNotMatch(risk(ok), /BLOCKED/, ok);
  assert.doesNotMatch(risk('trial: WP-LOAN-03', trial), /BLOCKED/);
  for (const bad of ['noch keiner, siehe AC-LOAN-01', 'proven: bekannt', 'fallback: FR-LOAN-09', 'trial: WP-LOAN-02', 'none:', '']) assert.match(risk(bad), /PLANNING BLOCKED: "Evidence: .*is not valid/, bad);
  assert.match(check(good, { edit: { 'REQUIREMENTS.md': (t) => t.replace(/^Evidence:.*$/m, '') } }).out, /PLANNING BLOCKED: .*has no line/);
  assert.match(check({}, { approved: false }).out, /PLANNING BLOCKED/);
  const { out, packages } = check({ ...good, [`${W}4.md`]: wp(4, { kind: 'trial', human: 'user', more: '## Passed when\nx\n' }) });
  assert.match(out, /PLANNING BLOCKED: WP-LOAN-04 waits for a human \(user\), once an agent has prepared it: Eintragen und in der Liste sehen\./);
  assert.match(out, /Waits for a human \(1\)\n {2}WP-LOAN-04/);
  assert.doesNotMatch(out, /^Ready/m);
  assert.match(packages, /WP-LOAN-04\.md.*waits for a human/);
  assert.match(packages, /WP-LOAN-02\.md.*blocked by the biggest risk/);
  const open = (o = {}, more = '') => ({ [`${W}4.md`]: wp(4, { kind: 'trial', more: `## Passed when\nx\n${more}`, ...o }) });
  assert.match(risk('trial: WP-LOAN-04', open({ human: ' ' })), /an agent must carry out WP-LOAN-04[\s\S]*Ready \(1\)/);
  assert.match(risk('trial: WP-LOAN-04', open({}, '## Result\nPassed: geht.\n')), /WP-LOAN-04 has a result, set "status: done"/);
  assert.match(risk('proven: [WP-LOAN-03](docs/work-packages/WP-LOAN-03.md)', { [`${W}3.md`]: trial[`${W}3.md`].replace('Passed: geht', 'Failed: nein') }), /WP-LOAN-03 failed/);
  assert.match(risk('trial: WP-LOAN-04', { ...open(), [`${W}3.md`]: wp(3, { kind: 'clarify', more: '## Passed when\nx\n' }) }), /WP-LOAN-03 .* ← the biggest risk/);
  fails(/is not named under "## Biggest risk"/, open());
  fails(/needs WP-LOAN-02, which waits for this trial/, open({ needs: 'WP-LOAN-02' }));
  fails(/names the role/, { [`${W}4.md`]: wp(4, { kind: 'trial', human: 'AC-LOAN-01', more: '## Passed when\nx\n' }) });
});

test('words in subfolders count', () => {
  fails(/6\d\d\d words.*Largest: docs\/work-packages\/WP-LOAN-01\/anleitung\.md/, { 'docs/work-packages/WP-LOAN-01/anleitung.md': 'wort '.repeat(6000) });
});

test('an outdated copy is noticed without changing the repository', () => {
  const remote = mkdtempSync(join(tmpdir(), 'remote-'));
  const prepare = (ahead) => (dir) => {
    git(dir, 'init', '-q', '-b', 'main'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'x');
    git(dir, 'init', '-q', '--bare', '-b', 'main', join(remote, String(ahead))); git(dir, 'remote', 'add', 'origin', join(remote, String(ahead)));
    git(dir, 'push', '-q', 'origin', 'main');
    if (ahead) { git(dir, 'commit', '-qm', 'y', '--allow-empty'); git(dir, 'push', '-q', 'origin', 'main'); git(dir, 'reset', '-q', '--hard', 'HEAD~1'); }
  };
  assert.match(check(good, { prepare: prepare(1) }).out, /OUTDATED: .*default branch/);
  assert.doesNotMatch(check(good, { prepare: prepare(0) }).out, /OUTDATED|Could not compare/);
  assert.match(check(good, { prepare: (dir) => { git(dir, 'init', '-q'); git(dir, 'commit', '-qm', 'x', '--allow-empty'); } }).out, /Could not compare/);
  rmSync(remote, { recursive: true });
});

test('faulty decisions', () => {
  fails(/status must be proposed/, { 'docs/decisions/ADR-STACK-01.md': adr.replace('accepted', 'ok') });
  fails(/decision-makers must be a role/, { 'docs/decisions/ADR-STACK-01.md': adr.replace('delegated', 'Erika') });
  fails(/"Considered Options" is missing/, { 'docs/decisions/ADR-STACK-01.md': adr.replace('## Considered Options', '## Decision Drivers') });
});

test('faulty packages', () => {
  fails(/status must be open/, { [`${W}3.md`]: wp(3, { status: 'blocked' }) });
  fails(/names no criterion or requirement/, { [`${W}3.md`]: wp(3, { covers: '' }) });
  fails(/WP-LOAN-08 does not exist/, { [`${W}3.md`]: wp(3, { needs: 'WP-LOAN-08' }) });
  fails(/waits for itself/, { [`${W}2.md`]: wp(2, { covers: 'FR-LOAN-02', needs: 'WP-LOAN-03' }) });
  const { code, out } = check({ ...good, [`${W}2.md`]: wp(2) });
  assert.equal(code, 0);
  assert.match(out, /Needs a package \(1\)\n {2}FR-LOAN-02/);
  assert.match(out, /^Free to build/m);
  fails(/is done, but has open defects/, { [`${W}1.md`]: wp(1, { status: 'done', more: '## Open defects\n- Meldung bleibt stehen\n' }) });
  assert.equal(check({ ...good, [`${W}2.md`]: wp(2, { covers: 'FR-LOAN-02', needs: 'WP-LOAN-01', more: '## Open defects\n- Meldung bleibt stehen\n' }) }).code, 0);
  fails(/section "Protokoll"/, { [`${W}3.md`]: wp(3, { more: '## Protokoll\n' }) });
  fails(/words, at most 250/, { [`${W}3.md`]: wp(3, { more: 'wort '.repeat(250) }) });
  fails(/"Passed when" is empty/, { [`${W}3.md`]: wp(3, { kind: 'trial' }) });
  fails(/Result is empty/, { [`${W}3.md`]: wp(3, { kind: 'clarify', status: 'done', more: '## Passed when\nx\n' }) });
  fails(/same number/, { 'docs/work-packages/WP-STACK-03.md': wp(3).replace('WP-LOAN-03', 'WP-STACK-03') });
  const more = (last) => Object.fromEntries([4, 5, 6, 7, 8, 9].filter((n) => n <= last).map((n) => [`${W}${n}.md`, wp(n)]));
  assert.doesNotMatch(check({ ...good, ...more(6) }).out, /NOTE/);
  const hint = check({ ...good, ...more(9) });
  assert.match(hint.out, /NOTE 8 open build packages/);
  assert.equal(hint.code, 0);
  fails(/ERROR .*9 open build packages.*merge packages, or let spec-review/, { ...more(9), 'docs/work-packages/WP-LOAN-10.md': wp(3).replace('WP-LOAN-03', 'WP-LOAN-10') });
});

test('stages, approval and open questions', () => {
  fails(/approved .* is missing/, {}, { approved: false });
  fails(/questions are open: OQ-LOAN-01/, {}, { edit: { 'REQUIREMENTS.md': (t) => `${t}- OQ-LOAN-01 – Wie lange? Recommendation: 14 Tage.\n` } });
  const second = { edit: { 'REQUIREMENTS.md': (t) => t.replace('Current stage: 1', 'Current stage: 2') } };
  fails(/stage 1 is not finished: WP-LOAN-02, WP-LOAN-03/, {}, second);
  const done = { ...good, [`${W}2.md`]: wp(2, { status: 'done', covers: 'FR-LOAN-02' }), [`${W}3.md`]: wp(3, { status: 'done' }) };
  assert.equal(check(done, second).code, 0);
  const { [`${W}1.md`]: a, [`${W}2.md`]: b, [`${W}3.md`]: c, ...unbuilt } = good;
  assert.match(check(unbuilt, second).out, /nothing of stage 1 was built/);
});

test('a changed requirement blocks only its own packages', () => {
  const { code, out } = check({ ...good, [`${R}1.md`]: fr(1, { status: 'draft' }) });
  assert.equal(code, 0, out);
  assert.match(out, /Not free to build, missing: drafts FR-LOAN-01/);
  assert.match(out, /Ready \(1\)\n {2}WP-LOAN-02/);
  assert.match(out, /WP-LOAN-03 .*FR-LOAN-01 \(draft\)/);
});

test('history: names and commit hashes are found, deleted IDs are not offered again', () => {
  const commit = (dir) => { git(dir, 'init', '-q'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'x'); };
  fails(/name of a person/, { [`${R}2.md`]: fr(2).replace('Grund.', 'Wunsch von Erika Muster.') }, { prepare: commit });
  fails(/commit hash/, {}, { prepare: (dir) => {
    commit(dir);
    const hash = git(dir, 'rev-parse', 'HEAD').trim();
    writeFileSync(join(dir, `${R}2.md`), fr(2).replace('Grund.', `Seit ${hash.slice(0, 12)}.`));
  } });
  const { out } = check({ ...good, [`${R}7.md`]: fr(7) }, { prepare: (dir) => { commit(dir); rmSync(join(dir, `${R}7.md`)); } });
  assert.match(out, /FR-LOAN-08/);
});
