---
description: Da estilo al SVG en tu página
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS e identificadores

Un SVG está hecho de elementos, como una página web. Si lo pones dentro de tu página,
puedes darle estilo con CSS y acceder a cada nodo desde un script.

## svg {#svg}

<KeywordFacts ids="format:svg" />

La salida habitual. Cada nodo, arista y clúster es un grupo con un `id`, un `class` y un
`<title>`:

```dot sample
digraph {
  a -> b
}
```

```html
<g id="node1" class="node">
<title>a</title>
<ellipse … />
<text …>a</text>
</g>
```

El título es el nombre del nodo. En una arista es `a->b`. Los navegadores lo muestran como
información emergente. Cómo obtener un SVG se explica en la página
[Renderizar a otros formatos](/es/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Un `id` propio, en lugar de `node1`. Usa cada uno una sola vez en una página. Un `id` en el
grafo también se antepone a todos los identificadores que no defines, para que dos dibujos
en una página no se mezclen.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Una o varias clases para CSS, con espacios entre ellas. Se añaden a `node`, `edge`,
`cluster` o `graph`.

```dot sample
digraph {
  a [class="done"]
  b [class="open urgent"]
  a -> b
}
```

```css
.node.done ellipse { fill: palegreen; }
.node.urgent text { font-weight: bold; }
```

El tamaño de un nodo se fija antes de que intervenga el CSS, así que no agrandes el texto
con él.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

La dirección de un archivo CSS, para un archivo SVG que se abre por sí solo. En una página,
usa el CSS de la página.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

El `id` del propio elemento `<svg>`. Los identificadores de su interior se quedan como
están.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
