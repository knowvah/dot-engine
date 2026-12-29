---
description: Indica un colore
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Colori

Ogni colore si può scrivere negli stessi modi: per nome, come rosso, verde e blu, oppure come
tonalità, saturazione e luminosità.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Per colorare | Usa |
|---|---|
| Linee e frecce | [`color`](#color) |
| L'interno di un nodo o di un cluster | [`fillcolor`](./fills#fillcolor) |
| Lo sfondo | [`bgcolor`](./fills#bgcolor) |
| Il testo | [`fontcolor`](./fonts#fontcolor) |

Per un colore che non conosce, dot-engine usa il nero e scrive un avviso.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Il colore delle linee: il contorno di un nodo o di un cluster, e la linea e la freccia di un
arco. Se non c'è `fillcolor`, lo prende anche una forma riempita.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Un arco può avere [più colori](./parallel-edges#parallel). Per un nodo o un cluster, conta solo
il primo di un elenco.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Il contorno di un cluster, se deve essere di un colore diverso da `color`. Esiste perché
`color` riempie anche un cluster con `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Rosso, verde, blu {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Come in CSS: `#` e due cifre ciascuno per rosso, verde e blu, da `00` a `ff`. Funziona anche
la forma breve `#f80`. Altre due cifre sono l'opacità: `80` è semitrasparente. Sullo sfondo
dell'intero grafo, l'opacità va persa.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Usa le virgolette, perché `#` non è ammesso in un nome senza di esse.

## Tonalità, saturazione, luminosità {#hsv}

<KeywordFacts ids="color:hsv" />

Tre numeri da 0 a 1, con spazi o virgole tra loro. È comodo quando è un programma a scegliere i
colori: cambia solo il primo numero per fare il giro dell'arcobaleno.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Nessun colore: si vede ciò che sta dietro. `none` significa lo stesso.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Un grafo ha uno sfondo bianco. Per metterlo su una pagina di un altro colore, usa
`bgcolor=transparent`.

## Nomi {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Ci sono due elenchi di nomi. Ottieni i nomi di **X11** a meno che tu non ne chieda altri; ha
sfumature con numeri, come `gray50` e `blue3`. **SVG** ha i nomi di CSS. Lettere minuscole e
maiuscole sono equivalenti, ma gli spazi non sono ammessi.

Scrivi `/svg/` o `/x11/` davanti per scegliere un elenco. Cinque nomi stanno in entrambi, ma
con un colore diverso: `gray`, `grey`, `green`, `maroon` e `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Senza un elenco davanti, questi cinque vengono scritti nell'SVG per nome, quindi un browser
mostra il colore di CSS. È così anche in Graphviz.

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attr-types/color/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
