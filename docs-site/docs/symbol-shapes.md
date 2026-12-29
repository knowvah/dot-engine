---
description: Draw a file, a database or a component
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Symbols: files, databases, components

Some shapes stand for a thing, which helps in drawings of software.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

They are nodes like any other: they take a colour, and you can give them a
[size](./node-size).

## Paper and folders {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

A sheet with a folded corner, a page with a tab at the left, and a folder with
its tab at the right.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Data and programs {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

A cylinder is the usual sign for a database. The component is the one from UML.
`box3d` is a box with depth.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

A cylinder always has one outline here. In Graphviz, `peripheries=2` gives it a
second one.
