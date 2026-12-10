# issue-318 notes

## Observation: bytediff counts a new warning as a changed output in every format
- **Context**: Gate 5 for #318, which added stderr lines and changed no layout.
- **Finding**: `test/tools/bd-job.ts` writes `<output>\n--stderr--\n<console lines>`, so a new warning makes every format of that row "differ" (55 of 1960 jobs here). To check "equals native", split each saved `.a.txt`/`.b.txt` on `\n--stderr--\n`, require stdout base = head, and compare head's lines (joined, plus a final `\n`) with native's stderr for the same engine and format. #318's per-row result is `plans/issue-318-diagnostics-audit/harness/results/bytediff-smoke-vs-native.tsv`.
- **Impact**: any mission that adds or fixes diagnostics sees bytediff diffs on every format of the reaching rows; they are not layout changes.
- **Confidence**: High

## Observation: the registry scanner must count braces in one #if branch
- **Context**: `dotsplines.c :1148` had no row in `test/corpus/failure-sites.json`.
- **Finding**: `scan.ts:cFunctions` walked braces with preprocessor lines blanked; `#ifdef ORTHO if (a) { #else if (b) { #endif` (dotsplines.c:467) opened two blocks for one close, so every later function in the file was inside an unclosed frame and lost its sites. `ppEvents`/`ppDirective` now restart each branch from the state at the `#if` and keep the first branch's end state.
- **Impact**: a C file whose sites seem to be missing from the registry may have another preprocessor shape (`#if` inside an expression, unbalanced branches). Run `scanC` on it alone and list `cFunctions` spans.
- **Confidence**: High

## Observation: dot's non-graph nodes print as `%0` in C diagnostics
- **Context**: `ns.c:init_rank`'s trouble list and `install_in_rank`'s messages.
- **Finding**: C's `agnameof` on a node that is not in cgraph's id map (AGID 0) prints `%0`: VIRTUAL nodes (`fastgr.c:virtual_node`) and position.c's SLACKNODE aux nodes alike. The anonymous root graph prints `%1`. `fastgr.ts:dotNodeName` returns `%0` for every non-NORMAL `node_type`; `agNameOf` covers graphs.
- **Impact**: any ported message that names a dot node via agnameof needs `dotNodeName`, not `n.name` (empty for virtual nodes).
- **Confidence**: High

## Observation: `n.attrs.get` misses `node [...]` defaults that C's agxget sees
- **Context**: neato `user_pos` ignored `node [pin=true]` and `node [pos=…]`.
- **Finding**: `n.attrs` holds a node's own attributes only. `common/attr-get.ts:nodeAttr` gives agxget semantics (own value, else the defaults snapshot from when the node was created). `fdp/init.ts:initialPositions` still uses `attrs.get` (#372).
- **Impact**: when porting an `agxget(n, sym)` read, use `nodeAttr`; grep `attrs.get(` in the file under audit.
- **Confidence**: High

## Observation: stderr tests go through `test/helpers/stderr.ts`
- **Context**: every #318 diagnostic test.
- **Finding**: `renderStderr(src, engine, format)` captures what `agseterrf` receives (C's exact text, `Warning: `/`Error: ` prefixes and newlines included); `probe318(name)` reads a harness probe and its native stderr; `captureAgerr(run)` captures around any callback (unit tests that call a port function directly).
- **Impact**: pin a diagnostic against native with `expect(renderStderr(src, engine).stderr).toBe(nativeText)`; keep probe text in `harness/probes` and read it with `probe318`, not an inline copy.
- **Confidence**: High

## Observation: the registry links a C site to the file its port symbol lived in at the last regeneration
- **Context**: #318 code review; regenerating `test/corpus/failure-sites.json` after moving functions.
- **Finding**: the mission head's registry still named `src/layout/neato/splines.ts` for `warnIllegal`'s three `spline_edges_` rows after T8.1 moved it to `splines-warn.ts`; no test compares the stored `port.file` with a fresh scan. `npx tsx test/tools/failure-sites/cli.ts --c ~/git/graphviz-16.1.2/lib --src src --out test/corpus/failure-sites.json` rewrites the links and keeps hand fields.
- **Impact**: after moving or splitting a ported function, re-run the CLI and commit the JSON with the move.
- **Confidence**: High
