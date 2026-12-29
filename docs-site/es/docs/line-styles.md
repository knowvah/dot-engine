---
description: Dibuja líneas discontinuas o gruesas, o no las dibujes
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Líneas y esquinas

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

El aspecto de las líneas y del interior. Para más de un estilo, escribe una lista con
comas y entre comillas.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Una lista nueva sustituye a la anterior. Después de `node [style=filled]`,
  `a [style=bold]` es grueso, pero no tiene relleno.
- En el grafo, un estilo vale para sus clústeres, no para los nodos ni las aristas.
- Para una palabra que no conoce, hay una advertencia.

Las palabras que rellenan una forma están en la página
[Rellenos y degradados](./fills#filled).

## solid, dashed y dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` es el valor predeterminado. Solo lo necesitas para deshacer otro estilo.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

Lo mismo que `penwidth=2`. No cambia el texto; para eso, consulta
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

El grosor de las líneas, en puntos. Con `0`, un navegador no dibuja ninguna línea.
Prevalece sobre `bold` y `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis e invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

No se dibuja, pero su sitio queda vacío. Una arista invisible sigue contando para los
[rangos](./ranks), así que puedes usar una para poner un nodo debajo de otro.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

En una arista, escribe `invis`: con `invisible` la punta de flecha se queda, también en
Graphviz. En un clúster, solo desaparece la caja; sus nodos se quedan.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Esquinas redondeadas, para nodos con esquinas y para clústeres.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Para aristas con esquinas, usa [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Una línea corta que cruza cada esquina. Solo para nodos.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Una arista que se va estrechando desde su inicio hasta su final. `penwidth` es la anchura
al inicio.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Con `dir=back`, el extremo grueso está en la cabeza. Con `dir=both` o `none`, es gruesa
en el medio.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

La forma antigua de escribir [`penwidth`](#penwidth), como parte del estilo. Necesita
comillas.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
