---
description: Umieść tytuł nad rysunkiem albo etykietę obok węzła
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Gdzie trafiają etykiety

Etykieta grafu znajduje się pod rysunkiem, etykieta klastra u góry wewnątrz niego, a
etykieta węzła pośrodku niego. Wszystkie można przesunąć.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

O etykietach na krawędziach piszą [Etykiety krawędzi](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Góra lub dół: `t` to góra, `b` dół, a `c` środek, który mają tylko węzły. Na węźle efekt
widać, gdy węzeł jest wyższy niż jego tekst.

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

Klaster przejmuje to od grafu, jeśli graf ustawi to wcześniej.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Lewo lub prawo, dla etykiet grafu i klastrów: `l`, `c` lub `r`. Na węźle nic nie robi. Do
tego służą [nowe wiersze](./labels#syntax-escape-newline).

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

Druga etykieta, **obok** węzła lub krawędzi. Jest umieszczana po obliczeniu układu, tam,
gdzie jest miejsce, więc niczego nie przesuwa. Nie możesz wybrać strony.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Co zrobić z `xlabel`, gdy brakuje miejsca. Domyślnie jest rysowana mimo to, na czymś innym.
Przy `false` zostaje pominięta, z ostrzeżeniem.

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

Zmień `false` na `true`, aby ją zobaczyć.

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/docs/attrs/labelloc/),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
