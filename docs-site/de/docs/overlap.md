---
description: Verhindern, dass sich Knoten gegenseitig verdecken
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Überlappungen entfernen

neato, circo und twopi stört es nicht, wenn sich Knoten verdecken. Große Labels sind die übliche
Ursache. `overlap=false` schiebt die Knoten auseinander.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** lässt die Knoten, wo sie sind.
- **`false`** oder **`prism`** schiebt sie auseinander und behält die Form der Zeichnung. Die
  beste Wahl für die meisten Graphen.
- **`scale`** vergrößert alle Abstände, bis sich nichts überlappt. **`scalexy`** tut das für
  Breite und Höhe getrennt.
- **`compress`** macht die Zeichnung so klein, wie sie ohne Überlappungen sein kann.
- **`vpsc`** und **`ortho`** verschieben Knoten so wenig wie nötig, seitwärts oder nach oben und
  unten.
- **`voronoi`** gibt jedem Knoten eine eigene Fläche. Schnell, aber die Form geht verloren.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot braucht es nicht und ignoriert es. Ein unbekanntes Wort ergibt eine Warnung und zählt als
`false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Wie viel Platz um jeden Knoten bleiben soll, wenn die Überlappungen entfernt werden. Schreiben
Sie ein `+` und eine Zahl von Punkten (pt). Zwei Zahlen, wie in `"+20,5"`, gelten für die Seiten
und für oben und unten.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Ohne das `+` sagt die Zahl, um wie viel die Knoten vergrößert werden: `0.5` fügt die Hälfte ihrer
Größe hinzu. Mit `overlap=false` bewirkt eine Zahl ohne das `+`
nichts.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Der Platz zwischen einem Knoten und den Kanten, die um ihn herumführen, geschrieben wie `sep`.
Halten Sie ihn kleiner als `sep`, sonst finden die Kanten keinen Weg hindurch. Es braucht
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Multipliziert die Abstände, bevor Überlappungen entfernt werden. Die Knoten behalten ihre Größe.
Zwei Zahlen, wie in `"2,1"`, gelten für Breite und Höhe.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Für `prism`, das zuerst die Zeichnung skaliert und dann die Überlappungen entfernt. Eine Zahl über
null ist der Skalierungsfaktor selbst. Eine unter null wird mit der durchschnittlichen Größe eines
Knotens multipliziert. Mit `0` wird nichts skaliert, was ein engeres Ergebnis ergibt.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Nach `prism` wird die Zeichnung so klein gemacht, wie sie sein kann. `false` lässt das weg.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Für `voronoi`: wie stark die Fläche um die Zeichnung in jedem Schritt wächst. `0.05` sind fünf
Prozent.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attrs/overlap/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
