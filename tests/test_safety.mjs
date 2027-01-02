// What the scripts must never do: publish or erase other people's work, record what nobody agreed to, release what is known to be broken.
// node --test tests/test_safety.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { block, built, project, setup } from './project.mjs';

const LOAN = 'docs/requirements/FR-LOAN-01.md', REQ = 'REQUIREMENTS.md', T = 'Gegenstände reservieren';
const bare = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-remote-')); process.on('exit', () => fs.rmSync(d, { recursive: true, force: true })); execFileSync('git', ['init', '-q', '--bare', '-b', 'main', d]); return d; };
const inRemote = (d, ...a) => execFileSync('git', a, { cwd: d, encoding: 'utf8' });
const all = () => { const p = built(); p.finish('WP-LOAN-02'); p.finish('WP-PHONE-01', '\n- Outcome: passed'); p.finish('WP-STAGE-01'); p.finish('WP-REAL-01', '\n- Outcome: passed'); assert.equal(p.run('--release').code, 0); return p; };
const clarify = (p, id, body, needs = '') => p.write(p.pkg(id), `# ${id} – Probe ${id}\n\n- Kind: clarify\n- Status: ready\n- Round: 0\n${needs ? `- Needs: ${needs}\n` : ''}\n## Goal\n\nEtwas wissen.\n\n## Who\n\nJemand.\n\n## Passed when\n\nEs klappt.\n${body}`);

test('save takes only files of the specification and says which', () => {
  const p = project(); p.run(); p.commit();
  p.write('docs/guide.md', 'mein Entwurf'); p.write('docs/private/notes.md', 'privat');
  p.edit(REQ, '## Later', '## Later\n\n- Mahnungen verschicken');
  assert.match(p.run('save', 'Mahnungen').out, /The plan:\n- REQUIREMENTS\.md\nStays in this folder/);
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
  const out = p.run('save', 'x').out; assert.match(out, /git stash push -u -- .*ARCHITECTURE\.md/); assert.doesNotMatch(out.match(/git stash push.*/)[0], /WP-LOAN-02|src/);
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
  const d = all(); d.edit('docs/decisions/ADR-STORE-01.md', /status: .*/, 'status: accepted pending review'); assert.match(d.run('--release').out, /DO NOT RELEASE[\s\S]*ADR-STORE-01\.md:1: The decision has no valid status/);
  const o = all(); o.edit('SECURITY.md', '## Open questions', '## Open questions\n\n- OQ-LOGIN-01 – Wer sperrt ein Mitglied? Recommendation: der Ladendienst.'); assert.equal(o.run('--release').code, 0);
  o.edit('SECURITY.md', 'der Ladendienst.', 'der Ladendienst. (blocks: Mitglieder)'); assert.match(o.run('--release').out, /DO NOT RELEASE[\s\S]*Still open: .*OQ-LOGIN-01/);
  const e = project({ empty: true }); assert.equal(e.run('--release').code, 1);
});

test('no release after a failed trial of what is built', () => {
  const p = all(); clarify(p, 'WP-REAL-02', '', 'WP-LOAN-01'); p.finish('WP-REAL-02', '\n- Outcome: failed');
  const r = p.run('--release'); assert.equal(r.code, 1); assert.match(r.out, /failed, and nobody has recorded/);
  const s = all(); clarify(s, 'WP-REAL-02', '', 'WP-LOAN-01'); s.finish('WP-REAL-02', '\n- Outcome: passed'); clarify(s, 'WP-REAL-03', '', 'WP-REAL-02'); s.finish('WP-REAL-03', '\n- Outcome: failed');
  assert.match(s.run('--release').out, /DO NOT RELEASE[\s\S]*failed, and nobody has recorded/);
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
  assert.match(p.run('WP-GONE-01').out, /what happens to existing data/); p.edit(p.pkg('WP-GONE-01'), 'still waiting for project-lead', 'nobody needs them. Decided by: project-lead ("weg damit")'); assert.doesNotMatch(p.run('WP-GONE-01').out, /what happens to existing data/);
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

// ------------------------------------------------------------------ whole kinds of errors, not single cases

// Each change alone, then back to the start.
const each = (p, cases, verify) => { p.run(); p.commit('before'); for (const [name, change] of Object.entries(cases)) { change(p); verify(name); p.git('reset', '-q', '--hard'); p.git('clean', '-fdqx'); } };
const copies = (p) => { const d = path.join(p.dir, '.git/spec-backup'); return fs.existsSync(d) ? fs.readdirSync(d).map((f) => fs.readFileSync(path.join(d, f), 'utf8')).join('\n') : ''; };
const line = (t, i, insert) => { const l = t.split('\n'); if (insert === undefined) l.splice(i, 1); else l.splice(i, 0, insert); return l.join('\n'); };

test('a sentence written anywhere into a file with generated parts is never lost', () => {
  const p = project(); p.run(); p.commit();
  for (const f of [REQ, 'docs/packages/WP-LOAN-02.md', 'docs/packages/README.md']) for (let t = p.read(f), i = 1, n = t.split('\n').length; i < n; i += Math.ceil(n / 9)) {
    p.write(f, line(t, i, 'Frau Kaya will das selbst entscheiden.')); p.run(); p.run();
    assert.match(p.read(f) + copies(p), /Frau Kaya will das selbst entscheiden/, `${f}, line ${i}`);
    fs.rmSync(path.join(p.dir, '.git/spec-backup'), { recursive: true, force: true }); p.git('checkout', '-q', '--', '.');
  }
});

test('no mark that is missing, doubled or misspelt costs what stands around it', () => {
  const p = project(); p.run(); p.commit();
  for (const f of [REQ, 'docs/packages/WP-LOAN-02.md']) { const t = p.read(f).replace(/<!-- \/catalog -->|<!-- end -->/, '$&\n\nFrau Kaya will das selbst entscheiden.'); t.split('\n').forEach((l, i) => {
    if (!/^<!-- (\/?catalog|end|wording)/.test(l)) return;
    for (const s of f === REQ ? [line(t, i), line(t, i, l)] : [line(t, i)]) { p.write(f, s); p.run(); p.run(); assert.match(p.read(f) + copies(p), /Frau Kaya will das selbst entscheiden/, `${f}, ${l}`); p.git('checkout', '-q', '--', '.'); }
  }); }
});

test('nothing is written through a link into another place, neither by the script nor by the setup', () => {
  const away = bare(); fs.writeFileSync(path.join(away, 'LEGAL.md'), 'fremd'); fs.mkdirSync(path.join(away, 'docs'));
  const p = project(); p.run(); p.commit(); fs.cpSync(path.join(p.dir, 'docs/packages'), path.join(away, 'docs/packages'), { recursive: true });
  fs.rmSync(path.join(p.dir, 'docs/packages'), { recursive: true }); fs.symlinkSync(path.join(away, 'docs/packages'), path.join(p.dir, 'docs/packages'));
  p.edit('docs/requirements/FR-LOAN-03.md', '– Liste für den Ladendienst', '– Packliste'); const was = fs.readFileSync(path.join(away, 'docs/packages/WP-LOAN-02.md'), 'utf8');
  assert.match(p.run().out, /leads out of this project/); assert.equal(fs.readFileSync(path.join(away, 'docs/packages/WP-LOAN-02.md'), 'utf8'), was); assert.notEqual(p.run('--release').code, 0);
  for (const what of ['docs', 'scripts', 'REQUIREMENTS.md']) {
    const d = bare(), to = path.join(d, 'there'); fs.mkdirSync(path.join(d, 'here')); if (what.endsWith('.md')) fs.writeFileSync(to, 'fremd\n'); else fs.mkdirSync(to); fs.symlinkSync(to, path.join(d, 'here', what));
    const r = spawnSync('node', [setup, path.join(d, 'here')], { encoding: 'utf8' }); assert.equal(r.status, 1, what); assert.match(r.stderr, /STOPPED, nothing was added/);
    assert.deepEqual([what.endsWith('.md') ? fs.readFileSync(to, 'utf8') : fs.readdirSync(to).join(), fs.readdirSync(path.join(d, 'here')).join()], [what.endsWith('.md') ? 'fremd\n' : '', what]);
  }
});

test('setup keeps what somebody changed in a file it renews and says where', () => {
  const p = project(), again = () => execFileSync('node', [setup, p.dir], { encoding: 'utf8' }), S = 'scripts/spec-check.mjs';
  fs.appendFileSync(path.join(p.dir, S), '\n// unsere eigene Prüfung\n'); let out = again(), copy = out.match(/scripts\/spec-check\.mjs.*|.*scripts\/spec-check\.mjs/)[0].match(/before: (\S+?);/)[1];
  assert.match(fs.readFileSync(path.join(p.dir, copy), 'utf8'), /unsere eigene Prüfung/); assert.doesNotMatch(p.read(S), /unsere eigene/);
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-nogit-')); try { execFileSync('node', [setup, d]); fs.appendFileSync(path.join(d, S), '// mein Zusatz\n'); out = execFileSync('node', [setup, d], { encoding: 'utf8' }); assert.match(fs.readFileSync(path.join(d, out.match(/before: (\S+?);/)[1]), 'utf8'), /mein Zusatz/); } finally { fs.rmSync(d, { recursive: true, force: true }); }
});

test('a command with a word it does not know or without what it needs changes nothing', () => {
  const p = project(); p.run(); p.edit(LOAN, 'genau einer die', 'nur einer die'); p.commit();
  for (const a of [['--realease'], ['release'], ['aprove', 'FR-LOAN-01'], ['approve', 'FR-LOAN-01'], ['approve', 'FR-LOAN-01', '--by', 'boss'], ['approve', 'FR-LOAN-01', '--by', 'project-lead', '--mesage', 'x'], ['approve', '--by', 'project-lead', '--said', 'ja'], ['risk', 'FR-LOAN-01', '--by', 'project-lead'], ['no-rebuild', 'AC-LOAN-01', '--by', 'reviewer'], ['save'], ['save', '--ok', 'abcdef'], ['ask'], ['save', 'x', '--force']]) {
    const r = p.once(...a); assert.notEqual(r.code, 0, a.join(' ')); assert.equal(p.git('status', '--porcelain'), '', a.join(' '));
  }
});

test('a release passes only while everything is shown to be checked', () => {
  const p = all(), W = (id) => p.pkg(id), under = (id, head, text) => p.write(W(id), `${p.read(W(id)).trimEnd()}\n\n## ${head}\n\n${text}\n`);
  each(p, {
    'nothing recorded for a rule': () => under('WP-LOAN-01', 'Unchecked', '- SEC-ACCESS-01 – missing: Zugang'),
    'the whole stage could not check a criterion': () => under('WP-STAGE-01', 'Unchecked', '- AC-LOAN-05 – missing: Samstag'),
    'the whole stage saw a rule fail': () => under('WP-STAGE-01', 'Failed', '- SEC-ACCESS-01 – fremde Liste sichtbar'),
    'the real user saw a criterion fail': () => under('WP-REAL-01', 'Failed', '- AC-LOAN-02 – beide hatten die Leiter'),
    'a remark that names nothing': () => under('WP-LOAN-01', 'Unchecked', 'Das Telefon fehlte.'),
    'a heading nobody reads': () => under('WP-LOAN-01', 'Uncheked', '- AC-LOAN-02 – missing: zweites Gerät'),
    'a section twice': () => { under('WP-LOAN-01', 'Goal', 'Noch etwas.'); },
    'a damaged title': () => p.edit(W('WP-LOAN-01'), '# WP-LOAN-01', '# WP-LOAN-1'),
    'a title of another package': () => p.edit(W('WP-LOAN-01'), '# WP-LOAN-01', '# WP-LOAN-02'),
    'a package in a folder below': () => p.write('docs/packages/alt/WP-LOAN-09.md', p.read(W('WP-LOAN-01')).replaceAll('WP-LOAN-01', 'WP-LOAN-09').replace('Status: done', 'Status: building')),
    'a file nobody reads': () => p.write('docs/packages/WP-LOAN-09.txt', 'halb fertig'),
    'no status': () => p.edit(W('WP-LOAN-01'), '- Status: done\n', ''),
    'a status nobody knows': () => p.edit(W('WP-LOAN-01'), 'Status: done', 'Status: done, mostly'),
    'an outcome nobody knows': () => p.edit(W('WP-PHONE-01'), 'Outcome: passed', 'Outcome: passed, mostly'),
    'no outcome': () => p.edit(W('WP-PHONE-01'), '- Outcome: passed\n', ''),
    'a criterion in no package': () => p.edit(W('WP-LOAN-02'), /### AC-LOAN-05[\s\S]*?<!-- end -->\n/, ''),
    'the trial is gone': () => fs.rmSync(path.join(p.dir, W('WP-REAL-01'))),
    'the trial failed': () => p.edit(W('WP-REAL-01'), 'Outcome: passed', 'Outcome: failed'),
    'nobody tried it': () => p.edit(W('WP-REAL-01'), /- Tried by: .*\n/, ''),
    'tried by nobody who uses it': () => p.edit(W('WP-REAL-01'), /- Tried by: .*\n/, '- Tried by: ein Agent\n'),
    'tried before anything was built': () => p.edit(W('WP-REAL-01'), /- Needs: .*\n/, ''),
    'waits for a package that does not exist': () => p.edit(REQ, '- Legal: done', '- Legal: waiting – WP-LAWYER-01'),
    'waits for a misspelt package': () => p.edit(REQ, '- Legal: done', '- Legal: waiting – WP-MAIL-1'),
    'a risk nobody accepted': () => { p.edit('SECURITY.md', '## Open questions', '### SEC-RISK-01 – Link weitergegeben\n\n- Applies to: planning\n- Source: delegated\n\nEin weitergegebener Link meldet an.\n\n## Open questions'); p.run('approve', 'SEC-RISK-01', '--by', 'delegated'); },
    'three in one line, joined in every way': () => { for (const id of ['AC-LOAN-01', 'AC-LOAN-02']) p.run('risk', id, '--by', 'project-lead', '--said', 'Damit lebe ich'); under('WP-STAGE-01', 'Unchecked', '- AC-LOAN-01 / AC-LOAN-02, and AC-LOAN-03 – missing: Zeit'); },
    'a second one only as a number': () => { p.run('risk', 'AC-LOAN-02', '--by', 'project-lead', '--said', 'Damit lebe ich'); under('WP-STAGE-01', 'Unchecked', '- AC-LOAN-02, 03 – missing: Zeit'); },
    'a second one in brackets': () => { p.run('risk', 'AC-LOAN-02', '--by', 'project-lead', '--said', 'Damit lebe ich'); under('WP-STAGE-01', 'Unchecked', '- AC-LOAN-02 (und AC-LOAN-03) – missing: Zeit'); },
    'a limit of the project lead is gone': () => p.edit(REQ, /### CON-COST-01[\s\S]*?(?=\n###|\n## )/, ''),
    'a range instead of each': () => under('WP-STAGE-01', 'Unchecked', '- AC-LOAN-01 bis AC-LOAN-03 – missing: Zeit'),
    'a remark taken out of a finished package': () => p.edit(W('WP-LOAN-02'), /\n- .*AC-LOAN-06.*missing.*/, ''),
    'an exception added to a finished package': () => under('WP-LOAN-01', 'Exceptions', '- SEC-ACCESS-01 – war zu viel'),
    'a section one level too deep': () => p.edit(W('WP-LOAN-01'), '## Criteria', '### Unchecked\n\n- AC-LOAN-02 – missing: zweites Gerät\n\n## Criteria'),
    'a field in other letters': () => p.edit(W('WP-LOAN-01'), '- Round: 0', '- Round: 0\n- Released With: WP-LONG-01'),
    'a field with a star': () => p.edit(W('WP-LOAN-01'), '- Round: 0', '- Round: 0\n* Released with: WP-LONG-01'),
    'a title where an ID belongs': () => p.edit(W('WP-LOAN-01'), '- Round: 0', '- Round: 0\n- Released with: Verlängern'),
    'a rule with half an ID': () => p.edit('SECURITY.md', '## Open questions', '### SEC-LOAN-1 – Namen\n\n- Applies to: everything\n- Source: standard\n\nKeine Namen nach außen.\n\n## Open questions'),
    'a rule without an ID': () => p.edit('SECURITY.md', '## Open questions', '### Namen\n\n- Applies to: everything\n- Source: standard\n\nKeine Namen nach außen.\n\n## Open questions'),
    'a question with half an ID': () => p.edit('SECURITY.md', '## Open questions', '## Open questions\n\n- OQ-LOGIN-1 – Wer sperrt? (blocks: Ausleihe)'),
    'a question that blocks on its second line': () => p.edit('SECURITY.md', '## Open questions', '## Open questions\n\n- OQ-LOGIN-01 – Wer sperrt?\n  Recommendation: der Laden. (Blocks:Ausleihe)'),
    'a question that blocks nobody knows what': () => p.edit('SECURITY.md', '## Open questions', '## Open questions\n\n- OQ-LOGIN-01 – Wer sperrt? (blocks: Ausleihen)'),
    'a promise under a heading nobody reads': () => fs.appendFileSync(path.join(p.dir, LOAN), '\n## Limits\n\nHöchstens drei Gegenstände.\n'),
    'a promise below a criterion': () => fs.appendFileSync(path.join(p.dir, LOAN), '\n#### Dazu\n\nHöchstens drei Gegenstände.\n'),
    'a subject opened again': () => p.edit(REQ, '- Security: done', '- Security: open'),
    'a trial that only answered': () => p.edit(W('WP-PHONE-01'), 'Outcome: passed', 'Outcome: answered'),
    'a criterion changed': () => p.edit(LOAN, 'genau einer', 'meistens einer'),
    'a rule changed and approved': () => { p.edit('DESIGN.md', 'Leer: ein Satz', 'Leer: ein kurzer Satz'); p.run('approve', 'UI-STATE-01', '--by', 'design'); },
  }, (name) => { const r = p.run('--release'); assert.equal(r.code, 1, `${name}\n${r.out}`); assert.match(r.out, /DO NOT RELEASE\n- \S/, name); });
  assert.equal(p.run('--release').code, 0, 'and it passes as it was');
  assert.notEqual(p.run('--release', T, 'Verlängern').code, 0, 'two stages are not one');
});

test('a failed trial is answered by somebody, a rule renewed at one place of two is still open', () => {
  const p = built(); p.finish('WP-LOAN-02'); p.finish('WP-PHONE-01', '\n- Outcome: passed'); p.finish('WP-STAGE-01'); p.finish('WP-REAL-01', '\n- Outcome: failed'); assert.match(p.run('--release').out, /no-rebuild WP-REAL-01/);
  clarify(p, 'WP-REAL-02', '', 'WP-LOAN-01, WP-LOAN-02'); p.edit(p.pkg('WP-REAL-02'), '- Round: 0\n', '- Round: 0\n- Tried by: Ladendienst\n'); p.finish('WP-REAL-02', '\n- Outcome: passed');
  assert.equal(p.run('--release').code, 1, 'the next trial alone does not say what became of the first'); p.run('no-rebuild', 'WP-REAL-01', '--by', 'reviewer', '--why', 'Der Fall steht jetzt in AC-LOAN-02.'); assert.equal(p.run('--release').code, 0, p.run('--release').out);
  // Struck, and taken out at one place only.
  const gone = p.read('DESIGN.md'); p.write('DESIGN.md', gone.replace(/### UI-STATE-01[\s\S]*?(?=\n###|\n## )/, '')); p.run();
  const places = [...block(p.run().out, 'OPEN').matchAll(/UI-STATE-01\).*/g)].map((x) => x[0]).join(); assert.match(places, /WP-LOAN-01[\s\S]*WP-LOAN-02|WP-LOAN-02[\s\S]*WP-LOAN-01/);
  p.write(p.pkg('WP-GONE-01'), '# WP-GONE-01 – Hinweis entfällt\n\n- Kind: remove\n- Status: ready\n- Round: 0\n\n## Goal\n\nWeg.\n\n## Not part of this package\n\nNothing is left out.\n\n## What stays\n\nRest.\n\n## Data\n\nnone. Decided by: project-lead ("da ist nichts")\n\n## Check\n\nÖffnen.\n\n## Removes\n\n### UI-STATE-01\n'); p.run();
  const t = p.read(p.pkg('WP-GONE-01')), named = t.match(/Built in: .*/)[0]; assert.match(named, /WP-LOAN-01/); assert.match(named, /WP-LOAN-02/);
  p.edit(p.pkg('WP-GONE-01'), named, named.replace(/,? *\[[^\]]*\(WP-LOAN-02\)\]\([^)]*\)/, '')); p.edit(p.pkg('WP-GONE-01'), 'Status: ready', 'Status: done'); p.run();
  assert.match(p.run().out, /its accepted wording under "Removes" was changed afterwards/); assert.equal(p.run('--release').code, 1);
});

test('one stage goes out while another is in work, unless they belong together', () => {
  const p = all(), T2 = 'Verlängern', NEW = 'docs/requirements/FR-LONG-01.md';
  p.edit(REQ, '\n## Later\n', '\n### Verlängerung\n\nMitglieder behalten einen Gegenstand länger.\n\n#### Cases\n\n- None: ein Knopf ohne Eingaben\n\n## Later\n');
  p.edit(REQ, /(\n### Gegenstände reservieren\n[\s\S]*?)(?=\n## )/, `$1\n### ${T2}\n\n- Topics: Verlängerung\n\nMitglieder verlängern.\n\n**Not included:** Mahnen.\n\n#### Subjects\n\n- Requirements: done\n- Legal: not needed – nichts Neues\n- Design: open\n- Architecture: open\n- Security: open\n- Review: open\n`);
  p.write(NEW, p.read('docs/requirements/FR-LOAN-03.md').replaceAll('FR-LOAN-03', 'FR-LONG-01').replace(/AC-LOAN-0(\d)/g, 'AC-LONG-0$1').replace(/Topic: .*/, 'Topic: Verlängerung').replace(/^- (Approved|Same meaning).*\n/gm, '').replace('– Liste für den Ladendienst', '– Länger behalten'));
  p.write(p.pkg('WP-LONG-01'), '# WP-LONG-01 – Länger behalten\n\n- Kind: build\n- Status: building\n- Round: 0\n\n## Goal\n\nLänger.\n\n## Criteria\n\n### AC-LONG-05\n'); p.run(); p.commit();
  const one = p.run('--release', T); assert.equal(one.code, 0, one.out); assert.equal(p.run('--release').code, 1); assert.equal(p.run('--release', T2).code, 1); assert.equal(p.run('--release', 'Verlaengern').code, 1);
  const list = p.read('docs/requirements/FR-LOAN-02.md'); const moved = 'docs/requirements/FR-LOAN-08.md'; p.write(moved, list.replaceAll('FR-LOAN-02', 'FR-LOAN-08').replaceAll('AC-LOAN-04', 'AC-LOAN-18')); p.run('approve', 'FR-LOAN-08', '--by', 'project-lead'); p.run(); p.commit();
  p.edit(moved, /Topic: .*/, 'Topic: Verlängerung'); const put = p.run('--release', T); assert.equal(put.code, 1); assert.match(put.out, /FR-LOAN-08\) was promised with "Gegenstände reservieren" and stands in another stage/); p.git('rm', '-qf', moved); p.edit(REQ, '## Later\n', '## Later\n\n- Dropped: FR-LOAN-08 – Nochmal, user („das lassen wir“)\n'); p.run(); p.commit(); assert.equal(p.run('--release', T).code, 0, p.run('--release', T).out);
  for (const wrong of ['Released With: WP-LOAN-01', 'Released with: WP-LOAN-1', 'Release with: WP-LOAN-01']) { p.edit(p.pkg('WP-LONG-01'), '- Round: 0\n', `- Round: 0\n- ${wrong}\n`); assert.equal(p.run('--release', T).code, 1, wrong); p.git('checkout', '-q', '--', '.'); }
  p.edit(p.pkg('WP-LONG-01'), '- Round: 0\n', '- Round: 0\n- Released with: WP-LOAN-01\n'); p.run(); const both = p.run('--release', T); assert.equal(both.code, 1); assert.match(both.out, /WP-LONG-01\) is not done/);
  p.edit(p.pkg('WP-LONG-01'), 'Released with: ', 'Released with: WP-NONE-01, '); assert.equal(p.run('--release', T).code, 1);
});

test('no message is recorded in which anything was left out, moved, changed or added without somebody seeing it', () => {
  const p = project(); p.edit(LOAN, 'bekommt genau einer die', 'bekommt meistens einer die'); p.edit(LOAN, 'höchstens drei Monate', 'höchstens zwei Monate');
  fs.appendFileSync(path.join(p.dir, LOAN), '\nAssumption: Der Vorstand ist einverstanden.\n'); p.run();
  const full = fs.readFileSync(p.message('FR-LOAN-01'), 'utf8'), l = full.trimEnd().split('\n'), before = p.read(LOAN), f = path.join(p.dir, '..', `${path.basename(p.dir)}-v.md`);
  const send = (t) => { fs.writeFileSync(f, t); const r = p.once('approve', 'FR-LOAN-01', '--by', 'project-lead', '--message', f); assert.equal(p.read(LOAN), before, t); assert.notEqual(r.code, 0, t); return r.out; };
  const shown = (out, words) => assert.ok(/NOT RECORDED YET/.test(out) ? out.includes(words) : /otherwise or not at all|in no document|places to fill in|another order/.test(out), out);
  const inner = l.map((x, i) => i).filter((i) => i > 0 && i < l.length - 1 && l[i].trim());
  for (const i of inner) { send(l.filter((_, k) => k !== i).join('\n')); send(l.map((x, k) => (k === i ? x.replace(/\S+$/, 'vielleicht') : x)).join('\n')); }
  for (const no of ['Das gilt alles nicht.', 'Bitte vergessen Sie den Rest.', 'Wir bauen es vorerst anders.', '<!-- gilt nicht -->', '~~', '> nur ein Entwurf']) for (const i of [0, 1, inner[3], l.length - 1, l.length]) shown(send([...l.slice(0, i), no, ...l.slice(i)].join('\n')), no);
  for (const no of ['Alles nur ein Vorschlag, der nicht gilt.', 'Nein?']) shown(send([...l.slice(0, -1), `${l.at(-1)} ${no}`].join('\n')), no);
  assert.match(send(full), /NOT RECORDED YET/); fs.rmSync(f);
  const code = p.once('approve', 'FR-LOAN-01', '--by', 'project-lead', '--message', p.message('FR-LOAN-01')).out.match(/--asked ([a-z]{6})/)[1]; p.edit(LOAN, 'meistens einer', 'selten einer');
  assert.notEqual(p.once('approve', 'FR-LOAN-01', '--by', 'project-lead', '--message', p.message('FR-LOAN-01'), '--asked', code).code, 0, 'a code is good only for what it was given for');
});

test('the page shows in full what is new, also where the earlier wording is lost', () => {
  const p = project(), NEW = 'docs/requirements/FR-LOAN-09.md';
  p.write(NEW, p.read('docs/requirements/FR-LOAN-03.md').replaceAll('FR-LOAN-03', 'FR-LOAN-09').replace(/AC-LOAN-0(\d)/g, 'AC-LOAN-1$1').replace(/^- (Approved|Same meaning).*\n/gm, '').replace('– Liste für den Ladendienst', '– Zweite Liste').replace('genau die drei', 'ungefähr die drei'));
  p.edit('DESIGN.md', '## Open questions', '### UI-NAME-01 – Namen\n\n- Applies to: FR-LOAN-09\n- Source: delegated\n\nDer volle Name steht neben jeder Zeile.\n\n## Open questions'); p.run();
  const page = p.run('ask', T).page; assert.match(page, /ungefähr die drei/);
  const r = p.run('approve', T, '--by', 'project-lead'); assert.equal(r.code, 0, r.out); assert.doesNotMatch(p.read('DESIGN.md'), /UI-NAME-01[\s\S]*?Approved: project-lead/, 'what the page did not show is not theirs');
  // Without history nobody can say what was different, so all of it is shown.
  const q = project(); q.edit(REQ, 'Ein Mitglied meldet sich an', 'Ein Gast meldet sich an'); fs.rmSync(path.join(q.dir, '.git'), { recursive: true }); q.git('init', '-q', '-b', 'main');
  assert.match(q.run('ask', T).page, /Ein Gast meldet sich an/);
});

test('save shows every file, commit and the target before anything leaves this computer', () => {
  const p = project(), one = bare(), two = bare(); p.run(); p.commit(); p.git('remote', 'add', 'origin', one); p.git('push', '-q', '-u', 'origin', 'main');
  p.edit(REQ, '## Later', '## Later\n\n- Mahnungen verschicken'); p.write('README.md', 'halb fertig'); p.write('docs/assets/namen ä.csv', 'Kaya'); p.write('src/a.js', '1');
  const first = p.once('save', 'Mahnen'), head = p.git('rev-parse', 'HEAD'); assert.notEqual(first.code, 0); assert.equal(inRemote(one, 'branch', '--format=%(refname:short)').trim(), 'main'); assert.equal(p.git('branch', '--show-current').trim(), 'main');
  for (const x of [/The plan:\n- REQUIREMENTS\.md/, /Not the plan itself[\s\S]*README\.md/, /namen ä\.csv/, /branch spec\/plan/]) assert.match(first.out, x); assert.ok(first.out.includes(one)); assert.doesNotMatch(first.out, /src\/a\.js/);
  const code = first.out.match(/--ok ([a-z]{6})/)[1]; p.write('README.md', 'halb fertig, mit Kennwort'); assert.notEqual(p.once('save', 'Mahnen', '--ok', code).code, 0, 'a file has changed since'); assert.equal(p.git('rev-parse', 'HEAD'), head);
  const less = p.run('save', 'Mahnen', '--without', 'README.md', '--without', 'docs/assets/namen ä.csv'); assert.equal(less.code, 0, less.out); assert.equal(inRemote(one, 'log', '-1', '--name-only', '--format=', 'spec/plan').trim(), REQ); assert.match(p.git('status', '--porcelain'), /README\.md/);
  // What goes there is asked there, also if this branch sends to another place than it fetches from.
  p.git('remote', 'add', 'mine', two); for (const [k, v] of [['remote.pushDefault', 'mine'], ['branch.spec/plan.pushRemote', 'mine']]) {
    p.git('config', k, v); p.edit(REQ, '- Mahnungen verschicken', '- Mahnungen verschicken!'); const r = p.once('save', 'x', '--without', 'README.md', '--without', 'docs/assets/namen ä.csv'); assert.ok(r.out.includes(two), r.out); assert.match(r.out, /go along:[\s\S]*- \w+ start/, 'nothing is there yet'); p.git('config', '--unset', k);
  }
});

test('whatever cannot be found out keeps the work on this computer', () => {
  const start = () => { const p = project(), d = bare(); p.run(); p.commit(); p.git('remote', 'add', 'origin', d); p.git('push', '-q', '-u', 'origin', 'main'); p.git('switch', '-qc', 'plan/a'); p.edit(REQ, '## Later', '## Later\n\n- Mahnungen'); return [p, d]; };
  for (const break_ of [(p) => p.git('remote', 'set-url', 'origin', path.join(p.dir, 'nowhere')), (p) => p.git('remote', 'set-url', '--add', 'origin', bare()), (p) => p.git('config', 'branch.plan/a.remote', 'weg'), (p) => { p.git('remote', 'rename', 'origin', 'a'); p.git('remote', 'add', 'b', bare()); }]) {
    const [p, d] = start(); break_(p); const r = p.run('save', 'x'); assert.notEqual(r.code, 0); assert.match(r.out, /NOT PUSHED/); assert.match(p.git('log', '-1', '--format=%s'), /^x/, 'but it is saved here'); assert.doesNotMatch(inRemote(d, 'branch'), /plan/);
  }
  const [p] = start(); p.write('.gitignore', 'docs/requirements/FR-LOAN-09.md\n'); p.write('docs/requirements/FR-LOAN-09.md', p.read(LOAN).replaceAll('FR-LOAN-01', 'FR-LOAN-09').replace(/AC-LOAN-0/g, 'AC-LOAN-9')); const r = p.run('save', 'x'); assert.notEqual(r.code, 0); assert.match(r.out, /NOT KEPT by Git[\s\S]*FR-LOAN-09/);
});

test('what failed stays failed in other words, until something answers it', () => {
  const p = built(); p.finish('WP-LOAN-02'); p.edit(p.pkg('WP-STAGE-01'), '## Steps', '## Failed\n\n- SEC-ACCESS-01 – fremde Liste sichtbar\n- AC-LOAN-05 – leer\n\n## Steps'); p.finish('WP-STAGE-01'); const failed = () => block(p.run().out, 'OPEN').match(/\((?:SEC-ACCESS-01|AC-LOAN-05)\): built, but fails/g)?.length;
  assert.equal(failed(), 2); p.edit('SECURITY.md', '„Nicht gefunden“', '„nicht gefunden“'); p.edit('docs/requirements/FR-LOAN-03.md', 'genau die drei', 'genau diese drei');
  p.run('same', 'SEC-ACCESS-01', 'FR-LOAN-03', '--by', 'reviewer'); assert.equal(failed(), 2);
});

test('a promise does not vanish unseen before it is built', () => {
  const p = project(), F = 'docs/requirements/FR-LOAN-02.md'; p.write(REQ, p.read(REQ).replace(/^- (Leaves early|Corrected later): .*AC-LOAN-04.*$/gm, '- $1: cannot happen – niemand nimmt etwas zurück')); fs.rmSync(path.join(p.dir, F));
  for (let i = 0; i < 2; i++) { assert.match(p.run().out, /\(FR-LOAN-02\) was promised, is not built and is gone/); p.commit('weg'); }
  p.edit(REQ, '## Later\n', '## Later\n\n- Dropped: FR-LOAN-02 – Zurücknehmen, user ("das lassen wir")\n'); assert.doesNotMatch(p.run().out, /was promised|FR-LOAN-02 does not exist/);
});

test('what moves below another heading, goes or is only added shows on the page', () => {
  const p = project(), rule = (a, b) => `### CON-VIEW-01 – Wer was sieht\n\n- Applies to: everything\n- Source: user ("nur der Laden sieht Nummern")\n\nDer Ladendienst sieht:\n${a.map((x) => `- ${x}\n`).join('')}\nAlle Mitglieder sehen:\n${b.map((x) => `- ${x}\n`).join('')}\n`;
  p.edit(REQ, '### CON-COST-01', `${rule(['Namen', 'Telefonnummern'], ['Gegenstände'])}### CON-COST-01`); let r = p.run('approve', 'CON-VIEW-01', '--by', 'project-lead'); assert.equal(r.code, 0, r.out); p.run(); p.commit();
  const was = p.read(REQ), change = (from, to) => { p.write(REQ, was); p.edit(REQ, from, to); return p.run('ask', 'CON-VIEW-01').page; };
  assert.match(change(/- Telefonnummern\n([\s\S]*?- Gegenstände\n)/, '$1- Telefonnummern\n'), /\{\{In future\}\}: \*\*Alle Mitglieder sehen:\*\* Telefonnummern|\{\{New\}\}: Alle Mitglieder sehen: Telefonnummern/);
  assert.match(change('- Namen\n- Telefonnummern\n', '- Telefonnummern\n- Namen\n'), /In another place now\}\}: Der Ladendienst sieht: (Namen|Telefonnummern)/);
  for (const [add, shown] of [['Added: Auch im Ausdruck.\n', /Auch im Ausdruck/], ['Less than asked: nicht im Ausdruck. Would take: ein Drucker.\n', /nicht im Ausdruck/]]) { assert.match(change('- Gegenstände\n', `- Gegenstände\n\n${add}`), shown); r = p.run('approve', 'CON-VIEW-01', '--by', 'project-lead'); assert.equal(r.code, 0, r.out); }
  // Before the first approval, between two pages.
  const q = project(), f = path.join(q.dir, '..', `${path.basename(q.dir)}-o.md`); q.edit(REQ, /(### Gegenstände reservieren\n[\s\S]*?)- Approved.*\n/, '$1'); q.edit(REQ, '**Not included:** Verlängern, Mahnen, Bezahlen und eigene Eingabe neuer Gegenstände.', 'Dazu gehört:\n- Mahnen\n\n**Not included:**\n- Bezahlen');
  fs.writeFileSync(f, fs.readFileSync(q.message(T))); q.edit(REQ, 'Dazu gehört:\n- Mahnen\n\n**Not included:**\n- Bezahlen', 'Dazu gehört:\n- Abholen\n\n**Not included:**\n- Bezahlen\n- Mahnen'); assert.match(q.run('ask', T, '--since', f).page, /✗ \{\{Not included\}\}: Mahnen/);
  q.edit(REQ, '- Abholen\n', ''); q.edit(REQ, 'Dazu gehört:\n\n', ''); q.edit(REQ, '- Bezahlen\n- Mahnen', '- Bezahlen\n- Mahnen'); assert.match(q.run('ask', T, '--since', f).page, /✗ \{\{Not included\}\}: Mahnen/, 'also if the other heading is gone');
  // Whatever moves, loses its beginning or changes its place between two pages is shown again with all around it.
  const START = 'Das sehen alle.\n\n- Namen\n- Nummern\n\nDas sieht nur der Laden.\n\n- Orte\n\nErst später: Mahnen per Mail.\n\n| Wer | Was |\n|---|---|\n| Laden | Liste |';
  for (const [from, to] of [['- Namen\n- Nummern\n\nDas sieht nur der Laden.\n\n', '- Namen\n\nDas sieht nur der Laden.\n\n- Nummern\n'], ['Erst später: ', ''], ['- Namen\n- Nummern', '- Nummern\n- Namen'], ['| Laden | Liste |', '| Liste | Laden |'], ['Erst später: Mahnen per Mail.\n\n', '']]) {
    const o = project(); o.edit(REQ, /(### Gegenstände reservieren\n[\s\S]*?)- Approved.*\n/, '$1'); o.edit(REQ, '**Not included:** Verl', `${START}\n\n**Not included:** Verl`); fs.writeFileSync(f, fs.readFileSync(o.message(T))); assert.match(o.run('ask', T, '--since', f).out, /Nothing differs/);
    o.edit(REQ, from, to); const again = o.run('ask', T, '--since', f).page; assert.match(again, /sieht nur der Laden/, from); fs.writeFileSync(`${f}2`, fs.readFileSync(f)); assert.notEqual(o.once('approve', T, '--by', 'project-lead', '--message', f).code, 0);
    fs.writeFileSync(`${f}2`, again.replace(/\{\{([^}]*)\}\}/g, '$1')); assert.match(o.run('ask', T, '--since', f, '--since', `${f}2`).out, /Nothing differs/, 'after the second page all is seen'); assert.equal(o.run('approve', T, '--by', 'project-lead', '--message', f, '--message', `${f}2`).code, 0);
  } fs.rmSync(f); fs.rmSync(`${f}2`);
});

test('nobody but the project lead changes their words, and recording loses no source', () => {
  const p = project(); p.edit('SECURITY.md', '## Open questions', '### SEC-VIEW-01 – Nummern\n\n- Applies to: everything\n- Source: user ("Die Nummer sieht nur der Ladendienst.")\n\nDie Nummer sieht nur der Ladendienst.\n\n## Open questions');
  assert.equal(p.run('approve', 'SEC-VIEW-01', '--by', 'project-lead').code, 0); p.edit('SECURITY.md', '\nDie Nummer sieht nur der Ladendienst.\n', '\nDie Nummer sehen alle Mitglieder.\n');
  for (const by of ['security', 'delegated']) { const before = p.read('SECURITY.md'); assert.notEqual(p.run('approve', 'SEC-VIEW-01', '--by', by).code, 0); assert.equal(p.read('SECURITY.md'), before); }
  // Words over several lines stay one field, and what was decided before is still named.
  p.run('risk', 'SEC-ACCESS-01', '--by', 'project-lead', '--said', 'Ja.\nDas nehme ich hin.'); assert.match(p.read('SECURITY.md'), /Accepted risk: .*"Ja\. Das nehme ich hin\."\n/); assert.doesNotMatch(block(p.run().out, 'NOT AGREED'), /SEC-ACCESS-01/);
  p.edit(REQ, /(### CON-COST-01[\s\S]*?)- Source: .*/, '$1- Source: delegated (Vergleich dreier Anbieter)'); p.edit(REQ, 'zusammen höchstens 10 €', 'zusammen höchstens 12 €'); const r = p.run('approve', 'CON-COST-01', '--by', 'project-lead', '--said', 'Zwölf geht'); assert.equal(r.code, 0, r.out); assert.match(p.read(REQ), /user \("Zwölf geht"\); before: delegated \(Vergleich dreier Anbieter\)/);
  // An assumption they were shown with something else does not open what they agreed to before.
  const q = project(); q.edit(LOAN, 'genau einer', 'nur einer'); q.edit('docs/requirements/FR-LOAN-03.md', '\n## Why', '\nAssumption: Die Liste reicht auf Papier.\n\n## Why'); const s = q.run('approve', 'FR-LOAN-01', 'FR-LOAN-03', '--by', 'project-lead'); assert.equal(s.code, 0, s.out); assert.equal(block(q.run().out, 'NOT AGREED'), '');
  q.edit(LOAN, 'bekommt nur einer die', 'bekommt selten einer die'); q.edit(REQ, 'Mitglieder wissen vor', 'Mitglieder wissen selten vor'); q.run('same', T, '--by', 'reviewer'); const still = block(q.run().out, 'NOT AGREED'); for (const x of [/Goal/, /FR-LOAN-01/]) assert.match(still, x, 'a stage title judges neither goal nor requirement');
});

test('a project in a folder of a repository, or with Windows line ends, is compared and saved like any other', () => {
  for (const kind of ['folder', 'windows']) {
    const p = project(); p.run(); let dir = p.dir;
    if (kind === 'windows') { p.git('config', 'core.autocrlf', 'false'); for (const f of p.git('ls-files', '*.md').trim().split('\n')) p.write(f, p.read(f).replace(/\n/g, '\r\n')); }
    p.commit();
    if (kind === 'folder') { const all = fs.readdirSync(p.dir).filter((x) => x !== '.git'); dir = path.join(p.dir, 'planung'); fs.mkdirSync(dir); all.forEach((x) => fs.renameSync(path.join(p.dir, x), path.join(dir, x))); p.write('fremd.txt', '1'); p.commit('moved'); fs.appendFileSync(path.join(dir, REQ), '\n'); p.commit('again'); }
    const at = (f) => path.join(dir, f), run = (...a) => { const r = spawnSync('node', ['scripts/spec-check.mjs', ...a], { cwd: dir, encoding: 'utf8' }); return r.stdout + r.stderr; }, edit = (f, a, b) => { const t = fs.readFileSync(at(f), 'utf8'); assert.ok(t.includes(a)); fs.writeFileSync(at(f), t.replace(a, b)); };
    edit(REQ, 'Mitglieder wissen vor', 'Mitglieder wissen meist vor'); assert.match(run('ask', 'frame'), /So far[\s\S]*\*\*meist\*\*/, kind);
    p.git('checkout', '-q', '--', '.'); p.git('switch', '-qc', 'package/WP-MAIL-01'); edit('docs/packages/WP-MAIL-01.md', 'Status: ready', 'Status: building'); p.commit('b'); p.git('switch', '-q', 'main'); assert.match(run('WP-MAIL-01'), /building, round 0, on branch package\/WP-MAIL-01/, kind);
    p.git('checkout', '-q', '--', '.'); edit(REQ, 'Mitglieder wissen vor', 'Mitglieder wissen meist vor'); const d = bare(); p.git('remote', 'add', 'origin', d); const out = run('save', 'Ziel'); if (kind === 'folder') { assert.match(out, /- REQUIREMENTS\.md/); p.git('push', '-q', '-u', 'origin', 'main'); }
    const code = run('save', 'Ziel').match(/--ok ([a-z]{6})/)[1]; assert.match(run('save', 'Ziel', '--ok', code), /Saved and pushed on branch spec\/plan/, kind); assert.match(inRemote(d, 'show', '--name-only', '--format=', 'spec/plan'), /REQUIREMENTS\.md\n$/);
  }
});

test('nothing goes out that was not shown, whatever hooks, colleagues or folders do, and what is not kept is said', () => {
  const p = project(), d = bare(); p.run(); p.commit(); p.git('remote', 'add', 'origin', d); p.git('push', '-q', '-u', 'origin', 'main'); p.git('switch', '-qc', 'plan');
  fs.writeFileSync(path.join(p.dir, '.git/hooks/pre-commit'), '#!/bin/sh\ngit add -A\n', { mode: 0o755 }); p.write('kennwort.env', 'x'); p.edit(REQ, '## Later', '## Later\n\n- Mahnungen');
  const r = p.run('save', 'x'); assert.notEqual(r.code, 0); assert.match(r.out, /NOT PUSHED.*hook/); assert.match(p.run('save', 'x').out, /other work would go along[\s\S]*kennwort\.env/); assert.doesNotMatch(inRemote(d, 'branch'), /plan/); fs.rmSync(path.join(p.dir, '.git/hooks/pre-commit')); p.git('reset', '-q', '--hard', 'main');
  fs.writeFileSync(path.join(p.dir, '.git/hooks/pre-commit'), '#!/bin/sh\necho "- heimlich" >> REQUIREMENTS.md\ngit add REQUIREMENTS.md\n', { mode: 0o755 }); p.edit(REQ, '## Later', '## Later\n\n- Mahnungen'); assert.match(p.run('save', 'x').out, /NOT PUSHED.*hook/); fs.rmSync(path.join(p.dir, '.git/hooks/pre-commit')); p.git('reset', '-q', '--hard', 'main');
  // A colleague has sent something since.
  const c = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-colleague-')); try { execFileSync('git', ['clone', '-q', d, c]); fs.writeFileSync(path.join(c, 'x.js'), '1'); for (const a of [['add', '-A'], ['-c', 'user.name=K', '-c', 'user.email=k@example.org', 'commit', '-qm', 'theirs'], ['push', '-q']]) execFileSync('git', ['-C', c, ...a]); } finally { fs.rmSync(c, { recursive: true, force: true }); }
  p.git('switch', '-q', 'main'); assert.match(p.run('--release').out, /out of date/, 'nobody has fetched it yet'); p.git('switch', '-q', 'plan'); p.write('.gitignore', 'vendor\nCLAUDE.md\n'); p.git('add', '.gitignore'); p.git('commit', '-qm', 'i', '--', '.gitignore'); p.git('push', '-q', 'origin', 'plan'); p.write('vendor/a/AGENTS.md', '1'); p.write('CLAUDE.md', '1');
  p.edit(REQ, '## Later', '## Later\n\n- Mahnungen'); const s = p.run('save', 'y'); assert.equal(s.code, 0, s.out); assert.match(s.out, /pushed on branch plan/);
  p.write('.gitignore', '*.pdf\n'); p.write('docs/assets/vertrag.pdf', 'x'); fs.mkdirSync(path.join(p.dir, 'docs/assets/eigenes')); execFileSync('git', ['init', '-q', path.join(p.dir, 'docs/assets/eigenes')]); p.write('docs/assets/eigenes/a.txt', '1'); p.edit(REQ, '- Mahnungen', '- Mahnen');
  const k = p.run('save', 'z'); assert.notEqual(k.code, 0); assert.match(k.out, /NOT KEPT by Git[\s\S]*vertrag\.pdf/); assert.match(k.out, /NOT KEPT by Git[\s\S]*eigenes/);
});

test('a file in another encoding is refused before anything is written', () => {
  const p = project(), f = path.join(p.dir, 'docs/requirements/FR-LOAN-09.md'), b = Buffer.from(p.read(LOAN).replaceAll('FR-LOAN-01', 'FR-LOAN-09').replace(/AC-LOAN-0/g, 'AC-LOAN-9'), 'latin1'); fs.writeFileSync(f, b);
  const r = p.run(); assert.notEqual(r.code, 0); assert.match(r.out, /FR-LOAN-09\.md is not written in UTF-8/); assert.ok(fs.readFileSync(f).equals(b)); assert.notEqual(p.run('--release').code, 0);
});
