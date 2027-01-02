// What the tests of the skills and of the life cycle share: a throwaway copy of the example project.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const repo = fileURLToPath(new URL('..', import.meta.url));
export const skills = path.join(repo, 'skills');
export const setup = path.join(skills, 'spec-requirements/scripts/setup.mjs');

// Nothing stays behind in the temporary folder.
const made = [];
process.on('exit', () => made.forEach((d) => { fs.rmSync(d, { recursive: true, force: true }); fs.rmSync(`${d}.md`, { force: true }); }));

// A throwaway copy of the example project "Leihladen" in its own Git repository.
export function project({ empty = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-')); made.push(dir);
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
    // The project lead answers the page the script prints, unless the test says what they answered.
    run: (...a) => {
      if (a[0] === 'approve' && a.includes('project-lead') && !a.includes('--message') && !a.includes('--said')) a.push('--message', p.message(...a.slice(1).filter((x) => !x.startsWith('--') && x !== 'project-lead')));
      let r = p.once(...a);
      // They look at what it shows and mean it. What it shows and that it stops first is tested with "once".
      for (const [word, flag] of [['approve', '--asked'], ['save', '--ok']]) { const code = r.out.match(new RegExp(`${flag} ([a-z]{6})`)); if (a[0] === word && code && !a.includes(flag)) { const first = r.out; r = p.once(...a, flag, code[1]); r.out = `${first}\n${r.out}`; } }
      return r;
    },
    once: (...a) => {
      const r = spawnSync('node', ['scripts/spec-check.mjs', ...a], { cwd: dir, encoding: 'utf8' }); assert.equal(r.stderr.includes('    at '), false, r.stderr); return { out: r.stdout + r.stderr, page: r.stdout, code: r.status };
    },
    // The page to agree to, its places filled in.
    message: (...what) => { const f = path.join(os.tmpdir(), `${path.basename(dir)}.md`); fs.writeFileSync(f, p.run('ask', ...what).page.replace(/\{\{([^}]*)\}\}/g, '$1')); return f; },
    commit: (m = 'x') => { git('add', '-A'); git('commit', '-q', '--allow-empty', '-m', m); },
    pkg: (id) => `docs/packages/${id}.md`,
    set: (id, from, to) => p.edit(`docs/packages/${id}.md`, `Status: ${from}`, `Status: ${to}`),
    finish: (id, more = '') => { p.run(); p.edit(p.pkg(id), 'Status: ready', `Status: done${more}`); p.run(); p.commit(`${id} done`); },
  };
  p.commit('start');
  return p;
}
export const built = () => {
  const p = project();
  p.finish('WP-MAIL-01', '\n- Outcome: passed'); p.finish('WP-MEMBER-01'); p.finish('WP-LOAN-01');
  return p;
};
export const block = (out, title) => out.split(/\n(?=[A-Z][A-Z ]{3,}.*\n- )/).find((b) => b.trimStart().startsWith(title)) ?? '';
