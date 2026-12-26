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
`bash test/corpus/build-carried-oracle.sh`.

## Filed MR recipe

For an MR that is filed but not merged, carry the MR's own commits. As for a
merged fix, no fork branch is created or moved: in a detached worktree at
`<tag>`, `git cherry-pick -n` each commit, restore `CHANGELOG.md` and `tests/`
(the corpus is the pristine checkout's, so a test hunk has no use here), commit
with `-C <commit>`, and run `format-patch` once over the whole series so the
patches number on from the last one. An MR of several commits gives several
patches with the same `upstreamMr`. If the MR changes before it merges, export
it again. Current cases: !5263 (prism overlaps, graphviz#2919), patches 0025 and
0026, without its two test commits; !5265 (pathplan end points that a
rounding error puts outside, #450), patches 0027 and 0028, without its test
commit; and the four MRs that triangulate without GTS (graphviz#2920), each
without its test commits: !5266 (the exact tests and the triangulator), patches
0029 and 0030; !5267 (`delaunay_tri` and the callers that build triangles from
its edges), 0031 and 0032; !5268 (`get_triangles` and `UG_graph`), 0033 and
0034; and !5269 (the constrained triangulator and `mkSurface`, #433), 0035 and
0036. !5267 to !5269 are drafts and each is stacked on the one before, so
expect to export them again. !5270, which removes the GTS build option, is not
carried: it changes no layout. The numbers 0020 to 0024 are taken by patches on
another branch.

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
Patches 0007 to 0019 follow the same recipe, in upstream order in one worktree;
0007 also leaves out its `GVPLUGIN_REVISION` bump (`CMakeLists.txt`,
`configure.ac`), so the plugin files keep the live tag's names.

## After the patch series changes

The native render caches are keyed by the `dot` binary's mtime, so a rebuild
drops them. The records of native failures and of repeated draws are keyed by
the graphviz version only (`../oracle-env.ts`), so a patch that makes a failing
graph render would go unseen. After the rebuild, delete the records of every id
whose native result changed:

```sh
find ~/.cache/dot-engine/oracle/*/{failures,draws}/<version> -name '<id>.json' -delete
```

## Rule

Patch files are regenerated with `format-patch` (from the `carried/<slug>`
branch, or from the upstream commit for a merged fix), never hand-edited.

A carried commit leaves out its `CHANGELOG.md` hunk. An `Unreleased`
heading makes `gen_version.py` report a development version, and the build
script refuses it. The script stamps the patched tree as the stable live tag
with a tree-identical merge on the release commit, so `dot -V` still reports
the live version and `oraclePreflight` passes.
