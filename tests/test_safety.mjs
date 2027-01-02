// What the scripts must never do: publish or erase other people's work, record what nobody agreed to, release what is known to be broken.
// node --test tests/test_safety.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { block, built, finished as all, project, setup } from './project.mjs';

const LOAN = 'docs/requirements/FR-LOAN-01.md', REQ = 'REQUIREMENTS.md', T = 'Gegenstände reservieren';
const bare = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-remote-')); process.on('exit', () => fs.rmSync(d, { recursive: true, force: true })); execFileSync('git', ['init', '-q', '--bare', '-b', 'main', d]); return d; };
const inRemote = (d, ...a) => execFileSync('git', a, { cwd: d, encoding: 'utf8' });
const clarify = (p, id, body, needs = '') => p.write(p.pkg(id), `# ${id} – Probe ${id}\n\n- Kind: clarify\n- Status: ready\n- Round: 0\n${needs ? `- Needs: ${needs}\n` : ''}\n## Goal\n\nEtwas wissen.\n\n## Who\n\nJemand.\n\n## Passed when\n\nEs klappt.\n${body}`);

test('save takes only files of the specification and says which', () => {
  const p = project(); p.run(); p.commit();
  p.write('docs/guide.md', 'mein Entwurf'); p.write('docs/private/notes.md', 'privat');
  p.edit(REQ, '## Later', '## Later\n\n- Mahnungen verschicken');
  assert.match(p.run('save', 'Mahnungen').out, /In the commit:\n- M\tREQUIREMENTS\.md\n/);
  assert.equal(p.git('log', '-1', '--name-only', '--format=').trim(), REQ);
  assert.match(p.git('status', '--porcelain', '--untracked-files=all'), /\?\? docs\/guide\.md[\s\S]*\?\? docs\/private\/notes\.md/);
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
  assert.match(p.run().out, /docs\/packages\/README\.md:1: This overview is not refreshed, because "# Unsere Pakete" is not from this script/); assert.equal(p.read('docs/packages/README.md'), '# Unsere Pakete\n\nVon Hand.\n');
});

test('the title of an approved stage does not approve what came later unseen', () => {
  const p = project(), NEW = 'docs/requirements/FR-LOAN-09.md';
  p.write(NEW, p.read('docs/requirements/FR-LOAN-03.md').replaceAll('FR-LOAN-03', 'FR-LOAN-09').replace(/AC-LOAN-0(\d)/g, 'AC-LOAN-1$1').replace(/^- Approved.*\n/m, '').replace('– Liste für den Ladendienst', '– Zweite Liste'));
  const r = p.once('approve', T, '--by', 'project-lead'); assert.notEqual(r.code, 0); assert.match(r.out, /NOT RECORDED/); assert.doesNotMatch(p.read(NEW), /Approved/);
  assert.match(p.ask(T).page, /Zweite Liste/); assert.equal(p.run('approve', T, '--by', 'project-lead').code, 0); assert.match(p.read(NEW), /Approved: project-lead/);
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
  assert.match(p.ask('AC-LOAN-02').page, /\*\*genau\*\*/);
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
const each = (p, cases, verify) => { p.run(); p.commit('before'); const start = p.git('rev-parse', 'HEAD').trim(); for (const [name, change] of Object.entries(cases)) { change(p); verify(name); p.git('reset', '-q', '--hard', start); p.git('clean', '-fdqx'); for (const k of ['branch.main.remote', 'branch.main.merge']) try { p.git('config', '--unset', k); } catch { /* not set */ } if (p.git('remote')) p.git('remote', 'remove', 'origin'); } };
const line = (t, i, insert) => { const l = t.split('\n'); if (insert === undefined) l.splice(i, 1); else l.splice(i, 0, insert); return l.join('\n'); };

test('a sentence written anywhere into a file with generated parts is never lost', () => {
  const p = project(); p.run(); p.commit();
  for (const f of [REQ, 'docs/packages/WP-LOAN-02.md', 'docs/packages/README.md']) for (let t = p.read(f), i = 1, n = t.split('\n').length; i < n; i += Math.ceil(n / 9)) {
    p.write(f, line(t, i, 'Frau Kaya will das selbst entscheiden.')); p.run(); p.run();
    assert.match(p.read(f), /Frau Kaya will das selbst entscheiden/, `${f}, line ${i}`);
    p.git('checkout', '-q', '--', '.');
  }
});

test('no mark that is missing, doubled or misspelt costs what stands around it', () => {
  const p = project(); p.run(); p.commit();
  for (const f of [REQ, 'docs/packages/WP-LOAN-02.md']) { const t = p.read(f).replace(/<!-- \/catalog -->|<!-- end -->/, '$&\n\nFrau Kaya will das selbst entscheiden.'); t.split('\n').forEach((l, i) => {
    if (!/^<!-- (\/?catalog|end|wording)/.test(l)) return;
    for (const s of f === REQ ? [line(t, i), line(t, i, l)] : [line(t, i)]) { p.write(f, s); p.run(); p.run(); assert.match(p.read(f), /Frau Kaya will das selbst entscheiden/, `${f}, ${l}`); p.git('checkout', '-q', '--', '.'); }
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

test('setup renews what nobody has changed, leaves the rest as it is and says so', () => {
  const p = project(), again = () => spawnSync('node', [setup, p.dir], { encoding: 'utf8' }), S = 'scripts/spec-check.mjs', R = 'docs/PLANNING_RULES.md';
  const seal = (t) => createHash('sha256').update(t.replace(/\r\n/g, '\n').trimEnd()).digest('hex').slice(0, 12), now = p.read(S);
  let r = again(); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /^kept scripts\/spec-check\.mjs/m);
  // An older version as setup left it, also with other line ends.
  const old = '// Checks and refreshes the specification without AI, old version\r\n'; p.write(S, `${old}// sealed ${seal(old)}\r\n`); r = again(); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /^renewed scripts/m); assert.equal(p.read(S), now);
  for (const [f, change] of [[S, () => fs.appendFileSync(path.join(p.dir, S), '// unsere eigene Prüfung\n')], [S, () => p.write(S, old)], [R, () => p.edit(R, '## Talk', '## Old talk')]]) {
    const was = p.read(f); change(); const mine = p.read(f); r = again(); assert.equal(r.status, 1); assert.match(r.stderr, new RegExp(`NOT RENEWED[\\s\\S]*${path.basename(f)}\\. The newer version: \\S+`)); assert.equal(p.read(f), mine); p.write(f, was);
  }
  // What the message says works: the part emptied between its marks is filled again, their own text below stays.
  const good = p.read(R); p.write(R, `${good.replace(/(<!-- planning-rules.*-->)[\s\S]*(<!-- \/planning-rules.*-->)/, '$1\n$2').replace(/ sealed [0-9a-f]{12}/, '')}Eigenes.\n`); r = again(); assert.equal(r.status, 0, r.stderr); assert.equal(p.read(R), `${good}Eigenes.\n`); p.write(R, good);
  p.edit(R, '<!-- /planning-rules', 'x\n<!-- /planning-rules'); p.write(R, `${p.read(R).replace(/<!-- planning-rules[\s\S]*<!-- \/planning-rules.*-->/, '')}Eigenes.\n`); assert.equal(again().status, 1, 'without its marks it is not ours');
});

test('a command with a word it does not know or without what it needs changes nothing', () => {
  const p = project(); p.run(); p.edit(LOAN, 'genau einer die', 'nur einer die'); p.commit();
  for (const a of [['--realease'], ['--check', 'release'], ['--check', '-release'], ['release'], ['aprove', 'FR-LOAN-01'], ['approve', 'FR-LOAN-01'], ['approve', 'FR-LOAN-01', '--by', 'boss'], ['approve', 'FR-LOAN-01', '--by', 'project-lead', '--mesage', 'x'], ['approve', '--by', 'project-lead', '--said', 'ja'], ['risk', 'FR-LOAN-01', '--by', 'project-lead'], ['no-rebuild', 'AC-LOAN-01', '--by', 'reviewer'], ['save'], ['save', '--ok', 'abcdef'], ['save', 'x', 'y'], ['save', 'x', '--without'], ['save', 'x', '--without', 'nichts.md'], ['ask'], ['save', 'x', '--force'], ['--release', 'Gegenstände reservieren'], ['approve', 'FR-LOAN-01', '--by', 'project-lead', '--page', 'abcdef'], ['approve', 'FR-LOAN-01', '--by', 'project-lead', '--page'], ['approve', 'FR-LOAN-01', '--by', 'delegated', '--said', 'ja']]) {
    const r = p.once(...a); assert.notEqual(r.code, 0, a.join(' ')); assert.equal(p.git('status', '--porcelain'), '', a.join(' '));
  }
});

test('a finished package is not held against what has other names by now', () => {
  const p = all(); p.write(REQ, p.read(REQ).replace(/(<!-- catalog -->)[\s\S]*?(<!-- \/catalog -->)/g, '$1\n$2').replaceAll('Ladendienst', 'Thekendienst')); p.run(); p.run('approve', 'frame', T, '--by', 'project-lead'); const r = p.run('--release'); assert.doesNotMatch(r.out, /WP-REAL-01\)? .*Tried by|no user/i); assert.equal(r.code, 0, r.out);
});

test('a removal is released only after its data is decided and somebody has tried what is left', () => {
  const p = all(), W = 'WP-GONE-01', body = (data) => `# ${W} – Hinweis entfällt\n\n- Kind: remove\n- Status: ready\n- Round: 0\n\n## Goal\n\nWeg.\n\n## Not part of this package\n\nNothing is left out.\n\n## What stays\n\nRest.\n\n## Data\n\n${data}\n\n## Check\n\nÖffnen.\n\n## Removes\n\n### UI-STATE-01\n`;
  p.write('DESIGN.md', p.read('DESIGN.md').replace(/### UI-STATE-01[\s\S]*?(?=\n###|\n## )/, '')); p.write(p.pkg(W), body('delete old records. Decided by: project-lead (pending confirmation)')); p.finish(W);
  assert.match(p.run('--release').out, /what happens to existing data/); p.edit(p.pkg(W), 'project-lead (pending confirmation)', 'project-lead ("weg damit")'); p.run(); assert.equal(p.run('--release').code, 0, p.run('--release').out);
  p.edit(p.pkg('WP-REAL-01'), /- Needs: .*/, `- Needs: ${W}`); p.accept(); assert.equal(p.run('--release').code, 0, 'a trial of what is left counts as well');
});

// What a release must not pass with. Each alone, from a state in which it passes.
const holds = (cases) => {
  const p = all(), W = (id) => p.pkg(id), under = (id, head, text) => p.write(W(id), `${p.read(W(id)).trimEnd()}\n\n## ${head}\n\n${text}\n`);
  // As if it had been accepted that way, so that the seal of its results is not what stops it.
  each(p, cases(p, W, under), (name) => { p.accept(); const r = p.run('--release'); assert.equal(r.code, 1, `${name}\n${r.out}`); assert.match(r.out, /DO NOT RELEASE\n- \S/, name); });
  const r = p.run('--release'); assert.equal(r.code, 0, 'and it passes as it was'); assert.match(r.out, /read only those, not the product.*a person decides\.\nTried by: Ladendienst, in .*WP-REAL-01.*\nRoles without a trial of their own: Mitglied\. .*\nRules no package has checked: .*CON-COST-01/);
};
test('a release passes only while everything is shown to be checked, part 1', () => holds((p, W, under) => ({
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
})));

test('a release passes only while everything is shown to be checked, part 2', () => holds((p, W, under) => ({
    'the trial is gone': () => fs.rmSync(path.join(p.dir, W('WP-REAL-01'))),
    'the trial failed': () => p.edit(W('WP-REAL-01'), 'Outcome: passed', 'Outcome: failed'),
    'nobody tried it': () => p.edit(W('WP-REAL-01'), /- Tried by: .*\n/, ''),
    'tried before anything was built': () => p.edit(W('WP-REAL-01'), /- Needs: .*\n/, ''),
    'waits for a package that does not exist': () => p.edit(REQ, '- Legal: done', '- Legal: waiting – WP-LAWYER-01'),
    'waits for a misspelt package': () => p.edit(REQ, '- Legal: done', '- Legal: waiting – WP-MAIL-1'),
    'a risk nobody accepted': () => { p.edit('SECURITY.md', '## Open questions', '### SEC-RISK-01 – Link weitergegeben\n\n- Applies to: planning\n- Source: delegated\n\nEin weitergegebener Link meldet an.\n\n## Open questions'); p.run('approve', 'SEC-RISK-01', '--by', 'delegated'); },
    'three in one line, joined in every way': () => { for (const id of ['AC-LOAN-01', 'AC-LOAN-02']) p.run('risk', id, '--by', 'project-lead', '--said', 'Damit lebe ich'); under('WP-STAGE-01', 'Unchecked', '- AC-LOAN-01 / AC-LOAN-02, and AC-LOAN-03 – missing: Zeit'); },
    'a second one only as a number': () => { p.run('risk', 'AC-LOAN-02', '--by', 'project-lead', '--said', 'Damit lebe ich'); under('WP-STAGE-01', 'Unchecked', '- AC-LOAN-02, 03 – missing: Zeit'); },
    'a second one in brackets': () => { p.run('risk', 'AC-LOAN-02', '--by', 'project-lead', '--said', 'Damit lebe ich'); under('WP-STAGE-01', 'Unchecked', '- AC-LOAN-02 (und AC-LOAN-03) – missing: Zeit'); },
    'a limit of the project lead is gone': () => p.edit(REQ, /### CON-COST-01[\s\S]*?(?=\n###|\n## )/, ''),
    'a range instead of each': () => under('WP-STAGE-01', 'Unchecked', '- AC-LOAN-01 bis AC-LOAN-03 – missing: Zeit'),
    'a section one level too deep': () => p.edit(W('WP-LOAN-01'), '## Criteria', '### Unchecked\n\n- AC-LOAN-02 – missing: zweites Gerät\n\n## Criteria'),
    'a field in other letters': () => p.edit(W('WP-LOAN-01'), '- Round: 0', '- Round: 0\n- tried by: Vorstand'),
    'a field with a star': () => p.edit(W('WP-LOAN-01'), '- Round: 0', '- Round: 0\n* Needs: WP-LONG-01'),
    'a rule with half an ID': () => p.edit('SECURITY.md', '## Open questions', '### SEC-LOAN-1 – Namen\n\n- Applies to: everything\n- Source: standard\n\nKeine Namen nach außen.\n\n## Open questions'),
})));

test('a release passes only while everything is shown to be checked, part 3', () => holds((p, W, under) => ({
    'a rule without an ID': () => p.edit('SECURITY.md', '## Open questions', '### Namen\n\n- Applies to: everything\n- Source: standard\n\nKeine Namen nach außen.\n\n## Open questions'),
    'a question with half an ID': () => p.edit('SECURITY.md', '## Open questions', '## Open questions\n\n- OQ-LOGIN-1 – Wer sperrt? (blocks: Ausleihe)'),
    'a question that blocks on its second line': () => p.edit('SECURITY.md', '## Open questions', '## Open questions\n\n- OQ-LOGIN-01 – Wer sperrt?\n  Recommendation: der Laden. (Blocks:Ausleihe)'),
    'a question that blocks nobody knows what': () => p.edit('SECURITY.md', '## Open questions', '## Open questions\n\n- OQ-LOGIN-01 – Wer sperrt? (blocks: Ausleihen)'),
    'a promise under a heading nobody reads': () => fs.appendFileSync(path.join(p.dir, LOAN), '\n## Limits\n\nHöchstens drei Gegenstände.\n'),
    'a promise below a criterion': () => fs.appendFileSync(path.join(p.dir, LOAN), '\n#### Dazu\n\nHöchstens drei Gegenstände.\n'),
    'a subject still waits for an answer': () => p.edit(REQ, '- Legal: done', '- Legal: waiting – Anwältin'),
    'a result in other words': () => p.edit(W('WP-STAGE-01'), '- Round: 0', '- Round: 0\n- Outcome: nicht bestanden'),
    'defects under a title of the file': () => p.edit(W('WP-LOAN-01'), '## Criteria', '# Open defects\n\n- AC-LOAN-02 – leer\n\n## Criteria'),
    'a block that never ends': () => fs.appendFileSync(path.join(p.dir, W('WP-LOAN-01')), '\n```\n\n## Open defects\n\n- AC-LOAN-02 – leer\n'),
    'a sentence that looks like a field': () => p.edit(REQ, /## Users\n/, '## Users\n\n- Kind: darf ohne Eltern reservieren.\n'),
    'a constraint without an ID': () => p.edit(REQ, '### CON-COST-01', '### Datenschutz\n\nKeine Namen.\n\n### CON-COST-01'),
    'an exclusion below the subjects': () => p.edit(REQ, '- Review: done', '- Review: done\n\nNicht dabei: Mahnen.'),
    'a limit inside a link': () => p.edit(LOAN, '## Why', 'Siehe [höchstens zweimal im Jahr (AC-LOAN-03)](#x).\n\n## Why'),
    'a subject opened again': () => p.edit(REQ, '- Security: done', '- Security: open'),
    'a trial that only answered': () => p.edit(W('WP-PHONE-01'), 'Outcome: passed', 'Outcome: answered'),
})));

test('a release passes only while everything is shown to be checked, part 4', () => holds((p, W, under) => ({
    'nobody tried the packages together': () => p.edit(W('WP-STAGE-01'), /- Needs: .*\n/, ''),
    'a built decision is open again': () => p.edit('docs/decisions/ADR-STORE-01.md', 'status: accepted', 'status: proposed'),
    'two results after a merge': () => p.edit(W('WP-REAL-01'), '- Outcome: passed', '- Outcome: failed\n- Outcome: passed'),
    'a subject twice after a merge': () => p.edit(REQ, '- Legal: done', '- Legal: waiting – Anwalt\n- Legal: done'),
    'a second one on the line below': () => { p.run('risk', 'AC-LOAN-06', '--by', 'project-lead', '--said', 'Damit lebe ich'); under('WP-STAGE-01', 'Unchecked', '- AC-LOAN-06 – missing: iPhone\n  AC-LOAN-05 ebenfalls nicht geprüft.'); },
    'a commit on no branch': () => { p.git('remote', 'add', 'origin', p.dir); p.git('checkout', '-q', '--detach'); },
    'a criterion changed': () => p.edit(LOAN, 'genau einer', 'meistens einer'),
    'the statement says something else than what was built': () => { p.edit(LOAN, 'einen Öffnungstag wählt', 'bis zu zwei Öffnungstage wählt'); p.run('approve', 'FR-LOAN-01', '--by', 'project-lead'); },
    'a rule for planning failed in its trial': () => { p.edit('SECURITY.md', '## Open questions', '### SEC-PLAN-01 – Regel\n\n- Applies to: planning\n- Source: delegated\n\nRegeltext.\n\n## Open questions'); p.run('approve', 'SEC-PLAN-01', '--by', 'delegated'); clarify(p, 'WP-PLAN-01', '\n## Criteria\n\n### SEC-PLAN-01\n\n## Failed\n\n- SEC-PLAN-01 – Lücke gesehen\n'); p.finish('WP-PLAN-01', '\n- Outcome: failed'); },
    'an older judgement does not answer a later failure': () => { p.edit('SECURITY.md', '## Open questions', '### SEC-PLAN-01 – Regel\n\n- Applies to: planning\n- Source: delegated\n\nRegeltext.\n\n## Open questions'); p.run('approve', 'SEC-PLAN-01', '--by', 'delegated'); p.run('no-rebuild', 'SEC-PLAN-01', '--by', 'reviewer', '--why', 'passt'); assert.equal(p.run('--release').code, 0); clarify(p, 'WP-PLAN-01', '\n## Criteria\n\n### SEC-PLAN-01\n\n## Failed\n\n- SEC-PLAN-01 – Lücke gesehen\n'); p.finish('WP-PLAN-01', '\n- Outcome: failed'); assert.equal(p.run('--release').code, 1); p.run('no-rebuild', 'SEC-PLAN-01', '--by', 'reviewer', '--why', 'Lücke – after all – geschlossen'); assert.equal(p.run('--release').code, 0, p.run('--release').out); clarify(p, 'WP-PLAN-02', '\n## Criteria\n\n### SEC-PLAN-01\n\n## Failed\n\n- SEC-PLAN-01 – noch eine\n'); p.finish('WP-PLAN-02', '\n- Outcome: failed'); },
    'an answer that saw another rule fail has checked nothing': () => { under('WP-LOAN-01', 'Unchecked', '- SEC-ACCESS-01 – missing: Zugang'); clarify(p, 'WP-ACC-01', '\n## Criteria\n\n### SEC-ACCESS-01\n\n### UI-TYPE-01\n\n## Failed\n\n- UI-TYPE-01 – zu klein\n', 'WP-LOAN-01'); p.finish('WP-ACC-01', '\n- Outcome: answered'); p.run('risk', 'UI-TYPE-01', '--by', 'project-lead', '--said', 'Ja'); assert.match(p.run('--release').out, /SEC-ACCESS-01\) is built but unchecked/); },
    'an accepted risk reaches more people': () => { p.edit('SECURITY.md', '## Open questions', '### SEC-RISK-01 – Link\n\n- Applies to: planning\n- Source: delegated\n\nEin weitergegebener Link meldet an.\n\n## Open questions'); p.run('approve', 'SEC-RISK-01', '--by', 'project-lead'); p.run('risk', 'SEC-RISK-01', '--by', 'project-lead', '--said', 'Ja'); assert.equal(p.run('--release').code, 0); p.edit('SECURITY.md', /(### SEC-RISK-01[^\n]*\n\n)- Applies to: .*/, '$1- Applies to: planning, Mitglieder'); p.run('approve', 'SEC-RISK-01', '--by', 'project-lead'); p.run('no-rebuild', 'SEC-RISK-01', '--by', 'reviewer', '--why', 'nur hingenommen'); },
    'a promise stands there twice': () => fs.appendFileSync(path.join(p.dir, LOAN), '\n## Statement\n\nDas System muss Kopien nach 24 Stunden löschen.\n'),
    'a rule checked only by a trial that did not pass': () => { under('WP-LOAN-01', 'Unchecked', '- SEC-ACCESS-01 – missing: Zugang'); clarify(p, 'WP-ACC-01', '\n## Criteria\n\n### SEC-ACCESS-01\n', 'WP-LOAN-01'); p.finish('WP-ACC-01', '\n- Outcome: answered'); },
    'the place this copy comes from does not answer': () => { p.git('remote', 'add', 'origin', path.join(p.dir, 'nirgends')); p.git('config', 'branch.main.remote', 'origin'); p.git('config', 'branch.main.merge', 'refs/heads/main'); },
    'a rule changed and approved': () => { p.edit('DESIGN.md', 'Leer: ein Satz', 'Leer: ein kurzer Satz'); p.run('approve', 'UI-STATE-01', '--by', 'design'); },
})));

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

test('everything goes out together: an unfinished stage holds the finished one', () => {
  const p = all(); p.edit(REQ, '\n## Later\n', '\n### Verlängerung\n\nMitglieder behalten einen Gegenstand länger.\n\n## Later\n');
  p.edit(REQ, /(\n### Gegenstände reservieren\n[\s\S]*?)(?=\n## )/, '$1\n### Verlängern\n\n- Topics: Verlängerung\n\nMitglieder verlängern.\n\n**Not included:** Mahnen.\n\n#### Subjects\n\n- Requirements: open\n');
  const r = p.run('--release'); assert.equal(r.code, 1); assert.match(r.out, /Requirements is open in "Verlängern"/); assert.match(p.run('--release', T).out, /Everything goes out together/);
});

test('whatever changes what is agreed to changes the page and ends its code', () => {
  const p = project(), rule = '### CON-VIEW-01 – Wer was sieht\n\n- Applies to: everything\n- Source: user ("nur der Laden sieht Nummern")\n\nDer Ladendienst sieht:\n\n- Namen\n- Telefonnummern\n\nAlle Mitglieder sehen:\n\n- Gegenstände, siehe AC-LOAN-05\n\n| Wer | Was |\n|---|---|\n| Laden | Liste |\n\n';
  p.edit(REQ, /(### Gegenstände reservieren\n[\s\S]*?)- Approved.*\n/, '$1'); p.edit(REQ, '### CON-COST-01', `${rule}### CON-COST-01`); p.edit(LOAN, /^- Approved.*\n/m, '');
  const first = p.ask(T); assert.match(first.page, /Telefonnummern/); assert.doesNotMatch(first.page.replace(/\{\{.*?\}\}/g, ''), /\b(AC|FR|CON)-[A-Z]/, 'no IDs'); p.run(); p.commit();
  const cases = [[REQ, '- Namen\n- Telefonnummern', '- Telefonnummern\n- Namen'], [REQ, /- Telefonnummern\n([\s\S]*?\n- Gegenstände.*\n)/, '$1- Telefonnummern\n'], [REQ, '| Laden | Liste |', '| Liste | Laden |'], [REQ, '(AC-LOAN-05)', '(AC-LOAN-04)'], [REQ, '- Applies to: everything\n- Source: user ("nur', '- Applies to: Mitglieder\n- Source: user ("nur'], [REQ, /(### Gegenstände reservieren\n[\s\S]*?)\*\*Difficult:\*\*/, '$1**Difficult:** Die Leiter trägt nur 80 Kilo.'],
    [REQ, /(### Gegenstände reservieren\n\n- Topics: )Mitglieder, Ausleihe|(### Gegenstände reservieren\n\n- Topics: )Ausleihe, Mitglieder/, '$1$2Ausleihe'], [REQ, '**Not included:** ', '**Not included:** Kaufen, '], [LOAN, 'genau einer', 'gegen 500 Euro Kaution nur einer'], [LOAN, '## Why', 'Less than asked: nur diese Woche. Would take: Zeit.\n\n## Why'], [LOAN, '## Why', 'Added: auch im Ausdruck\n\n## Why'], [LOAN, '## Why', 'Assumption (agreed): nur am Freitag\n\n## Why']];
  for (const [f, from, to] of cases) {
    p.edit(f, from, to); const then = p.ask(T), before = p.read(f), name = `${f}: ${from}`; assert.notEqual(then.page, first.page, name); assert.notEqual(then.code, first.code, name);
    assert.notEqual(p.once('approve', T, '--by', 'project-lead', '--page', first.code).code, 0, name); assert.equal(p.read(f), before); p.git('checkout', '-q', '--', '.');
  }
  const r = p.once('approve', T, '--by', 'project-lead', '--page', first.code); assert.equal(r.code, 0, r.out); assert.match(p.read(LOAN), /Approved: project-lead/); assert.equal(block(p.run().out, 'NOT AGREED'), '');
});

test('the page shows in full what is new, also where the earlier wording is lost', () => {
  const p = project(), NEW = 'docs/requirements/FR-LOAN-09.md';
  p.write(NEW, p.read('docs/requirements/FR-LOAN-03.md').replaceAll('FR-LOAN-03', 'FR-LOAN-09').replace(/AC-LOAN-0(\d)/g, 'AC-LOAN-1$1').replace(/^- (Approved|Same meaning).*\n/gm, '').replace('– Liste für den Ladendienst', '– Zweite Liste').replace('genau die drei', 'ungefähr die drei'));
  p.edit('DESIGN.md', '## Open questions', '### UI-NAME-01 – Namen\n\n- Applies to: FR-LOAN-09\n- Source: delegated\n\nDer volle Name steht neben jeder Zeile.\n\n## Open questions'); p.run();
  const { page } = p.ask(T); assert.match(page, /ungefähr die drei/);
  const r = p.run('approve', T, '--by', 'project-lead'); assert.equal(r.code, 0, r.out); assert.doesNotMatch(p.read('DESIGN.md'), /UI-NAME-01[\s\S]*?Approved: project-lead/, 'what the page did not show is not theirs');
  // Without history nobody can say what was different, so all of it is shown.
  const q = project(); q.edit(REQ, 'Ein Mitglied meldet sich an', 'Ein Gast meldet sich an'); fs.rmSync(path.join(q.dir, '.git'), { recursive: true }); q.git('init', '-q', '-b', 'main');
  assert.match(q.ask(T).page, /the earlier wording is lost[\s\S]*Ein Gast meldet sich an/);
});

test('save stops where it cannot tell which version is meant, and leaves out what it is told to', () => {
  const p = project(); p.run(); p.commit(); const head = p.git('rev-parse', 'HEAD');
  p.write('README.md', 'Fassung A'); p.git('add', 'README.md'); p.write('README.md', 'Fassung B'); p.edit(REQ, '## Later', '## Later\n\n- Mahnungen');
  const r = p.run('save', 'x'); assert.notEqual(r.code, 0); assert.match(r.out, /README\.md somebody has staged another version/); assert.equal(p.git('rev-parse', 'HEAD'), head); assert.equal(p.git('show', ':README.md'), 'Fassung A');
  p.write('docs/assets/namen ä.csv', 'Kaya'); const less = p.run('save', 'Mahnen', '--without', 'README.md', '--without', 'docs/assets/namen ä.csv'); assert.equal(less.code, 0, less.out); assert.equal(p.git('log', '-1', '--name-only', '--format=').trim(), REQ);
  const hook = path.join(p.dir, '.git/hooks/pre-commit'); p.git('reset', '-q', '--', 'README.md'); fs.writeFileSync(hook, '#!/bin/sh\nexit 1\n', { mode: 0o755 }); assert.match(p.run('save', 'Rest').out, /^NOT SAVED/); fs.rmSync(hook); p.write('README.md', 'Fassung C'); assert.match(p.run('save', 'Rest').out, /README\.md/); assert.match(p.run('save', 'nichts').out, /Nothing has changed/);
  p.write('.gitignore', 'docs/templates\n'); p.write('docs/templates/eigene.md', 'x'); const k = p.run('save', 'x'); assert.equal(k.code, 1); assert.match(k.out, /NOT KEPT[\s\S]*eigene\.md/);
});

test('what failed stays failed in other words, until something answers it', () => {
  const p = built(); p.finish('WP-LOAN-02'); p.edit(p.pkg('WP-STAGE-01'), '## Steps', '## Failed\n\n- SEC-ACCESS-01 – fremde Liste sichtbar\n- AC-LOAN-05 – leer\n\n## Steps'); p.finish('WP-STAGE-01'); const failed = () => block(p.run().out, 'OPEN').match(/\((?:SEC-ACCESS-01|AC-LOAN-05)\): built, but fails/g)?.length;
  assert.equal(failed(), 2); p.edit('SECURITY.md', '„Nicht gefunden“', '„nicht gefunden“'); p.edit('docs/requirements/FR-LOAN-03.md', 'genau die drei', 'genau diese drei');
  p.run('same', 'SEC-ACCESS-01', 'FR-LOAN-03', '--by', 'reviewer'); assert.equal(failed(), 2);
});

test('a promise does not vanish unseen before it is built', () => {
  const p = project(), F = 'docs/requirements/FR-LOAN-02.md'; p.write(REQ, p.read(REQ).replace(/^- (Leaves early|Corrected later): .*AC-LOAN-04.*$/gm, '- $1: cannot happen – niemand nimmt etwas zurück')); fs.rmSync(path.join(p.dir, F));
  for (let i = 0; i < 2; i++) { assert.match(p.run().out, /\(FR-LOAN-02\) was promised, is not built completely and is gone/); p.commit('weg'); }
  for (const no of ['- Dropped: FR-LOAN-02 – Zurücknehmen', '- Dropped: FR-LOAN-02 – das wollte niemand, user', 'Dropped FR-LOAN-02, user ("weg")']) { const was = p.read(REQ); p.edit(REQ, '## Later\n', `## Later\n\n${no}\n`); assert.match(p.run().out, /was promised/, no); p.write(REQ, was); }
  p.edit(REQ, '## Later\n', '## Later\n\n- Dropped: FR-LOAN-02 – Zurücknehmen, user ("das lassen wir")\n'); assert.doesNotMatch(p.run().out, /was promised|FR-LOAN-02 does not exist/);
  // Somebody changed it first, and it went later.
  const q = project(); q.edit(F, /(## Statement\n\n[^\n]*)/, '$1 Auch spät.'); q.commit('anders'); fs.rmSync(path.join(q.dir, F)); assert.match(q.run().out, /\(FR-LOAN-02\) was promised/);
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
    p.git('checkout', '-q', '--', '.'); edit(REQ, 'Mitglieder wissen vor', 'Mitglieder wissen meist vor'); const out = run('save', 'Ziel'); assert.match(out, /- M\t(planung\/)?REQUIREMENTS\.md/, kind); assert.match(p.git('show', '--name-only', '--format=', 'HEAD'), /REQUIREMENTS\.md\n$/); if (kind === 'windows') assert.match(fs.readFileSync(at(REQ), 'utf8'), /\r\n/);
  }
});

test('save says what it did not keep, whatever hooks, rules and links do', () => {
  const p = project(), d = bare(), hook = path.join(p.dir, '.git/hooks/pre-commit'); p.run(); p.commit(); p.git('remote', 'add', 'origin', d); p.git('push', '-q', '-u', 'origin', 'main'); p.git('switch', '-qc', 'plan');
  p.edit(REQ, '## Later', '## Later\n\n- Mahnungen'); p.edit('SECURITY.md', '## Open questions', '## Open questions\n\n- OQ-LOGIN-01 – Wer sperrt? Recommendation: der Laden.'); fs.writeFileSync(hook, '#!/bin/sh\ngit reset -q HEAD -- SECURITY.md\n', { mode: 0o755 });
  const r = p.run('save', 'x'); assert.notEqual(r.code, 0); assert.match(r.out, /NOT SAVED, still different[^\n]*\n- SECURITY\.md/); fs.rmSync(hook);
  p.write('.gitignore', '*.pdf\n'); p.write('docs/assets/vertrag.pdf', 'x'); fs.mkdirSync(path.join(p.dir, 'docs/assets/eigenes')); execFileSync('git', ['init', '-q', path.join(p.dir, 'docs/assets/eigenes')]); p.write('docs/assets/eigenes/a.txt', '1');
  const k = p.run('save', 'z'); assert.notEqual(k.code, 0); assert.match(k.out, /NOT KEPT by Git[\s\S]*eigenes[\s\S]*vertrag\.pdf|NOT KEPT by Git[\s\S]*vertrag\.pdf[\s\S]*eigenes/);
  assert.equal(inRemote(d, 'branch', '--format=%(refname:short)').trim(), 'main', 'nothing is uploaded');
  // A colleague has sent something since.
  const c = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-colleague-')); try { execFileSync('git', ['clone', '-q', d, c]); fs.writeFileSync(path.join(c, 'x.js'), '1'); for (const a of [['add', '-A'], ['-c', 'user.name=K', '-c', 'user.email=k@example.org', 'commit', '-qm', 'theirs'], ['push', '-q']]) execFileSync('git', ['-C', c, ...a]); } finally { fs.rmSync(c, { recursive: true, force: true }); }
  p.git('switch', '-q', 'main'); assert.match(p.run('--release').out, /out of date/, 'nobody has fetched it yet');
});

test('links and rows of their own stay, a renamed title does not count as their words', () => {
  const p = project(), own = 'Siehe [das Foto zu AC-LOAN-03](https://example.org/foto), ![AC-LOAN-02](../assets/a.png), https://example.org/AC-LOAN-01 und docs/assets/AC-LOAN-01.png.'; p.run(); p.commit();
  p.edit(LOAN, '## Why\n', `## Why\n\n${own}\n`); p.run(); assert.ok(p.read(LOAN).includes(own), p.read(LOAN)); p.git('checkout', '-q', '--', '.');
  p.edit(LOAN, '## Why\n', '## Why\n\nErgänzt FR-LOAN-03.\n'); p.run(); p.commit(); p.edit('docs/requirements/FR-LOAN-03.md', '– Liste für den Ladendienst', '– Packliste'); assert.equal(p.run().code, 0, p.run().out);
  p.edit(LOAN, '## Why', 'Siehe [diese Liste](https://example.org/2026).\n\n## Why'); assert.match(p.ask('FR-LOAN-01').page, /example\.org\/2026/); p.run('approve', 'FR-LOAN-01', '--by', 'project-lead'); p.edit(LOAN, '/2026', '/2099'); assert.match(block(p.run().out, 'NOT AGREED'), /FR-LOAN-01/); p.git('checkout', '-q', '--', '.'); p.run();
  const f = 'docs/packages/README.md', was = p.read(f); for (const [from, to] of [[/(\n\| \[.*?) \|/, '$1 wartet auf Frau Meier |'], [/(\*\*Next:\*\* .*)/, '$1 Achtung: Mailkonto erst Anfang Juni da.'], [/\| ready \|/, '| ready, Frau Meier fragen |'], ['| [Anmelden', '| [Erst nach Rücksprache anmelden'], [/$/, '\n- now: Ab 500 Euro zwei Unterschriften.\n']]) { p.write(f, was.replace(from, to)); const mine = p.read(f), r = p.run(); assert.equal(p.read(f), mine); assert.match(r.out, /This overview is not refreshed/); } p.write(f, was);
});

test('their words keep the contract beside them', () => {
  const p = project(); p.edit(LOAN, /^- Source: (.*)/m, '- Source: $1, given (Vertrag § 3)'); p.edit(LOAN, 'genau einer', 'nur einer');
  const before = p.read(LOAN), r = p.run('approve', 'FR-LOAN-01', '--by', 'project-lead', '--said', 'Nur einer'); assert.notEqual(r.code, 0); assert.equal(p.read(LOAN), before);
  p.edit(LOAN, ', given (Vertrag § 3)', ', standard (ISO 1)'); p.run('approve', 'FR-LOAN-01', '--by', 'project-lead', '--said', 'Nur einer'); assert.match(p.read(LOAN), /then "Nur einer"\).*ISO 1/);
});

test('what people write at an inserted entry stays, the other entries are refreshed', () => {
  const p = project(), w = p.pkg('WP-LOAN-02'), L = 'Erstattungen nie automatisch.'; p.run(); p.commit(); const was = p.read(w);
  for (const [from, to] of [[/(### AC-LOAN-05[^\n]*\n)/, `$1\n> ${L}\n`], [/(<!-- entry [a-z]{6} -->\n)/, `$1\n${L}\n`], [/(## Criteria\n)/, `$1${L}\n`], ['Then ', `${L} Then `]]) {
    p.write(w, was.replace(from, to)); const r = p.run(); assert.equal(p.read(w).split(L).length, 2, String(from)); assert.match(r.out, /"Criteria" is not refreshed.*[\s\S]*Notes/); assert.notEqual(r.code, 0);
  }
  p.write(w, was); p.edit(w, '\n## Rules\n', `\n### AC-LOAN-04 – ${L}\n\n## Rules\n`); assert.match(p.run().out, /"Criteria" is not refreshed/); assert.ok(p.read(w).includes(L));
  p.write(w, was); p.edit(w, '## Criteria\n', '## Criteria\n\n### AC-LOAN-04\n'); p.run(); assert.match(p.read(w), /### AC-LOAN-04 – [\s\S]*?<!-- wording/, 'a new bare heading is filled in');
});

test('a file in another encoding is refused before anything is written', () => {
  const p = project(), f = path.join(p.dir, 'docs/requirements/FR-LOAN-09.md'), b = Buffer.from(p.read(LOAN).replaceAll('FR-LOAN-01', 'FR-LOAN-09').replace(/AC-LOAN-0/g, 'AC-LOAN-9'), 'latin1'); fs.writeFileSync(f, b);
  const r = p.run(); assert.notEqual(r.code, 0); assert.match(r.out, /FR-LOAN-09\.md is not written in UTF-8/); assert.ok(fs.readFileSync(f).equals(b)); assert.notEqual(p.run('--release').code, 0);
});

test('where a link of their own leads belongs to the wording, and nothing bends it', () => {
  const p = project(), to = (x) => `[Beleg zu AC-LOAN-03](../assets/${x}.md)`; for (const x of ['A', 'B']) p.write(`docs/assets/${x}.md`, `Gebühr ${x}`);
  p.edit(LOAN, 'einen Öffnungstag wählt', `einen Öffnungstag wählt (${to('A')})`); p.run(); assert.ok(p.read(LOAN).includes(to('A')));
  const a = p.ask('FR-LOAN-01'); assert.match(a.page, /<docs\/assets\/A\.md>/); p.edit(LOAN, to('A'), to('B')); assert.notEqual(p.once('approve', 'FR-LOAN-01', '--by', 'project-lead', '--page', a.code).code, 0);
  assert.equal(p.run('approve', 'FR-LOAN-01', '--by', 'project-lead').code, 0); p.run(); assert.doesNotMatch(block(p.run().out, 'NOT AGREED'), /FR-LOAN-01/); p.edit(LOAN, to('B'), to('A')); assert.match(block(p.run().out, 'NOT AGREED'), /FR-LOAN-01/);
});

test('an assumption nobody was shown is neither agreed to nor overlooked', () => {
  const p = project(), A = 'Assumption: Das Mitglied zahlt das Porto.'; p.edit(LOAN, '## Acceptance criteria\n', `## Acceptance criteria\n\n${A}\n`); p.edit(LOAN, 'einen Öffnungstag wählt', 'einen Samstag wählt');
  p.run('approve', 'FR-LOAN-01', '--by', 'project-lead'); assert.ok(p.read(LOAN).includes(A)); assert.match(p.run().out, /Nobody reads "Assumption: Das Mitglied zahlt das Porto\." above the first criterion/);
});

test('a rule of a subject somebody else looks after is theirs, also named alone', () => {
  const p = project(), D = 'DESIGN.md'; p.edit(REQ, '- Design: done', '- Design: done, somebody else: design department'); p.edit(D, 'mit weißer Schrift', 'mit gelber Schrift'); p.run(); const was = p.read(D);
  assert.match(p.ask('UI-COLOR-01').out, /Nothing in it waits for the project lead\. Somebody else looks after: .*UI-COLOR-01\), design/);
  for (const more of [['--page', 'abcdef'], ['--said', 'gelb bitte']]) { assert.match(p.once('approve', 'UI-COLOR-01', '--by', 'project-lead', ...more).out, /somebody else looks after them/); assert.equal(p.read(D), was); }
  p.run('approve', 'UI-COLOR-01', '--by', 'design'); assert.match(p.read(D), /### UI-COLOR-01[\s\S]{0,200}Approved: design/);
});

test('what was staged stays staged when a hook refuses, and what is saved meanwhile is not overwritten', () => {
  const p = project(), hook = path.join(p.dir, '.git/hooks/pre-commit'); p.run(); p.commit(); p.edit(LOAN, '## Why\n', '## Why\n\nNeuer Satz.\n'); p.git('add', LOAN); p.edit(REQ, '### Ideas\n', '### Ideas\n\n- Mahnungen\n');
  fs.writeFileSync(hook, '#!/bin/sh\nexit 1\n', { mode: 0o755 }); assert.notEqual(p.run('save', 'x').code, 0); assert.equal(p.git('diff', '--cached', '--name-only').trim(), LOAN); fs.rmSync(hook); assert.equal(p.run('save', 'x').code, 0);
  const pre = path.join(p.dir, '.git/pre.mjs'), S = 'Satz aus dem Editor.'; fs.writeFileSync(pre, `import fs from 'node:fs'; const r = fs.readFileSync; let n = 0; fs.readFileSync = (f, ...a) => { const t = r(f, ...a); if (String(f).endsWith('FR-LOAN-01.md') && ++n === 1) fs.appendFileSync(f, '\\n${S}\\n'); return t; };`);
  p.edit('docs/requirements/FR-LOAN-02.md', '## Why\n', '## Why\n\nWie FR-LOAN-01.\n'); const r = spawnSync('node', ['--import', pre, 'scripts/spec-check.mjs'], { cwd: p.dir, encoding: 'utf8' }); assert.match(r.stderr, /Somebody saved docs\/requirements\/FR-LOAN-01\.md while this ran/); assert.ok(p.read(LOAN).includes(S));
});

test('a release holds a field that stands there twice and lets a reason run on', () => {
  const p = all();
  p.edit('SECURITY.md', /(- Approved: .*\n)/, '$1$1'); assert.match(p.run('--release').out, /"Approved" stands there twice/); p.git('checkout', '-q', '--', '.');
  p.write(p.pkg('WP-STAGE-01'), `${p.read(p.pkg('WP-STAGE-01')).trimEnd()}\n\n## Known flaws\n\n- AC-LOAN-05 – Zeile bricht um,\n  siehe auch FR-LOAN-02\n`); p.accept(); assert.equal(p.run('--release').code, 0, 'a reason may run on'); p.git('checkout', '-q', '--', '.');
});

// Each neighbour of a case is played through too, so that not only the reported one is caught.
test('a link of their own is never rewritten, and every other address is another wording', () => {
  const p = project(), own = ['[AC-LOAN-03](https://example.org/a#AC-LOAN-03--device-result)', '[AC-LOAN-03](../assets/a.md#ac-loan-03--ergebnis)', '[AC-LOAN-03](FR-LOAN-02.md)', '[AC-LOAN-03](FR-LOAN-01.md#ac-loan-03--alt)', '[Alt (AC-LOAN-03)](https://example.org/FR-LOAN-01.md#ac-loan-03--alt)', '[Messung (AC-LOAN-03)](mailto:a@example.org)', '[so](#why)', '[Seite](/impressum)'];
  p.edit(LOAN, '## Why\n', `## Why\n\n${own.join('\n\n')}\n`); p.run(); p.run(); for (const x of own) assert.ok(p.read(LOAN).includes(x), x);
  p.edit('docs/requirements/FR-LOAN-02.md', '## Why\n', '## Why\n\nSiehe AC-LOAN-03.\n'); p.run(); p.edit(LOAN, /### AC-LOAN-03 – .*/, '### AC-LOAN-03 – Anders'); p.run(); assert.match(p.read('docs/requirements/FR-LOAN-02.md'), /Siehe \[.*\(AC-LOAN-03\)\]\(FR-LOAN-01\.md#ac-loan-03--anders\)/, 'one the script made follows');
  // In brackets, and where an ID is only part of an address.
  const B = 'docs/requirements/FR-LOAN-02.md', raw = ['<https://e.org/#AC-LOAN-03>', '<a href="alt.html#AC-LOAN-03">x</a>', '[^1]: Umfrage im Mai.']; p.edit(B, '## Why\n', `## Why\n\nSo ist es (AC-LOAN-03).\n\n${raw.join('\n\n')}\n`); p.run(); p.edit(LOAN, '– Anders', '– Nochmal'); const r = p.run();
  assert.match(p.read(B), /So ist es \(\[AC-LOAN-03\]\(FR-LOAN-01\.md#ac-loan-03--nochmal\)\)/); for (const x of raw) assert.ok(p.read(B).includes(x), x); assert.doesNotMatch(r.out, /stands apart/);
  const q = project(), to = (x) => `And gilt [die Liste](${x}).\n\`\`\``, codes = new Map();
  for (const x of ['../assets/a.md', '../../assets/a.md', 'assets/a.md', 'a.md', '/assets/a.md', 'https://example.org/a.md']) {
    const f = q.read(LOAN); q.edit(LOAN, '```\n', '```\n'); q.write(LOAN, f.replace(/\n```(?=\n|$)/, `\n${to(x)}`)); const a = q.ask('FR-LOAN-01'); assert.ok(a.code, a.out); assert.ok(!codes.has(a.code), `${x} looks like ${codes.get(a.code)}`); codes.set(a.code, x); q.write(LOAN, f);
  }
  // In a package the link starts from there and leads to the same file.
  q.edit(LOAN, '### AC-LOAN-02', '[Liste](../assets/a.md) und [Seite](/impressum)\n\n### AC-LOAN-02'); q.run('approve', 'FR-LOAN-01', '--by', 'project-lead'); q.write(q.pkg('WP-X-01'), q.read(q.pkg('WP-LOAN-01')).replaceAll('WP-LOAN-01', 'WP-X-01')); q.run();
  const s = q.read(q.pkg('WP-X-01')) + q.read(q.pkg('WP-LOAN-01')); assert.match(s, /\[Liste\]\(\.\.\/assets\/a\.md\) und \[Seite\]\(\/impressum\)/); assert.doesNotMatch(s, /~\//); assert.doesNotMatch(q.run().out, /~\/docs/);
  q.edit(LOAN, 'einen Öffnungstag wählt', 'einen Samstag wählt'); q.edit(LOAN, '## Why\n', '## Why\n\nSiehe [Liste][1].\n\n[1]: ../assets/a.md\n'); assert.match(q.run().out, /stands apart from the text it belongs to/); assert.notEqual(q.ask('FR-LOAN-01').status, 0);
});

test('what stands where nobody reads it is neither shown nor agreed to', () => {
  const A = 'Assumption: Das Mitglied zahlt das Porto.', p = project(); p.edit(LOAN, 'einen Öffnungstag wählt', 'einen Samstag wählt'); p.run(); p.commit(); const was = p.read(LOAN);
  for (const [name, t] of Object.entries({
    'a criterion under Why': was.replace('## Why\n', `## Why\n\n### AC-LOAN-99 – Fall\n\n${A}\n`), 'a criterion under Statement': was.replace('## Statement\n', `## Statement\n\n### AC-LOAN-99 – Fall\n\n${A}\n`),
    'a heading below a criterion': was.replace('### AC-LOAN-02', `#### Dazu\n\n${A}\n\n### AC-LOAN-02`), 'a second section': `${was}\n## Statement\n\n${A}\n`, 'a section of its own': `${was}\n## Notes\n\n${A}\n`,
  })) {
    assert.notEqual(t, was, name); p.write(LOAN, t); const r = p.ask('FR-LOAN-01'); assert.notEqual(r.status, 0, name); assert.match(r.out, /Nothing can be approved there/, name);
    for (const more of [['--page', 'abcdef'], []]) assert.notEqual(p.once('approve', 'FR-LOAN-01', '--by', 'project-lead', ...more).code, 0, name); assert.ok(p.read(LOAN).includes(A), name);
  }
  // What the page shows is agreed to, also with a value filled in or a remark behind it.
  p.write(LOAN, was); p.edit('DESIGN.md', 'mit weißer Schrift', 'mit gelber Schrift.\n\nAssumption: Auch im Druck. <!-- fragen -->\n'); p.run('approve', 'UI-COLOR-01', '--by', 'project-lead'); assert.match(p.read('DESIGN.md'), /Assumption \(agreed\): Auch im Druck/); p.git('checkout', '-q', '--', '.');
  p.write(LOAN, was.replace('## Statement\n', `## Statement\n\n<!--\n${A}\n-->\n`)); p.run('approve', 'FR-LOAN-01', '--by', 'project-lead'); assert.match(p.read(LOAN), /Approved: project-lead/); assert.ok(p.read(LOAN).includes(A), 'a draft in a comment');
  // Read, but no promise: it stays a note that nobody agreed to.
  p.write(LOAN, was.replace('## Why\n', `## Why\n\n${A}\n`)); p.run('approve', 'FR-LOAN-01', '--by', 'project-lead'); assert.ok(p.read(LOAN).includes(A));
});

test('everything built is tried in one go', () => {
  const p = all(), S = p.pkg('WP-STAGE-01'), was = p.read(S), held = () => { p.accept(); const r = p.run('--release'); return r.code ? r.out.match(/together with the rest: (.*?)\. That/)?.[1] ?? r.out : ''; };
  const second = (needs) => { p.write(p.pkg('WP-STAGE-02'), was.replaceAll('WP-STAGE-01', 'WP-STAGE-02').replace(/- Needs: .*/, `- Needs: ${needs}`).replace(/- Results: .*\n/, '')); p.run(); };
  p.write(S, was.replace(/- Needs: .*/, '- Needs: WP-MEMBER-01, WP-LOAN-01')); assert.match(held(), /WP-LOAN-02/, 'one is missing');
  second('WP-LOAN-02'); assert.match(held(), /WP-LOAN-02/, 'two trials side by side are not one'); second('WP-STAGE-01, WP-LOAN-02'); assert.equal(held(), '', 'one that goes on from the other is');
  p.write(S, was); fs.rmSync(path.join(p.dir, p.pkg('WP-STAGE-02'))); p.run();
  p.write(p.pkg('WP-KIOSK-01'), '# WP-KIOSK-01 – Anzeige\n\n- Kind: build\n- Status: ready\n- Round: 0\n- Needs: WP-LOAN-02\n\n## Goal\n\nAnzeige.\n\n## Not part of this package\n\nNothing is left out.\n\n## Criteria\n\n### AC-LOAN-05\n'); p.finish('WP-KIOSK-01');
  assert.match(held(), /WP-KIOSK-01/, 'a later one'); p.stage('WP-STAGE-02', 'WP-STAGE-01, WP-KIOSK-01'); assert.equal(held(), '');
});

test('what a finished package found out stays as it was accepted', () => {
  const p = all(), W = (id) => p.pkg(id), list = (id, head, l) => p.write(W(id), `${p.read(W(id)).trimEnd()}\n\n## ${head}\n\n${l}\n`), R = W('WP-REAL-01'), S = W('WP-STAGE-01');
  // A mishap stands there when it is accepted.
  list('WP-STAGE-01', 'Failed', '- AC-LOAN-05 – doppelt gebucht'); list('WP-LOAN-01', 'Unchecked', '- AC-LOAN-02 – missing: zweites Gerät'); list('WP-LOAN-02', 'Known flaws', '- AC-LOAN-05 – Zeile bricht um'); list('WP-LOAN-02', 'Exceptions', '- UI-TYPE-01 – kommt später'); p.accept();
  const held = () => { const r = p.run('--release'); assert.equal(r.code, 1); return r.out; }, CHANGED = /what it found out was changed after it was finished/; assert.doesNotMatch(held(), CHANGED);
  each(p, {
    'a failure vanishes': () => p.edit(S, /- .*AC-LOAN-05.*doppelt gebucht\n/, ''), 'an unchecked one vanishes': () => p.edit(W('WP-LOAN-01'), /- .*AC-LOAN-02.*zweites Gerät\n/, ''), 'a flaw vanishes': () => p.edit(W('WP-LOAN-02'), /- .*Zeile bricht um\n/, ''), 'an exception vanishes': () => p.edit(W('WP-LOAN-02'), /- .*kommt später\n/, ''),
    'another outcome': () => p.edit(R, 'Outcome: passed', 'Outcome: answered'), 'somebody else tried': () => p.edit(R, 'Tried by: Ladendienst', 'Tried by: Mitglied'), 'nobody is named any more': () => p.edit(R, /- Tried by: .*\n/, ''), 'it needs less': () => p.edit(S, /- Needs: .*/, '- Needs: WP-LOAN-01'),
  }, (name) => { assert.match(held(), CHANGED, name); p.run(); p.run(); assert.match(held(), CHANGED, `${name}, and another run does not seal it`); });
  p.edit(S, /- Results: .*/, '- Results: open'); p.set('WP-LOAN-02', 'done', 'review'); p.run(); assert.match(held(), /it is done, but not what it needs: WP-LOAN-02/, 'tried before it was there'); p.git('checkout', '-q', '--', '.');
  // Mark and line gone together.
  p.edit(S, /- Results: .*\n/, ''); p.edit(S, /- .*AC-LOAN-05.*doppelt gebucht\n/, ''); p.run(); assert.match(held(), /"- Results: \.\.\." is gone/); p.git('checkout', '-q', '--', '.');
  // A reason may be completed, and accepted anew it counts anew.
  p.edit(W('WP-LOAN-01'), 'zweites Gerät', 'zweites Gerät; checked in WP-LOAN-02'); p.run(); assert.doesNotMatch(held(), CHANGED);
  p.set('WP-STAGE-01', 'done', 'review'); p.run(); assert.match(p.read(S), /- Results: open/); p.edit(S, /- .*AC-LOAN-05.*doppelt gebucht\n/, ''); p.set('WP-STAGE-01', 'review', 'done'); p.run(); assert.match(p.read(S), /- Results: as accepted \(seal \w{6}\)/); assert.doesNotMatch(held(), /CHANGED|doppelt/);
});

test('a trial counts only with a role that stands under Users', () => {
  for (const who of ['nobody', '', 'Ladendienst und andere', 'Erika']) {
    const p = built(); p.finish('WP-LOAN-02'); p.finish('WP-PHONE-01', '\n- Outcome: passed'); p.finish('WP-STAGE-01'); p.edit(p.pkg('WP-REAL-01'), /- Tried by: .*/, `- Tried by: ${who}`); p.finish('WP-REAL-01', '\n- Outcome: passed');
    assert.equal(p.run('--release').code, 1, who); assert.doesNotMatch(p.read(p.pkg('WP-REAL-01')), /as accepted/, who); p.edit(p.pkg('WP-REAL-01'), /- Tried by:.*/, '- Tried by: Ladendienst'); p.run(); assert.equal(p.run('--release').code, 0, who);
  }
  // Later the role may be called otherwise, but roles nobody can read stop a new trial.
  const p = all(); p.write(REQ, p.read(REQ).replaceAll('Ladendienst', 'Team')); p.run(); assert.doesNotMatch(p.run('--release').out, /"Tried by"/);
  const q = project(); q.write(REQ, q.read(REQ).replace(/^- \*\*(.*?)\*\*/gm, '- $1')); assert.match(q.run('WP-REAL-01').out, /a role that stands under "Users" as/);
});
