---
description: Termina una arista en el borde de un clúster
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Aristas hacia clústeres

Una arista siempre une dos nodos. Para que parezca que une dos clústeres, dibújala entre
un nodo de cada uno y deja que dot la recorte en los bordes.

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

Hacen falta tres cosas:

1. `compound=true` en el grafo.
2. Una arista entre dos nodos reales, uno en cada clúster.
3. `lhead`, `ltail` o ambos en esa arista, con el **nombre** del clúster. Aquí el nombre
   es `cluster_bank`; `Banco` es solo su etiqueta.

Solo el motor dot hace esto. Los demás dibujan la arista hasta el nodo.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Activa el recorte para todo el grafo. Sin él, `lhead` y `ltail` no hacen nada, y no hay
advertencia. Quita la primera línea de este ejemplo para ver cómo la arista sigue hasta
`b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

El clúster donde termina la arista. La punta de flecha se mueve a su borde. El nodo de la
cabeza de la arista debe estar en ese clúster, y el nodo de la cola no.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Si el nombre está mal, o el nodo no está en el clúster, dot dibuja la arista hasta el
nodo y escribe una advertencia.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

El clúster donde empieza la arista. El nodo de la cola de la arista debe estar en ese
clúster, y el nodo de la cabeza no.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

En un grafo no dirigido, la cola es el nodo que escribes primero: en `a -- b` es `a`.

## Elige el nodo con cuidado

Primero se calcula el diseño de la arista entre los dos nodos, y después se recorta. Así
que el nodo que eliges decide dónde toca la arista el borde. En un clúster ancho, toma
uno del medio. Aquí las dos aristas terminan en el mismo clúster, pero en sitios
distintos.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attrs/compound/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
