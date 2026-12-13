# Decisions

Approved by the maintainer on 2026-12-12. Treat as locked; if one turns out to be wrong,
stop and log it.

## 1. HTML names

`NodeView.name` is plain text, and `htmlName` says whether it was written as `<...>`.
The parser marks HTML strings with a leading U+0001 (`src/common/html-string.ts`); that
marker never leaves the API. Nodes `"b"` and `<b>` are different nodes with the same
visible name, so **`index` is the identity, not `name`**.

## 2. Unset attributes are left out

C gives `""` for an attribute declared anywhere but never set on the item. The reader
returns nothing for it. An attribute explicitly set to `""` is returned as `""`.

## 3. The view is live

Views read the graph as it is when asked; nothing is copied up front. After
`render(g, 'dot')` the graph holds layout values in `pos`, `width` and `height`, and a
read returns those. Changing a graph while iterating over it is not supported. Both
facts go in the docs.

## 4. Positions follow C's rule

`position()` reads the start of `pos` as C does in `user_pos` with
`sscanf("%lf,%lf")`: `1,2`, `1,2!`, `1,2,3` and `.5,+1` are all valid, and text after the
second number is ignored. Anything else is `null`.

- Only finite decimal numbers count. C also reads `inf`, `nan` and hexadecimal; those
  return `null`, because a viewer cannot draw them.
- The pattern in `src/layout/neato/init-dim.ts` rejects `.5` and `+1`. Do not reuse or
  change it; record the gap in the journal as an unrelated finding.

## 5. Comparison with real Graphviz

A small C program, its cases and its saved output are committed. CI compares against the
saved output and needs no Graphviz. A script regenerates it from the patched build.

`dot -Tjson` was rejected: it drops empty values and adds layout values.

## 6. Checking growth

CI times a read of a graph and of one 8 times larger, and fails at 20 times the time or
more. Linear is about 8 and quadratic about 64, so a noisy machine does not break it.
Real doubling times are recorded by hand in T6.

## 7. No corpus sweep

**The maintainer waived, for this mission only, the `CLAUDE.md` rule that every commit
needs a corpus sweep with 0 regressions.** Nothing the sweep exercises is changed. The
replacement gate fails if anything under `src/` changes outside `src/api/` and
`src/entry.test.ts`.

## 8. Documentation

Update the README and the source comments that generate the reference. **Do not edit
`docs-site/guide/`:** that would mark pages in 23 translations out of date. The guide is
updated after M2 has used the API for real.

## Settled by the design document

- Read-only. The model classes stay private.
- Nodes and edges only. No clusters and no graph attributes; both could be added later
  without breaking anything.

## Known differences from C

1. Unset attributes, by decision 2.
2. `key`. In C, `a -> b [key=k]` names the edge, so writing it twice gives one edge and
   `key` is not an attribute. This port keeps `key` as an ordinary attribute and makes
   two edges. It is a parser bug, outside this mission. The comparison test lists it.

## Rollback

Before release: reversible, close the PR. After release: the version stays on npm, and
removing `readGraph` needs a major version.
