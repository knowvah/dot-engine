<!-- SPDX-License-Identifier: EPL-2.0 -->
# Page format

How to write a page under `docs-site/docs/`. For T6 to T11. The models are
`cluster-edges.md` (simple) and `html-tables.md` (many keywords).

## The page

````md
---
description: End an edge at the border of a cluster
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Edges to clusters

What the reader can do with it, in two or three sentences.

```dot sample
digraph { … }
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

What it does, and what to watch for.

```dot sample
digraph { … }
```
````

- **File name:** from `outline.md`. `DOCS_GROUPS` in `docs-pages.ts` has them
  all, so the page appears in the sidebar, the contents and the index by itself.
- **`description`:** what the reader wants, in a few words. The contents page
  shows it. Start with a capital, no full stop.
- **Title:** the name in `outline.md`.
- **Front matter `outline: [2, 3]`:** only when entries are at level 3.

## An entry

1. A heading that ends in `{#anchor}`. The anchor is the name in small letters,
   with `-` for anything else: `lhead`, `td-align`. Types and parts of the
   language say so: `type-rankdir`, `syntax-cluster`. The coverage test names
   the anchor it wants.
2. `<KeywordFacts ids="…" />` on a line of its own. It shows what the keyword
   applies to, its engines, value, default, minimum and status, from the
   catalog. **Do not repeat these in the text.**
3. The explanation: first what it does, then what surprises people.
4. At least one sample.

Keywords that only make sense together share an entry: `ids="html:HR html:VR"`.
The heading has the anchor of the first; the table adds those of the others.
Keep it to about four, and give each something to do in the sample.

For a keyword that works in part, or not at all, the table shows the note from
the catalog. Say it in the text too: translated pages do not show the note.

## Samples

- A fence `dot sample`, or `dot sample engine=neato`.
- At most 12 lines of 41 characters. Longer lines run out of the editor.
- One idea. Leave out what the reader does not need to see the point.
- Without the keyword, the drawing must be another one. So give a keyword a value
  that is not its default. The only way out is `noVisibleEffect` in the catalog.
- Short, real words as names (`cart`, `order`), or single letters.
- **Look at the drawing.** A sample can pass every test and still look wrong: a
  label on top of an arrow, or a table that sticks out of its cell.

## What you say must be true

Test each sentence about behaviour on native Graphviz **and** on dot-engine: draw
the graph with and without the thing you describe. Also test the odd cases: a
wrong value, a missing partner, another engine, something that is not square.

- They differ: describe dot-engine, say in one sentence what Graphviz does, and
  file an issue.
- Both do something odd: say so, with "in Graphviz too".
- The catalog is wrong: note it in the journal. The lead fixes it between tasks.

graphviz.org is a source of ideas, not of facts. `findings/holes.md` lists where
it is known to be wrong.

## Tone

- Talk to the reader, in the present tense. Short sentences, common words: these
  pages are translated into 23 languages.
- Say what to do before why.
- Keywords, values and code in backticks. Never translate or decline them.
- No "simply", "just", "note that". No jokes.
- British spelling in the text (`colour`); the keywords are American (`color`).

## Links

- To another topic: `[Clusters](./clusters)`, to a keyword:
  `` [`lhead`](./cluster-edges#lhead) ``. The build fails on a page that does not
  exist, so link to pages that are written, or are written in the same task.
- To the rest of the site: `/guide/images`.
- No link in a heading.

## Credit

If you kept wording from Graphviz, end the page with this, linked to the page you
used:

```md
*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attrs/compound/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
```

That the site is independent of the Graphviz project is on the contents page.

## Checks

`npx vitest run test/docs` finds an attribute or a link to a heading that does not
exist, a feature without an entry, an entry that is no feature, a wrong anchor, a
sample that is too large or fails, and a keyword that does nothing in its sample.
`npm run docs:build` finds dead links. Neither can tell whether a drawing looks good:
`npm run docs:review` shows new ones, and `npm run docs:accept` keeps them. A sentence
is tested only if it has a claim in `test/docs/claims/`, so add some for each page.
