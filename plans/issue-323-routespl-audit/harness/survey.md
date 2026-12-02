# Survey: probes, reach set, expected head values

Planning base `0fd71f5e`, oracle carried 16.1.2
(`GVBINDIR=/tmp/ghl1612-carried`). Load average was ~108 during planning;
every native run here was a single process.

## Harness

`compare.mjs <base.mjs> [<head.mjs>] <inputs…>`: per input and format, native
status, stdout and stderr equality with native for each bundle, and (with two
bundles) `headOutEqBase`. Port stderr = agerr messages plus `console.error`
lines, in order. Native is given a file path and the port a string, so syntax
warnings say `of <path>` natively and `of input` in the port: a harness
artifact, not a port difference.

## Probes (`probes/`, formats dot and xdot)

| Probe | What | Planning (base) | Expected head |
|---|---|---|---|
| `c229-2723` | `tests/2723.dot`: forward illegal prev/next | out DIFF (native empty, #299), err DIFF (missing `line 340`) | err **same**; out DIFF; headOutEqBase yes |
| `c276-reclaim` | #276's p8: `LOOP_TRIES` exhausted | out same, err DIFF (missing warning) | out same, err **same** |
| `c277-pack-small` | #277 small repro | out DIFF, err same | unchanged, unless T4 fixed it (then out same) |
| `c277-reversed-nopack` | control: tail right of head, no pack | same / same | same / same |
| `c277-reversed-invis` | control: same with an invisible `b -> a` | same / same | same / same |
| `c278-2796-reduced` | the old 16.1.0 reduction (kept as record) | out DIFF, err DIFF (native `init_rank`, port lost edge) | unchanged |

Native dot stdout and stderr: `native/<probe>.{out,err}`. Planning TSV:
`results/probes-planning.tsv`.

## Reach set (`reach-paths.txt`, format dot)

Selection: every corpus id whose native 16.1.2 stderr starts with a
routespl.c error, or loses an edge after one (classification table,
`plans/graphviz-16-1-2-rebaseline/classification/dot.md:69-80`): `2723`,
`1332`, `2470`, `graphs/structs`, `2773`, `2773_1`, `2774`, `2774_1`, `2776`,
`2778`, `2780`, `2796`, `1323`, `1323_1`. Native exits 1 with empty stdout on
all 14 (#299), so stdout is checked head against base only.

Planning stderr differences (headline lines; `printpath` dumps and
`init_rank` node lists equal where both print them):

- `2723`: port lacks `in routesplines, illegal values of prev 1 and next 1, line 340`.
- `1332`, `2470`, `structs`, `2774`, `2774_1`, `2776`, `2778`: port lacks
  pathplan's `shortest.c:… triangulation failed` / `… not in any triangle`
  lines (out of scope).
- `2796`: port lacks `trouble in init_rank` + node list (known x-aux
  divergence) and the pathplan lines.
- `2773`, `2774`, `2774_1`, `2776`, `2780`: syntax-warning path text (harness).
- `2773_1`, `1323`, `1323_1`: stderr equal.

Expected head: `headOutEqBase` **yes** on all 14; `2723` err **same**; every
other row's err column as planning (`results/reach-planning.tsv`), with no new
line on any row except 2723's.
