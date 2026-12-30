// Offline test of the check script that spec-clarify installs in a project.
// Usage: node --test tests/test_spec_check.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../skills/spec-clarify/assets', import.meta.url));
const git = (dir, ...args) => execFileSync('git', ['-c', 'user.name=Erika Muster', '-c', 'user.email=e@example.invalid', ...args], { cwd: dir });
const fr = (id) => `## ${id} – Title\nStatement.\n- Check: yes or no.\n`;
const wp = ({ status = 'open', kind = 'build', needs = '', covers = 'FR-A-01', result = '', more = '' } = {}) =>
  `---\nstatus: ${status}\nkind: ${kind}\nneeds: [${needs}]\ncovers: [${covers}]\n---\n# WP-00 – Title\n## Goal\nTry it.\n## Result\n${result}\n## Decision\n${more}`;

function check(files, prepare) {
  const dir = mkdtempSync(join(tmpdir(), 'spec-'));
  cpSync(assets, dir, { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, 'docs', name), text);
  prepare?.(dir);
  const r = spawnSync('node', ['scripts/spec-check.mjs'], { cwd: dir, encoding: 'utf8' });
  rmSync(dir, { recursive: true });
  return { code: r.status, out: r.stdout + r.stderr };
}
const fails = (files, message, prepare) => {
  const { code, out } = check(files, prepare);
  assert.match(out, message);
  assert.equal(code, 1);
};
const base = { 'requirements/a.md': `# A\n${fr('FR-A-01')}` };

test('fresh setup is fine', () => assert.equal(check({}).code, 0));

test('ready and blocked are computed, also over several steps', () => {
  const { code, out } = check({ ...base,
    'packages/WP-01-a.md': wp({ status: 'done', result: 'Works.' }), 'packages/WP-02-b.md': wp({ needs: 'WP-01' }), 'packages/WP-03-c.md': wp({ needs: 'WP-02' }) });
  assert.equal(code, 0, out);
  assert.match(out, /Ready \(1\)\n {2}WP-02/);
  assert.match(out, /Blocked \(1\)\n {2}WP-03 .* ← WP-02/);
  assert.match(out, /Done 1 of 3/);
});

test('errors in requirements', () => {
  fails({ 'requirements/a.md': '## FR-A-01 – T\nNo check.\n' }, /FR-A-01 has no "- Check:"/);
  fails({ ...base, 'requirements/b.md': fr('FR-A-01') }, /exists twice/);
  fails({ ...base, 'requirements/b.md': fr('FR-A-02'), 'packages/WP-01-a.md': wp() }, /no package covers FR-A-02/);
  fails({ ...base, 'requirements/open.md': '- OQ-01 – q\n', 'packages/WP-01-a.md': wp() }, /1 open question/);
});

test('errors in packages', () => {
  const one = (options) => ({ ...base, 'packages/WP-01-a.md': wp(options) });
  fails(one({ status: 'blocked' }), /status must be/);
  fails(one({ status: 'done' }), /Result is empty/);
  fails(one({ covers: 'FR-A-09' }), /FR-A-09 does not exist/);
  fails(one({ needs: 'WP-07' }), /WP-07, which does not exist/);
  fails(one({ more: '## Evidence\n' }), /section "Evidence"/);
  fails(one({ more: 'x'.repeat(2500) }), /at most 2500/);
  fails({ ...one({ needs: 'WP-02' }), 'packages/WP-02-b.md': wp({ needs: 'WP-01' }) }, /waits for itself/);
});

test('packages cut too small are reported', () => {
  const files = { 'requirements/a.md': [1, 2, 3, 4, 5].map((n) => fr(`FR-A-0${n}`)).join('') };
  for (const n of [1, 2, 3, 4, 5]) files[`packages/WP-0${n}-a.md`] = wp({ covers: `FR-A-0${n}` });
  assert.match(check(files).out, /WARNING .*cut too small/);
});

test('history: names of authors are found, deleted IDs are not offered again', () => {
  const commit = (dir) => { git(dir, 'init', '-q'); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'x'); };
  fails({ ...base, 'decisions/ADR-01-a.md': 'Decided by Erika Muster.' }, /name of a person/, commit);
  const { out } = check({ ...base, 'requirements/b.md': fr('FR-A-07') }, (dir) => { commit(dir); rmSync(join(dir, 'docs/requirements/b.md')); });
  assert.match(out, /Next free IDs: FR-A-08/);
});
