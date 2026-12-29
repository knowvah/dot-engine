---
description: Estilize o SVG na sua página
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS e identificadores

Um SVG é feito de elementos, como uma página web. Se você o coloca na sua página, pode
estilizá-lo com CSS e alcançar todos os nós a partir de um script.

## svg {#svg}

<KeywordFacts ids="format:svg" />

A saída usual. Cada nó, aresta e cluster é um grupo com um `id`, um `class` e um `<title>`:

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

O título é o nome do nó. Para uma aresta, é `a->b`. Os navegadores o mostram como uma dica
(tooltip). Como obter um SVG está na página
[Renderizar para outros formatos](/pt-br/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Um `id` próprio, em vez de `node1`. Use cada um apenas uma vez em uma página. Um `id` no grafo
também vai na frente de todos os ids que você não define, para que dois desenhos em uma página
não se misturem.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Uma ou mais classes para CSS, com espaços entre elas. Elas são acrescentadas a `node`, `edge`,
`cluster` ou `graph`.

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

O tamanho de um nó é fixado antes de o CSS entrar em ação, portanto não aumente o texto com
ele.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

O endereço de um arquivo CSS, para um arquivo SVG que é aberto sozinho. Em uma página, use o
CSS da página.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

O `id` do próprio elemento `<svg>`. Os ids dentro dele continuam como estão.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
