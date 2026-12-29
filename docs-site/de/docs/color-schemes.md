---
description: Farben verwenden, die gut zusammenpassen
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Farbschemata

Ein Farbschema ist eine Menge von Farben, die so ausgewählt sind, dass sie gut zusammenpassen.
Sie wählen ein Schema und benutzen Zahlen statt Namen.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Dies sind die Schemata von ColorBrewer, für Landkarten gemacht. Der Name hat zwei Teile: den der
Familie und wie viele Farben Sie wollen. Die kleinste Zahl ist 3; die größte ist 8, 9, 11 oder 12,
je nach Familie. `blues3` hat also drei Blautöne und `blues9` neun. Nehmen Sie das kleinste, das
genug hat: Seine Farben lassen sich am leichtesten unterscheiden.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Das Schema für alle Farben eines Knotens, einer Kante, eines Clusters oder des Graphen. Setzen
Sie es dort, wo Sie die Zahlen benutzen: Am Graphen gilt es nicht für die Knoten und Kanten.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` nimmt eine Farbe aus einem anderen Schema. Namen wie `red` funktionieren neben den
Zahlen weiterhin. Eine Zahl, die das Schema nicht hat, ergibt Schwarz und eine Warnung.

## Eine Farbe, hell bis dunkel {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Für Mengen: je dunkler, desto mehr.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "reds" [colorscheme=reds5]
  "purples" [colorscheme=purples5]
  "oranges" [colorscheme=oranges5]
  "greys" [colorscheme=greys5]
  "greens" [colorscheme=greens5]
  "blues" [colorscheme=blues5]
}
```

## Zwei oder drei Farben, hell bis dunkel {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Auch für Mengen. Die Buchstaben stehen für die Farben: `bugn` geht von Blau zu Grün, `ylorrd`
von Gelb über Orange zu Rot.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "pubugn" [colorscheme=pubugn5]
  "pubu" [colorscheme=pubu5]
  "orrd" [colorscheme=orrd5]
  "gnbu" [colorscheme=gnbu5]
  "bupu" [colorscheme=bupu5]
  "bugn" [colorscheme=bugn5]
}
```

### Mehr davon {#purd}

<KeywordFacts ids="color:purd color:rdpu color:ylgn color:ylgnbu color:ylorbr color:ylorrd" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "ylorrd" [colorscheme=ylorrd5]
  "ylorbr" [colorscheme=ylorbr5]
  "ylgnbu" [colorscheme=ylgnbu5]
  "ylgn" [colorscheme=ylgn5]
  "rdpu" [colorscheme=rdpu5]
  "purd" [colorscheme=purd5]
}
```

## Von einer Farbe zu einer anderen {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Für Werte mit einer Mitte, etwa „weniger“ und „mehr“ als üblich: hell in der Mitte, dunkel an
beiden Enden.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "rdbu" [colorscheme=rdbu7]
  "puor" [colorscheme=puor7]
  "prgn" [colorscheme=prgn7]
  "piyg" [colorscheme=piyg7]
  "brbg" [colorscheme=brbg7]
}
```

### Mehr davon {#rdgy}

<KeywordFacts ids="color:rdgy color:rdylbu color:rdylgn color:spectral" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "spectral" [colorscheme=spectral7]
  "rdylgn" [colorscheme=rdylgn7]
  "rdylbu" [colorscheme=rdylbu7]
  "rdgy" [colorscheme=rdgy7]
}
```

## Verschiedene Dinge {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Für Gruppen, die keine Reihenfolge haben. In `paired` kommen die Farben paarweise, eine helle und
eine dunkle.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "pastel1" [colorscheme=pastel18]
  "paired" [colorscheme=paired8]
  "dark2" [colorscheme=dark28]
  "accent" [colorscheme=accent8]
}
```

### Mehr davon {#pastel2}

<KeywordFacts ids="color:pastel2 color:set1 color:set2 color:set3" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "set3" [colorscheme=set38]
  "set2" [colorscheme=set28]
  "set1" [colorscheme=set18]
  "pastel2" [colorscheme=pastel28]
}
```

Dieses Produkt enthält Farbspezifikationen und Entwürfe, die von Cynthia Brewer
(<http://colorbrewer.org/>) entwickelt wurden. Copyright © 2002 Cynthia Brewer, Mark Harrower
und The Pennsylvania State University.
