---
description: Terminați o muchie la bordura unui cluster
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Muchii către clustere

O muchie unește întotdeauna două noduri. Ca să pară că unește două clustere, desenați-o
între câte un nod din fiecare și lăsați-l pe dot să o taie la borduri.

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

Este nevoie de trei lucruri:

1. `compound=true` pe graf.
2. O muchie între două noduri reale, câte unul în fiecare cluster.
3. `lhead`, `ltail` sau amândouă pe acea muchie, cu **numele** clusterului. Numele este aici
   `cluster_bank`; `Bancă` este doar eticheta lui.

Numai motorul dot face acest lucru. Celelalte desenează muchia până la nod.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Activează tăierea pentru întregul graf. Fără el, `lhead` și `ltail` nu fac nimic și nu apare
niciun avertisment. Scoateți prima linie din acest exemplu ca să vedeți muchia continuând
până la `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Clusterul unde se termină muchia. Vârful săgeții se mută la bordura lui. Nodul de la capul
muchiei trebuie să fie în acel cluster, iar nodul de la coadă nu trebuie să fie.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Dacă numele este greșit sau nodul nu este în cluster, dot desenează muchia până la nod și
scrie un avertisment.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Clusterul de unde începe muchia. Nodul de la coada muchiei trebuie să fie în acel cluster,
iar nodul de la cap nu trebuie să fie.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

Într-un graf neorientat, coada este nodul pe care îl scrieți primul: în `a -- b` este `a`.

## Alegeți nodul cu grijă

Muchia este mai întâi aranjată între cele două noduri și tăiată după aceea. Astfel, nodul
ales hotărăște unde întâlnește muchia bordura. Într-un cluster lat, luați unul din mijloc.
Aici ambele muchii se termină la același cluster, dar în locuri diferite.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attrs/compound/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
