---
description: Dibuja una red que tiene clústeres
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: muelles con clústeres

fdp acerca los nodos a lo largo de las aristas y separa todos los demás. De los motores
para redes, es el único que mantiene juntos los [clústeres](./clusters).

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Los nodos no se solapan. En fdp, una arista también puede
[terminar en un clúster](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

La longitud que debe tener una arista, en pulgadas, si no tiene un
[`len`](./edge-length#len) propio. Un `K` mayor también separa más todos los nodos, de
modo que las demás aristas se alargan también. Vale para el grafo entero; en un clúster
no hace nada.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Hasta dónde puede moverse un nodo en el primer paso. Disminuye con cada paso, como cuando
algo se enfría. Si un dibujo se ve enredado, prueba con un número mayor.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), el número de pasos, funciona también en fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Fija la caja de un clúster: izquierda, abajo, derecha y arriba, en puntos.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Más información

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
