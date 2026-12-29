---
description: Setzen Sie einen Titel über die Zeichnung oder ein Label neben einen Knoten
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Wo Labels stehen

Das Label des Graphen steht unter der Zeichnung, das eines Clusters oben in seinem Inneren
und das eines Knotens in seiner Mitte. Sie können alle verschieben.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Zu Labels an Kanten siehe [Kantenlabels](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Oben oder unten: `t` ist oben, `b` unten und `c` die Mitte, die nur Knoten haben. Bei einem
Knoten zeigt es sich, wenn der Knoten höher als sein Text ist.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

Ein Cluster übernimmt dies vom Graphen, wenn der Graph es zuerst setzt.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Links oder rechts, für die Labels des Graphen und von Clustern: `l`, `c` oder `r`. Bei einem
Knoten bewirkt es nichts. Dafür siehe [neue Zeilen](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

Ein zweites Label, **neben** dem Knoten oder der Kante. Es wird platziert, nachdem das Layout
fertig ist, dort, wo Platz ist, und verschiebt daher nichts. Die Seite können Sie nicht
wählen.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Was mit einem `xlabel` geschehen soll, wenn kein Platz ist. Standardmäßig wird es trotzdem
gezeichnet, über etwas anderes. Mit `false` wird es weggelassen, mit einer Warnung.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Ändern Sie `false` in `true`, um es zu sehen.

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attrs/labelloc/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
