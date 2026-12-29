---
description: Tegn tusindvis af knuder
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: store grafer

sfdp virker som fdp, men det tegner først en enklere graf og udfylder derefter resten. Det gør
det hurtigt. Det udelader rammerne om clustere.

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

Til store grafer skal du bruge små knuder såsom [`point`](./shapes#point) og ingen etiketter.
Små forskelle i tallene kan dreje eller spejle tegningen, så den kan se anderledes ud end den
fra Graphviz.

[`K`](./fdp#k), kanternes længde, virker også her.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Hvor kraftigt knuder, der er langt fra hinanden, skubber hinanden væk. Et større tal gør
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

Flytter knuderne en gang til til sidst, så de bliver mere jævnt fordelt. Værdierne er
forskellige måder at gøre det på; prøv, hvilken der ser bedst ud.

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

Sætter de knuder, der hænger på ét centrum, i en jævn cirkel omkring det.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Drejer den færdige tegning, i grader mod uret. Teksten bliver stående oprejst.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Hvor nøjagtigt det lægger kræfterne sammen mellem knuder, der er langt fra hinanden. `fast` er
hurtigere og mindre nøjagtig, `none` tæller hvert par med og er langsom.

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

Hvor mange enklere grafer det højst tegner først. Med få er det langsommere.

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

Til etiketter på kanter, som du tegner som knuder. En knude tæller som en etiket, hvis dens
navn begynder med `|edgelabel|`. Med `3` eller `4` går den til midten mellem de to knuder, den
står imellem. `1` og `2` trækker den kun derhen og gør ofte ingenting.

Brug ikke `1` eller `3` sammen med `overlap=prism`: så stopper dot-engine med en fejl, og
Graphviz går ned.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Læs mere

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
