---
description: Separa los nodos, o deja un margen alrededor del dibujo
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Espaciado

Todos estos valores van en pulgadas. Una pulgada son 72 puntos, o 96 píxeles en un
navegador.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp y sfdp no tienen espacios que definir. En ellos, decide la longitud de las
aristas: consulta [Longitud y peso de las aristas](./edge-length) y
[Eliminar solapamientos](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

El espacio mínimo entre dos nodos del mismo rango.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

En **dot**, es el espacio mínimo entre dos rangos, desde la parte inferior de uno hasta
la parte superior del otro. Añade la palabra `equally` para que haya la misma distancia
entre los centros de todos los rangos, sea cual sea la altura de los nodos:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

En **twopi**, es la distancia de un círculo al siguiente. Aquí puedes escribir una lista,
con `:` entre los números. El primero es para el círculo más interior, y el último vale
para todos los que siguen:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot toma solo el primer número de una lista.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

El espacio vacío alrededor del dibujo. Con dos números, como en `"1,0.2"`, el primero es
para la izquierda y la derecha, y el segundo para arriba y abajo.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` en el grafo también añade espacio, pero este queda fuera del fondo.
