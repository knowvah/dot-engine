---
description: Desenați un chenar în jurul unor noduri
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Clustere

Un cluster este o parte a grafului cu un chenar în jur și fără nimic înăuntru care să nu
aparțină acolo.

```dot sample
digraph {
  subgraph cluster_kitchen {
    label="Kitchen"; labeljust=l
    cook -> dish
    cook -> drink
  }
  order -> cook
}
```

Aceste motoare desenează clustere: dot, neato, fdp, osage și patchwork. În neato, nodurile
unui cluster nu rămân împreună; pentru aceasta folosiți fdp. circo, twopi și sfdp omit
chenarele.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

Un [subgraf](./attributes#syntax-subgraph) este un cluster dacă numele lui începe cu
`cluster`, cu litere mici sau mari. Numele nu se vede. Pentru un titlu, setați `label`.

```dot sample
digraph {
  subgraph cluster_a {
    label="outer"
    x
    subgraph cluster_b {
      label="inner"; y
    }
  }
}
```

- Un cluster poate fi în interiorul altuia, dar două clustere nu pot avea un nod în comun.
  Nodul rămâne în primul.
- O muchie își pune și ea cele două noduri în cluster, dacă sunt noi. Așadar, scrieți
  muchiile care ies din cluster în afara acoladelor.
- dot nu desenează un cluster fără noduri.
- O muchie nu se poate termina la un cluster, poate doar
  [să pară că o face](./cluster-edges).

Colorați chenarul cu [`style`](./line-styles#style), `color` și
[`fillcolor`](./fills#fillcolor), și stabiliți locul din interiorul lui cu
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Face dintr-un subgraf un cluster, oricare ar fi numele lui. Nu poate face opusul: cu un nume
care începe cu `cluster`, `cluster=false` nu schimbă nimic.

```dot sample
digraph {
  subgraph team {
    cluster=true
    ann; bob
  }
  cho
}
```

## clusterrank {#clusterrank}

<KeywordFacts ids="attribute:clusterrank type:clusterMode" />

Dezactivează clusterele. `global` și `none` fac același lucru: chenarul dispare, iar
nodurile nu mai rămân împreună.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
