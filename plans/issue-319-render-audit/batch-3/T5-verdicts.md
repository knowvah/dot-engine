# T5: `init_xdot` name and inventory verdicts

Decision: [AD-1](../decisions.md#ad-1-scope) (verdicts on every row).

## Context

- #319's first checklist comment: `init_xdot` (`emit.c:69`) prints
  `Could not parse "_background" attribute in graph %s` with `agnameof(g)`,
  which is `%1` for an anonymous root; the port prints `${g.name}` (empty)
  at `src/gvc/init-xdot.ts:25`. `agNameOf` is in
  `src/model/cgraph-ops.ts:56`. Probe: `harness/probes/dot-k1-bgwarn.gv`
  (stderr differs in all 7 formats on the base).
- [harness/verdicts.md](../harness/verdicts.md) lists the 48 inventory rows
  and the six registry rows #318 deferred to #319.

## Task

1. `init-xdot.ts`: print `agNameOf(g)`; test with an anonymous and a named
   root (stderr equals native).
2. For each row of `harness/verdicts.md`, read the C function against the
   port and write the verdict (forms listed in that file). For
   `already ported` rows add the `@see lib/<dir>/<file>.c:<function>` tag
   (no behaviour change). For the T1-T4 functions, write `ported here (Tn)`.
   Anchor-group functions not touched by T1-T4 (`gvrender_end_anchor`,
   `map_begin_anchor`, `xml_url_puts`, `gvputs_wrapper`) need a verdict with
   evidence; if one turns out unported and reachable, port it with a test
   (push-forward) or journal why not.
3. Registry: update the six `deferred: #319` notes in
   `test/corpus/failure-sites.json` to the verdict (`deferred: #319 group
   <G>`, `mirror` with the port's site, or `not needed: …`). For the three
   `gvRenderJobs` errors decide reach from the port's public entry points
   (`render`, `renderWithContext`, the async paths): port where reachable
   with C's text, else `not needed` with the reason. Keep the registry test
   green.
4. Count verdicts per kind for the README summary and the #319 comment.

## Write-set

`src/gvc/init-xdot.ts`, new test `src/gvc/init-xdot-name.test.ts`,
`plans/issue-319-render-audit/harness/verdicts.md`,
`test/corpus/failure-sites.json`, and `@see` comment lines in any `src/`
file (comments only, no code change) per the push-forward list. A behaviour
port beyond step 1 is limited to the four anchor-group functions in step 2.

## Read-set

`harness/verdicts.md`; the C files; `test/corpus/registry-staleness.ts`
(what the registry test enforces); `plans/issue-318-diagnostics-audit/harness/verdicts.md`
(verdict wording precedent).

## Acceptance (Given/When/Then)

- Given `dot-k1-bgwarn.gv`, when rendered in all 7 harness formats, then
  stderr equals native.
- Given `harness/verdicts.md`, when T5 ends, then every row has a verdict
  and every `already ported` row's symbol carries the `@see`.
- Given the registry test (`npx vitest run test/corpus`), when run, then it
  passes with no `deferred: #319` note left without a group.

## Quality bar, observability, rollback

Observability: N/A. Rollback: reversible.
