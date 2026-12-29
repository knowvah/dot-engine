---
description: Puneți un titlu deasupra desenului sau o etichetă lângă un nod
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Unde ajung etichetele

Eticheta grafului este sub desen, cea a unui cluster este sus, în interiorul lui, iar cea a
unui nod este în mijlocul lui. Le puteți muta pe toate.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Pentru etichetele de pe muchii, vedeți [Etichete pe muchii](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Sus sau jos: `t` este sus, `b` jos, iar `c` mijlocul, pe care îl au doar nodurile. La un nod se
vede când nodul este mai înalt decât textul său.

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

Un cluster preia aceasta de la graf dacă graful o stabilește mai întâi.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Stânga sau dreapta, pentru etichetele grafului și ale clusterelor: `l`, `c` sau `r`. Nu face
nimic la un nod. Pentru aceasta, vedeți [rânduri noi](./labels#syntax-escape-newline).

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

O a doua etichetă, **lângă** nod sau muchie. Este plasată după ce aranjarea este gata, oriunde
este loc, deci nu mută nimic. Nu puteți alege partea.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Ce să se facă cu un `xlabel` când nu este loc. În mod implicit este desenat oricum, peste
altceva. Cu `false`, este lăsat deoparte, cu un avertisment.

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

Schimbați `false` în `true` pentru a-l vedea.

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/docs/attrs/labelloc/), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
