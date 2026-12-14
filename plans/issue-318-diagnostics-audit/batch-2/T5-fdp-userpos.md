# T5: fdp checkCompound, deriveGraph, coords; neato user_pos (#255, #256, #270)

## Context

| C (16.1.2) | Text | Port | Probe / corpus | Child |
|---|---|---|---|---|
| `utils.c:checkCompound` :807 | `cluster cycle %s -- %s not supported` (tail's name twice, as C) | `checkCompound` `src/layout/fdp/cluster-edges.ts:148-196` (silent returns, comments name the warnings) | `fdp-c255-cycle` | #255 |
| :820 | `tail cluster %s inside head cluster %s` | same; the port merges :820 and :825 into one `||` (`:171`) — split it | `fdp-c255-tail-cl-in-head-cl` (native SIGSEGV after the warning) | #255 |
| :825 | `head cluster %s inside tail cluster %s` | same | `fdp-c255-head-cl-in-tail-cl` (native SIGSEGV after the warning) | #255 |
| :835 | `tail node %s inside head cluster %s` | same | `fdp-c255-tail-node-in-head`, `fdp-c255-mapc` | #255 |
| :845 | `head node %s inside tail cluster %s` | same | `fdp-c255-head-node-in-tail` | #255 |
| `fdpgen/layout.c:deriveGraph` :418 | `node "%s" is contained in two non-comparable clusters "%s" and "%s"` | `deriveRealNodes` `src/layout/fdp/derive.ts:145-160` (returns false; message in a comment) | `fdp-c256-noncomparable` (native exit 1, empty stdout: #299); corpus `1221`, `1332`, `1767`, `2721`, `graphs-b53` | #256 |
| `fdpgen/layout.c` :325 (coords) | `graph %s, coord %s, expected four doubles` | `src/layout/fdp/derive.ts:83-96` (`// C warns "expected four doubles"`) | `fdp-s325-coords` | — |
| `neatoinit.c:user_pos` :122 | `node %s, position %s, expected two doubles` | `userPos` `src/layout/neato/init-dim.ts:142` | `neato-c270-bad-pos` (native exit 1, empty stdout) | #270 |
| `neatoinit.c` :298 :307 (`user_spline`), :529 (`init_nop`), :1357 (`neato_layout` `Nop`) | `-n` flag only | — | — | verdict: confirm the port has no `Nop` mode (grep `Nop`, `init_nop`, `user_spline` in `src/layout/neato`), then `not needed` |

The two SIGSEGV probes: native crashes after printing; the port renders.
Compare the stderr line only, and journal the crash as known (a registry
`native-crash` row exists for `deriveGraph`; do not add one here unless the
crash site is new: check `test/corpus/failure-sites.json`).

`%s` name sites use `agnameof` (`agNameOf` for anonymous graphs).

## Task

Port each site with C's text and split :820/:825 into C's two branches.
`#270`'s registry link: the issue says the row links to
`src/common/utils-inputscale.ts#inputscaleDivisor`, not `userPos`; make sure
`userPos` carries `@see lib/neatogen/neatoinit.c:user_pos` (T7 regenerates).

## Write-set

`src/layout/fdp/cluster-edges.ts`, `src/layout/fdp/derive.ts`,
`src/layout/neato/init-dim.ts`, their tests, new sibling helpers.

## Read-set

`utils.c:790-860`, `fdpgen/layout.c:290-330,395-425`,
`neatoinit.c:85-125`, the port symbols above.

## Acceptance criteria

- Given each `fdp-c255-*` probe under fdp, then stderr equals the native file
  (up to the native crash on the two nested-cluster probes).
- Given `fdp-c256-noncomparable` and corpus `1221` under fdp, then the error
  line equals native's; the port's stdout equals the base's.
- Given `fdp-s325-coords`, then the warning equals native's.
- Given `neato-c270-bad-pos` under neato, then stderr equals native's and the
  pos is ignored as before.

## Observability / rollback

N/A — stderr text. Reversible.
