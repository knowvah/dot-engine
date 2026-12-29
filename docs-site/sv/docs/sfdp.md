---
description: Rita tusentals noder
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: stora grafer

sfdp fungerar som fdp, men ritar först en enklare graf och fyller sedan i resten. Det gör den
snabb. Den utelämnar ramarna runt kluster.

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

För stora grafer, använd små noder som [`point`](./shapes#point), och inga etiketter. Små
skillnader i talen kan vrida eller spegelvända ritningen, så den kan se annorlunda ut än den
från Graphviz.

[`K`](./fdp#k), kanternas längd, fungerar även här.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Hur starkt noder som är långt ifrån varandra trycker bort varandra. Ett större tal gör
ritningen mindre bred.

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

Flyttar noderna en gång till på slutet, så att de sprids ut jämnare. Värdena är olika sätt att
göra det; prova vilket som ser bäst ut.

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

Placerar de noder som hänger på ett och samma centrum i en jämn cirkel runt det.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Vrider den färdiga ritningen, i grader moturs. Texten förblir upprätt.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Hur exakt den summerar krafterna mellan noder som är långt ifrån varandra. `fast` är snabbare
och mindre exakt, `none` räknar varje par och är långsam.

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

Hur många enklare grafer den som mest ritar först. Med få är den långsammare.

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

För kantetiketter som du ritar som noder. En nod räknas som etikett om dess namn börjar med
`|edgelabel|`. Med `3` eller `4` hamnar den mitt emellan de två noder som den står mellan. `1`
och `2` drar den bara dit, och gör ofta ingenting.

Använd inte `1` eller `3` tillsammans med `overlap=prism`: då slutar dot-engine med ett fel,
och Graphviz kraschar.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Läs mer

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
