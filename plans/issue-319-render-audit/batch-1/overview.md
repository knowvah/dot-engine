# Batch 1: object map data and ids

Inline, sequential: T2 edits files T1 also edits (`src/gvc/anchor.ts`,
`src/gvc/device.ts`, `src/common/poly-gencode.ts`).

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | Node map data in `job.obj` (`initObjMapData`); record anchor; cluster seed order. Resolves #250, #253, #291 | inline | see [T1](T1-node-map-data.md#write-set) | — | [x] |
| T2 | `\`-substitute object ids once in the obj; writers read `obj.id`. Resolves #249 | inline | see [T2](T2-id-subst.md#write-set) | T1 | [x] |

Before T1: commit this brief (`docs(mission): add issue-319 brief`), build
the base bundle:

```
git checkout -q 56e61696 -- src && npm run build:js >/dev/null && \
  cp dist/index.js $TMPDIR/p319-base.mjs; git checkout -q HEAD -- src
```

(or build from a temporary worktree of the base sha; never `git stash`).
