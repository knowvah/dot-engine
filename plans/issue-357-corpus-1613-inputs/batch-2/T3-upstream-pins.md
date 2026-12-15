# T3: pin the inline upstream tests

## Context

Graphviz 16.1.3's `tests/test_regression.py` (`~/git/graphviz-16.1.3/tests/`) has
five tests whose sources are inline or whose assertion goes beyond "does not
crash". Planning found that the port already equals native carried 16.1.3 on
every one of them ([planning smoke](../harness/planning-smoke.md#inline-upstream-sources-inline)).
The sources, as DOT text, are in [`harness/inline/`](../harness/inline/).
Decision: [AD-3](../decisions.md#ad-3-pin-the-inline-upstream-tests-in-src-one-file-per-upstream-test).

| upstream (line) | what it checks upstream | port pin |
|---|---|---|
| `test_2869` (`:7312`) | three graphs in one `dot` run, labels starting with `\n`, `\l`, `\r`; no crash | each graph rendered in turn, `-Tsvg` and `-Tplain` equal native's matching document |
| `test_2884` (`:7361`) | `bgcolor="red:blue"` plus `_background` `P` op: polygon fill is `red` | `-Tsvg` equals native; the regex `<polygon fill="red" stroke="none" points="0,0 ` matches |
| `test_2875` (`:7445`) | five out-of-range inch attributes; no crash | each source, `-Tsvg` and `-Tplain` equal native |
| `test_2876` (`:7458`) | `-Tplain` with `\N`/`\T` labels; xfail upstream | `-Tplain` equals carried native (`abx`, `aby`) |
| `test_2879` (`:7477`) | fdp `-Tjson` identical over 30 runs | 30 port `-Tjson` fdp renders identical, and equal native by `compareJson` |

## Task (TDD)

1. Capture native carried 16.1.3 stdout and stderr for every source and format the
   table names (`GVBINDIR=/tmp/ghl1613-carried`, `/tmp/ghl1613-carried-all` for
   fdp). For `2869`, run the three-graph source in one process, as upstream does,
   and split native's output into its three documents. Check that each document
   equals the one for that graph alone. If one differs, the process state carries
   over: journal it and pin the three-graph run.
2. For `2876`, also capture pristine 16.1.3 (`/tmp/ghl1613`) three times and
   quote the varying bytes in the header, as evidence that the pin follows the
   carried patch (`0001`, U1).
3. Write the five files. The suggested names are in AD-3; use
   `src/layout/fdp/__fixtures__/` for the `2879` native json if it does not fit
   inline (create the directory). Model each file on
   `src/layout/dot/compound-lhead-no-arrow-2874.test.ts`: SPDX line, upstream
   issue and test name, the capture command, `@see` the C function the test
   exercises (find it: `lib/common/labels.c:make_label` for 2869,
   `lib/gvc/gvrender_core_svg.c` / `lib/common/emit.c:emit_background` for 2884,
   `lib/common/input.c:graph_init` / `lib/common/emit.c:init_job_pagination` for
   2875, `lib/common/output.c:write_plain` for 2876,
   `lib/fdpgen/layout.c:fdp_layout` for 2879), and say that it is a pin, not a red
   test. Assert that stderr is empty where native's is (spy on `console.error`
   and `console.warn`).
4. **Red check, where a guard exists.** For each case, name the port function
   that produces the pinned behaviour. If one guard decides it (for example
   #358's ranksep saturation in `src/common/graph-init.ts` for `ranksep=36448364`,
   or the page-size clamp in `src/render/svg-graph.ts` for `page=`/`size=`),
   revert that guard in a scratch edit, confirm the matching case fails, and
   restore it. Journal each result, or "no single guard" for that case. Do not
   commit the scratch edit.
5. Run the five files and gate 1.

## Write-set

Five new test files under `src/` (the names in AD-3, or nearby if a better home
turns up, journalled); `src/layout/fdp/__fixtures__/2879.fdp.native-16.1.3.json`
(new, only if needed). No production file changes; a comment-only `@see` addition
to a production file is allowed (journal it).

## Read-set

`~/git/graphviz-16.1.3/tests/test_regression.py:7312-7520`,
`src/layout/dot/compound-lhead-no-arrow-2874.test.ts:1-60`,
`src/layout/fdp/fdp-head-parity.test.ts:85-125` (#362's `2879` pin and its
`expectNative` helper), `test/golden/compare-json.ts:631-640`,
`harness/inline/*.dot`.

## Acceptance criteria

- Given each of the five upstream tests, when its pin runs, then the port's
  output equals native carried 16.1.3's capture byte for byte (svg from
  `<g id="graph0"` on, as the walks compare it), and stderr equals native's.
- Given `test_2884`'s source, when the port renders svg, then upstream's regex
  matches.
- Given `tests/2879.dot` under fdp, when rendered 30 times to json, then all 30
  are identical and equal native by `compareJson` at 0.01.
- Given a case with a single deciding guard, when that guard is reverted in a
  scratch edit, then that case fails (journalled; the edit is not committed).

## Quality bar

Commit `test(T3): pin graphviz 16.1.3's inline regression tests`. Test files are
exempt from the complexity hook; keep each one under 500 lines anyway.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (tests and fixtures only).
