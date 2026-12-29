---
description: Pon un título sobre el dibujo o una etiqueta al lado de un nodo
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dónde van las etiquetas

La etiqueta del grafo está debajo del dibujo, la de un clúster está arriba dentro de él y
la de un nodo está en su centro. Puedes moverlas todas.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Para las etiquetas de las aristas, consulta [Etiquetas de aristas](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Arriba o abajo: `t` es arriba, `b` abajo y `c` el centro, que solo tienen los nodos. En
un nodo se nota cuando el nodo es más alto que su texto.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

Un clúster hereda esto del grafo si el grafo lo define antes.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Izquierda o derecha, para las etiquetas del grafo y de los clústeres: `l`, `c` o `r`. En
un nodo no hace nada. Para eso, consulta
[los saltos de línea](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

Una segunda etiqueta, **al lado** del nodo o de la arista. Se coloca cuando el diseño ya
está calculado, donde haya sitio, así que no mueve nada. No puedes elegir el lado.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Qué hacer con un `xlabel` cuando no hay sitio. De forma predeterminada se dibuja de todos
modos, encima de otra cosa. Con `false`, se omite, con una advertencia.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Cambia `false` por `true` para verlo.

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attrs/labelloc/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
