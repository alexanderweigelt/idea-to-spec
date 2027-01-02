// Takes work packages through their whole life without AI: node --test tests/test_lifecycle.mjs
// planned, approved, built, rejected, fixed, accepted, done, affected by a change, built anew.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { block, built, project } from './project.mjs';

const LOAN = 'docs/requirements/FR-LOAN-01.md', LIST = 'docs/requirements/FR-LOAN-03.md';
const later = { from: 'höchstens drei Monate', to: 'höchstens zwei Monate' };
// Another package as somebody would write it by hand.
const pack = (p, id, { kind = 'build', needs = '', body }) => p.write(p.pkg(id), `# ${id} – Paket ${id}\n\n- Kind: ${kind}\n- Status: ready\n- Round: 0\n${needs ? `- Needs: ${needs}\n` : ''}\n## Goal\n\nEtwas ausprobieren.\n\n${kind === 'clarify' ? '## Who\n\nJemand mit iPhone.' : '## Not part of this package\n\nNothing is left out.'}\n\n${body}\n`);
const clean = (p, ...a) => { const r = p.run(...a); assert.equal(r.code, 0, r.out); return r; };
const LISTED = 'docs/packages/README.md';
const clean2 = (p) => p.run().out;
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
  assert.match(p.run(w).out, /fixed without naming a cause/);
  p.edit(p.pkg(w), '## Unchecked', '## Cause\n\nDie Liste kannte nur den heutigen Tag. Auch am Feiertag war sie leer.\n\n## Unchecked'); clean(p); p.commit();
  // Accepted, with a line under "Unchecked" that names more than the criterion.
  p.edit(p.pkg(w), /## Open defects[\s\S]*?(?=## Unchecked)/, ''); clean(p);
  p.edit(p.pkg(w), /(missing: ein iPhone.*)/, '$1. Gebraucht für AC-LOAN-05 nicht.'); clean(p);
  p.set(w, 'review', 'done'); clean(p); clean(p, w); p.commit();
  p.git('switch', '-q', 'main');
  assert.match(p.run().out, /accepted on branch package\/WP-LOAN-02.*[Mm]erge/);
  p.git('merge', '-q', '--no-edit', `package/${w}`);
  p.finish('WP-PHONE-01', '\n- Outcome: passed'); p.finish('WP-STAGE-01'); p.finish('WP-REAL-01', '\n- Outcome: passed'); clean(p); clean(p, '--release');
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
  p.edit(p.pkg('WP-LOAN-02'), '## Unchecked', '## Exceptions\n\n- UI-TYPE-01 – kommt später, anders als SEC-ACCESS-01\n\n## Unchecked'); clean(p);
  assert.match(p.read(p.pkg('WP-LOAN-02')), /### SEC-ACCESS-01/); assert.doesNotMatch(p.read(p.pkg('WP-LOAN-02')), /### UI-TYPE-01/);
  p.edit(p.pkg('WP-LOAN-02'), '## Unchecked\n', '## Unchecked\n\nDas iPhone fehlt noch.\n');
  assert.match(p.run().out, /"Das iPhone fehlt noch\." under "Unchecked" does not begin with/, 'seen before the package is done');
});

test('approving a stage agrees to nothing nobody was shown', () => {
  const p = project();
  fs.appendFileSync(path.join(p.dir, LIST), '\nAssumption: Ein fehlender Name erscheint als „ohne Namen“.\n');
  p.edit(LOAN, 'nächsten drei freien', 'nächsten fünf freien'); p.run();
  let r = p.run('approve', 'Gegenstände reservieren', '--by', 'project-lead');
  assert.match(r.out, /approve: .*FR-LOAN-01/, 'the page showed old and new');
  assert.match(p.read(LIST), /^Assumption \(agreed\): Ein/m, 'the page showed it'); p.edit(LIST, 'Assumption (agreed)', 'Assumption');
  assert.match(p.run('approve', 'FR-LOAN-01', '--by', 'project-lead', '--said', 'Nehmt fünf').code + p.read(LIST), /\nAssumption: Ein/); assert.match(p.read(LIST), /^Assumption: Ein/m);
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
  clean(p, 'WP-STAGE-01'); p.finish('WP-STAGE-01'); p.finish('WP-REAL-01', '\n- Outcome: passed'); clean(p, '--release');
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

test('no case drops out unnoticed: each topic answers each in words before anybody approves', () => {
  const p = project(), REQ = 'REQUIREMENTS.md', early = /- Leaves early: Wer mit offenen.*\n/;
  p.edit(REQ, early, ''); p.edit(LOAN, 'nächsten drei freien', 'nächsten fünf freien');
  assert.match(block(p.run().out, 'TO FIX'), /topic "Ausleihe" has no answer under "Cases" for "Leaves early"\./);
  let r = p.run('approve', 'FR-LOAN-01', '--by', 'project-lead');
  assert.notEqual(r.code, 0); assert.match(r.out, /cannot be approved yet[\s\S]*Leaves early/); assert.doesNotMatch(r.out, /Joins later/);
  assert.match(p.run('approve', 'Gegenstände reservieren', '--by', 'delegated').out, /changed since an earlier approval.*FR-LOAN-01/);
  // Neither a link alone nor words without a place count as an answer.
  p.edit(REQ, '- Comes back: Wer den', '- Leaves early: AC-LOAN-04\n- Comes back: Wer den'); assert.match(p.run().out, /for "Leaves early"/);
  p.edit(REQ, /- Leaves early: \[.*\n/, '- Leaves early: dann geschieht nichts Besonderes mehr\n'); assert.match(p.run().out, /for "Leaves early"/);
  p.edit(REQ, 'nichts Besonderes mehr', 'das, was beim Zurücknehmen geschieht, AC-LOAN-04'); r = clean(p);
  const ask = block(r.out, 'DOES EACH DAY AND CASE STILL HOLD'); assert.match(ask, /Ausleihe: Joins later: .*Leaves early/); assert.doesNotMatch(ask, /Mitglieder:/, 'only the topic that changed');
  clean(p, 'approve', 'FR-LOAN-01', '--by', 'project-lead'); assert.doesNotMatch(clean(p).out, /STILL HOLD/);
  p.edit(REQ, /(### Ausleihe[\s\S]*?#### Cases\n)[\s\S]*?(?=\n<!-- catalog)/, '$1\n- None: ein fester Text ohne Eingaben\n'); clean(p);
});

test('a project approved before the cases existed goes on, its next change answers them', () => {
  const p = project();
  p.edit('REQUIREMENTS.md', /(### Ausleihe[\s\S]*?)#### Cases\n[\s\S]*?(?=<!-- catalog)/, '$1');
  assert.match(block(clean(p).out, 'TO JUDGE'), /"Ausleihe" appears in no real day/);
  p.edit(LOAN, 'nächsten drei freien', 'nächsten fünf freien'); assert.match(block(p.run().out, 'TO FIX'), /"Ausleihe" appears in no real day/);
});

const DAY = `## Real days

### Vom Wunsch bis zum Gegenstand in der Hand

- Topics: Ausleihe, Mitglieder
- Source: user ("dann ist das Ding doch weg")

Today: Man fährt auf gut Glück hin.

- Went wrong: Das Ding war schon weg – AC-LOAN-01
- Went wrong: Jemand brachte es zu spät zurück – later: Mahnen

#### Steps

1. Do 20:10 Ada, Mitglied: reserviert die Leiter und sieht sie als zurückgelegt – AC-LOAN-01
2. Fr 17:00 Bo, Ladendienst: legt sie nach der Liste bereit – AC-LOAN-05
3. Fr 17:30 Ada: nimmt sie mit – outside: Bo gibt sie aus

#### Each one's day

- Mitglied: 20:10 reserviert, weiß Bescheid, fährt am Freitag einmal.
- Ladendienst: 17:00 öffnet, liest die Liste, gibt bis 19:00 aus.

#### Disturbed

- Joins later, Leaves early, Comes back, Two at once, Interrupted or repeated, Corrected later, Unusual day or amount: cannot happen – das Beispiel bleibt kurz

`;
const withDay = (day = DAY) => { const p = project(); p.edit('REQUIREMENTS.md', /(### (?:Mitglieder|Ausleihe)\n[\s\S]*?)#### Cases\n[\s\S]*?(?=<!-- catalog)/, '$1'); p.edit('REQUIREMENTS.md', /(### Ausleihe\n[\s\S]*?)#### Cases\n[\s\S]*?(?=<!-- catalog)/, '$1'); p.edit('REQUIREMENTS.md', '## Stage\n', `${day}## Stage\n`); p.edit(LOAN, 'nächsten drei freien', 'nächsten fünf freien'); return p; };

test('a real day takes the place of the cases, and what it leaves open is named', () => {
  const p = withDay(); clean(p);
  assert.match(block(clean(p).out, 'DOES EACH DAY'), /Ausleihe: Play through again: Vom Wunsch/);
  clean(p, 'approve', 'FR-LOAN-01', '--by', 'project-lead'); assert.match(p.run().out, /(?![\s\S]*STILL HOLD)/);
  const gap = (from, to, expected) => { const q = withDay(DAY.replace(from, to)); assert.match(block(q.run().out, 'TO FIX'), expected); return q; };
  const r = gap(/Today: .*\n/, '', /lacks how it goes today/).run('approve', 'FR-LOAN-01', '--by', 'project-lead'); assert.notEqual(r.code, 0); assert.match(r.out, /cannot be approved yet/);
  gap(/- Went wrong: .*\n- Went wrong: .*\n/, '', /lacks what went wrong so far/);
  gap(' – later: Mahnen', '', /lacks what decides "Went wrong: Jemand brachte/);
  gap(' – AC-LOAN-05', '', /lacks what decides "2\. Fr 17:00 Bo/);
  gap(/- Ladendienst: .*\n/, '', /"Each one's day" for Ladendienst/);
  gap(/- Joins later, .*\n/, '- Two at once: AC-LOAN-02\n', /"Disturbed" for "Joins later".*"Two at once"/);
  gap(/- Joins later, .*\n/, '- None: gleiche Störungen wie am anderen Tag\n', /"Disturbed" for "Joins later"/);
  gap(': cannot happen – das Beispiel bleibt kurz', ': wie am anderen Tag, AC-LOAN-02', /"Disturbed" for "Joins later"/);
});

test('the frame says what was asked, and a country that was clear need only be shown', () => {
  const REQ = 'REQUIREMENTS.md', p = project(); unapproved(p); p.edit(REQ, /^(# .*\n)- Approved.*\n/, '$1');
  p.edit(REQ, '\n## Constraints\n', '\n## Constraints\n\n- Country: {{Land}}\n- Money and date: asked, nothing set\n- Wishes: asked – none\n');
  const line = (x) => p.edit(REQ, /^- Country: .*$/m, `- Country: Deutschland – ${x}`), gap = () => block(p.run().out, 'TO FIX');
  line('angenommen'); assert.match(gap(), /"Constraints" does not say "Country"/);
  line('shown'); assert.doesNotMatch(gap(), /"Country"/);
  p.edit(REQ, /^- Wishes: .*$/m, '- Wishes: shown'); assert.match(gap(), /"Wishes"/, 'wishes have to be asked for');
});

const unapproved = (p) => p.edit('REQUIREMENTS.md', /(### Gegenstände reservieren\n[\s\S]*?)- Approved.*\n/, '$1');

test('a section "Ends badly" from before stays without complaint', () => {
  const p = project(); unapproved(p); const before = p.run().out;
  p.edit('REQUIREMENTS.md', '\n## Stage\n', '\n## Ends badly\n\n- Wrong money: Jemand zahlt zweimal, und es merkt niemand – open\n\n## Stage\n');
  assert.equal(p.run().out, before);
});

test('what no criterion says has its place, goes back to the planning and comes back to the same round', () => {
  const p = built(), w = 'WP-LOAN-02', line = '- Ein Mitglied tritt aus, seine Reservierung bleibt stehen und sperrt den Bohrer. Vorschlag: sie verfällt.';
  const life = p.run('read', 'days', w).out;
  assert.match(life, /The life behind .*WP-LOAN-02[\s\S]*## Goal[\s\S]*## How it goes today[\s\S]*## Real material/); assert.doesNotMatch(life, /AC-LOAN-05/, 'no criteria before the search');
  assert.match(life, /## What this package is for\n\S[\s\S]*## Comes with other packages\n- /, 'nobody needs the package file to search');
  assert.match(p.run('read', 'days', 'WP-NO-01').out, /There is no package/);
  p.git('switch', '-qc', `package/${w}`); p.edit(p.pkg(w), 'Status: ready\n- Round: 0', 'Status: review\n- Round: 1');
  p.edit(p.pkg(w), '## Unchecked', `## Not foreseen\n\n${line}\n\n## Unchecked`); clean(p); p.commit('built');
  p.set(w, 'review', 'done'); assert.match(p.run(w).out, /"Not foreseen" still names something severe/);
  p.set(w, 'done', 'rejected'); assert.match(p.run(w).out, /settled by the planning first/);
  p.set(w, 'rejected', 'held'); clean(p); p.commit('held');
  p.git('switch', '-q', 'main'); assert.match(p.run().out, /held on branch package\/WP-LOAN-02.*"Not foreseen" \(spec-requirements\)/);
  const others = ['WP-MEMBER-01', 'WP-LOAN-01'].map((x) => p.read(p.pkg(x)));
  p.edit(LIST, 'am Freitag', 'am Freitagabend'); p.run('approve', 'FR-LOAN-03', '--by', 'project-lead', '--said', 'ja, so machen wir es'); clean(p); p.commit('planned');
  assert.deepEqual(['WP-MEMBER-01', 'WP-LOAN-01'].map((x) => p.read(p.pkg(x))), others, 'nothing else changes');
  assert.match(p.run('work').out, /plan has changed since.*the round stays/);
  p.git('switch', '-q', `package/${w}`); p.git('merge', '-q', '--no-edit', 'main');
  p.edit(p.pkg(w), /## Not foreseen[\s\S]*?(?=## Unchecked)/, ''); p.set(w, 'held', 'building'); p.run(); p.commit('goes on');
  p.set(w, 'building', 'review'); p.run(); p.commit('built again');
  const out = p.run(w).out; assert.match(out, /Since it came back: git log/); assert.match(out, /Reads differently since then: .*AC-LOAN-0/);
  p.set(w, 'review', 'done'); p.run(); assert.doesNotMatch(p.run(w).out, /Not foreseen/);
});

test('what comes later is told too, a deleted or empty day is noticed', () => {
  const REQ = 'REQUIREMENTS.md', T = 'Gegenstände reservieren', p = project(); unapproved(p);
  const later = (x) => p.edit(REQ, /(### Needed for the goal\n\n)[\s\S]*?(?=\n### Ideas)/, `$1- ${x}\n  - Severe: nothing found\n`);
  p.edit(REQ, /\n## Later\n/, '\n### Spenden\n\nWer etwas abgibt, bekommt einen Beleg.\n\n## Later\n');
  later('Beleg für Spenden'); assert.match(block(p.run().out, 'TO FIX'), /does not name its topic/);
  later('Beleg schreiben (Spenden)'); assert.match(block(p.run().out, 'TO FIX'), /Nothing says how "Spenden" goes today/);
  assert.match(p.run('approve', T, '--by', 'project-lead').out, /cannot be approved yet[\s\S]*"Spenden"/);
  p.edit(REQ, '\n## Stage\n', '\n## Real days\n\n### Vom Karton zum Beleg\n\n- Topics: Spenden\n- Source: user ("der Karton stand vor der Tür")\n\nToday: Jemand stellt einen Karton ab, der Kassierer schreibt den Beleg.\n\n- Went wrong: Der Beleg kam nie an – later: Beleg schreiben\n\n## Stage\n');
  assert.doesNotMatch(p.run().out, /Nothing says how|real day/, 'no steps, roles or disturbances for what comes later');
});

test('somebody uninvolved sees how it goes today, and the planner\'s day only when they ask for it', () => {
  const p = withDay(), review = p.run('read', 'review').out, text = (o) => (/file whole.*: (\S+) \(/.test(o) ? fs.readFileSync(o.match(/: (\/\S+) \(/)[1], 'utf8') : o);
  assert.match(text(review), /Today: Man fährt/); assert.match(text(review), /zu spät zurück/); assert.doesNotMatch(text(review), /20:10/);
  const days = text(p.run('read', 'days').out); assert.match(days, /20:10[\s\S]*Ladendienst: 17:00/); assert.doesNotMatch(days, /## Requirements|## Goal/);
  assert.match(text(p.run('read', 'security').out), /20:10/);
});

test('after a change the page shows only what differs, and "yes, but" needs no second page', () => {
  const p = withDay(), T = 'Gegenstände reservieren', dir = fs.mkdtempSync(path.join(os.tmpdir(), 'page-')), file = (n, t) => { const f = path.join(dir, n); fs.writeFileSync(f, t.replace(/\nNot part of the page:.*\n/, '').replace(/\{\{([^}]*)\}\}/g, 'Text')); return f; };
  p.edit('REQUIREMENTS.md', /(### Gegenstände reservieren\n[\s\S]*?)- Approved.*\n/, '$1');
  const first = file('1.md', p.run('ask', T).out);
  p.edit('REQUIREMENTS.md', 'Verlängern, Mahnen, Bezahlen', 'Verlängern, Mahnen, Bezahlen, Verkaufen');
  const again = p.run('ask', T, '--since', first).out; assert.match(again, /Verkaufen/); assert.doesNotMatch(again, /Mitglieder wissen vor dem Weg/);
  assert.ok(again.length * 2 < fs.readFileSync(first, 'utf8').length, again);
  assert.notEqual(p.run('approve', T, '--by', 'project-lead', '--message', first).code, 0, 'they never saw the new words');
  const second = file('2.md', again); clean(p, 'approve', T, '--by', 'project-lead', '--message', first, '--message', second);
  const q = withDay(); q.edit('REQUIREMENTS.md', /(### Gegenstände reservieren\n[\s\S]*?)- Approved.*\n/, '$1');
  const page = file('3.md', q.run('ask', T).out); q.edit('REQUIREMENTS.md', 'Verlängern, Mahnen, Bezahlen', 'Verlängern, Mahnen, Bezahlen, Verkaufen');
  const answer = ['approve', T, '--by', 'project-lead', '--message', page, '--said', 'Ja, aber verkauft wird nichts'], r = q.once(...answer); assert.match(r.out, /Verkaufen/, 'prints what differs from the page');
  assert.notEqual(r.code, 0, 'nothing is recorded before somebody has looked at it'); assert.doesNotMatch(q.read('REQUIREMENTS.md'), /### Gegenstände reservieren\n+- Topics[^#]*- Approved/);
  const sign = r.out.match(/--asked ([a-z]{6})/)[1]; q.edit('REQUIREMENTS.md', 'Bezahlen, Verkaufen', 'Bezahlen, Verkaufen, Verleihen'); assert.notEqual(q.once(...answer, '--asked', sign).code, 0, 'something else has changed since');
  q.edit('REQUIREMENTS.md', ', Verleihen', ''); clean(q, ...answer, '--asked', sign);
});

test('small additions are marked and only counted, a later danger says why it cannot happen yet', () => {
  const p = project(), T = 'Gegenstände reservieren';
  p.edit(LIST, '\n## Why', '\nAdded: Die Liste ist nach Regal sortiert.\n\n## Why');
  p.edit('REQUIREMENTS.md', /(### Gegenstände reservieren\n[\s\S]*?)- Approved.*\n/, '$1');
  const asked = p.run('ask', T), page = asked.page; assert.match(page, /marked in the documents.*\n- 1/); assert.doesNotMatch(page, /nach Regal sortiert/);
  assert.match(asked.out, /NOT FOR THE PAGE[\s\S]*- FR-LOAN-03: Die Liste ist nach Regal sortiert/, 'whoever asks judges each once more');
  p.edit('REQUIREMENTS.md', '- Nothing: diese Etappe hält das Ziel schon ganz.', '- Mahnen (Ausleihe)\n  - Severe: Die Mahnung trifft den Falschen.');
  p.edit('REQUIREMENTS.md', '- Review: done', '- Review: open');
  assert.match(block(p.run().out, 'TO FIX'), /trifft den Falschen.*does not say why it cannot happen yet/);
  p.edit('REQUIREMENTS.md', 'trifft den Falschen.', 'trifft den Falschen. Not yet: Es gibt noch keine Mahnung.'); assert.doesNotMatch(p.run().out, /cannot happen yet/);
});

test('nothing to build is free because of a trial: the script asks whether that must be', () => {
  const p = project(); assert.match(block(p.run().out, 'NEXT'), /Nothing can be built yet, every package waits for Kommen die Anmelde-Mails/);
  p.edit(p.pkg('WP-MEMBER-01'), /^- Needs: .*\n/m, ''); assert.doesNotMatch(p.run().out, /Nothing can be built yet/); assert.match(p.read(LISTED), /\*\*Next to build:\*\* .*WP-MEMBER-01.*To clarify with a person:.*WP-MAIL-01/);
});

test('nothing waits behind a finished package, and what is free is not called blocked', () => {
  const p = project(), said = () => p.run('work').out;
  p.edit(p.pkg('WP-MEMBER-01'), 'Status: ready', 'Status: done'); p.run(); p.commit(); // the trial it needed is still open
  assert.match(said(), /Free to start: .*WP-LOAN-01/); assert.doesNotMatch(said(), /Nothing can be built yet/);
});

test('a risk is recorded with their words, and an open question says whom it holds up', () => {
  const p = built(), id = 'UI-COLOR-01';
  assert.match(p.run('risk', id, '--by', 'project-lead').out, /--said/);
  assert.match(clean(p, 'risk', id, '--by', 'project-lead', '--said', 'Damit kann ich leben').out, /risk: /); assert.match(p.read('DESIGN.md'), /Accepted risk: project-lead \(seal [a-z]{6}\) – "Damit kann ich leben"/);
  assert.match(p.run('same', id, '--by', 'reviewer', '--said', 'passt').out, /"--said" is unknown, nothing was done/);
  const ask = (more) => p.edit('REQUIREMENTS.md', /## Open questions\n(?:\n- OQ-LOAN-09.*\n)?/, `## Open questions\n\n- OQ-LOAN-09 – Zahlt die Gemeinde? Recommendation: vor dem Bau bestätigen lassen.${more}\n`);
  ask(''); assert.match(block(p.run().out, 'QUESTIONS'), /OQ-LOAN-09 in REQUIREMENTS\.md, holds nobody up/);
  ask(' (blocks: Ausleihe)'); assert.match(block(p.run().out, 'QUESTIONS'), /OQ-LOAN-09 .*holds up Ausleihe/); assert.match(p.run('WP-LOAN-02').out, /Not free to start: .*Zahlt die Gemeinde/);
});

test('a package that came back says how to go on, in each state only that', () => {
  const p = built(), w = 'WP-LOAN-02', fix = /To fix it.*"## Cause"/, accept = /To accept it.*only at the defects/;
  p.edit(p.pkg(w), 'Status: ready\n- Round: 0', 'Status: rejected\n- Round: 1'); p.edit(p.pkg(w), '## Unchecked', '## Open defects\n\n- AC-LOAN-05: leer.\n\n## Unchecked'); clean(p); p.commit('back');
  let out = p.run(w).out; assert.match(out, fix); assert.doesNotMatch(out, accept);
  p.edit(p.pkg(w), 'Status: rejected\n- Round: 1', 'Status: review\n- Round: 2'); p.edit(p.pkg(w), '## Unchecked', '## Cause\n\nNur heute war bekannt.\n\n## Unchecked'); p.run(); p.commit('fixed');
  out = p.run(w).out; assert.match(out, accept); assert.doesNotMatch(out, fix);
});

test('a stage title claims no agreement to what the subjects decided, and they change it themselves', () => {
  const p = project(), before = p.read('ARCHITECTURE.md');
  assert.match(before, /ARC-DATA-01[\s\S]*?Approved: delegated/); assert.match(p.read('REQUIREMENTS.md'), /CON-COST-01[\s\S]*?Approved: project-lead/);
  p.edit('ARCHITECTURE.md', 'liest den Namen dort nach', 'liest den Namen bei jedem Aufruf dort nach');
  let r = clean(p); assert.match(block(r.out, 'NEXT'), /rules of the subjects: .*ARC-DATA-01/); assert.doesNotMatch(r.out, /Ask for approval/);
  assert.match(clean(p, 'approve', 'ARC-DATA-01', '--by', 'delegated').out, /Does it weaken protection from something severe/);
  assert.doesNotMatch(clean(p).out, /NOT AGREED/);
  // What the project lead or a person of the subject agreed to stays theirs.
  p.run('approve', 'UI-COLOR-01', '--by', 'design'); assert.match(p.read('DESIGN.md'), /UI-COLOR-01[\s\S]*?Approved: delegated/);
  p.edit('DESIGN.md', 'mit weißer Schrift', 'mit weißer, fetter Schrift'); p.run('approve', 'UI-COLOR-01', '--by', 'design');
  p.edit('DESIGN.md', 'weißer, fetter', 'weißer'); assert.match(p.run('approve', 'UI-COLOR-01', '--by', 'delegated').out, /Only design can agree/);
  // A new rule of a subject somebody else looks after waits for them.
  p.edit('REQUIREMENTS.md', '- Security: done', '- Security: done, somebody else: security office');
  p.edit('SECURITY.md', '## Open questions', '### SEC-LOG-01 – Protokolle\n\n- Applies to: everything\n- Source: standard (ASVS 5.0, V16)\n\nKeine Adressen im Protokoll.\n\n## Open questions');
  assert.match(p.run('approve', 'Gegenstände reservieren', '--by', 'project-lead').out, /somebody else looks after them: .*SEC-LOG-01/);
  assert.doesNotMatch(p.read('SECURITY.md'), /SEC-LOG-01[\s\S]*?Approved/);
});

test('whoever builds agrees to nothing on the branch of the package', () => {
  const p = built();
  p.git('switch', '-qc', 'package/WP-LOAN-02'); p.set('WP-LOAN-02', 'ready', 'building'); clean(p); p.commit();
  p.edit('ARCHITECTURE.md', 'Niemand löscht', 'Jeder löscht');
  const r = p.run('approve', 'ARC-DATA-01', '--by', 'delegated');
  assert.notEqual(r.code, 0); assert.match(r.out, /never by whoever builds/); assert.match(entryOf(p, 'WP-LOAN-02', 'ARC-DATA-01'), /Niemand löscht/);
});

test('a rule nobody could check does not stop the package, but the release until it is checked', () => {
  const start = () => {
    const p = built(), w = 'WP-LOAN-02';
    p.edit(p.pkg(w), '## Unchecked\n', '## Unchecked\n\n- ARC-PUBLISH-01 – missing: ein frischer Server; checked in WP-SERVER-01\n');
    pack(p, 'WP-SERVER-01', { kind: 'clarify', body: '## Criteria\n\n### ARC-PUBLISH-01' });
    assert.match(p.run().out, /WP-SERVER-01\): it checks .*ARC-PUBLISH-01\).*does not wait for it/);
    p.edit(p.pkg('WP-SERVER-01'), '- Round: 0\n', `- Round: 0\n- Needs: ${w}\n`); clean(p);
    assert.match(wording(p, 'WP-SERVER-01', 'ARC-PUBLISH-01'), /npm run rollback/); assert.match(entryOf(p, w, 'ARC-PUBLISH-01'), /rollback/, 'it still applies');
    p.finish(w); clean(p); p.finish('WP-PHONE-01', '\n- Outcome: passed'); p.finish('WP-STAGE-01'); p.finish('WP-REAL-01', '\n- Outcome: passed');
    assert.match(block(clean(p).out, 'UNCHECKED'), /ARC-PUBLISH-01\), built in .*WP-LOAN-02\), to be checked by .*WP-SERVER-01/);
    assert.match(p.run('--release').out, /ARC-PUBLISH-01\) is built but unchecked/);
    return p;
  };
  const p = start(); p.finish('WP-SERVER-01', '\n- Outcome: passed'); clean(p, '--release'); assert.doesNotMatch(clean(p).out, /UNCHECKED/);

  const q = start(); q.edit(q.pkg('WP-SERVER-01'), '## Criteria', '## Failed\n\n- ARC-PUBLISH-01 – die alte Version startet nicht\n\n## Criteria'); q.finish('WP-SERVER-01', '\n- Outcome: failed');
  assert.match(block(clean(q).out, 'OPEN'), /ARC-PUBLISH-01\): built, but fails, in .*WP-LOAN-02\)\. No package/); assert.equal(q.run('--release').code, 1);
  pack(q, 'WP-LOAN-03', { needs: 'WP-LOAN-02', body: '## Check\n\nGiven eine neue Version\nWhen man zurückkehrt\nThen läuft die alte.\n\n## Renews\n\n### ARC-PUBLISH-01' });
  clean(q); q.finish('WP-LOAN-03'); assert.doesNotMatch(clean(q).out, /ARC-PUBLISH-01\): built, but fails/); clean(q, '--release');

  const o = start(); o.run('risk', 'ARC-PUBLISH-01', '--by', 'project-lead', '--said', 'Notfalls spielt jemand die Sicherung von Hand ein.');
  assert.doesNotMatch(o.run('--release').out, /unchecked/);
});

test('a known flaw stops neither acceptance nor release and is seen until a later package takes it over', () => {
  const p = built(), w = 'WP-LOAN-02';
  p.edit(p.pkg(w), '## Unchecked', '## Known flaws\n\n- AC-LOAN-05 – nach drei Abbrüchen und Neuladen steht eine Zeile doppelt da\n- UI-STATE-01 – die Meldung nennt den Stand zweimal\n- AC-MEMBER-01 – gehört nicht hierher\n\n## Unchecked');
  assert.match(p.run().out, /"Known flaws" names AC-MEMBER-01, which is neither/);
  p.edit(p.pkg(w), /- .*AC-MEMBER-01.*\n/, ''); clean(p); p.finish(w); p.finish('WP-PHONE-01', '\n- Outcome: passed'); p.finish('WP-STAGE-01'); p.finish('WP-REAL-01', '\n- Outcome: passed');
  let r = clean(p); assert.match(block(r.out, 'KNOWN FLAWS'), /AC-LOAN-05\), in .*steht eine Zeile doppelt da[\s\S]*UI-STATE-01/);
  assert.match(block(r.out, 'NEXT'), /Known flaws are left.*\n- Everything specified is built/); assert.match(p.read('docs/packages/README.md'), /## Known flaws[\s\S]*AC-LOAN-05/);
  assert.match(clean(p, '--release').out, /Known flaws that go out with it:[\s\S]*AC-LOAN-05/);
  pack(p, 'WP-LOAN-03', { needs: w, body: '## Check\n\nGiven die Liste\nWhen etwas gespeichert ist\nThen steht der Stand einmal da.\n\n## Criteria\n\n### AC-LOAN-05\n\n## Renews\n\n### UI-STATE-01' });
  assert.match(block(clean(p).out, 'KNOWN FLAWS'), /AC-LOAN-05.*Package: .*WP-LOAN-03[\s\S]*UI-STATE-01.*Package: .*WP-LOAN-03/);
  p.finish('WP-LOAN-03'); assert.doesNotMatch(clean(p).out, /KNOWN FLAWS|OPEN/); assert.doesNotMatch(clean(p, '--release').out, /Known flaws/);
});

test('builders see only their work, and an outdated copy also there', () => {
  const p = built();
  p.edit(LIST, 'genau die drei', 'mindestens die drei'); p.commit();
  const r = clean(p, 'work'); assert.match(r.out, /^\nPACKAGES[\s\S]*NEXT/); assert.match(r.out, /WP-LOAN-02\): ready, not free/); assert.doesNotMatch(r.out, /NOT AGREED|TO JUDGE|Ask for approval/);
  p.git('checkout', '-q', 'HEAD~1', '--', '.'); p.run(); p.commit(); assert.match(clean(p, 'work').out, /Free to start: Der Ladendienst.*WP-LOAN-02/); assert.doesNotMatch(clean(p, 'work').out, /PACKAGES|waits for/, 'who builds needs no list of what waits');
  p.git('branch', 'other'); p.edit('REQUIREMENTS.md', '## Later', '## Later\n\n- Mahnen'); p.commit(); p.git('switch', '-q', 'other'); p.git('branch', '-q', '-u', 'main');
  for (const a of ['work', 'WP-LOAN-02']) assert.match(p.run(a).out, /OUT OF DATE: 1 change is missing/);
});

test('whoever approves goal or stage was shown their very words, and a softer goal shows', () => {
  const p = project(), T = 'Gegenstände reservieren', REQ = 'REQUIREMENTS.md', f = path.join(p.dir, '..', `${path.basename(p.dir)}-m.md`);
  const goal = p.read(REQ).match(/## Goal\n\n- Source.*\n\n(\S+ \S+ \S+)/)[1];
  p.edit(REQ, goal, `In der Regel ${goal}`); p.edit(REQ, 'Verlängern, Mahnen', 'Mahnen');
  const r = clean(p); assert.match(block(r.out, 'NOT AGREED'), /Goal and users, responsible: project-lead\n\s+was: .*\n\s+now: In der Regel/); assert.match(block(r.out, 'NOT AGREED'), /was: .*Verlängern, Mahnen[\s\S]*now: .*included:\*\* Mahnen/);
  assert.match(clean(p, 'ask', T).out, /You said\}\}:\n- „Man fährt hin[\s\S]*Written as the goal\}\}:\n- \{\{So far\}\}: [\s\S]*\{\{In future\}\}: \*\*In der Regel\*\*[\s\S]*So far\}\}: „✗ \{\{Not included\}\}: \*\*Verlängern,\*\* Mahnen[\s\S]*In future\}\}: ✗ \{\{Not included\}\}: Mahnen/); assert.doesNotMatch(p.run('ask', T).out, /Difficult/);
  const approve = (...a) => p.run('approve', 'frame', T, '--by', 'project-lead', ...a);
  assert.notEqual(approve('--message', '').code, 0); assert.match(approve('--message', '').out, /needs the message/);
  fs.writeFileSync(f, fs.readFileSync(p.message('frame', T), 'utf8').replace('**In der Regel** ', '')); assert.match(approve('--message', f).out, /otherwise or not at all[\s\S]*In der Regel/); assert.match(clean(p).out, /NOT AGREED/);
  clean(p, 'approve', 'frame', T, '--by', 'project-lead', '--message', p.message('frame', T)); assert.doesNotMatch(clean(p).out, /NOT AGREED/);
  p.edit(REQ, 'In der Regel ', ''); clean(p); assert.match(p.run('approve', 'frame', '--by', 'project-lead').out, /approve: Goal/);
});

test('three failed rounds end in a new way, and the entry page leads to what comes next', () => {
  const p = built(), w = 'WP-LOAN-02';
  assert.match(p.read('REQUIREMENTS.md'), /\*\*Next:\*\* \[.*\]\(docs\/packages\/WP-[\s\S]*?\[Work packages\]\(docs\/packages\/README\.md\)\n<!-- \/catalog/); assert.match(p.read('docs/packages/README.md'), /\*\*Next:\*\* \[.*WP-PHONE-01|\*\*Next:\*\* \[.*WP-LOAN-02/);
  p.edit(p.pkg(w), 'Status: ready\n- Round: 0', 'Status: rejected\n- Round: 3'); p.edit(p.pkg(w), '## Unchecked', '## Open defects\n\n- AC-LOAN-05 – zeigt fremde Namen\n\n## Unchecked');
  assert.match(p.run().out, /Something severe .*Set held.*never merge it/);
  p.edit(p.pkg(w), 'Status: rejected', 'Status: held'); p.edit(p.pkg(w), '## Unchecked', '## Held because\n\nDreimal fremde Namen, die Ursache ist unklar.\n\n## Unchecked');
  const r = clean(p); assert.match(block(r.out, 'NEXT'), /WP-LOAN-02\) is held.*Three rounds failed: settle the cause/); assert.match(p.run('--release').out, /WP-LOAN-02\) is not done/);
});

test('a promise cannot be weakened unseen: not by a footnote, not by its ID alone, not untranslated', () => {
  const p = project(), T = 'Gegenstände reservieren', REQ = 'REQUIREMENTS.md', f = path.join(p.dir, '..', `${path.basename(p.dir)}-s.md`);
  p.edit(LOAN, 'bekommt genau einer die', 'bekommt meistens einer die'); clean(p);
  const page = clean(p, 'ask', 'AC-LOAN-02').out, full = fs.readFileSync(p.message('AC-LOAN-02'), 'utf8');
  assert.match(page, /So far\}\}: .*\*\*genau\*\*.*\n.*In future\}\}: .*\*\*meistens\*\*/); assert.doesNotMatch(page, /\b(Given|When|Then|was|now)\b:?|AC-LOAN/, 'nothing but placeholders is English');
  const send = (text, ...who) => { fs.writeFileSync(f, text); return p.run('approve', ...who, '--by', 'project-lead', '--message', f); };
  assert.match(p.run('approve', 'AC-LOAN-02', '--by', 'project-lead', '--message', '').out, /needs the message/);
  assert.match(send(page, 'AC-LOAN-02').out, /places to fill in/);
  assert.match(send(full.replace('**genau** ', ''), 'AC-LOAN-02').out, /otherwise or not at all/, 'the old word must show');
  assert.match(send(`${full}\n${'Das klappt allerdings nicht immer, weil manches anders kommt. '.repeat(14)}`, 'AC-LOAN-02').out, /in no document/);
  assert.match(block(clean(p).out, 'NOT AGREED'), /FR-LOAN-01/); assert.equal(send(full, 'AC-LOAN-02').code, 0); assert.doesNotMatch(clean(p).out, /NOT AGREED/);
  // Their own words will do for a requirement, and stand beside it from then on. Never for the goal.
  p.commit(); p.edit(LOAN, 'meistens einer', 'nur einer'); clean(p, 'approve', 'AC-LOAN-02', '--by', 'project-lead', '--said', 'Nein, nur einer.');
  assert.match(p.read(LOAN), /Source: user \("Ich will.*", then "Nein, nur einer\."\)/); assert.doesNotMatch(clean(p).out, /NOT AGREED/);
  p.edit(REQ, 'Mitglieder wissen vor', 'Mitglieder wissen meist vor'); assert.match(p.run('approve', 'frame', T, '--by', 'project-lead', '--said', 'ja').out, /--said is for/);
});

test('what nobody said does not pass for their words, and what is severe later does not vanish', () => {
  const p = project(), REQ = 'REQUIREMENTS.md', NEW = 'docs/requirements/FR-LOAN-09.md', T = 'Verlängern';
  const later = (x) => p.edit(REQ, '- Nothing: diese Etappe hält das Ziel schon ganz.', x);
  later('- Verlängern (Ausleihe)'); assert.match(clean(p).out, /"Verlängern \(Ausleihe\)" under "Later" does not say what could do severe harm/);
  p.edit(REQ, '- Verlängern (Ausleihe)', '- Verlängern (Ausleihe)\n  - Severe: Wer schon reserviert hat, steht vor leerem Regal.'); clean(p); p.commit('first');
  // The next stage begins, the line is gone and nothing took its place.
  p.edit(REQ, /### Gegenstände reservieren\n[\s\S]*?(?=\n#### Subjects)/, `### ${T}\n\n- Topics: Ausleihe\n\nMitglieder verlängern.\n`);
  p.edit(REQ, /- Verlängern \(Ausleihe\)\n.*\n/, '- Mahnen (Ausleihe)\n');
  p.write(NEW, p.read(LIST).replaceAll('FR-LOAN-03', 'FR-LOAN-09').replaceAll('AC-LOAN-05', 'AC-LOAN-19').replace(/- Source.*\n- Approved.*\n/, '- Source: user\n').replace(/(?<=\n)- (Approved|Same).*\n/g, ''));
  let r = p.run(); assert.match(block(r.out, 'GONE FROM'), /Wer schon reserviert hat/); assert.match(block(r.out, 'TO FIX'), /FR-LOAN-09\) claims to come from the user, but not in which words/);
  p.edit(NEW, '- Source: user\n', '- Source: delegated\n'); assert.doesNotMatch(p.run().out, /claims to come/);
  assert.match(p.run('approve', T, '--by', 'project-lead').out, /cannot be approved yet[\s\S]*Mahnen/);
  p.edit(REQ, '- Mahnen (Ausleihe)', '- Mahnen (Ausleihe)\n  - Severe: Die Mahnung trifft den Falschen.');
  const page = p.run('ask', T).out; assert.match(page, /not solved yet\}\}:\n- Mahnen.*: Die Mahnung trifft den Falschen/); assert.match(page, /Decided for you\}\}:\n- /);
  p.run('approve', 'frame', T, '--by', 'project-lead'); assert.doesNotMatch(p.run().out, /GONE FROM/);
});

test('a known flaw stands where the same is built anew, elsewhere one sentence leads to the list', () => {
  const p = built(), w = 'WP-LOAN-02', rule = 'UI-STATE-01';
  p.edit(p.pkg(w), '## Unchecked', `## Known flaws\n\n- ${rule} – Seite springt beim Laden. Nobody loses anything.\n- ${rule} – Satz steht zu weit links. Nobody loses anything.\n\n## Unchecked`);
  p.finish(w); pack(p, 'WP-LOAN-07', { body: '## Criteria\n\n### AC-LOAN-02' }); pack(p, 'WP-LOAN-08', { body: '## Criteria\n\n### AC-LOAN-03' });
  const out = p.run().out, known = block(out, 'KNOWN FLAWS'); assert.match(known, /springt/); assert.match(known, /zu weit links/, 'two at the same rule are two');
  for (const id of ['WP-LOAN-07', 'WP-LOAN-08']) { const t = p.read(p.pkg(id)); assert.doesNotMatch(t, /springt/); assert.equal(t.match(/known flaws\]\(README\.md#known-flaws\)/g).length, 1, 'two flaws, one sentence'); }
  assert.match(p.read(LISTED), /## Known flaws/); assert.doesNotMatch(p.read(p.pkg(w)), /README\.md#known-flaws/, 'the finished package stays');
  pack(p, 'WP-LOAN-09', { needs: w, body: `## Renews\n\n### ${rule}\n\n## Check\n\nJede Seite öffnen.` }); p.run();
  const e = entryOf(p, 'WP-LOAN-09', rule); assert.match(e, /Known flaw in \[.*weigh it anew.*springt/); assert.match(e, /zu weit links/);
});

test('a second round is told what reads differently and what the fix touched, not everything', () => {
  const p = built(), w = 'WP-LOAN-02';
  p.git('switch', '-qc', `package/${w}`); p.set(w, 'ready', 'building'); clean(p); p.commit();
  p.edit(p.pkg(w), 'Status: building\n- Round: 0', 'Status: rejected\n- Round: 1');
  p.edit(p.pkg(w), '## Unchecked', '## Open defects\n\n- Violated: AC-LOAN-05. Freitag öffnen, die Seite ist leer.\n\n## Unchecked'); clean(p); p.commit('rejected');
  const then = p.git('rev-parse', 'HEAD').slice(0, 10);
  p.edit(p.pkg(w), /## Open defects[\s\S]*?(?=## Unchecked)/, '$&## Cause\n\nNur heute war bekannt.\n\n'); p.set(w, 'rejected', 'building');
  p.edit('DESIGN.md', /(### UI-STATE-01[\s\S]*?)(?=\n###|\n## )/, '$1\nAssumption: Ein Satz genügt.\n'); p.edit(p.pkg(w), 'Status: building\n- Round: 1', 'Status: review\n- Round: 2'); p.run(); p.commit('fixed');
  const out = p.run(w).out; assert.match(out, new RegExp(`git log -p --first-parent --no-merges ${then}\\.\\.`));
  assert.match(out, /Reads differently since then: nothing\./, 'an assumption makes no full acceptance'); assert.match(out, /New assumptions.*: UI-STATE-01\./);
});

test('a legal document in the wrong folder is named, and what is saved is complete', () => {
  const p = project(); p.write('docs/LEGAL.md', '# Legal\n\n### LEG-DATA-01 – Löschen\n\n- Applies to: everything\n- Source: given\n\nAuf Wunsch wird gelöscht.\n');
  assert.match(block(p.run().out, 'TO FIX'), /docs\/LEGAL\.md:1: Nobody reads this file here/);
  p.run('save', 'legal'); assert.equal(p.git('status', '--porcelain', '--', 'docs').trim(), '', 'nothing stays behind');
});

test('the page names a later function once, however much can go wrong there', () => {
  const p = project(), T = 'Gegenstände reservieren';
  p.edit('REQUIREMENTS.md', /(### Gegenstände reservieren\n[\s\S]*?)- Approved.*\n/, '$1');
  p.edit('REQUIREMENTS.md', '- Nothing: diese Etappe hält das Ziel schon ganz.', '- Mahnen: Wer zu spät ist, bekommt am Abend eine Erinnerung. (Ausleihe)\n  - Severe: Die Mahnung trifft den Falschen. Not yet: Es gibt keine.\n  - Severe: Niemand wird gemahnt. Not yet: Es gibt keine.');
  const page = p.run('ask', T).out; assert.match(page, /\n- Mahnen: Die Mahnung trifft den Falschen\. Niemand wird gemahnt\.\n/); assert.doesNotMatch(page, /bekommt am Abend/);
});

test('one approval for each stage, after all subjects', () => {
  const p = project(), REQ = 'REQUIREMENTS.md', T = 'Gegenstände reservieren';
  p.edit(REQ, new RegExp(`(### ${T}\\n[\\s\\S]*?)- Approved.*\\n`), '$1'); p.edit(REQ, /- Design: .*/, '- Design: open');
  for (const r of [p.run('ask', T), p.run('approve', T, '--by', 'project-lead', '--message', '')]) { assert.notEqual(r.code, 0); assert.match(r.out, /approved once, after all subjects\. Still open: Design/); }
  p.edit(REQ, '- Design: open', '- Design: done'); assert.equal(p.run('approve', T, '--by', 'project-lead').code, 0);
});

test('a smaller promise says what could save it, and the page shows that and every addition nobody said', () => {
  const p = project(), T = 'Gegenstände reservieren', REQ = 'REQUIREMENTS.md';
  p.edit(LIST, /(## Statement\n\n.*\n)/, '$1\nLess than asked: Die Liste zeigt nur diese Woche.\n');
  assert.match(block(clean2(p), 'TO FIX'), /gives less than asked and does not say what could save it/);
  p.edit(LIST, 'nur diese Woche.', 'nur diese Woche. Would take: ein Foto vom Regal.');
  p.edit(REQ, /(### CON-[\s\S]*?)- Source.*\n- Approved.*\n([^#]*)/, '$1- Source: user ("höchstens 50 Euro")\n$2Assumption: Das gilt ab dem zweiten Jahr.\n\n');
  const page = p.run('ask', T).out;
  assert.match(page, /Less than you asked for.*\n- Die Liste zeigt nur diese Woche\. \{\{Would take\}\}: ein Foto/); assert.match(page, /Nobody said this.*\n- Das gilt ab dem zweiten Jahr/); assert.match(page, /\{\{New\}\}: Laufende Kosten.*„höchstens 50 Euro“\n- Server und Dienste/);
});

test('a note about something difficult does not leave unnoticed', () => {
  const p = project(), REQ = 'REQUIREMENTS.md', later = '- Nothing: diese Etappe hält das Ziel schon ganz.';
  p.edit(REQ, later, '- Mahnen (Ausleihe)\n  - Severe: Die Mahnung trifft den Falschen.\n  - Severe: Wer nie zurückbringt, wird nicht bemerkt.'); p.run(); p.commit('plan');
  p.edit(REQ, '  - Severe: Wer nie zurückbringt, wird nicht bemerkt.\n', ''); p.edit(REQ, 'trifft den Falschen', 'trifft manchmal den Falschen');
  const r = p.once('save', 'shorter'); assert.notEqual(r.code, 0); assert.match(r.out, /nie zurückbringt/); assert.doesNotMatch(r.out, /Mahnung trifft/);
  assert.notEqual(p.run('save', 'shorter', '--now', 'AC-NONE-01').code, 0, 'an ID nobody knows holds nothing');
  const ok = p.run('save', 'shorter', '--now', 'AC-LOAN-04'); assert.equal(ok.code, 0, ok.out); assert.match(ok.out, /nie zurückbringt[\s\S]*Now: AC-LOAN-04 – Given Anna/, 'the note beside what holds it now');
  assert.doesNotMatch(p.run('save', 'again').out, /nie zurückbringt/);
});

test('a package holds what its wording measures against', () => {
  const p = project(), w = 'WP-LOAN-01';
  p.edit(LOAN, /(### AC-LOAN-02[\s\S]*?Then .*)/, '$1\nAnd es gelten dieselben Angaben wie in AC-LOAN-05'); p.run('approve', 'AC-LOAN-02', '--by', 'project-lead'); clean(p);
  const text = p.read(p.pkg(w)), at = text.indexOf('## Referred to'); assert.ok(at > text.indexOf('## Rules'));
  assert.match(text.slice(at), /Another package delivers[\s\S]*### AC-LOAN-05[\s\S]*Given /); assert.doesNotMatch(text.slice(at), /### AC-LOAN-02/);
  const before = text; clean(p); assert.equal(p.read(p.pkg(w)), before, 'stable');
});

test('a subject reads in one piece what it needs, without addresses, and looks up the rest', () => {
  const p = project(), read = (...a) => { const { out } = clean(p, 'read', ...a), f = out.match(/made for you: (\S+)/)?.[1]; return f ? fs.readFileSync(f, 'utf8') : out; };
  const all = read('review'), design = read('design');
  for (const t of [all, design]) { assert.doesNotMatch(t, /\]\(|\(seal|Approved:|catalog/); assert.match(t, /What weighs[\s\S]*Goal[\s\S]*Given /); }
  for (const r of ['AC-LOAN-02', 'UI-STATE-01', 'ADR-STORE-01']) assert.match(all, new RegExp(`#+ ${r} – .*\\n`));
  assert.match(all, /Source: user \("/); assert.match(design, /only their titles[\s\S]*- ADR-STORE-01 – /); assert.doesNotMatch(design, /### ADR-STORE-01/);
  assert.match(read('ADR-STORE-01'), /### ADR-STORE-01/); assert.match(p.run('read', 'nonsense').out, /no topic and no ID/);
  const one = p.read('REQUIREMENTS.md').match(/- Topics: ([^,\n]*)/)[1]; assert.ok(read('review', one).length <= all.length);
  p.write('docs/assets/preise.csv', 'a;b\n'); clean(p, 'save', 'material'); assert.match(p.git('show', '--name-only', 'HEAD'), /preise\.csv/);
  p.edit(p.pkg('WP-MAIL-01'), '## Question', '## Material\n\ndocs/assets/fehlt.csv\n\n## Question'); p.edit(p.pkg('WP-MAIL-01'), 'Status: ready', 'Status: done\n- Outcome: passed'); assert.match(p.run().out, /fehlt\.csv is not in the project/);
});
