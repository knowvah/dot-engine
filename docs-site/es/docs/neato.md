---
description: Ajusta el dibujo de una red
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: muelles

neato trata cada par de nodos como si hubiera un muelle entre ellos. Cuantas más aristas
haya que recorrer para ir de uno a otro, más largo es su muelle. Después busca el dibujo
en el que los muelles estén sometidos a la menor tensión.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

Los nodos pueden quedar unos encima de otros. Para evitarlo, define
[`overlap=false`](./overlap). La longitud que debe tener una arista se define con
[`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Cómo busca el mejor dibujo.

- **`major`** es la forma habitual.
- **`KK`** es una forma más antigua y más lenta. `Damping` solo funciona aquí.
- **`sgd`** es una forma más nueva.
- **`hier`** hace que las aristas apunten hacia abajo, más o menos, como hace dot.
- **`ipsep`** es para [`diredgeconstraints`](#diredgeconstraints), y también puede
  mantener separados los nodos, con `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Un valor desconocido produce una advertencia y cuenta como `major`. Las mayúsculas
importan: es `KK`, no `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Cómo halla la distancia entre dos nodos.

- **`shortpath`**: por el camino más corto a lo largo de las aristas.
- **`circuit`**: cuantos más caminos hay entre dos nodos, más se acercan, como ocurre con
  la resistencia eléctrica.
- **`subset`**: las aristas son más largas entre nodos que tienen muchos vecinos y pocos
  de ellos en común.
- **`mds`**: toma tu `len` como la distancia real. Cada arista debería tener uno.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

Con `2`, las distancias cortas importan más que las largas. Con `1` la diferencia es
menor. Otros números producen una advertencia.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

Funciona con `mode=ipsep`. Con `diredgeconstraints=true`, las aristas apuntan hacia abajo.
Con `diredgeconstraints=hier`, los nodos además se colocan en niveles. En dot-engine, ese
valor puede dejar un nodo a unos pocos puntos de donde lo pone Graphviz.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

La distancia mínima entre dos niveles, para `mode=hier` y para `diredgeconstraints`, en
pulgadas.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Cuándo detenerse, como muy tarde. Un número pequeño muestra cómo se va formando el
dibujo:

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

Se detiene cuando un paso produce una diferencia menor que este valor. Un número mayor es
más rápido y menos exacto.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

Cuánto se mueve un nodo en cada paso. Solo para `mode=KK`.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

La distancia entre nodos que ninguna arista conecta, en pulgadas. Solo para `mode=KK`.
Los demás modos [colocan las partes](./packing) de un grafo por separado, diga lo que
diga este atributo.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Más información

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), para `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), para `mode=KK`

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attrs/model/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
