// What the scripts must never do: publish or erase other people's work, record what nobody agreed to, release what is known to be broken.
// node --test tests/test_safety.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { block, built, project } from './project.mjs';

const LOAN = 'docs/requirements/FR-LOAN-01.md', REQ = 'REQUIREMENTS.md', T = 'Gegenstände reservieren';
const bare = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-remote-')); execFileSync('git', ['init', '-q', '--bare', d]); return d; };
const inRemote = (d, ...a) => execFileSync('git', a, { cwd: d, encoding: 'utf8' });
const all = () => { const p = built(); p.finish('WP-LOAN-02'); p.finish('WP-PHONE-01', '\n- Outcome: passed'); p.finish('WP-STAGE-01'); assert.equal(p.run('--release').code, 0); return p; };
const clarify = (p, id, body, needs = '') => p.write(p.pkg(id), `# ${id} – Probe ${id}\n\n- Kind: clarify\n- Status: ready\n- Round: 0\n${needs ? `- Needs: ${needs}\n` : ''}\n## Goal\n\nEtwas wissen.\n\n## Who\n\nJemand.\n\n## Passed when\n\nEs klappt.\n${body}`);

test('save takes only files of the specification and says which', () => {
  const p = project(); p.run(); p.commit();
  p.write('docs/guide.md', 'mein Entwurf'); p.write('docs/private/notes.md', 'privat');
  p.edit(REQ, '## Later', '## Later\n\n- Mahnungen verschicken');
  assert.match(p.run('save', 'Mahnungen').out, /In this save: REQUIREMENTS\.md\n/);
  assert.equal(p.git('log', '-1', '--name-only', '--format=').trim(), REQ);
  assert.match(p.git('status', '--porcelain', '--untracked-files=all'), /\?\? docs\/guide\.md[\s\S]*\?\? docs\/private\/notes\.md/);
});

test('save never pushes commits of other work, nor to another remote than the branch has', () => {
  const p = project(), one = bare(), two = bare(); p.run(); p.commit();
  p.git('remote', 'add', 'aaa', one); p.git('remote', 'add', 'origin', two); p.git('push', '-q', '-u', 'origin', 'main');
  p.git('switch', '-qc', 'feature/login'); p.write('src/secret.js', '1'); p.commit('half done');
  p.edit(REQ, '## Later', '## Later\n\n- Mahnungen verschicken');
  const r = p.run('save', 'Mahnungen'); assert.notEqual(r.code, 0); assert.match(r.out, /NOT PUSHED[\s\S]*half done[\s\S]*Ask the person/);
  p.git('push', '-q', 'aaa', 'feature/login'); p.edit(REQ, '- Mahnungen verschicken', '- Mahnungen senden');
  assert.match(p.run('save', 'Anders').out, /NOT PUSHED[\s\S]*half done/); p.git('push', '-q', 'aaa', '--delete', 'feature/login');
  assert.doesNotMatch(inRemote(two, 'branch') + inRemote(one, 'branch'), /feature/);
  p.git('push', '-q', '-u', 'origin', 'feature/login'); p.edit(REQ, '- Mahnungen senden', '- Mahnungen');
  assert.match(p.run('save', 'Kürzer').out, /Saved and pushed on branch feature\/login/);
  assert.match(inRemote(two, 'log', '--format=%s', 'feature/login'), /^Kürzer/); assert.equal(inRemote(one, 'branch').trim(), '');
});

test('a main branch called develop is protected as well', () => {
  const p = project(), d = bare(); p.run(); p.commit(); p.git('branch', '-m', 'main', 'develop'); p.git('remote', 'add', 'origin', d); p.git('push', '-q', '-u', 'origin', 'develop');
  p.edit(REQ, '## Later', '## Later\n\n- Mahnungen verschicken');
  assert.match(p.run('save', 'Mahnungen').out, /pushed on branch spec\/plan/);
});

test('whoever builds is recognised before the first commit, and told to move only the plan', () => {
  const p = built(); p.git('switch', '-qc', 'package/WP-LOAN-02'); p.set('WP-LOAN-02', 'ready', 'building');
  p.write('src/a.js', '1'); p.edit('ARCHITECTURE.md', 'Niemand löscht', 'Jeder löscht');
  assert.match(p.run('approve', 'ARC-DATA-01', '--by', 'delegated').out, /never by whoever builds/);
  const out = p.run('save', 'x').out; assert.match(out, /git stash push -u -- .*ARCHITECTURE\.md/); assert.doesNotMatch(out.match(/git stash push.*?, git switch/)[0], /WP-LOAN-02|src/);
});

test('what people write below a generated list stays, and a page of theirs is not replaced', () => {
  const p = project(); p.run();
  p.edit(REQ, '<!-- /catalog -->', '<!-- /catalog -->\n\nNicht vergessen: Der Vorstand will mitreden.');
  p.run(); p.run(); assert.equal(p.read(REQ).split('Der Vorstand will mitreden.').length, 2);
  p.write('docs/packages/README.md', '# Unsere Pakete\n\nVon Hand.\n');
  assert.match(p.run().out, /docs\/packages\/README\.md:1: This page is not from this script/); assert.equal(p.read('docs/packages/README.md'), '# Unsere Pakete\n\nVon Hand.\n');
});

test('their words for one criterion do not carry another change along', () => {
  const p = project();
  p.edit(LOAN, 'bekommt genau einer die', 'bekommt nur einer die'); p.edit(LOAN, 'höchstens drei Monate', 'höchstens zwei Monate');
  const r = p.run('approve', 'AC-LOAN-02', '--by', 'project-lead', '--said', 'Nur einer'); assert.notEqual(r.code, 0); assert.match(r.out, /more differs.*the statement|more differs.*AC-LOAN-0[13]/);
  assert.match(block(p.run().out, 'NOT AGREED'), /FR-LOAN-01/);
});

test('the title of an approved stage does not approve what came later unseen', () => {
  const p = project(), NEW = 'docs/requirements/FR-LOAN-09.md';
  p.write(NEW, p.read('docs/requirements/FR-LOAN-03.md').replaceAll('FR-LOAN-03', 'FR-LOAN-09').replace(/AC-LOAN-0(\d)/g, 'AC-LOAN-1$1').replace(/^- Approved.*\n/m, '').replace('– Liste für den Ladendienst', '– Zweite Liste'));
  const f = path.join(p.dir, 'seite.txt'); fs.writeFileSync(f, 'Passt alles?');
  const r = p.run('approve', T, '--by', 'project-lead', '--message', f); assert.notEqual(r.code, 0); assert.match(r.out, /otherwise or not at all/); assert.doesNotMatch(p.read(NEW), /Approved/);
  assert.match(p.run('ask', T).out, /Zweite Liste/); assert.equal(p.run('approve', T, '--by', 'project-lead').code, 0); assert.match(p.read(NEW), /Approved: project-lead/);
});

test('the first page shows all of what the goal is agreed with', () => {
  const p = project(); p.edit(REQ, /^- Approved.*\n/m, ''); p.edit(REQ, '## Constraints', 'Der Vorstand sieht alle Namen.\n\n## Constraints');
  assert.match(p.run('ask', 'frame').out, /Der Vorstand sieht alle Namen/);
});

test('a subject of somebody else is not approved with the stage, whatever its source', () => {
  for (const by of ['project-lead', 'delegated']) {
    const p = project(); p.edit(REQ, '- Legal: done', '- Legal: done, somebody else: lawyer');
    p.edit('LEGAL.md', '## Open questions', '### LEG-LOG-01 – Protokolle\n\n- Applies to: everything\n- Source: given (Auskunft)\n\nNach 30 Tagen gelöscht.\n\n## Open questions');
    assert.match(p.run('approve', T, '--by', by).out, /somebody else looks after them: .*LEG-LOG-01/); assert.doesNotMatch(p.read('LEGAL.md'), /LEG-LOG-01[\s\S]*?Approved/);
  }
});

test('an old approval is still found after many commits', () => {
  const p = project(); p.edit(LOAN, 'bekommt genau einer die', 'bekommt meistens einer die'); for (let i = 0; i < 105; i++) { fs.appendFileSync(path.join(p.dir, LOAN), ' '); p.git('commit', '-qam', `${i}`); }
  assert.match(p.run('ask', 'AC-LOAN-02').out, /\*\*genau\*\*/);
});

test('no release with something severe in a finished package, an unagreed goal or nothing planned', () => {
  const p = all(); p.edit(p.pkg('WP-LOAN-01'), '## Criteria', '## Not foreseen\n\n- Wer absagt, zahlt doppelt.\n\n## Criteria');
  const r = p.run('--release'); assert.equal(r.code, 1); assert.match(r.out, /something severe/);
  const q = all(); q.edit(REQ, 'Mitglieder wissen vor', 'Mitglieder wissen meist vor'); assert.match(q.run('--release').out, /DO NOT RELEASE[\s\S]*Goal and users/);
  const s = all(); s.edit(REQ, 'Verlängern, Mahnen', 'Mahnen'); assert.match(s.run('--release').out, /DO NOT RELEASE[\s\S]*is not approved as it stands/);
  const d = all(); d.edit('docs/decisions/ADR-STORE-01.md', /status: .*/, 'status: accepted pending review'); assert.match(d.run('--release').out, /DO NOT RELEASE[\s\S]*ADR-STORE-01\) has no valid status/);
  const o = all(); o.edit('SECURITY.md', '## Open questions', '## Open questions\n\n- OQ-LOGIN-01 – Wer sperrt ein Mitglied? Recommendation: der Ladendienst.'); assert.equal(o.run('--release').code, 0);
  o.edit('SECURITY.md', 'der Ladendienst.', 'der Ladendienst. (blocks: Mitglieder)'); assert.match(o.run('--release').out, /DO NOT RELEASE[\s\S]*Still open: .*OQ-LOGIN-01/);
  const e = project({ empty: true }); assert.equal(e.run('--release').code, 1);
});

test('no release after a failed trial of what is built', () => {
  const p = all(); clarify(p, 'WP-REAL-01', '', 'WP-LOAN-01'); p.finish('WP-REAL-01', '\n- Outcome: failed');
  const r = p.run('--release'); assert.equal(r.code, 1); assert.match(r.out, /what is built failed here/);
  const s = all(); clarify(s, 'WP-REAL-01', '', 'WP-LOAN-01'); s.finish('WP-REAL-01', '\n- Outcome: passed'); clarify(s, 'WP-REAL-02', '', 'WP-REAL-01'); s.finish('WP-REAL-02', '\n- Outcome: failed');
  assert.match(s.run('--release').out, /DO NOT RELEASE[\s\S]*what is built failed here/);
  const q = built(); q.finish('WP-LOAN-02'); q.finish('WP-PHONE-01', '\n- Outcome: failed'); q.finish('WP-STAGE-01');
  assert.match(block(q.run().out, 'OPEN'), /AC-LOAN-06\): built, but fails/); assert.equal(q.run('--release').code, 1);
});

test('a decision replaced by a narrower one leaves work where the old one was built', () => {
  const p = all(), OLD = 'docs/decisions/ADR-STORE-01.md', NEW = 'docs/decisions/ADR-STORE-02.md', old = p.read(OLD);
  p.write(NEW, old.replaceAll('ADR-STORE-01', 'ADR-STORE-02').replace(/- Applies to: .*/, '- Applies to: FR-MEMBER-01').replace(/- Approved: .*\n/, ''));
  p.edit(OLD, /status: .*/, 'status: superseded by ADR-STORE-02'); p.run(); p.run('approve', 'ADR-STORE-02', '--by', 'delegated');
  const out = p.run().out; assert.doesNotMatch(out, /no valid status/); assert.match(block(out, 'OPEN'), /ADR-STORE-01\): rule dropped, still built in, in .*WP-LOAN-01/);
  const q = project(); q.edit(OLD, /status: .*/, 'status: accepted pending review'); assert.match(q.run().out, /no valid status/);
});

test('who decides about data is not filled in beforehand', () => {
  const p = project(); p.write(p.pkg('WP-GONE-01'), '# WP-GONE-01 – Weg\n\n- Kind: remove\n- Status: ready\n- Round: 0\n\n## Goal\n\nWeg.\n\n## Not part of this package\n\nNothing is left out.\n\n## What stays\n\nRest.\n\n## Data\n\ndelete all old records; still waiting for project-lead\n\n## Check\n\nx\n');
  assert.match(p.run('WP-GONE-01').out, /what happens to existing data/); p.edit(p.pkg('WP-GONE-01'), 'still waiting for project-lead', 'nobody needs them. Decided by: project-lead'); assert.doesNotMatch(p.run('WP-GONE-01').out, /what happens to existing data/);
});

test('a risk counts as accepted only when it is', () => {
  const p = project(); p.edit('SECURITY.md', '## Open questions', '### SEC-RISK-01 – Link weitergegeben\n\n- Applies to: planning\n- Source: delegated\n\nEin weitergegebener Link meldet an.\n\n## Open questions'); p.run();
  assert.doesNotMatch(p.run('read', 'days', 'WP-LOAN-01').out, /Accepted risk: Link/); p.run('risk', 'SEC-RISK-01', '--by', 'project-lead', '--said', 'Ja'); assert.match(p.run('read', 'days', 'WP-LOAN-01').out, /Accepted risk: Link/);
});

test('an answer from outside holds up nobody, and a trial with a missing basis is not free', () => {
  const p = project(); p.edit(REQ, '- Legal: done', '- Legal: waiting – lawyer'); p.edit(REQ, '- Design: done', '- Design: open');
  assert.match(block(p.run().out, 'NEXT'), /Legal is waiting[\s\S]*Design, with spec-design/);
  clarify(p, 'WP-TRY-01', '', 'WP-NONE-09'); const r = p.run('WP-TRY-01'); assert.match(r.out, /WP-NONE-09, which does not exist/); assert.equal(r.code, 1);
});

test('the uninvolved reader sees whose words the goal comes from, and automation sees a stale file', () => {
  const p = project(); const o = p.run('read', 'review').out, t = /file whole/.test(o) ? fs.readFileSync(o.match(/: (\/\S+) \(/)[1], 'utf8') : o; assert.match(t, /## Goal\nSource: user/);
  p.run(); p.edit('docs/requirements/FR-LOAN-03.md', '– Liste für den Ladendienst', '– Packliste'); assert.equal(p.run('--check').code, 1);
  p.edit(REQ, '## Later', '## Later\n\n- Siehe [Plan](50%-plan.md)'); assert.match(p.run().out, /50%-plan\.md leads nowhere/);
});
