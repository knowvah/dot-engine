---
description: Teile einer Zeichnung zeigen oder Knoten über Kanten zeichnen
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Zeichenebenen und Zeichenreihenfolge

Mit Zeichenebenen ergibt ein Graph mehrere Zeichnungen, die übereinander passen. Jede zeigt nur
einen Teil, und alles behält seinen Platz.

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

Ändern Sie in diesem Beispiel `layerselect` auf `machines`, um die andere Zeichenebene zu sehen.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Die Namen der Zeichenebenen, von unten nach oben. Ohne diese Liste am Graphen bewirkt `layer`
nichts.

Das SVG hat eine Gruppe für jede Zeichenebene, mit der Klasse `layer`, sodass ein Skript sie ein-
und ausblenden kann. Ein Browser zeigt sie alle, eine über der anderen. Jede hat ihren eigenen
Hintergrund, setzen Sie also `bgcolor=transparent`, um mehr als die letzte zu sehen.

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

Die Zeichenebene, auf der ein Knoten, eine Kante oder ein Cluster liegt. Der Wert kann sein:

- ein Name oder seine Nummer in der Liste, beginnend bei 1
- ein Bereich, wie in `one:three`
- eine Liste, wie in `"one,three"`
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

Setzen Sie es an jedem Knoten: Ein Standardwert, wie in `node [layer=one]`, funktioniert in
dot-engine noch nicht. In Graphviz schon.

Was kein `layer` hat, liegt auf allen. Es gibt eine Ausnahme: Ein Knoten wird weggelassen, wenn
alle seine Kanten auf anderen Zeichenebenen liegen. Die Knoten eines Clusters übernehmen nicht
seine Zeichenebene.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Welche Zeichenebenen gezeichnet werden, auf dieselbe Weise geschrieben wie `layer`. Die anderen
sind gar nicht im SVG.

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep und layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Andere Zeichen zwischen den Namen, falls die Namen selbst ein Leerzeichen, einen Doppelpunkt oder
ein Komma enthalten. `layersep` ist für `layers` und Bereiche, `layerlistsep` für Listen.

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

Was zuerst gezeichnet wird. Was später kommt, verdeckt es.

- **`breadthfirst`** zeichnet einen Knoten, dann seine Kanten, während es den Graphen durchläuft.
- **`nodesfirst`** zeichnet die Kanten über alle Knoten.
- **`edgesfirst`** zeichnet die Knoten über alle Kanten. Gut für gefüllte Knoten in einer vollen
  Zeichnung.

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attr-types/layerRange/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
