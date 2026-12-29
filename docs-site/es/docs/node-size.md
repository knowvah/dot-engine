---
description: Haz los nodos más grandes, más pequeños o todos iguales
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tamaño de los nodos

Un nodo es tan grande como necesita su texto, pero no más pequeño que `width` y
`height`. Para dar a todos los nodos el mismo tamaño, pon estos valores tan grandes que
quepa cualquier texto.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Los tamaños van en **pulgadas**, y una pulgada son 72 puntos. Eso vale para los nodos;
algunos ajustes de los clústeres usan puntos.

## width y height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Lo mínimo que ocupa el nodo. Aun así crece cuando su texto necesita más. Para conseguir
un nodo pequeño, haz también pequeño el texto, o quítalo con `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Un círculo, un cuadrado y otras formas regulares usan el mayor de los dos para ambos.

En un clúster, solo importan si no tiene nada dentro, en fdp. Ahí van en puntos.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Con `true`, el nodo tiene exactamente el tamaño que defines, aunque el texto no quepa.
En ese caso sobresale, con una advertencia.

Con `fixedsize=shape`, el contorno también tiene exactamente ese tamaño, pero el diseño deja espacio para el texto. Úsalo
para símbolos pequeños con nombres largos. No hay advertencia.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

El espacio entre el texto y el contorno. Un solo número vale para todos los lados. Con
dos, como en `"0.5,0.1"`, el primero es para la izquierda y la derecha, y el segundo para
arriba y abajo.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Un margen más pequeño solo se nota si `width` y `height` lo permiten; por eso `c` define
`width=0`.

En otros sitios significa otra cosa, en otras unidades:

- **En un clúster:** el espacio entre sus nodos y su borde, en puntos. Solo lo usan dot
  y fdp, y solo cuenta el primer número.
- **En el grafo:** espacio vacío alrededor del dibujo, en pulgadas.

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attrs/fixedsize/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
