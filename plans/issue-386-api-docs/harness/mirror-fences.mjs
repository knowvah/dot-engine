// SPDX-License-Identifier: EPL-2.0
// Fence mirror for #386 (decisions.md AD-5). Rebuilds every locale copy of an
// edited English page from that copy's base version, carrying over only the
// English fence changes: a replaced fence is replaced in place, an inserted
// fence goes right after the locale's copy of the preceding English fence (or
// before its first fence), a deleted fence is removed. Prose and front matter
// (so `sourceHash`) are untouched. Idempotent: it always starts from the base.
//
//   node plans/issue-386-api-docs/harness/mirror-fences.mjs <base-sha> [english-page …]
//
// With no pages: every docs-site/guide/*.md whose fences differ from the base.
// Prints one line per file written; exits 1 when a written page's prose
// (fences removed, whitespace collapsed) differs from its base prose.
//
// Code review: fences only are mirrored, so a locale page whose prose
// still says to clear the measurer with null now contradicts its own
// setTextMeasurer fence. Revisit when #406 translates the prose.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const SITE = 'docs-site';

// Same rules as test/helpers/docs.ts openFence / closesFence.
function openFence(line) {
  const m = /^\s*(`{3,}|~{3,})\s*(.*?)\s*$/.exec(line);
  if (!m) return null;
  const info = m[2] ?? '';
  return m[1][0] === '`' && info.includes('`') ? null : { marker: m[1], info };
}
function closesFence(line, open) {
  const m = /^\s*(`{3,}|~{3,})\s*$/.exec(line);
  return m !== null && m[1][0] === open.marker[0] && m[1].length >= open.marker.length;
}

/** Segments: `{ prose: string[] }` runs and `{ fence: { info, body, lines } }` blocks. */
function segments(text) {
  const out = [];
  let prose = [];
  let open = null;
  for (const line of text.split('\n')) {
    if (open) {
      open.lines.push(line);
      if (closesFence(line, open)) {
        out.push({ fence: { info: open.info, body: open.lines.slice(1, -1).join('\n'), lines: open.lines } });
        open = null;
      }
    } else {
      const o = openFence(line);
      if (o) {
        out.push({ prose });
        prose = [];
        open = { ...o, lines: [line] };
      } else prose.push(line);
    }
  }
  if (open) out.push({ fence: { info: open.info, body: open.lines.slice(1).join('\n'), lines: open.lines } });
  out.push({ prose });
  return out;
}
const fencesOf = (segs) => segs.filter((s) => s.fence).map((s) => s.fence);
const key = (f) => `${f.info}\u0000${f.body}`;
const render = (segs) => segs.flatMap((s) => (s.fence ? s.fence.lines : s.prose)).join('\n');
const proseOf = (text) =>
  segments(text)
    .filter((s) => s.prose)
    .map((s) => s.prose.join('\n'))
    .join('\n')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Edit script from base fences to current fences. Each op is
 * `{ keep: j }`, `{ replace: j, with: f }`, `{ insert: f }` or `{ del: j }`,
 * in current-English order (deletions sit where they were).
 */
function editScript(base, cur) {
  const n = base.length;
  const m = cur.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      L[i][j] = key(base[i]) === key(cur[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    }
  }
  const ops = [];
  let i = 0;
  let j = 0;
  let dels = [];
  let ins = [];
  const flush = () => {
    const k = Math.min(dels.length, ins.length);
    for (let x = 0; x < k; x++) ops.push({ replace: dels[x], with: ins[x] });
    for (const d of dels.slice(k)) ops.push({ del: d });
    for (const f of ins.slice(k)) ops.push({ insert: f });
    dels = [];
    ins = [];
  };
  while (i < n || j < m) {
    if (i < n && j < m && key(base[i]) === key(cur[j])) {
      flush();
      ops.push({ keep: i });
      i++;
      j++;
    } else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) {
      ins.push(cur[j++]);
    } else {
      dels.push(i++);
    }
  }
  flush();
  return ops;
}

const BLANK = { prose: [''] };

/** Applies `ops` to a locale page's base text (its fences equal the base English fences). */
function mirror(localeBase, ops, enBaseCount) {
  const segs = segments(localeBase);
  const fenceAt = [];
  segs.forEach((s, i) => s.fence && fenceAt.push(i));
  if (fenceAt.length !== enBaseCount) return null;
  const firstFence = fenceAt[0] ?? segs.length - 1;
  // Fence blocks keyed by the segment index they replace or follow.
  const replaced = new Map();
  const removed = new Set();
  const after = new Map(); // seg index -> fences inserted after it
  let anchor = -1; // seg index of the last placed English fence, -1 = before first
  for (const op of ops) {
    if ('keep' in op) anchor = fenceAt[op.keep];
    else if ('replace' in op) {
      replaced.set(fenceAt[op.replace], op.with);
      anchor = fenceAt[op.replace];
    } else if ('del' in op) removed.add(fenceAt[op.del]);
    else {
      // Code review: an inserted fence lands directly after the preceding
      // fence, before that fence's prose, so on locale pages the readGraph
      // fence reads as part of getLayout. Revisit if the locale pages are
      // translated (#406) or this placement rule is reused.
      const list = after.get(anchor) ?? [];
      list.push(op.insert);
      after.set(anchor, list);
    }
  }
  const out = [];
  let dropBlank = false; // after a removed fence, drop one blank line
  segs.forEach((s, i) => {
    if (i === firstFence) for (const f of after.get(-1) ?? []) out.push({ fence: f }, BLANK);
    if (removed.has(i)) {
      dropBlank = true;
      return;
    }
    if (dropBlank && s.prose && s.prose[0] === '') s = { prose: s.prose.slice(1) };
    dropBlank = false;
    out.push(replaced.has(i) ? { fence: replaced.get(i) } : s);
    if (s.fence) for (const f of after.get(i) ?? []) out.push(BLANK, { fence: f });
  });
  return render(out);
}

const gitShow = (sha, path) => {
  try {
    return execFileSync('git', ['show', `${sha}:${path}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
};

function main() {
  const [base, ...pages] = process.argv.slice(2);
  if (!base) {
    console.error('usage: mirror-fences.mjs <base-sha> [english-page …]');
    process.exit(2);
  }
  const prefixes = readdirSync(join(ROOT, SITE, '.vitepress/locales'))
    .filter((f) => f.endsWith('.ts'))
    .map((f) => f.slice(0, -3))
    .sort();
  const candidates = pages.length
    ? pages
    : readdirSync(join(ROOT, SITE, 'guide'))
        .filter((f) => f.endsWith('.md'))
        .map((f) => `${SITE}/guide/${f}`)
        .sort();
  let failed = false;
  for (const page of candidates) {
    const enBase = gitShow(base, page);
    if (enBase === null) continue;
    const baseFences = fencesOf(segments(enBase));
    const curFences = fencesOf(segments(readFileSync(join(ROOT, page), 'utf8')));
    if (!pages.length && baseFences.map(key).join('\u0001') === curFences.map(key).join('\u0001')) continue;
    const ops = editScript(baseFences, curFences);
    const rel = page.slice(SITE.length + 1);
    for (const prefix of prefixes) {
      const locPath = `${SITE}/${prefix}/${rel}`;
      const locBase = gitShow(base, locPath);
      if (locBase === null || !existsSync(join(ROOT, locPath))) continue;
      const next = mirror(locBase, ops, baseFences.length);
      if (next === null) {
        console.error(`SKIP ${locPath}: its base fences do not match the base English page`);
        failed = true;
        continue;
      }
      if (proseOf(next) !== proseOf(locBase)) {
        console.error(`SELF-CHECK FAILED ${locPath}: prose differs from base`);
        failed = true;
      }
      if (readFileSync(join(ROOT, locPath), 'utf8') !== next) {
        writeFileSync(join(ROOT, locPath), next);
        console.log(`wrote ${locPath}`);
      }
    }
  }
  process.exit(failed ? 1 : 0);
}

main();
