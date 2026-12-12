<!-- SPDX-License-Identifier: EPL-2.0 -->
# Carried oracle patches

The conformance oracle is graphviz `ORACLE_VERSION` (16.1.3, in
`../oracle-paths.mjs`) plus the patches in this directory
(`docs/adr/0003-upstream-fix-forward.md`, `docs/adr/0006-graphviz-16.1.3-oracle.md`).
`../build-carried-oracle.sh` builds the live tag of the fork at
`~/git/sseely/graphviz` in the detached worktree
`~/git/sseely/graphviz-carried-1613`, applying `*.patch` in lexical order with
`git am --3way`. Pristine 16.1.3 (`~/git/graphviz-16.1.3`) stays as the bisect
build and is never written to.

`manifest.json` (`{ "patches": [CarriedPatch] }`) lists every patch; 
`../oracle-patches.test.ts` fails when a file and an entry disagree.

## Life cycle

1. Draft: fix developed in the fork; nothing carried yet.
2. Fork issue `proposed`: the maintainer reads every line.
3. Upstream MR filed: the patch is carried (`status: "filed"`, `upstreamMr`
   set; the manifest test rejects `filed` with a null MR) and the port follows
   the C fix.
4. Merged upstream: `status: "merged"`; the patch is dropped at the first pin
   move (oracle version bump) whose tag contains the upstream commit. Until
   then the oracle carries the merged commit itself (recipe below).

## Backport recipe

```sh
git -C ~/git/sseely/graphviz switch -c carried/<slug> <tag>   # in a worktree
# cherry-pick or re-apply the fix onto <tag>, commit
git format-patch -o test/corpus/oracle-patches --start-number N <tag>..
```

Run `format-patch` from the fork checkout, with an absolute `-o` path. Add the
manifest entry (`patch`, `slug`, `forkBranch: "carried/<slug>"`, `upstreamMr`,
`upstreamIssue`, `status`, `dotEngineIssue`), then rebuild with
`sh test/corpus/build-carried-oracle.sh`.

## Merged upstream fix recipe

When upstream has merged the fix after the live tag, carry upstream's commit,
not the fork's draft. No fork branch is created or moved (fork policy,
2026-12-02): the commit is cherry-picked in a detached worktree.

```sh
git -C ~/git/sseely/graphviz fetch upstream          # if the commit is missing
git -C ~/git/sseely/graphviz worktree add --detach <abs dir> <tag>
cd <abs dir>
git cherry-pick -n <upstream commit>
git restore --staged --worktree CHANGELOG.md
git -c commit.gpgsign=false commit -C <upstream commit>   # keeps author, date
git format-patch -1 -o <abs tmp dir>
git -C ~/git/sseely/graphviz worktree remove <abs dir>
```

Copy the patch here and set the entry's `status` to `merged`; `slug` and
`forkBranch` keep their pairing. Current case: `e0c59b69a` ("cgraph
agstrcanon: fix: always return the caller's buffer", upstream MR 5152,
graphviz#2876, #266), merged after the 16.1.3 tag and expected in 17.0.0.

## Rule

Patch files are regenerated with `format-patch` (from the `carried/<slug>`
branch, or from the upstream commit for a merged fix), never hand-edited.

A carried commit leaves out its `CHANGELOG.md` hunk. An `Unreleased`
heading makes `gen_version.py` report a development version, and the build
script refuses it. The script stamps the patched tree as the stable live tag
with a tree-identical merge on the release commit, so `dot -V` still reports
the live version and `oraclePreflight` passes.
