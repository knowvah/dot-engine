---
description: Dajte titulok nad kresbu alebo popisok vedľa uzla
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kde stoja popisky

Popisok grafu je pod kresbou, popisok klastra je vnútri hore a popisok uzla je v jeho strede.
Všetky môžete presunúť.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

O popiskoch na hranách pozrite [Popisky hrán](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Hore alebo dolu: `t` je hore, `b` dolu a `c` v strede, čo majú len uzly. Na uzle sa to prejaví,
keď je uzol vyšší než jeho text.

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

Klaster toto preberá od grafu, ak to graf nastaví skôr.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Vľavo alebo vpravo, pre popisky grafu a klastrov: `l`, `c` alebo `r`. Na uzle nerobí nič. Na to
pozrite [nové riadky](./labels#syntax-escape-newline).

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

Druhý popisok, **vedľa** uzla alebo hrany. Umiestňuje sa po dokončení rozloženia, kdekoľvek je
miesto, takže ničím nepohne. Stranu si nemôžete vybrať.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Čo robiť s `xlabel`, keď naň nie je miesto. Predvolene sa aj tak nakreslí, cez niečo iné.
S `false` sa vynechá a zobrazí sa varovanie.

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

Zmeňte `false` na `true` a uvidíte ho.

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attrs/labelloc/), dostupnej pod licenciou
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
