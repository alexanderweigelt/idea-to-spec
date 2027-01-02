#!/usr/bin/env node
// Checks and refreshes the specification without AI. Needs Node 18+, nothing to install.
//
//   node scripts/spec-check.mjs                    refresh generated parts, show findings, open work, next step
//   node scripts/spec-check.mjs WP-BOOK-01         only this package: may it start, what is wrong with it
//   node scripts/spec-check.mjs work               only the packages: which is free, running, rejected or held
//   node scripts/spec-check.mjs read <subject> [topic or ID]...  what this subject has to know, in one piece; subjects: READERS below
//   node scripts/spec-check.mjs read <ID>...       only these, in full
//   node scripts/spec-check.mjs read days WP-BOOK-01  for builders and testers: how people live with what this package touches
//   node scripts/spec-check.mjs --check            same report, writes nothing (for automation)
//   node scripts/spec-check.mjs --release [stage]  passes only if everything is shown to be built, checked, approved and tried
//   node scripts/spec-check.mjs save "<what changed>"  shows which files and commits of this work would go where, and a code;
//                                                  the same with --ok <code> commits and pushes exactly that. Leave a file out: --without <file>
//                                                  takes out a note on something difficult? --now "<ID that holds it, or gone: why>; ..."
//   node scripts/spec-check.mjs next AC-BOOK       next number that was never used
//   node scripts/spec-check.mjs approve <ID, frame or stage title>... --by <role>      a stage title covers only what was never approved
//   node scripts/spec-check.mjs ask <ID, frame or stage title>...   the page to send when asking for approval; fill in its {{...}}
//                                                  ... --since <file>: only what differs from the page sent before
//                                                  approve ... --by project-lead needs it as sent: --message <file>, and again for each --since page,
//                                                  or, if they asked for the change themselves: --said "<their words>"
//                                                  the message is the page line for line; words of your own in it are shown to you first: --asked <code>
//                                                  page and words together ("yes, but ..."): it first shows what differs from the page
//   node scripts/spec-check.mjs approve <ID>... --assumptions --by <role>              also the assumptions there, if they were shown;
//                                                  those on the page sent with --message are agreed to with it
//   node scripts/spec-check.mjs same <ID>... --by <role>                      other words, same meaning
//   node scripts/spec-check.mjs no-rebuild <ID>... --by <role> --why "..."    what is built already complies, also with what a failed trial showed
//   node scripts/spec-check.mjs risk <ID>... --by project-lead --said "<their words>"  lives with an unchecked or uncovered risk
//
// It compares wording only. Whether two wordings mean the same is for a person or agent to judge.
// A "seal" is six letters computed from a wording. It shows which wording somebody agreed to.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

// ---------------------------------------------------------------- fixed words

const RULE_DOCS = {
  'REQUIREMENTS.md': { kind: 'CON', owner: 'project-lead' },
  'LEGAL.md': { kind: 'LEG', owner: 'legal' },
  'DESIGN.md': { kind: 'UI', owner: 'design' },
  'ARCHITECTURE.md': { kind: 'ARC', owner: 'architecture' },
  'SECURITY.md': { kind: 'SEC', owner: 'security' },
};
const OWNERS = ['project-lead', 'legal', 'design', 'architecture', 'security'];
const APPROVERS = [...OWNERS, 'delegated'];
const JUDGES = [...OWNERS, 'reviewer'];
const SOURCES = ['user', 'given', 'standard', 'delegated'];
const KINDS = ['build', 'clarify', 'remove', 'stage'];
const STATUSES = ['ready', 'building', 'review', 'rejected', 'held', 'done'];
const OUTCOMES = ['passed', 'failed', 'answered'];
const BEGUN = ['building', 'review', 'rejected', 'held'];
// What every topic answers once, each on its own line, so that none is dropped unnoticed.
const CASES = {
  'Joins later': 'Somebody or something is added when others have already begun. What counts for them from before?',
  'Leaves early': 'Somebody or something drops out before the end. What still counts for them afterwards?',
  'Comes back': 'Somebody returns after leaving or a long break. What do they find?',
  'Two at once': 'Two do it in the same moment.',
  'Interrupted or repeated': 'Slow or lost connection, back, reload, pressed twice.',
  'Corrected later': 'Something entered, agreed, paid or handed over is changed or taken back, even long after. Who has already acted on it?',
  'Unusual day or amount': 'Holiday, clock change, month end, nothing at all, very many.',
};
// The kinds of severe harm from WHAT_WEIGHS.md. Searching starts from them, before there is a criterion to confirm.
const ASKED = ['Country', 'Money and date', 'Wishes'];
const SUBJECTS = ['Requirements', 'Legal', 'Design', 'Architecture', 'Security', 'Review'];
const SUBJECT_OF = { legal: 'Legal', design: 'Design', architecture: 'Architecture', security: 'Security' };
const SKILL = {
  Requirements: 'spec-requirements', Legal: 'spec-requirements (its step "Legal")', Design: 'spec-design',
  Architecture: 'spec-architecture', Security: 'spec-security', Review: 'spec-review',
};
const META = ['Topic', 'Topics', 'Source', 'Applies to', 'Approved', 'Same meaning', 'No rebuild', 'Accepted risk', 'People notice',
  'Kind', 'Status', 'Round', 'Needs', 'Outcome', 'Urgent', 'Tried by', 'Released with'];
// Every section of a package has one reader. What stands under another heading, nobody reads.
const SECTIONS = ['Goal', 'Question', 'Who', 'Steps', 'Material', 'Passed when', 'Answer', 'Not part of this package', 'Check it with', 'Check', 'What stays', 'Data', 'Criteria', 'Renews', 'Removes', 'Rules', 'Referred to',
  'Unchecked', 'Failed', 'Exceptions', 'Known flaws', 'Not foreseen', 'Open defects', 'Cause', 'Held because', 'Notes'];

const REQ = 'docs/requirements', DEC = 'docs/decisions', PKG = 'docs/packages';
// Whose rules each subject needs word for word. Of all others it sees the titles and looks up what it meets.
const READERS = {
  requirements: { rules: ['CON'], cases: true, sources: true }, legal: { rules: ['CON', 'LEG'], sources: true }, design: { rules: ['CON', 'LEG'], cases: true },
  architecture: { rules: ['CON', 'LEG'], cases: true }, security: { rules: ['CON', 'LEG', 'ARC', 'ADR'], cases: true },
  review: { rules: ['CON', 'LEG', 'UI', 'ARC', 'ADR', 'SEC'], cases: true, sources: true, alone: true }, packages: { rules: ['CON'] }, days: { rules: [], cases: true, only: true },
};
const PACKAGE_LIST = `${PKG}/README.md`;
const ID_SOURCE = '(?:FR|AC|CON|LEG|UI|ARC|SEC|ADR|OQ|WP)-[A-Z][A-Z0-9]*-\\d{2,}';
const ID = new RegExp(`\\b${ID_SOURCE}\\b`, 'g');
const TITLED = new RegExp(`^(${ID_SOURCE})(?:\\s+[–—-]\\s+(.*))?$`);
const INSERTED = 'Inserted by scripts/spec-check.mjs from the linked files. Change it there, not here.';
const LONG_PRINT = 20000; // characters; agents cut longer output of a command, so it goes into a file
const LONG_CATALOG = 40; // above this many requirements every topic gets its own page
const MANY_WORDS = 1000; // rules that every package of a topic repeats; above this somebody should look, nothing stops
// What "save" commits. Code and trials stay with whoever writes them.
const SPEC_FILES = [...Object.keys(RULE_DOCS), 'README.md', 'CLAUDE.md', ':(glob)**/AGENTS.md', REQ, DEC, PKG, 'docs/topics', 'docs/templates', ...Object.keys(RULE_DOCS).map((f) => `docs/${f}`), 'docs/PLANNING_RULES.md', 'docs/WHAT_WEIGHS.md', 'docs/assets', 'scripts/spec-check.mjs'];
// Of these only the plan itself is certainly from this work. The rest may be somebody's unfinished draft, so it is pointed out.
const THE_PLAN = new RegExp(`^(${Object.keys(RULE_DOCS).map((f) => f.replace('.', '\\.')).join('|')}|(${[REQ, DEC, PKG, 'docs/topics'].join('|')})/.*\\.md)$`);

// ---------------------------------------------------------------- small helpers

const root = process.cwd();
const ids = (s) => [...new Set((s ?? '').match(ID) ?? [])];
const oneLine = (s) => s.replace(/\s+/g, ' ').trim();
const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');

function seal(text) {
  let n = parseInt(createHash('sha256').update(text).digest('hex').slice(0, 12), 16), out = '';
  for (let i = 0; i < 6; i++) { out += String.fromCharCode(97 + (n % 26)); n = Math.floor(n / 26); }
  return out;
}
const sealIn = (value) => value?.match(/\(seal ([a-z]{6})\)/)?.[1];
const roleIn = (value) => value?.trim().split(/[\s(]/)[0];

function git(...args) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 });
  } catch { return null; }
}

// A file as it was. Git may hold Windows line ends, and the project may be a folder inside a repository.
const asOf = (ref, file) => git('show', `${ref}:./${file}`)?.replace(/\r\n/g, '\n') ?? null;
const branchHere = () => git('symbolic-ref', '-q', 'HEAD')?.trim().replace(/^refs\/heads\//, '');

// Wording without anything that may change while the meaning stays: links, comments, line breaks.
function plain(text) {
  return oneLine(stripComments(text)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, (_, words) => ids(words)[0] ?? words)
    .replace(new RegExp(`\\(?\\b(${ID_SOURCE})\\b\\)?`, 'g'), '$1'));
}
const isLine = (word) => new RegExp(`^\\s*(?:[-*]\\s+)?${word}:`);
const dropLines = (text, re) => text.split('\n').filter((l) => !re.test(l)).join('\n');
// What has to be built. A trap is a hint for builders, not something to build.
const toBuild = (text) => plain(dropLines(text, isLine('Trap')).replace(/Assumption \(agreed\):/g, 'Assumption:'));
// What somebody agrees to. A new assumption waits for the next approval without stopping anyone.
const toAgree = (text) => plain(dropLines(dropLines(text, isLine('Trap')), isLine('Assumption')));
// The IDs a list is about: what each line begins with. What its reason mentions is not meant.
const LEADING = new RegExp(`^\\s*(?:[-*] +)?(${ID_SOURCE}(?:\\s*(?:[,;/&+]|\\band\\b|\\bund\\b)+(?:\\s*(?:and|und)\\b)?\\s*${ID_SOURCE})*)`);
// Another ID or number before the reason begins: a range, or words in between. Nobody can say what is meant.
const unclearIds = (l) => { const t = plain(l), m = t.match(LEADING); return !m || /\d/.test(t.slice(m[0].length).split(/[–—:.]| - /)[0]); };
const mentions = (l) => { const t = plain(l), m = t.match(LEADING); return m ? ids(t.slice(m[0].length)).filter((i) => !i.startsWith('WP-') && !ids(m[1]).includes(i)) : []; };
// A trap is shown to whoever starts ("read days"). Written into packages it would change all that share the rule.
const withoutTraps = (text) => (isTrap(text) ? dropLines(text, isLine('Trap')).replace(/\n{3,}/g, '\n\n').trim() : text);
const isTrap = (text) => text.split('\n').some((l) => isLine('Trap').test(l));
const listed = (text) => text.split('\n').flatMap((l) => ids(plain(l).match(LEADING)?.[1]));
const unlisted = (text) => text.split('\n').filter((l) => /^\S|^\s+([-*+]|\d+\.)\s/.test(l) && unclearIds(l));
const withWord = (text, word) => (text ?? '').split('\n').filter((l) => isLine(word).test(l)).map((l) => oneLine(l).replace(new RegExp(`^(?:- )?${word}: `), ''));
const LESS = 'Less than asked';
const hasOpenAssumption = (text) => (text ?? '').split('\n').some((l) => isLine('Assumption').test(l.replace(/^> ?/, '')));

// ---------------------------------------------------------------- reading markdown

function outline(text) {
  const lines = text.split('\n'), heads = [];
  let fence = null;
  lines.forEach((l, i) => {
    const f = l.match(/^\s*(?:>\s*)*(```+|~~~+)/)?.[1];
    if (f) { if (!fence) fence = f; else if (f.startsWith(fence)) fence = null; return; }
    const h = !fence && l.match(/^(#{1,6})\s+(.*?)\s*$/);
    if (h) heads.push({ level: h[1].length, title: h[2], line: i });
  });
  heads.forEach((h, k) => {
    h.own = [h.line + 1, heads[k + 1]?.line ?? lines.length];
    h.end = heads.slice(k + 1).find((x) => x.level <= h.level)?.line ?? lines.length;
    let i = h.own[0];
    h.meta = {}; h.metaLine = {};
    while (i < h.own[1] && !lines[i].trim()) i++;
    for (let m; i < h.own[1] && (m = lines[i].match(/^- ([A-Z][A-Za-z ]+):\s*(.*)$/)) && META.includes(m[1]); i++) {
      h.meta[m[1]] = m[2].trim(); h.metaLine[m[1]] = i;
    }
    h.body = lines.slice(i, h.own[1]).join('\n').trim();
    h.full = lines.slice(i, h.end).join('\n').trim();
  });
  return heads;
}
// A field written in another way is none: "Released With", "* Needs", "Release with". Above the first section stand only fields.
const oddFields = (h) => stripComments(h.body).split('\n').filter((l) => l.trim());
const section = (heads, title, level = 2) => heads.find((h) => h.level === level && h.title === title);
const inside = (heads, parent) => (parent ? heads.filter((h) => h.line > parent.line && h.line < parent.end) : []);

// Design values: nested YAML maps in the front matter and in ```yaml blocks, as in design.md.
function tokens(text) {
  const values = {}, blocks = [];
  const front = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (front) blocks.push(front[1]);
  for (const m of text.matchAll(/^```ya?ml\n([\s\S]*?)^```/gm)) blocks.push(m[1]);
  for (const block of blocks) {
    const stack = [];
    for (const l of block.split('\n')) {
      const m = l.match(/^(\s*)(["']?)([\w.-]+)\2:\s*(.*?)\s*$/);
      if (!m) continue;
      while (stack.length && stack.at(-1).indent >= m[1].length) stack.pop();
      stack.push({ indent: m[1].length, key: m[3] });
      const quoted = m[4].match(/^(["'])(.*?)\1/);
      const value = quoted ? quoted[2] : m[4].replace(/\s+#.*$/, '');
      if (value) values[stack.map((s) => s.key).join('.')] = value;
    }
  }
  return values;
}
function withValues(text, values, missing = []) {
  const look = (name, depth) => {
    const direct = values[name];
    const v = direct ?? Object.entries(values).filter(([k]) => k.startsWith(name + '.'))
      .map(([k, x]) => `${k.slice(name.length + 1)} ${x}`).join(', ');
    if (!v) return null;
    return depth > 5 ? v : v.replace(/\{([\w-]+(?:\.[\w-]+)+)\}/g, (all, n) => look(n, depth + 1) ?? all);
  };
  return text.replace(/`?\{([\w-]+(?:\.[\w-]+)+)\}`?/g, (all, name) => {
    const v = look(name, 0);
    if (!v) { missing.push(name); return all; }
    return `${name} (${v})`;
  });
}

// ---------------------------------------------------------------- the project in memory

// Read as something else, its letters would be lost with the next writing.
function utf8(p, f) {
  const b = fs.readFileSync(p), t = b.toString('utf8');
  if (!Buffer.from(t).equals(b)) stop(`${f} is not written in UTF-8. Nothing was done. Save it again in this encoding, its letters stay then.`);
  return t;
}
function loadFiles() {
  const files = new Map();
  const add = (f) => { const p = path.join(root, f); if (fs.existsSync(p)) files.set(f, utf8(p, f).replace(/\r\n/g, '\n')); };
  Object.keys(RULE_DOCS).forEach(add);
  for (const dir of [REQ, DEC, PKG]) {
    const p = path.join(root, dir);
    if (fs.existsSync(p)) fs.readdirSync(p).filter((f) => f.endsWith('.md')).sort().forEach((f) => add(`${dir}/${f}`));
  }
  return files;
}

// A link that leads elsewhere would change or publish what is not this project.
function leadsOut(f) {
  let at = path.join(root, f);
  while (!fs.lstatSync(at, { throwIfNoEntry: false })) at = path.dirname(at);
  const home = fs.realpathSync(root);
  try { const real = fs.realpathSync(at); return real !== home && !real.startsWith(home + path.sep); } catch { return true; }
}
// Files in a folder of ours that loadFiles passes by.
const unread = (dir, at = dir) => (fs.existsSync(path.join(root, at)) ? fs.readdirSync(path.join(root, at), { withFileTypes: true }) : []).filter((e) => !e.name.startsWith('.')).flatMap((e) => {
  const f = `${at}/${e.name}`;
  return e.isDirectory() ? unread(dir, f) : /\.(md|markdown|txt)$/i.test(e.name) && (at !== dir || !e.name.endsWith('.md')) && e.name !== 'AGENTS.md' ? [f] : [];
});
// What Git does not hold yet is copied before it is replaced. The name comes from the content, so the same is kept once.
function keepCopy(f, now) {
  if (asOf('HEAD', f) === now.replace(/\r\n/g, '\n')) return null;
  const inGit = git('rev-parse', '--git-common-dir')?.trim(), dir = inGit ? path.resolve(root, inGit, 'spec-backup') : path.join(root, '.spec-backup'), to = path.join(dir, `${createHash('sha256').update(now).digest('hex').slice(0, 10)}-${path.basename(f)}`);
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(to)) fs.copyFileSync(path.join(root, f), to);
  return path.relative(root, to);
}

// One file into its statements. Pure, so that old versions from Git can be read the same way.
function parseFile(file, text, note = () => {}) {
  const heads = outline(text), out = [];
  const base = (h, id, title) => ({ id, title: title ?? '', file, line: h.line + 1, meta: h.meta, kind: id.split('-')[0] });
  if (file.startsWith(REQ + '/')) {
    const h = heads[0], t = h?.level === 1 && h.title.match(TITLED);
    if (!t || !t[1].startsWith('FR-')) { note(file, 1, 'The first line does not name the requirement.', 'Start with "# FR-GROUP-01 – Title".'); return out; }
    for (const x of heads.slice(1)) if (x.level === 2 && !['Statement', 'Why', 'Acceptance criteria'].includes(x.title) || x.level > 3 || x.level === 3 && !inside(heads, section(heads, 'Acceptance criteria')).includes(x)) note(file, x.line + 1, `Nobody reads or agrees to what stands under "${x.title}".`, 'Write a promise under "## Statement" or as a criterion "### AC-GROUP-01 – Title" under "## Acceptance criteria".', x.title === 'Cases' ? { level: 'look' } : {}); // an earlier template had it
    for (const l of oddFields(h)) note(file, h.line + 1, `Nobody reads "${l.trim().slice(0, 60)}" above "## Statement".`, 'Correct the name of the field, or write it under "## Statement".');
    const st = section(heads, 'Statement'), why = section(heads, 'Why');
    const fr = { ...base(h, t[1], t[2]), topic: h.meta.Topic, body: st?.full ?? '', why: why?.full ?? '', owner: 'project-lead' };
    fr.criteria = inside(heads, section(heads, 'Acceptance criteria')).filter((x) => x.level === 3).flatMap((x) => {
      const a = x.title.match(TITLED);
      if (!a || !a[1].startsWith('AC-')) { note(file, x.line + 1, `"${x.title}" does not name a criterion.`, 'Write "### AC-GROUP-01 – Title".'); return []; }
      return [{ ...base(x, a[1], a[2]), topic: fr.topic, body: x.body, owner: 'project-lead', parent: fr }];
    });
    fr.agree = seal([fr.body, ...fr.criteria.flatMap((c) => [c.id, c.body])].map(toAgree).join('\n'));
    out.push(fr, ...fr.criteria);
  } else if (file.startsWith(DEC + '/')) {
    const h = heads.find((x) => x.level === 1), t = h?.title.match(TITLED);
    if (!t || !t[1].startsWith('ADR-')) { note(file, 1, 'The title does not name the decision.', 'Write "# ADR-GROUP-01 – Title".'); return out; }
    const status = text.match(/^---\n[\s\S]*?^status:\s*["']?(.*?)["']?\s*$[\s\S]*?^---/m)?.[1] ?? '';
    const d = { ...base(h, t[1], t[2]), body: section(heads, 'Decision Outcome')?.body ?? '', owner: 'architecture', status, rule: true };
    d.active = status === 'accepted';
    d.unclear = !new RegExp(`^(proposed|accepted|rejected|deprecated|superseded by (ADR-[A-Z][A-Z0-9]*-\\d{2,}|\\[.*\\]\\(.*\\)))$`).test(status);
    if (d.unclear) note(file, 1, 'The decision has no valid status.', 'Put "status: accepted" or "status: superseded by ADR-..." between two --- lines at the top.');
    out.push(d);
  } else if (RULE_DOCS[file]) {
    const { kind, owner } = RULE_DOCS[file], values = tokens(text);
    for (const h of heads) {
      const t = h.title.match(TITLED);
      if (!t && (/^[A-Z]{2,4}-\S*\d/.test(h.title) || h.meta['Applies to'])) note(file, h.line + 1, `"${h.title}" is no rule anybody would find.`, `Write "### ${kind}-GROUP-01 – Title".`);
      if (!t) continue;
      if (!t[1].startsWith(kind + '-')) { note(file, h.line + 1, `${t[2] ?? 'A rule'} (${t[1]}) has the wrong kind for this file.`, `Rules in ${file} start with ${kind}-.`); continue; }
      const missing = [];
      const r = { ...base(h, t[1], t[2]), body: withValues(h.body, values, missing), owner, rule: true, active: true };
      missing.forEach((m) => note(file, h.line + 1, `${r.title} (${r.id}) uses the value {${m}}, which does not exist.`, 'Correct the name or add the value to the design values.'));
      if (h.end > h.own[1]) note(file, h.line + 1, `${r.title} (${r.id}) contains further headings, their text would get lost.`, 'Give each its own rule or use a list.');
      out.push(r);
    }
  }
  for (const r of out) {
    if (r.rule) {
      r.applies = plain(r.meta['Applies to'] ?? '').split(',').map((s) => s.trim()).filter(Boolean);
      r.agree = seal(toAgree(r.body) + '\n' + r.applies.join(','));
    }
    r.build = seal(toBuild(r.body));
  }
  return out;
}

const listSection = (heads, title) => {
  const s = section(heads, title);
  return inside(heads, s).filter((h) => h.level === 3).flatMap((h) => {
    const t = h.title.match(TITLED);
    if (!t) return [];
    const [note, rest] = splitOnce(h.body, /<!-- wording ([a-z]{6}) -->\n?/);
    return [{
      id: t[1], title: t[2] ?? '', line: h.line + 1, seal: rest?.[0], wording: rest?.[1]?.replace(/<!-- end -->[\s\S]*$/, '').trim() ?? '',
      before: note.match(/<!-- before -->\n([\s\S]*?)\n<!-- \/before -->/)?.[1].replace(/^> ?/gm, ''),
      replaces: ids(note.match(/^- Replaces: (.*)$/m)?.[1]), parts: ids(note.match(/^- Renews the parts built in: (.*)$/m)?.[1]),
      statement: note.replace(/<!-- before -->[\s\S]*?<!-- \/before -->/, '').match(/^>.*(?:\n>.*)*/m)?.[0].replace(/^> ?/gm, ''),
      builtIn: ids(note.match(/^- Built in: (.*)$/m)?.[1]), topic: note.match(/^- Topic: (.*)$/m)?.[1], from: ids(note.match(/^- From: (.*)$/m)?.[1])[0],
    }];
  });
};
function splitOnce(s, re) {
  const m = s.match(re);
  return m ? [s.slice(0, m.index), [m[1], s.slice(m.index + m[0].length)]] : [s, null];
}

function parsePackage(file, text) {
  const heads = outline(text), h = heads[0], t = h?.level === 1 && h.title.match(TITLED);
  if (!t || !t[1].startsWith('WP-')) return null;
  const p = { id: t[1], title: t[2] ?? '', file, line: 1, text, heads, meta: h.meta, kind: 'WP' };
  p.type = h.meta.Kind; p.status = h.meta.Status; p.round = Number(h.meta.Round ?? 0); p.needs = ids(h.meta.Needs);
  p.outcome = h.meta.Outcome; p.urgent = h.meta.Urgent === 'yes';
  p.words = (name) => stripComments(section(heads, name)?.full ?? '').trim();
  p.criteria = listSection(heads, 'Criteria'); p.renews = listSection(heads, 'Renews');
  p.removes = listSection(heads, 'Removes'); p.rules = listSection(heads, 'Rules');
  p.unchecked = listed(p.words('Unchecked')); p.failed = listed(p.words('Failed')); p.exceptions = listed(p.words('Exceptions')); p.flaws = listed(p.words('Known flaws'));
  p.topics = (h.meta.Topics ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  p.tried = h.meta['Tried by']; p.with = ids(h.meta['Released with']); p.build = seal(['Goal', 'Question', 'Passed when', 'Answer'].map((n) => plain(p.words(n))).join('\n'));
  p.done = p.status === 'done'; p.begun = BEGUN.includes(p.status);
  return p;
}

function frameAndStages(heads) {
  const frameText = [heads[0]?.level === 1 ? heads[0].body : '', ...['Goal', 'Users', 'Constraints'].map((n) => (n === 'Constraints' ? section(heads, n)?.body : section(heads, n)?.full) ?? '')];
  const frame = { id: 'frame', title: 'Goal and users', file: 'REQUIREMENTS.md', line: 1, meta: heads[0]?.meta ?? {}, owner: 'project-lead', agree: seal(frameText.map(toAgree).join('\n')), body: frameText.join('\n'), ask: section(heads, 'Goal')?.body ?? '', source: section(heads, 'Goal')?.meta.Source };
  const stages = inside(heads, section(heads, 'Stage')).filter((h) => h.level === 3).map((h) => {
    const sub = inside(heads, h).find((x) => x.level === 4 && x.title === 'Subjects');
    const subjects = {};
    for (const m of (sub?.body ?? '').matchAll(/^- (\w+):\s*(.*)$/gm)) subjects[m[1]] = m[2].trim();
    const body = sub ? h.full.replace(/^#### Subjects[\s\S]*?(?=^#### |(?![\s\S]))/m, '') : h.full;
    return { body, ask: h.body, id: h.title, title: h.title, file: 'REQUIREMENTS.md', line: h.line + 1, meta: h.meta, subjects, owner: 'project-lead',
      topics: (h.meta.Topics ?? '').split(',').map((s) => s.trim()).filter(Boolean), agree: seal(toAgree(body) + '\n' + (h.meta.Topics ?? '')) };
  });
  return { frame, stages };
}

function build(files) {
  const findings = [];
  const note = (file, line, what, help, extra = {}) => findings.push({ level: 'fix', file, line, what, help, topic: null, ...extra });
  const all = new Map(), pkgs = new Map(), requirements = [], rules = [];
  const put = (s) => {
    if (all.has(s.id)) note(s.file, s.line, `The ID ${s.id} (${s.title}) is already used for "${all.get(s.id).title}" in ${all.get(s.id).file}.`, `Take the number from "spec-check.mjs next ${s.id.replace(/-\d+$/, '')}".`);
    else { all.set(s.id, s); titles.set(s.id, s.title); }
  };
  for (const [file, text] of files) {
    if (file === PACKAGE_LIST) continue;
    if (file.startsWith(PKG + '/')) {
      const p = parsePackage(file, text);
      if (p) { put(p); pkgs.set(p.id, p); } else note(file, 1, 'The first line does not name the package.', 'Start with "# WP-GROUP-01 – Title".');
      continue;
    }
    for (const s of parseFile(file, text, note)) {
      put(s);
      if (s.kind === 'FR') requirements.push(s);
      if (s.rule) rules.push(s);
    }
  }
  const text = files.get('REQUIREMENTS.md') ?? '', heads = outline(text);
  const { frame, stages } = frameAndStages(heads);
  const topics = inside(heads, section(heads, 'Topics')).filter((h) => h.level === 3).map((h) => ({ name: h.title, line: h.line + 1, purpose: stripComments(h.body.split('<!-- catalog -->')[0]).trim(),
    cases: stripComments(inside(heads, h).find((x) => x.level === 4 && x.title === 'Cases')?.body.split('<!-- catalog -->')[0] ?? '').trim() }));
  const days = inside(heads, section(heads, 'Real days')).filter((h) => h.level === 3).map((h) => {
    const part = (name) => stripComments(inside(heads, h).find((x) => x.level === 4 && x.title === name)?.body ?? '').trim();
    return { name: h.title, line: h.line + 1, topics: (h.meta.Topics ?? '').split(',').map((x) => x.trim()), full: stripComments(h.full).trim(), told: stripComments(h.body), steps: part('Steps'), each: part("Each one's day"), cases: part('Disturbed') };
  });
  const questions = [];
  for (const file of Object.keys(RULE_DOCS)) {
    const all = (files.get(file) ?? '').split('\n');
    for (const [i, l] of all.entries()) {
      if (!/^\s*[-*]\s+\W*OQ\b/i.test(l)) continue;
      // A question may run over several lines, and "blocks" stand on the last.
      let end = i + 1; while (end < all.length && /^\s+\S/.test(all[end]) && !/^\s*[-*]\s/.test(all[end])) end++;
      const m = oneLine(all.slice(i, end).join(' ')).match(new RegExp(`^- (OQ-[A-Z][A-Z0-9]*-\\d{2,}) [–—-] (.*)$`)), blocks = m?.[2].match(/\(blocks:\s*([^)]+)\)/i);
      if (!m || !blocks && /\bblocks?\b/i.test(m[2])) note(file, i + 1, `Nobody can read whom "${oneLine(l).slice(0, 60)}" holds up.`, 'Write "- OQ-GROUP-01 – Question? Recommendation: ... (blocks: topic)".');
      if (!m) continue;
      const q = { id: m[1], title: m[2].split(/(?<=\?)\s|\(blocks:/i)[0], file, line: i + 1, kind: 'OQ', text: m[2], blocks: blocks?.[1].split(',').map((s) => s.trim()) ?? [] };
      put(q); questions.push(q);
    }
  }
  const needed = inside(heads, section(heads, 'Later')).find((h) => h.level === 3 && h.title === 'Needed for the goal');
  const later = needed && stripComments(needed.body).split(/\n(?=- )/).map((x) => x.trim()).filter((x) => /^- /.test(x) && !/^- Nothing\b/.test(x) && !/\{\{/.test(x)).map((x) => ({
    what: oneLine(x.split(/\s*(?:\n\s*- )?Severe:/)[0].slice(2)), severe: [...x.matchAll(/Severe:\s*(\S.*)/g)].map((y) => y[1].trim()) }));
  const model = { later, days, files, findings, note, all, pkgs, requirements, rules, frame, topics, stages, questions, heads };
  history(model);
  return model;
}

// ---------------------------------------------------------------- agreed? built? open?

const agreed = (s) => Boolean(s.meta.Approved) && [sealIn(s.meta.Approved), sealIn(s.meta['Same meaning'])].includes(s.agree);
const judgedSame = (s) => sealIn(s.meta['Same meaning']) === s.build || sealIn(s.meta['No rebuild']) === s.build;
// The same meaning fails the same way. Only "no-rebuild" with its reason answers what failed.
const answered = (s) => sealIn(s.meta['No rebuild']) === s.build && !/– same meaning$/.test(s.meta['No rebuild']);
const riskTaken = (s) => sealIn(s.meta['Accepted risk']) === s.build;
const isRisk = (s) => s.rule && /^[A-Z]+-RISK-/.test(s.id);
// A technical rule its subject decided itself. The project lead answers for promises, constraints and risks, not for these.
const ownRule = (s) => Boolean(s.rule) && s.owner !== 'project-lead' && !isRisk(s) && ['standard', 'delegated'].includes(roleIn(s.meta.Source)?.replace(/,$/, ''));
// A rule names everything, topics, single requirements or criteria. A scope is a list of topic names and such IDs.
const appliesTo = (r, scope) => r.active && (r.applies.includes('everything') || r.applies.some((t) => scope.includes(t)));
function scopeOf(m, p, topics = p.topics) {
  const from = (e) => [e.id, m.all.get(e.id)?.parent?.id ?? e.from, m.all.get(e.id)?.topic];
  const built = (id) => m.latest?.(id).flatMap(from) ?? [];
  const parts = p.renews.flatMap((e) => partsOf(m, p, e));
  return [...topics, ...p.criteria.flatMap(from), ...p.removes.flatMap((e) => [...from(e), ...built(e.id)]), ...parts.filter((q) => q !== p).flatMap((q) => q.criteria.flatMap(from))].filter(Boolean);
}

// Where a renewed rule is built in: what is open, what the package says, or what made an exception from it.
function partsOf(m, p, e) {
  const open = m.open?.find((o) => o.s.id === e.id)?.parts;
  if (open) return open;
  const said = e.parts.map((x) => m.pkgs.get(x)).filter(Boolean);
  return said.length ? said : [...m.pkgs.values()].filter((q) => q !== p && (q.type === 'build' && q.exceptions.includes(e.id) || q.done && q.flaws.includes(e.id)));
}

function needsAll(m, p, seen = new Set()) {
  for (const n of p.needs) if (!seen.has(n)) { seen.add(n); const q = m.pkgs.get(n); if (q) needsAll(m, q, seen); }
  return seen;
}

// A failed trial that does not say what failed has proved nothing.
const failedIn = (p, id) => p.failed.includes(id) || p.outcome === 'failed' && !p.failed.length;

function history(m) {
  const done = [...m.pkgs.values()].filter((p) => p.done);
  // What came before a package: what it needed and what it replaced, over any number of steps.
  const before = (p, seen = new Set()) => {
    for (const n of [...p.needs, ...[...p.criteria, ...p.removes, ...p.renews].flatMap((e) => [...e.replaces, ...e.parts, ...e.builtIn])]) if (!seen.has(n)) { seen.add(n); const q = m.pkgs.get(n); if (q) before(q, seen); }
    return seen;
  };
  const deep = new Map(done.map((p) => [p.id, before(p)]));
  // Every finished package says what it built, checked or removed. The newest word on each criterion counts.
  m.records = new Map();
  for (const p of done) {
    for (const [list, state] of [[p.criteria.filter((e) => e.id.startsWith('AC-')), null], [p.removes, 'removed']]) for (const e of list) {
      if (!m.records.has(e.id)) m.records.set(e.id, []);
      m.records.get(e.id).push({ ...e, pkg: p, state: state ?? (failedIn(p, e.id) ? 'failed' : p.unchecked.includes(e.id) || p.type === 'clarify' && p.outcome !== 'passed' && !p.failed.length ? 'unchecked' : 'checked') });
    }
  }
  const newest = (list) => list.filter((r) => !list.some((o) => o !== r && deep.get(o.pkg.id).has(r.pkg.id)));
  // Whoever tries several packages together has the last word on a criterion, too, though that package builds none.
  for (const p of done) for (const id of new Set([...p.unchecked, ...p.failed])) {
    const list = m.records.get(id);
    if (list && !list.some((r) => r.pkg === p)) list.push({ ...newest(list.filter((r) => !r.mark))[0], pkg: p, state: failedIn(p, id) ? 'failed' : 'unchecked', mark: true });
  }
  m.latest = (id) => newest(m.records.get(id) ?? []);
  // A trial or later check builds nothing.
  const builtIn = (id) => newest((m.records.get(id) ?? []).filter((r) => r.pkg.type !== 'clarify' && !r.mark)).filter((r) => r.state !== 'removed');
  const open = [...m.pkgs.values()].filter((p) => !p.done);
  m.open = [];
  for (const fr of m.requirements) for (const c of fr.criteria) {
    const last = m.latest(c.id).filter((r) => r.state !== 'removed');
    let why = null;
    if (!last.length || !builtIn(c.id).length) why = 'new';
    else if (last.some((r) => r.state === 'failed' && (r.seal === c.build || judgedSame(c)))) why = 'failed';
    else if (last.some((r) => r.seal !== c.build) && !judgedSame(c)) why = 'changed';
    if (why) m.open.push({ why, s: c, topic: c.topic, old: last[0]?.wording, by: open.filter((p) => p.type === 'build' && p.criteria.some((e) => e.id === c.id)) });
  }
  m.proven = (c) => riskTaken(c) || builtIn(c.id).length > 0 && m.latest(c.id).every((r) => r.state === 'checked' && (r.seal === c.build || judgedSame(c)));
  m.built = (id) => builtIn(id);
  const removed = (id) => m.latest(id).every((r) => r.state === 'removed');
  for (const [id] of m.records) {
    if (m.all.has(id) || removed(id)) continue;
    const r = m.latest(id).find((x) => x.state !== 'removed');
    m.open.push({ why: 'struck', s: { id, title: r.title, file: r.pkg.file }, topic: r.topic ?? null, old: r.wording, by: open.filter((p) => p.removes.some((e) => e.id === id)) });
  }
  m.unchecked = [];
  for (const fr of m.requirements) for (const c of fr.criteria) {
    const r = builtIn(c.id).length && m.latest(c.id).find((x) => x.state === 'unchecked');
    if (r && !riskTaken(c)) m.unchecked.push({ s: c, pkg: r.pkg, words: lineWith(r.pkg.words('Unchecked'), c.id), by: open.filter((p) => p.type === 'clarify' && p.criteria.some((e) => e.id === c.id)) });
  }
  // A changed rule reaches everything built under it.
  m.lives = (p) => p.done && ['build', 'remove'].includes(p.type) && p.criteria.some((e) => m.all.has(e.id) && builtIn(e.id).some((r) => r.pkg === p));
  m.reworded = m.requirements.filter((fr) => {
    const said = fr.criteria.flatMap((c) => builtIn(c.id)).map((r) => r.statement).filter(Boolean);
    return said.length && !said.some((s) => toBuild(s) === toBuild(fr.body)) && !m.open.some((o) => fr.criteria.includes(o.s)) && sealIn(fr.meta['Same meaning']) !== fr.agree;
  });
  const perRule = new Map();
  const miss = (id, p, item) => { if (!perRule.has(id)) perRule.set(id, { ...item, parts: [] }); perRule.get(id).parts.push(p); };
  for (const p of done.filter(m.lives)) {
    const renewed = (id) => newest(done.flatMap((q) => q.renews.filter((e) => e.id === id && (q === p || e.parts.includes(p.id))).map((e) => ({ ...e, pkg: q }))));
    for (const r of m.rules.filter((x) => appliesTo(x, scopeOf(m, p)) && (!p.exceptions.includes(x.id) || renewed(x.id).length))) {
      const by = renewed(r.id), now = by.length ? by : p.rules.filter((e) => e.id === r.id);
      if (now.length && now.every((e) => e.seal === r.build)) continue;
      if (judgedSame(r)) continue;
      miss(r.id, p, { why: now.length ? 'changed rule' : 'new rule', s: r, old: now[0]?.wording });
    }
    // A replaced decision stays in its file. Where the new one does not apply, the old one is still built in.
    const replaced = (r) => r?.kind === 'ADR' && /^(superseded|deprecated|rejected)/.test(r.status) && !ids(r.status).some((n) => { const s = m.all.get(n); return s?.active && appliesTo(s, scopeOf(m, p)); });
    const takenOut = (id) => done.some((q) => q.removes.some((e) => e.id === id && [...e.builtIn, ...e.replaces].includes(p.id)));
    for (const e of p.rules) if ((!m.all.has(e.id) || replaced(m.all.get(e.id))) && !takenOut(e.id)) miss(e.id, p, { why: 'dropped rule', s: { id: e.id, title: e.title, file: p.file, body: '' }, old: e.wording });
  }
  // The last word on a rule, for each place it is built in: from whoever built, renewed or tried it there. A bad word from somebody who names no such place counts everywhere.
  const holds = (q, id) => [...q.rules, ...q.renews].some((e) => e.id === id), bad = (q, id) => failedIn(q, id) ? 'failed' : q.unchecked.includes(id) ? 'unchecked' : null;
  const tries = (q, id) => !holds(q, id) && (q.criteria.some((e) => e.id === id) || q.failed.includes(id) || q.unchecked.includes(id));
  m.words = (r, p) => newest(done.filter((q) => q === p ? !p.exceptions.includes(r.id) : q.renews.some((e) => e.id === r.id && e.parts.includes(p.id))
    || tries(q, r.id) && (deep.get(q.id).has(p.id) || bad(q, r.id) && !done.some((x) => holds(x, r.id) && deep.get(q.id).has(x.id))))
    .map((q) => { const e = q.criteria.find((x) => x.id === r.id), state = bad(q, r.id) ?? 'checked'; return { pkg: q, state: state === 'failed' && e?.seal && e.seal !== r.build && answered(r) ? 'checked' : state }; }));
  for (const p of done.filter(m.lives)) for (const r of m.rules.filter((x) => x.active && (appliesTo(x, scopeOf(m, p)) || holds(p, x.id)))) for (const w of m.words(r, p)) {
    if (w.state === 'failed') miss(r.id, p, { why: 'failed', s: r, old: null });
    else if (w.state === 'unchecked' && !riskTaken(r) && !m.unchecked.some((u) => u.s === r && u.pkg === w.pkg)) m.unchecked.push({ s: r, pkg: w.pkg, words: lineWith(w.pkg.words('Unchecked'), r.id), by: open.filter((q) => q.type === 'clarify' && q.criteria.some((e) => e.id === r.id)) });
  }
  // Noted at the acceptance because it does little harm. A later package that builds the same criterion or rule anew takes it over.
  m.flaws = [];
  const carries = (w, p, id) => ['build', 'remove'].includes(w.type) && w !== p && (w.renews.some((e) => e.id === id && (e.parts.includes(p.id) || p.type === 'stage')) || w.criteria.some((e) => e.id === id));
  for (const p of done) for (const line of p.words('Known flaws').split('\n')) for (const id of listed(line)) {
    const s = m.all.get(id);
    if (!s || done.some((w) => carries(w, p, id) && !deep.get(p.id).has(w.id))) continue;
    m.flaws.push({ s, pkg: p, words: oneLine(line).replace(/^- /, ''), by: open.filter((w) => carries(w, p, id) || w.renews.some((e) => e.id === id)) });
  }
  for (const item of perRule.values()) {
    m.open.push({ ...item, topic: item.s.applies?.includes('everything') ? null : item.parts[0].topics[0], by: open.filter((p) => [...p.renews, ...p.removes].some((e) => e.id === item.s.id)) });
  }
}
const lineWith = (text, id) => oneLine(text.split('\n').find((l) => l.includes(id)) ?? '').replace(/^- /, '');

// ---------------------------------------------------------------- generated parts

const rel = (from, to) => path.posix.relative(path.posix.dirname(from), to) || path.posix.basename(to);
const slug = (h) => h.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
function target(s, from) {
  const anchor = s.kind === 'AC' || (s.rule && s.kind !== 'ADR') ? '#' + slug(`${s.id} – ${s.title}`) : '';
  return s.file === from ? anchor || rel(from, s.file) : rel(from, s.file) + anchor;
}
const link = (s, from) => `[${s.title.replace(/[[\]]/g, '')} (${s.id})](${target(s, from)})`;

// Links move with the text they stand in.
const moveLinks = (text, from, to) => text.replace(/\]\((?!https?:|mailto:|#)([^)\s]+)\)/g, (_, p) => `](${rel(to, path.posix.normalize(path.posix.join(path.posix.dirname(from), p)))})`)
  .replace(/\]\(#([^)\s]+)\)/g, (_, a) => `](${rel(to, from)}#${a})`);

// People write a bare ID, the script adds the words and the link.
function addWords(m, file, text) {
  let fence = false, comment = false, generated = false;
  return text.split('\n').map((l) => {
    if (/^\s*(```|~~~)/.test(l)) { fence = !fence; return l; }
    if (l.includes('<!-- catalog -->') || l.includes(INSERTED)) generated = true;
    if (l.includes('<!-- /catalog -->') || /^## /.test(l)) generated = false;
    if (l.includes('<!--') && !l.includes('-->')) comment = true;
    const skip = fence || comment || generated || /^#|^- OQ-|^- (Topic|Topics|Approved):/.test(l) || l.includes('<!--');
    if (l.includes('-->')) comment = false;
    if (skip) return l;
    return l.split(/(\[[^\]]*\]\([^)]*\)|`[^`]*`)/).map((part, i) => {
      if (i % 2) {
        const x = part.match(/^\[([^\]]*)\]\(([^)]*)\)$/), s = x && m.all.get(ids(x[1])[0]);
        return s && s.kind !== 'OQ' && x[2] !== target(s, file) ? `[${x[1]}](${target(s, file)})` : part;
      }
      return part.replace(new RegExp(`(\\()?\\b(${ID_SOURCE})\\b(\\))?`, 'g'), (all, a, id, b) => {
        const s = m.all.get(id);
        if (!s || s.file === file && s.kind === 'WP') return all;
        return a && b ? `([${id}](${target(s, file)}))` : `${a ?? ''}${link(s, file)}${b ?? ''}`;
      });
    }).join('');
  }).join('\n');
}

// What still has to be finished first. Behind a finished package nothing waits any more.
function needsOpen(m, p, seen = new Set()) {
  for (const n of p.needs) { const q = m.pkgs.get(n); if (q && !q.done && !seen.has(n)) { seen.add(n); needsOpen(m, q, seen); } }
  return seen;
}

const quote = (s) => s.split('\n').map((l) => ('> ' + l).trimEnd()).join('\n');

// The wording a package had when work on it began, from Git: merging a changed plan must not hide the change.
function wordingAtStart(p) {
  if (p.start) return p.start;
  p.start = new Map();
  for (const h of (git('log', '--format=%H', '-G^- (Status|Round):', '--', p.file) ?? '').split('\n').filter(Boolean)) {
    const q = parsePackage(p.file, asOf(h, p.file) ?? '');
    if (!q?.begun) break;
    p.start = new Map([...q.criteria, ...q.renews, ...q.rules].filter((e) => e.seal).map((e) => [e.id, e]));
  }
  return p.start;
}

// Once work has begun, a changed wording waits for its agreement. Otherwise "done" would record what nobody built.
function inForce(s, p, old) {
  const whole = s.parent ?? s;
  if (!p.begun || !whole.meta.Approved || agreed(whole)) return { body: s.body, build: s.build, statement: whole.body };
  const then = agreedWording(whole), own = s.parent ? then?.criteria.find((c) => c.id === s.id) : then;
  if (own) return { body: own.body, build: own.build, statement: then.body, waiting: own.build !== s.build };
  return old?.seal ? { wording: old.wording, build: old.seal, statement: whole.body, waiting: old.seal !== s.build } : { body: s.body, build: s.build, statement: whole.body };
}

function entry(m, p, s, old, notes, first) {
  const now = inForce(s, p, old), move = (x) => moveLinks(x, s.file, p.file).trim(), whole = s.parent ?? s;
  const wording = withoutTraps(now.wording ?? move(now.body)), statement = first ? move(now.statement) : '';
  let before = p.begun ? wordingAtStart(p).get(s.id)?.wording ?? old?.before ?? old?.wording : null;
  // A new assumption is no change somebody agreed to. It gets its own words below.
  if (before && (seal(toBuild(before)) === now.build || toAgree(before) === toAgree(wording))) before = null;
  const from = s.rule ? `[${s.kind === 'ADR' ? 'decision record' : s.file}](${target(s, p.file)})` : link(whole, p.file);
  const flaws = m.flaws.filter((x) => x.s.id === s.id && x.by.includes(p)).map((x) => `- Known flaw in ${link(x.pkg, p.file)}, little harm there, weigh it anew for what you build here: ${moveLinks(x.words, x.pkg.file, p.file)}`);
  const lines = [`### ${s.id} – ${s.title}`, `- From: ${from}`, ...notes, ...flaws];
  if (statement) lines.push('', quote(statement));
  if (before) lines.push('', `**Changed since work began.${agreed(whole) ? ` Agreed by: ${roleIn(whole.meta.Approved)}.` : ''}** Before:`, '<!-- before -->', quote(before), '<!-- /before -->');
  if (now.waiting) lines.push('', '**Another wording is proposed, but nobody has agreed yet. This one applies:**');
  if (hasOpenAssumption(wording) || hasOpenAssumption(statement)) lines.push('', '**Nobody has agreed to the line marked "Assumption:" yet. It applies until somebody decides otherwise.**');
  lines.push('', `<!-- wording ${now.build} -->`, wording, '<!-- end -->');
  return lines.join('\n');
}

function renderPackage(m, p) {
  if (p.done) return p.text;
  const find = (list, id) => list.find((e) => e.id === id);
  const replaces = (id) => {
    const r = m.latest(id).map((x) => x.pkg).filter((q) => q.id !== p.id);
    return r.length ? [`- Replaces: ${r.map((q) => link(q, p.file)).join(', ')}`] : [];
  };
  let shown = null;
  const criteria = p.criteria.map((e) => {
    const s = m.all.get(e.id);
    if (s?.rule && p.type === 'clarify') return entry(m, p, s, e, []);
    if (s?.kind !== 'AC') return keep(e);
    const first = shown !== s.parent.id; shown = s.parent.id;
    return entry(m, p, s, e, [`- Topic: ${s.topic}`, ...replaces(e.id)], first);
  });
  const renews = p.renews.map((e) => {
    const s = m.all.get(e.id), item = m.open.find((o) => o.s.id === e.id), old = item?.old;
    if (!s?.rule) return keep(e);
    const parts = partsOf(m, p, e).map((q) => link(q, p.file));
    const earlier = [...m.pkgs.values()].filter((q) => q.done && (q.renews.some((x) => x.id === e.id) || !q.rules.some((x) => x.id === e.id) && [...q.failed, ...q.unchecked].includes(e.id)));
    return entry(m, p, s, e, [...(parts.length ? [`- Renews the parts built in: ${parts.join(', ')}`] : []), ...(earlier.length ? [`- Replaces: ${earlier.map((q) => link(q, p.file)).join(', ')}`] : []),
      ...(old ? ['', 'Built so far:', quote(old)] : [])]);
  });
  const removes = p.removes.map((e) => {
    // Everywhere it is built in, or what is left out here would count as gone as well.
    const open = m.open.find((o) => o.s.id === e.id)?.parts ?? [], all = m.built(e.id).length ? m.built(e.id) : open.flatMap((q) => q.rules.filter((r) => r.id === e.id).map((r) => ({ ...r, pkg: q }))), src = all[0];
    if (!src) return keep(e);
    const places = all.map((x) => link(x.pkg, p.file)).join(', ');
    return [`### ${e.id} – ${src.title}`, `- Built in: ${places}`, ...(src.topic ? [`- Topic: ${src.topic}`] : []), `- Replaces: ${[...new Set([...all, ...m.latest(e.id)].map((x) => link(x.pkg, p.file)))].join(', ')}`, '', `<!-- wording ${src.seal} -->`, src.wording, '<!-- end -->'].join('\n');
  });
  const topics = topicsOf(m, p), scope = scopeOf(m, p, topics), building = ['build', 'remove'].includes(p.type);
  const ruled = !building ? [] : m.rules
    .filter((r) => r.active && (p.begun && !agreed(r) ? find(p.rules, r.id) : appliesTo(r, scope)) && !p.exceptions.includes(r.id) && !find(p.renews, r.id));
  const rules = ruled.map((r) => entry(m, p, r, find(p.rules, r.id), []));
  const others = !building ? [] : m.rules.filter((r) => r.active && !appliesTo(r, scope) && r.applies.some((t) => topics.includes(m.all.get(t)?.topic)));
  // Written out in every package that shares a rule, flaws would make each finished package lengthen all others.
  if (ruled.some((r) => m.flaws.some((x) => x.s.id === r.id && x.pkg !== p))) rules.push('What is built already has [known flaws](README.md#known-flaws) against some of these rules. They did little harm there. Do you build on such a place? Weigh it anew.');
  if (rules.length && others.length) rules.push(`Not inserted, because they apply to other functions: ${others.map((r) => link(r, p.file)).join(', ')}`);
  let text = p.text;
  if (p.criteria.length) text = setSection(text, 'Criteria', criteria);
  if (p.renews.length) text = setSection(text, 'Renews', renews);
  if (p.removes.length) text = setSection(text, 'Removes', removes);
  if (rules.length || section(p.heads, 'Rules')) text = setSection(text, 'Rules', rules);
  // What the inserted wording measures against must stand here, too: a table of rights, a threshold. A rule that only points to another rule names it.
  const inserted = !building ? [] : [...[...p.criteria, ...p.renews].map((e) => m.all.get(e.id)).filter(Boolean), ...ruled], here = new Set([...inserted.map((s) => s.id), ...p.exceptions]);
  const referred = [], seen = new Set(here), waiting = [...inserted]; // also what a rule refers to, and that rule again: a threshold, a table of rights
  for (let s; (s = waiting.shift());) for (const id of ids(plain(inForce(s, p).body ?? inForce(s, p).wording ?? ''))) {
    const x = m.all.get(id);
    if (!x || seen.has(id) || !(['AC', 'FR'].includes(x.kind) || x.active) || x.criteria?.some((c) => here.has(c.id))) continue;
    seen.add(id); referred.push(x);
    if (x.rule) waiting.push(x);
  }
  if (referred.length || section(p.heads, 'Referred to')) text = setSection(text, 'Referred to', referred.length ? ['Only to look up, because something above refers to it. Another package delivers what is not built yet.', ...referred.map((s) => entry(m, p, s, null, []))] : []);
  return topics.length ? setMeta(text, 1, 'Topics', topics.join(', ')) : text;
}
const keep = (e) => `### ${e.id}${e.title ? ` – ${e.title}` : ''}\n${e.seal ? `\n<!-- wording ${e.seal} -->\n${e.wording}\n<!-- end -->` : ''}`.trim();
function topicsOf(m, p) {
  const set = new Set();
  for (const e of p.criteria) { const t = m.all.get(e.id)?.topic; if (t) set.add(t); }
  for (const e of p.removes) { const t = m.latest(e.id)[0]?.topic; if (t) set.add(t); }
  for (const e of p.renews) for (const q of partsOf(m, p, e)) (q.criteria.length ? topicsOf(m, q) : q.topics).forEach((t) => set.add(t));
  return [...set];
}
// What people wrote where the script inserts. It stays, and somebody is told where it belongs.
const MADE = /^(- (From|Topic|Replaces|Renews the parts built in|Built in): |- Known flaw in \[|>|\*\*(Changed since work began|Another wording is proposed|Nobody has agreed to the line)|Built so far:$|Not inserted, because they apply|What is built already has \[known flaws|Only to look up, because)/;
function byHand(text, title) {
  const s = section(outline(text), title);
  if (!s) return [];
  const body = text.split('\n').slice(s.line + 1, s.end).join('\n'), made = body.match(/^<!-- Inserted by [^>]*\(seal ([a-z]{6})\) -->/);
  if (made && seal(oneLine(body.slice(made[0].length))) === made[1]) return [];
  return body.replace(/<!-- wording ([a-z]{6}) -->\n?([\s\S]*?)<!-- end -->/g, (_, was, words) => (seal(toBuild(words)) === was ? '' : words)).replace(/<!-- before -->[\s\S]*?<!-- \/before -->|<!-- Inserted by [^>]*-->|<!--(?:(?!-->)[\s\S])*Delete this comment\.? -->/g, '')
    .split('\n').filter((l) => l.trim() && !MADE.test(l) && !(/^### /.test(l) && TITLED.test(l.slice(4).trim())));
}
const FILLED = ['Criteria', 'Renews', 'Removes', 'Rules', 'Referred to'];
// The list below a topic is the script's only between two whole marks, and only if nobody wrote there.
function listTrouble(text) {
  const marks = (text.match(/<!-- \/?catalog -->/g) ?? []).join(' ');
  if (marks && marks !== '<!-- catalog --> <!-- /catalog -->') return 'One of the two marks around the list is missing or doubled.';
  const own = (text.match(/<!-- catalog -->([\s\S]*)<!-- \/catalog -->/)?.[1] ?? '').split('\n').find((l) => l.trim() && !/^(\||<!-- Generated by|\*\*(Next|To clarify)|All of them and how far|Every package is done|There are no work packages|\[All \d+ requirements\])/.test(l));
  return own ? `"${own.trim().slice(0, 60)}" stands between the marks of the list.` : null;
}
function setSection(text, title, entries) {
  if (byHand(text, title).length) return text;
  const s = section(outline(text), title), lines = text.split('\n');
  const body = entries.join('\n\n');
  const block = [`## ${title}`, `<!-- ${INSERTED} (seal ${seal(oneLine(body))}) -->`, '', ...(body ? [body, ''] : [])];
  if (!s) return text.trimEnd() + '\n\n' + block.join('\n').trimEnd() + '\n';
  lines.splice(s.line, s.end - s.line, ...block);
  return lines.join('\n').trimEnd() + '\n';
}
function setMeta(text, line, key, value) {
  const lines = text.split('\n'), h = outline(text).find((x) => x.line === line - 1);
  if (h.metaLine[key] !== undefined) lines[h.metaLine[key]] = `- ${key}: ${value}`;
  else {
    const at = Object.values(h.metaLine).length ? Math.max(...Object.values(h.metaLine)) + 1 : h.line + 1;
    lines.splice(at, 0, `- ${key}: ${value}`, ...(Object.values(h.metaLine).length || !lines[at]?.trim() ? [] : ['']));
  }
  return lines.join('\n');
}

const STATE_WORDS = { new: 'not built yet', changed: 'changed since it was built', failed: 'built, but fails', struck: 'struck, still built', 'changed rule': 'rule changed since it was used', 'new rule': 'rule newer than what is built', 'dropped rule': 'rule dropped, still built in' };
function stateOf(m, fr) {
  if (!agreed(fr)) return 'not approved';
  const open = m.open.filter((o) => fr.criteria.includes(o.s));
  if (open.length === fr.criteria.length && open.every((o) => o.why === 'new')) return 'to be built';
  if (open.length) return 'partly built';
  return m.unchecked.some((u) => fr.criteria.includes(u.s)) ? 'built, partly unchecked' : 'built';
}

function renderCatalog(m) {
  const text = m.files.get('REQUIREMENTS.md');
  if (!text) return;
  const many = m.requirements.length > LONG_CATALOG;
  let lines = text.split('\n');
  const taken = new Map(); // two names may shorten to the same address
  for (const t of m.topics) { let name = slug(t.name) || 'topic'; while ([...taken.values()].includes(name)) name += '-2'; taken.set(t, name); }
  for (const t of [...m.topics].reverse()) {
    const h = outline(lines.join('\n')).find((x) => x.level === 3 && x.line === t.line - 1);
    const own = m.requirements.filter((r) => r.topic === t.name);
    const table = (from) => ['| Requirement | State |', '|---|---|', ...own.map((r) => `| ${link(r, from)} | ${stateOf(m, r)} |`)];
    const page = `docs/topics/${taken.get(t)}.md`;
    const next = (from) => ['', m.pkgs.size ? `${upNext(m, from)[0]}\n\nAll of them and how far each is: [Work packages](${path.posix.relative(path.posix.dirname(from), PACKAGE_LIST)})` : 'There are no work packages yet.'];
    let inner = own.length ? [...table('REQUIREMENTS.md'), ...next('REQUIREMENTS.md')] : [];
    if (many && own.length) {
      m.files.set(page, [`# ${t.name}`, '', '<!-- Generated by scripts/spec-check.mjs from REQUIREMENTS.md and docs/requirements. Change it there, not here. -->', '', t.purpose, '', ...table(page), ...next(page), ''].join('\n'));
      inner = [`[All ${own.length} requirements](${page})`, ...next('REQUIREMENTS.md')];
    }
    const whole = lines.slice(h.line, h.end).join('\n');
    if (listTrouble(whole)) continue;
    const head = whole.split('<!-- catalog -->')[0].trimEnd();
    const tail = whole.includes('<!-- catalog -->') ? whole.split('<!-- /catalog -->').slice(1).join('').trim() : ''; // what people wrote below it
    lines.splice(h.line, h.end - h.line, ...head.split('\n'), ...(inner.length ? ['', '<!-- catalog -->', '<!-- Generated by scripts/spec-check.mjs from docs/requirements. Change it there, not here. -->', ...inner, '<!-- /catalog -->'] : []), ...(tail ? ['', ...tail.split('\n')] : []), '');
  }
  m.files.set('REQUIREMENTS.md', lines.join('\n').trimEnd() + '\n');
}

function changeLines(oldText, newText) {
  const parts = (s) => stripComments(s ?? '').split('\n').map((l) => oneLine(l)).filter((l) => l && !l.startsWith('```'));
  const a = parts(oldText), b = parts(newText);
  return [...a.filter((l) => !b.includes(l)).map((l) => `was: ${l}`), ...b.filter((l) => !a.includes(l)).map((l) => `now: ${l}`)];
}

function inOrder(m) {
  const out = [], seen = new Set();
  const visit = (p) => { if (seen.has(p.id)) return; seen.add(p.id); p.needs.forEach((n) => m.pkgs.has(n) && visit(m.pkgs.get(n))); out.push(p); };
  [...m.pkgs.values()].sort((a, b) => b.urgent - a.urgent || (b.type === 'clarify' && !b.needs.length) - (a.type === 'clarify' && !a.needs.length)).forEach(visit);
  return out;
}

const upNext = (m, f) => {
  const live = inOrder(m).filter((x) => !x.done), p = live[0], build = p?.type === 'clarify' && live.find((x) => x.type !== 'clarify' && x.needs.every((n) => m.pkgs.get(n)?.done));
  return [!p ? 'Every package is done.' : build ? `**Next to build:** ${link(build, f)}. **To clarify with a person:** ${link(p, f)}` : `**Next:** ${link(p, f)}`, ''];
};

function renderPackageList(m) {
  if (!m.pkgs.size) return;
  const f = PACKAGE_LIST, L = (s) => (s.kind && m.all.has(s.id) ? link(m.all.get(s.id), f) : `${s.title} (${s.id})`);
  const out = ['# Work packages', '', '<!-- Generated by scripts/spec-check.mjs from the packages in this folder. Change it there, not here. -->', '', 'In this order. The state on other branches is shown when you run the script.', '', ...upNext(m, f), '| Package | Kind | State | Waits for |', '|---|---|---|---|'];
  for (const p of inOrder(m)) out.push(`| ${link(p, f)} | ${p.type} | ${p.status}${p.outcome ? `, ${p.outcome}` : ''}${p.round && !p.done ? `, round ${p.round}` : ''} | ${p.needs.filter((n) => !m.pkgs.get(n)?.done).map((n) => (m.pkgs.has(n) ? link(m.pkgs.get(n), f) : n)).join(', ')} |`);
  const changed = m.open.filter((o) => o.why !== 'new');
  if (changed.length) {
    out.push('', '## Specified differently from what is built');
    for (const o of changed) {
      out.push('', `### ${o.s.title} (${o.s.id})`, '', `${m.all.has(o.s.id) ? link(m.all.get(o.s.id), f) + ': ' : ''}${STATE_WORDS[o.why]}. ${o.by.length ? `Taken care of by ${o.by.map((p) => link(p, f)).join(', ')}.` : 'No package takes care of it yet.'}`);
      if (o.parts) out.push('', `Built in: ${o.parts.map((p) => link(p, f)).join(', ')}`);
      const diff = changeLines(o.old, m.all.has(o.s.id) ? moveLinks(o.s.body, o.s.file, f) : '');
      if (diff.length) out.push('', ...diff.map((l) => `- ${moveOnce(l)}`));
    }
  }
  if (m.unchecked.length) out.push('', '## Built, but unchecked', '', ...m.unchecked.map((u) => `- ${link(u.s, f)}, built in ${link(u.pkg, f)}${u.by.length ? `, to be checked by ${u.by.map((p) => link(p, f)).join(', ')}` : ''}`));
  if (m.flaws.length) out.push('', '## Known flaws', '', 'Little harm, so they stopped nothing.', '', ...m.flaws.map((x) => `- ${link(x.s, f)}, in ${link(x.pkg, f)}${x.by.length ? `, taken care of by ${x.by.map((p) => link(p, f)).join(', ')}` : ''}`));
  const risks = [...m.all.values()].filter((s) => s.meta?.['Accepted risk'] && riskTaken(s));
  if (risks.length) out.push('', '## Accepted risks', '', ...risks.map((s) => `- ${link(s, f)}: ${s.meta['Accepted risk'].replace(/ \(seal \w+\)/, '')}`));
  m.files.set(f, out.join('\n') + '\n');
}
const moveOnce = (l) => l.replace(/^(was|now): (?:[-*] )?/, '$1: ');

function refresh(files) {
  let m = build(files);
  for (const [file, text] of files) {
    if (file === PACKAGE_LIST || m.pkgs.get(path.basename(file, '.md'))?.done) continue;
    files.set(file, addWords(m, file, text));
  }
  m = build(files);
  for (const p of m.pkgs.values()) files.set(p.file, renderPackage(m, p));
  m = build(files);
  renderCatalog(m); renderPackageList(m);
  return build(files);
}

// ---------------------------------------------------------------- findings

function check(m) {
  const { note, files } = m;
  const fix = (s, what, help, extra) => note(s.file, s.line, what, help, { topic: s.kind === 'AC' || s.kind === 'FR' ? s.topic ?? null : null, ...extra });
  const look = (s, what, help, extra) => fix(s, what, help, { level: 'look', ...extra });
  const name = (s) => `${s.title} (${s.id})`;
  const topicNames = m.topics.map((t) => t.name);

  const req = files.get('REQUIREMENTS.md');
  if (req === undefined) note('REQUIREMENTS.md', 1, 'The file is missing.', 'Start with the skill spec-requirements.');
  else for (const s of ['Goal', 'Users', 'Constraints', 'Stage', 'Topics', 'Later', 'Open questions']) if (!section(m.heads, s)) note('REQUIREMENTS.md', 1, `The section "${s}" is missing.`, `Add "## ${s}".`);
  for (const f of files.keys()) if (leadsOut(f)) note(f, 1, 'A link leads out of this project here, so nothing is written there and Git does not keep it.', 'Put the file itself into the project.');
  for (const d of [REQ, DEC, PKG]) for (const f of unread(d)) note(f, 1, 'Nobody reads this file here.', `Only files ending in .md directly in ${d} are read. Move it there, or out of the folder.`);
  for (const h of m.topics) { const own = m.heads.find((x) => x.line === h.line - 1), trouble = listTrouble((req ?? '').split('\n').slice(own.line, own.end).join('\n')); if (trouble) note('REQUIREMENTS.md', h.line, `The list below "${h.name}" is not refreshed. ${trouble}`, 'One "<!-- catalog -->" above the list, one "<!-- /catalog -->" below it, your own text outside.', { topic: h.name }); }
  for (const f of Object.keys(RULE_DOCS)) for (const d of ['docs', REQ, DEC]) if (fs.existsSync(path.join(root, d, f))) note(`${d}/${f}`, 1, 'Nobody reads this file here.', `Move it next to REQUIREMENTS.md: ${f}.`);
  for (const t of m.topics) {
    const own = m.requirements.filter((r) => r.topic === t.name), gap = own.length && lifeGap(m, t);
    if (gap) note('REQUIREMENTS.md', t.line, gap, DAY_HELP, { topic: t.name, level: own.every(agreed) ? 'look' : 'fix' });
  }
  for (const q of m.questions) for (const b of q.blocks) if (b !== 'everything' && !topicNames.includes(b) && !m.all.has(b)) note(q.file, q.line, `${q.id} holds up "${b}", which does not exist.`, 'Name a topic, or "everything".');
  for (const t of m.topics) if (!t.purpose) note('REQUIREMENTS.md', t.line, `The topic "${t.name}" does not say what it is for.`, 'Add one or two sentences.', { topic: t.name });
  const planning = m.stages.some((s) => !s.meta.Approved && !/\{\{/.test(s.title)), level = planning ? 'fix' : 'look', at = section(m.heads, 'Later')?.line + 1;
  if (planning && at && !m.later) note('REQUIREMENTS.md', at, '"Later" does not say what the goal still needs.', 'Add "### Needed for the goal" with its functions, or "- Nothing: why".', { planning: true });
  const unasked = frameGaps(m), untold = planning ? untoldGaps(m) : [];
  if (unasked.length) note('REQUIREMENTS.md', section(m.heads, 'Constraints')?.line + 1 || 1, `"Constraints" does not say ${unasked.map((x) => `"${x}"`).join(', ')}.`, ASKED_HELP, { planning: true });
  for (const x of untold) note('REQUIREMENTS.md', at || 1, x, UNTOLD_HELP, { planning: true });
  for (const l of m.later ?? []) if (!l.severe.length) note('REQUIREMENTS.md', at, `"${l.what}" under "Later" does not say what could do severe harm there.`, 'Add below it "- Severe: what happens to whom", or "nothing found" after looking.', { level, planning: true });
  if (planning) for (const l of m.later ?? []) for (const x of l.severe) if (!NOTHING.test(x) && !NOT_YET.test(x)) note('REQUIREMENTS.md', at, `"${x.slice(0, 60)}" under "Later" does not say why it cannot happen yet.`, 'Play it through with what this stage builds. It can happen? Then it belongs into this stage. Otherwise end the line with "Not yet: why".', { planning: true });
  const noWords = 'Add the words they said or the option they chose: user ("..."). If there are none, it is delegated.';
  if (planning && !m.frame.meta.Approved && !/\{\{/.test(m.frame.ask) && !saidIn(m.frame.source) && !/^(given|delegated)/.test(m.frame.source ?? '')) note('REQUIREMENTS.md', section(m.heads, 'Goal')?.line + 1 || 1, 'The goal does not say in which words the project lead asked for it.', `Below "## Goal": - Source: user ("..."). ${noWords}`, { planning: true });
  for (const s of [m.frame, ...m.stages, ...m.requirements]) for (const l of withWord(wholeText(s), LESS)) if (!/Would take: \S/.test(l)) note(s.file, s.line, `"${l.slice(0, 60)}" gives less than asked and does not say what could save it.`, `Write "${LESS}: what they do not get, and why. Would take: ..." Look first at what they already do, measure or own.`);
  const owner = new Map();
  for (const st of m.stages) {
    if (/\{\{/.test(st.title)) continue; // still the template
    if (!st.topics.length) note(st.file, st.line, `The stage "${st.title}" names no topics.`, 'Add "- Topics: ..." below its heading.');
    for (const t of st.topics) {
      if (!topicNames.includes(t)) note(st.file, st.line, `The stage "${st.title}" names the topic "${t}", which does not exist.`, 'Add it under "## Topics" or correct the name.');
      if (owner.has(t)) note(st.file, st.line, `The topic "${t}" belongs to two stages, "${owner.get(t)}" and "${st.title}".`, 'Leave it to one of them. The other hands over its wish or waits.');
      owner.set(t, st.title);
    }
    for (const [k, v] of Object.entries(st.subjects)) {
      if (!SUBJECTS.includes(k)) note(st.file, st.line, `"${k}" is not a subject.`, `Use ${SUBJECTS.join(', ')}.`);
      else if (!/^(open|done|waiting|not needed)\b/.test(v)) note(st.file, st.line, `The state of ${k} in "${st.title}" is unclear.`, 'Write open, done, "waiting – for what" or "not needed – why".');
      else if (/^waiting/.test(v) && missingTrial(m, v)) note(st.file, st.line, `${k} in "${st.title}" waits for ${missingTrial(m, v)}, which does not exist.`, 'Correct the ID. An answer from outside the project names who gives it, no package.');
      else if (/^(waiting|not needed)\s*$/.test(v)) note(st.file, st.line, `${k} in "${st.title}" is "${v}" without a reason.`, 'Add the reason after a dash.');
    }
  }

  const checkRole = (s) => {
    const src = (s.meta.Source ?? '').split(/[,;(]/).map((x) => x.trim()).filter((x) => /^[a-z]+$/.test(x));
    if (!s.meta.Source) fix(s, `${name(s)} does not say where it comes from.`, `Add "- Source: " with ${SOURCES.join(', ')}. Details may follow in brackets.`);
    else if (!SOURCES.includes(roleIn(s.meta.Source).replace(/,$/, ''))) fix(s, `The source of ${name(s)} is "${src[0] ?? s.meta.Source}".`, `Name a role, never a person: ${SOURCES.join(', ')}.`);
    else if (roleIn(s.meta.Source) === 'user' && s.owner === 'project-lead' && !s.meta.Approved && !saidIn(s.meta.Source)) fix(s, `${name(s)} claims to come from the user, but not in which words.`, noWords);
    for (const [k, allowed] of [['Approved', APPROVERS], ['Same meaning', JUDGES], ['No rebuild', JUDGES], ['Accepted risk', ['project-lead']]]) {
      if (s.meta[k] && !allowed.includes(roleIn(s.meta[k]))) fix(s, `"${k}" of ${name(s)} names "${roleIn(s.meta[k])}".`, `Allowed: ${allowed.join(', ')}.`);
    }
  };
  for (const fr of m.requirements) {
    if (path.basename(fr.file, '.md') !== fr.id) fix(fr, `The file name differs from the ID ${fr.id} (${fr.title}).`, `Name the file ${fr.id}.md.`);
    if (!fr.title) fix(fr, `${fr.id} has no title.`, 'Add a telling title after a dash.');
    if (!topicNames.includes(fr.topic)) fix(fr, `${name(fr)} belongs to "${fr.topic ?? 'no topic'}", which is not a topic.`, `Use one of: ${topicNames.join(', ')}.`, { topic: null });
    checkRole(fr);
    if (!fr.body) fix(fr, `${name(fr)} has no statement.`, 'Add "## Statement" with one EARS sentence.');
    else if (!/\b(muss|müssen|darf|dürfen|must|shall)\b/i.test(fr.body)) look(fr, `The statement of ${name(fr)} contains no "must".`, 'Is it one EARS sentence? "When ..., the system must ...".');
    if (!fr.why) fix(fr, `${name(fr)} does not say why.`, 'Add "## Why" with one to three sentences.');
    if (!fr.criteria.length) fix(fr, `${name(fr)} has no acceptance criterion.`, 'Add at least one "### AC-... – Title" with Given, When, Then.');
    for (const c of fr.criteria) {
      const g = c.body.match(/```gherkin\n([\s\S]*?)```/g) ?? [];
      const steps = (g[0]?.match(/^\s*(Given|When|Then|And|But)\b/gm) ?? []).map((x) => x.trim()).filter((x) => !['And', 'But'].includes(x)).join(' ');
      if (g.length !== 1 || steps !== 'Given When Then') fix(c, `The criterion ${name(c)} is not one block of Given, When, Then.`, 'Use one ```gherkin block with the English words Given, When, Then in this order; And may add lines.');
      if (!c.title) fix(c, `${c.id} has no title.`, 'Add a telling title after a dash.');
    }
  }
  for (const r of m.rules) {
    if (r.kind === 'ADR' && path.basename(r.file, '.md') !== r.id) fix(r, `The file name differs from the ID ${r.id} (${r.title}).`, `Name the file ${r.id}.md.`);
    if (!r.active) continue;
    checkRole(r);
    if (!r.title) fix(r, `${r.id} has no title.`, 'Add a telling title after a dash.');
    if (!r.body) fix(r, `${name(r)} has no text.`, r.kind === 'ADR' ? 'Fill "## Decision Outcome".' : 'Say what applies.');
    if (isRisk(r) && !riskTaken(r)) look(r, `Nobody has accepted the risk ${name(r)} yet.`, 'Show the project lead what could happen, then record it with "risk".');
    if (!r.applies.length) fix(r, `${name(r)} does not say what it applies to.`, 'Add "- Applies to: everything", topic names, or "planning" if builders need not know it.');
    for (const t of r.applies) if (!['everything', 'planning', ...topicNames].includes(t) && !['FR', 'AC'].includes(m.all.get(t)?.kind)) fix(r, `${name(r)} applies to "${t}", which is neither a topic nor a requirement or criterion.`, `Use the ID of a requirement or criterion, everything, planning or one of: ${topicNames.join(', ')}.`);
  }
  const builders = [...m.pkgs.values()].filter((p) => ['build', 'remove'].includes(p.type));
  for (const r of m.rules) {
    const by = builders.filter((p) => appliesTo(r, scopeOf(m, p)));
    if (by.length && by.every((p) => p.exceptions.includes(r.id))) fix(r, `${name(r)} applies, but every package makes an exception from it.`, 'Leave it to at least one package, or correct "Applies to".');
  }
  const bulk = (scope) => { const list = m.rules.filter((r) => appliesTo(r, scope)); return { count: list.length, words: list.reduce((n, r) => n + r.body.split(/\s+/).length, 0) }; };
  const shared = bulk([]);
  for (const [where, x, line] of shared.words > MANY_WORDS ? [['', shared, 1]] : m.topics.map((t) => [` for "${t.name}"`, bulk([t.name]), t.line])) {
    if (x.words > MANY_WORDS) note('REQUIREMENTS.md', line, `Every package${where} repeats ${x.count} rules with ${x.words} words.`, 'Does every function need each of them? Otherwise name under "Applies to" the requirements that do.', { level: 'look' });
  }
  for (const fr of m.reworded) look(fr, `${name(fr)} says something else than when it was built, but no criterion differs.`, 'Must something be built? Then a criterion has to say so. Otherwise somebody other than the author records "same".');
  for (const q of m.questions) if (!/Recommendation:/.test(q.text)) look(q, `The open question "${q.title}" (${q.id}) has no recommendation.`, 'Add "Recommendation: ...".');

  for (const p of m.pkgs.values()) checkPackage(m, p, fix, look, name);
  const buildOpen = [...m.pkgs.values()].filter((p) => !p.done && p.type === 'build');
  for (const fr of m.requirements) for (const c of fr.criteria) {
    const by = buildOpen.filter((p) => p.criteria.some((e) => e.id === c.id));
    if (by.length > 1) fix(c, `${name(c)} is promised by ${by.map(name).join(' and ')}.`, 'Keep it only in the package after which it is fully met for the first time.');
  }
  for (const p of m.pkgs.values()) {
    const walk = (id, trail) => { if (trail.includes(id)) return trail; for (const n of m.pkgs.get(id)?.needs ?? []) { const c = walk(n, [...trail, id]); if (c) return c; } return null; };
    if (walk(p.id, [])?.[0] === p.id && needsAll(m, p).has(p.id)) fix(p, `${name(p)} waits for itself through its "Needs".`, 'Cut or order the packages so that none waits in a circle.', { pkg: p.id });
  }
  checkWords(m, look);
  checkAgents(m);
  checkGit(m, fix, look, name);
}

const NOTHING = /^nothing found/i, NOT_YET = /\s*Not yet: \S.*$/;
// The plan is sorted by functions, people live through days. Each topic of a stage appears in a day somebody played through.
// Older projects answer the cases below each topic instead.
const DAY_HELP = 'See docs/templates/DAY.md. Each step and each thing that went wrong ends with the ID that decides it, or "outside: who sees to it", "later: function", "open: question". Each case says in words what happens then with the ID that decides it, or "cannot happen – why"; several that cannot happen may share a line.';
const rolesOf = (m) => [...(section(m.heads, 'Users')?.full ?? '').matchAll(/^- \*\*(.+?):?\*\*/gm)].map((x) => x[1]);
function dayGaps(m, d) {
  const out = [], decided = (l) => ids(l).some((i) => m.all.has(i)) || /\b(outside|later|open): \S/.test(l), short = (l) => `"${plain(l).replace(/^- /, '').slice(0, 50)}"`;
  const steps = d.steps.split('\n').filter((l) => /^\d+\. /.test(l)), wrong = d.told.split('\n').filter((l) => /^- Went wrong: \S/.test(l));
  if (!/^Today: \S/m.test(d.told)) out.push('how it goes today ("Today: ...")');
  if (!wrong.length) out.push('what went wrong so far ("- Went wrong: ...", or that they were asked and knew nothing, "outside: nobody")');
  if (!steps.length) out.push('"Steps"');
  const loose = [...wrong, ...steps].filter((l) => !decided(l));
  if (loose.length) out.push(`what decides ${loose.slice(0, 3).map(short).join(', ')}${loose.length > 3 ? ` and ${loose.length - 3} more` : ''}`);
  const roles = rolesOf(m), told = m.days.map((x) => x.each).join('\n');
  const missing = roles.filter((x) => !told.split('\n').some((l) => l.startsWith(`- ${x}:`)));
  if (missing.length) out.push(`"Each one's day" for ${missing.join(', ')}`);
  const cases = caseGaps(m, d, true);
  if (cases.length) out.push(`"Disturbed" for ${cases.map(([k]) => `"${k}"`).join(', ')}`);
  return out;
}
const ASKED_HELP = 'Ask for them, one after the other. Then: "- Country: ... – user", or "shown" if it was clear and stood in a proposal, "- Money and date: ... – user" or "asked, nothing set", "- Wishes: asked – none" or what became of each. From a contract: "given (place)", never the price.';
const UNTOLD_HELP = 'Let them tell how it goes today. Under "## Real days" a part with Topics, Source, "Today: ..." and "- Went wrong: ..." is enough for what comes later.';
const isDraft = (s) => /\{\{/.test(s.title), wordCount = (t) => (plain(t).match(/\p{L}[\p{L}\p{N}-]*/gu) ?? []).length;
function frameGaps(m) {
  const body = stripComments(section(m.heads, 'Constraints')?.body ?? '');
  if (m.frame.meta.Approved || !m.stages.some((s) => !isDraft(s))) return [];
  return ASKED.filter((k) => { const v = body.match(new RegExp(`^- ${k}: (.*)$`, 'm'))?.[1]; return !v || /\{\{/.test(v) || !/\b(user|given|asked)\b/.test(v) && !(k === 'Country' && /\bshown\b/.test(v)); });
}
// What only comes later needs no played day, but somebody has to have told how it goes.
function untoldGaps(m) {
  return (m.later ?? []).flatMap((l) => {
    const own = m.topics.filter((t) => [...l.what.matchAll(/\(([^)]*)\)/g)].some((x) => x[1].split(',').some((y) => y.trim() === t.name)));
    if (!own.length) return [`"${inShort(l.what)}" under "Later" does not name its topic in brackets.`];
    return own.filter((t) => !t.cases && !m.days.some((d) => d.topics.includes(t.name) && /^Today: [^\s{]/m.test(d.told) && /^- Went wrong: [^\s{]/m.test(d.told))).map((t) => `Nothing says how "${t.name}" goes today and what went wrong, and "${inShort(l.what)}" comes later.`);
  });
}
function lifeGap(m, t) {
  const days = m.days.filter((d) => d.topics.includes(t.name));
  for (const d of days) { const gaps = dayGaps(m, d); if (gaps.length) return `The real day "${d.name}", which plays through the topic "${t.name}", lacks ${gaps.join('; ')}.`; }
  if (days.length) return null;
  if (!t.cases) return `The topic "${t.name}" appears in no real day, so nobody has played it through.`;
  const gaps = caseGaps(m, t);
  return gaps.length ? `The topic "${t.name}" has no answer under "Cases" for ${gaps.map(([k]) => `"${k}"`).join(', ')}.` : null;
}
// "None: as on the other day" hid the severe ones. In a real day several cases share a line only to say that they cannot happen.
function caseGaps(m, topic, day) {
  const never = (l) => /^cannot happen [–—-] \S/.test(l);
  const lines = Object.fromEntries([...topic.cases.matchAll(/^- ([A-Z][A-Za-z ,]+):[ \t]*(.*)$/gm)].flatMap((x) => { const names = x[1].split(',').map((n) => n.trim()); return names.length > 1 && !never(x[2]) ? [] : names.map((n) => [n, x[2]]); }));
  const said = (l) => (ids(l).some((i) => m.all.has(i)) || day && /\b(outside|later|open): \S/.test(l)) && (plain(l).replace(ID, '').match(/\p{L}[\p{L}\p{N}-]*/gu) ?? []).length > 3;
  if (!day && /^\S.* [–—-] \S/.test(lines.None ? `none – ${lines.None}` : '')) return [];
  return Object.entries(CASES).filter(([k]) => !never(lines[k] ?? '') && !said(lines[k] ?? ''));
}

function checkPackage(m, p, fix, look, name) {
  const f = (what, help, extra) => fix(p, `${name(p)}: ${what}`, help, { pkg: p.id, ...extra });
  if (path.basename(p.file, '.md') !== p.id) f('the file name differs from the ID.', `Name the file ${p.id}.md.`);
  if (!KINDS.includes(p.type)) f(`"${p.type ?? ''}" is no kind.`, `Use ${KINDS.join(', ')}.`);
  if (!STATUSES.includes(p.status)) f(`"${p.status ?? ''}" is no status.`, `Use ${STATUSES.join(', ')}.`);
  if (!Number.isInteger(p.round) || p.round < 0 || p.round > 3) f('the round is not 0 to 3.', 'After three rounds the way is decided anew, then the round starts at 0.');
  for (const n of p.with) if (!m.pkgs.has(n)) f(`it is released with ${n}, which does not exist.`, 'Correct "Released with".', { everywhere: true });
  if (p.tried !== undefined) {
    const roles = rolesOf(m);
    if (p.type !== 'clarify' || (roles.length ? !roles.includes(p.tried) : !p.tried)) f(`"Tried by: ${p.tried}" does not name who tries it.`, `It belongs to a clarifying package and names who does this work today: ${roles.join(', ') || 'a role from "Users"'}.`);
  }
  for (const l of oddFields(p.heads[0])) f(`nobody reads "${l.trim().slice(0, 60)}" above the first section.`, `Write it as "- <field>: ..." with one of: ${META.slice(META.indexOf('Kind')).join(', ')}, Topics.`, { everywhere: true });
  for (const k of ['Needs', 'Released with']) if (/[\p{L}\d]/u.test(plain(p.meta[k] ?? '').replace(ID, ''))) f(`"${k}: ${oneLine(p.meta[k]).slice(0, 60)}" names more than packages.`, 'Write only their IDs: WP-GROUP-01, WP-GROUP-02.', { everywhere: true });
  for (const h of p.heads.filter((x) => x.level > 2 && SECTIONS.includes(x.title))) f(`nobody reads "${h.title}" in a section of another.`, `Write "## ${h.title}".`);
  const names = p.heads.filter((h) => h.level <= 2).slice(1).map((h) => h.title);
  for (const h of new Set(names)) if (!SECTIONS.includes(h)) f(`nobody reads what stands under "${h}".`, `Use one of: ${SECTIONS.join(', ')}.`); else if (names.filter((x) => x === h).length > 1) f(`"${h}" stands there twice, only the first is read.`, 'Put both together.');
  if (!p.done) for (const list of FILLED) for (const l of byHand(p.text, list).slice(0, 1)) f(`"${l.trim().slice(0, 60)}" under "${list}" was written by hand, so the script leaves this section as it is.`, 'The script fills this section. Move the line under "## Notes", a promise or rule into its document, then run it again.');
  for (const list of ['Unchecked', 'Failed', 'Exceptions', 'Known flaws']) for (const l of unlisted(p.words(list))) f(`"${l.trim().slice(0, 60)}" under "${list}" does not begin with its IDs alone.`, 'Write "- <ID> – reason", a line for each.');
  for (const list of ['Unchecked', 'Failed']) for (const l of p.words(list).split('\n')) if (!unclearIds(l) && mentions(l).length) f(`only what a line under "${list}" begins with counts there, not ${mentions(l).join(', ')}.`, 'Is that one meant as well? Then give it its own line.', { level: 'look' });
  for (const n of p.needs) if (!m.pkgs.has(n)) f(`it needs ${n}, which does not exist.`, 'Correct "Needs".');
  for (const list of ['Criteria', 'Renews', 'Removes', 'Rules']) {
    const s = section(p.heads, list);
    if (!s || !p.done) continue;
    const lines = p.text.split('\n').slice(s.line + 1, s.end).join('\n');
    const was = lines.match(/<!-- Inserted by [^>]*\(seal ([a-z]{6})\) -->/);
    if (!was) f(`it was set to done before the wording was inserted into "${list}".`, 'Set it back to review, run the script, check again what was inserted, then set done.');
    else if (seal(oneLine(lines.slice(was.index + was[0].length))) !== was[1]) f(`its accepted wording under "${list}" was changed afterwards.`, 'Restore it from Git. A finished package is never edited. New work gets a new package.');
  }
  const parts = [...p.criteria, ...p.renews, ...p.rules].map((e) => e.id);
  for (const [list, own] of [['Unchecked', p.unchecked], ['Failed', p.failed], ['Known flaws', p.flaws]]) for (const id of own) if (!parts.includes(id) && !(p.type === 'stage' && m.all.has(id))) f(`"${list}" names ${id}, which is neither a criterion nor a rule of this package.`, 'Correct the line.');
  if (p.type === 'clarify' && !p.done) for (const q of m.pkgs.values()) for (const id of q.unchecked) {
    if (p.criteria.some((e) => e.id === id) && !needsAll(m, p).has(q.id)) f(`it checks ${name(m.all.get(id) ?? { id, title: id })}, which ${name(q)} builds, but does not wait for it.`, `Add ${q.id} to "Needs".`);
  }
  for (const x of p.words('Material').matchAll(/docs\/assets\/[^\s)\]`",;]*[^\s)\]`",;.]/g)) if (p.done && !fs.existsSync(path.join(root, x[0]))) f(`its material ${x[0]} is not in the project.`, 'Put it there, so that nobody has to ask for it again.');
  if (p.done) {
    if (p.words('Not foreseen')) f('it is done, but "Not foreseen" still names something severe.', 'The planning settles it first (spec-requirements). Until then the package is held.');
    if (p.words('Open defects')) f('it is done but still lists defects.', 'Delete defects that are fixed. Otherwise it is not done.');
    if (p.type === 'clarify' && !OUTCOMES.includes(p.outcome)) f('it is done without an outcome.', 'Add "- Outcome: passed", "failed" or "answered". Could it not be set up? Then it is held, not done.');
    if (p.outcome === 'failed' && !p.criteria.length && !judgedSame(p) && [...needsAll(m, p)].some((n) => (m.pkgs.get(n)?.type ?? 'clarify') !== 'clarify')) f('what is built failed here, but no criterion says so.', 'Set it held and describe it under "## Not foreseen" (docs/WHAT_WEIGHS.md), so that the planning settles it. Or list the criterion under "## Criteria" and "## Failed". Settled already? Somebody other than the author: no-rebuild <package> --by reviewer --why "...".');
    if (p.outcome === 'failed' && p.criteria.length && !p.failed.length) f('it failed, but "Failed" names no criterion.', 'Add "## Failed" with "- <ID> – what was seen". The others count as passed.');
    return;
  }
  if (p.status === 'ready' && p.round) f('it is ready, but not in round 0.', 'Planned anew means "Round: 0". Otherwise it is building or rejected.');
  if (!p.words('Goal')) f('it has no goal.', 'Say under "## Goal" what somebody can try out afterwards.');
  if (['build', 'remove'].includes(p.type) && !p.words('Not part of this package')) f('it does not say what is not part of it.', 'Fill "## Not part of this package", with the package that delivers it, or write "Nothing is left out."');
  if (p.type === 'build' && !p.criteria.length && !p.renews.length) f('it promises nothing.', 'Add "### AC-..." lines under "## Criteria" or "### <rule>" lines under "## Renews". The script inserts the wording.');
  if (['build', 'remove'].includes(p.type) && !p.criteria.length && !p.words('Check')) f('nobody can check it.', 'Add "## Check" with Given, When, Then.');
  if (p.type === 'remove') {
    if (!p.removes.length) f('it does not say what it removes.', 'Add "### <ID>" lines under "## Removes".');
    if (!p.words('What stays')) f('it does not say what stays.', 'Fill "## What stays".');
    if (!/^(keep|transfer|export|delete|none)\b[\s\S]*(^|[.;] )Decided by: project-lead \(["„“«][^"“”»]*\p{L}[^"“”»]*["“”»]\)\.?$/iu.test(p.words('Data'))) f('it does not say what happens to existing data.', 'Start "## Data" with keep, transfer, export, delete or none, explain it, and end with the words in which it was decided: Decided by: project-lead ("...").');
  }
  if (p.type === 'clarify' && !p.words('Passed when') && !p.criteria.length) f('it does not say when the question is answered.', 'Fill "## Passed when".');
  if (p.type === 'clarify' && !p.words('Who')) f('it does not say who can do it and what they need.', 'Fill "## Who".');
  for (const e of p.criteria) if (m.all.get(e.id)?.kind !== 'AC' && !(p.type === 'clarify' && m.all.get(e.id)?.rule)) f(`it promises ${e.title || 'a criterion'} (${e.id}), which no longer exists.`, 'Struck on purpose? Take the entry out. A typo? Correct the ID.');
  for (const e of p.renews) if (!m.all.get(e.id)?.rule) f(`it renews ${e.id}, which is not a rule.`, 'Correct the ID.');
  for (const e of p.removes) {
    if (m.all.has(e.id) && m.all.get(e.id).active !== false) f(`it removes ${name(m.all.get(e.id))}, which is still specified.`, 'Take it out of its document first, or out of this package.');
    else if (!e.seal) f(`it removes ${e.id}, which was never built.`, 'Take the entry out.');
  }
  for (const l of p.words('Exceptions').split('\n').filter((x) => x.trim())) if (!/ [–—-] \S/.test(l.replace(/\[[^\]]*\]\([^)]*\)/g, 'x'))) f('an exception has no reason.', 'Write "- <ID> – reason".');
  if (p.status === 'held' && !p.words('Held because') && !p.words('Not foreseen')) f('it is held without a reason.', 'Fill "## Held because": what does not work, what was tried, what has to be decided. Or "## Not foreseen": who does what, what harm, your proposal.');
  if (p.status === 'rejected' && p.words('Not foreseen')) f('it was rejected, but "Not foreseen" has to be settled by the planning first.', 'Set held. The defects stay listed and are fixed together with it.');
  if (p.status === 'rejected' && !p.words('Open defects')) f('it was rejected without a defect.', 'List under "## Open defects" the violated criterion or rule and the steps to see it.');
  if (p.status === 'rejected' && p.round >= 3) f('it was rejected in the third round.', 'Something severe (docs/WHAT_WEIGHS.md)? Set held, say why under "## Held because", never merge it; the way is decided anew. Only what is not severe may leave, into a new package with status held for the project lead: its criteria, or a violated rule ("## Exceptions" here, "## Renews" there). The rest is done.');
  if (p.status === 'review' && p.round > 1 && p.words('Open defects') && !p.words('Cause')) f('its defects were fixed without naming a cause.', 'Whoever fixed them says under "## Cause" why they could happen, and has looked for the other ways the cause opens.');
  const words = stripComments(p.text.replace(/^## (Criteria|Renews|Removes|Rules|Referred to)\n[\s\S]*?(?=^## |(?![\s\S]))/gm, '')).split(/\s+/).length;
  if (words > 500) look(p, `${name(p)}: ${words} words besides the inserted wording.`, 'Does it say how to build? Leave that to the builder.', { pkg: p.id });
}

const decoded = (link) => { try { return decodeURI(link); } catch { return link; } };

function checkWords(m, look) {
  const names = [...new Set((git('log', '--all', '--format=%an', '-n', '2000') ?? '').split('\n'))].filter((n) => /\S \S/.test(n) && !/bot|claude|codex|copilot|github|agent|test|root|user/i.test(n));
  for (const [file, text] of m.files) {
    const p = m.pkgs.get(path.basename(file, '.md'));
    if (file === PACKAGE_LIST || p?.done || file.startsWith('docs/topics/')) continue;
    const at = { file, line: 1, topic: m.all.get(path.basename(file, '.md'))?.topic ?? null };
    const say = (level, line, what, help) => m.note(file, line, what, help, { level, topic: at.topic, ...(p ? { pkg: p.id } : {}) });
    let fence = false;
    text.split('\n').forEach((l, i) => {
      if (/^\s*```/.test(l)) fence = !fence;
      const clean = l.replace(/\(seal [a-z]{6}\)/g, '').replace(/https?:\S+/g, '');
      if (/\{\{.*?\}\}/.test(l)) say('fix', i + 1, 'A placeholder from the template is still there.', 'Fill it or delete the line.');
      if (/^#{1,6}\s+(change ?log|history|protocol|review log|decision log|answered|resolved|verlauf|änderungsverlauf|protokoll|prüfprotokoll|beantwortet|erledigt)\b/i.test(l)) say('fix', i + 1, `"${l.replace(/^#+\s*/, '')}" is a record of the past.`, 'Keep what applies today at its place and delete the rest. Git keeps the history.');
      if (!fence && (clean.match(/(?<![#\w])[0-9a-f]{7,40}\b/g) ?? []).some((h) => /\d/.test(h) && /[a-f]/.test(h))) say('fix', i + 1, 'This looks like a commit hash.', 'Delete it. Git keeps the history.');
      if (/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(clean) && !/example\.(org|com|net)|beispiel/.test(clean)) say('look', i + 1, 'There is an e-mail address here.', 'Does it belong to a person? Then replace it by a role.');
      for (const n of names) if (new RegExp(`(?<!\\p{L})${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u').test(clean)) say('fix', i + 1, `"${n}" is the name of somebody who works on this project.`, 'Replace it by a role.');
      for (const x of clean.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) if (!/^(mailto:|\/)/.test(x[1]) && !m.files.has(path.posix.join(path.posix.dirname(file), x[1])) && !fs.existsSync(path.join(root, path.dirname(file), decoded(x[1])))) say('fix', i + 1, `The link to ${x[1]} leads nowhere.`, 'Correct or delete it.');
      if (p ? !/^- (From|Replaces|Built in)/.test(l) : !/^\s*- Dropped: /.test(l)) for (const id of ids(clean)) if (!m.all.has(id) && !(m.records.get(id)?.length) && !(p && [...p.criteria, ...p.renews, ...p.removes].some((e) => e.id === id))) say('fix', i + 1, `${id} does not exist.`, 'Correct the ID or delete the mention.');
    });
    if ((file.startsWith(REQ) || file.startsWith(DEC)) && stripComments(text).split(/\s+/).length > 400) say('look', 1, `${path.basename(file)} is longer than about one screen.`, 'Shorten it or split it into two statements.');
  }
}

function checkAgents(m) {
  const sizes = new Map();
  const walk = (dir, depth) => {
    for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const f = path.posix.join(dir, e.name);
      if (e.isDirectory() && depth < 6 && !/^(node_modules|dist|build|vendor|\.git|skills)$/.test(e.name)) walk(f, depth + 1);
      if (e.name === 'AGENTS.md') sizes.set(path.posix.dirname(f), fs.statSync(path.join(root, f)).size);
    }
  };
  walk('.', 0);
  m.hasAgents = sizes.has('.');
  for (const [dir, size] of sizes) {
    const file = path.posix.join(dir, 'AGENTS.md');
    let sum = 0;
    for (const [d, s] of sizes) if (d === '.' || dir === d || dir.startsWith(d + '/')) sum += s;
    if (size > 4096) m.note(file, 1, `The rules for agents are ${Math.ceil(size / 1024)} KB long, at most 4 KB are read reliably.`, 'Let the skill spec-rules merge, replace or drop rules.', { level: 'look' });
    else if (sum > 12288) m.note(file, 1, `The rules that apply together here are ${Math.ceil(sum / 1024)} KB long, at most 12 KB are read reliably.`, 'Let the skill spec-rules merge, replace or drop rules.', { level: 'look' });
  }
  const readme = path.join(root, 'README.md');
  if (!fs.existsSync(readme)) m.note('README.md', 1, 'The file is missing.', 'Say what the product does, how to start it, what to read first and how to change something.', { level: 'look' });
  else if (!fs.readFileSync(readme, 'utf8').includes('REQUIREMENTS.md')) m.note('README.md', 1, 'It does not lead to REQUIREMENTS.md.', 'Say what to read first.', { level: 'look' });
}

// What the project lead took back before it was built, in their words.
const dropped = (m, id) => new RegExp(`^\\s*- Dropped: .*${id}.*user \\(.*["„“«].+["“”»].*\\)`, 'm').test(m.files.get('REQUIREMENTS.md') ?? '');
function checkGit(m, fix, look, name) {
  // Nobody would miss a promise that is gone before it is built.
  const files = [...new Set([...(git('ls-tree', '--name-only', 'HEAD', `${REQ}/`) ?? '').split('\n'), ...(git('log', '--relative', '--diff-filter=D', '--name-only', '--format=', '--', REQ) ?? '').split('\n')])].filter((f) => TITLED.test(path.basename(f, '.md'))).map((f) => [path.basename(f, '.md'), f]);
  for (const f of Object.keys(RULE_DOCS)) for (const x of [...(asOf('HEAD', f) ?? '').matchAll(new RegExp(`^#+ (${ID_SOURCE}) `, 'gm')), ...(git('log', '-p', '-U0', '--format=', '--', f) ?? '').matchAll(new RegExp(`^-#+ (${ID_SOURCE}) `, 'gm'))]) files.push([x[1], f]);
  for (const [id, file] of new Map(files)) {
    if (m.all.has(id) || dropped(m, id) || [...m.pkgs.values()].some((p) => p.done && p.rules.some((e) => e.id === id))) continue;
    const there = (ref) => parseFile(file, asOf(ref, file) ?? '').find((x) => x.id === id), last = git('log', '-1', '--format=%H', `-S${id} `, '--', file)?.trim(), old = there('HEAD') ?? there(last) ?? there(`${last}^`);
    if (!old || !agreed(old) || roleIn(old.meta.Approved) !== 'project-lead' || old.criteria?.some((c) => m.records.has(c.id)) || [...m.requirements, ...m.rules].some((r) => plain(r.body) === plain(old.body))) continue;
    m.note('REQUIREMENTS.md', 1, `${old.title} (${id}) was promised, is not built and is gone.`, `Did the project lead drop it? Then write under "## Later": - Dropped: ${id} – ${old.title}, user ("<their words>"). Otherwise restore it.`, { topic: old.topic ?? null });
  }
  const log = git('log', '--relative', '--diff-filter=D', '--name-only', '--format=%x01%H', '--', REQ, DEC, PKG);
  if (!log) return;
  for (const block of log.split('\x01').slice(1)) {
    const [hash, ...gone] = block.split('\n').filter(Boolean);
    for (const file of gone.filter((f) => TITLED.test(path.basename(f, '.md')))) {
      const old = asOf(`${hash}^`, file);
      if (!old) continue;
      const id = path.basename(file, '.md'), title = outline(old).find((h) => h.level === 1)?.title.match(TITLED)?.[2], now = m.all.get(id);
      if (!now && file.startsWith(PKG) && parsePackage(file, old)?.done) m.note(file, 1, `The finished package ${title} (${id}) was deleted.`, 'Restore it from Git. Its wording says what is built.');
      if (now && title && oneLine(title) !== oneLine(now.title)) look(now, `${id} was used before for "${title}".`, `Is ${name(now)} something else? Then take a new number from "spec-check.mjs next ${id.replace(/-\d+$/, '')}".`);
    }
  }
}

// ---------------------------------------------------------------- what may start

function gate(m, p) {
  const why = [], waits = [];
  for (const n of p.needs) {
    const q = m.pkgs.get(n);
    if (!q) { why.push(`needs ${n}, which does not exist`); continue; }
    if (!q.done) waits.push(`${q.title} (${q.id})`);
    else if (q.outcome === 'failed' && !(q.failed.length && q.failed.every((id) => !m.open.some((o) => o.s.id === id)))) why.push(`${q.title} (${q.id}) failed, spec-requirements has to find another way first and correct "Needs"`);
  }
  if (waits.length) why.unshift(`waits for ${waits.join(', ')}`);
  if (!['build', 'remove'].includes(p.type)) {
    const own = m.findings.filter((f) => f.level === 'fix' && f.pkg === p.id).length;
    return own ? [...why, `${own} finding${own > 1 ? 's' : ''} to fix in this package`] : why;
  }
  const mine = (t) => t === null || p.topics.includes(t);
  const ask = [m.frame, ...m.stages.filter((s) => s.topics.some((t) => p.topics.includes(t))), ...new Set(p.criteria.map((e) => m.all.get(e.id)?.parent).filter(Boolean)),
    ...m.rules.filter((r) => appliesTo(r, scopeOf(m, p)) && !p.exceptions.includes(r.id))].filter((s) => !agreed(s));
  if (ask.length) why.push(`not approved: ${ask.slice(0, 4).map((s) => s.title).join(', ')}${ask.length > 4 ? ` and ${ask.length - 4} more` : ''}`);
  for (const q of m.questions) if (q.blocks.some((b) => b === 'everything' || p.topics.includes(b))) why.push(`open question: ${q.title} (${q.id})`);
  const bad = m.findings.filter((f) => f.level === 'fix' && (f.pkg ? f.pkg === p.id : mine(f.topic)));
  if (bad.length) why.push(`${bad.length} finding${bad.length > 1 ? 's' : ''} to fix in the specification`);
  return why;
}

function elsewhere(m) {
  const out = new Map(), open = [...m.pkgs.values()].filter((p) => !p.done);
  const refs = git('for-each-ref', '--format=%(refname)', 'refs/heads', 'refs/remotes');
  if (refs === null) return { out, unknown: 'This is no Git repository, so work on other branches cannot be seen.' };
  const here = branchHere();
  const list = refs.split('\n').filter((r) => r && !r.endsWith('/HEAD') && r !== `refs/heads/${here}`);
  // Only a new status outdates a status. A plan that changed meanwhile does not hide who is working.
  const time = (ref, f, ...only) => Number(git('log', '-1', '--format=%ct', ...only, ref, '--', f) ?? 0), STATE = '-G^- (Status|Round):';
  const local = Object.fromEntries((git('ls-tree', '-r', 'HEAD', PKG) ?? '').split('\n').filter(Boolean).map((l) => [l.split('\t')[1], l.split(/\s/)[2]]));
  for (const ref of list) {
    const tree = Object.fromEntries((git('ls-tree', '-r', ref, PKG) ?? '').split('\n').filter(Boolean).map((l) => [l.split('\t')[1], l.split(/\s/)[2]]));
    for (const p of open) {
      if (!tree[p.file] || tree[p.file] === local[p.file]) continue;
      const q = parsePackage(p.file, asOf(ref, p.file) ?? ''), t = time(ref, p.file, STATE);
      if (!q || t < time('HEAD', p.file, STATE) || (q.status === p.status && q.round === p.round) || t < (out.get(p.id)?.t ?? 0)) continue;
      out.set(p.id, { t, status: q.status, round: q.round, replanned: time('HEAD', p.file) > t, branch: ref.replace(/^refs\/(heads|remotes\/[^/]+)\//, '') });
    }
  }
  const single = !(git('config', '--get-all', 'remote.origin.fetch') ?? '').includes('*');
  const remote = git('remote')?.trim();
  const unknown = !remote ? 'No remote is set up, so only local branches can be seen.' : single || git('rev-parse', '--is-shallow-repository')?.trim() === 'true' ? 'This copy does not hold all branches, so work elsewhere may be missing. Fetch them first.' : null;
  return { out, unknown };
}

// A second round looks at what can have changed, not at everything once more.
const cameBack = (p) => Boolean(git('log', '--format=%H', '-n', '1', '-G^- Status: held$', '--', p.file)?.trim());
function sinceRejected(m, p) {
  // Taking in the main branch keeps the status and brings new wording, so the first commit of that state counts, not the last.
  const past = (git('log', '--first-parent', '--format=%H', '-n', '50', '--', p.file) ?? '').split('\n').filter(Boolean), back = (h) => /^- Status: (rejected|held)$/m.test(asOf(h, p.file) ?? '');
  let at = past.findIndex(back);
  while (at >= 0 && past[at + 1] && back(past[at + 1])) at++;
  const then = past[at];
  if (!then) return 'The state that came back is not in Git here, so nobody can see what has changed since. Look at everything.';
  const all = (q) => [...q.criteria, ...q.renews, ...q.rules, ...q.removes], words = (e) => toAgree(e?.wording ?? ''), old = new Map(all(parsePackage(p.file, asOf(then, p.file))).map((e) => [e.id, e]));
  const other = all(p).filter((e) => e.wording && words(old.get(e.id)) !== words(e)), noted = all(p).filter((e) => !other.includes(e) && hasOpenAssumption(e.wording) && toBuild(old.get(e.id)?.wording ?? '') !== toBuild(e.wording));
  return [`Since it came back: git log -p --first-parent --no-merges ${then.slice(0, 10)}.. -- . ':!*.md' shows what the fix touched.`, `Reads differently since then: ${other.length ? other.map((e) => `${e.title} (${e.id})`).join(', ') : 'nothing'}.`, ...(noted.length ? [`New assumptions, nobody agreed to them: ${noted.map((e) => e.id).join(', ')}.`] : [])].join('\n');
}

// ---------------------------------------------------------------- report

function tested(m) {
  const list = git('ls-files', '--cached', '--others', '--exclude-standard')?.split('\n') ?? fs.readdirSync(root, { recursive: true }).map(String);
  const found = new Set();
  for (const f of list) {
    if (!/(^|\/)(tests?|specs?|e2e|__tests__|features)\/|\.(test|spec)\.|_test\.|\.feature$/i.test(f) || /(^|\/)(node_modules|docs)\//.test(f)) continue;
    try { const s = fs.statSync(path.join(root, f)); if (s.isFile() && s.size < 2e6) ids(fs.readFileSync(path.join(root, f), 'utf8').replace(/_/g, '-')).forEach((i) => found.add(i)); } catch { /* unreadable */ }
  }
  return m.requirements.flatMap((r) => r.criteria).filter((c) => m.latest(c.id).some((r) => r.state !== 'removed') && !found.has(c.id));
}

// Shows what an approved statement said when somebody agreed to it.
const agreedBefore = new Map();
const changedSince = (s) => { const old = s.meta.Approved && !agreed(s) && agreedWording(s); return old ? changeLines(wholeText(old), wholeText(s)) : []; };
function agreedWording(s) {
  const want = sealIn(s.meta.Approved), key = `${s.id} ${want}`;
  if (!agreedBefore.has(key)) agreedBefore.set(key, findAgreed(s, want));
  return agreedBefore.get(key);
}
function findAgreed(s, want) {
  // First the commit that recorded the approval, however old it is, then those around it.
  const log = (...only) => (git('log', '--format=%H', ...only, '--', s.file) ?? '').split('\n').filter(Boolean);
  for (const h of new Set([...(want ? log(`-S(seal ${want})`) : []), ...log('-n', '100')])) {
    const text = asOf(h, s.file) ?? '', top = s.ask === undefined ? null : frameAndStages(outline(text));
    const old = (top ? [top.frame, ...top.stages] : parseFile(s.file, text)).find((x) => x.id === s.id);
    if (old?.agree === want) return old;
  }
  return null;
}
const wholeText = (s) => [s.body, ...(s.criteria ?? []).map((c) => c.body)].join('\n');

function workSteps(m, others) {
  const out = [], state = (p) => others.get(p.id) ?? p, live = inOrder(m).filter((p) => !p.done);
  const where = (p) => (others.get(p.id) ? ` on branch ${others.get(p.id).branch}` : '');
  for (const p of live) {
    const s = state(p), n = `${p.title} (${p.id})`;
    if (s.status === 'done') out.push(`${n} is accepted${where(p)}. Merge that branch.`);
    if (s.status === 'held' && s.replanned) out.push(`${n} is held${where(p)}, but its plan has changed since. If that settles why, go on there: take in the main branch, delete "Held because" or "Not foreseen", set building, or review if nothing is to build. After "Not foreseen" the round stays.`);
    else if (s.status === 'held') out.push(`${n} is held${where(p)}. The planning has to change it: read why under "Not foreseen" (spec-requirements) or "Held because" there. Settled without a change to this package? Then it goes on as well.${s.round >= 3 ? ' Three rounds failed: settle the cause and decide the way anew, then round 0.' : ''}`);
    if (s.status === 'rejected') out.push(`Fix the open defects of ${n}, round ${s.round}${where(p)}.`);
    if (s.status === 'review') out.push(`Accept ${n}, round ${s.round}${where(p)}. Not by whoever built it.`);
    if (s.status === 'building') out.push(`${n} is being built${where(p)}.`);
  }
  const can = live.filter((p) => state(p).status === 'ready' && !gate(m, p).length), free = can.filter((p) => p.type !== 'clarify'), ask = can.filter((p) => p.type === 'clarify');
  if (ask.length && m.hasAgents) out.push(`To clarify with whoever stands under "Who", nothing to build: ${ask.slice(0, 4).map((p) => `${p.title} (${p.id})`).join(', ')}${ask.length > 4 ? ` and ${ask.length - 4} more` : ''}.`);
  if (free.length && m.hasAgents) out.push(`Free to start: ${free[0].title} (${free[0].id})${free.length > 1 ? `. Also free: ${free.slice(1, 4).map((p) => `${p.title} (${p.id})`).join(', ')}${free.length > 4 ? ` and ${free.length - 4} more` : ''}` : ''}.`);
  const homeless = m.unchecked.filter((u) => !u.by.length);
  if (homeless.length) out.push(`Unchecked without a clarifying package: ${homeless.map((u) => `${u.s.title} (${u.s.id})`).join(', ')}. With spec-packages, put each into the one for the person or device that is missing, or let the project lead accept the risk.`);
  const toBuild = [...m.pkgs.values()].filter((p) => p.type !== 'clarify' && !p.done), trials = toBuild.map((p) => [...needsOpen(m, p)].map((x) => m.pkgs.get(x)).filter((q) => q?.type === 'clarify' && !q.done));
  if (toBuild.length && !free.length && toBuild.every((p) => state(p).status === 'ready') && trials.every((x) => x.length)) out.push(`Nothing can be built yet, every package waits for ${[...new Set(trials.flat())].map((p) => `${p.title} (${p.id})`).join(', ')}. Is there work that can be tried without it and keeps its value if it fails? Take the trial out of its "Needs".`);
  return out;
}

// Waits for an answer from outside the project, not for a trial the planning depends on. Whatever looks like a package is one, also if it is missing.
const missingTrial = (m, v) => (v.match(/\bWP-[\w-]*/gi) ?? []).find((i) => !m.pkgs.has(i));
const outside = (m, v) => /^waiting/.test(v ?? '') && !/\bWP-/i.test(v);

function nextSteps(m, others) {
  const out = [], live = inOrder(m).filter((p) => !p.done);
  if (!m.files.has('REQUIREMENTS.md') || (!m.stages.length && !m.requirements.length)) return ['Plan the first stage with spec-requirements.'];
  for (const st of m.stages) {
    const left = SUBJECTS.filter((x) => !/^(done|not needed)/.test(st.subjects[x] ?? 'open')), s = left.find((x) => !outside(m, st.subjects[x]));
    for (const x of left.filter((y) => outside(m, st.subjects[y]))) out.push(`Stage "${st.title}": ${x} is ${st.subjects[x]}. That holds nobody up, go on.`);
    if (!s) continue;
    const v = st.subjects[s] ?? 'open', wait = ids(v).map((i) => m.pkgs.get(i)).find(Boolean);
    if (/^waiting/.test(v) && missingTrial(m, v)) out.push(`Stage "${st.title}": ${s} waits for ${missingTrial(m, v)}, which does not exist. Correct that first.`);
    else if (/^waiting/.test(v) && wait && !wait.done) out.push(`Stage "${st.title}": first try out ${wait.title} (${wait.id}). Planning goes on with its result.`);
    else if (/^waiting/.test(v) && wait) out.push(`Stage "${st.title}": ${wait.title} (${wait.id}) is ${wait.outcome}. Continue with ${SKILL[s]}.`);
    else out.push(`Stage "${st.title}": ${s}, with ${SKILL[s]}${v !== 'open' ? ` (${v})` : ''}.`);
  }
  const planning = m.stages.filter((st) => SUBJECTS.some((x) => !/^(done|not needed)/.test(st.subjects[x] ?? 'open') && !outside(m, st.subjects[x]))).flatMap((s) => s.topics);
  const busy = (t) => t !== null && planning.includes(t);
  const ask = [m.frame, ...m.stages, ...m.requirements, ...m.rules.filter((r) => r.active)].filter((s) => !agreed(s) && !planning.length);
  const lead = ask.filter((s) => !ownRule(s)), own = ask.filter(ownRule), named = (list) => list.map((s) => `${s.title} (${s.id})`).slice(0, 8).join(', ') + (list.length > 8 ? ` and ${list.length - 8} more` : '');
  if (own.length && [m.frame, ...m.stages].every(agreed)) out.push(`New or changed rules of the subjects: ${named(own)}. Whoever looks after the subject agrees: approve <ID>... --by <its role>, or delegated if nobody does.`);
  if (lead.length) out.push(`Ask for approval of: ${lead.map((s) => `${s.title}${s.id === s.title || s.id === 'frame' ? '' : ` (${s.id})`}`).slice(0, 8).join(', ')}${lead.length > 8 ? ` and ${lead.length - 8} more` : ''}. First approval of a stage: spec-review. Changed since then: whoever is responsible.`);
  const lost = m.open.filter((o) => !o.by.length && !busy(o.topic) && (!o.s.parent || agreed(o.s.parent)) && !ask.includes(o.s));
  if (lost.length && !planning.length) out.push(`${lost.length} open point${lost.length > 1 ? 's have' : ' has'} no package: spec-packages.`);
  if (live.some((p) => p.type !== 'clarify') && !m.hasAgents) out.push('Write the rules for building agents with spec-rules.');
  out.push(...workSteps(m, others));
  if (!out.length && !live.length && !m.unchecked.length && m.flaws.some((x) => !x.by.length)) out.push('Known flaws are left. Usually one package takes those worth the effort: spec-packages.');
  if (!out.length || out.every((l) => l.startsWith('Known flaws'))) out.push(m.unchecked.length || live.length ? 'Nothing can start. See what the packages wait for.' : 'Everything specified is built and accepted. Release it, or plan the next stage with spec-requirements.');
  return out;
}

function warnIfBehind() {
  const behind = Number(git('rev-list', '--count', 'HEAD..@{upstream}') ?? 0);
  if (behind) console.log(`\nTHIS COPY IS OUT OF DATE: ${behind} change${behind > 1 ? 's are' : ' is'} missing here. Get them (git pull) before you go on.`);
}
const packageLines = (m, others) => inOrder(m).filter((p) => !p.done).map((p) => {
  const s = others.get(p.id), g = gate(m, p);
  return `${p.title} (${p.id}): ${s ? `${s.status}, round ${s.round}, on branch ${s.branch}` : `${p.status}${p.round ? `, round ${p.round}` : ''}`}${(s ?? p).status === 'ready' ? (g.length ? `, not free: ${g.join('; ')}` : ', free to start') : ''}`;
});

function report(m, stale) {
  const { out: others, unknown } = elsewhere(m), print = console.log;
  const show = (title, lines) => { if (lines.length) print(`\n${title}\n${lines.map((l) => `- ${l}`).join('\n')}`); };
  const n = (s) => `${s.title} (${s.id})`;
  const f = (x) => `${x.file}:${x.line}: ${x.what} ${x.help}`;
  warnIfBehind();
  const here = buildingHere(m);
  if (here.length) print(`\nTHIS BRANCH BUILDS ${here.map(n).join(', ')}. Build and accept it here. Only for planning: changes to the plan belong on ${mainBranch()}, switch there first.`);
  show('NOT SAVED', unsaved(here.length));
  show('TO FIX', m.findings.filter((x) => x.level === 'fix').map(f));
  show('TO JUDGE', m.findings.filter((x) => x.level === 'look').map(f));
  show('NOT AGREED (the earlier wording applies)', [...m.requirements, ...m.rules.filter((r) => r.active)].filter((s) => s.meta.Approved && !agreed(s)).map((s) => {
    const old = agreedWording(s), diff = old ? changeLines(wholeText(old), wholeText(s)) : [];
    return `${n(s)}, responsible: ${s.owner}${diff.map((l) => `\n    ${l}`).join('') || '. The earlier wording is not in Git here.'}`;
  }).concat([m.frame, ...m.stages].filter((s) => s.meta.Approved && !agreed(s)).map((s) => `${s.title}, responsible: project-lead${changedSince(s).map((l) => `\n    ${l}`).join('') || '. The earlier wording is not in Git here.'}`)));
  show('GONE FROM "LATER", not approved yet. Which criterion, case or find takes care of each?', vanished(m));
  show('DOES EACH DAY AND CASE STILL HOLD? Something in these topics is new or changed', m.topics.map((t) => { const d = m.days.filter((x) => x.topics.includes(t.name)); return d.length ? { ...t, cases: `- Play through again: ${d.map((x) => x.name).join(', ')}` } : t; }).filter((t) => { const own = m.requirements.filter((r) => r.topic === t.name); return t.cases && own.some((r) => r.meta.Approved) && !own.every(agreed); }).map((t) => `${t.name}: ${oneLine(t.cases.replace(/^- /gm, '; ')).slice(2)}`));
  show('OPEN: specified differently from what is built', m.open.filter((o) => o.why !== 'new').map((o) => `${n(o.s)}: ${STATE_WORDS[o.why]}${o.parts ? `, in ${o.parts.map(n).join(', ')}` : ''}. ${o.by.length ? `Package: ${o.by.map(n).join(', ')}` : 'No package'}${changeLines(o.old, m.all.has(o.s.id) ? o.s.body : '').map((l) => `\n    ${l}`).join('')}`));
  const fresh = m.open.filter((o) => o.why === 'new');
  show('OPEN: not built yet, no package', fresh.filter((o) => !o.by.length).map((o) => n(o.s)));
  show('UNCHECKED', m.unchecked.map((u) => `${n(u.s)}, built in ${n(u.pkg)}${u.by.length ? `, to be checked by ${u.by.map(n).join(', ')}` : ''}`));
  show('KNOWN FLAWS, they stop nothing', m.flaws.map((x) => `${n(x.s)}, in ${n(x.pkg)}: ${x.words}${x.by.length ? ` Package: ${x.by.map(n).join(', ')}` : ''}`));
  show('NO TEST NAMES THESE BUILT CRITERIA', tested(m).map(n));
  show('ASSUMPTIONS to agree to at the next approval', [...m.files].flatMap(([file, text]) => (file.startsWith(PKG) ? [] : text.split('\n').filter((l) => isLine('Assumption').test(l)).map((l) => `${file}: ${oneLine(l).replace(/^[-*] /, '').replace('Assumption: ', '')}`))));
  show('QUESTIONS', m.questions.map((q) => `${q.id} in ${q.file}, ${q.blocks.length ? `holds up ${q.blocks.join(', ')}` : 'holds nobody up'}: ${oneLine(q.text)}`));
  const tried = new Set([...m.pkgs.values()].filter((p) => p.type === 'stage').flatMap((p) => [...needsAll(m, p)]));
  const loose = [...m.pkgs.values()].filter((p) => p.type === 'build' && !tried.has(p.id));
  if (loose.length > 1) show('NOT YET TRIED TOGETHER', [`${loose.map(n).join(', ')}. A package of kind "stage" lets somebody try them as a whole.`]);
  show('PACKAGES', packageLines(m, others));
  if (stale.length) show('OUT OF DATE, run the script without --check', stale);
  if (unknown && m.pkgs.size) print(`\n${unknown}`);
  show('NEXT', nextSteps(m, others));
}

// Where a find or a package belongs, as topics. Null: nobody can say, so it concerns everybody.
const packageTopics = (m, p) => { const own = p.topics.length ? p.topics : [...needsAll(m, p)].flatMap((n) => m.pkgs.get(n)?.topics ?? []); return own.length ? own : null; };
const ruleTopics = (m, r) => (r.applies.length && !r.applies.some((t) => ['everything', 'planning'].includes(t)) ? r.applies.map((t) => m.all.get(t)?.topic ?? t) : null);
function placeOf(m, x) {
  if (x.pkg) return packageTopics(m, m.pkgs.get(x.pkg));
  if (x.topic) return [x.topic];
  const fr = m.requirements.find((r) => r.file === x.file);
  if (fr) return [fr.topic];
  const heads = outline(m.files.get(x.file) ?? '').filter((h) => h.line < x.line && h.end >= x.line), rule = m.rules.find((r) => r.file === x.file && (r.kind === 'ADR' || heads.some((h) => h.line === r.line - 1)));
  if (rule) return ruleTopics(m, rule);
  const at = x.file === 'REQUIREMENTS.md' && heads.find((h) => h.level === 3), stage = at && m.stages.find((s) => s.line === at.line + 1), day = at && m.days.find((d) => d.line === at.line + 1);
  return at && m.topics.some((t) => t.line === at.line + 1) ? [at.title] : stage?.topics ?? day?.topics ?? null;
}

// What goes out is judged on the latest state, so it is asked for where this branch comes from.
function outOfDate() {
  const branch = branchHere(), [remote, ref] = ['remote', 'merge'].map((k) => branch && git('config', `branch.${branch}.${k}`)?.trim());
  if (!remote || !ref) return null;
  const r = gitRun('ls-remote', remote, ref), there = r.out.split(/\s/)[0];
  if (!r.ok) console.log('NOT COMPARED with the latest state, its place does not answer. This holds for this copy only.');
  return (r.ok && there && git('merge-base', '--is-ancestor', there, 'HEAD') === null) || Number(git('rev-list', '--count', 'HEAD..@{upstream}') ?? 0) ? 'This copy is out of date. Get the latest state first (git pull), then check again.' : null;
}

// What a finished package says about its checks is the proof, so nobody changes it afterwards.
function finishedAs(p) {
  for (const h of (git('log', '--format=%H', '-G^- Status: done', '--', p.file) ?? '').split('\n').filter(Boolean)) {
    const was = parsePackage(p.file, asOf(h, p.file) ?? '');
    if (!was?.done) continue;
    const says = (q) => ({ Unchecked: q.unchecked, Failed: q.failed, Exceptions: q.exceptions, Outcome: [q.outcome], 'Tried by': [q.tried], 'Released with': q.with });
    // What nobody could read had to be put right.
    const readable = (k) => (k === 'Outcome' ? p.type !== 'clarify' || OUTCOMES.includes(was.outcome) : !unlisted(was.words(k)).length);
    return Object.keys(says(p)).find((k) => readable(k) && says(p)[k].join() !== says(was)[k].join()) ?? null;
  }
  return null;
}

// Nothing goes out because no obstacle is known, only because each part is shown to be checked. What is unknown or belongs nowhere stops it.
function releaseGate(m, stageName) {
  const stage = stageName && m.stages.find((s) => s.title === stageName), n = (s) => `${s.title} (${s.id})`;
  if (stageName && !stage) return [`There is no stage "${stageName}".`];
  if (!m.requirements.length) return ['There is no specification here. Run this in the main folder of the project.'];
  // Only what certainly belongs to another stage stays out, and a stage that goes out only together with this one does not.
  const stages = new Set(stage ? [stage] : m.stages.filter((s) => !isDraft(s))), stageOf = (t) => m.stages.find((s) => s.topics.includes(t)), pkgs = [...m.pkgs.values()];
  const mine = (topics) => !stage || !topics?.length || topics.some((t) => !stageOf(t) || stages.has(stageOf(t)));
  for (let size = 0; size !== stages.size;) {
    size = stages.size;
    for (const p of pkgs) for (const q of p.with.map((i) => m.pkgs.get(i)).filter(Boolean)) if (mine(packageTopics(m, p)) || mine(packageTopics(m, q))) [p, q].flatMap((x) => packageTopics(m, x) ?? []).map(stageOf).filter(Boolean).forEach((s) => stages.add(s));
  }
  const bad = [], late = outOfDate();
  if (late) bad.push(late);
  for (const s of stages) for (const k of SUBJECTS) if (!/^(done|waiting|not needed)\b/.test(s.subjects[k] ?? 'open')) bad.push(`${k} is open again in "${s.title}".`);
  // Promised with this stage, and moved to another since.
  for (const r of m.requirements) if (!mine([r.topic]) && sealIn(r.meta.Approved) && roleIn(r.meta.Approved) === 'project-lead' && !r.criteria.some((c) => m.built(c.id).length) && !dropped(m, r.id)) {
    const then = (git('log', '--format=%H', `-S(seal ${sealIn(r.meta.Approved)})`, '--', r.file) ?? '').trim().split('\n').at(-1), topic = then && parseFile(r.file, asOf(then, r.file) ?? '')[0]?.topic;
    if (topic && topic !== r.topic && stages.has(stageOf(topic))) bad.push(`${n(r)} was promised with "${stageOf(topic).title}" and stands in another stage now. Did the project lead agree? Then write under "## Later": - Dropped: ${r.id} from "${stageOf(topic).title}", user ("<their words>").`);
  }
  for (const p of pkgs) if (p.done && mine(packageTopics(m, p))) { const was = finishedAs(p); if (was) bad.push(`${was} in ${n(p)} was changed after it was finished. Restore it from Git. What has changed since needs its own package.`); }
  const own = m.requirements.filter((r) => mine([r.topic])), scope = [...new Set([...m.topics.map((t) => t.name), ...own.map((r) => r.topic)].filter((t) => mine([t])))].concat(own.flatMap((r) => [r.id, ...r.criteria.map((c) => c.id)]));
  for (const u of m.unchecked) if (mine(u.s.topic ? [u.s.topic] : packageTopics(m, u.pkg))) bad.push(`${n(u.s)} is built but unchecked. Check it, or let the project lead accept the risk.`);
  const open = m.open.filter((o) => mine(o.parts ? (o.parts.every((p) => packageTopics(m, p)) ? o.parts.flatMap((p) => packageTopics(m, p)) : null) : o.topic ? [o.topic] : null));
  for (const o of open) bad.push(`${n(o.s)}: ${STATE_WORDS[o.why]}.`);
  for (const c of own.flatMap((r) => r.criteria)) if (!m.proven(c) && !open.some((o) => o.s === c) && !m.unchecked.some((u) => u.s === c)) bad.push(`${n(c)}: nothing shows that it was checked as it stands.`);
  for (const p of pkgs) if (mine(packageTopics(m, p))) {
    if (!p.done) bad.push(`The package ${n(p)} is not done.`);
    else if (p.type === 'clarify' && p.outcome === 'failed' && !p.criteria.length && !judgedSame(p)) bad.push(`The trial ${n(p)} failed, and nobody has recorded what was done about it. Somebody other than the author compares that with what is built: no-rebuild ${p.id} --by reviewer --why "...".`);
  }
  // Also a file nobody can read. Gaps in the plan of a stage that is not approved yet stop only that one.
  for (const x of m.findings) if (x.level === 'fix' && (x.everywhere || mine(placeOf(m, x))) && !(x.planning && stage && [m.frame, ...stages].every(agreed))) bad.push(`${x.file}:${x.line}: ${x.what}`);
  for (const q of m.questions) if (q.blocks.some((b) => mine(m.all.get(b)?.topic ? [m.all.get(b).topic] : [b]))) bad.push(`Still open: ${n(q)}.`);
  const rules = m.rules.filter((r) => r.active && (!stage || r.applies.includes('planning') || !r.applies.length || appliesTo(r, scope)));
  for (const s of [m.frame, ...stages, ...own, ...rules]) if (!agreed(s)) bad.push(`${n(s)} is not approved as it stands.`);
  for (const r of rules) if (isRisk(r) && !riskTaken(r)) bad.push(`The project lead has not accepted the risk ${n(r)}.`);
  const tried = pkgs.filter((p) => p.done && p.type === 'clarify' && p.tried && p.outcome === 'passed').flatMap((p) => [...needsAll(m, p)].map((i) => m.pkgs.get(i)).filter((q) => q?.type === 'build').flatMap((q) => q.topics));
  for (const s of stages.size ? stages : [null]) if (!(s ? s.topics.some((t) => tried.includes(t)) : tried.length)) bad.push(`Nobody who does this work has tried${s ? ` "${s.title}"` : ' it'} with their own worst cases. That takes a clarifying package with "Tried by", after what it tries (spec-packages).`);
  return [...new Set(bad)];
}

// ---------------------------------------------------------------- recording what people decided

function stop(message) { console.error(message); process.exit(2); }

// What the project lead agrees to: goal, stage and exclusions as they stand, and what changed since then.
const bare = (t) => plain(t).replace(ID, '').replace(/[*~_`>|]|\(\)|^- /g, '').replace(/\s+([.,;:])/g, '$1').replace(/\s+/g, ' ').trim();
const saidIn = (source) => source?.match(/^user\b.*?\(.*?["„“«](.+)["“”»]/)?.[1];
const titles = new Map(); // of every statement read so far, for what people see
const spoken = (t) => stripComments(t ?? '').replace(/^```.*\n?/gm, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(new RegExp(` ?\\(${ID_SOURCE}\\)|${ID_SOURCE}`, 'g'), '').replace(/\*\*([^*]*)\*\*/g, '$1');
// Given/When/Then and "the system must" are for the documents. People read the steps.
const steps = (t) => spoken(t).replace(/\n\s*(?:And|But|When) /g, '; ').replace(/\n\s*Then /g, ': ').replace(/^\s*(?:Given|When|While|Where|If) /gm, '').replace(/^The system must /gm, '').replace(/,? (?:then )?the system must /g, ': ');
const lines = (t) => t.split('\n').map((l) => oneLine(l).replace(/^- /, '')).filter(Boolean);

// The same, but each entry of a list with the line above it: under "never" it says something else than under "always".
function points(t) {
  const out = [], over = [], used = new Set(); let lead = null;
  for (const raw of t.split('\n').filter((l) => l.trim())) {
    const m = raw.match(/^(\s*)(?:[-*+]\s+|(?=\d+[.)]\s))(.*)$/), text = oneLine(m ? m[2] : raw);
    if (!m) { lead = { at: out.length, text }; over.length = 0; out.push(text); continue; }
    while (over.length && over.at(-1).n >= m[1].length) over.pop();
    const above = over.at(-1) ?? lead, full = above && !/[.!?]$/.test(above.text) ? `${above.text.replace(/:$/, '')}: ${text}` : text;
    if (above && full !== text && above.text.endsWith(':')) used.add(above.at);
    over.push({ n: m[1].length, at: out.length, text: full }); out.push(full);
  }
  return out.filter((_, i) => !used.has(i));
}

// The old and the new sentence below each other, in both the words that differ in bold: a promise that got softer shows without signs to learn.
function differing(x, y) {
  const n = Array.from({ length: x.length + 1 }, () => new Uint16Array(y.length + 1)), differs = [new Set(x.keys()), new Set(y.keys())];
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) n[i][j] = x[i] === y[j] ? n[i + 1][j + 1] + 1 : Math.max(n[i + 1][j], n[i][j + 1]);
  for (let i = 0, j = 0; i < x.length && j < y.length;) if (x[i] === y[j]) { differs[0].delete(i++); differs[1].delete(j++); } else if (n[i + 1][j] >= n[i][j + 1]) i++; else j++;
  return differs;
}
function inBold(a, b) {
  const x = a.split(' '), y = b.split(' '), differs = differing(x, y);
  return [x, y].map((words, k) => words.map((w, i) => (differs[k].has(i) ? `**${w}**` : w)).join(' ').replace(/\*\* \*\*/g, ' '));
}
const alike = (a, b) => { const x = a.split(' '), y = b.split(' '); return (2 * x.filter((w) => y.includes(w)).length) / (x.length + y.length); };
function marked(old, now, onlyChanged) {
  const a = points(old), b = points(now), differs = differing(a, b), gone = a.filter((_, i) => differs[0].has(i)), out = [];
  for (const [i, l] of b.entries()) {
    if (!differs[1].has(i)) { if (!onlyChanged) out.push(l); continue; }
    if (gone.includes(l)) { gone.splice(gone.indexOf(l), 1); out.push(`{{In another place now}}: ${l}`); continue; }
    const best = gone.map((g) => ({ g, same: alike(g, l) })).sort((p, q) => q.same - p.same)[0];
    if (best?.same > 0.3) { gone.splice(gone.indexOf(best.g), 1); const [was, is] = inBold(best.g, l); out.push(`{{So far}}: „${was}“\n  {{In future}}: ${is}`); } else out.push(`{{New}}: ${l}`);
  }
  return [...out, ...gone.map((g) => `{{No longer}}: „${g}“`)];
}
const before = (s) => (s.meta.Approved && !agreed(s) ? agreedWording(s) : null);
// Whom a rule concerns is agreed to with it, so the page says it as well.
const reach = (s) => (s.rule ? `\n{{Applies to}}: ${s.applies.map((t) => (['everything', 'planning'].includes(t) ? `{{${t}}}` : titles.get(t) ?? t)).join(', ')}` : '');
// Small additions and smaller promises have their own place on the page, so one that is taken back is named here.
const apart = (x) => ['Added', LESS].flatMap((w) => withWord(wholeText(x), w));
const takenBack = (old, s) => apart(old).filter((l) => !apart(s).includes(l)).map((l) => `{{No longer}}: „${oneLine(spoken(l))}“`);
function changesIn(s) {
  const old = before(s), own = (x) => x.criteria ?? [], text = (c) => (c ? `${c.title}: ${oneLine(steps(unmarked(c.body)))}` : '');
  // New, or the earlier wording is lost: then all of it, not only titles.
  if (!old) return [...points(steps(unmarked(s.body)) + reach(s)), ...own(s).map(text)];
  const out = [...marked(steps(unmarked(old.body)) + reach(old), steps(unmarked(s.body)) + reach(s), true), ...own(s).flatMap((c) => marked(text(own(old).find((o) => o.id === c.id)), text(c), true)), ...own(old).filter((o) => !own(s).some((c) => c.id === o.id)).map((o) => `{{No longer}}: „${text(o)}“`), ...takenBack(old, s)];
  return out.length || apart(s).some((l) => !apart(old).includes(l)) ? out : [...points(steps(unmarked(s.body)) + reach(s)), ...own(s).map(text)];
}

// A sign of its own, because a label is free: what was included before must not pass for what is excluded now.
const NOT = '✗';
// These lines have their own place on the page.
const unmarked = (t) => ['Assumption', 'Added', LESS].reduce((x, w) => dropLines(x, isLine(w)), t ?? '');
const assumed = (targets) => targets.filter((s) => withWord(wholeText(s), 'Assumption').length);
const pageScope = (m, targets) => {
  const stages = targets.filter((t) => m.stages.includes(t)), own = m.requirements.filter((r) => stages.some((s) => s.topics.includes(r.topic))), scope = [...stages.flatMap((s) => s.topics), ...own.flatMap((r) => [r.id, ...r.criteria.map((c) => c.id)])];
  return { stages, own, rules: stages.length ? m.rules.filter((r) => r.active && (r.applies.includes('planning') || appliesTo(r, scope))) : [] };
};
// Somebody else looks after this subject, so its rules wait for them.
const lookedAfter = (st, r) => Boolean(r.rule) && !isRisk(r) && /somebody else/.test(st.subjects[SUBJECT_OF[r.owner]] ?? '');
const onPage = (m, targets) => { const { own, rules } = pageScope(m, targets); return [...new Set([m.frame, ...targets, ...own, ...rules.filter((r) => r.kind === 'CON')])]; };

// Agreed to too early, every later find becomes a change to something agreed, and they read it all again.
function notYet(m, st) {
  if (!m.stages.includes(st) || st.meta.Approved) return null;
  const open = SUBJECTS.slice(0, -1).filter((x) => !/^(done|not needed)\b/.test(st.subjects[x] ?? 'open') && !outside(m, st.subjects[x]));
  return open.length ? `"${st.title}" is approved once, after all subjects. Still open: ${open.join(', ')}. Until then their answers are enough; go on.` : null;
}
const askedFor = (m, args) => args.map((a) => (a === 'frame' ? m.frame : m.stages.find((s) => s.title === a) ?? (m.all.get(a)?.kind === 'AC' ? m.all.get(a).parent : m.all.get(a))) ?? stop(`"${a}" is no ID, no stage title and not "frame".`));

function readMessage(f) {
  if (!f || !fs.existsSync(path.resolve(f))) stop('This needs the message the project lead answered: --message <file>. Send what "ask" prints, its {{...}} filled in. Did they ask for exactly this change themselves? --said "<their words>".');
  return fs.readFileSync(path.resolve(f), 'utf8');
}
// A later function by its name alone: what it does stands in the documents, here counts what could go wrong.
const inShort = (t) => (/^[^:.(]{3,60}:\s/.test(t) ? t.split(':')[0] : t.replace(/\s*\([^)]*\)\s*$/, ''));
// The page a person agrees to. Everything on it comes from the documents, next to their own words where there are any.
function approvalPage(m, targets) {
  // "about": whose wording these lines show. What no line shows is not approved with the page.
  const out = [], put = (label, items, ...about) => { if (items.length) { out.push({ label, items }); about.forEach((s) => out.shown.add(s.id)); } }, tell = (s) => (saidIn(s.meta.Source) ? ` „${saidIn(s.meta.Source)}“` : '');
  out.shown = new Set();
  const { stages, own, rules } = pageScope(m, targets), single = targets.filter((t) => t !== m.frame && !stages.includes(t));
  const fresh = !stages.length || stages.some((s) => !s.meta.Approved); // later only what has changed is shown
  const fixed = (x) => spoken(unmarked(x)), whole = (s, old = before(s)) => {
    const hard = (x) => x.body.match(/^\*\*Difficult:\*\*[\s\S]*?(?=^#|(?![\s\S]))/m)?.[0] ?? '', news = old && oneLine(hard(old)) !== oneLine(hard(s));
    const text = (x) => fixed((news ? x.body.replace('**Difficult:**', '{{Difficult}}:') : x.body.replace(hard(x), '')).replace(/\*\*Not included:\*\*/, `${NOT} {{Not included}}:`).replace(/^#+ /gm, '')) + (x.topics && (!old || old.topics.join() !== s.topics.join()) && s.meta.Approved ? `\n{{Covers}}: ${x.topics.join(', ')}` : '');
    return old ? marked(text(old), text(s)) : points(text(s));
  };
  if (targets.includes(m.frame) || stages.length && (fresh || !agreed(m.frame))) {
    if (saidIn(m.frame.source)) put('You said', [`„${saidIn(m.frame.source)}“`]);
    const old = before(m.frame), goal = (f) => ({ body: f.ask }), rest = (f, all) => (all ? spoken : fixed)(f.body.replace(f.ask, ''));
    put('Written as the goal', whole(goal(m.frame), old && goal(old)), m.frame);
    if (old) put('Changed for everybody', marked(rest(old, true), rest(m.frame, true), true));
    else if (!agreed(m.frame)) put('For whom, and what is fixed', points(rest(m.frame)).filter((l) => !/^[|\s:-]+$/.test(l)).map((l) => l.replace(/^\|\s*|\s*\|$/g, '').replace(/\s*\|\s*/g, ' – ')));
  }
  for (const s of stages) if (!agreed(s)) put(`This part: ${s.title}`, [...whole(s), ...(before(s) ? takenBack(before(s), s) : [])], s);
  // Rules the project lead answers for, and those of a subject that come from a contract or their own words. Nobody else has to agree to them first.
  const theirs = rules.filter((r) => !isRisk(r) && !ownRule(r) && !stages.some((s) => lookedAfter(s, r))), where = (r) => (r.applies.some((t) => ['everything', 'planning'].includes(t)) ? '' : ` (${oneLine(reach(r)).trim()})`);
  const first = theirs.filter((r) => !r.meta.Approved && fresh && !single.includes(r));
  put('Fixed for the whole project', first.filter((r) => roleIn(r.meta.Source)?.replace(/,$/, '') !== 'delegated').map((r) => `${oneLine(fixed(r.body))}${where(r)}${tell(r)}`), ...first.filter((r) => roleIn(r.meta.Source)?.replace(/,$/, '') !== 'delegated'));
  const late = (r) => !agreed(r) && (r.meta.Approved || !fresh);
  for (const s of new Set([...single, ...own.filter(late), ...theirs.filter(late)])) { put(`${before(s) ? 'Changed' : 'New'}: ${s.title}${tell(s)}`, changesIn(s), s); if (!changesIn(s).length) out.shown.add(s.id); } // only an addition, shown below
  if (stages.length && fresh) own.filter((r) => !r.meta.Approved).forEach((r) => out.shown.add(r.id)); // the stage speaks for what it consists of, at its first approval
  const seen = onPage(m, targets);
  put('Less than you asked for, and what it would take', seen.filter((s) => fresh || !agreed(s)).flatMap((s) => withWord(wholeText(s), LESS).map((l) => spoken(l).replace('Would take:', '{{Would take}}:'))));
  if (stages.length && fresh) put('Comes later, could do severe harm, not solved yet', (m.later ?? []).flatMap((l) => { const found = l.severe.filter((x) => !NOTHING.test(x)).map((x) => x.replace(NOT_YET, '')); return found.length ? [oneLine(spoken(`${inShort(l.what)}: ${found.join(' ')}`))] : []; }));
  if (stages.length) {
    put('Still open', [...m.questions.filter((q) => q.blocks.length || fresh && ['REQUIREMENTS.md', 'LEGAL.md'].includes(q.file)).map((q) => oneLine(spoken(q.text.replace(/ ?\(blocks:[^)]*\)/i, '').replace('Recommendation:', '{{Recommendation}}:')))), ...[...m.pkgs.values()].filter((p) => fresh && p.type === 'clarify' && !p.done).map((p) => oneLine(spoken(p.words('Question') || p.title)))]);
    if (fresh) put('Decided for you', [...own.filter((r) => !r.meta.Approved && !['user', 'given'].includes(roleIn(r.meta.Source)?.replace(/,$/, ''))).map((r) => r.title), ...rules.map((r) => (r.kind === 'CON' && roleIn(r.meta.Source) === 'delegated' && !r.meta.Approved ? `${r.title}: ${oneLine(fixed(r.body))}` : r.meta['People notice'])).filter(Boolean).map((x) => oneLine(spoken(x)))], ...first.filter((r) => r.kind === 'CON'));
    const risks = rules.filter((r) => isRisk(r) && (fresh || !agreed(r) || !riskTaken(r)));
    put('Risks', risks.map((r) => `${r.title}: ${oneLine(fixed(r.body))}`), ...risks);
  }
  put('Nobody said this, we assume it', assumed(seen).flatMap((s) => withWord(wholeText(s), 'Assumption').map((l) => oneLine(spoken(l)))));
  const small = (all) => all.flatMap((s) => withWord(wholeText(s), 'Added').map((l) => oneLine(spoken(l))));
  if (fresh && stages.length) put('Smaller things we added ourselves, marked in the documents', small(seen).length ? [String(small(seen).length)] : []);
  else put('Smaller things we added ourselves', small(seen.filter((s) => !agreed(s))));
  return out;
}
const pageText = (page) => ['{{Greeting: what this is about}}', ...page.map(({ label, items }) => { const [, l, rest] = label.match(/^([^:]*)(:.*)?$/); return `{{${l}}}${rest ?? ''}${rest && items.length ? '' : ':'}\n${items.map((i) => `- ${i}`).join('\n')}`; }), '{{Do you agree? What comes after that}}'].join('\n\n');
// A message is the page, line for line. Only the places {{...}} are free, and whoever records the answer is shown what stands there.
const look = (l) => l.replace(/\*\*/g, '').replace(/^\s*(?:[-*•]\s+)?/, '').replace(/\s+/g, ' ').trim();
const filledLines = (t) => t.split('\n').filter((l) => l.trim());
const LABEL = 15, TALK = 60; // words in a place: a label; greeting and closing question
const placed = (line) => { const names = []; const re = look(line).split(/(\{\{[^}]*\}\})/).map((x, i) => (i % 2 ? (names.push(x.slice(2, -2)), '(.+?)') : x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join(''); return { names, re }; };
const matches = (line, sent) => look(sent).match(new RegExp(`^${placed(line).re}$`));
// Hidden, struck or reversed writing would let them read something else than what is compared.
const HIDES = /[<>\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]|~~|&#?\w+;|\]\(/u;
function unlike(page, message) {
  if (/\{\{/.test(message)) return { why: 'The message still has places to fill in: {{...}}. Write them in the language of the person.' };
  const want = filledLines(pageText(page)), got = filledLines(message), free = [];
  const gone = want.slice(1, -1).filter((l) => !got.some((g) => matches(l, g))), more = got.slice(1, -1).filter((g) => !want.slice(1, -1).some((l) => matches(l, g)));
  const list = (x) => x.map((l) => `- ${look(l)}`).join('\n');
  if (gone.length) return { why: `The message says these otherwise or not at all, so nobody has agreed to them. Show them word for word:\n${list(gone)}` };
  if (more.length || want.length !== got.length) return { why: `The message says something that is in no document${more.length ? `:\n${list(more)}` : ', or the same twice.'}\nGreeting and closing question are one paragraph each, everything between them is the page. A limit belongs next to its promise, a risk or decision into its document. Then ask again.` };
  for (const [i, l] of want.entries()) {
    const found = matches(l, got[i]);
    if (!found) return { why: `The message has another order than the page, from "${look(got[i]).slice(0, 80)}" on.` };
    for (const [k, name] of placed(l).names.entries()) {
      const text = found[k + 1], talk = i === 0 || i === want.length - 1;
      if (HIDES.test(text) || text.split(' ').length > (talk ? TALK : LABEL)) return { why: `"${text.slice(0, 80)}" is too long for its place ({{${name}}}), or hides something.` };
      free.push(`${talk ? (i ? 'End' : 'Greeting') : name}: "${text}"`);
    }
  }
  return { free: [...new Set(free)] };
}
// What differs from the pages they saw before. A part of the page needs no second look only if it stood there whole and in this order, otherwise
// it is shown whole again: a line alone does not tell below which other it stood. What a page showed as past stands in quotes.
const pastIn = (l) => look(l).match(/^[^:„“"]{1,60}: „(.*)“$/)?.[1];
const isItem = (l) => /^\s*[-*•] |^\s+\S/.test(l);
// The parts of a page as sent: a line of its own, and the list below it.
const parts = (t) => filledLines(t).slice(1, -1).reduce((all, l) => { if (isItem(l) && all.length) all.at(-1).items.push(l); else all.push({ head: l, items: [] }); return all; }, []);
function since(page, sent) {
  const seen = sent.map(parts), now = page.map((p) => ({ ...p, head: filledLines(pageText([p]))[1], rows: p.items.flatMap((i) => i.split('\n')) }));
  const fits = (p, b) => { let i = 0; for (const l of b.items) if (i < p.rows.length && matches(p.rows[i], l)) i++; else if (!pastIn(l)) return false; return i === p.rows.length && Boolean(matches(p.head, b.head)); };
  const stands = (p) => seen.some((t, k) => t.some((b) => fits(p, b) && !seen.slice(k + 1).some((later) => later.some((x) => look(x.head) === look(b.head) && !fits(p, x) || x.items.some((l) => pastIn(l) && p.rows.some((r) => matches(r, pastIn(l))))))));
  const open = now.filter((p) => !stands(p)), kept = now.flatMap((p) => p.rows), out = [], used = new Set();
  const latest = (b, k) => !seen.slice(k + 1).some((t) => t.some((x) => look(x.head) === look(b.head)));
  for (const p of open) {
    // Beside what stood there before, as far as it can be found.
    const was = seen.flatMap((t, k) => t.filter((b) => matches(p.head, b.head) && latest(b, k))).map((b) => ({ b, n: b.items.filter((l) => p.rows.some((r) => matches(r, l) || alike(look(r), look(l)) > 0.5)).length })).sort((x, y) => y.n - x.n)[0], before = was?.n ? was.b.items.filter((l) => !pastIn(l)) : [];
    if (was?.n) used.add(was.b);
    const gone = before.filter((l) => !p.rows.some((r) => matches(r, l))).map(look);
    out.push({ label: p.label, items: [...p.items.map((i) => {
      if (/\{\{/.test(i) || before.some((l) => matches(i, l))) return i;
      const best = gone.map((g) => ({ g, same: alike(g, i) })).sort((a, b) => b.same - a.same)[0];
      if (!(best?.same > 0.3)) return `**${i.replace(/\*\*/g, '')}**`;
      gone.splice(gone.indexOf(best.g), 1);
      const [old, is] = inBold(best.g, i); return `{{So far}}: „${old}“\n  ${is}`;
    }), ...gone.map((g) => `{{No longer}}: „${g}“`)] });
  }
  const gone = [...new Set(seen.flatMap((t, k) => t.filter((b) => !used.has(b) && latest(b, k)).flatMap((b) => b.items.filter((l) => !pastIn(l) && !kept.some((r) => matches(r, l)) && !seen.slice(k + 1).some((x) => x.some((y) => y.items.some((z) => pastIn(z) === look(l))))).map(look))))];
  return [...out, ...(gone.length ? [{ label: 'No longer', items: gone.map((g) => `„${g}“`) }] : [])];
}
// Greeting, labels and questions of earlier pages, for whoever records the answer.
const talkIn = (sent) => [...new Set(sent.flatMap((t) => filledLines(t).filter((l) => !isItem(l)).map((l) => look(l))))];
const sincePage = (page, sent) => { const all = since(page, sent); return all.length ? [{ label: 'Changed since then, all else stays as you saw it', items: [] }, ...all] : []; };

// What was severe under "Later" when this stage was not planned yet, and is not there any more.
function vanished(m) {
  const fresh = m.stages.filter((s) => !s.meta.Approved).map((s) => s.title);
  if (!fresh.length) return [];
  for (const h of (git('log', '--format=%H', '-n', '100', '--', 'REQUIREMENTS.md') ?? '').split('\n').filter(Boolean)) {
    const old = build(new Map([['REQUIREMENTS.md', asOf(h, 'REQUIREMENTS.md') ?? '']]));
    if (old.stages.some((s) => fresh.includes(s.title))) continue;
    const key = (x) => bare(x.replace(NOT_YET, '')), now = new Set((m.later ?? []).flatMap((l) => l.severe.map(key)));
    return (old.later ?? []).flatMap((l) => l.severe.filter((x) => !NOTHING.test(x) && !now.has(key(x))).map((x) => `${l.what}: ${x}`));
  }
  return [];
}

// Notes that were saved and do not stand there word for word any more. Each note of today can hold only one of them.
function droppedNotes(m) {
  const notes = (text) => { const heads = outline(text); return [...frameAndStages(heads).stages.filter((s) => !s.meta.Approved || m.stages.some((x) => x.title === s.title)).flatMap((s) => lines(s.ask.split('**Difficult:**')[1] ?? '')), ...[...(section(heads, 'Later')?.full ?? '').matchAll(/Severe:\s*(\S.*)/g)].map((x) => x[1].replace(NOT_YET, '')), ...[...(section(heads, 'Real days')?.full ?? '').matchAll(/^- Went wrong: (.*)/gm)].map((x) => x[1])].map(bare).filter((x) => x && !/^(nothing found|looked for)/i.test(x) && !/\{\{/.test(x)); };
  const now = notes(m.files.get('REQUIREMENTS.md') ?? ''), gone = notes(asOf('HEAD', 'REQUIREMENTS.md') ?? '').filter((x) => { const i = now.indexOf(x); if (i >= 0) now.splice(i, 1); return i < 0; }), reworded = [];
  const pairs = gone.flatMap((was) => now.map((is) => ({ was, now: is, same: alike(was, is) }))).filter((x) => x.same > 0.5).sort((a, b) => b.same - a.same);
  for (const x of pairs) if (gone.includes(x.was) && now.includes(x.now)) { gone.splice(gone.indexOf(x.was), 1); now.splice(now.indexOf(x.now), 1); reworded.push(x); }
  return { lost: gone, reworded };
}

// ---------------------------------------------------------------- what a subject has to know

// For whoever builds or accepts: how these people live with what the package touches, and what is known already.
function lifeBehind(m, p) {
  const below = new Set([p, ...(p.type === 'build' ? [] : needsAll(m, p))].flatMap((x) => [...(m.pkgs.get(x.id ?? x)?.topics ?? [])]));
  const text = (s) => stripComments(s ?? '').replace(/\[([^\]]*)\]\((?!https?:)[^)]*\)/g, '$1').replace(/\n{2,}/g, '\n').trim();
  const out = [], put = (title, body) => { if (body?.trim()) out.push(`## ${title}\n${body.trim()}`); };
  put('What this package is for', text(p.words('Goal'))); put('Comes with other packages', text(p.words('Not part of this package')));
  put('Goal', text(m.frame.ask)); put('Users', text(section(m.heads, 'Users')?.full));
  const days = m.days.filter((d) => d.topics.some((t) => below.has(t)));
  put('How it goes today', days.map((d) => `### ${d.name}\n${text(d.told)}`).join('\n') || 'Nobody wrote it down. Take it from the goal.');
  const dir = path.join(root, 'docs/assets'), real = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => !f.startsWith('.')) : [];
  const traps = m.rules.filter((r) => r.active && appliesTo(r, scopeOf(m, p)) && !p.exceptions.includes(r.id)).flatMap((r) => withWord(r.body, 'Trap').map((l) => `- ${text(l)} (${r.id})`));
  put('Real material', real.map((f) => `- docs/assets/${f}`).join('\n') || 'None in docs/assets. Make up hard cases, not tidy ones.');
  put('Known already, do not report it again', [...(m.later ?? []).flatMap((l) => l.severe.filter((x) => !NOTHING.test(x)).map((x) => `- ${text(l.what)}: ${text(x)}`)), ...m.questions.map((q) => `- Open question: ${text(q.text)}`), ...m.rules.filter((r) => r.active && isRisk(r) && riskTaken(r)).map((r) => `- Accepted risk: ${r.title} (${r.id})`)].join('\n'));
  put('Traps others ran into', traps.join('\n'));
  console.log(`# The life behind ${p.title} (${p.id})\nNow put the questions under "What no criterion says" in docs/WHAT_WEIGHS.md to each thing the package deals with, also to what these people arrange among themselves. Accepting? Open the package only afterwards: its criteria show what was thought of already.\n\n${out.join('\n\n')}\n`);
}

function readFor(m, args) {
  const pkg = args[0] === 'days' && /^WP-/.test(args[1] ?? '') ? m.pkgs.get(args[1]) ?? stop(`There is no package ${args[1]}.`) : null;
  if (pkg) return lifeBehind(m, pkg);
  const what = READERS[args[0]], rest = what ? args.slice(1) : args, names = m.topics.map((t) => t.name);
  const found = rest.map((a) => (names.includes(a) ? a : m.all.get(a) ?? stop(`"${a}" is no topic and no ID.${what ? '' : ` Or name a subject: ${Object.keys(READERS).join(', ')}.`}`)));
  if (!args.length) stop(`Say for which subject: ${Object.keys(READERS).join(', ')}.`);
  const running = m.stages.filter((s) => !s.meta.Approved || Object.values(s.subjects).some((v) => /^(open|waiting)/.test(v)));
  const topics = !what || found.length ? found.filter((x) => typeof x === 'string') : [...new Set((running.length ? running : m.stages).flatMap((s) => s.topics))];
  const other = found.find((x) => x.kind === 'WP' || x.kind === 'OQ');
  if (other) stop(`${other.id} stands in ${other.file}${other.kind === 'OQ' ? `, line ${other.line}` : ''}. Open it there.`);
  const wanted = found.filter((x) => typeof x !== 'string').map((s) => s.parent ?? s);
  const own = m.requirements.filter((r) => topics.includes(r.topic) || wanted.includes(r)), scope = [...topics, ...own.flatMap((r) => [r.id, ...r.criteria.map((c) => c.id)])];
  const rules = m.rules.filter((r) => r.active && (wanted.includes(r) || what && (r.applies.includes('planning') || appliesTo(r, scope)))), full = rules.filter((r) => wanted.includes(r) || what?.rules.includes(r.kind)), brief = rules.filter((r) => !full.includes(r));
  const shown = new Set([...own.flatMap((r) => [r.id, ...r.criteria.map((c) => c.id)]), ...rules.map((r) => r.id)]);
  // Bare IDs for what stands here anyway, words for everything else. Addresses tell a reader nothing.
  const text = (t) => stripComments(t ?? '').replace(/\[([^\]]*)\]\((?!https?:)[^)]*\)/g, (_, w) => (shown.has(ids(w)[0]) ? ids(w)[0] : w)).replace(/^```.*\n?/gm, '').replace(/\n{2,}/g, '\n').trim();
  const out = [], put = (title, body) => { if (body?.trim()) out.push(`## ${title}\n${body.trim()}`); }, from = (s) => (what?.sources && s.meta.Source ? `\nSource: ${text(s.meta.Source)}` : '');
  const rule = (r) => `### ${r.id} – ${r.title} (for ${text(r.meta['Applies to'] ?? '').replace(/\n/g, ' ')})${from(r)}\n${text(r.body)}`;
  if (what) {
    put('What weighs', text(fs.existsSync(path.join(root, 'docs/WHAT_WEIGHS.md')) ? fs.readFileSync(path.join(root, 'docs/WHAT_WEIGHS.md'), 'utf8').replace(/^# .*$/m, '') : ''));
    put('Goal', `${what.sources && m.frame.source ? `Source: ${text(m.frame.source)}` : ''}\n${text(m.frame.ask)}`); put('Users', text(section(m.heads, 'Users')?.full)); put('Asked', text(section(m.heads, 'Constraints')?.body));
    for (const s of m.stages.filter((x) => x.topics.some((t) => topics.includes(t)))) put(`Stage: ${s.title}`, text(s.body));
    put('Later', text(section(m.heads, 'Later')?.full));
    put('Topics', m.topics.map((t) => `- ${t.name}: ${text(t.purpose)}${what.cases && t.cases && topics.includes(t.name) && !m.days.some((d) => d.topics.includes(t.name)) ? `\n${text(t.cases).replace(/^- /gm, '  - ')}` : ''}`).join('\n'));
    put('Open questions', m.questions.map((q) => `- ${q.id}: ${text(q.text)}`).join('\n'));
  }
  put('Requirements', own.map((r) => `### ${r.id} – ${r.title}${from(r)}\n${text(r.body)}${what?.sources || !what ? `\nWhy: ${text(r.why)}` : ''}\n${r.criteria.map((c) => `#### ${c.id} – ${c.title}\n${text(c.body)}`).join('\n')}`).join('\n'));
  for (const file of new Set(full.map((r) => r.file))) put(`Rules in ${file}`, full.filter((r) => r.file === file).map(rule).join('\n'));
  put('Other rules, only their titles. Look up what touches your work: spec-check.mjs read <ID>...', brief.map((r) => `- ${r.id} – ${r.title} (for ${text(r.meta['Applies to'] ?? '').replace(/\n/g, ' ')})`).join('\n'));
  // Somebody uninvolved plays the day through before seeing how the planner did, so only what was told comes along.
  if (what?.only) out.length = 0;
  if (what?.cases) put(what.alone ? 'How it goes today. The planner\'s own days come later, with "read days"' : 'Real days, as the planning played them through', m.days.filter((d) => d.topics.some((t) => topics.includes(t))).map((d) => `### ${d.name}\n${text(what.alone ? d.told : d.full)}`).join('\n'));
  const page = `# ${what ? `For ${args[0]}` : 'Looked up'}\nPut together from the documents. Change it there: a requirement in docs/requirements/<ID>.md, goal, topics and constraints in REQUIREMENTS.md.\n\n${out.join('\n\n')}\n`;
  if (page.length <= LONG_PRINT) return console.log(page);
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'spec-read-')), `${what ? args[0] : 'looked-up'}.md`);
  fs.writeFileSync(f, page);
  console.log(`Read this file whole, it is made for you: ${f} (${page.length} characters)`);
}

function record(command, args) {
  const opt = (name) => { const i = args.indexOf(name); if (i < 0) return null; const [, v] = args.splice(i, 2); return name === '--message' ? v : v && oneLine(v); };
  const by = opt('--by'), why = opt('--why'), messages = [], words = opt('--said'), asked = opt('--asked'), shown = args.indexOf('--assumptions') >= 0 && Boolean(args.splice(args.indexOf('--assumptions'), 1));
  while (args.includes('--message')) messages.push(opt('--message'));
  if (!args.length) stop('Say which: an ID, "frame" or the title of a stage.');
  const allowed = { approve: APPROVERS, same: JUDGES, 'no-rebuild': JUDGES, risk: ['project-lead'] }[command];
  if (!allowed.includes(by)) stop(`Say who with --by, as a role: ${allowed.join(', ')}.`);
  if (command === 'no-rebuild' && !why || command === 'risk' && !words) stop(command === 'risk' ? 'Only the project lead accepts a risk. Show what could happen, then record their answer: --said "<their words>".' : 'Say why with --why "...".');
  const files = loadFiles();
  let m = refresh(files);
  if (shown && (command !== 'approve' || by === 'delegated' || args.some((a) => !m.all.has(a)))) stop('An assumption is agreed to by somebody who saw it: approve <ID>... --assumptions, never for a whole stage and never as delegated.');
  const building = buildingHere(m);
  if (building.length) stop(`This is the branch of ${building.map((p) => `${p.title} (${p.id})`).join(', ')}. What applies is decided on ${mainBranch()}, never by whoever builds. Switch there first.`);
  const targets = [], left = [], decided = new Set(), theirs = [], reopened = new Set();
  for (const a of args) {
    const trial = m.pkgs.get(a);
    if (command === 'no-rebuild' && trial?.done && trial.outcome === 'failed' && !trial.criteria.length) { targets.push(trial); continue; }
    const st = m.stages.find((s) => s.title === a);
    if (a === 'frame') targets.push(m.frame);
    else if (st && command !== 'approve') targets.push(st); // whoever judges two wordings names each
    else if (st) targets.push(...[m.frame, st, ...m.requirements.filter((r) => st.topics.includes(r.topic)), ...m.rules.filter((r) => r.active && (r.applies.includes('planning') || appliesTo(r, [...st.topics, ...m.requirements.filter((x) => st.topics.includes(x.topic)).flatMap((x) => [x.id, ...x.criteria.map((c) => c.id)])])))].filter((s) => {
      if (s === st || !s.meta.Approved || agreed(s) || args.includes(s.id)) return true;
      if (ownRule(s) && roleIn(s.meta.Approved) === 'delegated') return true;
      if (by === 'project-lead' && s.owner === by && before(s)) return true; // the page shows old and new
      left.push(s); return false;
    }).filter((s) => {
      // Nobody showed the project lead each technical rule, so a stage title does not claim it.
      if (args.includes(s.id) || agreed(s)) return true;
      if (by !== s.owner && lookedAfter(st, s)) { theirs.push(s); return false; }
      if (by === 'delegated' || !ownRule(s)) return true;
      decided.add(s.id); return true;
    }));
    else if (m.all.has(a) && m.all.get(a).kind !== 'WP') targets.push(command === 'approve' && m.all.get(a).kind === 'AC' ? m.all.get(a).parent : m.all.get(a));
    else stop(`"${a}" is no ID, no stage title and not "frame".`);
  }
  if (command === 'approve') for (const t of targets.filter((x) => shown || !agreed(x))) {
    const topic = t.kind === 'FR' && m.topics.find((x) => x.name === t.topic), gap = topic && lifeGap(m, topic);
    if (gap) stop(`${t.title} (${t.id}) cannot be approved yet. ${gap} ${DAY_HELP}`);
    const early = notYet(m, t);
    if (early) stop(early);
    const silent = m.stages.includes(t) && !t.meta.Approved && (m.later ? m.later.filter((l) => !l.severe.length).map((l) => `- ${l.what}`) : ['- "### Needed for the goal" is missing']);
    const unready = m.stages.includes(t) && !t.meta.Approved ? untoldGaps(m) : [];
    if (unready.length) stop(`${t.title} cannot be approved yet.\n- ${unready.join('\n- ')}\n${UNTOLD_HELP}`);
    if (silent?.length) stop(`${t.title} cannot be approved yet. Under "Later" in REQUIREMENTS.md these do not say what could do severe harm there ("- Severe: ..." or "nothing found"):\n${silent.join('\n')}`);
  }
  // A retelling can be softer than the document, and nobody would notice. So the message carries the wording itself.
  const toShow = command === 'approve' && by === 'project-lead' ? [...new Set(targets)].filter((t) => !agreed(t) && !decided.has(t.id)) : [];
  if (words && command === 'approve' && (!toShow.length || toShow.some((t) => t.ask !== undefined && !messages.length || roleIn(t.meta.Source) === 'given'))) stop('--said is for a requirement or constraint the project lead wants changed in these words. Goal and stage need the page "ask" prints as well: --message <file>. A contract needs the page alone.');
  // One approval seals the whole requirement, so their words for one criterion must not carry another along.
  if (words && !messages.length) for (const t of toShow.filter((x) => x.criteria && !args.includes(x.id))) {
    const was = before(t), same = (a, b) => a && toAgree(a.body) === toAgree(b.body);
    const more = [...(same(was, t) ? [] : ['the statement']), ...t.criteria.filter((c) => !args.includes(c.id) && !same(was?.criteria.find((o) => o.id === c.id), c)).map((c) => `${c.title} (${c.id})`), ...(was?.criteria ?? []).filter((o) => !t.criteria.some((c) => c.id === o.id)).map((o) => `${o.title} (${o.id}), which is gone`)];
    if (t.meta.Approved && !was) stop(`The wording of ${t.title} (${t.id}) agreed to before is not in Git here, so nobody can see whether more than that differs. Did their words ask for all of it? Then name ${t.id}. If not, show it: ask ${t.id}.`);
    if (more.length) stop(`In ${t.title} (${t.id}) more differs from what was agreed: ${more.join(', ')}. Did their words ask for that as well? Then name ${t.id}. If not, show it: ask ${t.id}.`);
  }
  if (toShow.length && (!words || messages.length)) {
    const sent = (messages.length ? messages : [null]).map(readMessage), page = approvalPage(m, askedFor(m, args));
    const unseen = toShow.filter((t) => !page.shown.has(t.id));
    if (unseen.length) stop(`The page does not show ${unseen.map((t) => `${t.title} (${t.id})`).join(', ')}, so nobody can agree to it there. Ask for it by its ID: ask ${unseen.map((t) => (t.id === t.title ? `"${t.id}"` : t.id)).join(' ')}`);
    const differs = words || sent.length > 1 ? sincePage(page, words ? sent : sent.slice(0, -1)) : null, last = words ? {} : unlike(differs ?? page, sent.at(-1));
    if (last.why) stop(last.why);
    const list = (x) => x.map((l) => `- ${l.replace(/[{}]{2}/g, '')}`).join('\n'), before = talkIn(words ? sent : sent.slice(0, -1)), doubts = [];
    if (words) doubts.push(`They saw the page and answered: "${words}".${differs.length ? ` This differs from it:\n${list(differs.flatMap((x) => x.items))}\nIs each of these exactly what they asked for? If not, show it: ask ... --since <file>.` : ''}`);
    doubts.push(`These words they read stand in no document:\n${list([...before, ...(last.free ?? [])])}\nDoes any of them take something back, limit it, or call the old new? Then correct the message and send it again.`);
    const sign = seal(doubts.join('\n') + pageText(page));
    if (asked !== sign) stop(`NOT RECORDED YET. ${doubts.join('\n')}\nAll as it should be? Then repeat the command with --asked ${sign}.`);
    const all = onPage(m, askedFor(m, args)).filter((s) => s.id !== 'frame' && !m.stages.includes(s));
    // Agreed to already, and now with an assumption more.
    for (const s of all) if (agreed(s) && assumed([s]).length) { reopened.add(s.id); if (!targets.includes(s)) targets.push(s); }
    all.forEach((s) => agreeAssumptions(files, s));
    m = build(files);
  }
  const write = (id, key, value) => {
    m = build(files);
    const s = id === 'frame' ? m.frame : m.all.get(id) ?? m.stages.find((x) => x.id === id);
    files.set(s.file, setMeta(files.get(s.file), s.line, key, value(s)));
  };
  for (const t of targets) {
    if (command === 'approve') {
      if (agreed(t) && !shown && !reopened.has(t.id)) continue;
      const role = reopened.has(t.id) ? roleIn(t.meta.Approved) : decided.has(t.id) ? 'delegated' : by;
      const again = t.meta.Approved && ownRule(t) && roleIn(t.meta.Approved) === 'delegated';
      if (again && role === 'delegated') console.log(`Changed by its subject: ${t.title} (${t.id}). Does it weaken protection from something severe? Then the project lead decides on the risk.`);
      if (t.meta.Approved && role === 'delegated' && !again && !reopened.has(t.id)) stop(`${t.title} was approved before. Only ${t.owner} can agree to other words. If the meaning is the same, somebody other than the author records it with "same".`);
      if (![t.owner, 'project-lead', 'delegated'].includes(by)) stop(`${t.title} is the responsibility of ${t.owner}.`);
      if (t.meta.Approved && roleIn(t.meta.Approved) === 'project-lead' && by !== 'project-lead' && !ownRule(t) && !agreed(t)) stop(`The project lead agreed to ${t.title} (${t.id}), and it comes from their words or a contract. Only they change it: ask ${t.id}.`);
      if (shown) agreeAssumptions(files, t);
      if (words && toShow.includes(t) && t.id !== 'frame') write(t.id, 'Source', () => `user (${[saidIn(t.meta.Source), words].filter(Boolean).map((w) => `"${w.replaceAll('"', "'")}"`).join(', then ')})${/^user\b/.test(t.meta.Source ?? 'user') ? '' : `; before: ${t.meta.Source.replace(/["„“”«»]/g, '')}`}`);
      write(t.id, 'Approved', (s) => `${role} (seal ${s.agree})`);
      if (decided.has(t.id)) continue;
    } else if (command === 'same') {
      const differs = changedSince(t);
      if (differs.length) console.log(`Judged to mean the same:\n${differs.join('\n')}`);
      if (t.criteria) t.criteria.filter((c) => m.latest(c.id).some((r) => r.seal !== c.build)).forEach((c) => write(c.id, 'Same meaning', (s) => `${by} (seal ${s.build})`));
      write(t.id, 'Same meaning', (s) => `${by} (seal ${s.kind === "AC" ? s.build : s.agree})`);
      if (t.rule) write(t.id, 'No rebuild', (s) => `${by} (seal ${s.build}) – same meaning`);
    } else if (command === 'no-rebuild') {
      if (!t.rule && t.kind !== 'WP') stop(`${t.title} is a requirement. If the meaning is the same use "same", otherwise it needs a package.`);
      write(t.id, 'No rebuild', (s) => `${by} (seal ${s.build}) – ${why}`);
    } else {
      if (t.kind !== 'AC' && !t.rule) stop('A risk is accepted at a criterion or a rule.');
      write(t.id, 'Accepted risk', (s) => `${by} (seal ${s.build}) – ${[why, words && `"${words.replaceAll('"', "'")}"`].filter(Boolean).join(', ')}`);
    }
    console.log(`${command}: ${t.title}${t.id === t.title || t.id === 'frame' ? '' : ` (${t.id})`}`);
  }
  if (decided.size) console.log(`Recorded as decided by their subjects (delegated), not by ${by}: ${[...decided].map((i) => `${m.all.get(i).title} (${i})`).join(', ')}`);
  if (theirs.length) console.log(`Not approved, because somebody else looks after them: ${theirs.map((s) => `${s.title} (${s.id}), ${s.owner}`).join(', ')}`);
  if (left.length) console.log(`Not approved, because changed since an earlier approval. Were old and new shown? Then name them: ${left.map((s) => `${s.title} (${s.id})`).join(', ')}`);
  if (command === 'approve') {
    const open = [...new Set(targets.map((t) => m.all.get(t.id)).filter(Boolean))].flatMap((t) => withWord(wholeText(t), 'Assumption').map((l) => `- ${t.id}: ${l}`));
    if (open.length && !shown) console.log(`Not agreed, only noted. Were these shown to them? Then: approve <ID>... --assumptions\n${open.join('\n')}`);
  }
  return files;
}
function agreeAssumptions(files, t) {
  const lines = files.get(t.file).split('\n'), h = outline(files.get(t.file)).find((x) => x.line === t.line - 1);
  if (!h || t.id === 'frame') return;
  for (let i = h.line; i < (t.rule && t.kind !== 'ADR' ? h.own[1] : h.end); i++) if (isLine('Assumption').test(lines[i])) lines[i] = lines[i].replace('Assumption:', 'Assumption (agreed):');
  files.set(t.file, lines.join('\n'));
}

function nextNumber(prefix) {
  if (!/^(FR|AC|CON|LEG|UI|ARC|SEC|ADR|OQ|WP)-[A-Z][A-Z0-9]*$/.test(prefix ?? '')) stop('Give kind and group, for example: next AC-BOOK');
  const text = [...loadFiles().values()].join('\n') + (git('log', '--all', '--format=', '-p', `-G${prefix}-[0-9]`, '--', 'docs', ...Object.keys(RULE_DOCS)) ?? '');
  const used = [...text.matchAll(new RegExp(`\\b${prefix}-(\\d{2,})\\b`, 'g'))].map((x) => Number(x[1]));
  console.log(`${prefix}-${String(Math.max(0, ...used) + 1).padStart(2, '0')}`);
}

// ---------------------------------------------------------------- saving in Git

function gitRun(...args) {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8', timeout: 120000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  return { ok: r.status === 0, out: r.stdout ?? '', why: oneLine(r.stderr || r.stdout || r.error?.message || '') };
}
// Names as they are, without quotes, and a moved file as what it is: one gone, one new.
const changedFiles = () => (git('status', '--porcelain=v1', '-z', '--no-renames', '--untracked-files=all', '--', ...SPEC_FILES) ?? '').split('\0').filter(Boolean).map((l) => ({ state: l.slice(0, 2), file: l.slice(3 + prefix().length) }));
// The project may be a folder inside a repository. Git names files from the top of that.
const prefix = () => git('rev-parse', '--show-prefix')?.trim() ?? '';
const isSpec = (f) => SPEC_FILES.some((s) => (s.startsWith(':') ? /(^|\/)AGENTS\.md$/.test(f) : f === s || f.startsWith(`${s}/`)));
const mainBranch = () => git('symbolic-ref', '--short', 'refs/remotes/origin/HEAD')?.trim().replace(/^origin\//, '') ?? ['main', 'master', 'develop', 'trunk'].find((b) => git('rev-parse', '--verify', '-q', `refs/heads/${b}`));

// Packages under work on this branch that the main branch still calls ready.
function buildingHere(m) {
  const here = branchHere(), main = mainBranch();
  if (!main || !here || here === main) return [];
  const ref = git('rev-parse', '--verify', '-q', `refs/remotes/origin/${main}`) ? `origin/${main}` : main;
  // Against the files as they are here: a status not committed yet counts as well.
  return (git('diff', '--relative', '--name-only', ref, '--', PKG) ?? '').split('\n').filter((f) => f && f !== PACKAGE_LIST).map((f) => {
    const now = m.pkgs.get(path.basename(f, '.md')), then = parsePackage(f, asOf(ref, f) ?? '');
    return now && now.type !== 'clarify' && then?.status === 'ready' && now.status !== 'ready' ? m.pkgs.get(now.id) : null;
  }).filter(Boolean);
}

function unsaved(building) {
  if (git('rev-parse', '--git-dir') === null) return ['Nothing here is kept in Git. "spec-check.mjs save" sets it up.'];
  const n = changedFiles().length, ahead = git('remote')?.trim() ? Number(git('rev-list', '--count', 'HEAD', '--not', '--remotes') ?? 0) : 0;
  return [...(n ? [`${n} file${n > 1 ? 's' : ''} of the specification exist${n > 1 ? '' : 's'} only in this folder: ${building ? 'commit them with the package' : 'spec-check.mjs save "<what changed>"'}.`] : []),
    ...(ahead ? [`${ahead} commit${ahead > 1 ? 's are' : ' is'} not pushed yet.`] : [])];
}

// What speaks against saving at all, before anything is written.
function maySave(message, m) {
  if (!message || message.startsWith('--')) stop('Say in a few words what changed: save "Refunds count".');
  const building = buildingHere(m), plan = changedFiles().map((x) => x.file).filter((f) => THE_PLAN.test(f) && !building.some((p) => p.file === f) && f !== PACKAGE_LIST);
  if (building.length) stop(`NOT SAVED: this is the branch of ${building.map((p) => `${p.title} (${p.id})`).join(', ')}. On ${mainBranch()} everybody would go on reading the old plan. Take the change there, and only it:\n1. git stash push -u -- ${plan.map((f) => `'${f}'`).join(' ') || '<its files>'}\n2. Commit here what else has changed: it belongs to the package and must not come along.\n3. git switch ${mainBranch()}, git stash pop, then save again.`);
}

// Where "git push" itself would go, and what is there now. Asked there, because what this copy remembers may be old or from another place.
function destination() {
  const remotes = (git('remote') ?? '').split('\n').filter(Boolean), here = branchHere(), set = (k) => git('config', k)?.trim();
  if (!remotes.length) return { here };
  const named = [here && set(`branch.${here}.pushRemote`), set('remote.pushDefault'), here && set(`branch.${here}.remote`)].find((x) => x && x !== '.'), name = named ?? (remotes.length === 1 ? remotes[0] : remotes.find((r) => r === 'origin'));
  if (!remotes.includes(name)) return { here, unclear: `Git names ${name ? `"${name}"` : 'no remote'} for this branch, there are ${remotes.join(', ')}. Ask the person which one is theirs, then: git config remote.pushDefault <name>` };
  const urls = (git('remote', 'get-url', '--push', '--all', name) ?? '').split('\n').filter(Boolean);
  if (urls.length !== 1) return { here, unclear: `"${name}" stands for ${urls.length} places. Ask the person, then push by hand.` };
  const fetched = git('remote', 'get-url', name)?.trim(), r = gitRun('ls-remote', '--symref', fetched === urls[0] ? name : urls[0]), shown = urls[0].replace(/\/\/[^@/]*@/, '//');
  if (!r.ok) return { here, name, shown, unclear: `${shown} does not answer: ${r.why.replaceAll(urls[0], shown)}` };
  const heads = new Map(r.out.split('\n').map((l) => l.match(/^([0-9a-f]{40,64})\trefs\/heads\/(.*)$/)).filter(Boolean).map((x) => [x[2], x[1]]));
  return { here, name, shown, heads, main: r.out.match(/^ref: refs\/heads\/(\S+)\tHEAD$/m)?.[1] };
}

// Shows first what goes where. Only the code of exactly this view lets it happen.
function save(args, m, linked) {
  const opt = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; }, message = args[1], ok = opt('--ok'), now = (opt('--now') ?? '').split(';').map((x) => x.trim()).filter(Boolean), left = [];
  while (args.includes('--without')) left.push(opt('--without'));
  if (git('rev-parse', '--git-dir') === null && !gitRun('init').ok) stop('NOT SAVED: Git is not installed. Tell the person that there is no backup.');
  // A warning alone was passed over. So each note needs its new place, and both are shown side by side.
  const { lost, reworded } = droppedNotes(m);
  if (lost.length && (now.length !== lost.length || now.some((x) => !m.all.has(x) && !/^gone: \S+ \S+/.test(x)))) stop(`NOT SAVED: this takes out what was noted as difficult or severe:\n${lost.map((l) => `- ${l}`).join('\n')}\nSay in this order where each stands now: save "..." --now "<ID that holds it, or gone: why it can no longer happen>; ..."`);
  const all = changedFiles(), files = all.filter((x) => !left.includes(x.file) && !x.file.endsWith('/')), unknown = left.find((f) => !all.some((x) => x.file === f));
  if (unknown) stop(`NOT SAVED: "${unknown}" has not changed. Write it as in the list.`);
  if (files.some((x) => /U|AA|DD/.test(x.state))) stop('NOT SAVED: a merge is not finished yet. Settle the conflicts first.');
  const to = destination(), none = git('rev-parse', '--verify', '-q', 'HEAD') === null, ignored = [...new Set([...[...m.files.keys()].filter(leadsOut), ...SPEC_FILES.filter((d) => /^docs\/[\w-]+$/.test(d) && fs.existsSync(path.join(root, d))).flatMap((d) => fs.readdirSync(path.join(root, d), { recursive: true }).map((f) => path.posix.join(d, String(f).replaceAll('\\', '/')))).filter((f) => f.endsWith('/.git')).map((f) => f.slice(0, -5)).filter((f) => git('ls-files', '--error-unmatch', '--', `:(literal)${f}`) === null), // a repository of its own
    ...(git('status', '--porcelain=v1', '-z', '--ignored', '--untracked-files=all', '--', ...SPEC_FILES) ?? '').split('\0').filter((l) => l.startsWith('!! ')).map((l) => l.slice(3 + prefix().length)).filter((f) => (f.startsWith('docs/') || RULE_DOCS[f]) && !/(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini|node_modules\/.*|.*~|\..*\.sw.)$/.test(f))])];
  // Others work on the main branch, so the plan gets its own until it is complete.
  const isMain = !to.here || none || !/^spec\/plan(-\d+)?$/.test(to.here) && ([mainBranch(), to.main, 'main', 'master', 'develop', 'trunk'].includes(to.here) || [...(to.heads?.keys() ?? [])].every((h) => h === to.here));
  let branch = to.here;
  if (to.name && isMain && files.length) {
    branch = 'spec/plan';
    for (let i = 2; to.heads?.has(branch) || git('for-each-ref', '--format=x', `refs/heads/${branch}`, `refs/remotes/${to.name}/${branch}`); i++) branch = `spec/plan-${i}`;
  }
  // Commits that are not there yet go along, whoever made them.
  const known = (h) => git('cat-file', '-e', `${h}^{commit}`) !== null;
  // Somebody else has sent something since. Without it here, all before it would look new.
  if (to.heads && [...to.heads.values()].some((h) => !known(h))) gitRun('fetch', '--no-tags', '--no-recurse-submodules', to.name);
  const there = [...(to.heads?.values() ?? [])].filter(known), log = (...a) => git('log', ...a, 'HEAD', ...(there.length ? ['--not', ...there] : []));
  const going = to.heads && !none ? log('--format=%h %s') : '', names = going ? log('-m', '--name-only', '-z', '--format=') : '';
  const commits = (going ?? '').split('\n').filter(Boolean), sent = [...new Set((names ?? '').split('\0').map((x) => x.trim()).filter(Boolean))].map((f) => (f.startsWith(prefix()) ? f.slice(prefix().length) : `/${f}`)), foreign = sent.filter((f) => !isSpec(f)), other = sent.filter((f) => isSpec(f) && !THE_PLAN.test(f));
  const few = (list, more) => [...list.slice(0, 50), ...(list.length > 50 ? [`- and ${list.length - 50} more: ${more}`] : [])];
  // What others have built is theirs to send, also if it has been shown.
  const unsure = to.unclear ?? (going === null || names === null ? 'Git cannot say which commits are not there yet.' : foreign.length ? `other work would go along:\n${few([...commits, ...foreign].map((c) => `- ${c}`), 'git log --name-only').join('\n')}\nAsk the person whether it may go to ${to.shown}. Then they or you push this branch by hand.` : null), own = files.filter((x) => THE_PLAN.test(x.file)), rest = files.filter((x) => !THE_PLAN.test(x.file));
  const upload = Boolean(to.name) && !unsure && !(isMain && !files.length) && (files.length > 0 || commits.length > 0);
  const line = (x) => `- ${/D/.test(x.state) ? 'DELETED ' : /\?|A/.test(x.state) ? 'new ' : ''}${x.file}`, show = (title, list) => (list.length ? [`${title}\n${list.join('\n')}`] : []);
  const view = [...show('The plan:', own.map(line)), ...show('Not the plan itself. Is each from this work and meant to go? Otherwise --without <file>, or ask the person:', rest.map(line)),
    ...(upload ? [...show('Commits that are not there yet and go along:', few(commits.map((c) => `- ${c}`), 'git log')), ...show('Not the plan itself, in these commits:', few(other.map((f) => `- ${f}`), 'git log --name-only'))] : []),
    ...show('Written differently, the same danger?', reworded.map((x) => `- was: ${x.was}\n  now: ${x.now}`)), ...lost.map((l, i) => `Noted: ${l}\n  Now: ${m.all.has(now[i]) ? `${now[i]} – ${oneLine(spoken(wholeText(m.all.get(now[i])))).slice(0, 300)}` : now[i]}\n  Does that really cover it?`),
    ...show('NOT KEPT by Git, whatever you do here:', ignored.map((f) => `- ${f}`)), upload ? `Goes to: ${to.shown}, branch ${branch}` : to.name || to.unclear ? `Stays on this computer. ${unsure ?? (isMain && commits.length ? `${commits.length} commits on ${to.here} are not there yet. That is the main branch, so push it yourself if it is meant to go.` : 'Nothing new to send.')}` : 'Stays in this folder, there is no remote.'].join('\n');
  const state = files.map((x) => { const f = path.join(root, x.file), st = fs.lstatSync(f, { throwIfNoEntry: false }); return [x.file, !st ? '' : st.isSymbolicLink() ? fs.readlinkSync(f) : createHash('sha256').update(fs.readFileSync(f)).digest('hex')]; });
  const sign = seal(JSON.stringify([message, view, state, git('rev-parse', '-q', '--verify', 'HEAD')]));
  if (linked.length) console.log(`The script has set links or overviews in ${linked.join(', ')}. Read these again before you change them.`);
  if (to.name || to.unclear ? (files.length || upload) && ok !== sign : lost.length && ok && ok !== sign) stop(`NOT SAVED YET. Look at what goes where:\n${view}\nAll of it meant? Then repeat the command with --ok ${sign}.`);
  if (files.length) {
    const start = git('rev-parse', '--verify', '-q', 'HEAD')?.trim(), blob = (f) => (fs.existsSync(path.join(root, f)) ? git('hash-object', `--path=${f}`, '--', f)?.trim() ?? 'unreadable' : null), shown = new Map(files.map((x) => [x.file, blob(x.file)]));
    if (branch !== to.here) { const r = gitRun('switch', '-c', branch); if (!r.ok) stop(`NOT SAVED: ${r.why}`); }
    const paths = files.map((x) => `:(literal,top)${prefix()}${x.file}`), added = gitRun('add', '-A', '--', ...paths), done = added.ok ? gitRun('commit', '-m', message, '--', ...paths) : added;
    if (!done.ok) stop(`NOT SAVED: ${done.why}`);
    // A hook of this project may commit something else than was shown.
    const made = git('rev-list', ...(start ? [`${start}..HEAD`] : ['HEAD']))?.trim().split('\n').length, names = (...a) => (git('show', '--name-only', '--no-renames', '-z', ...a, '--format=', 'HEAD') ?? '').split('\0').map((x) => x.trim()).filter(Boolean), list = names('--relative');
    if (made !== 1 || names().length !== list.length || list.some((f) => !shown.has(f) || shown.get(f) !== (git('rev-parse', '-q', '--verify', `HEAD:./${f}`)?.trim() ?? null))) stop('Saved here, but NOT PUSHED: something in this project (a Git hook) committed other than what was shown. Save again: it shows what the commits hold now.');
  }
  console.log(view);
  const not = ignored.length ? ` Except ${ignored.join(', ')}: Git does not keep it.` : '';
  if (!to.name && !to.unclear) { console.log(`Saved in this folder${files.length ? '' : ' already'}. There is no remote, so there is no second copy.${not}`); if (not) process.exitCode = 1; return; }
  if (unsure) stop(`Saved here, but NOT PUSHED: ${unsure}${not}`);
  if (!upload) { console.log(`Saved already.${not}`); if (not || commits.length) process.exitCode = 1; return; }
  const follows = git('rev-parse', '--abbrev-ref', '-q', '@{upstream}') !== null || (git('config', `branch.${branch}.remote`)?.trim() ?? to.name) !== to.name;
  const pushed = gitRun('push', '--no-follow-tags', '--recurse-submodules=no', ...(follows ? [] : ['-u']), to.name, `refs/heads/${branch}:refs/heads/${branch}`);
  if (!pushed.ok) stop(`Saved here, but NOT PUSHED: ${pushed.why}`);
  console.log(`Saved and pushed on branch ${branch}.${not}`);
  if (not) process.exitCode = 1;
}

// ---------------------------------------------------------------- run

function writeAll(m, files, readOnly) {
  const stale = [], written = [], copies = [], kepts = new Set();
  for (const [file, text] of files) {
    const p = path.join(root, file), now = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
    if (now?.replace(/\r\n/g, '\n') === text || leadsOut(file)) continue;
    const page = file === PACKAGE_LIST || file.startsWith('docs/topics/');
    if (now !== null && page && !now.includes('<!-- Generated by scripts/spec-check.mjs')) { m.note(file, 1, 'This page is not from this script, so it was left as it is.', 'The overview belongs here. Move your page to another name.', { level: 'look' }); continue; }
    if (readOnly) { stale.push(file); continue; }
    if (now !== null && !file.startsWith(PKG)) written.push(file);
    const kept = new Set(text.split('\n').map((l) => l.trim())), gone = (now ?? '').split('\n').map((l) => l.trim()).filter((l) => l && !kept.has(l));
    const copy = gone.length ? keepCopy(file, now) : null;
    if (copy) kepts.add(path.dirname(copy));
    // Overviews change with every step, that is no news. A line of another shape may be somebody's own.
    if (copy && page && gone.some((l) => !/^(#|\||<!--|\*\*(Next|To clarify)|- (\[|was:|now:)|In this order|Built in:|Every package|All of them|Little harm|There are no|\[)/.test(l))) copies.push(`${file}: ${copy}`);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, now?.includes('\r\n') ? text.replace(/\n/g, '\r\n') : text);
  }
  if (copies.length) console.log(`Somebody wrote into a page this script makes anew each time. The page as it was:\n${copies.map((c) => `- ${c}`).join('\n')}`);
  else if (kepts.size) console.log(`What was replaced and not in Git yet is kept in ${[...kepts].join(', ')}.`);
  return { stale, written };
}

function ask(m, args) {
  const sent = [];
  for (let i; (i = args.indexOf('--since')) >= 0;) sent.push(readMessage(args.splice(i, 2)[1]));
  if (!args.length) stop('Say which: an ID, "frame" or the title of a stage.');
  const targets = askedFor(m, args), early = targets.map((t) => notYet(m, t)).find(Boolean);
  if (early) stop(early);
  const page = approvalPage(m, targets), shown = sent.length ? sincePage(page, sent) : page;
  console.log(shown.length ? pageText(shown) : 'Nothing differs from what they saw.');
  // For the skill, not for the page, so it goes another way out.
  const added = onPage(m, targets).filter((s) => !agreed(s)).flatMap((s) => withWord(wholeText(s), 'Added').map((l) => `- ${s.id}: ${oneLine(spoken(l))}`));
  if (added.length) console.error(`\nNOT FOR THE PAGE: these additions are only counted there or not shown at all. Would an error in one harm or cost somebody, or contradict what they were promised? Write "Assumption:" instead of "Added:" and ask again.\n${added.join('\n')}`);
}

// A misspelt "--release" must not pass for a successful one.
const KNOWN = { read: null, next: null, save: ['--now', '--without', '--ok'], ask: ['--since'], work: [], '': ['--check', '--release'],
  approve: ['--by', '--message', '--said', '--asked', '--assumptions'], same: ['--by'], 'no-rebuild': ['--by', '--why'], risk: ['--by', '--why', '--said'] };
const usage = () => fs.readFileSync(process.argv[1], 'utf8').split('\n').filter((l) => /^\/\/ {3}/.test(l)).map((l) => l.slice(5)).join('\n');

function main(args) {
  const first = args[0] in KNOWN ? args[0] : '', odd = KNOWN[first]?.find ? args.slice(first ? 1 : 0).find((a) => /^--/.test(a) && !KNOWN[first].includes(a)) ?? (!first && args[0] && !/^(--|WP-)/.test(args[0]) ? args[0] : null) : null;
  const at = args.indexOf('--release'), more = first ? [] : args.filter((a, i) => !/^--/.test(a) && (at < 0 || i !== at + 1)).slice(at < 0 ? 1 : 0);
  if (more.length) stop(`"${more.join(' ')}" is too much, nothing was done. One package or one stage at a time, its title in quotes.`);
  if (odd) stop(`"${odd}" is unknown, nothing was done.\n${usage()}`);
  if (args[0] === 'next') return nextNumber(args[1]);
  if (args[0] === 'read') return readFor(build(loadFiles()), args.slice(1));
  const saving = args[0] === 'save';
  const command = ['approve', 'same', 'no-rebuild', 'risk'].includes(args[0]) ? args.shift() : null;
  const files = command ? record(command, args) : loadFiles();
  const m = refresh(files);
  check(m);
  if (args[0] === 'ask') return ask(m, args.slice(1));
  const one = args.find((a) => /^WP-/.test(a));
  if (one && !m.pkgs.has(one)) stop(`There is no package ${one}.`);
  if (saving) maySave(args[1], m);
  const { stale, written } = writeAll(m, files, args.includes('--check') || args.includes('--release'));
  if (command) return;
  if (saving) return save(args, m, written);
  if (args.includes('--release')) {
    const bad = releaseGate(m, args[args.indexOf('--release') + 1]);
    console.log(bad.length ? `DO NOT RELEASE\n${bad.map((b) => `- ${b}`).join('\n')}` : 'Everything built is checked or accepted. Release is possible.');
    if (bad.length && m.stages.length > 1 && m.stages.every((s) => s.title !== args[args.indexOf('--release') + 1])) console.log('Only one of the stages goes out? --release "<its title>" checks that one.');
    if (m.flaws.length) console.log(`Known flaws that go out with it:\n${m.flaws.map((x) => `- ${x.s.title} (${x.s.id}): ${x.words}`).join('\n')}`);
    process.exitCode = bad.length ? 1 : 0;
    return;
  }
  if (args[0] === 'work') {
    const { out, unknown } = elsewhere(m), show = (title, lines) => { if (lines.length) console.log(`\n${title}\n${lines.map((l) => `- ${l}`).join('\n')}`); };
    warnIfBehind();
    // The waiting packages matter only when nothing can start; a large project has hundreds of them.
    const steps = workSteps(m, out);
    if (!steps.length) show('PACKAGES', packageLines(m, out).slice(0, 5));
    show('NEXT', steps.length ? steps : ['Nothing can start. The full run without "work" says what the planning has to do.']);
    if (unknown) console.log(`\n${unknown}`);
    return;
  }
  if (one) {
    const p = m.pkgs.get(one);
    warnIfBehind();
    const own = m.findings.filter((f) => f.pkg === one && f.level === 'fix'), { out, unknown } = elsewhere(m), s = out.get(one), g = gate(m, p);
    console.log(`${p.title} (${p.id}): ${s ? `${s.status}, round ${s.round}, on branch ${s.branch}` : `${p.status}, round ${p.round}`}`);
    own.forEach((f) => console.log(`- ${f.what} ${f.help}`));
    if (p.status === 'ready') console.log(g.length ? `Not free to start: ${g.join('; ')}.` : s ? 'Somebody has already started it.' : 'Free to start.');
    if (p.status === 'review' && (p.round > 1 || p.round && cameBack(p)) || p.status === 'rejected' || p.status === 'building' && p.round > 0) console.log(sinceRejected(m, p));
    if (p.status === 'rejected' && p.round < 3) console.log('To fix it, best in the session that built it: take in the main branch, set building. Under "## Cause" write why each defect could happen; fix the cause with its other ordinary or severe ways. Then a test for each, try it, hand it over again.');
    if (p.status === 'review' && (p.round > 1 || p.round && cameBack(p))) console.log('To accept it, best in the session that sent it back: run the tests and look only at the defects, their cause, what was touched and what reads differently. No new search.');
    if (unknown) console.log(unknown);
    process.exitCode = own.length || (p.status === 'ready' && (g.length || s)) ? 1 : 0;
    return;
  }
  report(m, stale);
  process.exitCode = stale.length || m.findings.some((f) => f.level === 'fix') ? 1 : 0;
}

main(process.argv.slice(2));
