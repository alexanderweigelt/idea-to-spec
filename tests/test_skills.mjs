// Offline tests, free and without AI: size and form of the skills, setup, and the check script with good and faulty documents.
// Usage: node --test tests/test_skills.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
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
### AC-LOAN-0${n} – Steht in Liste ${n}
\`\`\`gherkin
Given eine leere Liste
When jemand „Bohrmaschine“ einträgt
Then steht sie in der Liste.
\`\`\`
${more}`;
const wp = (n, { status = 'open', kind = 'build', stage = 1, needs = '', covers = 'FR-LOAN-01', applies = 'ADR-STACK-01', human, more = '' } = {}) => `---
status: ${status}
kind: ${kind}
stage: ${stage}
needs: [${needs}]
covers: [${covers}]
applies: [${applies}]${human ? `\nhuman: [${human}]` : ''}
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
Siehe FR-LOAN-01 und [Steht in Liste 1 (AC-LOAN-01)](../requirements/FR-LOAN-01.md#ac-loan-01).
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

const run = (dir, ...args) => spawnSync('node', [join(dir, 'scripts/spec-check.mjs'), ...args], { encoding: 'utf8' });
const text = (dir, file, fn) => writeFileSync(join(dir, file), fn(readFileSync(join(dir, file), 'utf8')));
// The script always writes "title" (ID). For matching, the ID is enough.
const bare = (out) => out.replace(/"[^"\n]*" \(((?:FR|DES|SEC|AC|ADR|OQ|WP)-[A-Z]+-\d+)\)/g, '$1');

// Sets up a project like the skill does, adds the files, runs the check.
function check(files = good, { approved = true, edit = {}, prepare } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'spec-'));
  try {
    execFileSync('node', [setup, dir, 'de']);
    const change = (file, fn) => writeFileSync(join(dir, file), fn(readFileSync(join(dir, file), 'utf8')));
    change('README.md', (t) => t.replace('| Gruppe | Thema |\n|---|---|', '$&\n| LOAN | Ausleihe |\n| STACK | Technik |') + (approved ? '- Stage 1: approved (user, 2026-01-31), read by developer and tester\n' : ''));
    if (files['docs/decisions/ADR-STACK-01.md']) {
      writeFileSync(join(dir, 'ARCHITECTURE.md'), '# Architecture\n\n## 9. Architecture Decisions\n<!-- spec-check:decisions -->\n<!-- /spec-check:decisions -->\n\n## Open questions\n');
    }
    if (files[`${R}1.md`]) change('REQUIREMENTS.md', (t) => t.replace('## Risks', '$&\nKeines.\nEvidence: none: Browser-Speicher ist erprobt.').replace('erprobt.\n\nEvidence:\n', 'erprobt.\n'));
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), text);
    }
    for (const [name, fn] of Object.entries(edit)) change(name, fn);
    prepare?.(dir);
    const r = run(dir);
    const read = (f) => readFileSync(join(dir, f), 'utf8');
    return { code: r.status, raw: r.stdout + r.stderr, out: bare(r.stdout + r.stderr), requirements: read('REQUIREMENTS.md'), read: Object.fromEntries(Object.keys(files).map((f) => [f, existsSync(join(dir, f)) ? read(f) : ''])), packages: files[`${W}1.md`] ? read('WORK_PACKAGES.md') : '' };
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
  // The shared planning rules are renewed, additions of the project stay, also in a file without marks.
  const rules = 'docs/PLANNING_RULES.md';
  const shared = readFileSync(join(dir, rules), 'utf8');
  writeFileSync(join(dir, rules), `${shared.replace('## Talk', '## Old')}\nOur own rule.\n`);
  execFileSync('node', [setup, dir, 'de']);
  assert.equal(readFileSync(join(dir, rules), 'utf8'), `${shared}\nOur own rule.\n`);
  writeFileSync(join(dir, rules), 'Our own rule.\n');
  execFileSync('node', [setup, dir, 'de']);
  assert.equal(readFileSync(join(dir, rules), 'utf8'), `${shared}\nOur own rule.\n`);
  rmSync(dir, { recursive: true });
});

test('shared planning rules: once in the project, not in the skills', () => {
  for (const name of names) {
    const skill = readFileSync(join(skills, name, 'SKILL.md'), 'utf8');
    assert.match(skill, /[Rr]ead `docs\/PLANNING_RULES\.md`/, name);
    assert.doesNotMatch(skill, /OUTDATED|PLANNING BLOCKED|numbered options|at most \d questions|raise a limit|decide yourself"|OQ-GROUP/i, name);
  }
  const shared = readFileSync(join(skills, 'spec-requirements/assets/project/docs/PLANNING_RULES.md'));
  assert.ok(shared.length <= 4096, `${shared.length} bytes`);
  const own = (n) => ({ prepare: (dir) => text(dir, 'docs/PLANNING_RULES.md', (t) => t + 'x'.repeat(n)) });
  assert.equal(check(good, own(4000)).code, 0);
  fails(/PLANNING_RULES\.md: \d+ bytes, at most 4096 of your own/, {}, own(4200));
  assert.match(check(good, { prepare: (dir) => rmSync(join(dir, 'docs/PLANNING_RULES.md')) }).out, /missing: docs\/PLANNING_RULES\.md, which spec-requirements sets up/);
});

test('good documents: catalogs, ready, blocked and free IDs are computed', () => {
  const { code, out, raw, requirements, packages } = check();
  assert.equal(code, 0, out);
  assert.match(out, /Ready for new packages/);
  assert.match(out, /Ready \(1\)\n {2}WP-LOAN-02/);
  assert.match(raw, /Blocked \(1\)\n {2}"Jemand trägt etwas ein" \(WP-LOAN-03\) ← "Jemand trägt etwas ein" \(WP-LOAN-02\)/);
  assert.match(out, /Next free IDs: .*FR-LOAN-03.*WP-…-04/);
  assert.match(requirements, /\| \[Titel 1\]\(docs\/requirements\/FR-LOAN-01\.md\) \| FR-LOAN-01 \| 1 \| confirmed \| yes \|/);
  assert.match(packages, /WP-LOAN-03 .*blocked by \[Jemand trägt etwas ein \(WP-LOAN-02\)\]\(docs\/work-packages\/WP-LOAN-02\.md\)/);
});

test('the filled templates pass the check', () => {
  const t = (n) => readFileSync(join(skills, 'spec-requirements/assets/project/docs', n), 'utf8');
  let n = 0;
  const fill = (text) => text.replace(/^### \{\{.*/gm, () => `### Regel ${n += 1}`).replace(/\(\[\{\{[^\n]*\n/g, '\n').replace(/\{\{[^}]*\}\}/g, 'Text');
  const requirement = fill(t('REQUIREMENT_TEMPLATE.md').replace(/^### .*/m, '### AC-LOAN-01 – Text').replace('{{FR-GROUP-NN}}', 'FR-LOAN-01').replace('{{AC-GROUP-NN}}', 'AC-LOAN-01').replace('{{1}}', '1')
    .replace('{{draft | confirmed}}', 'confirmed').replace(/source: .*/, 'source: user'));
  const decision = fill(t('DECISION_TEMPLATE.md').replace(/status: .*/, 'status: accepted').replace(/decision-makers: .*/, 'decision-makers: user').replace('{{ADR-GROUP-NN}}', 'ADR-STACK-01'));
  const pack = fill(t('WORK_PACKAGE_TEMPLATE.md').replace(/status: .*/, 'status: open').replace(/kind: .*/, 'kind: trial').replace('{{1}}', '1').replace(/needs: .*/, 'needs: []')
    .replace(/covers: .*/, 'covers: [FR-LOAN-01]').replace(/applies: .*/, 'applies: [ADR-STACK-01]').replace(/human: .*/, 'human: [user]').replace(/round: .*\n/, '').replace(/urgent: .*\n/, '').replace('{{WP-GROUP-NN}}', 'WP-LOAN-01'));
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
  fails(/add a short title/, { [`${R}2.md`]: fr(2).replace(/ – Steht.*/, '') });
  fails(/AC-LOAN-02 needs a gherkin block/, { [`${R}2.md`]: fr(2).replace('Then ', 'Dann ') });
  fails(/not a Gherkin step/, { [`${R}2.md`]: fr(2).replace('Then ', 'Und noch etwas\nThen ') });
  fails(/has no acceptance criterion/, { [`${R}2.md`]: fr(2).split('### AC')[0] });
  fails(/one sentence/, { [`${R}2.md`]: fr(2).replace('## Rationale', 'Noch einer.\n## Rationale') });
  fails(/section "Review" does not belong/, { [`${R}2.md`]: fr(2, { more: '## Review\nRunde 1\n' }) });
  fails(/lines, at most 40/, { [`${R}2.md`]: fr(2, { more: `## Failure cases in real use\n${'- x\n'.repeat(30)}` }) });
  fails(/placeholder/, { [`${R}2.md`]: fr(2, { more: '## Failure cases in real use\n{{links}}\n' }) });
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
  assert.doesNotMatch(out, /^Ready \(/m);
  assert.match(packages, /WP-LOAN-01\.md.*done; not checked by a human: \[Steht in Liste 1 \(AC-LOAN-01\)\]/);
  assert.match(packages, /WP-LOAN-04\.md.*waits for a human/);
  const closed = human({ status: 'done', more: `${human().split('---\n').pop().split('sehen.\n')[1]}## Result\nPassed: geprüft.\n` });
  assert.match(check({ ...done, [`${W}4.md`]: closed }, { prepare: commitAll }).out, /Stage 1 is finished/);
  const later = (edit) => check({ ...done, [`${W}4.md`]: closed }, { prepare: (dir) => { run(dir); edit(dir); } }).out;
  const newer = (dir) => {
    text(dir, `${R}1.md`, (t) => t.replace('in der Liste.', 'ganz oben.'));
    writeFileSync(join(dir, `${W}5.md`), wp(5, { status: 'done' }));
  };
  assert.match(later(newer), /AC-LOAN-01 changed after the check[\s\S]*Stage 1 is not finished/);
  const again = later((dir) => { newer(dir); writeFileSync(join(dir, `${W}6.md`), human().replace('WP-LOAN-04', 'WP-LOAN-06')); });
  assert.deepEqual(errorsOf(again), []);
  assert.match(again, /Not checked by a human \(1\)\n {2}AC-LOAN-01\n/);
  const second = { edit: { 'REQUIREMENTS.md': (t) => t.replace('Current stage: 1', 'Current stage: 2') } };
  fails(/stage 1 is not finished: WP-LOAN-04/, { ...done, [`${W}4.md`]: human() }, second);
  fails(/which only a human can finish/, { [`${W}3.md`]: wp(3, { needs: 'WP-LOAN-04' }), [`${W}4.md`]: human() });
  fails(/more than one open package for human checks by \S+: WP-LOAN-04, WP-LOAN-05/, { [`${W}4.md`]: human(), [`${W}5.md`]: human().replace('WP-LOAN-04', 'WP-LOAN-05') });
  fails(/needs a line for AC-LOAN-01/, { [`${W}4.md`]: human({ more: '## Passed when\nAlles gut.\n' }) });
  fails(/Result must begin with "Passed: "/, { [`${W}4.md`]: closed.replace('Passed: geprüft', 'Fertig') });
  fails(/only in a package of kind clarify or trial/, { [`${W}3.md`]: wp(3, { human: 'user' }) });
  fails(/names the role that checks/, { [`${W}4.md`]: human({ human: 'AC-LOAN-01' }) });
  fails(/must name the criteria a human checks/, { [`${W}4.md`]: human({ covers: '' }) });
  // The human accepts the risk instead; an agent cannot.
  const risk = (role) => check({ ...done, [`${W}4.md`]: closed.replace('Passed: geprüft.', `- Risk accepted (${role}): AC-LOAN-01 – kein Gerät`) });
  assert.match(risk('user').out, /Never checked, risk accepted \(1\)\n {2}AC-LOAN-01[\s\S]*Stage 1 is finished/);
  assert.match(risk('user').packages, /never checked, risk accepted: \[Steht in Liste 1/);
  assert.match(risk('delegated').out, /ERROR .*a human accepts the risk/);
  // Only the human checks it: covered without a build package. Several roles are fine.
  assert.doesNotMatch(check({ ...good, [`${W}2.md`]: wp(2), [`${W}4.md`]: human({ covers: 'AC-LOAN-02', human: 'user, lawyer', more: '## Passed when\n- AC-LOAN-02 – ja\n' }) }).out, /Needs a package|ERROR/);
});

test('a package promises single criteria, each criterion needs one', () => {
  const two = fr(1).replace(/### AC-LOAN-01[\s\S]*/, (part) => `${part}${part.replace('AC-LOAN-01', 'AC-LOAN-11').replace('Liste.', 'Liste der zweiten Reise.')}`);
  const files = { ...good, [`${R}1.md`]: two, [`${W}1.md`]: wp(1, { status: 'done', covers: 'AC-LOAN-01' }), [`${W}3.md`]: wp(3, { covers: 'AC-LOAN-11' }) };
  assert.doesNotMatch(check(files).out, /Needs a package|ERROR/);
  assert.match(check({ ...files, [`${W}3.md`]: wp(3, { covers: 'AC-LOAN-01' }) }).out, /Needs a package \(1\)\n {2}AC-LOAN-11\n/);
  const later = (from, to) => check({ ...files, [`${W}3.md`]: wp(3, { status: 'done', covers: 'AC-LOAN-11' }) }, { prepare: (dir) => { run(dir); writeFileSync(join(dir, `${R}1.md`), two.replace(from, to)); } }).out;
  assert.match(later('zweiten Reise', 'dritten Reise'), /Needs a package \(1\)\n {2}AC-LOAN-11 changed after it was built in WP-LOAN-03\..*--same AC-LOAN-11/);
  assert.match(later('muss die Liste', 'muss jede Liste'), /Needs a package \(2\)\n {2}AC-LOAN-01 changed .*--same FR-LOAN-01`\n {2}AC-LOAN-11 changed/);
  assert.match(check({ ...files, [`${R}1.md`]: two.replace('confirmed', 'draft') }).out, /WP-LOAN-03 .*FR-LOAN-01 \(draft\)/);
});

test('no new packages while there are errors', () => {
  const { out } = check({ ...good, 'AGENTS.md': 'x'.repeat(5000) });
  assert.match(out, /Not ready for new packages, missing: repair of 1 error/);
});

test('words: too much text is a hint that grows with the project, never a stop', () => {
  const long = (n) => ({ edit: { 'REQUIREMENTS.md': (t) => t.replace('## Goal', `## Goal\n${'wort '.repeat(n)}`) } });
  const { [`${W}1.md`]: a, [`${W}2.md`]: b, [`${W}3.md`]: c, ...unbuilt } = good;
  for (const files of [good, unbuilt]) {
    const { code, out } = check(files, long(20000));
    assert.equal(code, 0);
    assert.match(out, /NOTE 20\d\d\d words .*Largest: REQUIREMENTS\.md.*For 2 requirements about 1900 are usual/);
  }
  assert.doesNotMatch(check(good, long(1000)).out, /are usual/);
  const count = (files) => Number(check(files).out.match(/(\d+) words/)[1]);
  assert.equal(count(good), count({ ...good, [`${W}4.md`]: wp(4), 'AGENTS.md': 'Regeln für alle.' }));
  assert.equal(count({ ...good, 'docs/requirements/alt/notiz.md': 'wort '.repeat(50) }), count(good) + 50);
});

test('a requirement changed after its package was finished needs a new one', () => {
  const done = { ...good, [`${W}2.md`]: wp(2, { status: 'done', covers: 'FR-LOAN-02' }) };
  const after = (edit, files = done) => check(files, { prepare: (dir) => { run(dir); edit(dir); } });
  const change = (dir, from, to, file = `${R}2.md`) => text(dir, file, (t) => t.replace(from, to));
  const { out, read } = after((dir) => change(dir, 'in der Liste.', 'ganz oben.'));
  assert.match(out, /Needs a package \(1\)\n {2}AC-LOAN-02 changed after it was built in WP-LOAN-02/);
  assert.match(read[`${W}2.md`], /abgenommen wurde[\s\S]*in der Liste\./);
  assert.doesNotMatch(after((dir) => { change(dir, 'Grund.', 'Anderer Grund.'); change(dir, 'eine leere Liste', 'eine  leere Liste '); }).out, /Needs a package/);
  assert.match(after((dir) => change(dir, '„Bohrmaschine“', '„bohrmaschine“')).out, /AC-LOAN-02 changed/);
  assert.doesNotMatch(after((dir) => { change(dir, 'in der Liste.', 'ganz oben.'); writeFileSync(join(dir, `${W}4.md`), wp(4, { covers: 'FR-LOAN-02' })); }).out, /Needs a package/);
  // Same meaning, confirmed by someone else: the finished package takes over the wording.
  const same = after((dir) => { change(dir, 'in der Liste.', 'nun in der Liste.'); run(dir, '--same', 'AC-LOAN-02'); });
  assert.doesNotMatch(same.out, /Needs a package|ERROR/);
  assert.match(same.read[`${W}2.md`], /nun in der Liste\./);
  const both = (id) => after((dir) => { change(dir, 'muss die Liste', 'muss jede Liste'); run(dir, '--same', id); }).out;
  assert.match(both('AC-LOAN-02'), /Needs a package/);
  assert.doesNotMatch(both('FR-LOAN-02'), /Needs a package/);
  // A criterion added later is not covered by the finished package.
  assert.match(after((dir) => text(dir, `${R}2.md`, (t) => t + t.split('## Acceptance criteria\n')[1].replace('AC-LOAN-02', 'AC-LOAN-12'))).out, /Needs a package \(1\)\n {2}AC-LOAN-12\n/);
});

test('a package can be read and checked on its own', () => {
  const { read, out } = check({ ...good, [`${R}2.md`]: fr(2).replace(/### AC[\s\S]*/, (part) => part + part.replace('AC-LOAN-02 – Steht in Liste 2', 'AC-LOAN-12 – Steht oben')), [`${W}2.md`]: wp(2, { covers: 'AC-LOAN-02' }), [`${W}3.md`]: wp(3, { covers: 'AC-LOAN-12' }) });
  assert.deepEqual(errorsOf(out), []);
  const text2 = read[`${W}2.md`];
  assert.match(text2, /### \[Titel 2 \(FR-LOAN-02\)\]\(\.\.\/requirements\/FR-LOAN-02\.md\)\n\*\*Nur zum Teil/);
  assert.match(text2, /#### AC-LOAN-02 – Steht in Liste 2\n```gherkin\nGiven eine leere Liste\n/);
  assert.match(text2, /Nur dort ändern; bei Abweichung gilt die Anforderung/);
  assert.match(text2, /\*\*Nur zum Teil\.\*\*.*\n- Steht oben: kommt mit \[Jemand trägt etwas ein \(WP-LOAN-03\)\]\(WP-LOAN-03\.md\)\n\nDie ganze Anforderung:\nWenn jemand/);
  assert.doesNotMatch(text2, /AC-LOAN-12 –/);
  fails(/the line "applies: .* is missing/, { [`${W}3.md`]: wp(3).replace(/applies: .*\n/, '') });
  fails(/written by hand under "What applies"/, { [`${W}3.md`]: wp(3, { more: '## What applies\n- Farben wie in DESIGN.md.\n' }) });
  // An edit in the copy is undone, one in the source arrives in the package.
  const again = check(good, { prepare: (dir) => { run(dir); text(dir, `${W}2.md`, (t) => t.replace('in der Liste.', 'nirgends.')); text(dir, `${R}2.md`, (t) => t.replace('in der Liste.', 'ganz oben.')); } });
  assert.match(again.read[`${W}2.md`], /ganz oben\./);
  assert.doesNotMatch(again.read[`${W}2.md`], /nirgends/);
  assert.match(again.out, /Renewed by this run: docs\/work-packages\/WP-LOAN-02\.md\n/);
});

const doc = (title, head, body) => `${head}# ${title}\n\n${body}\n## Catalog\n<!-- spec-check:catalog -->\n<!-- /spec-check:catalog -->\n`;
const design = (body) => doc('Design', '---\nversion: alpha\ncolors:\n  primary: "#112233"\ntypography:\n  body:\n    fontSize: 1rem\n---\n', body);
const bar = design('## Colors\n### Farbe der Knöpfe\nKnöpfe sind `primary`, Text ist `body`.\n## Components\n### Statusleiste\nZeigt „2 offen“, siehe [Regel](SECURITY.md#eingaben).');
const security = doc('Security', '', '## Rules for the code\n### Eingaben\nWert < 5.');
const ruled = { ...good, 'DESIGN.md': bar, 'SECURITY.md': security,
  [`${W}1.md`]: wp(1, { status: 'done', applies: 'ADR-STACK-01, DESIGN.md#farbe-der-knöpfe, SECURITY.md#eingaben' }),
  [`${W}2.md`]: wp(2, { covers: 'FR-LOAN-02', needs: 'WP-LOAN-01', applies: 'DESIGN.md#statusleiste, DESIGN.md#farbe-der-knöpfe', more: '## Not yet\n- Löschen (WP-LOAN-03).\n' }) };
test('a package chooses rules, the script adds their wording', () => {
  const { code, out, read } = check(ruled);
  assert.equal(code, 0, out);
  assert.doesNotMatch(out, /Needs a package/);
  const text2 = read[`${W}2.md`];
  assert.match(text2, /## Not yet\n- Löschen [\s\S]*## Acceptance criteria\n[\s\S]*## What applies\n<!-- spec-check:rules -->[\s\S]*### \[Statusleiste\]\(\.\.\/\.\.\/DESIGN\.md#statusleiste\)\nZeigt „2 offen“, siehe \[Regel\]\(\.\.\/\.\.\/SECURITY\.md#eingaben\)/);
  assert.match(text2, /Werte: `colors\.primary` = #112233; `typography\.body` = fontSize 1rem/);
  assert.match(read[`${W}1.md`], /### \[Browser-Speicher \(ADR-STACK-01\)\]\(\.\.\/decisions\/ADR-STACK-01\.md\)\nChosen option/);
  assert.match(check({ ...ruled, [`${W}2.md`]: wp(2, { covers: 'FR-LOAN-02' }) }).out, /Needs a package \(1\)\n {2}the rule "Statusleiste" \(DESIGN\.md#statusleiste\): choose it/);
  const bad = (message, files) => assert.match(check({ ...ruled, ...files }).out, message);
  bad(/"DESIGN\.md#leiste" is no rule; there are DESIGN\.md#farbe-der-knöpfe, DESIGN\.md#statusleiste/, { [`${W}3.md`]: wp(3, { applies: 'DESIGN.md#leiste' }) });
  bad(/"Colors" has text outside a "### title"/, { 'DESIGN.md': bar.replace('### Farbe der Knöpfe\n', '') });
  bad(/"Statusleiste" has \d+ words, at most 120/, { 'DESIGN.md': bar.replace('Zeigt', 'wort '.repeat(120)) });
  // Every value of the head reaches a package, and older packages get the new order.
  bad(/no rule names `colors\.text`, so no package gets the value/, { 'DESIGN.md': bar.replace('  primary:', '  text: "#000000"\n  primary:') });
  const old = check({ ...ruled, [`${W}2.md`]: ruled[`${W}2.md`].replace('## Not yet', '## What applies\n<!-- spec-check:rules -->\nalt\n<!-- /spec-check:rules -->\n\n## Not yet') });
  assert.equal(old.read[`${W}2.md`], text2);
  bad(/two sections are called "Statusleiste"/, { 'DESIGN.md': bar.replace('Farbe der Knöpfe', 'Statusleiste') });
});

test('a changed rule reaches what is built', () => {
  const after = (edit, files = {}) => check({ ...ruled, ...files }, { prepare: (dir) => { run(dir); edit(dir); } }).out;
  const color = (dir) => text(dir, 'DESIGN.md', (t) => t.replace('#112233', '#445566'));
  assert.match(after(color), /Needs a package \(1\)\n {2}the rule "Farbe der Knöpfe" \(DESIGN\.md#farbe-der-knöpfe\) changed after it was used in WP-LOAN-01\./);
  assert.match(after((dir) => text(dir, 'SECURITY.md', (t) => t.replace('< 5', '> 5'))), /the rule "Eingaben" .* changed/);
  assert.match(after((dir) => text(dir, 'SECURITY.md', (t) => t.replace('### Eingaben', '### Zahlen'))), /the rule "removed or renamed" \(SECURITY\.md#eingaben\) changed/);
  // Using the rule for something new is not enough, promising it for everything is.
  assert.match(after((dir) => { color(dir); writeFileSync(join(dir, `${W}4.md`), wp(4, { applies: 'DESIGN.md#farbe-der-knöpfe' })); }), /Farbe der Knöpfe.* changed/);
  assert.doesNotMatch(after((dir) => { color(dir); writeFileSync(join(dir, `${W}4.md`), wp(4, { covers: 'AC-LOAN-01, DESIGN.md#farbe-der-knöpfe' })); }), /Needs a package|ERROR/);
  assert.doesNotMatch(after((dir) => { color(dir); run(dir, '--same', 'DESIGN.md#farbe-der-knöpfe'); }), /Needs a package|ERROR/);
  const open = check(ruled, { prepare: (dir) => { run(dir); commitAll(dir); text(dir, 'DESIGN.md', (t) => t.replace('2 offen', '3 offen')); } });
  assert.match(open.out, /Changed since the package was cut.*\n {2}the rule "Statusleiste" .*, for WP-LOAN-02/);
  assert.match(open.read[`${W}2.md`], /3 offen/);
});

test('nothing unchecked is published, nothing is cut before outsiders have read it', () => {
  const code = (files) => { let c; check(files, { prepare: (dir) => { c = run(dir, '--release'); } }); return c; };
  const done = { ...good, [`${W}2.md`]: wp(2, { status: 'done', covers: 'FR-LOAN-02' }), [`${W}3.md`]: wp(3, { status: 'done' }) };
  assert.equal(code(done).status, 0);
  assert.match(check(good, { approved: false, prepare: (dir) => text(dir, 'README.md', (t) => `${t}- Stage 1: ready for reading\n`) }).out, /missing: .*reading by two outsiders, the next step of spec-review/);
  assert.match(code(good).stdout, /NOT FREE TO PUBLISH/);
  const human = wp(4, { kind: 'clarify', human: 'user', covers: 'AC-LOAN-01', more: '## Passed when\n- AC-LOAN-01 – ja\n' });
  assert.equal(code({ ...done, [`${W}4.md`]: human }).status, 1);
  const unread = { edit: { 'README.md': (t) => t.replace(', read by developer and tester', '') } };
  const { [`${W}1.md`]: a, [`${W}2.md`]: b, [`${W}3.md`]: c, ...unbuilt } = good;
  assert.match(check(unbuilt, unread).out, /Not ready for new packages, missing: reading by two outsiders/);
  assert.match(check(good, unread).out, /^Ready for new packages/m);
});

test('a bare ID becomes a link with words', () => {
  const { read } = check({ ...good, [`${R}2.md`]: fr(2, { more: '## Failure cases in real use\n- gilt auch (FR-LOAN-01) → [AC-LOAN-01](FR-LOAN-01.md), nicht `FR-LOAN-01`, siehe [Titel (FR-LOAN-01)](FR-LOAN-01.md)\n' }) });
  assert.match(read[`${R}2.md`], /auch \(\[Titel 1 \(FR-LOAN-01\)\]\(FR-LOAN-01\.md\)\) → \[Steht in Liste 1 \(AC-LOAN-01\)\]\(FR-LOAN-01\.md\), nicht `FR-LOAN-01`, siehe \[Titel \(FR-LOAN-01\)\]/);
  assert.match(read['docs/decisions/ADR-STACK-01.md'], /Siehe \[Titel 1 \(FR-LOAN-01\)\]\(\.\.\/requirements\/FR-LOAN-01\.md\)/);
});

test('a criterion of an open package that was changed after its confirmation is shown', () => {
  const after = (fn) => check(good, { prepare: (dir) => { run(dir); commitAll(dir); text(dir, `${R}2.md`, fn); commitAll(dir); } }).out;
  assert.match(after((t) => t.replace('in der Liste.', 'irgendwo.')), /Changed since the package was cut.*\(1\)\n {2}AC-LOAN-02, for WP-LOAN-02/);
  assert.match(after((t) => t.replace('AC-LOAN-02', 'AC-LOAN-12')), /AC-LOAN-02 was removed: Steht in Liste 2, for WP-LOAN-02/);
  assert.doesNotMatch(after((t) => t.replace('Grund.', 'Anderer.')), /Changed since/);
  // The project lead agreed: the requirement went through draft again.
  const agreed = check(good, { prepare: (dir) => {
    run(dir); commitAll(dir);
    text(dir, `${R}2.md`, (t) => t.replace('in der Liste.', 'irgendwo.').replace('confirmed', 'draft')); commitAll(dir);
    text(dir, `${R}2.md`, (t) => t.replace('draft', 'confirmed')); commitAll(dir);
  } }).out;
  assert.doesNotMatch(agreed, /Changed since/);
});

test('rounds of acceptance come to an end', () => {
  const state = (status, round, defects = '') => check({ ...good, [`${W}2.md`]: wp(2, { covers: 'FR-LOAN-02', more: defects && `## Open defects\n${defects}\n` }).replace('status: open', `status: ${status}\nround: ${round}`) }).out;
  assert.match(state('open', 1), /Begun \(1\)\n {2}WP-LOAN-02: being built, round 1/);
  assert.match(state('review', 1), /WP-LOAN-02: waits for acceptance, round 1[\s\S]*WP-LOAN-03 ← WP-LOAN-02/);
  assert.match(state('open', 1, '- Meldung fehlt'), /rejected in round 1/);
  assert.match(state('open', 2, '- Meldung fehlt'), /stopped after two rounds: find the cause/);
  assert.match(state('open', 2, '- Cause: Uhr falsch\n- Meldung fehlt'), /one last round/);
  assert.match(state('open', 3, '- Meldung fehlt'), /move the unmet criteria into a new package/);
  assert.match(state('review', 4), /ERROR .*round must be a number up to 3/);
  assert.match(check({ ...good, [`${W}2.md`]: wp(2, { status: 'review' }) }).out, /ERROR .*"round: 1" is missing/);
});

test('changes to something already built', () => {
  const over = { ...good, 'docs/decisions/ADR-STACK-01.md': adr.replace('accepted', 'superseded by ADR-STACK-02'), 'docs/decisions/ADR-STACK-02.md': adr.replace('ADR-STACK-01', 'ADR-STACK-02'),
    [`${W}2.md`]: wp(2, { covers: 'FR-LOAN-02', applies: 'ADR-STACK-02' }), [`${W}3.md`]: wp(3, { needs: 'WP-LOAN-02', applies: 'ADR-STACK-02' }) };
  assert.match(check({ ...over, [`${W}3.md`]: wp(3) }).out, /ADR-STACK-01 was replaced, choose ADR-STACK-02/);
  assert.match(check(over).out, /Needs a package \(1\)\n {2}ADR-STACK-02 replaces ADR-STACK-01/);
  assert.doesNotMatch(check({ ...over, 'docs/decisions/ADR-STACK-02.md': `${over['docs/decisions/ADR-STACK-02.md']}No rebuild: nur die Begründung ist neu.\n` }).out, /Needs a package/);
  assert.doesNotMatch(check({ ...over, [`${W}4.md`]: wp(4, { covers: 'AC-LOAN-01, ADR-STACK-02', applies: '' }) }).out, /Needs a package|ERROR/);
  const urgent = check({ ...good, [`${W}4.md`]: wp(4).replace('status: open', 'status: open\nurgent: fremde Zugriffe') }, { edit: { 'REQUIREMENTS.md': (t) => t.replace(/^Evidence:.*$/m, '') } });
  assert.match(urgent.out, /Ready \(1\)\n {2}WP-LOAN-04, URGENT: fremde Zugriffe; may be published/);
  assert.ok(urgent.packages.indexOf('WP-LOAN-04') < urgent.packages.indexOf('WP-LOAN-01'));
  assert.match(check({ ...good, [`${R}2.md`]: '' }, { prepare: (dir) => rmSync(join(dir, `${R}2.md`)) }).out, /FR-LOAN-02 does not exist; take it out of "covers"/);
});

test('finished criteria without a test are named', () => {
  assert.match(check(good, { prepare: commitAll }).out, /NOTE no test names these criteria .*: AC-LOAN-01$/m);
  assert.doesNotMatch(check({ ...good, 'a.test.js': "test('AC-LOAN-01')" }, { prepare: commitAll }).out, /no test names/);
});

test('each missing precondition alone keeps the stage from being built', () => {
  const without = (...files) => Object.fromEntries(Object.entries(good).filter(([f]) => !files.includes(f) && !f.includes('work-packages')));
  const state = (files, options) => check(files, options).out.split('\n').find((l) => /eady for new packages/.test(l));
  const only = (reason) => `Not ready for new packages, missing: ${reason}`;
  assert.equal(state(without()), 'Ready for new packages');
  assert.equal(state(without(), { approved: false }), only('approval in README.md'));
  assert.equal(state(without('SECURITY.md')), only('SECURITY.md'));
  assert.equal(state(without('docs/decisions/ADR-STACK-01.md')), only('ARCHITECTURE.md'));
  assert.equal(state({ ...without(), 'docs/decisions/ADR-STACK-01.md': adr.replace('accepted', 'proposed') }), only('consent to the proposed ADR-STACK-01'));
  assert.equal(state({ ...without(), [`${R}2.md`]: fr(2, { status: 'draft' }) }), only('consent to the drafts FR-LOAN-02'));
  assert.equal(state(without(), { edit: { 'REQUIREMENTS.md': (t) => `${t}- OQ-LOAN-01 – Wie lange? Recommendation: 14 Tage.\n` } }), only('answers to the open questions'));
  assert.equal(state({ ...without(), [`${W}1.md`]: wp(1, { kind: 'trial', more: '## Passed when\nx\n' }) }, { edit: { 'REQUIREMENTS.md': (t) => t.replace(/^Evidence:.*$/m, 'Evidence: trial: WP-LOAN-01') } }), only('answer to the risks'));
});

test('a stage is finished only with everything covered and the full history', () => {
  const done = { ...good, [`${W}2.md`]: wp(2, { status: 'done', covers: 'FR-LOAN-02' }), [`${W}3.md`]: wp(3, { status: 'done' }) };
  assert.match(check(done, { prepare: commitAll }).out, /Stage 1 is finished/);
  assert.match(check({ ...done, [`${W}2.md`]: wp(2, { status: 'dropped', covers: 'FR-LOAN-02' }), [`${W}3.md`]: wp(3, { status: 'done', needs: '' }) }, { prepare: commitAll }).out, /Needs a package \(1\)\n {2}AC-LOAN-02[\s\S]*is not finished/);
  assert.match(check({ ...done, [`${R}2.md`]: fr(2, { status: 'draft' }) }, { prepare: commitAll }).out, /is not finished/);
  fails(/needs WP-LOAN-01, which was dropped/, { [`${W}1.md`]: wp(1, { status: 'dropped' }) });
  const shallow = check(done, { prepare: (dir) => { commitAll(dir); commitAll(dir); writeFileSync(join(dir, '.git/shallow'), git(dir, 'rev-parse', 'HEAD')); } }).out;
  assert.match(shallow, /Next free IDs: unknown/);
});

test('faulty links and texts', () => {
  fails(/dead link FR-LOAN-09\.md/, { [`${R}2.md`]: fr(2, { more: '## Failure cases in real use\n[x](FR-LOAN-09.md)\n' }) });
  fails(/dead anchor/, { [`${R}2.md`]: fr(2, { more: '## Failure cases in real use\n[x](FR-LOAN-01.md#ac-loan-07)\n' }) });
  fails(/FR-LOAN-09 does not exist/, { [`${R}2.md`]: fr(2, { more: '## Failure cases in real use\nFR-LOAN-09\n' }) });
  fails(/Gherkin belongs only/, { [`${W}3.md`]: wp(3, { more: '```gherkin\nGiven x\n```\n' }) });
  fails(/AGENTS\.md: 5000 bytes/, { 'AGENTS.md': 'x'.repeat(5000) });
  // What an agent reads for one folder is limited, not the number of folders.
  const agents = (...dirs) => Object.fromEntries(dirs.map((d) => [`${d}AGENTS.md`, 'x'.repeat(4000)]));
  assert.equal(check({ ...good, ...agents('', 'a/', 'b/', 'c/', 'ab/') }).code, 0);
  fails(/a\/b\/c\/AGENTS\.md: 16000 bytes together/, agents('', 'a/', 'a/b/', 'a/b/c/'));
  fails(/not an arc42 section/, {}, { edit: { 'ARCHITECTURE.md': (t) => `${t}\n## 5. Ordner\n` } });
  fails(/Later holds only lines/, {}, { edit: { 'REQUIREMENTS.md': (t) => t.replace('## Later', '## Later\nIrgendwas') } });
  fails(/FR-LOAN-02 is already defined/, {}, { edit: { 'REQUIREMENTS.md': (t) => t.replace('## Later', '## Later\n- FR-LOAN-02 – Erinnerung') } });
});

test('faulty design, risk and open questions', () => {
  const plainDesign = (body) => ({ 'DESIGN.md': `---\nversion: alpha\n---\n# Design\n${body}\n## Catalog\n<!-- spec-check:catalog -->\n<!-- /spec-check:catalog -->\n` });
  assert.equal(check({ ...good, ...plainDesign('## Overview\n## Colors') }).code, 0);
  fails(/wrong place/, plainDesign('## Colors\n## Overview'));
  fails(/"Farben" is not a section/, plainDesign('## Farben'));
  fails(/version: alpha/, { 'DESIGN.md': '# Design\n' });
  fails(/Open questions holds only lines/, {}, { edit: { 'REQUIREMENTS.md': (t) => `${t}- Wie lange?\n` } });
});

const risk = (line, files = {}) => check({ ...good, ...files }, { edit: { 'REQUIREMENTS.md': (t) => t.replace(/^Evidence:.*$/m, `Evidence: ${line}`) } }).out;
test('a trial says whether it passed', () => {
  const trial = (result) => ({ [`${W}3.md`]: wp(3, { kind: 'trial', status: 'done', more: `## Passed when\nx\n## Result\n${result}\n` }) });
  fails(/must begin with "Passed: " or "Failed: "/, trial('Fertig.'));
  assert.equal(check({ ...good, ...trial('Passed: geht.') }).code, 0);
  const failed = trial('Failed: geht nicht.');
  assert.match(risk('trial: WP-LOAN-03', failed), /PLANNING BLOCKED: WP-LOAN-03 failed; spec-requirements must agree[\s\S]*Not ready for new packages, missing: answer to the risks/);
  assert.doesNotMatch(risk('fallback: FR-LOAN-01', failed), /BLOCKED|Not ready/);
});

test('planning is blocked without a valid answer to the risks', () => {
  const trial = { [`${W}3.md`]: wp(3, { kind: 'trial', status: 'done', more: '## Passed when\nx\n## Result\nPassed: geht.\n' }) };
  for (const ok of ['none: alles erprobt', 'proven: [Test](https://example.org)', 'fallback: [FR-LOAN-01](docs/requirements/FR-LOAN-01.md)']) assert.doesNotMatch(risk(ok), /BLOCKED/, ok);
  assert.doesNotMatch(risk('trial: WP-LOAN-03', trial), /BLOCKED/);
  for (const bad of ['noch keiner, siehe AC-LOAN-01', 'proven: bekannt', 'fallback: FR-LOAN-09', 'trial: WP-LOAN-02', 'none:', '']) assert.match(risk(bad), /PLANNING BLOCKED: `Evidence: .*is not valid/, bad);
  assert.match(check(good, { edit: { 'REQUIREMENTS.md': (t) => t.replace(/^Evidence:.*$/m, '') } }).out, /PLANNING BLOCKED: .*has no line/);
  assert.match(check({}, { approved: false }).out, /PLANNING BLOCKED/);
  const { out, packages } = check({ ...good, [`${W}4.md`]: wp(4, { kind: 'trial', human: 'user', more: '## Passed when\nx\n' }) });
  assert.match(out, /PLANNING BLOCKED: WP-LOAN-04 waits for a human \(user\), once an agent has prepared it: Eintragen und in der Liste sehen\./);
  assert.match(out, /Waits for a human \(1\)\n {2}WP-LOAN-04/);
  assert.doesNotMatch(out, /^Ready/m);
  assert.match(packages, /WP-LOAN-04\.md.*waits for a human/);
  assert.match(packages, /WP-LOAN-02\.md.*blocked by an unanswered risk/);
  const open = (o = {}, more = '') => ({ [`${W}4.md`]: wp(4, { kind: 'trial', more: `## Passed when\nx\n${more}`, ...o }) });
  assert.match(risk('trial: WP-LOAN-04', open({ human: ' ' })), /an agent must carry out WP-LOAN-04[\s\S]*Ready \(1\)/);
  assert.match(risk('trial: WP-LOAN-04', open({}, '## Result\nPassed: geht.\n')), /WP-LOAN-04 has a result, set "status: done"/);
  assert.match(risk('proven: [WP-LOAN-03](docs/work-packages/WP-LOAN-03.md)', { [`${W}3.md`]: trial[`${W}3.md`].replace('Passed: geht', 'Failed: nein') }), /WP-LOAN-03 failed/);
  assert.match(risk('trial: WP-LOAN-04', { ...open(), [`${W}3.md`]: wp(3, { kind: 'clarify', more: '## Passed when\nx\n' }) }), /WP-LOAN-03, clarify ← an unanswered risk/);
  fails(/is not named under "## Risks"/, open());
  fails(/needs WP-LOAN-02, which waits for this trial/, open({ needs: 'WP-LOAN-02' }));
  fails(/names the role/, { [`${W}4.md`]: wp(4, { kind: 'trial', human: 'AC-LOAN-01', more: '## Passed when\nx\n' }) });
});

test('an outdated copy is noticed without changing the repository', () => {
  const remote = mkdtempSync(join(tmpdir(), 'remote-'));
  const prepare = (ahead, name = String(ahead)) => (dir) => {
    git(dir, 'init', '-q', '-b', 'main'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'x');
    git(dir, 'init', '-q', '--bare', '-b', 'main', join(remote, name)); git(dir, 'remote', 'add', 'origin', join(remote, name));
    git(dir, 'push', '-q', 'origin', 'main');
    if (ahead) { git(dir, 'commit', '-qm', 'y', '--allow-empty'); git(dir, 'push', '-q', 'origin', 'main'); git(dir, 'reset', '-q', '--hard', 'HEAD~1'); }
  };
  assert.match(check(good, { prepare: prepare(1) }).out, /OUTDATED: .*default branch/);
  assert.doesNotMatch(check(good, { prepare: prepare(0) }).out, /OUTDATED|Could not compare/);
  assert.match(check(good, { prepare: (dir) => { git(dir, 'init', '-q'); git(dir, 'commit', '-qm', 'x', '--allow-empty'); } }).out, /Could not compare/);
  // A package being built on another branch, seen here or not yet fetched
  const other = (fetched) => (dir) => {
    prepare(0, `other-${fetched}`)(dir); git(dir, 'checkout', '-qb', 'feature');
    text(dir, `${W}2.md`, (t) => t.replace('status: open', 'status: review\nround: 1')); git(dir, 'commit', '-qam', 'x'); git(dir, 'push', '-qf', 'origin', 'feature');
    git(dir, 'checkout', '-q', 'main'); git(dir, 'branch', '-qD', 'feature');
    if (!fetched) { git(dir, 'update-ref', '-d', 'refs/remotes/origin/feature'); rmSync(join(dir, '.git/logs'), { recursive: true }); git(dir, 'gc', '-q', '--prune=now'); }
  };
  const seen = check(good, { prepare: other(true) }).out;
  assert.match(seen, /on another branch, do not begin \(1\)\n {2}WP-LOAN-02 on branch feature: waits for acceptance, round 1/);
  assert.doesNotMatch(seen, /^Ready \(/m);
  assert.match(check(good, { prepare: other(false) }).out, /Could not see what is being built on 1 other branch\(es\), e\.g\. feature/);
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
  assert.match(out, /Needs a package \(1\)\n {2}AC-LOAN-02/);
  assert.match(out, /^Ready for new packages/m);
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
  assert.doesNotMatch(hint.out, /open build packages in/);
  const many = check({ ...good, ...more(9), 'docs/work-packages/WP-LOAN-10.md': wp(3).replace('WP-LOAN-03', 'WP-LOAN-10') });
  assert.match(many.out, /NOTE 9 open build packages in stage 1\. Would a smaller part/);
  assert.equal(many.code, 0);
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
  assert.match(out, /Not ready for new packages, missing: consent to the drafts FR-LOAN-01/);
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

test('the script names the next planning step', () => {
  const next = (files, options) => check(files, options).out.match(/^Next planning step: (.*)$/m)?.[1];
  const goal = (t) => t.replace('## Goal\n', '## Goal\nVerleihen.\n');
  const { [`${W}1.md`]: a, [`${W}2.md`]: b, [`${W}3.md`]: c, ...unbuilt } = good;
  const at = (files, options = {}) => next(files, { ...options, edit: { 'REQUIREMENTS.md': goal } });
  assert.equal(next({}, { approved: false }), 'spec-requirements');
  const { 'docs/decisions/ADR-STACK-01.md': d, 'SECURITY.md': s, ...first } = unbuilt;
  const linkless = Object.fromEntries(Object.entries(first));
  assert.match(at(linkless, { approved: false }), /^spec-design, or spec-architecture/);
  assert.equal(at({ ...linkless, 'DESIGN.md': bar.replace('[Regel](SECURITY.md#eingaben)', 'Regel') }, { approved: false }), 'spec-architecture');
  assert.equal(at({ ...first, 'docs/decisions/ADR-STACK-01.md': d }, { approved: false }), 'spec-security');
  assert.equal(at(unbuilt, { approved: false }), 'spec-review');
  assert.equal(at(unbuilt), 'spec-packages');
  assert.equal(at(good), 'spec-rules');
  assert.equal(at({ ...good, 'AGENTS.md': 'Regeln.' }), undefined);
  const small = { prepare: (dir) => text(dir, 'README.md', (t) => t.replace('read by developer and tester', 'read by an outsider')) };
  assert.equal(at(unbuilt, small), 'spec-packages');
});

test('a hidden difficulty changes the plan, noting it is not enough', () => {
  const line = (l, files = {}, options = {}) => check({ ...good, ...files }, { ...options, edit: { 'REQUIREMENTS.md': (t) => t.replace(/^Evidence:.*$/m, `Evidence: ${l}`) } });
  // Before the approval, what remains is not enough: the difficult case must be checked early.
  const plan = Object.fromEntries(Object.entries(good).filter(([f]) => !f.includes('work-packages')).map(([f, t]) => [f, t.replace('Status: confirmed', 'Status: draft')]));
  const early = (l, approved = false) => check(plan, { approved, edit: { 'REQUIREMENTS.md': (t) => t.replace(/^Evidence:.*$/m, `Evidence: ${l}`) } }).out;
  assert.match(early('fallback: FR-LOAN-01'), /PLANNING BLOCKED/);
  assert.match(early('early: AC-LOAN-09'), /PLANNING BLOCKED/);
  assert.match(early('early: FR-LOAN-02'), /PLANNING BLOCKED/);
  for (const ok of ['fallback: FR-LOAN-01, early: AC-LOAN-02', 'early: [Steht in Liste 2 (AC-LOAN-02)](docs/requirements/FR-LOAN-02.md#ac-loan-02)']) assert.doesNotMatch(early(ok), /BLOCKED/, ok);
  // The section of older projects still counts.
  assert.doesNotMatch(check(good, { edit: { 'REQUIREMENTS.md': (t) => t.replace('## Risks', '## Biggest risk') } }).out, /BLOCKED/);

  // WP 3 builds on WP 2, whose result only a human can check: it waits for that check, WP 5 does not.
  const human = (n, ac, needs) => wp(n, { kind: 'clarify', human: 'user', covers: ac, needs, more: `## Passed when\n- ${ac} – klappt am Gerät\n` });
  const files = (needs) => ({ [`${W}3.md`]: wp(3, { kind: 'clarify', human: 'user', covers: 'AC-LOAN-02', needs: 'WP-LOAN-02', more: '## Passed when\n- AC-LOAN-02 – klappt am Gerät\n' }), [`${W}4.md`]: wp(4, { needs }), [`${W}5.md`]: wp(5, { needs: 'WP-LOAN-01' }) });
  assert.match(line('early: AC-LOAN-02', files('WP-LOAN-02')).out, /ERROR .*WP-LOAN-04.*builds on .*AC-LOAN-02.*add .*WP-LOAN-03.* to "needs"/);
  const waits = line('early: AC-LOAN-02', files('WP-LOAN-03'));
  assert.equal(waits.code, 0, waits.out);
  assert.match(waits.out, /Ready \(2\)\n {2}WP-LOAN-02\n {2}WP-LOAN-05/);
  // Without the entry nothing waits for a human. An early check stands beside the ordinary one.
  assert.match(line('none: nichts', files('WP-LOAN-03')).out, /only a human can finish/);
  assert.equal(line('early: AC-LOAN-02', { ...files('WP-LOAN-03'), [`${W}6.md`]: human(6, 'AC-LOAN-01', 'WP-LOAN-01') }).code, 0);
});

test('a package whose plan does not hold stops and leads back to planning', () => {
  const stuck = (reason) => ({ [`${W}2.md`]: wp(2, { covers: 'FR-LOAN-02', needs: 'WP-LOAN-01' }).replace('kind:', `round: 1\nstuck: ${reason}\nkind:`) });
  const { code, out, packages } = check({ ...good, ...stuck('Speicher zu klein, mit 3 Geräten versucht') });
  assert.equal(code, 0, out);
  assert.match(out, /Next planning step: spec-requirements, step 2/);
  assert.match(out, /Stuck \(1\)\n {2}WP-LOAN-02: stuck, the plan must change first .*: Speicher zu klein/);
  assert.doesNotMatch(out, /^(Ready|Begun) \(/m);
  assert.match(out, /Blocked \(1\)\n {2}WP-LOAN-03/);
  assert.match(packages, /WP-LOAN-02\.md.*stuck/);
  fails(/"stuck" must say what was tried/, stuck(''));
  fails(/is done, but "stuck"/, { [`${W}1.md`]: wp(1, { status: 'done' }).replace('kind:', 'stuck: x\nkind:') });
});
