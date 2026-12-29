---
description: Haz que se pueda hacer clic en nodos y aristas
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Enlaces e información emergente

Los nodos, las aristas, los clústeres y el dibujo entero pueden ser enlaces, y pueden
mostrar un texto cuando el puntero está sobre ellos.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Un navegador sigue estos enlaces solo si el SVG forma parte de la página, o se abre por sí
solo. En un `<img>` no hacen nada; usa ahí un [mapa de imagen](./image-maps).

Un enlace se escribe en el SVG tal cual, también uno que empiece por `javascript:`. Si el
grafo viene de otra persona, limpia el SVG antes de mostrarlo. `renderSvgInto`
[lo hace por sí mismo](/es/guide/browser).

## URL y href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Dos nombres para lo mismo. Si están los dos, cuenta `href`. En la dirección, `\N` es el
nombre del nodo, y `\T` y `\H` son los dos extremos de una arista.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

En una arista, el enlace está en la línea y en todas sus etiquetas.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

El texto que aparece cuando el puntero se detiene sobre algo. Funciona también sin enlace.
Un enlace sin `tooltip` muestra la etiqueta.

En tu propia página, un nodo sin relleno solo tiene información emergente sobre su texto y su
contorno. Rellénalo con [`style=filled`](./fills), o añade este CSS a la página:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Dónde se abre el enlace. `_blank` es una pestaña nueva. Sin un enlace no hace nada.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Partes de una arista {#edge-parts}

Una arista tiene cuatro partes que pueden ser cada una un enlace: la línea, su etiqueta, y
las etiquetas de sus dos extremos. Lo que no definas para una parte se toma de `URL`,
`tooltip` y `target`.

### La línea {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### La etiqueta {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### La cabeza {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Estos son para el [`headlabel`](./edge-labels#headlabel). Sin él, no hay nada en lo que
hacer clic.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### La cola {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Lo mismo para el `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
