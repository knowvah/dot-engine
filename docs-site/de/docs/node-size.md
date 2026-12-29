---
description: Knoten größer, kleiner oder alle gleich machen
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Größe der Knoten

Ein Knoten ist so groß, wie sein Text es braucht, aber nicht kleiner als `width` und
`height`. Um allen Knoten dieselbe Größe zu geben, setzen Sie diese so groß, dass jeder Text
hineinpasst.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Größen sind in **Zoll**, und ein Zoll sind 72 Punkt (pt). Das gilt für die Knoten; einige
Einstellungen für Cluster verwenden Punkt (pt).

## width und height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Das Mindestmaß, das der Knoten einnimmt. Er wächst trotzdem, wenn sein Text mehr braucht. Um
einen kleinen Knoten zu bekommen, machen Sie auch den Text klein, oder lassen Sie ihn mit
`label=""` weg.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Ein Kreis, ein Quadrat und andere regelmäßige Formen verwenden den größeren der beiden Werte
für beides.

Bei einem Cluster zählen sie nur für einen, in dem nichts ist, in fdp. Dort sind sie in
Punkt (pt).

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Mit `true` hat der Knoten genau die Größe, die Sie setzen, auch wenn der Text nicht passt.
Er ragt dann heraus, mit einer Warnung.

Mit `fixedsize=shape` hat auch der Umriss genau diese Größe, aber das Layout lässt Platz für den
Text. Verwenden Sie es für kleine Symbole mit langen Namen. Es gibt keine Warnung.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

Der Platz zwischen dem Text und dem Umriss. Eine Zahl zählt für alle Seiten. Bei zweien, wie
in `"0.5,0.1"`, gilt die erste für links und rechts und die zweite für oben und unten.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Ein kleinerer Rand zeigt sich nur, wenn `width` und `height` es zulassen, deshalb setzt `c`
`width=0`.

Anderswo bedeutet es etwas anderes, in anderen Einheiten:

- **Bei einem Cluster:** der Platz zwischen seinen Knoten und seinem Rahmen, in Punkt (pt).
  Nur dot und fdp verwenden ihn, und nur die erste Zahl zählt.
- **Beim Graphen:** leerer Raum um die Zeichnung, in Zoll.

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attrs/fixedsize/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
