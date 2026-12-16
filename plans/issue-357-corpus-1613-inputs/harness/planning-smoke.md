# Planning smoke (2026-12-15, base `51aaa256`)

Oracle: carried 16.1.3 (`oracle-paths.mjs`), `oraclePreflight` passed for dot, neato,
fdp, sfdp, circo, twopi, osage. Port: `npm run build:js` bundle of the base. Script:
[smoke.mjs](smoke.mjs). Raw rows: [planning-smoke-dot.txt](planning-smoke-dot.txt),
[planning-smoke-engines.txt](planning-smoke-engines.txt). json was then compared with
`test/golden/compare-json.ts` at 0.01 (the raw rows say DIFF on formatting alone).
Load was 13–22 during the runs; they are short (each render < 0.2 s).

## The eight corpus entries, `dot` engine, svg xdot plain json dot cmapx

| id | native carried | port | result |
|---|---|---|---|
| `2750` | exit 1, no output; stderr `Error: overflow when computing edge weight sum` (`lib/common/ns.c:x_cutval`, `graphviz_exit`) | prints the same `Error:` line, throws `RenderError` (`src/layout/dot/ns-range.ts:cutvalOverflow`) | native exit (oracle-error row) |
| `2753` | exit 0 | renders | equal on all 6 (json by `compareJson`) |
| `2754` | exit 0 (same bytes as `2753`'s input) | renders | equal on all 6 |
| `2879` | exit 0 | renders | equal on all 6 |
| `2880` | exit 0 (`splines=ortho`) | renders | equal on all 6 |
| `xdot_span` | exit 0 | renders | equal on all 6 |
| `xdot_slash_span` | exit 0 | renders | equal on all 6 |
| `2760` | exit 0 (carried; pristine 16.1.3 exit 139) | renders | equal on all 6; `-Tjson` stderr `Warning: Duplicate cluster name "cluster"` on both |

Warnings: `2750`, `2753`, `2754` print `syntax ambiguity - badly delimited number` on
both sides; native names the input `<stdin>` or the file, the port names it `input`
(the known input-name wording).

## Other engines (svg plain xdot json), 8 ids × 6 engines

Equal everywhere except:

| id | engine | difference (plain) | likely home (T2 decides) |
|---|---|---|---|
| `2753`, `2754` | sfdp | 3-node cycle in another orientation, bb 4.0077×3.9328 vs 4.1327×3.9676 | #257 (3-cycle orientation) |
| `2750` | sfdp | ≤ 0.0005 in drift on every coordinate | libm variance or #257; needs attribution |
| `2760` | fdp | node `l` at 0,0 in the port, 2.6725,2.0839 natively; bb differs | fdp cluster layout with a repeated cluster name: #224 / audit #332 |

`2750` sfdp and `2760` fdp never reach a walk unless their dot survey row is
conformant (`2750`'s is an oracle error). Patchwork was not run at planning.

## Inline upstream sources (`inline/`), `dot`, svg plain xdot

All ten equal native carried 16.1.3: `2869_g1`..`g3` (each graph alone), `2884`,
`2875_0`..`4`, `2876`. Checks:

- `2884`: both draw `<polygon fill="red" stroke="none" points="0,0 0,-40 40,-40 0,0"`.
- `2876`: carried prints `abx` / `aby`. Pristine 16.1.3 prints freed bytes for the node
  label, different on each of three runs (`\003`, `\002`, empty).
- `2869`: native writes three svg documents for the three-graph source; the port's
  `parse` reads the first graph only (one document, 2 nodes). The pin renders each graph
  separately, in order.
- `xdot_slash_span`'s second step, `dot -Tdot | neato -n1 -Tsvg`, draws `foo\\\\bar`
  natively; the port has no `neato -n` (#399 carries that test).

## Enumeration simulation

`MANUAL_QUARANTINE` without the eight lines: 1021 ids (unchanged set), 1002 applicable,
`engine-deferred` 7, `malformed` 6, `multi-graph` 3, `not-a-layout-test` 2, `perf` 1.
Exactly the eight entries change, each to `{id, path, engine: 'dot', status:
'applicable'}`.
