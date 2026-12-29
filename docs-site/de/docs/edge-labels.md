---
description: Eine Kante beschriften oder nur ihre Enden
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kantenlabels

Das [`label`](./labels#label) einer Kante steht neben ihrer Mitte. Es kann auch je eines an jedem
Ende geben.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot macht Platz für `label`. Es macht keinen für die Labels an den Enden und auch nicht für ein
[`xlabel`](./label-position#xlabel), daher können diese andere Dinge verdecken.

## headlabel und taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Der Text dort, wo die Kante endet und wo sie beginnt. Halten Sie ihn kurz.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance und labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Verschieben die Labels an den Enden. `labeldistance` ist, wie weit sie vom Knoten entfernt sind:
`2` ist doppelt so weit wie üblich. `labelangle` dreht sie um das Ende der Kante, in Grad gegen
den Uhrzeigersinn; `0` ist auf der Linie.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Wenn nur einige Kanten einer dot-Zeichnung diese Attribute setzen, kann ein Label einer anderen
Kante am Rand der Zeichnung abgeschnitten werden. Setzen Sie sie für alle Kanten, um das zu
vermeiden. In Graphviz passiert das nicht.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Die Schrift der Labels an den Enden. Das `label` in der Mitte behält die von
[`fontname`](./fonts#fontname), `fontsize` und `fontcolor`.

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

Lässt das Label über anderen Kanten und Knoten liegen. Die Zeichnung kann dann schmaler sein.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Unterstreicht das Label und verbindet es mit einer Linie mit seiner Kante, sodass klar ist, zu
welcher Kante es gehört.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Schreibt das Label entlang der Kante. Es wirkt nur für `label` und nicht für HTML-artige Labels.
Die Graphviz-Dokumentation erwähnt es nicht.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
