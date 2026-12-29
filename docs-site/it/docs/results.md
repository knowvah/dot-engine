---
description: Leggi posizioni e dimensioni dall'output
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Che cosa scrive il layout

I formati [`dot`, `xdot` e `json`](./formats) contengono il grafo e i risultati del layout,
come attributi. Non li imposti; li leggi.

Le posizioni sono in punti, con `0,0` in basso a sinistra e `y` verso l'alto. Un SVG conta
verso il basso. Larghezze e altezze sono in pollici.

| Attributo | Scritto su |
|---|---|
| [`pos`](./positions#pos) | Nodi: il centro. Archi: i punti della linea |
| `width`, `height` | Nodi: le dimensioni dopo il layout |

La `pos` di un arco può cominciare con `e,x,y`, l'apice della freccia alla testa, o `s,x,y`,
l'apice alla coda. Poi vengono i punti di una curva: uno per cominciare, e altri tre per ogni
tratto.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Il riquadro intorno al disegno o a un cluster: sinistra, basso, destra, alto. Nell'input, solo
[`coords`](./fdp#coords) accetta un riquadro di questo tipo.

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

Il centro di un'etichetta, e le sue dimensioni. Per le etichette del grafo, dei cluster e degli
archi; per gli archi le dimensioni non vengono scritte.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp e tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

I centri delle altre etichette: di una [`xlabel`](./label-position#xlabel), di una `headlabel`
e di una `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

I rettangoli dei campi di un [record](./records), uno dopo l'altro, con spazi tra loro.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Gli angoli della forma di un nodo. Graphviz li compila per ogni nodo se uno di essi ha
`vertices=""`. dot-engine no.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Quanti angoli rappresentano un cerchio o un'ellisse in una [mappa immagine](./image-maps), da 4
a 60. Graphviz lo usa anche per `overlap=voronoi`; dot-engine no.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
