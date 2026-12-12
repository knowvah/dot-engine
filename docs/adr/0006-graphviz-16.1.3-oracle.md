<!-- SPDX-License-Identifier: EPL-2.0 -->

# ADR-0006: Move the oracle to graphviz 16.1.3

## Status

Accepted 2026-12-07 (issue #356, tracker #363; mission
`plans/graphviz-16-1-3-rebaseline/`, decisions AD-1 to AD-11 in its
`decisions.md`, approved by the maintainer). Supersedes ADR-0004 and the
version clause of ADR-0003 (decision 1, "the 16.1.1 tag plus the carried
patches", already moved to 16.1.2 by ADR-0004). Everything else in ADR-0003
is unchanged: the carried build, the fix-forward rules and `oracle-paths.mjs`
as the one source of locations.

## Context

Graphviz 16.1.3 was released on 2026-12-06: tag `31c6e755e` (the merge of
graphviz!5179), release commit `bdfdabb2f` ("Stable release 16.1.3"). It has
138 non-merge commits since 16.1.2, 101 of them in `lib/`, `cmd/` and
`plugin/`. The triage is on #363 and its sub-issues #357 to #362 and #365.

The one carried patch fixes upstream graphviz#2876 (#266), a use-after-free
in plain output. Upstream merged its fix, MR 5152, after the 16.1.3 tag as
`e0c59b69a` ("cgraph agstrcanon: fix: always return the caller's buffer",
slated for 17.0.0). It changes `agstrcanon` in `lib/cgraph/write.c`, not
`canon` in `lib/common/output.c` as the carried patch did. 16.1.3 has only the
`xfail` test for the bug (`75b8bede3`), and the old patch's test hunk no
longer applies to it.

The pristine 16.1.3 build was made beside the live 16.1.2 oracle, so a queue
run keeps reading 16.1.2 until this move merges.

## Decision

1. **The oracle is the 16.1.3 carried build**: the 16.1.3 tag plus
   `test/corpus/oracle-patches/*.patch`, built by
   `test/corpus/build-carried-oracle.sh` in
   `~/git/sseely/graphviz-carried-1613`. Binary
   `~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot`; plugin dirs
   `/tmp/ghl1613-carried` (dot) and `/tmp/ghl1613-carried-all` (other
   engines). Locations live only in `test/corpus/oracle-paths.mjs`
   (`ORACLE_VERSION` is `16.1.3`).
2. **The carried patch is upstream's merged fix** (AD-2, AD-3). The oracle
   carries `e0c59b69a`, cherry-picked onto 16.1.3 without its `CHANGELOG.md`
   hunk, in place of the `output.c` patch. Its manifest entry keeps slug
   `plain-canon-use-after-free` and its `forkBranch` pairing, and its
   `status` becomes `merged`. The patch is generated in a detached worktree
   of the fork checkout; no fork branch is created or moved. The oracle then
   runs the C upstream shipped, and the cherry-pick also removes
   `test_2876`'s `xfail`. Both fixes print the same bytes, so the port is
   unaffected.
3. **Pristine 16.1.3 is the bisect build** for a suspected patch effect:
   `~/git/graphviz-16.1.3/build/cmd/dot/dot` (branch `oracle/16.1.3`), plugin
   dirs `/tmp/ghl1613` and `/tmp/ghl1613-all`. Its CMake cache mirrors the
   16.1.2 pristine build's keys.
4. **The 16.1.2 builds stay on disk** for bisecting a 16.1.2 → 16.1.3 change:
   carried `~/git/sseely/graphviz-carried-1612` (`/tmp/ghl1612-carried`,
   `/tmp/ghl1612-carried-all`) and pristine `~/git/graphviz-16.1.2`
   (`/tmp/ghl1612`, `/tmp/ghl1612-all`). No script defaults to them.
5. **Corpus root and pending inputs** (AD-1). `ORACLE_CORPUS_ROOT` stays
   derived from the pristine build and so becomes `~/git/graphviz-16.1.3/tests`.
   16.1.3 changes no existing input and adds seven: `2750`, `2753`, `2754`,
   `2879`, `2880`, `xdot_span` and `xdot_slash_span`. They enter
   `corpus-manifest.json` quarantined with reason `pending-input`, through
   `MANUAL_QUARANTINE` in `enumerate.ts`, so no walk reads them; #357 admits
   them.
6. **Registries are committed as measured** (AD-4). A failure 16.1.3 causes is
   listed on its port issue (#358 to #362, #365, or a new `upstream-16.1.3`
   issue) and in a "16.1.3 ports" section of `docs/known-divergences.md`. It
   does not go into an accepted-divergence registry.
7. **Failure-site inventory and fixtures** (AD-6).
   `test/corpus/failure-sites.json` is regenerated against 16.1.3's C source;
   its hand-edited fields survive the merge. `src/**/__fixtures__` captures
   stay as they are; each port issue re-captures what it touches.
8. **Build facts.** 16.1.3 plugins are `libgvplugin_*.8.0.18.dylib` (16.1.2:
   `8.0.17`). Every build, pristine too, uses flex 2.6.4
   (`-DFLEX_EXECUTABLE=/usr/bin/flex`).

## Consequences

- Every oracle-derived measurement is re-taken against 16.1.3: the
  failure-site inventory, native timings, the dot survey, every format and
  engine walk, attribution, the oracle-error registries and the golden
  references. `src/` does not change in the move; the proof is that the built
  bundle hashes equal before and after.
- Every result that changes is traced to one of: a 16.1.3 commit and its
  issue, a port commit that landed on main after the old registry was
  written, or native variance.
- The carried patch drops at the first pin move whose tag contains
  `e0c59b69a` (expected 17.0.0), as ADR-0003's life cycle prescribes.
- Harnesses under `plans/` that relink a plugin hardcode an older SOVER; a
  rerun against 16.1.3 needs 8.0.18 in a copy. `plans/` stays as it is.
- The local queue files (`.claude/settings.json`, `.claude/queue-policy.md`)
  change only after this move merges (AD-9).

## Rollback

Reversible. Revert the merge: the 16.1.2 registries, references, paths and
patch come back with it. The 16.1.2 builds stay on disk; if their `/tmp`
plugin dirs are gone, rebuild them with `test/corpus/gen-headless-gvbindir.sh`.
