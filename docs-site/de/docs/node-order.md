---
description: Knoten in der Reihenfolge halten, in der Sie sie geschrieben haben
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Reihenfolge innerhalb eines Rangs

dot sucht die Reihenfolge, in der sich die wenigsten Kanten kreuzen. Wenn es mehr als eine gibt,
zählt die Reihenfolge, in der Sie die Knoten geschrieben haben. Nennen Sie sie also zuerst, in
der Reihenfolge, die Sie wollen:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Vielleicht haben Sie gelesen, dass unsichtbare Kanten zwischen Knoten eines Rangs sie ordnen.
Sie drehen eine Reihenfolge, die dot schon gefunden hat, nicht um. Das ist seit Version 16.1.1
auch in Graphviz so; vorher hat es funktioniert.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Mit `out` sollen die Kanten, die von einem Knoten ausgehen, von links nach rechts in der
Reihenfolge verlaufen, in der Sie sie geschrieben haben. Mit `in` gilt das für die Kanten, die
ankommen.

Oft funktioniert das nicht: Es kann eine Reihenfolge, die dot schon gefunden hat, nicht
umdrehen, seit Version 16.1.1 auch in Graphviz. Nennen Sie stattdessen die Knoten in der
Reihenfolge, die Sie wollen, wie oben.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

Am Graphen gilt es für alle Knoten. An einem Knoten gilt es für diesen. Es kann dazu führen,
dass sich mehr Kanten kreuzen.

## group {#group}

<KeywordFacts ids="attribute:group" />

Kanten zwischen Knoten derselben Gruppe werden gerade gehalten, und anderes wird ihnen aus dem
Weg geräumt. Der Wert ist ein beliebiges Wort.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Um eine Kante ohne Gruppe gerader zu machen, benutzen Sie [`weight`](./edge-length#weight).

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attrs/ordering/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
