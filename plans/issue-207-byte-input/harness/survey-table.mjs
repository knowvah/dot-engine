// SPDX-License-Identifier: EPL-2.0
// Write harness/survey-head.md from the gate 6 survey results.
//   node plans/issue-207-byte-input/harness/survey-table.mjs <survey-dot.json> <survey-engines.json>
import fs from 'node:fs';
import path from 'node:path';

const [dotFile = '', enginesFile = ''] = process.argv.slice(2);
const HERE = path.dirname(new URL(import.meta.url).pathname);
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const dot = read(dotFile);
const engines = read(enginesFile);

/**
 * A port run that was killed (`timeout`, `exit SIGKILL`) or never started
 * wrote whatever it had when it stopped. `exit N` is a finished run: a worker
 * exits 1 when the input is a syntax error.
 */
const UNFINISHED = /^(?:timeout|spawn failed|exit [A-Z])/;
const finished = (r) => !UNFINISHED.test(r.base) && !UNFINISHED.test(r.head);
const outputVerdict = (r) => {
  if (r.headEqual) return r.baseEqual ? 'equal (was equal)' : '**equal**';
  if (r.headDiffLines < r.baseDiffLines) return 'toward';
  if (r.headDiffLines === r.baseDiffLines) return r.baseEqualsHead ? 'unchanged' : 'same count';
  return '**AWAY**';
};
/** The row's result, or why it has none: its output is not compared as a result. */
const verdict = (r) => (finished(r) ? outputVerdict(r) : `**NO RESULT** (base ${r.base}, head ${r.head})`);
const stderrCell = (r) => {
  if (r.headStderr.equal) return 'equal';
  return `native-only ${r.headStderr.nativeOnlyCount}, head-only ${r.headStderr.sideOnlyCount}`;
};
const row = (r) => `| \`${r.id}\` | ${r.status === 'applicable' ? '' : 'q'} | ${r.engine} | ${r.format} | ${r.native} | ${r.base} / ${r.head} | ${r.baseDiffLines} | ${r.headDiffLines} | ${r.lost} / ${r.lostByContent} | ${verdict(r)} | ${stderrCell(r)} |`;
const HEAD = '| id | q | engine | format | native | port run (base / head) | diff lines, base | diff lines, head | lost (aligned / by content) | result | stderr, head against native |\n|---|---|---|---|---|---|---:|---:|---:|---|---|';

const tally = (rows) => {
  const t = { rows: rows.length, noResult: 0, equal: 0, toward: 0, unchanged: 0, away: 0, lostAligned: 0, lostContent: 0 };
  for (const r of rows) {
    if (!finished(r)) {
      t.noResult++;
      continue;
    }
    if (r.headEqual) t.equal++;
    else if (r.headDiffLines < r.baseDiffLines) t.toward++;
    else if (r.headDiffLines > r.baseDiffLines) t.away++;
    else t.unchanged++;
    t.lostAligned += r.lost;
    t.lostContent += r.lostByContent;
  }
  return t;
};
const line = (name, t) => `| ${name} | ${t.rows} | ${t.noResult} | ${t.equal} | ${t.toward} | ${t.unchanged} | ${t.away} | ${t.lostAligned} | ${t.lostContent} |`;

const out = [];
out.push('# Gate 6: reach-row survey at the head');
out.push('');
out.push('Written by `survey-table.mjs` from `survey.mjs` runs (base tree `d177f246`, string input through the old harness decode; head, byte input written with `encodeBytes`; native, the carried 16.1.2 oracle). Lines are compared as bytes. `q` marks a quarantined id (malformed fuzz input): native exits 1 on those, with or without output.');
out.push('');
out.push('"Diff lines" is native lines unmatched plus port lines unmatched in a longest-common-subsequence alignment. "Lost" is native lines that matched on base and do not match on head: by the two alignments, and by content (copies of each line text). An svg row keeps 6 diff lines by design (the generator comment and the `<svg>` tag wrap). A json row keeps a large count by design: the port prints the same values in `JSON.stringify`\'s layout, and the json track compares values. "Port run" is how the base and head workers ended (`ok`, `exit N`, `timeout`, `spawn failed`); a row where either was killed or never started has no result and is counted under "no result", whatever its output compared as. `exit 1` is a finished run: the worker exits 1 when `parse` throws a syntax error.');
out.push('');
out.push('## Summary');
out.push('');
out.push('| run | rows | no result | head equals native | toward native | unchanged count | away | lost, aligned | lost, by content |');
out.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
out.push(line('14 reach ids, engine dot, six formats', tally(dot)));
out.push(line('9 applicable reach ids, seven other engines, xdot and plain', tally(engines)));
out.push('');
out.push('## Engine dot, six formats (84 rows)');
out.push('');
out.push(HEAD);
for (const r of dot) out.push(row(r));
out.push('');
out.push('## Seven other engines, xdot and plain (applicable ids)');
out.push('');
out.push(HEAD);
for (const r of engines) out.push(row(r));
out.push('');
out.push('## Notes');
out.push('');
out.push('- **`1489` json, lost 4 / 0.** The four lines are `"rank": "same",` and `"rank": "max",`, which the document repeats many times; the two alignments pair different copies. By content nothing is lost and 83 more native lines match (`multiset lost 0, gained 83`). Not a loss.');
out.push('- **stderr, applicable ids.** Equal to native on every dot row. On the other engines only `1367` differs (six of the seven), on base too: native prints three `no position for edge with label` warnings the port does not have (issue #243).');
out.push('- **stderr, quarantined ids.** The head gains native\'s `Invalid … UTF8 found in input of graph …` line on `1308_1`, `1474` and `1489`. What stays native-only comes from text after the first graph: `dot` reads every graph in the file and reports the syntax error it meets there, while `parse` reads one graph. `1494` and `1676` are unchanged from base (the port stops at a syntax error native recovers from by reading the next graph).');
out.push('- **cmapx.** The map worker renders twice (cmapx, then imap), so its stderr is compared per render.');
out.push('- **Native `fdp` on `1472` is not stable from run to run.** Sixteen runs of the carried oracle with one environment gave two `-Tplain` outputs (11 and 5 runs; 25430 and 25462 bytes) and two `-Txdot` outputs (10 and 6); `neato`, `sfdp` and `dot` gave one each. Each row here compares base and head with the one native run it made, so its counts are consistent, but the `1472` `fdp` counts can differ between survey runs.');
out.push('- **Valid UTF-8 (stop 5).** `worker-compare.sh`, all six workers, base tree against head, stdout and stderr byte-identical: `graphs/russian.gv` dot, `925.dot` dot, `graphs/url.gv` dot, `graphs/japanese.gv` neato, `doc/neato/process.dot` neato (30 worker runs). Gate 5 adds 1920 identical bundle jobs on the 48 smoke ids whose input is valid UTF-8.');
out.push('- **Walker verdicts** (`walker-verdicts.ts`, each walk\'s own comparator, in `walker-verdicts.tsv`): `1367` svg, `share-Latin1` and `windows-Latin1` json on all eight engines, and `graphs-b56` plain and plain-ext on seven engines all go from diverged on base to pass on head. Their accepted entries are retired.');
out.push('');
fs.writeFileSync(path.join(HERE, 'survey-head.md'), out.join('\n'));
console.log(JSON.stringify({ dot: tally(dot), engines: tally(engines) }));
