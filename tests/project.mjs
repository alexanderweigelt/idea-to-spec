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
process.on('exit', () => made.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

// A throwaway copy of the example project "Leihladen" in its own Git repository.
export function project({ empty = false, from = null } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-')); made.push(dir);
  if (!empty) fs.cpSync(from ?? path.join(repo, 'tests/example'), dir, { recursive: true, verbatimSymlinks: true });
  const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_COMMITTER_DATE: `${1.8e9 + clock++} +0000` } });
  let clock = from ? 1000 : 0;
  if (!from) { git('init', '-q', '-b', 'main'); git('config', 'user.name', 'Erika Mustermann'); git('config', 'user.email', 'e@example.org'); git('config', 'commit.gpgsign', 'false');
  // Git must not tidy up in the background while a test runs.
  git('config', 'maintenance.auto', 'false'); git('config', 'gc.auto', '0');
  execFileSync('node', [setup, dir]); }
  const p = {
    dir, git,
    read: (f) => fs.readFileSync(path.join(dir, f), 'utf8'),
    write: (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); },
    edit: (f, from, to) => { const t = p.read(f); assert.ok(from instanceof RegExp ? from.test(t) : t.includes(from), `${f} does not contain ${from}`); p.write(f, t.replace(from, to)); },
    // The project lead agrees to the page as the script prints it, unless the test says otherwise.
    run: (...a) => {
      if (a[0] === 'approve' && a.includes('project-lead') && !a.includes('--page') && !a.includes('--said')) { const code = p.ask(...a.slice(1).filter((x) => !x.startsWith('--') && x !== 'project-lead')).code; if (code) a.push('--page', code); }
      return p.once(...a);
    },
    once: (...a) => {
      const r = spawnSync('node', ['scripts/spec-check.mjs', ...a], { cwd: dir, encoding: 'utf8' }); assert.equal(r.stderr.includes('    at '), false, r.stderr); return { out: r.stdout + r.stderr, page: r.stdout, code: r.status };
    },
    // The page to agree to, also if it was long and went into a file, and its code.
    ask: (...what) => { const r = p.once('ask', ...what), f = r.page.match(/made for you: (\S+)/)?.[1]; return { ...r, page: f ? fs.readFileSync(f, 'utf8') : r.page, code: r.out.match(/--page ([a-z]{6})/)?.[1], status: r.code }; },
    commit: (m = 'x') => { git('add', '-A'); git('commit', '-q', '--allow-empty', '-m', m); },
    pkg: (id) => `docs/packages/${id}.md`,
    set: (id, from, to) => p.edit(`docs/packages/${id}.md`, `Status: ${from}`, `Status: ${to}`),
    // Whatever was changed in finished packages counts as accepted that way.
    accept: () => { for (const f of fs.readdirSync(path.join(dir, 'docs/packages'), { withFileTypes: true })) if (f.isFile() && /^- Results: /m.test(p.read(`docs/packages/${f.name}`))) p.edit(`docs/packages/${f.name}`, /- Results: .*/, '- Results: open'); p.run(); },
    // A later package goes out after somebody has tried it with the rest.
    stage: (id, needs) => { p.write(p.pkg(id), fs.readFileSync(path.join(repo, 'tests/example', p.pkg('WP-STAGE-01')), 'utf8').replaceAll('WP-STAGE-01', id).replace(/- Needs: .*/, `- Needs: ${needs}`)); p.finish(id); },
    finish: (id, more = '') => { p.run(); p.edit(p.pkg(id), 'Status: ready', `Status: done${more}`); p.run(); p.commit(`${id} done`); },
  };
  if (!from) p.commit('start');
  return p;
}
// The same work is done only once for each run, everybody gets a copy.
const ready = new Map(), once = (name, make) => () => { if (!ready.has(name)) ready.set(name, make().dir); return project({ from: ready.get(name) }); };
export const built = once('built', () => {
  const p = project();
  p.finish('WP-MAIL-01', '\n- Outcome: passed'); p.finish('WP-MEMBER-01'); p.finish('WP-LOAN-01');
  return p;
});
// Everything is built, checked and tried, so a release may pass.
export const finished = once('finished', () => {
  const p = built(); p.finish('WP-LOAN-02'); p.finish('WP-PHONE-01', '\n- Outcome: passed'); p.finish('WP-STAGE-01'); p.finish('WP-REAL-01', '\n- Outcome: passed'); const r = p.run('--release'); assert.equal(r.code, 0, r.out);
  return p;
});
export const block = (out, title) => out.split(/\n(?=[A-Z][A-Z ]{3,}.*\n- )/).find((b) => b.trimStart().startsWith(title)) ?? '';
