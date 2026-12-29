---
description: Tausende von Knoten zeichnen
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: große Graphen

sfdp arbeitet wie fdp, zeichnet aber zuerst einen einfacheren Graphen und füllt dann den Rest
ein. Das macht es schnell. Es lässt die Kästen der Cluster weg.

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

Benutzen Sie für große Graphen kleine Knoten wie [`point`](./shapes#point) und keine Labels.
Kleine Unterschiede in den Zahlen können die Zeichnung drehen oder spiegeln, sodass sie anders
aussehen kann als die von Graphviz.

[`K`](./fdp#k), die Länge der Kanten, wirkt auch hier.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Wie stark sich Knoten, die weit voneinander entfernt sind, gegenseitig wegdrücken. Eine größere
Zahl macht die Zeichnung weniger weit.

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

Verschiebt die Knoten am Ende noch einmal, sodass sie gleichmäßiger verteilt sind. Die Werte sind
verschiedene Arten, das zu tun; probieren Sie, welche am besten aussieht.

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

Setzt die Knoten, die an einem Zentrum hängen, in einen gleichmäßigen Kreis darum.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Dreht die fertige Zeichnung, in Grad gegen den Uhrzeigersinn. Der Text bleibt aufrecht.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Wie genau es die Kräfte zwischen weit voneinander entfernten Knoten aufsummiert. `fast` ist
schneller und weniger genau, `none` zählt jedes Paar und ist langsam.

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

Wie viele einfachere Graphen es höchstens zuerst zeichnet. Mit wenigen ist es langsamer.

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

Für Kantenlabels, die Sie als Knoten zeichnen. Ein Knoten zählt als Label, wenn sein Name mit
`|edgelabel|` beginnt. Mit `3` oder `4` kommt er in die Mitte zwischen den beiden Knoten,
zwischen denen er steht. `1` und `2` ziehen ihn nur dorthin und bewirken oft nichts.

Verwenden Sie `1` oder `3` nicht zusammen mit `overlap=prism`: dot-engine bricht dann mit einem
Fehler ab, und Graphviz stürzt ab.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Mehr dazu

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
