---
description: Ajusta un dibujo por niveles
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: niveles

dot coloca los nodos en niveles, de modo que las aristas apunten en el mismo sentido.
Trabaja en cuatro pasos: halla el [rango](./ranks) de cada nodo, halla el
[orden](./node-order) dentro de cada rango, fija las posiciones y dibuja las aristas.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Lo primero que querrás cambiar está en estas páginas: [Dirección](./direction),
[Rangos](./ranks), [Espaciado](./spacing) y
[Enrutamiento de aristas](./routing). Los ajustes de más abajo indican cuánto se esfuerza
dot. Rara vez los necesitarás.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Cuánto tiempo busca dot un orden con pocos cruces. Con `2` lo intenta durante el doble de
tiempo, y con un número pequeño se detiene antes:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot ordena primero los nodos de cada clúster y después recorre una vez más el grafo
entero. Con `false`, omite la segunda parte.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot mejora los rangos y las posiciones en pasos pequeños. Este es el número de
posibilidades que compara antes de cada paso. Un número mayor puede dar aristas más
cortas, y tarda más.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit y nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

El máximo de pasos, por cada nodo del grafo: `nslimit` para las posiciones, `nslimit1`
para los rangos. De forma predeterminada no hay límite. Pon uno si un grafo muy grande
tarda demasiado.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Se detiene después de un paso: `1` después de los rangos, `2` después del orden, `3`
después de las posiciones. Es para quienes quieren ver cómo funciona dot. Con `1` y `2`,
todos los nodos quedan en un mismo punto; con `3`, solo faltan las aristas.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Más información

El método se describe en
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
