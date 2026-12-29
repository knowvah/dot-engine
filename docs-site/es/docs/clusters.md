---
description: Dibuja una caja alrededor de algunos nodos
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Clústeres

Un clúster es una parte del grafo con una caja alrededor, y sin nada dentro que no
pertenezca a él.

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

Estos motores dibujan clústeres: dot, neato, fdp, osage y patchwork. En neato, los nodos
de un clúster no se mantienen juntos; usa fdp para eso. circo, twopi y sfdp omiten las
cajas.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

Un [subgrafo](./attributes#syntax-subgraph) es un clúster si su nombre empieza por
`cluster`, en minúsculas o mayúsculas. El nombre no se ve. Para poner un título, define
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

- Un clúster puede estar dentro de otro, pero dos clústeres no pueden compartir un nodo.
  El nodo se queda en el primero.
- Una arista también mete sus dos nodos en el clúster, si son nuevos. Así que escribe
  fuera de las llaves las aristas que salen del clúster.
- dot no dibuja un clúster sin nodos.
- Una arista no puede terminar en un clúster, solo
  [parecer que lo hace](./cluster-edges).

Da color a la caja con [`style`](./line-styles#style), `color` y
[`fillcolor`](./fills#fillcolor), y define el espacio de su interior con
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Convierte un subgrafo en clúster, se llame como se llame. No puede hacer lo contrario:
con un nombre que empieza por `cluster`, `cluster=false` no cambia nada.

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

Desactiva los clústeres. `global` y `none` hacen lo mismo: la caja desaparece y los nodos
ya no se mantienen juntos.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
