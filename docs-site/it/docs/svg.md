---
description: Dai uno stile all'SVG nella tua pagina
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS e identificatori

Un SVG è fatto di elementi, come una pagina web. Se lo inserisci nella tua pagina, puoi
dargli uno stile con CSS e raggiungere ogni nodo da uno script.

## svg {#svg}

<KeywordFacts ids="format:svg" />

L'output consueto. Ogni nodo, arco e cluster è un gruppo con un `id`, una `class` e un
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

Il titolo è il nome del nodo. Per un arco è `a->b`. I browser lo mostrano come tooltip. Come
ottenere un SVG è nella pagina [Rendering in altri formati](/it/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Un `id` scelto da te, invece di `node1`. Usa ciascuno una sola volta in una pagina. Un `id`
sul grafo viene anche messo davanti a tutti gli id che non imposti, così che due disegni in
una pagina non si mescolino.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Una o più classi per CSS, separate da spazi. Vengono aggiunte a `node`, `edge`, `cluster` o
`graph`.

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

La dimensione di un nodo è fissata prima che intervenga CSS, quindi non ingrandire il testo
con CSS.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

L'indirizzo di un file CSS, per un file SVG che viene aperto da solo. In una pagina, usa il
CSS della pagina.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

L'`id` dell'elemento `<svg>` stesso. Gli id al suo interno restano come sono.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
