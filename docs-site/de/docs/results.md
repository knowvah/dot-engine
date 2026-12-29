---
description: Positionen und Größen aus der Ausgabe lesen
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Was das Layout schreibt

Die Formate [`dot`, `xdot` und `json`](./formats) enthalten den Graphen und die Ergebnisse des
Layouts, als Attribute. Sie setzen sie nicht; Sie lesen sie.

Positionen sind in Punkt (pt), mit `0,0` unten links und `y` nach oben. Ein SVG zählt nach unten.
Breiten und Höhen sind in Zoll.

| Attribut | Geschrieben an |
|---|---|
| [`pos`](./positions#pos) | Knoten: die Mitte. Kanten: die Punkte der Linie |
| `width`, `height` | Knoten: die Größe nach dem Layout |

Das `pos` einer Kante kann mit `e,x,y` beginnen, der Spitze des Pfeils am Kopf, oder mit `s,x,y`,
der Spitze am Ende. Dann kommen die Punkte einer Kurve: einer zu Beginn und drei weitere für
jedes Stück.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Der Kasten um die Zeichnung oder einen Cluster: links, unten, rechts, oben. In der Eingabe nimmt
nur [`coords`](./fdp#coords) einen solchen Kasten.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth und lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Die Mitte eines Labels und seine Größe. Für die Labels des Graphen, der Cluster und der Kanten;
die Größe wird für Kanten nicht geschrieben.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp und tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Die Mitten der anderen Labels: eines [`xlabel`](./label-position#xlabel), eines `headlabel` und
eines `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Die Kästen der Felder eines [Records](./records), einer nach dem anderen, mit Leerzeichen
dazwischen.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Die Ecken der Form eines Knotens. Graphviz füllt sie für jeden Knoten aus, wenn einer davon
`vertices=""` hat. dot-engine tut das nicht.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Wie viele Ecken in einer [Imagemap](./image-maps) für einen Kreis oder eine Ellipse stehen, von 4
bis 60. Graphviz benutzt es auch für `overlap=voronoi`; dot-engine nicht.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
