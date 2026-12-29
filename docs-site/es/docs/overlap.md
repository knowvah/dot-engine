---
description: Evita que los nodos se tapen unos a otros
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Eliminar solapamientos

A neato, circo y twopi no les importa que los nodos se tapen unos a otros. Las etiquetas
grandes son la causa habitual. `overlap=false` separa los nodos.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** deja los nodos donde están.
- **`false`** o **`prism`** los separa y conserva la forma del dibujo. Es la mejor opción
  para la mayoría de los grafos.
- **`scale`** agranda todas las distancias hasta que nada se solape. **`scalexy`** lo hace
  por separado para la anchura y la altura.
- **`compress`** hace el dibujo tan pequeño como pueda ser sin solapamientos.
- **`vpsc`** y **`ortho`** mueven los nodos lo mínimo necesario, hacia los lados o hacia
  arriba y abajo.
- **`voronoi`** da a cada nodo un área propia. Es rápido, pero pierde la forma.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot no lo necesita y lo ignora. Una palabra desconocida produce una advertencia y cuenta
como `false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Cuánto espacio dejar alrededor de cada nodo cuando se eliminan los solapamientos. Escribe
un `+` y un número de puntos. Dos números, como en `"+20,5"`, son para los lados y para
arriba y abajo.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Sin el `+`, el número indica en cuánto se agrandan los nodos: `0.5` añade la mitad de su
tamaño. Con `overlap=false`, un número sin el `+` no hace nada.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

El espacio entre un nodo y las aristas que lo rodean, escrito como `sep`. Mantenlo menor
que `sep`, o las aristas no encontrarán por dónde pasar. Necesita
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Multiplica las distancias, antes de eliminar los solapamientos. Los nodos conservan su
tamaño. Dos números, como en `"2,1"`, son para la anchura y la altura.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Para `prism`, que primero escala el dibujo y después elimina los solapamientos. Un número
por encima de cero es la propia escala. Uno por debajo de cero se multiplica por el tamaño
medio de un nodo. Con `0` no se escala nada, lo que da un resultado más compacto.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Después de `prism`, el dibujo se hace tan pequeño como pueda ser. `false` omite ese paso.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Para `voronoi`: cuánto crece en cada paso el área que rodea el dibujo. `0.05` es un cinco
por ciento.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attrs/overlap/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
