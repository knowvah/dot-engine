---
description: Eine Kante am Rahmen eines Clusters enden lassen
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kanten zu Clustern

Eine Kante verbindet immer zwei Knoten. Damit es so aussieht, als verbinde sie zwei Cluster,
zeichnen Sie sie zwischen einem Knoten in jedem der beiden und lassen Sie dot sie an den
Rahmen abschneiden.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

Dafür braucht es drei Dinge:

1. `compound=true` am Graphen.
2. Eine Kante zwischen zwei echten Knoten, einem in jedem Cluster.
3. `lhead`, `ltail` oder beides an dieser Kante, mit dem **Namen** des Clusters. Der Name ist
   hier `cluster_bank`; `Bank` ist nur sein Label.

Nur die Engine dot tut das. Die anderen zeichnen die Kante bis zum Knoten.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Schaltet das Abschneiden für den ganzen Graphen ein. Ohne das bewirken `lhead` und `ltail`
nichts, und es gibt keine Warnung. Nehmen Sie in diesem Beispiel die erste Zeile heraus, um zu
sehen, wie die Kante bis `b` weiterläuft.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Der Cluster, an dem die Kante endet. Die Pfeilspitze rückt an seinen Rahmen. Der Knoten am Kopf
der Kante muss in diesem Cluster sein, und der Knoten am Ende darf es nicht.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Wenn der Name falsch ist oder der Knoten nicht im Cluster liegt, zeichnet dot die Kante bis zum
Knoten und schreibt eine Warnung.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Der Cluster, an dem die Kante beginnt. Der Knoten am Ende der Kante muss in diesem Cluster sein,
und der Knoten am Kopf darf es nicht.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

In einem ungerichteten Graphen ist das Ende der Knoten, den Sie zuerst schreiben: In `a -- b`
ist es `a`.

## Wählen Sie den Knoten mit Bedacht

Die Kante wird zuerst zwischen den beiden Knoten angelegt und danach abgeschnitten. Der Knoten,
den Sie wählen, entscheidet also, wo die Kante auf den Rahmen trifft. Nehmen Sie in einem
breiten Cluster einen in der Mitte. Hier enden beide Kanten am selben Cluster, aber an
verschiedenen Stellen.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attrs/compound/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
