<!-- SPDX-License-Identifier: EPL-2.0 -->

# Classification: the corpus entries #357 admits (T2, gate 6)

Measured 2026-12-15 on `chore/issue-queue` after T1 (port = base `51aaa256`, no
`src/` change) against native **16.1.3 carried** (the oracle, ADR-0006), with
pristine 16.1.3 for attribution only.

## Method

- Harness: [harness/classify.mjs](harness/classify.mjs), copied from #298's,
  with the attribution build set to pristine 16.1.3 and a loop over eight
  engines. Per (id, engine, format) it renders native carried, native pristine
  and the port (`test/corpus/render-one*.ts`), and scores them with the
  walkers' own comparators: `survey.ts` `diffVerdict` (svg), `compare-xdot.ts`,
  `compare-dot.ts`, `compare-plain.ts`, `compare-json.ts` and `compare-map.ts`
  (cmapx), at the deterministic tolerances the walks use.
- Command, from the repository root, with no environment override:

  ```
  npx tsx plans/issue-357-corpus-1613-inputs/harness/classify.mjs "$TMPDIR/i357-classify"
  ```

  | build | `dot` binary | `GVBINDIR` (dot / other engines) |
  |---|---|---|
  | native 16.1.3 carried (oracle) | `~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot` | `/tmp/ghl1613-carried` / `/tmp/ghl1613-carried-all` |
  | native 16.1.3 pristine (attribution) | `~/git/graphviz-16.1.3/build/cmd/dot/dot` | `/tmp/ghl1613` / `/tmp/ghl1613-all` |

  Both builds pass `oraclePreflight` on every engine. `/tmp/ghl1613-all` was
  missing and was regenerated first.
- **Ids chosen:** the eight entries T1 admitted. No `src/` behaviour changes in
  this mission, so no other corpus id can move. Engines: `dot`, `neato`,
  `fdp`, `sfdp`, `circo`, `twopi`, `osage` and `patchwork`. Formats: svg, xdot,
  dot, plain, json and cmapx. That is 384 units with no timeout and no harness
  fault, cwd `~/git/graphviz-16.1.3/tests`. Load was 9 to 11.
- **Repeat run:** a second run gives the same 384 rows (statuses, verdicts and
  stderr).
- **Pristine:** it agrees with carried on every unit where both render. It
  fails only on `2750` `dot` (exit 1, like carried) and `2760` `dot` (SIGSEGV).

## Results

Formats are in the order svg xdot dot plain json cmapx.

- `=` conformant;
- `~` structural match (svg: same structure, a coordinate past 0.01);
- `≠` diverged;
- `exit1`: native exits 1 with no document.

| id | engine | class | svg xdot dot plain json cmapx | native exit (pristine) | native stderr, first line | port | issue |
|---|---|---|---|---|---|---|---|
| `2750` | dot | native-exit | exit1 ×6 | 1 (1) | `Warning: syntax ambiguity - badly delimited number '2000000000e' …`, then `Error: overflow when computing edge weight sum` | the same two lines, then throws `RenderError` (`Edge weights at node "line06" sum past the 32-bit integer limit …`) | — |
| `2750` | neato, fdp, circo, twopi, osage, patchwork | conformant | `= = = = = =` | 0 (0) | the syntax-ambiguity warning | renders | — |
| `2750` | sfdp | divergence (A1) | `~ ≠ ≠ = ≠ =` | 0 (0) | the syntax-ambiguity warning | max Δ 0.037 pt | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2753` | dot, neato, fdp, circo, twopi, osage, patchwork | conformant | `= = = = = =` | 0 (0) | `Warning: syntax ambiguity - badly delimited number '0s' …` | renders | — |
| `2753` | sfdp | divergence (A1) | `~ ≠ ≠ ≠ ≠ =` | 0 (0) | the syntax-ambiguity warning | triangle rotated, max Δ 217.46 | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2754` | dot, neato, fdp, circo, twopi, osage, patchwork | conformant | `= = = = = =` | 0 (0) | as `2753` (the same bytes) | renders | — |
| `2754` | sfdp | divergence (A1) | `~ ≠ ≠ ≠ ≠ =` | 0 (0) | as `2753` | as `2753` | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2760` | dot | conformant | `= = = = = =` | 0 (SIGSEGV, 139) | json only: `Warning: Duplicate cluster name "cluster"` | renders | — |
| `2760` | neato, sfdp, circo, twopi, osage, patchwork | conformant | `= = = = = =` | 0 (0) | json only: the duplicate-cluster warning | renders | — |
| `2760` | fdp | divergence | `~ ≠ ≠ ≠ ≠ =` | 0 (0) | `Warning: Two clusters named cluster - the second will be ignored` | node `l` at `0 0` (native `2.6725 2.0839`), max Δ 192.42 | [#224](https://github.com/knowvah/dot-engine/issues/224), audit [#332](https://github.com/knowvah/dot-engine/issues/332) |
| `2879` | all eight | conformant | `= = = = = =` | 0 (0) | none | renders | — |
| `2880` | all eight | conformant | `= = = = = =` | 0 (0) | none | renders | — |
| `xdot_span` | all eight | conformant | `= = = = = =` | 0 (0) | none | renders | — |
| `xdot_slash_span` | all eight | conformant | `= = = = = =` | 0 (0) | none | renders | — |

Totals: 359 conformant units, 6 native-exit units (`2750` dot) and 19
divergent units, all on sfdp (`2750`, `2753`, `2754`) or fdp (`2760`).

### `2750` on dot (native exit)

```
{ nativeError: 'overflow when computing edge weight sum',
  cSite: 'lib/common/ns.c:x_cutval',
  portSite: 'src/layout/dot/ns-range.ts:cutvalOverflow' }
```

- **Native:** exits 1 with no output on every format. The error comes from the
  library: `x_cutval` calls `agerrorf` and then `graphviz_exit`.
- **Port:** prints the same `Error:` line through `agerrorf`, then throws
  `RenderError` from `cutvalOverflow`, through `sumXVals` and `xCutval`.
- **Survey row:** `oracle-error` (AD-1).

### Stderr

These are listed, not reclassified:

- **Input name:** native names the input `<stdin>` or the file; the port names
  it `input`. The harness normalises both to `<input>`, so it reports no
  difference.
- **cmapx:** the port's `render-one-map.ts` renders cmapx and imap in one
  process, so every warning appears twice in its stderr. That is 24 units:
  `2750` on seven engines, `2753` and `2754` on eight, and `2760` fdp. It is
  also true of `2750` dot cmapx. This is the worker, not the library: the
  other formats print each warning once, as native does.
- **`2750` dot:** the port's stderr also holds the worker's `__RENDER_ERROR__`
  line and the thrown error's name line after native's two lines.

No other stderr line appears on only one side.

## Divergences

- **`2753`, `2754` sfdp (rotated triangle), and `2750` sfdp (≤ 0.037 pt):**
  - **Where:** `lib/sfdpgen/spring_electrical.c:spring_electrical_embedding`,
    the repulsive term `pow(dist, 1.-p)` (`p = -1`).
  - **Mechanism:** on a near-tie, macOS libm and the port's ARM
    optimized-routines `pow` round the square differently.
    - `2753`: at iteration 29, `pow(1.4116727416983157, 2)`. Native rounds the
      wrong way (it is 0.5006 ulp below the exact value).
    - `2750`: at iteration 143, `pow(1.3486217905122186, 2)`. The port rounds
      the wrong way (0.504 ulp above).
  - **Bit-identical up to that `pow`:** the random start, `K`, `KP`, `CRK` and
    every earlier iteration.
  - **Amplification:** the iterations spread the difference. `pcp_rotate`'s
    nearly isotropic covariance then turns it into a rotation for the
    triangle.
  - **Class:** A1, libm last-bit variance.
  - **Probe kit:** [harness/probe/](harness/probe/). It holds a scratch
    instrumented copy of the carried plugin, byte-identical output with the
    dump on, and the same dump points in a bundle copy.
  - Commented on #257.
- **`2760` fdp:**
  - **Where:** `lib/fdpgen/layout.c:deriveGraph` (`mkDeriveNode`), with
    `lib/fdpgen/comp.c:findCComp`.
  - **Mechanism:**
    1. Two subgraphs named `cluster` with different anonymous parents share
       one derived node in C (`agnode` reuse), with `ND_id` 1. `l` gets 2.
    2. The port builds a second node, and its `.id = dg.nodes.size` gives both
       that node and `l` the id 1 (measured with a bundle dump).
    3. `comp.ts` marks components by id, so `l` is never put in a component
       and stays at the origin. Native packs two components (its `-v2` shows
       `cc` ×2).
  - **Not a fix here:** this is the #224 exception that `derive.ts` documents.
  - **Probe:** [harness/probe/fdp-2760-min.gv](harness/probe/fdp-2760-min.gv).
  - Checklist line on #332, details on #224.

None of these rows reaches a walk this mission. `2750`'s dot survey row is an
`oracle-error`, and `2753`, `2754` and `2760` are conformant on dot. So the
sfdp and fdp rows enter the engine tracks at the maintainer's pre-merge run.
There, `2750` sfdp is within the sfdp track's 0.5 characterization tolerance,
and the others are not.
