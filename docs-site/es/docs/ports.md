---
description: Empieza o termina una arista en un lado o en un campo
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dónde tocan las aristas un nodo

Una arista apunta al centro de un nodo y se detiene en su borde. En su lugar, puedes
llevarla a un lado, a un campo de un [registro](./records) o a una celda de una
[tabla](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port y node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Escribe el lugar detrás del nombre del nodo, con dos puntos:

- **`a:e`**, un lado: `n`, `e`, `s` y `w` para arriba, derecha, abajo e izquierda, y
  `ne`, `se`, `sw` y `nw` para las esquinas.
- **`a:x`**, un campo o una celda, por el nombre que tiene allí.
- **`a:x:e`**, un lado de un campo o de una celda.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Otros dos signos ocupan el lugar de un lado. `c` es el centro. Con `_`, que es el valor
predeterminado, la arista va al lado libre más cercano de un campo, o al centro del nodo.

Un lado conserva su posición cuando giras el dibujo con [`rankdir`](./direction): `n` es
siempre la parte de arriba. Si no existe ese puerto, hay una advertencia y la arista va
al nodo.

Con [`splines=ortho`](./routing#splines), las aristas no van a puertos ni a lados.

## headport y tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Lo mismo como atributos: `headport` es donde termina la arista y `tailport` donde
empieza. Úsalos para definir el lado de muchas aristas a la vez.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Sin el nodo, un campo y un lado son `headport="x:e"`. Si una arista tiene ambos,
`headport` prevalece sobre el lado escrito detrás del nombre.

## headclip y tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Con `false`, la arista no se recorta en el borde, sino que sigue hasta el centro del
nodo.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

No hace nada en un extremo donde elegiste un lado.
