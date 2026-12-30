// Takes work packages through their whole life without AI: node --test tests/test_lifecycle.mjs
// planned, approved, built, rejected, fixed, accepted, done, affected by a change, built anew.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { block, built, project } from './project.mjs';

const LOAN = 'docs/requirements/FR-LOAN-01.md', LIST = 'docs/requirements/FR-LOAN-03.md';
const later = { from: 'höchstens drei Monate', to: 'höchstens zwei Monate' };
// Another package as somebody would write it by hand.
const pack = (p, id, { kind = 'build', needs = '', body }) => p.write(p.pkg(id), `# ${id} – Paket ${id}\n\n- Kind: ${kind}\n- Status: ready\n- Round: 0\n${needs ? `- Needs: ${needs}\n` : ''}\n## Goal\n\nEtwas ausprobieren.\n\n${kind === 'clarify' ? '## Who\n\nJemand mit iPhone.' : '## Not part of this package\n\nNothing is left out.'}\n\n${body}\n`);
const clean = (p, ...a) => { const r = p.run(...a); assert.equal(r.code, 0, r.out); return r; };
const entryOf = (p, w, id) => p.read(p.pkg(w)).match(new RegExp(`### ${id} [\\s\\S]*?<!-- end -->`))?.[0] ?? '';
const wording = (p, w, id) => entryOf(p, w, id).match(/<!-- wording \w+ -->([\s\S]*)<!-- end -->/)?.[1] ?? '';

test('a package lives its whole life: rejected, fixed, partly unchecked, done, changed, built anew', () => {
  const p = built(), w = 'WP-LOAN-02';
  p.git('switch', '-qc', `package/${w}`);
  p.set(w, 'ready', 'building'); clean(p); p.commit();
  p.edit(p.pkg(w), 'Status: building\n- Round: 0', 'Status: review\n- Round: 1'); clean(p); p.commit();
  p.set(w, 'review', 'rejected');
  p.edit(p.pkg(w), '## Unchecked', '## Open defects\n\n- Violated: UI-STATE-01, seen while checking AC-LOAN-05. Freitag nach 18 Uhr öffnen, die Seite ist leer.\n\n## Unchecked');
  clean(p); p.commit();
  p.set(w, 'rejected', 'building'); clean(p); p.commit();
  p.edit(p.pkg(w), 'Status: building\n- Round: 1', 'Status: review\n- Round: 2');
  assert.doesNotMatch(clean(p).out, /third round/, 'the second round is only being checked'); p.commit();
  // Accepted, with a line under "Unchecked" that names more than the criterion.
  p.edit(p.pkg(w), /## Open defects[\s\S]*?(?=## Unchecked)/, ''); clean(p);
  p.edit(p.pkg(w), /(missing: ein iPhone.*)/, '$1. Gebraucht für AC-LOAN-05 nicht.'); clean(p);
  p.set(w, 'review', 'done'); clean(p); clean(p, w); p.commit();
  p.git('switch', '-q', 'main');
  assert.match(p.run().out, /accepted on branch package\/WP-LOAN-02.*[Mm]erge/);
  p.git('merge', '-q', '--no-edit', `package/${w}`);
  p.finish('WP-PHONE-01', '\n- Outcome: passed'); p.finish('WP-STAGE-01'); clean(p); clean(p, '--release');
  // Changed after it was finished.
  const before = p.read(p.pkg('WP-LOAN-01'));
  p.edit(LOAN, later.from, later.to); p.edit(LOAN, 'nächsten drei freien', 'nächsten fünf freien'); clean(p);
  p.run('approve', 'FR-LOAN-01', '--by', 'project-lead');
  let r = clean(p); assert.match(block(r.out, 'OPEN'), /AC-LOAN-02\): changed[\s\S]*AC-LOAN-03\): changed/);
  assert.equal(p.run('--release').code, 1);
  pack(p, 'WP-LOAN-03', { needs: 'WP-LOAN-01', body: '## Criteria\n\n### AC-LOAN-02\n\n### AC-LOAN-03' });
  assert.match(clean(p).out, /Free to start: Paket WP-LOAN-03/); p.commit();
  p.finish('WP-LOAN-03'); clean(p, '--release');
  assert.equal(p.read(p.pkg('WP-LOAN-01')), before, 'the finished package stays as accepted');
});

test('only what a line begins with is meant, not what its reason mentions', () => {
  const p = built();
  p.edit(p.pkg('WP-LOAN-02'), '## Unchecked', '## Exceptions\n\n- ARC-RUN-01 – kommt später, anders als SEC-ACCESS-01\n\n## Unchecked'); clean(p);
  assert.match(p.read(p.pkg('WP-LOAN-02')), /### SEC-ACCESS-01/); assert.doesNotMatch(p.read(p.pkg('WP-LOAN-02')), /### ARC-RUN-01/);
  p.edit(p.pkg('WP-LOAN-02'), '## Unchecked\n', '## Unchecked\n\nDas iPhone fehlt noch.\n');
  assert.match(p.run().out, /"Das iPhone fehlt noch\." under "Unchecked" does not begin with/, 'seen before the package is done');
});

test('approving a stage agrees to nothing nobody was shown', () => {
  const p = project();
  fs.appendFileSync(path.join(p.dir, LIST), '\nAssumption: Ein fehlender Name erscheint als „ohne Namen“.\n');
  p.edit(LOAN, 'nächsten drei freien', 'nächsten fünf freien'); p.run();
  let r = p.run('approve', 'Gegenstände reservieren', '--by', 'project-lead');
  assert.match(r.out, /Not agreed[\s\S]*ohne Namen/); assert.match(r.out, /changed since[\s\S]*FR-LOAN-01/);
  assert.match(p.read(LIST), /^Assumption: Ein/m); assert.match(block(p.run().out, 'NOT AGREED'), /FR-LOAN-01/);
  p.run('approve', 'FR-LOAN-03', '--by', 'project-lead'); assert.match(p.read(LIST), /^Assumption: Ein/m);
  p.run('approve', 'FR-LOAN-03', '--assumptions', '--by', 'delegated'); assert.match(p.read(LIST), /^Assumption: Ein/m);
  p.run('approve', 'FR-LOAN-03', '--assumptions', '--by', 'project-lead'); assert.match(p.read(LIST), /^Assumption \(agreed\): Ein/m);
  clean(p, 'WP-MAIL-01');
});

test('only a package that has begun shows the earlier wording, even if the change came in silently', () => {
  const p = built();
  const change = () => { p.edit(LIST, 'genau die drei', 'genau diese drei'); p.run('approve', 'FR-LOAN-03', '--by', 'project-lead'); clean(p); p.commit('plan'); };
  p.git('switch', '-qc', 'package/WP-LOAN-02'); p.set('WP-LOAN-02', 'ready', 'building'); clean(p); p.commit('begun');
  p.git('switch', '-q', 'main'); change();
  assert.doesNotMatch(p.read(p.pkg('WP-LOAN-02')), /Before:/, 'nobody has built anything yet');
  assert.match(p.run().out, /WP-LOAN-02\): building, .*on branch/, 'a change of the plan does not hide who is building');
  p.git('switch', '-q', 'package/WP-LOAN-02'); p.git('merge', '-q', '--no-edit', 'main'); clean(p);
  assert.match(entryOf(p, 'WP-LOAN-02', 'AC-LOAN-05'), /Before:[\s\S]*> Then sieht er genau die drei[\s\S]*Then sieht er genau diese drei/);
});

test('a change nobody agreed to does not count as built', () => {
  const p = built();
  p.set('WP-LOAN-02', 'ready', 'building'); clean(p); p.commit();
  p.edit(LIST, 'genau die drei', 'mindestens die drei');
  p.write('SECURITY.md', `${p.read('SECURITY.md').trimEnd()}\n\n### SEC-LOG-01 – Protokoll\n\n- Applies to: everything\n- Source: standard\n\nJeder Zugriff steht im Protokoll.\n`);
  p.run();
  assert.match(wording(p, 'WP-LOAN-02', 'AC-LOAN-05'), /genau die drei/); assert.doesNotMatch(p.read(p.pkg('WP-LOAN-02')), /### SEC-LOG-01/);
  p.set('WP-LOAN-02', 'building', 'done'); p.run(); p.commit();
  p.run('approve', 'FR-LOAN-03', 'SEC-LOG-01', '--by', 'project-lead');
  const open = block(p.run().out, 'OPEN'); assert.match(open, /AC-LOAN-05\): changed/); assert.match(open, /SEC-LOG-01\).*WP-LOAN-02/);
});

test('what is held elsewhere can go on once the plan has changed', () => {
  const p = built();
  p.git('switch', '-qc', 'package/WP-LOAN-02'); p.set('WP-LOAN-02', 'ready', 'held');
  p.edit(p.pkg('WP-LOAN-02'), '## Unchecked', '## Held because\n\nDer Öffnungstag fehlt.\n\n## Unchecked'); clean(p); p.commit();
  p.git('switch', '-q', 'main'); assert.match(p.run().out, /held on branch.*The planning has to change it/);
  p.edit(LIST, 'am Freitag', 'am Freitagabend'); p.run('approve', 'FR-LOAN-03', '--by', 'project-lead'); clean(p); p.commit();
  assert.match(p.run().out, /held on branch package\/WP-LOAN-02.*plan has changed since/);
});

test('after the third round a violated rule moves to a new package', () => {
  const p = built(), w = 'WP-LOAN-02';
  p.edit(p.pkg(w), '## Unchecked', '## Exceptions\n\n- UI-STATE-01 – verletzt, wird behoben in WP-LOAN-03\n\n## Unchecked');
  pack(p, 'WP-LOAN-03', { needs: w, body: '## Check\n\nGiven die leere Liste\nWhen der Ladendienst sie öffnet\nThen steht dort ein Satz.\n\n## Renews\n\n### UI-STATE-01' });
  clean(p); p.finish(w); clean(p);
  const t = p.read(p.pkg('WP-LOAN-03')); assert.match(t, /Renews the parts built in: .*WP-LOAN-02/); assert.match(t, /- Topics: Ausleihe/); assert.match(t, /### SEC-ACCESS-01/);
  assert.match(p.run('WP-LOAN-03').out, /Free to start/);
  assert.match(p.run('--release').out, /WP-LOAN-03\) is not done/, 'the gap holds up a release');
  p.finish('WP-LOAN-03'); assert.doesNotMatch(p.run().out, /OPEN: spec[\s\S]*UI-STATE-01/);
  p.edit('DESIGN.md', 'Leer: ein Satz', 'Leer: ein kurzer Satz'); p.run('approve', 'UI-STATE-01', '--by', 'design');
  assert.match(block(p.run().out, 'OPEN'), /UI-STATE-01\).*WP-LOAN-02/);
});

test('a trial proves nothing built, and a failed one says what failed', () => {
  const p = built();
  pack(p, 'WP-TRY-01', { kind: 'clarify', body: '## Criteria\n\n### AC-LOAN-05' }); p.finish('WP-TRY-01', '\n- Outcome: passed');
  assert.match(p.run().out, /AC-LOAN-05/); assert.match(p.read('REQUIREMENTS.md'), /FR-LOAN-03\)\]\([^)]*\) \| to be built/);
  p.finish('WP-LOAN-02'); p.finish('WP-PHONE-01', '\n- Outcome: failed');
  assert.match(p.run().out, /failed, but "Failed" names no criterion/);
});

test('a failed check is repaired by a new package and stops nobody afterwards', () => {
  const p = built(); p.finish('WP-LOAN-02');
  p.edit(p.pkg('WP-PHONE-01'), '## Criteria', '## Failed\n\n- AC-LOAN-06 – liest nur den Namen\n\n## Criteria'); p.finish('WP-PHONE-01', '\n- Outcome: failed');
  p.edit(p.pkg('WP-STAGE-01'), '- Needs: ', '- Needs: WP-PHONE-01, ');
  assert.match(p.run('WP-STAGE-01').out, /failed/);
  pack(p, 'WP-LOAN-03', { needs: 'WP-LOAN-02', body: '## Criteria\n\n### AC-LOAN-06' });
  assert.match(clean(p, 'WP-LOAN-03').out, /Free to start/); p.finish('WP-LOAN-03');
  clean(p, 'WP-STAGE-01'); p.finish('WP-STAGE-01'); clean(p, '--release');
  // WP-LOAN-02 still holds AC-LOAN-05, WP-LOAN-01 everything of its own: a new rule reaches exactly the living ones.
  p.edit(LIST, 'am Freitag', 'am Freitagabend'); p.run('approve', 'FR-LOAN-03', '--by', 'project-lead');
  pack(p, 'WP-LOAN-04', { needs: 'WP-MEMBER-01', body: '## Criteria\n\n### AC-LOAN-05' }); p.finish('WP-LOAN-04');
  p.edit('DESIGN.md', 'Leer: ein Satz', 'Leer: ein kurzer Satz'); p.run('approve', 'UI-STATE-01', '--by', 'design');
  const open = block(p.run().out, 'OPEN'); assert.match(open, /WP-LOAN-04/); assert.doesNotMatch(open, /WP-LOAN-02\)/);
});

test('a renamed topic and a changed statement lose nothing', () => {
  const p = built();
  for (const f of ['REQUIREMENTS.md', 'DESIGN.md', 'docs/requirements/FR-LOAN-01.md', 'docs/requirements/FR-LOAN-02.md', LIST]) p.write(f, p.read(f).replaceAll('Ausleihe', 'Verleih'));
  p.edit('DESIGN.md', 'Leer: ein Satz', 'Leer: ein kurzer Satz'); p.run('approve', 'Gegenstände reservieren', 'UI-STATE-01', '--by', 'project-lead');
  assert.match(block(p.run().out, 'OPEN'), /UI-STATE-01\).*WP-LOAN-01/);
  p.edit(LOAN, 'einen Öffnungstag wählt', 'bis zu zwei Öffnungstage wählt'); p.run('approve', 'FR-LOAN-01', '--by', 'project-lead');
  assert.match(block(p.run().out, 'TO JUDGE'), /FR-LOAN-01\) says something else than when it was built/);
  p.run('same', 'FR-LOAN-01', '--by', 'reviewer'); assert.doesNotMatch(p.run().out, /something else than when it was built/);
});

test('the plan is not changed on the branch of a package', () => {
  const p = built();
  p.git('switch', '-qc', 'package/WP-LOAN-02'); p.set('WP-LOAN-02', 'ready', 'rejected'); p.edit(p.pkg('WP-LOAN-02'), 'Round: 0', 'Round: 1');
  p.edit(p.pkg('WP-LOAN-02'), '## Unchecked', '## Open defects\n\n- AC-LOAN-05: leer.\n\n## Unchecked'); p.run(); p.commit();
  assert.match(p.run().out, /THIS BRANCH BUILDS .*WP-LOAN-02[\s\S]*main/);
  p.edit(LIST, 'am Freitag', 'am Freitagabend');
  const r = p.run('save', 'Freitagabend'); assert.notEqual(r.code, 0); assert.match(r.out, /NOT SAVED.*branch of/);
  p.git('stash', '-q'); p.git('switch', '-q', 'main'); p.edit(LIST, 'am Freitag', 'am Freitagabend');
  assert.equal(p.run('save', 'Freitagabend').code, 0); assert.match(p.git('log', '-1', '--format=%s'), /Freitagabend/);
});

test('no case drops out unnoticed: each has its own answer before anybody approves', () => {
  const p = project();
  p.edit(LOAN, /- Leaves early: .*\n/, ''); p.edit(LOAN, 'nächsten drei freien', 'nächsten fünf freien');
  assert.match(block(p.run().out, 'TO FIX'), /"Leaves early" has no answer/);
  let r = p.run('approve', 'FR-LOAN-01', '--by', 'project-lead');
  assert.notEqual(r.code, 0); assert.match(r.out, /cannot be approved yet[\s\S]*Leaves early/); assert.doesNotMatch(r.out, /Joins later/);
  p.edit(LOAN, '- Comes back:', '- Leaves early: nichts Besonderes\n- Comes back:'); assert.match(p.run().out, /"Leaves early" has no answer/);
  p.edit(LOAN, 'nichts Besonderes', 'AC-LOAN-04'); r = clean(p);
  assert.match(block(r.out, 'NOT AGREED'), /now: And liest[\s\S]*Its cases/); clean(p, 'approve', 'FR-LOAN-01', '--by', 'project-lead');
  p.edit(LOAN, /(## Cases\n)[\s\S]*?(?=\n## Acc)/, '$1\n- None: ein fester Text ohne Eingaben\n'); clean(p, 'approve', 'FR-LOAN-01', '--by', 'project-lead');
});

test('a project approved before the cases existed goes on, its next change answers them', () => {
  const p = project();
  p.edit(LOAN, /## Cases\n[\s\S]*?(?=## Acc)/, ''); p.run('same', 'FR-LOAN-01', '--by', 'reviewer');
  assert.match(block(clean(p).out, 'TO JUDGE'), /FR-LOAN-01\): "Joins later", .* has no answer/);
  p.edit(LOAN, 'nächsten drei freien', 'nächsten fünf freien'); assert.match(block(p.run().out, 'TO FIX'), /FR-LOAN-01\): "Joins later"/);
});
