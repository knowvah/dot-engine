<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #360

## Auto-confirmed (unattended)

Planned without a reviewer on 2026-12-14. Each decision is the recommendation, taken on
the evidence below.

### AD-1: no behaviour change

The port already draws what native 16.1.3 draws for a text op on every path it has, so
`src/` changes in comments only.

Evidence: `xdotBB` is the only code that sets `op->span` and `op->bb`
(`lib/common/emit.c:3110-3183`). Its one caller is `init_nop`
(`lib/neatogen/neatoinit.c:560`, `grep -rn xdotBB lib`), and `neato_layout` calls
`init_nop` only when `Nop` is set. Only `-n` sets `Nop` for neato (`lib/common/args.c:51-58`);
fdp's `Nop = 2` (`lib/fdpgen/layout.c:1017`) is inside fdp's own spline pass and never
reaches `init_nop`. With no `-n`, `emit_xdot`'s `xd_text` case
(`emit.c:1384-1389`) passes a NULL span, and `gvrender_textspan`'s new guard
(`lib/gvc/gvrender.c:389`) returns. The port's `if (op.kind === 'text') continue;`
(`src/gvc/emit-xdot.ts:229`) has the same effect. Measured in
[Planning evidence](#planning-evidence).

Rejected: drawing text ops in `emitXdot`. Native does not draw them on these paths, so it
would add a divergence.

### AD-2: do not port `xdotBB` or `neato -n`

`xdotBB`, `textBB`, `ptsBB`, `expandBB` and `freePara` get the verdict "not needed:
reachable only from `init_nop` under `neato -n`, which the port does not have". T2 files
`-n` as a follow-up that names the 16.1.3 parts it must carry: `DEFAULT_FONTNAME` and
`DEFAULT_FONTSIZE` as the starting font (`emit.c:3112-3113`) and the `fontflags` mask
(`emit.c:3159`).

Rejected:
- Port `xdotBB` now with no caller. It would be dead code, with nothing to test it against
  native, and the queue rules accept "unreachable from the port's entry points" as a
  verdict.
- Port `neato -n`. It adds an option to the public API (an API contract change, which the
  queue reserves for the maintainer) and spans `init_nop`, `nop_init_edges`,
  `nop_init_graphs` and `user_spline`, far more than this issue.

### AD-3: delete the divergence bullet

`docs/known-divergences.md:1912-1916` ("A `T` op in a graph `_draw_` or `_background`.
Native segfaults ...") is no longer true. Delete it, and the matching bullet in the 23
locale pages, which all cite `xdotBB`. Leave each locale's `sourceHash` unchanged. All 23
carry `16b77e75…`, the English page at `af7e291b`, and #358 and #359 changed the English
page after that. A new hash would mark the pages current while they still lack those
hunks.

Rejected:
- Rewrite the bullet as "(closed)". That needs a new sentence in 23 languages for a page
  that lists open differences, and the closure is already recorded in the journal and the
  commit.
- Update `sourceHash`. That would hide the #358 and #359 drift that
  `scripts/docs-i18n-status.mjs` reports.

### AD-4: two new hand-written goldens, refs from the oracle

`draw-replay-text-background` (`_background` with `F`, `t`, colour, ellipse and two `T`
ops) and `draw-replay-text-graph-draw` (`_draw_` with `c`, `T`, polygon) join
`EXACT_CASES` in `test/golden/draw-replay.test.ts`. The inputs are in
[harness/](harness/). The refs are captured by hand from the carried 16.1.3 oracle, the
same command `gen-svg-refs.ts` runs (`dot -Kdot -Tsvg|-Txdot`, GVBINDIR
`/tmp/ghl1613-carried`). Its header says adding a ref is a manual act. After that,
`gen-svg-refs.ts` keeps them current. The existing five draw-replay refs are already
16.1.3 captures and stay as they are.

Rejected: only pinning the port's output, as the test on the base does. Native renders
now, so there is a real reference.

### AD-5: #357 admits the corpus inputs

`xdot_span` and `xdot_slash_span` stay `pending-input` in `test/corpus/enumerate.ts` and
the manifest. #357 (open, `queue:ready`) admits all seven 16.1.3 inputs together. Gate 6
compares them through the harness instead.

## Planning evidence

Base `9708ffec`, bundle from `npm run build:js`, carried 16.1.3 oracle, config8 present.

| Check | Result |
|---|---|
| native `-Tsvg`, `-Txdot` on `tests/xdot_span.dot`, `xdot_slash_span.dot` (dot) | exit 0, no `foobar` text drawn |
| native `neato -n1 -Tsvg` on `xdot_slash_span` positioned by `dot -Tdot` | draws `foo\\\\bar`, Times 14 (the new defaults); the port has no `-n` |
| `test/tools/probe.ts` on the two inputs: dot, neato, fdp, circo, twopi, osage, sfdp | SAME on all |
| `harness/compare.mjs` on the 2 upstream inputs and 2 new goldens, 7 engines, svg + xdot | `0 diffs` (56 comparisons) |
| a first draft with a wrong `F` length (11 for `Helvetica`) | native and port both reject the whole `_background` and draw no ellipse; fixed to 9 |

## Operational readiness (auto-confirmed)

- **Observability:** N/A. A library port with no service, no new observable operations.
- **Rollback:** Reversible. Revert the squashed commit.
- **Scalability:** no runtime change (comments only in `src/`).
- **On-call:** none. No new failure mode.
- **Backwards compatibility:** no API, output or schema change. Port output is identical
  on base and head (gate 5).
- **Baseline:** typecheck exit 0; `npm test` 699 files, 18310 tests green. No lint script.
