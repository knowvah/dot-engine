---
description: Zet een titel boven de tekening, of een label naast een knoop
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Waar labels staan

Het label van de graaf staat onder de tekening, dat van een cluster bovenaan erbinnen, en dat
van een knoop in zijn midden. U kunt ze allemaal verplaatsen.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Voor labels op kanten, zie [Kantlabels](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Boven of onder: `t` is boven, `b` onder, en `c` het midden, wat alleen knopen hebben. Op een
knoop is het te zien wanneer de knoop hoger is dan zijn tekst.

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

Een cluster neemt dit over van de graaf als de graaf het eerst instelt.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Links of rechts, voor de labels van de graaf en van clusters: `l`, `c` of `r`. Het doet niets
op een knoop. Zie daarvoor [nieuwe regels](./labels#syntax-escape-newline).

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

Een tweede label, **naast** de knoop of kant. Het wordt geplaatst nadat de lay-out klaar is,
waar maar ruimte is, dus het verplaatst niets. U kunt de zijde niet kiezen.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Wat te doen met een `xlabel` wanneer er geen ruimte is. Standaard wordt het toch getekend,
boven op iets anders. Met `false` wordt het weggelaten, met een waarschuwing.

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

Verander `false` in `true` om het te zien.

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attrs/labelloc/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
