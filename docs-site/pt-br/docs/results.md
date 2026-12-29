---
description: Leia posições e tamanhos na saída
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# O que o layout grava

Os formatos [`dot`, `xdot` e `json`](./formats) contêm o grafo e os resultados do layout, como
atributos. Você não os define; você os lê.

As posições são em pontos, com `0,0` embaixo à esquerda e `y` para cima. Um SVG conta para
baixo. As larguras e alturas são em polegadas.

| Atributo | Gravado em |
|---|---|
| [`pos`](./positions#pos) | Nós: o centro. Arestas: os pontos da linha |
| `width`, `height` | Nós: o tamanho depois do layout |

O `pos` de uma aresta pode começar com `e,x,y`, a extremidade da seta na ponta final (head),
ou `s,x,y`, a extremidade na ponta inicial (tail). Depois vêm os pontos de uma curva: um para
começar, e mais três para cada trecho.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

A caixa em volta do desenho ou de um cluster: esquerda, embaixo, direita, em cima. Na entrada,
apenas [`coords`](./fdp#coords) aceita uma caixa assim.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth e lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

O centro de um rótulo, e o tamanho dele. Para os rótulos do grafo, dos clusters e das arestas;
o tamanho não é gravado para as arestas.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp e tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Os centros dos outros rótulos: de um [`xlabel`](./label-position#xlabel), um `headlabel` e um
`taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

As caixas dos campos de um [registro (record)](./records), uma depois da outra, com espaços
entre elas.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Os cantos da forma de um nó. O Graphviz os preenche para cada nó se um deles tem
`vertices=""`. O dot-engine não.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Quantos cantos representam um círculo ou uma elipse em um [mapa de imagem](./image-maps), de 4
a 60. O Graphviz também o usa para `overlap=voronoi`; o dot-engine não.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
