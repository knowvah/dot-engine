---
description: Tegn tusenvis av noder
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: store grafer

sfdp virker som fdp, men den tegner først en enklere graf og fyller så inn resten. Det gjør den
rask. Den utelater rammene rundt klynger.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

For store grafer, bruk små noder som [`point`](./shapes#point), og ingen etiketter. Små
forskjeller i tallene kan vri eller speilvende tegningen, så den kan se annerledes ut enn den
fra Graphviz.

[`K`](./fdp#k), lengden på kantene, virker her også.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Hvor sterkt noder som er langt fra hverandre, skyver hverandre bort. Et større tall gjør
tegningen mindre bred.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

Flytter nodene en gang til på slutten, slik at de blir jevnere fordelt. Verdiene er forskjellige
måter å gjøre det på; prøv hvilken som ser best ut.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Setter nodene som henger på ett sentrum, i en jevn sirkel rundt det.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Dreier den ferdige tegningen, i grader mot klokken. Teksten blir stående oppreist.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Hvor nøyaktig den legger sammen kreftene mellom noder som er langt fra hverandre. `fast` er
raskere og mindre nøyaktig, `none` teller hvert par og er treg.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Hvor mange enklere grafer den høyst tegner først. Med få er den tregere.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

For etiketter på kanter som du tegner som noder. En node regnes som en etikett hvis navnet
starter med `|edgelabel|`. Med `3` eller `4` går den til midten mellom de to nodene den står
mellom. `1` og `2` bare trekker den dit, og gjør ofte ingenting.

Ikke bruk `1` eller `3` sammen med `overlap=prism`: da stopper dot-engine med en feil, og
Graphviz krasjer.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Les mer

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
