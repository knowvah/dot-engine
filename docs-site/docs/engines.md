---
description: Find the engine that suits a graph
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Choosing a layout engine

A layout engine decides where everything goes. The same graph looks quite different
with another one.

| Your graph | Engine |
|---|---|
| Has a direction: steps, a hierarchy, dependencies | [`dot`](./dot) |
| Is a network without a direction, up to some hundred nodes | [`neato`](./neato) |
| Is a network with clusters | [`fdp`](./fdp) |
| Is a network with thousands of nodes | [`sfdp`](./sfdp) |
| Consists of rings | [`circo`](./circo-twopi#circo) |
| Has a centre that all starts from | [`twopi`](./circo-twopi#twopi) |
| Is a set of boxes to put side by side | [`osage`](./osage-patchwork#osage) |
| Shows sizes as areas | [`patchwork`](./osage-patchwork#patchwork) |
| Has positions already | [`nop`](./positions#nop) |

If you do not know, begin with `dot`. How closely each engine follows Graphviz is on
the page [Layout engines](/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Chooses the engine in the graph itself. It wins over the engine that the program
asks for. An unknown name is an error.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
