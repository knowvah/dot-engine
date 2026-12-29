---
description: Duizenden knopen tekenen
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: grote grafen

sfdp werkt zoals fdp, maar tekent eerst een eenvoudigere graaf en vult daarna de rest in.
Dat maakt het snel. Het laat de kaders van clusters weg.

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

Gebruik voor grote grafen kleine knopen zoals [`point`](./shapes#point), en geen labels.
Kleine verschillen in de getallen kunnen de tekening draaien of spiegelen, zodat ze er
anders kan uitzien dan die van Graphviz.

[`K`](./fdp#k), de lengte van de kanten, werkt ook hier.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Hoe sterk knopen die ver uit elkaar liggen elkaar wegduwen. Een groter getal maakt de
tekening minder wijd.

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

Verplaatst de knopen aan het eind nog een keer, zodat ze gelijkmatiger verdeeld zijn. De
waarden zijn verschillende manieren om dat te doen; probeer welke er het best uitziet.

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

Zet de knopen die aan één middelpunt hangen in een gelijkmatige cirkel eromheen.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Draait de voltooide tekening, in graden tegen de klok in. De tekst blijft rechtop.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Hoe nauwkeurig het de krachten optelt tussen knopen die ver uit elkaar liggen. `fast` is
vlugger en minder nauwkeurig, `none` telt elk paar en is traag.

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

Hoeveel eenvoudigere grafen het hoogstens eerst tekent. Met weinig is het trager.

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

Voor kantlabels die u als knopen tekent. Een knoop telt als label als zijn naam begint met
`|edgelabel|`. Met `3` of `4` gaat hij naar het midden tussen de twee knopen waar hij
tussen staat. `1` en `2` trekken hem er alleen naartoe, en doen vaak niets.

Gebruik `1` of `3` niet samen met `overlap=prism`: dot-engine stopt dan met een fout, en
Graphviz crasht.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Meer lezen

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
