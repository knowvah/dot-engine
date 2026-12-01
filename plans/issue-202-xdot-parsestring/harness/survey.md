# Gate 6: targeted survey for #202

Run from the repo root, after `uptime` ≤ 12 and the oracle preflight.

| # | Check | Command | Base (planning) | Expected head |
|---|---|---|---|---|
| 1 | libxdot vs port, 56 strings (22 at planning, 23-44 added in T1, 45-56 at review) | `bash plans/issue-202-xdot-parsestring/harness/compare-parse.sh` | 10/22 SAME on planning's 22 ([results-base.txt](results-base.txt)) | 56/56 SAME ([results-head.txt](results-head.txt)); exit 0 |
| 2 | `_background` probes, xdot + json + stderr vs native | `bash plans/issue-202-xdot-parsestring/harness/compare-probes.sh $TMPDIR/c202-head.mjs` | 6/12 SAME ([probes-base.txt](probes-base.txt)) | 12/12 SAME ([probes-head.txt](probes-head.txt)); exit 0 |
| 3 | json re-parse, corpus ids with `-`, `\` or non-ASCII in a label | `BD_ENGINES=dot BD_FORMATS=json,xdot npx tsx test/tools/bytediff.ts $TMPDIR/c202-base.mjs $TMPDIR/c202-head.mjs plans/issue-202-xdot-parsestring/harness/reach-ids.txt $TMPDIR/c202-reach.json` | n/a | every job identical (60: 30 ids, json + xdot) |
| 4 | draw-replay goldens, base against head (added at execution) | `for f in test/golden/inputs/draw-replay-*.dot; do BD_ENGINES=dot npx tsx test/tools/bytediff.ts $TMPDIR/c202-base.mjs $TMPDIR/c202-head.mjs --file "$f" "$TMPDIR/c202-replay-$(basename "$f" .dot).json"; done` | n/a | every job identical (25: 5 inputs, 5 formats) |

The two bundles are built as [T2, Gate 5](../batch-2/T2-verify-squash.md#gate-5) says:
`$TMPDIR/c202-head.mjs` from the working tree and `$TMPDIR/c202-base.mjs` from an
export of the base commit. Rows 1 and 2 exit 1 when a line differs and then keep
their files and print where. Row 4 covers the five golden inputs that carry
hand-written `_background` and `_draw_` strings; planning looked for such inputs
in the 16.1.2 `tests/` tree only and found none.

Probe inputs (`probes/*.gv`, graph named `G`):

| Probe | `_background` | Native |
|---|---|---|
| c202-dash-control | `c 7 -#ff0000 C 7 -#ff0000 P 3 …` | parses (control) |
| c202-skip-junk | `c 7 junk-#ff0000 …` | parses, `junk` skipped |
| c202-skip-across-op | `c 7 abc F 1 -#ff0000 P 3 …` | parses, `abc F 1 ` skipped |
| c202-no-dash | `c 7 #ff0000 P 3 …` | warning, no ops (control) |
| c202-count-wrap | `c 4294967303 -#ff0000 …` | parses, count 7 |
| c202-count-saturate | `c 99999999999999999999 -#ff0000 …` | warning (count −1) (control) |

`reach-ids.txt`: the 30 smallest json-conformant dot ids (`test/corpus/json-parity.jsonl`,
not in the smoke list, source ≤ 20 kB) with a `label="…"` holding `-`, `\` or a byte ≥ 0x80.
Native outputs in `native/` were captured at planning with the carried 16.1.2 build;
`cases.txt` and `native/parse-cases.txt` pair line by line. `parse-cases.txt` was
re-captured when cases were appended (T1, then the review); its first 22 lines are
planning's, unchanged.
