# T1: carry patches 0027 and 0028

## Task

1. Copy both files, unedited, from
   `~/git/knowvah/dot-engine/.claude/issue-queue-custom/mr-5265/` to
   `test/corpus/oracle-patches/` ([AD-1](../decisions.md)).
2. Add their `manifest.json` entries after 0026, in the fields the file has
   today: `patch`, `slug`, `forkBranch` (`carried/<slug>`), `upstreamMr: 5265`,
   `upstreamIssue: null`, `status: "filed"`, `dotEngineIssue: 450`. ADR-0008's
   extra fields are not in the manifest yet; do not add them here.
3. In `test/corpus/oracle-patches/README.md`, "Filed MR recipe", add !5265
   (pathplan end points, patches 0027 and 0028, its test commit left out) to
   the "Current case" text beside !5263.

Do not run `build-carried-oracle.sh`: the shared build already has the series.

## Write-set

`test/corpus/oracle-patches/{0027-*.patch,0028-*.patch,manifest.json,README.md}`

## Acceptance criteria

- Given the two files, when `shasum -a 256` runs, then each hash equals its
  entry in `~/git/sseely/graphviz-carried-1613/carried-build.json`, and the
  directory's list of patches equals the record's list.
- Given the manifest, when `test/corpus/oracle-patches.test.ts` runs, then it
  passes.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.
