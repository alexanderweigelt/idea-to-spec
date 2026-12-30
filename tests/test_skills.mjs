// Checks the skills and their check script without AI: node --test tests/test_skills.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('..', import.meta.url));
const skills = path.join(repo, 'skills');
const setup = path.join(skills, 'spec-requirements/scripts/setup.mjs');
const names = ['spec-requirements', 'spec-design', 'spec-architecture', 'spec-security', 'spec-review', 'spec-packages', 'spec-rules'];

// A throwaway copy of the example project "Leihladen" in its own Git repository.
function project({ empty = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-'));
  if (!empty) fs.cpSync(path.join(repo, 'tests/example'), dir, { recursive: true });
  const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_COMMITTER_DATE: `${1.8e9 + clock++} +0000` } });
  let clock = 0;
  git('init', '-q', '-b', 'main'); git('config', 'user.name', 'Erika Mustermann'); git('config', 'user.email', 'e@example.org'); git('config', 'commit.gpgsign', 'false');
  execFileSync('node', [setup, dir]);
  const p = {
    dir, git,
    read: (f) => fs.readFileSync(path.join(dir, f), 'utf8'),
    write: (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); },
    edit: (f, from, to) => { const t = p.read(f); assert.ok(from instanceof RegExp ? from.test(t) : t.includes(from), `${f} does not contain ${from}`); p.write(f, t.replace(from, to)); },
    run: (...a) => { const r = spawnSync('node', ['scripts/spec-check.mjs', ...a], { cwd: dir, encoding: 'utf8' }); assert.equal(r.stderr.includes('    at '), false, r.stderr); return { out: r.stdout + r.stderr, code: r.status }; },
    commit: (m = 'x') => { git('add', '-A'); git('commit', '-q', '--allow-empty', '-m', m); },
    pkg: (id) => `docs/packages/${id}.md`,
    finish: (id, more = '') => { p.run(); p.edit(p.pkg(id), 'Status: ready', `Status: done${more}`); p.run(); p.commit(`${id} done`); },
  };
  p.commit('start');
  return p;
}
const built = () => {
  const p = project();
  p.finish('WP-MAIL-01', '\n- Outcome: passed'); p.finish('WP-MEMBER-01'); p.finish('WP-LOAN-01');
  return p;
};
const block = (out, title) => out.split(/\n(?=[A-Z][A-Z ]{3,}.*\n- )/).find((b) => b.trimStart().startsWith(title)) ?? '';

// ------------------------------------------------------------------ the skills

test('every skill follows the standard and stays within 4 KB', () => {
  for (const n of names) {
    const t = fs.readFileSync(path.join(skills, n, 'SKILL.md'), 'utf8');
    const front = t.match(/^---\nname: (.*)\ndescription: (.*)\n---\n/);
    assert.equal(front?.[1], n); assert.ok(front[2].length <= 1024);
    assert.ok(Buffer.byteLength(t) <= 4096, `${n} is too long`);
    for (const [, link] of t.matchAll(/\]\(([^)]+)\)/g)) assert.ok(fs.existsSync(path.join(skills, n, link)), `${n}: ${link}`);
    assert.match(t, /docs\/PLANNING_RULES\.md/);
  }
  const rules = path.join(skills, 'spec-requirements/assets/project/docs/PLANNING_RULES.md');
  assert.ok(fs.statSync(rules).size <= 4096);
  assert.ok(fs.statSync(path.join(skills, 'spec-rules/assets/AGENTS.md')).size <= 4096);
});

test('no sentence stands in two skills or in a skill and the shared rules', () => {
  const seen = new Map();
  const files = [...names.map((n) => path.join(skills, n, 'SKILL.md')), path.join(skills, 'spec-requirements/assets/project/docs/PLANNING_RULES.md')];
  const allowed = /Read docs\/PLANNING_RULES|Set \w+ to `done`/;
  for (const f of files) for (const s of fs.readFileSync(f, 'utf8').replace(/^---[\s\S]*?---/, '').split(/(?<=[.:?!])\s+/).map((x) => x.trim()).filter((x) => x.split(' ').length > 7 && !allowed.test(x))) {
    assert.ok(!seen.has(s), `"${s}" in ${f} and ${seen.get(s)}`); seen.set(s, f);
  }
});

test('setup adds everything and never overwrites what belongs to the project', () => {
  const p = project({ empty: true });
  p.write('REQUIREMENTS.md', '# Mine\n');
  p.edit('docs/PLANNING_RULES.md', '## Talk', '## Old talk');
  fs.appendFileSync(path.join(p.dir, 'docs/PLANNING_RULES.md'), '\n## Ours\n\nAlways ask the board.\n');
  p.edit('docs/templates/REQUIREMENT.md', '## Why', '## Why so');
  p.write('scripts/spec-check.mjs', '// Checks and refreshes the specification without AI, old version\n');
  execFileSync('node', [setup, p.dir]);
  assert.equal(p.read('REQUIREMENTS.md'), '# Mine\n');
  assert.match(p.read('docs/PLANNING_RULES.md'), /## Talk[\s\S]*Always ask the board/);
  assert.match(p.read('docs/templates/REQUIREMENT.md'), /## Why so/);
  assert.match(p.read('scripts/spec-check.mjs'), /createHash/);
  p.write('scripts/spec-check.mjs', '// something else\n');
  assert.match(execFileSync('node', [setup, p.dir], { encoding: 'utf8' }), /NOT OURS/);
  assert.equal(p.read('scripts/spec-check.mjs'), '// something else\n');
  assert.ok(fs.existsSync(path.join(p.dir, 'docs/packages')));
});

// ------------------------------------------------------------------ first planning

test('a new project leads to spec-requirements', () => {
  const p = project({ empty: true });
  assert.match(p.run().out, /NEXT\n- Stage .*Requirements, with spec-requirements/);
  fs.rmSync(path.join(p.dir, 'REQUIREMENTS.md'));
  assert.match(p.run().out, /Plan the first stage with spec-requirements/);
});

test('the example is clean, stable and starts with the trial', () => {
  const p = project(), r = p.run();
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /TO FIX|TO JUDGE|OUT OF DATE|undefined/);
  assert.match(r.out, /NEXT\n- Free to start: Kommen die Anmelde-Mails wirklich an\? \(WP-MAIL-01\)\./);
  const before = p.read(p.pkg('WP-LOAN-01'));
  p.run(); assert.equal(p.read(p.pkg('WP-LOAN-01')), before);
  assert.equal(p.git('status', '--porcelain'), '');
});

test('a package holds full wording, values and the rules of its topic only', () => {
  const p = project(), t = p.read(p.pkg('WP-LOAN-01'));
  assert.match(t, /Then bekommt genau einer die Reservierung/);
  assert.match(t, /#1F5F4A/); assert.match(t, /fontSize 16px/);
  assert.match(t, /SQLite über das in Node/); assert.doesNotMatch(t, /Kein eigenes|Mehrere Server gleichzeitig|10 € im Monat|128 Bit/);
  assert.match(p.read(p.pkg('WP-MEMBER-01')), /128 Bit/);
  const order = ['## Goal', '## Not part of this package', '## Criteria', '## Rules'].map((h) => t.indexOf(h));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  p.write(p.pkg('WP-LOAN-01'), t.replace('## Criteria', '## Exceptions\n\n- UI-TYPE-01 – no text here\n\n## Criteria')); p.run();
  assert.doesNotMatch(p.read(p.pkg('WP-LOAN-01')), /### UI-TYPE-01/);
});

test('nothing starts without approval, a needed trial or while a harmful question is open', () => {
  const p = project();
  assert.match(p.run('WP-MEMBER-01').out, /Not free to start: waits for Kommen/);
  p.edit(p.pkg('WP-MAIL-01'), 'Status: ready', 'Status: done\n- Outcome: failed'); p.run();
  assert.match(p.run('WP-MEMBER-01').out, /failed, spec-requirements has to find another way/);
  p.edit(p.pkg('WP-MAIL-01'), 'Outcome: failed', 'Outcome: passed');
  assert.equal(p.run('WP-MEMBER-01').code, 0);
  p.edit('SECURITY.md', '## Open questions', '## Open questions\n\n- OQ-LOGIN-01 – Wer sperrt ein Mitglied? Recommendation: der Ladendienst. (blocks: Mitglieder)');
  assert.match(p.run('WP-MEMBER-01').out, /open question: Wer sperrt ein Mitglied\?/);
  assert.doesNotMatch(p.run('WP-LOAN-01').out, /open question/);
  p.edit('SECURITY.md', /- OQ-LOGIN.*\n/, '');
  p.edit('REQUIREMENTS.md', /- Approved.*\n/, '');
  assert.match(p.run('WP-MEMBER-01').out, /not approved: Goal and users/);
});

test('what belongs to no package is named', () => {
  const p = project();
  p.edit(p.pkg('WP-LOAN-01'), /### AC-LOAN-04[\s\S]*?<!-- end -->\n/, '');
  const r = p.run();
  assert.match(r.out, /no package\n- Zurückgenommen heißt wieder frei \(AC-LOAN-04\)/);
  assert.match(r.out, /1 open point has no package: spec-packages/);
});

// ------------------------------------------------------------------ change

test('a changed wording waits for agreement, then becomes open work, and the finished package stays', () => {
  const p = built(), done = p.read(p.pkg('WP-LOAN-01'));
  p.edit('docs/requirements/FR-LOAN-01.md', 'nächsten drei freien Tage', 'nächsten fünf freien Tage');
  let r = p.run();
  assert.match(block(r.out, 'NOT AGREED'), /was: .*drei freien Tage[\s\S]*now: .*fünf freien Tage/);
  assert.match(r.out, /Ask for approval of: Einen Gegenstand reservieren \(FR-LOAN-01\)/);
  assert.match(p.run('approve', 'FR-LOAN-01', '--by', 'delegated').out, /Only project-lead can agree/);
  p.run('approve', 'FR-LOAN-01', '--by', 'project-lead');
  r = p.run();
  assert.doesNotMatch(r.out, /NOT AGREED/);
  assert.match(block(r.out, 'OPEN'), /gewinnt nur einer \(AC-LOAN-02\): changed since it was built\. No package[\s\S]*was:[\s\S]*now:/);
  assert.doesNotMatch(block(r.out, 'OPEN'), /AC-LOAN-01\)/);
  assert.equal(p.read(p.pkg('WP-LOAN-01')), done);
  p.write(p.pkg('WP-LOAN-03'), '# WP-LOAN-03 – Fünf freie Tage vorschlagen\n\n- Kind: build\n- Status: ready\n- Round: 0\n\n## Goal\n\nMehr Vorschläge.\n\n## Not part of this package\n\nNothing is left out.\n\n## Criteria\n\n### AC-LOAN-02\n');
  p.finish('WP-LOAN-03');
  assert.match(p.read(p.pkg('WP-LOAN-03')), /Replaces: \[Einen Gegenstand reservieren und zurücknehmen \(WP-LOAN-01\)\]/);
  assert.equal(block(p.run().out, 'OPEN: specified'), '');
  // Back to the first wording is again a difference, although the first package once held it.
  p.edit('docs/requirements/FR-LOAN-01.md', 'fünf freien', 'drei freien'); p.run('approve', 'FR-LOAN-01', '--by', 'project-lead');
  assert.match(block(p.run().out, 'OPEN'), /AC-LOAN-02\): changed/);
});

test('same meaning is recorded by somebody else and expires with the next change', () => {
  const p = built();
  p.edit('docs/requirements/FR-LOAN-01.md', 'bekommt genau einer die Reservierung', 'erhält genau einer die Reservierung');
  p.run('approve', 'FR-LOAN-01', '--by', 'project-lead');
  assert.match(p.run().out, /AC-LOAN-02\): changed/);
  assert.match(p.run('same', 'AC-LOAN-02', '--by', 'delegated').out, /Say who with --by/);
  p.run('same', 'AC-LOAN-02', '--by', 'reviewer');
  assert.equal(block(p.run().out, 'OPEN: specified'), '');
  p.edit('docs/requirements/FR-LOAN-01.md', 'erhält genau einer', 'erhält der Schnellere');
  assert.match(p.run().out, /AC-LOAN-02\): changed/);
});

test('an open package takes the new wording and shows the approved one next to it', () => {
  const p = project();
  p.edit('docs/requirements/FR-LOAN-01.md', 'genau einer die Reservierung', 'mindestens einer die Reservierung'); p.run();
  let t = p.read(p.pkg('WP-LOAN-01'));
  assert.match(t, /nobody has agreed yet[\s\S]*> Then bekommt genau einer[\s\S]*Then bekommt mindestens einer/);
  p.run('approve', 'FR-LOAN-01', '--by', 'project-lead'); t = p.read(p.pkg('WP-LOAN-01'));
  assert.match(t, /Agreed by: project-lead\.\*\* Before:[\s\S]*> Then bekommt genau einer/);
  p.edit('docs/requirements/FR-LOAN-01.md', 'mindestens einer', 'genau einer'); p.run();
  assert.doesNotMatch(p.read(p.pkg('WP-LOAN-01')), /Before:|nobody has agreed/);
});

test('a changed shared value reaches every finished package until it is renewed', () => {
  const p = built();
  p.edit('DESIGN.md', '#1F5F4A', '#0B4F8A'); p.run('approve', 'UI-COLOR-01', '--by', 'design');
  let r = p.run();
  assert.match(block(r.out, 'OPEN'), /\(UI-COLOR-01\): rule changed since it was used, in Einen.*\(WP-LOAN-01\), Anmelden.*\(WP-MEMBER-01\)\. No package/);
  p.write(p.pkg('WP-COLOR-01'), '# WP-COLOR-01 – Blaue Knöpfe überall\n\n- Kind: build\n- Status: ready\n- Round: 0\n\n## Goal\n\nAlle Knöpfe sind blau.\n\n## Not part of this package\n\nNothing is left out.\n\n## Check\n\nGiven jede Seite, When man sie öffnet, Then sind die Knöpfe blau.\n\n## Renews\n\n### UI-COLOR-01\n');
  p.run(); assert.match(p.read(p.pkg('WP-COLOR-01')), /Renews the parts built in: \[Einen.*WP-MEMBER-01/);
  assert.match(block(p.run().out, 'OPEN'), /Package: Blaue Knöpfe überall/);
  p.finish('WP-COLOR-01');
  r = p.run(); assert.equal(block(r.out, 'OPEN: specified'), ''); assert.equal(r.code, 0, r.out);
  p.edit('DESIGN.md', '#0B4F8A', '#1F5F4A');
  assert.match(block(p.run().out, 'OPEN'), /UI-COLOR-01/);
  p.run('approve', 'UI-COLOR-01', '--by', 'design'); p.run('no-rebuild', 'UI-COLOR-01', '--by', 'reviewer', '--why', 'Knöpfe sind schon grün');
  assert.equal(block(p.run().out, 'OPEN: specified'), '');
});

test('a new shared rule also reaches what is built, a trap does not', () => {
  const p = built();
  p.edit('ARCHITECTURE.md', '- Starten: `npm start`', 'Trap: Der Port 3000 ist oft belegt.\n\n- Starten: `npm start`');
  assert.equal(block(p.run().out, 'OPEN: specified'), ''); assert.doesNotMatch(p.run().out, /NOT AGREED/);
  assert.match(p.read(p.pkg('WP-LOAN-02')), /Trap: Der Port 3000/);
  p.edit('SECURITY.md', '## Open questions', '### SEC-LOG-01 – Keine Adressen in Protokollen\n\n- Applies to: everything\n- Source: standard (ASVS 5.0, V16)\n\nServerprotokolle enthalten keine E-Mail-Adressen.\n\n## Open questions');
  assert.match(block(p.run().out, 'OPEN'), /SEC-LOG-01\): rule newer than what is built/);
});

test('striking something built needs a removal that says what happens to the data', () => {
  const p = built();
  fs.rmSync(path.join(p.dir, 'docs/requirements/FR-LOAN-02.md')); p.run();
  assert.match(block(p.run().out, 'OPEN'), /AC-LOAN-04\): struck, still built\. No package/);
  const head = '# WP-LOAN-04 – Zurücknehmen entfällt\n\n- Kind: remove\n- Status: ready\n- Round: 0\n\n## Goal\n\nDer Knopf ist weg.\n\n## Not part of this package\n\nNothing is left out.\n\n## Removes\n\n### AC-LOAN-04\n';
  p.write(p.pkg('WP-LOAN-04'), head);
  let r = p.run();
  for (const x of [/does not say what stays/, /existing data/, /nobody can check it/]) assert.match(r.out, x);
  p.edit(p.pkg('WP-LOAN-04'), '## Removes', '## What stays\n\nReservieren.\n\n## Data\n\nKeep: vorhandene Reservierungen bleiben. Decided by: project-lead\n\n## Check\n\nGiven eine Reservierung, When Anna sie öffnet, Then gibt es keinen Knopf.\n\n## Removes');
  r = p.run(); assert.doesNotMatch(r.out, /TO FIX/);
  assert.match(p.read(p.pkg('WP-LOAN-04')), /Zurückgenommen heißt wieder frei[\s\S]*Then kann Ben sie sofort/);
  assert.match(p.read(p.pkg('WP-LOAN-04')), /### SEC-ACCESS-01/);
  p.finish('WP-LOAN-04'); r = p.run();
  assert.equal(block(r.out, 'OPEN: specified'), ''); assert.equal(r.code, 0, r.out);
});

// ------------------------------------------------------------------ handover and acceptance

test('held, rejected and running packages are seen, also on another branch', () => {
  const p = built();
  p.git('switch', '-qc', 'package/WP-LOAN-02');
  p.edit(p.pkg('WP-LOAN-02'), 'Status: ready\n- Round: 0', 'Status: rejected\n- Round: 1');
  p.edit(p.pkg('WP-LOAN-02'), '## Unchecked', '## Open defects\n\n- AC-LOAN-05: Freitag nach 18 Uhr öffnen, die Liste ist leer.\n\n## Unchecked');
  p.run(); p.commit(); p.git('switch', '-q', 'main');
  let r = p.run();
  assert.match(r.out, /\(WP-LOAN-02\): rejected, round 1, on branch package\/WP-LOAN-02/);
  assert.match(r.out, /Fix the open defects of .*\(WP-LOAN-02\), round 1 on branch/);
  assert.match(r.out, /No remote is set up/);
  assert.match(p.run('WP-LOAN-02').out, /on branch package\/WP-LOAN-02/);
  p.git('merge', '-q', '--no-edit', 'package/WP-LOAN-02');
  p.edit(p.pkg('WP-LOAN-02'), 'Status: rejected', 'Status: held');
  assert.match(p.run().out, /it is held without a reason/);
  p.edit(p.pkg('WP-LOAN-02'), '## Open defects', '## Held because\n\nDer Öffnungstag ist nirgends festgelegt.\n\n## Open defects');
  r = p.run(); assert.equal(r.code, 0, r.out);
  assert.match(r.out, /is held\. The planning has to change it/); assert.doesNotMatch(r.out, /Free to start/);
});

test('an outdated or partial copy is noticed', () => {
  const p = project(), copy = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-')), sh = (...a) => execFileSync('git', ['-C', copy, ...a]);
  execFileSync('git', ['clone', '-q', p.dir, copy]);
  p.commit('later'); sh('fetch', '-q');
  const run = () => spawnSync('node', ['scripts/spec-check.mjs'], { cwd: copy, encoding: 'utf8' }).stdout;
  assert.match(run(), /OUT OF DATE: 1 change is missing/);
  sh('config', 'remote.origin.fetch', '+refs/heads/main:refs/remotes/origin/main');
  assert.match(run(), /does not hold all branches/);
});

test('what is unchecked stays visible and stops a release until checked or accepted', () => {
  const finishAll = () => { const p = built(); p.finish('WP-LOAN-02'); p.finish('WP-STAGE-01'); return p; };
  const p = finishAll(); let r = p.run();
  assert.match(block(r.out, 'UNCHECKED'), /AC-LOAN-06\), built in .*to be checked by .*WP-PHONE-01/);
  assert.match(r.out, /Free to start: Liste mit Vorlesefunktion/);
  r = p.run('--release'); assert.equal(r.code, 1); assert.match(r.out, /AC-LOAN-06\) is built but unchecked/);
  p.finish('WP-PHONE-01', '\n- Outcome: passed');
  r = p.run('--release'); assert.equal(r.code, 0, r.out);
  assert.match(p.run().out, /Everything specified is built and accepted/);

  const q = finishAll();
  assert.match(q.run('risk', 'AC-LOAN-06', '--by', 'delegated', '--why', 'x').out, /project-lead/);
  q.run('risk', 'AC-LOAN-06', '--by', 'project-lead', '--why', 'Zurzeit nutzt es niemand mit VoiceOver.');
  fs.rmSync(path.join(q.dir, q.pkg('WP-PHONE-01')));
  assert.equal(q.run('--release').code, 0); assert.match(q.read('docs/packages/README.md'), /## Accepted risks/);
  q.edit('docs/requirements/FR-LOAN-03.md', 'zuerst den Gegenstand', 'zuerst den Namen');
  assert.equal(q.run('--release').code, 1);

  const f = finishAll();
  f.edit(f.pkg('WP-PHONE-01'), '## Criteria', '## Failed\n\n- AC-LOAN-06 – liest nur den Namen\n\n## Criteria'); f.finish('WP-PHONE-01', '\n- Outcome: failed');
  assert.match(block(f.run().out, 'OPEN'), /AC-LOAN-06\): built, but fails\. No package/);
});

test('a mistake in the plan does not stop what has begun', () => {
  const p = built();
  p.edit(p.pkg('WP-LOAN-02'), 'Status: ready', 'Status: building');
  p.edit('docs/requirements/FR-LOAN-03.md', 'Given drei', 'Wenn drei');
  assert.equal(p.run().code, 1);
  assert.equal(p.run('WP-LOAN-02').code, 0);
  p.edit(p.pkg('WP-LOAN-02'), 'Status: building', 'Status: ready');
  assert.match(p.run('WP-LOAN-02').out, /1 finding to fix/);
});

test('a small assumption does not stop anybody and is agreed to with the next approval', () => {
  const p = built();
  fs.appendFileSync(path.join(p.dir, 'docs/requirements/FR-LOAN-03.md'), '\nAssumption: Ein fehlender Name erscheint als „ohne Namen“.\n');
  const r = p.run();
  assert.match(block(r.out, 'ASSUMPTIONS'), /ohne Namen/); assert.doesNotMatch(r.out, /NOT AGREED/);
  assert.equal(p.run('WP-LOAN-02').code, 0);
});

test('finished packages are neither edited nor deleted, and rounds end', () => {
  const p = built();
  p.edit(p.pkg('WP-LOAN-01'), 'genau einer', 'irgendeiner');
  assert.match(p.run().out, /accepted wording under "Criteria" was changed afterwards/);
  p.git('checkout', '-q', '--', '.');
  p.git('rm', '-q', p.pkg('WP-MEMBER-01')); p.commit();
  assert.match(p.run().out, /finished package Anmelden.*was deleted/);
  p.edit(p.pkg('WP-LOAN-02'), 'Status: ready\n- Round: 0', 'Status: rejected\n- Round: 3');
  assert.match(p.run().out, /third round started without a cause/); assert.match(p.run().out, /rejected in the third round/);
});

test('the script names built criteria without a test', () => {
  const p = built();
  p.write('test/loan.test.js', 'test("AC-LOAN-01 reserviert", () => {});\n');
  const b = block(p.run().out, 'NO TEST'); assert.doesNotMatch(b, /AC-LOAN-01/); assert.match(b, /AC-LOAN-02/); assert.doesNotMatch(b, /AC-LOAN-05/);
});

// ------------------------------------------------------------------ rules for documents

test('findings name place, violation and remedy', () => {
  const cases = [
    ['docs/requirements/FR-LOAN-02.md', '## Why', '## History\n\nx\n\n## Why', /FR-LOAN-02\.md:\d+: "History" is a record of the past.*Git keeps/],
    ['docs/requirements/FR-LOAN-02.md', 'Sonst bleibt', 'Seit 3f2a9c1d bleibt', /commit hash/],
    ['docs/requirements/FR-LOAN-02.md', 'Sonst bleibt', 'Erika Mustermann sagt: Sonst bleibt', /name of somebody who works on this project/],
    ['docs/requirements/FR-LOAN-02.md', 'Source: delegated', 'Source: Erika', /Name a role, never a person/],
    ['docs/requirements/FR-LOAN-02.md', 'Topic: Ausleihe', 'Topic: Verleih', /which is not a topic/],
    ['docs/requirements/FR-LOAN-02.md', 'AC-LOAN-04 –', 'AC-LOAN-01 –', /AC-LOAN-01 .*is already used/],
    ['docs/requirements/FR-LOAN-02.md', 'Sonst bleibt', 'Wie in AC-LOAN-77: Sonst bleibt', /AC-LOAN-77 does not exist/],
    ['docs/requirements/FR-LOAN-02.md', 'Sonst bleibt', 'Siehe [Plan](plan.md). Sonst bleibt', /link to plan\.md leads nowhere/],
    ['DESIGN.md', '{colors.error}', '{colors.danger}', /\{colors\.danger\}, which does not exist/],
    ['REQUIREMENTS.md', '- Design: done', '- Design: not needed', /without a reason/],
    ['docs/packages/WP-MEMBER-01.md', /- Needs: .*/, '- Needs: WP-LOAN-02', /waits for itself/],
    ['docs/packages/WP-MEMBER-01.md', '## Criteria', '## Exceptions\n\n- SEC-LOGIN-01 – später\n\n## Criteria', /every package makes an exception/],
    ['docs/packages/WP-LOAN-02.md', '## Criteria', '## Criteria\n\n### AC-LOAN-01', /is promised by .* and /],
  ];
  for (const [file, from, to, expected] of cases) { const p = project(); p.edit(file, from, to); assert.match(p.run().out, expected, `${file}: ${to}`); }
});

test('people write bare IDs and rename things, the script does the rest', () => {
  const p = project();
  p.edit('docs/requirements/FR-LOAN-02.md', 'Sonst bleibt', 'Das ergänzt FR-LOAN-01. Sonst bleibt');
  p.edit('docs/requirements/FR-LOAN-03.md', 'FR-LOAN-03 – Liste für den Ladendienst', 'FR-LOAN-03 – Packliste');
  assert.equal(p.run().code, 0);
  assert.match(p.read('docs/requirements/FR-LOAN-02.md'), /ergänzt \[Einen Gegenstand reservieren \(FR-LOAN-01\)\]\(FR-LOAN-01\.md\)\. Sonst/);
  assert.match(p.read('REQUIREMENTS.md'), /\[Packliste \(FR-LOAN-03\)\]/);
  assert.doesNotMatch(p.run().out, /NOT AGREED/);
});

test('--check writes nothing', () => {
  const p = project(); p.edit('docs/requirements/FR-LOAN-03.md', '– Liste für den Ladendienst', '– Packliste');
  const before = p.read('REQUIREMENTS.md'); assert.match(p.run('--check').out, /OUT OF DATE[\s\S]*REQUIREMENTS\.md/); assert.equal(p.read('REQUIREMENTS.md'), before);
});

test('numbers are never used twice, even after deletion', () => {
  const p = project(); p.git('rm', '-q', 'docs/requirements/FR-LOAN-03.md'); p.commit();
  assert.equal(p.run('next', 'AC-LOAN').out.trim(), 'AC-LOAN-07'); assert.equal(p.run('next', 'FR-LOAN').out.trim(), 'FR-LOAN-04');
});

test('two teams never share a topic, and one can release without the other', () => {
  const p = project();
  p.edit('REQUIREMENTS.md', '## Topics\n', '### Mitglieder verwalten\n\n- Topics: Mitglieder\n\nx\n\n#### Subjects\n\n- Requirements: open\n\n## Topics\n');
  assert.match(p.run().out, /The topic "Mitglieder" belongs to two stages/);
});

test('a large portal is stopped by no number', () => {
  const p = project();
  p.edit('REQUIREMENTS.md', '## Later', '### Rechnungen\n\nWas ein Mitglied schuldet.\n\n## Later');
  for (let i = 1; i <= 300; i++) {
    const n = String(i).padStart(3, '0');
    p.write(`docs/requirements/FR-BILL-${n}.md`, `# FR-BILL-${n} – Fall ${i}\n\n- Topic: Rechnungen\n- Source: given (contract § ${i})\n\n## Statement\n\nWenn Fall ${i} eintritt, muss das Portal ihn zeigen.\n\n## Why\n\nVertrag.\n\n## Acceptance criteria\n\n### AC-BILL-${n} – Fall ${i} sichtbar\n\n\`\`\`gherkin\nGiven Fall ${i}\nWhen man öffnet\nThen steht er da\n\`\`\`\n`);
  }
  const t = Date.now(), r = p.run();
  assert.doesNotMatch(r.out, /TO FIX/); assert.ok(Date.now() - t < 10000);
  assert.match(p.read('REQUIREMENTS.md'), /\[All 300 requirements\]\(docs\/topics\/rechnungen\.md\)/);
  assert.match(p.read('docs/topics/rechnungen.md'), /\.\.\/requirements\/FR-BILL-300\.md/);
});

// ------------------------------------------------------------------ found in a real run

test('an assumption is never shown as agreed', () => {
  const p = project(), rule = 'SECURITY.md';
  const id = p.read(rule).match(/### (SEC-[A-Z0-9]+-\d+)/)[1];
  p.run();
  p.edit(rule, new RegExp(`(### ${id}[\\s\\S]*?)(\\n+(?=#)|\\s*$)`), '$1\n\nAssumption: Vermutet, nicht gefragt.\n\n');
  p.run();
  const holder = fs.readdirSync(path.join(p.dir, 'docs/packages')).map((f) => p.read(`docs/packages/${f}`)).find((t) => t.includes('Vermutet, nicht gefragt.'));
  const part = holder.match(new RegExp(`### ${id}[\\s\\S]*?<!-- end -->`))[0];
  assert.match(part, /Nobody has agreed to the line marked "Assumption:" yet/);
  assert.doesNotMatch(part, /Agreed by/);
  p.run('approve', id, '--by', 'project-lead');
  const after = fs.readdirSync(path.join(p.dir, 'docs/packages')).map((f) => p.read(`docs/packages/${f}`)).find((t) => t.includes('Vermutet, nicht gefragt.'));
  assert.doesNotMatch(after.match(new RegExp(`### ${id}[\\s\\S]*?<!-- end -->`))[0], /Nobody has agreed/);
});

test('a rule for one requirement goes only into the packages that build it', () => {
  const p = project();
  p.edit('ARCHITECTURE.md', '## Open questions', '### ARC-NARROW-01 – Nur beim Ausleihen\n\n- Applies to: FR-LOAN-01\n- Source: delegated\n\nEine Stelle rechnet die Frist.\n\n## Open questions');
  p.run('approve', 'ARC-NARROW-01', '--by', 'project-lead'); p.run();
  assert.match(p.read('ARCHITECTURE.md'), /- Applies to: \[.*\(FR-LOAN-01\)\]/);
  assert.match(p.read(p.pkg('WP-LOAN-01')), /Eine Stelle rechnet die Frist/);
  const other = p.read(p.pkg('WP-LOAN-02'));
  if (!/FR-LOAN-01\.md/.test(other.split('## Rules')[0])) {
    assert.doesNotMatch(other, /Eine Stelle rechnet die Frist/);
    assert.match(other, /Not inserted, because they apply to other functions: .*ARC-NARROW-01/);
  }
  assert.doesNotMatch(p.read(p.pkg('WP-MEMBER-01')), /ARC-NARROW-01/);
  const criteria = [...p.read(p.pkg('WP-LOAN-01')).split('## Rules')[0].matchAll(/^### (AC-[A-Z]+-\d+)/gm)].map((x) => x[1]);
  p.edit('ARCHITECTURE.md', /- Applies to: \[.*\(FR-LOAN-01\)\].*/, `- Applies to: ${criteria[0]}`); p.run();
  assert.match(p.read(p.pkg('WP-LOAN-01')), /Eine Stelle rechnet die Frist/);
  assert.doesNotMatch(p.read(p.pkg('WP-LOAN-02')), /Eine Stelle rechnet die Frist/);
  p.edit('ARCHITECTURE.md', new RegExp(`- Applies to: \\[.*\\(${criteria[0]}\\)\\].*`), '- Applies to: FR-LOAN-01');
  assert.equal(p.run().code, 0);
  p.finish('WP-MAIL-01', '\n- Outcome: passed'); p.finish('WP-MEMBER-01'); p.finish('WP-LOAN-01');
  assert.doesNotMatch(block(p.run().out, 'OPEN'), /ARC-NARROW/);
  p.edit('ARCHITECTURE.md', 'Eine Stelle rechnet die Frist.', 'Zwei Stellen rechnen die Frist.');
  assert.match(p.run().out, /Nur beim Ausleihen \(ARC-NARROW-01\)/);
  p.edit('ARCHITECTURE.md', /- Applies to: \[.*\(FR-LOAN-01\)\].*/, '- Applies to: FR-LOAN-99');
  assert.match(p.run().out, /neither a topic nor a requirement or criterion/);
});

test('many rules in every package are pointed out and stop nothing', () => {
  const p = project();
  assert.doesNotMatch(p.run().out, /repeats \d+ rules/);
  p.edit('ARCHITECTURE.md', '## Open questions', `### ARC-LONG-01 – Lang\n\n- Applies to: everything\n- Source: delegated\n\n${'Wort '.repeat(1100)}\n\n## Open questions`);
  const r = p.run();
  assert.match(block(r.out, 'TO JUDGE'), /Every package repeats \d+ rules/); assert.equal(r.code, 0);
});

test('save keeps the plan in Git, apart from code and from the main branch', () => {
  const p = project();
  p.run(); p.commit();
  p.write('src/app.js', '1'); p.git('add', 'src/app.js');
  p.edit('REQUIREMENTS.md', '## Later', '## Later\n\n- Mahnungen verschicken');
  assert.match(block(p.run().out, 'NOT SAVED'), /only in this folder/);
  assert.match(p.run('save', 'Mahnungen kommen später').out, /no second copy/);
  assert.equal(p.git('log', '-1', '--name-only', '--format=%s').trim().split(/\n+/).join('|'), 'Mahnungen kommen später|REQUIREMENTS.md');
  assert.match(p.git('status', '--porcelain'), /A {2}src\/app\.js/);
  assert.doesNotMatch(p.run().out, /NOT SAVED/);

  const remote = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-remote-'));
  execFileSync('git', ['init', '-q', '--bare', remote]);
  p.git('remote', 'add', 'origin', remote); p.git('push', '-q', '-u', 'origin', 'main');
  p.edit('REQUIREMENTS.md', '- Mahnungen verschicken', '- Mahnungen per E-Mail verschicken');
  assert.match(p.run('save', 'Per E-Mail').out, /pushed on branch spec\/plan\./);
  assert.match(execFileSync('git', ['log', '--format=%s', 'spec/plan'], { cwd: remote, encoding: 'utf8' }), /^Per E-Mail/);
  p.git('remote', 'set-url', 'origin', '/nowhere');
  p.edit('REQUIREMENTS.md', '- Mahnungen per E-Mail verschicken', '- Mahnungen');
  const failed = p.run('save', 'Kürzer');
  assert.match(failed.out, /NOT PUSHED/); assert.notEqual(failed.code, 0);
  assert.match(block(p.run().out, 'NOT SAVED'), /1 commit is not pushed/);
});

test('save sets up Git where there is none', () => {
  const p = project();
  fs.rmSync(path.join(p.dir, '.git'), { recursive: true });
  assert.match(p.run().out, /Nothing here is kept in Git/);
  execFileSync('git', ['init', '-q'], { cwd: p.dir }); p.git('config', 'user.name', 'x'); p.git('config', 'user.email', 'x@example.org');
  assert.match(p.run('save', 'Anfang').out, /Saved in this folder/);
  assert.match(p.git('log', '--format=%s'), /Anfang/);
});
