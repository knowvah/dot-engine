# Decisions: issue #203

## Architecture decisions (pre-made)

**AD-1: a subgraph contributes only the draw attributes it declares itself.**
`getDrawOps` re-parses the xdot text with the port's DOT parser. There, a
subgraph's `attrs` also holds every graph attribute it inherits: the root's
`graph [_draw_=…]` is a declaration default, so any subgraph opened after it
gets the root's background (cgraph's `agsubg` defval copy). The parser records
that provenance in `Graph.seededAttrs` (`src/model/graph.ts`, "Keys in `attrs`
the BUILDER seeded from `graphDefaultsSnapshot`"). The walk skips a draw key
that is in the subgraph's `seededAttrs`. An undefined set means nothing was
seeded. (Since the code review the walk does this through `localGraphAttrs`,
`src/model/cgraph-ops.ts`: the same rule, one copy of it.) The result is exactly the draw attributes written in that subgraph's
own `graph [...]` statement, which is what the renderer wrote for that
cluster (`write.c:write_dict` prints only local symbols).
*Evidence:* on `c203-nested`, `subgraph s` has `_draw_`/`_ldraw_` in
`seededAttrs` and `cluster_a`, `cluster_b`, `cluster_c` do not. The
prototype with the filter scored 24/24 probes and 32/32 reach jobs. Without
it, 12/24: the root background repeats for `s`, for neato's undrawn nested
clusters and for every circo/twopi cluster.
*Consequence:* no test of cluster-ness by name or `cluster=` attribute. Engines
that do not draw a cluster contribute nothing for it without a special case.
Both `cluster_x [cluster=false]` and `plain [cluster=true]` are drawn natively
(`c203-clusterattr`), and both come through.

**AD-2: order is root, subgraphs depth-first in text order, nodes, edges.**
The root comes first (background `_draw_`, then graph label `_ldraw_`; C draws
the background then the label, `emit.c:3603-3605`). Each subgraph follows,
before its own children (`emit_clusters` draws a cluster, then recurses,
`:3739`; clusters before nodes and edges, `:3467`). Iteration is over
`Graph.subgraphs`' Map order, which is the order the xdot text writes them
(`agwrite`: creation order). Inside one object, keys keep the existing
`XDOT_DRAW_ATTRS` order. A non-cluster subgraph is recursed through even
though it contributes nothing itself, because its clusters are drawn
(`c203-nested`: `s` → `cluster_a` → `cluster_b`).
*Consequence:* the module doc and the function doc change from
"graph → node → edge" to "graph → clusters (outer before inner) → nodes →
edges". Node and edge order is unchanged (out of scope, see README).

**AD-3: the stale KNOWN LIMITATION block is deleted, not reworded.** Its three
claims are false on the base: edge `_draw_`/`_hdraw_` ops surface, `color=` and
`fillcolor=` apply, and the port's `-Txdot` is byte-equal to native on all 24
probe jobs (planning `cmp`). The block's pointer to
`plans/expose-library-api/decision-journal.md` goes with it. T1 adds a test
that pins one edge's ops and one custom colour to native's strings, so the
deletion rests on a test. The `xdot-public.test.ts` header comment that
repeats the limitation is corrected too.

**AD-4: docs follow precedent `aac73314`: English page plus 23 locale copies.**
`docs-site/guide/xdot-drawops.md`: change the paint-order sentence (line 99)
and add a cluster bullet to "Coverage". Make the same two edits in each
`docs-site/<locale>/guide/xdot-drawops.md`, and set each locale page's
`sourceHash` front matter to
`hashSource('docs-site/guide/xdot-drawops.md')` from `scripts/i18n-hash.mjs`.
`npm run docs:i18n-status` must report 0 stale pages for every locale. It
reports 0 at planning. Do not run `docs:i18n-hashes` as a substitute: it
writes the status map, not the front matter.
*Consequence:* 24 doc files change. `api.md` and `glossary.md` need nothing.
They say "in paint order" without naming the order.
*Superseded at execution:* 48 doc files changed. `types.md` and its 23 locale
copies also name the order, which planning missed; see
[decision-journal.md](decision-journal.md), row "T2 (fix)".

## Baseline (planning, `c9085675`)

- `npm run typecheck` exit 0. `npm test`: 625 files, 15982 tests, all pass.
- `docs:i18n-status`: 23 locales, 0 missing, 0 stale.
- `compare-drawops.sh`: 8/24 SAME ([harness/results-base.txt](harness/results-base.txt)).
- `survey-drawops.sh`: 0/32 SAME ([harness/survey-base.txt](harness/survey-base.txt)).
- Working tree: `.claude/settings.autonomous.json` was modified during the
  planning session by something outside it (one line removed, `Write(./**)`).
  The tree was clean at session start. It is not part of this mission. Never
  stage or commit it, and never revert it. Stage files by path.

## Rollback

Reversible: revert the squashed commit. The `issue-203/pre-squash` tag keeps
the per-task history. `getDrawOps` keeps its signature and return type. The
stream gains ops for drawn clusters, which matches the documented contract
("all ops … in paint order"). A caller that counted ops on a cluster graph
sees more. That is a bug fix, not a contract break.

## Operational readiness

N/A for SLIs, dashboards and on-call: a library function with no service or
telemetry. Cost: one extra tree walk over subgraphs per call, linear in
subgraph count, beside an xdot render that dominates. No feature flag.

## Auto-confirmed (unattended)

| Phase | Decision | Rejected | Evidence |
|---|---|---|---|
| 0 | Pick #203: lowest open `queue:ready`, no "Blocked by", no `queue:planned` open | — | `gh issue list` |
| 1 | Lightweight scan. `docs/architecture/overview.md` is stale (well over 50 commits) | Reuse it | as in the #202 brief |
| 2 | Write-set: `xdot-public.ts`, its tests, the 24 `xdot-drawops.md` pages (at execution also the 24 `types.md` pages, journal row "T2 (fix)") | Touch `json.ts` or the parser | json's re-parse already walks subgraphs. The parser's provenance (`seededAttrs`) is already correct |
| 3 | AD-1: filter by `seededAttrs` | (a) walk every subgraph: 12/24, repeats the background; (b) only names starting `cluster`: wrong for neato/circo/twopi, which do not draw every cluster, and for `cluster=true`; (c) skip values equal to the parent's: a heuristic where exact provenance exists | prototype runs, `results-base.txt`, `survey-base.txt` |
| 3 | AD-2: depth-first text order | Rebuild native's `GD_clust` order from the laid-out graph | the walk works on the re-parsed text, not on layout state. Text order is creation order, which is what `GD_clust` follows on every probe and reach job (32/32) |
| 3 | AD-4: translate into 23 locales | Leave locales stale | precedent `aac73314` (46 locale files). `docs:i18n-status` is 0 stale at planning |
| 5 | T1 code+tests ∥ T2 docs, then T3 verify+squash | One task | write-sets are disjoint. T2's 24 files are mechanical (48 at execution) |
| 6 | Stops as in the README; gate 5 expects zero changed jobs | Allow changed jobs | `getDrawOps` feeds no render format |
