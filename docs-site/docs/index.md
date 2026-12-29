---
description: Every keyword of Graphviz, with samples to edit
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz docs

Graphviz draws graphs from text. You write what is connected to what, in a
language called DOT, and a layout engine finds a place for everything. These
pages describe all of it as dot-engine runs it, in the browser.

Change the text on the left, and the drawing follows:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Looking for one keyword? See [Keywords A–Z](./a-z). To call dot-engine from your
own code, read [Getting started](/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## About these pages {#about}

dot-engine and these docs are independent of the Graphviz project. The keywords
and their behaviour are read from the Graphviz source code, and compared with
drawings from Graphviz itself. Where the two differ, the page says so.

Some text is adapted from the [Graphviz documentation](https://graphviz.org/docs/),
licensed under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Those pages
say so at the end.
