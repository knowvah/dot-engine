---
description: Lee las posiciones y los tamaños en la salida
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lo que escribe el diseño

Los formatos [`dot`, `xdot` y `json`](./formats) contienen el grafo y los resultados del
diseño, como atributos. No los defines tú; los lees.

Las posiciones están en puntos, con `0,0` abajo a la izquierda e `y` hacia arriba. Un SVG
cuenta hacia abajo. Las anchuras y las alturas están en pulgadas.

| Atributo | Se escribe en |
|---|---|
| [`pos`](./positions#pos) | Nodos: el centro. Aristas: los puntos de la línea |
| `width`, `height` | Nodos: el tamaño después del diseño |

El `pos` de una arista puede empezar por `e,x,y`, la punta de la flecha en la cabeza, o por
`s,x,y`, la punta en la cola. Después vienen los puntos de una curva: uno para empezar, y
tres más por cada tramo.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

La caja que rodea el dibujo o un clúster: izquierda, abajo, derecha, arriba. En la entrada,
solo [`coords`](./fdp#coords) admite una caja así.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth y lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

El centro de una etiqueta, y su tamaño. Para las etiquetas del grafo, los clústeres y las
aristas; el tamaño no se escribe para las aristas.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp y tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Los centros de las demás etiquetas: de un [`xlabel`](./label-position#xlabel), un
`headlabel` y un `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Las cajas de los campos de un [registro](./records), una tras otra, con espacios entre
ellas.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Las esquinas de la forma de un nodo. Graphviz las rellena para cada nodo si uno de ellos
tiene `vertices=""`. dot-engine no.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Cuántas esquinas representan un círculo o una elipse en un [mapa de imagen](./image-maps),
de 4 a 60. Graphviz lo usa también para `overlap=voronoi`; dot-engine no.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
