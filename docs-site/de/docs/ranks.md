---
description: Knoten auf dieselbe Ebene setzen
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ränge

dot setzt jeden Knoten auf eine Ebene, Rang genannt. Eine Kante führt von ihrem Rang zu einem
tieferen. Mit diesen Attributen können Sie ändern, wohin ein Knoten kommt.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Schreiben Sie es in einen [Teilgraphen](./attributes#syntax-subgraph) mit den Knoten, für die es
gilt; `{ … }` genügt. An einem Knoten bewirkt es nichts.

- **`same`**: Diese Knoten liegen auf einem Rang.
- **`min`**, **`max`**: auf dem ersten Rang oder auf dem letzten.
- **`source`**, **`sink`**: ebenso, aber auf einem Rang, auf dem kein anderer Knoten liegt.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Wenn zwei der Knoten in verschiedenen Clustern sind, setzen Sie auch [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Mit `false` wird die Kante gezeichnet, entscheidet aber nicht über die Ränge. Ohne das läge `c`
hier unter `b`:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Standardmäßig bestimmt dot die Ränge jedes Clusters für sich. Ein `rank=same` mit Knoten aus
zwei Clustern zieht dann einen Knoten aus seinem Cluster heraus. Mit `newrank=true` bestimmt es
die Ränge für den ganzen Graphen auf einmal, und die Knoten bleiben darin.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Wohin ein Knoten kommt, der die Wahl hat. Mit `min` kommt ein Knoten, zu dem keine Kante führt,
auf den ersten Rang. Mit `max` kommt ein Knoten, von dem keine Kante ausgeht, auf den letzten.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attr-types/rankType/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
