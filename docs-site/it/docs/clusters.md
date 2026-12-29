---
description: Disegna un riquadro intorno ad alcuni nodi
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Cluster {#clusters}

Un cluster è una parte del grafo con un riquadro intorno, e senza nulla dentro che non gli
appartenga.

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

Questi motori disegnano i cluster: dot, neato, fdp, osage e patchwork. In neato, i nodi di un
cluster non restano insieme; per questo usa fdp. circo, twopi e sfdp omettono i riquadri.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

Un [sottografo](./attributes#syntax-subgraph) è un cluster se il suo nome comincia con
`cluster`, in lettere minuscole o maiuscole. Il nome non compare. Per un titolo, imposta
`label`.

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

- Un cluster può stare dentro un altro, ma due cluster non possono avere un nodo in comune. Il
  nodo resta nel primo.
- Anche un arco mette i suoi due nodi nel cluster, se sono nuovi. Quindi scrivi fuori dalle
  parentesi graffe gli archi che escono dal cluster.
- dot non disegna un cluster senza nodi.
- Un arco non può terminare su un cluster, può solo [sembrare che lo faccia](./cluster-edges).

Colora il riquadro con [`style`](./line-styles#style), `color` e
[`fillcolor`](./fills#fillcolor), e imposta lo spazio al suo interno con
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Fa di un sottografo un cluster, qualunque sia il suo nome. Non può fare il contrario: con un
nome che comincia con `cluster`, `cluster=false` non cambia nulla.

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

Disattiva i cluster. `global` e `none` fanno lo stesso: il riquadro sparisce, e i nodi non
restano più insieme.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
