# Pull request

**Title:** `feat(api): add readGraph, a read-only view of a parsed graph`

(The `feat:` type releases a minor version when the PR is squash-merged.)

---

## What this adds

`readGraph(graph)` lets a caller visit every node, edge, attribute and stored position of a
parsed graph, without a layout and without exposing the model classes. It is exported from
`@knowvah/dot-engine/api` and the root entry. Nothing that exists today changes.

```ts
const reader = readGraph(parse(dotText));
for (const node of reader.nodes()) {
  console.log(node.index, node.name, node.position());
  for (const { key, value, html } of node.attributes()) { /* … */ }
}
for (const edge of reader.edges()) console.log(edge.tail, edge.head);
```

The first user is `@knowvah/dot-explorer`, a viewer for graphs too large for SVG.

## Please look hardest at

- **The API shape** (`src/api/read-graph.ts`, 193 lines). After
  a release, changing or removing it needs a major version.
- **ADR-0007**, which is "Proposed" and needs your acceptance.

Behavior that may surprise:

- **A node's identity is `index`, not `name`:** `"b"` and `<b>` are two nodes named `b`.
- **An attribute that was never set is absent.** Graphviz returns `""` for it.
- **The view is live:** after `render(g, 'dot')` a read returns the new `pos`, `width` and
  `height`.

## How it was checked

- **Against Graphviz 16.1.3:** a small C program (`test/read-graph/dump.c`) printed what
  cgraph reports for 24 graphs. `readGraph` matches on 23; the other is the parser bug
  below. CI compares with the saved output and needs no Graphviz.
- **Speed:** reading `world.gv` (148,201 nodes) takes about 0.11 s. Doubling a graph's size
  about doubles the time. A CI test fails if reading stops being linear. The machine was
  busy, so treat the times as rough.
- **Nothing existing changed:** the type declarations match those of the base commit except
  for the additions, and a test now lists every export of all three entries.
- Type check, all tests, coverage, build, docs build and the CodeQL gate pass. A packed copy
  works from both entries and bundles for the browser.

**The corpus sweep was not run.** The maintainer waived it for this change, because no
parser, layout or rendering code is touched. Instead, a check confirmed that nothing under
`src/` changed outside `src/api/` and `src/entry.test.ts`.

## Found on the way, not fixed here

- **#379:** a repeated edge `key` makes an extra edge. The comparison test expects this
  difference, so it fails when the bug is fixed; the issue says what to remove. See
  `plans/read-graph-api/known-differences.md`.
- **#380:** the published type files import one that is not shipped. 2.13.5 has the same
  error, so this change did not cause it.
- neato on `main` ignores a `pos` written like `.5,+1`. The issue-queue branch already fixes
  this (#318), so there is no new issue for it.

## Commits

The branch's commits are unsigned. They need to be landed as one signed commit, as
`CONTRIBUTING.md` describes.

## Size

About 1,030 lines without the plan files and the saved Graphviz output. Most of it is tests
and documentation, and it is one feature, so it is not split.
