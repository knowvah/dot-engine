# T2: document the cluster ops, English and 23 locales

## Context

`docs-site/guide/xdot-drawops.md:99` says "Ops arrive in paint order: graph
background first, then nodes, then edges." Its "Coverage" list (`:103-111`)
has no cluster item. Locale copies live at
`docs-site/<locale>/guide/xdot-drawops.md` for the 23 locales `ls docs-site`
shows (cs da de es et fi fr hu is it ja ko nl no pl pt-br ro ru sk sv tr
zh-cn zh-tw). Each starts with `sourceHash:` front matter, the hash of the
English page ([AD-4](../decisions.md)).

## Task

1. English: replace the sentence with "Ops arrive in paint order: the graph
   background and label first, then each cluster's frame and label (a cluster
   before the clusters inside it), then nodes, then edges." Add a Coverage
   bullet: "Cluster ops (the frame and fill from each drawn cluster's `_draw_`,
   its label from `_ldraw_`); engines that do not draw a cluster (circo,
   twopi, and neato for nested clusters) contribute none for it."
2. Each locale: make the same two edits in that language, at the matching
   places (the paint-order sentence and the Coverage list). Keep each
   locale's established terms for "paint order", "cluster", "op". Read the
   surrounding paragraph and match it.
3. Compute `node -e "import('./scripts/i18n-hash.mjs').then(m=>console.log(m.hashSource('docs-site/guide/xdot-drawops.md')))"`
   after the English edit, and write it into each locale page's `sourceHash`.
4. `npm run docs:i18n-status`: every locale `stale pages: 0`, `missing pages: 0`.
5. `npx vitest run test/docs`: exit 0.
6. `git diff --stat`: exactly 24 files under `docs-site/` (plus the journal).
   (Superseded at execution: 48 files, see the note under "Write-set".)

## Write-set

`docs-site/guide/xdot-drawops.md`, `docs-site/*/guide/xdot-drawops.md` (23),
`plans/issue-203-drawops-clusters/decision-journal.md`.

At execution the write-set grew by `docs-site/guide/types.md` and its 23 locale
copies, which also name the paint order: 48 docs files in all. See
[../decision-journal.md](../decision-journal.md), row "T2 (fix)".

## Read-set

The 24 pages above, `scripts/i18n-hash.mjs`, `scripts/docs-i18n-status.mjs`,
commit `aac73314` (`git show --stat`) as the precedent, [decisions.md](../decisions.md).

## Acceptance criteria

- Given the English page, then line 99's sentence names clusters between the
  background and nodes, and Coverage has the cluster bullet.
- Given each of the 23 locale pages, then both edits are present in that
  language and `sourceHash` equals the new English hash.
- Given `npm run docs:i18n-status`, then all 23 locales report 0 stale and
  0 missing.
- Given `npx vitest run test/docs`, then it exits 0.

## Quality bar

No other wording on the pages changes. Do not run `docs:i18n-hashes` (it
writes `.vitepress/i18n-hashes.json`, not the front matter).

## Observability requirements

N/A: documentation only.

## Rollback notes

Reversible: revert the commit.

## Commit

`docs(T2): describe cluster draw ops and their paint order`
