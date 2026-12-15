<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: docs and issues

**Agent:** inline. **Depends on:** T1.
**Commit:** `docs(divergences): native no longer crashes on a text op in _draw_`

## Write-set

| File | Change |
|---|---|
| `docs/known-divergences.md` | delete lines 1912-1916, the bullet "A `T` op in a graph `_draw_` or `_background`." |
| `docs-site/<loc>/divergences.md`, 23 locales | delete the one-line bullet that cites `xdotBB`; leave `sourceHash` ([AD-3](../decisions.md#ad-3-delete-the-divergence-bullet)) |

Locales and the bullet's line at planning: cs 1493, da 1506, de 1589, es 1529, et 1491,
fi 1530, fr 1693, hu 1542, is 1539, it 1641, ja 1400, ko 1345, nl 1545, no 1533, pl 1518,
pt-br 1538, ro 1569, ru 1569, sk 1560, sv 1563, tr 1546, zh-cn 693, zh-tw 1249. Each is
one line followed by another `- **` bullet. Find it with `grep -n xdotBB`. Do not edit
`docs-site/divergences.md`: it is an `@include` of the English file.

## Steps

1. Delete the English bullet, then the 23 locale bullets. Check with
   `grep -rln "xdotBB" docs docs-site` (expect nothing) and `git diff --stat` (24 files,
   deletions only).
2. **#319 (audit of `emit.c`).** One `gh issue comment 319` that gives the verdicts its
   group `attributes` left open
   (`plans/issue-319-render-audit/harness/verdicts.md:36-39`): `expandBB`, `ptsBB`,
   `textBB`, `xdotBB` and also `freePara` (memory) are not needed. Their only caller chain
   is `init_nop` (`lib/neatogen/neatoinit.c:560`), under `neato -n`, which the port does
   not have. Evidence: this brief's [decisions.md](../decisions.md#ad-1-no-behaviour-change).
   Name the follow-up from step 3.
3. **`neato -n` follow-up.** First `gh issue list --state open --label file-audit` and
   `gh issue list --state open --search "init_nop in:title,body"`. If an audit or issue
   covers `neatoinit.c:init_nop`, comment there. If not, `gh issue create` with label
   `follow-up` (not `queue:ready`), title
   `neato: -n (init_nop) is not ported, so _background text ops never draw`, and a body
   whose first line is `C: lib/neatogen/neatoinit.c:init_nop`. The body must state:
   - the port has no `-n`, and `src/layout/neato/index.ts:182` records it as not needed;
   - under `neato -n1`, native draws a `_background` `T` op (`xdot_slash_span` positioned
     by `dot -Tdot` draws `foo\\\\bar` in Times 14);
   - porting it brings `xdotBB` with 16.1.3's `DEFAULT_FONTNAME`/`DEFAULT_FONTSIZE` start
     (`lib/common/emit.c:3112-3113`, `7f38c9bca`, `29cea6c21`), the `fontflags` mask
     (`emit.c:3159`, `ea05f0f68`), `op->bb` for the clip test in place of
     `zeroBoxInClip` (`src/gvc/emit-xdot.ts:43-55`), and the text draw in `emitXdot`;
   - adding `-n` is a public API option, so it is the maintainer's call.
4. **#357.** One comment: `xdot_span` and `xdot_slash_span` equal native on all 7 engines
   in svg and xdot on the head (the T3 gate 6 result, or the planning result in
   [decisions.md](../decisions.md#planning-evidence) if T3 has not run yet). No edit to
   the manifest ([AD-5](../decisions.md#ad-5-357-admits-the-corpus-inputs)).
5. `npx vitest run test/docs`.

Issue and comment text uses no bare `@name`, and puts code in backticks.

## Acceptance criteria

- Given the head, when `grep -rn "xdotBB" docs docs-site` runs, then it finds nothing.
- Given the head, when `npx vitest run test/docs` runs, then it passes, and every locale's
  `sourceHash` is the one it had on the base.
- Given #319, when the maintainer reads it, then each of the five functions has a verdict
  and a pointer to the evidence.
- Given the follow-up, when the next triage reads its first line, then it groups under
  `lib/neatogen/neatoinit.c:init_nop`.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit. The issue comments stay; they are factual.
